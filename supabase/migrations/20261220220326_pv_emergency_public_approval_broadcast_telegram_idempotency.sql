
CREATE TABLE IF NOT EXISTS private.pv_emergency_public_broadcasts (
  incident_id uuid PRIMARY KEY REFERENCES private.pv_emergency_incidents(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed')),
  attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0 AND attempt_count <= 3),
  telegram_message_id bigint,
  last_error text,
  last_attempt_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON TABLE private.pv_emergency_public_broadcasts FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.pv_emergency_public_broadcast_context(p_incident_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_incident record;
  v_broadcast record;
  v_until timestamptz;
BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' THEN
    RAISE EXCEPTION 'service_role_only';
  END IF;

  SELECT id, public_approved_at, safe_mode_activated_at
  INTO v_incident
  FROM private.pv_emergency_incidents
  WHERE id = p_incident_id AND risk_score >= 85;
  IF NOT FOUND THEN RAISE EXCEPTION 'incident_not_found'; END IF;

  SELECT safe_mode_until INTO v_until
  FROM private.pv_emergency_state WHERE singleton = true;

  SELECT status,attempt_count INTO v_broadcast
  FROM private.pv_emergency_public_broadcasts
  WHERE incident_id = p_incident_id;

  RETURN jsonb_build_object(
    'incident_id',v_incident.id,
    'public_approved_at',v_incident.public_approved_at,
    'safe_mode_activated_at',v_incident.safe_mode_activated_at,
    'safe_mode_active',coalesce(v_until>now(),false),
    'safe_mode_until',CASE WHEN v_until>now() THEN v_until ELSE NULL END,
    'broadcast_status',v_broadcast.status,
    'broadcast_attempts',coalesce(v_broadcast.attempt_count,0)
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_claim_public_broadcast(p_incident_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_inserted integer;
  v_attempt integer;
  v_status text;
  v_count integer;
BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' THEN
    RAISE EXCEPTION 'service_role_only';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM private.pv_emergency_incidents
    WHERE id=p_incident_id AND public_approved_at IS NOT NULL
      AND safe_mode_activated_at IS NOT NULL
  ) THEN
    RAISE EXCEPTION 'owner_approval_required';
  END IF;

  INSERT INTO private.pv_emergency_public_broadcasts(incident_id)
  VALUES (p_incident_id)
  ON CONFLICT (incident_id) DO NOTHING;
  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted = 1 THEN
    UPDATE private.pv_emergency_public_broadcasts
    SET status='pending',attempt_count=1,last_attempt_at=now(),updated_at=now()
    WHERE incident_id=p_incident_id
    RETURNING attempt_count INTO v_attempt;
    RETURN jsonb_build_object('claimed',true,'attempt',v_attempt,'status','pending');
  END IF;

  UPDATE private.pv_emergency_public_broadcasts
  SET status='pending',attempt_count=attempt_count+1,last_attempt_at=now(),
      last_error=NULL,updated_at=now()
  WHERE incident_id=p_incident_id
    AND attempt_count < 3
    AND (
      status='failed'
      OR (status='pending' AND last_attempt_at < now()-interval '2 minutes')
    )
  RETURNING attempt_count INTO v_attempt;

  IF FOUND THEN
    RETURN jsonb_build_object('claimed',true,'attempt',v_attempt,'status','pending');
  END IF;

  SELECT status,attempt_count INTO v_status,v_count
  FROM private.pv_emergency_public_broadcasts
  WHERE incident_id=p_incident_id;

  RETURN jsonb_build_object(
    'claimed',false,'attempt',coalesce(v_count,0),'status',coalesce(v_status,'unknown')
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv_emergency_finish_public_broadcast(
  p_incident_id uuid,
  p_status text,
  p_telegram_message_id bigint DEFAULT NULL,
  p_error text DEFAULT NULL
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' THEN
    RAISE EXCEPTION 'service_role_only';
  END IF;
  IF p_status NOT IN ('sent','failed') THEN
    RAISE EXCEPTION 'invalid_broadcast_status';
  END IF;

  UPDATE private.pv_emergency_public_broadcasts
  SET status=p_status,
      telegram_message_id=CASE WHEN p_status='sent' THEN p_telegram_message_id ELSE telegram_message_id END,
      last_error=CASE WHEN p_status='failed' THEN left(coalesce(p_error,'telegram_delivery_failed'),300) ELSE NULL END,
      updated_at=now()
  WHERE incident_id=p_incident_id;
  RETURN FOUND;
END;
$function$;

REVOKE ALL ON FUNCTION public.pv_emergency_public_broadcast_context(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.pv_emergency_claim_public_broadcast(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.pv_emergency_finish_public_broadcast(uuid,text,bigint,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pv_emergency_public_broadcast_context(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.pv_emergency_claim_public_broadcast(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.pv_emergency_finish_public_broadcast(uuid,text,bigint,text) TO service_role;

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
  FROM private.pv_emergency_state WHERE singleton = true;

  SELECT coalesce(jsonb_agg(x.row_data ORDER BY x.created_at DESC), '[]'::jsonb)
  INTO v_incidents
  FROM (
    SELECT i.created_at,
      jsonb_build_object(
        'id',i.id,'target_user_id',i.target_user_id,'risk_score',i.risk_score,
        'reason',i.reason,'recommendation',i.recommendation,'status',i.status,
        'created_at',i.created_at,'public_approved_at',i.public_approved_at,
        'public_broadcast_status',(SELECT b.status FROM private.pv_emergency_public_broadcasts b WHERE b.incident_id=i.id),
        'public_broadcast_attempts',(SELECT b.attempt_count FROM private.pv_emergency_public_broadcasts b WHERE b.incident_id=i.id),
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
