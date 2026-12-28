DO $patch$
DECLARE
  v_def text;
  v_old text := $old$
      SELECT e.created_at, 'warning'::text, coalesce(e.source,'security_alert')::text,
        e.title::text, left(e.summary,500)::text, NULL::uuid, NULL::text
      FROM public.pv_security_alert_events e
      WHERE e.created_at > now()-interval '24 hours'
$old$;
  v_new text := $new$
      SELECT e.created_at,
        CASE WHEN e.target_role IN ('owner','admin') AND coalesce(e.risk_score,0) >= 70
          THEN 'critical'::text ELSE 'warning'::text END,
        coalesce(e.source,'security_alert')::text,
        e.title::text,
        left(
          e.summary ||
          CASE WHEN e.target_role IS NOT NULL THEN ' | حساب هدف: ' || e.target_role ELSE '' END ||
          CASE WHEN e.risk_score IS NOT NULL THEN ' | امتیاز خطر تخمینی: ' || e.risk_score::text || '%' ELSE '' END ||
          CASE WHEN e.confidence_score IS NOT NULL THEN ' | اطمینان ارزیابی: ' || e.confidence_score::text || '%' ELSE '' END ||
          CASE WHEN e.evidence <> '{}'::jsonb THEN ' | شواهد: ' || left(e.evidence::text,250) ELSE '' END,
          500
        )::text,
        e.target_user_id, NULL::text
      FROM public.pv_security_alert_events e
      WHERE e.created_at > now()-interval '24 hours'
$new$;
BEGIN
  SELECT pg_get_functiondef('public.pv_emergency_admin_dashboard()'::regprocedure) INTO v_def;
  IF position(v_old in v_def)=0 THEN
    RAISE EXCEPTION 'expected security-alert signal query was not found; dashboard unchanged';
  END IF;
  v_def := replace(v_def,v_old,v_new);
  EXECUTE v_def;
END
$patch$;
