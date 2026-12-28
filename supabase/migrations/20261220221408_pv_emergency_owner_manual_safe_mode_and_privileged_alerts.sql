ALTER TABLE public.pv_security_alert_events
  ADD COLUMN IF NOT EXISTS target_user_id uuid,
  ADD COLUMN IF NOT EXISTS target_role text,
  ADD COLUMN IF NOT EXISTS risk_score integer,
  ADD COLUMN IF NOT EXISTS confidence_score integer,
  ADD COLUMN IF NOT EXISTS evidence jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.pv_security_alert_events
  DROP CONSTRAINT IF EXISTS pv_security_alert_events_risk_score_check,
  ADD CONSTRAINT pv_security_alert_events_risk_score_check CHECK (risk_score IS NULL OR risk_score BETWEEN 0 AND 100),
  DROP CONSTRAINT IF EXISTS pv_security_alert_events_confidence_score_check,
  ADD CONSTRAINT pv_security_alert_events_confidence_score_check CHECK (confidence_score IS NULL OR confidence_score BETWEEN 0 AND 100);

CREATE OR REPLACE FUNCTION public.pv_emergency_set_safe_mode(
  p_enabled boolean,
  p_reason text DEFAULT 'owner_manual'::text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_until timestamptz;
  v_was_active boolean := false;
BEGIN
  IF v_user IS NULL OR NOT private.pv_emergency_is_owner(v_user) THEN
    RAISE EXCEPTION 'owner_only';
  END IF;

  SELECT safe_mode_until INTO v_until
  FROM private.pv_emergency_state
  WHERE singleton = true
  FOR UPDATE;

  v_was_active := v_until IS NOT NULL AND v_until > now();

  IF p_enabled THEN
    IF NOT v_was_active THEN
      v_until := now() + interval '5 hours';
      UPDATE private.pv_emergency_state
      SET safe_mode_until = v_until,
          activated_at = now(),
          activated_by = v_user,
          activation_reason = left(coalesce(p_reason,'owner_manual'),300),
          updated_at = now()
      WHERE singleton = true;
    END IF;
  ELSE
    v_until := NULL;
    UPDATE private.pv_emergency_state
    SET safe_mode_until = NULL,
        updated_at = now()
    WHERE singleton = true;
  END IF;

  INSERT INTO private.pv_emergency_audit_log(actor_id,action,details)
  VALUES (
    v_user,
    CASE
      WHEN p_enabled AND NOT v_was_active THEN 'safe_mode_enabled_manual'
      WHEN p_enabled AND v_was_active THEN 'safe_mode_manual_enable_requested_already_active'
      WHEN NOT p_enabled AND v_was_active THEN 'safe_mode_disabled_manual_by_owner'
      ELSE 'safe_mode_manual_disable_requested_already_off'
    END,
    jsonb_build_object(
      'until',v_until,
      'reason',left(coalesce(p_reason,''),300),
      'previously_active',v_was_active,
      'manual_override',true
    )
  );

  IF p_enabled AND NOT v_was_active THEN
    INSERT INTO public.pv21_notifications(user_id,title,body,idempotency_key)
    SELECT u.id,
      '🛡️ PlayVault وارد حالت امن شد',
      'مالک سامانه حالت امن را فعال کرده است. دسترسی عمومی موقتاً محدود شده و حداکثر پس از پنج ساعت به‌صورت خودکار بازمی‌گردد.',
      'pv-emergency-safe-mode-manual:' || to_char(date_trunc('minute',now()),'YYYYMMDDHH24MI') || ':' || u.id::text
    FROM auth.users u
    ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;

  RETURN jsonb_build_object(
    'ok',true,
    'safe_mode',p_enabled,
    'until',v_until,
    'manual_override',true
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_prepare_playvault_security_alert(p_event_key text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
DECLARE
  v_event public.pv_security_alert_events%rowtype;
  v_inserted integer := 0;
  v_recipient_total integer := 0;
  v_body text;
BEGIN
  SELECT * INTO v_event
  FROM public.pv_security_alert_events
  WHERE event_key = p_event_key
    AND (
      delivery_status IN ('pending','failed')
      OR (delivery_status = 'processing' AND created_at < now() - interval '5 minutes')
    )
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('claimed', false);
  END IF;

  UPDATE public.pv_security_alert_events
  SET delivery_status = 'processing',
      attempt_count = attempt_count + 1,
      last_error = NULL
  WHERE event_key = p_event_key;

  v_body := v_event.title || E'\n\n' || v_event.summary ||
    CASE WHEN v_event.risk_score IS NOT NULL
      THEN E'\n\nامتیاز خطر تخمینی: ' || v_event.risk_score::text || '٪'
      ELSE '' END ||
    CASE WHEN v_event.confidence_score IS NOT NULL
      THEN E'\nمیزان اطمینان ارزیابی: ' || v_event.confidence_score::text || '٪'
      ELSE '' END ||
    CASE WHEN v_event.target_role IS NOT NULL
      THEN E'\nحساب هدف: ' || v_event.target_role
      ELSE '' END ||
    E'\n\nاین گزارش خصوصی برای مالک و مدیران ارسال شده است.';

  INSERT INTO public.pv21_notifications (user_id,title,body,idempotency_key)
  SELECT recipients.user_id,
         '🛡️ هشدار امنیتی PlayVault',
         v_body,
         'security-alert:' || v_event.event_key || ':' || recipients.user_id::text
  FROM (
    SELECT user_id FROM public.pv22_admins
    UNION
    SELECT user_id FROM public.pv22_owners
  ) recipients
  WHERE NOT EXISTS (
    SELECT 1 FROM public.pv21_notifications n
    WHERE n.idempotency_key = 'security-alert:' || v_event.event_key || ':' || recipients.user_id::text
  );
  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  SELECT count(*) INTO v_recipient_total
  FROM (
    SELECT user_id FROM public.pv22_admins
    UNION
    SELECT user_id FROM public.pv22_owners
  ) recipients;

  RETURN jsonb_build_object(
    'claimed', true,
    'admins_notified', v_recipient_total,
    'notifications_inserted', v_inserted,
    'title', v_event.title,
    'summary', v_event.summary,
    'risk_score', v_event.risk_score,
    'confidence_score', v_event.confidence_score,
    'target_user_id', v_event.target_user_id,
    'target_role', v_event.target_role,
    'evidence', v_event.evidence,
    'event_key', v_event.event_key
  );
END;
$function$;

GRANT EXECUTE ON FUNCTION public.pv_emergency_set_safe_mode(boolean,text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv_prepare_playvault_security_alert(text) TO service_role;
