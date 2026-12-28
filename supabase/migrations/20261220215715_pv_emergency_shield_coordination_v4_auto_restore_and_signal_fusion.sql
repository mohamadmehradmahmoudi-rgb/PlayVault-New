
CREATE OR REPLACE FUNCTION private.pv_emergency_create_incident(
  p_target_user_id uuid,
  p_risk_score integer,
  p_reason text,
  p_recommendation text DEFAULT '',
  p_evidence jsonb DEFAULT '{}'::jsonb
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_id uuid;
  v_target uuid;
  v_online boolean := false;
  v_alert_slot_available boolean := false;
BEGIN
  IF p_risk_score < 85 OR p_risk_score > 100
     OR p_reason IS NULL OR char_length(btrim(p_reason)) NOT BETWEEN 1 AND 1200 THEN
    RAISE EXCEPTION 'invalid_emergency_incident';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('playvault_emergency_single_user_target', 0));

  SELECT NOT EXISTS (
    SELECT 1 FROM private.pv_emergency_incidents i
    WHERE i.target_user_id IS NOT NULL
      AND (
        i.status = 'active'
        OR (i.status = 'acknowledged' AND i.created_at > now() - interval '10 minutes')
      )
  )
  AND NOT EXISTS (
    SELECT 1 FROM private.pv_emergency_state s
    WHERE s.singleton = true AND s.safe_mode_until > now()
  )
  INTO v_alert_slot_available;

  -- Alert only the actual account tied to the verified security signal.
  -- Never pick an unrelated online visitor at random.
  IF v_alert_slot_available AND p_target_user_id IS NOT NULL THEN
    SELECT p.user_id INTO v_target
    FROM public.pv246_presence p
    WHERE p.user_id = p_target_user_id
      AND p.last_seen_at > now() - interval '2 minutes'
      AND NOT EXISTS (SELECT 1 FROM public.pv22_owners o WHERE o.user_id = p.user_id)
      AND NOT EXISTS (SELECT 1 FROM public.pv22_admins a WHERE a.user_id = p.user_id)
      AND NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = p.user_id AND pr.role = 'admin')
      AND NOT EXISTS (
        SELECT 1 FROM private.pv_emergency_incidents i
        WHERE i.target_user_id = p.user_id
          AND i.status IN ('active','acknowledged')
          AND i.created_at > now() - interval '10 minutes'
      )
    ORDER BY p.last_seen_at DESC
    LIMIT 1;
  END IF;

  v_online := v_target IS NOT NULL;

  INSERT INTO private.pv_emergency_incidents(
    target_user_id, risk_score, reason, recommendation, evidence
  )
  VALUES (
    v_target,
    p_risk_score,
    left(btrim(p_reason), 1200),
    left(coalesce(p_recommendation, ''), 1200),
    CASE WHEN jsonb_typeof(p_evidence) = 'object' THEN p_evidence ELSE '{}'::jsonb END
  )
  RETURNING id INTO v_id;

  INSERT INTO private.pv_emergency_audit_log(action, incident_id, details)
  VALUES (
    'high_risk_incident_created',
    v_id,
    jsonb_build_object(
      'risk_score', p_risk_score,
      'target_online', v_online,
      'target_user_id', v_target,
      'alert_slot_available', v_alert_slot_available,
      'random_user_assignment', false
    )
  );

  RETURN jsonb_build_object(
    'ok', true,
    'incident_id', v_id,
    'target_alert_enabled', v_online,
    'target_user_id', v_target,
    'admin_alert', 'private_admin_panel_only',
    'telegram_sent', false,
    'site_notification_sent', false
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_chat_context(p_user_id uuid, p_incident_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_incident record;
  v_history jsonb;
  v_recent integer;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'service_role_only';
  END IF;
  IF EXISTS (
    SELECT 1 FROM private.pv_emergency_state
    WHERE singleton = true AND safe_mode_until > now()
  ) THEN
    RAISE EXCEPTION 'safe_mode_active';
  END IF;

  SELECT id, risk_score, reason, recommendation, status, target_user_id
  INTO v_incident
  FROM private.pv_emergency_incidents
  WHERE id = p_incident_id
    AND target_user_id = p_user_id
    AND status IN ('active','acknowledged');

  IF NOT FOUND OR private.pv_emergency_is_owner(p_user_id)
     OR private.pv_emergency_is_admin(p_user_id) THEN
    RAISE EXCEPTION 'incident_not_found';
  END IF;

  SELECT count(*) INTO v_recent
  FROM private.pv_emergency_chat_messages
  WHERE incident_id = p_incident_id
    AND sender_role = 'user'
    AND created_at > now() - interval '1 minute';
  IF v_recent >= 8 THEN RAISE EXCEPTION 'chat_rate_limited'; END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'role', CASE WHEN sender_role = 'user' THEN 'user' ELSE 'assistant' END,
    'content', content
  ) ORDER BY created_at), '[]'::jsonb)
  INTO v_history
  FROM (
    SELECT sender_role, content, created_at
    FROM private.pv_emergency_chat_messages
    WHERE incident_id = p_incident_id
    ORDER BY created_at DESC
    LIMIT 10
  ) recent;

  RETURN jsonb_build_object(
    'risk_score', v_incident.risk_score,
    'reason', v_incident.reason,
    'recommendation', v_incident.recommendation,
    'history', v_history
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_chat_store(
  p_user_id uuid, p_incident_id uuid, p_message text, p_reply text
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'service_role_only';
  END IF;
  IF EXISTS (
    SELECT 1 FROM private.pv_emergency_state
    WHERE singleton = true AND safe_mode_until > now()
  ) THEN
    RAISE EXCEPTION 'safe_mode_active';
  END IF;
  IF p_message IS NULL OR char_length(btrim(p_message)) NOT BETWEEN 1 AND 1500
     OR p_reply IS NULL OR char_length(btrim(p_reply)) NOT BETWEEN 1 AND 2500 THEN
    RAISE EXCEPTION 'invalid_message';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM private.pv_emergency_incidents
    WHERE id = p_incident_id AND target_user_id = p_user_id
      AND status IN ('active','acknowledged')
  ) THEN
    RAISE EXCEPTION 'incident_not_found';
  END IF;

  INSERT INTO private.pv_emergency_chat_messages(incident_id, sender_role, content)
  VALUES
    (p_incident_id, 'user', left(btrim(p_message), 1500)),
    (p_incident_id, 'assistant', left(btrim(p_reply), 2500));

  INSERT INTO private.pv_emergency_audit_log(actor_id, action, incident_id, details)
  VALUES (
    p_user_id, 'user_chat_message', p_incident_id,
    jsonb_build_object('message_length', char_length(p_message), 'reply_length', char_length(p_reply))
  );
  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_chat_send(p_incident_id uuid, p_message text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_reply text;
BEGIN
  IF v_user IS NULL OR private.pv_emergency_is_owner(v_user)
     OR private.pv_emergency_is_admin(v_user) THEN
    RAISE EXCEPTION 'not_allowed';
  END IF;
  IF EXISTS (
    SELECT 1 FROM private.pv_emergency_state
    WHERE singleton = true AND safe_mode_until > now()
  ) THEN
    RAISE EXCEPTION 'safe_mode_active';
  END IF;
  IF p_message IS NULL OR char_length(btrim(p_message)) NOT BETWEEN 1 AND 1500 THEN
    RAISE EXCEPTION 'invalid_message';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM private.pv_emergency_incidents
    WHERE id = p_incident_id AND target_user_id = v_user
      AND status IN ('active','acknowledged')
  ) THEN
    RAISE EXCEPTION 'incident_not_found';
  END IF;

  INSERT INTO private.pv_emergency_chat_messages(incident_id, sender_role, content)
  VALUES (p_incident_id, 'user', left(btrim(p_message), 1500));

  v_reply := 'ممنون که توضیح دادی. نگران نباش؛ فعلاً روی لینک‌ها یا پیام‌های مشکوک کلیک نکن و رمز یا کد ورودت را برای هیچ‌کس نفرست. لطفاً متن دقیق خطا یا کاری را که درست قبل از هشدار انجام دادی بنویس.';
  INSERT INTO private.pv_emergency_chat_messages(incident_id, sender_role, content)
  VALUES (p_incident_id, 'assistant', v_reply);

  INSERT INTO private.pv_emergency_audit_log(actor_id, action, incident_id, details)
  VALUES (v_user, 'user_chat_message', p_incident_id,
    jsonb_build_object('message_length', char_length(p_message)));

  RETURN jsonb_build_object('reply', v_reply, 'reported_to_private_admin_panel', true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_approve_and_lockdown(p_incident_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_count integer;
  v_until timestamptz;
  v_already_active boolean;
BEGIN
  IF v_user IS NULL OR NOT private.pv_emergency_is_owner(v_user) THEN
    RAISE EXCEPTION 'owner_only';
  END IF;

  SELECT safe_mode_until INTO v_until
  FROM private.pv_emergency_state
  WHERE singleton = true
  FOR UPDATE;
  v_already_active := v_until IS NOT NULL AND v_until > now();
  IF NOT v_already_active THEN
    v_until := now() + interval '5 hours';
  END IF;

  UPDATE private.pv_emergency_incidents
  SET public_approved_at = coalesce(public_approved_at, now()),
      safe_mode_activated_at = coalesce(safe_mode_activated_at, now())
  WHERE id = p_incident_id AND risk_score >= 85;
  IF NOT FOUND THEN RAISE EXCEPTION 'incident_not_found'; END IF;

  UPDATE private.pv_emergency_state
  SET safe_mode_until = v_until,
      activated_at = CASE WHEN v_already_active THEN activated_at ELSE now() END,
      activated_by = CASE WHEN v_already_active THEN activated_by ELSE v_user END,
      activation_reason = CASE WHEN v_already_active THEN activation_reason ELSE 'owner_approved_incident:' || p_incident_id::text END,
      updated_at = now()
  WHERE singleton = true;

  INSERT INTO private.pv_emergency_audit_log(actor_id, action, incident_id, details)
  VALUES (
    v_user,
    CASE WHEN v_already_active THEN 'owner_approved_incident_during_safe_mode' ELSE 'owner_approved_and_safe_mode_enabled' END,
    p_incident_id,
    jsonb_build_object('safe_mode_until', v_until, 'existing_window_preserved', v_already_active)
  );

  INSERT INTO public.pv21_notifications(user_id,title,body,idempotency_key)
  SELECT u.id,
    '🚨 هشدار امنیتی PlayVault',
    'یک رخداد امنیتی تأیید شد. سایت موقتاً در حالت امن قرار گرفته است؛ دسترسی کامل تا پایان بررسی فقط برای مالک فعال است.',
    'pv-emergency-public:' || p_incident_id::text || ':' || u.id::text
  FROM auth.users u
  ON CONFLICT (idempotency_key) DO NOTHING;

  RETURN jsonb_build_object('ok',true,'safe_mode_until',v_until,'public_notice_sent',true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_set_safe_mode(p_enabled boolean, p_reason text DEFAULT 'owner_manual'::text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_until timestamptz;
BEGIN
  IF v_user IS NULL OR NOT private.pv_emergency_is_owner(v_user) THEN
    RAISE EXCEPTION 'owner_only';
  END IF;

  SELECT safe_mode_until INTO v_until
  FROM private.pv_emergency_state
  WHERE singleton = true
  FOR UPDATE;

  IF NOT p_enabled AND v_until IS NOT NULL AND v_until > now() THEN
    RAISE EXCEPTION 'safe_mode_fixed_five_hours';
  END IF;

  IF p_enabled THEN
    IF v_until IS NULL OR v_until <= now() THEN
      v_until := now() + interval '5 hours';
      UPDATE private.pv_emergency_state
      SET safe_mode_until = v_until, activated_at = now(), activated_by = v_user,
          activation_reason = left(coalesce(p_reason,'owner_manual'),300), updated_at = now()
      WHERE singleton = true;
    END IF;
  ELSE
    v_until := NULL;
    UPDATE private.pv_emergency_state
    SET safe_mode_until = NULL, updated_at = now()
    WHERE singleton = true;
  END IF;

  INSERT INTO private.pv_emergency_audit_log(actor_id,action,details)
  VALUES (
    v_user,
    CASE WHEN p_enabled THEN 'safe_mode_enabled' ELSE 'safe_mode_disabled_after_expiry' END,
    jsonb_build_object('until',v_until,'reason',left(coalesce(p_reason,''),300))
  );

  IF p_enabled THEN
    INSERT INTO public.pv21_notifications(user_id,title,body,idempotency_key)
    SELECT u.id,'🛡️ PlayVault وارد حالت امن شد',
      'برای حفاظت از اطلاعات، دسترسی عمومی موقتاً محدود شده است. این وضعیت حداکثر پنج ساعت ادامه دارد.',
      'pv-emergency-safe-mode:' || to_char(date_trunc('minute',now()),'YYYYMMDDHH24MI') || ':' || u.id::text
    FROM auth.users u
    ON CONFLICT (idempotency_key) DO NOTHING;
  END IF;

  RETURN jsonb_build_object('ok',true,'safe_mode',p_enabled,'until',v_until);
END;
$function$;

CREATE OR REPLACE FUNCTION private.pv_emergency_expire_safe_mode()
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_count integer := 0;
BEGIN
  UPDATE private.pv_emergency_state
  SET safe_mode_until = NULL, updated_at = now()
  WHERE singleton = true
    AND safe_mode_until IS NOT NULL
    AND safe_mode_until <= now();
  IF FOUND THEN
    v_count := 1;
    INSERT INTO private.pv_emergency_audit_log(actor_id,action,details)
    VALUES (
      NULL,
      'safe_mode_automatically_expired',
      jsonb_build_object('expired_at',now(),'automatic_restore',true)
    );
  END IF;
  RETURN v_count;
END;
$function$;

REVOKE ALL ON FUNCTION private.pv_emergency_expire_safe_mode() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.pv_emergency_expire_safe_mode() TO postgres;

DO $$
DECLARE
  v_job_id bigint;
BEGIN
  FOR v_job_id IN SELECT jobid FROM cron.job WHERE jobname = 'pv_emergency_safe_mode_expiry'
  LOOP
    PERFORM cron.unschedule(v_job_id);
  END LOOP;
  PERFORM cron.schedule(
    'pv_emergency_safe_mode_expiry',
    '* * * * *',
    'select private.pv_emergency_expire_safe_mode();'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.pv_emergency_admin_dashboard()
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_until timestamptz;
  v_incidents jsonb;
  v_signals jsonb;
BEGIN
  IF v_user IS NULL
     OR NOT (private.pv_emergency_is_owner(v_user) OR private.pv_emergency_is_admin(v_user)) THEN
    RAISE EXCEPTION 'admin_or_owner_only';
  END IF;

  SELECT safe_mode_until INTO v_until
  FROM private.pv_emergency_state
  WHERE singleton = true;

  SELECT coalesce(jsonb_agg(x.row_data ORDER BY x.created_at DESC), '[]'::jsonb)
  INTO v_incidents
  FROM (
    SELECT i.created_at,
      jsonb_build_object(
        'id',i.id,'target_user_id',i.target_user_id,'risk_score',i.risk_score,
        'reason',i.reason,'recommendation',i.recommendation,'status',i.status,
        'created_at',i.created_at,'public_approved_at',i.public_approved_at,
        'chat',coalesce((
          SELECT jsonb_agg(jsonb_build_object(
            'sender_role',m.sender_role,'content',m.content,'created_at',m.created_at
          ) ORDER BY m.created_at)
          FROM private.pv_emergency_chat_messages m WHERE m.incident_id=i.id
        ),'[]'::jsonb)
      ) AS row_data
    FROM private.pv_emergency_incidents i
    WHERE i.created_at > now()-interval '30 days'
    ORDER BY i.created_at DESC
    LIMIT 100
  ) x;

  SELECT coalesce(jsonb_agg(s.row_data ORDER BY s.created_at DESC), '[]'::jsonb)
  INTO v_signals
  FROM (
    SELECT q.created_at,
      jsonb_build_object(
        'created_at',q.created_at,'severity',q.severity,'source',q.source,
        'title',q.title,'summary',q.summary,'user_id',q.user_id,'path',q.path
      ) AS row_data
    FROM (
      SELECT si.occurred_at AS created_at, si.severity::text AS severity,
        'auth_security'::text AS source, si.event_type::text AS title,
        left(si.summary,500)::text AS summary, NULL::uuid AS user_id,
        left(coalesce(si.request_path,''),180)::text AS path
      FROM private.pv_security_incidents si
      WHERE si.occurred_at > now()-interval '24 hours'

      UNION ALL
      SELECT a.created_at, 'notice'::text, 'rate_limit'::text, a.action::text,
        'رویداد ثبت‌شده توسط سامانه محدودسازی درخواست‌ها.'::text,
        a.user_id, NULL::text
      FROM public.pv33_abuse_events a
      WHERE a.created_at > now()-interval '24 hours'

      UNION ALL
      SELECT i.created_at, 'warning'::text, 'integrity'::text, i.event_type::text,
        left(coalesce(i.details,'{}'::jsonb)::text,500)::text,
        i.user_id, NULL::text
      FROM public.pv33_integrity_events i
      WHERE i.created_at > now()-interval '24 hours'

      UNION ALL
      SELECT e.created_at, 'warning'::text, coalesce(e.source,'security_alert')::text,
        e.title::text, left(e.summary,500)::text, NULL::uuid, NULL::text
      FROM public.pv_security_alert_events e
      WHERE e.created_at > now()-interval '24 hours'

      UNION ALL
      SELECT e.created_at, 'error'::text, 'runtime_error'::text, e.category::text,
        left(e.message,500)::text, e.user_id, left(coalesce(e.page_path,''),180)::text
      FROM public.pv29_error_events e
      WHERE e.created_at > now()-interval '24 hours'

      UNION ALL
      SELECT m.created_at, coalesce(m.severity,'info')::text, 'ai_moderation'::text,
        coalesce(m.category,m.target_type,'moderation_event')::text,
        left(coalesce(m.ai_reason,m.reason,m.content_snapshot,''),500)::text,
        m.user_id, NULL::text
      FROM public.pv22_moderation_queue m
      WHERE m.created_at > now()-interval '24 hours'
        AND (m.status IN ('pending','reviewing') OR m.severity IN ('high','critical'))

      UNION ALL
      SELECT l.created_at, 'info'::text, 'successful_login'::text,
        'ورود موفق'::text, left(coalesce(l.device,'دستگاه ثبت‌نشده'),300)::text,
        l.user_id, NULL::text
      FROM public.pv246_login_events l
      WHERE l.created_at > now()-interval '24 hours'

      UNION ALL
      SELECT d.created_at, 'warning'::text, 'database_ddl'::text,
        coalesce(d.command_tag,'DDL')::text,
        left(concat_ws(' · ',d.schema_name,d.object_type,d.object_identity),500)::text,
        NULL::uuid, NULL::text
      FROM public.pv_release_ddl_events d
      WHERE d.created_at > now()-interval '24 hours'
    ) q
    ORDER BY q.created_at DESC
    LIMIT 150
  ) s;

  RETURN jsonb_build_object(
    'mode',jsonb_build_object(
      'safe_mode',coalesce(v_until>now(),false),
      'until',CASE WHEN v_until>now() THEN v_until ELSE NULL END
    ),
    'incidents',v_incidents,
    'signals',v_signals
  );
END;
$function$;
