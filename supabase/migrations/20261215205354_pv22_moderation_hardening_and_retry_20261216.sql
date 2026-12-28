
ALTER TABLE public.pv22_user_sanctions
  ADD COLUMN IF NOT EXISTS idempotency_key text;
ALTER TABLE public.pv21_notifications
  ADD COLUMN IF NOT EXISTS idempotency_key text;
ALTER TABLE public.pv22_admin_audit_log
  ADD COLUMN IF NOT EXISTS idempotency_key text;

CREATE UNIQUE INDEX IF NOT EXISTS pv22_user_sanctions_idempotency_key_uidx
  ON public.pv22_user_sanctions (idempotency_key);
CREATE UNIQUE INDEX IF NOT EXISTS pv21_notifications_idempotency_key_uidx
  ON public.pv21_notifications (idempotency_key);
CREATE UNIQUE INDEX IF NOT EXISTS pv22_admin_audit_log_idempotency_key_uidx
  ON public.pv22_admin_audit_log (idempotency_key);

CREATE INDEX IF NOT EXISTS pv22_reports_reporter_created_idx
  ON public.pv22_reports (reporter_id, created_at DESC);
CREATE INDEX IF NOT EXISTS pv22_reports_target_pending_idx
  ON public.pv22_reports (target_type, target_id, status);

CREATE OR REPLACE FUNCTION public.pv22_guard_report_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, pg_temp
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_target_user uuid;
  v_snapshot text;
  v_target_id text;
  v_recent_count integer;
BEGIN
  IF v_uid IS NULL OR NEW.reporter_id IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'report_authentication_required' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pv22_report:' || v_uid::text, 0)
  );

  NEW.reason := btrim(coalesce(NEW.reason, ''));
  IF char_length(NEW.reason) NOT BETWEEN 5 AND 500 THEN
    RAISE EXCEPTION 'report_reason_must_be_5_to_500_chars' USING ERRCODE = '22023';
  END IF;

  v_target_id := btrim(coalesce(NEW.target_id, ''));
  IF NEW.target_type = 'community' THEN
    IF v_target_id !~ '^[0-9]{1,18}$' THEN
      RAISE EXCEPTION 'invalid_community_target' USING ERRCODE = '22023';
    END IF;
    SELECT m.user_id, coalesce(m.body, '')
      INTO v_target_user, v_snapshot
    FROM public.pv22_community_messages m
    WHERE m.id = v_target_id::bigint;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'reported_community_message_not_found' USING ERRCODE = '23503';
    END IF;
    v_target_id := v_target_id::bigint::text;
  ELSIF NEW.target_type = 'dm' THEN
    IF v_target_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
      RAISE EXCEPTION 'invalid_dm_target' USING ERRCODE = '22023';
    END IF;
    SELECT m.sender_id, coalesce(m.content, m.body, '')
      INTO v_target_user, v_snapshot
    FROM public.pv22_dm_messages m
    JOIN public.pv22_participants p ON p.conversation_id = m.conversation_id
    WHERE m.id = v_target_id::uuid
      AND p.user_id = v_uid;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'reported_dm_not_found_or_not_participant' USING ERRCODE = '42501';
    END IF;
    v_target_id := v_target_id::uuid::text;
  ELSE
    RAISE EXCEPTION 'unsupported_report_target_type' USING ERRCODE = '22023';
  END IF;

  IF v_target_user IS NULL OR v_target_user = v_uid THEN
    RAISE EXCEPTION 'invalid_report_target_user' USING ERRCODE = '22023';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.pv22_reports r
    WHERE r.reporter_id = v_uid
      AND r.target_type = NEW.target_type
      AND r.target_id = v_target_id
      AND r.status = 'pending'
  ) THEN
    RAISE EXCEPTION 'duplicate_pending_report' USING ERRCODE = '23505';
  END IF;

  SELECT count(*)::integer INTO v_recent_count
  FROM public.pv22_reports r
  WHERE r.reporter_id = v_uid
    AND r.created_at > now() - interval '1 hour';
  IF v_recent_count >= 10 THEN
    RAISE EXCEPTION 'report_rate_limit_exceeded' USING ERRCODE = '54000';
  END IF;

  NEW.target_id := v_target_id;
  NEW.target_user_id := v_target_user;
  NEW.target_content_snapshot := left(coalesce(v_snapshot, ''), 8000);
  NEW.created_at := now();
  NEW.status := 'pending';
  NEW.reviewed_at := NULL;
  NEW.reviewed_by := NULL;
  NEW.resolution := NULL;
  NEW.moderator_note := NULL;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.pv22_guard_report_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS pv22_reports_guard_before_insert ON public.pv22_reports;
CREATE TRIGGER pv22_reports_guard_before_insert
  BEFORE INSERT ON public.pv22_reports
  FOR EACH ROW EXECUTE FUNCTION public.pv22_guard_report_insert();

DROP TRIGGER IF EXISTS pv22_community_moderation_enqueue_update ON public.pv22_community_messages;
CREATE TRIGGER pv22_community_moderation_enqueue_update
  AFTER UPDATE OF body ON public.pv22_community_messages
  FOR EACH ROW
  WHEN (OLD.body IS DISTINCT FROM NEW.body)
  EXECUTE FUNCTION public.pv22_enqueue_community_moderation();

DROP TRIGGER IF EXISTS pv22_dm_moderation_enqueue_update ON public.pv22_dm_messages;
CREATE TRIGGER pv22_dm_moderation_enqueue_update
  AFTER UPDATE OF content, body ON public.pv22_dm_messages
  FOR EACH ROW
  WHEN (OLD.content IS DISTINCT FROM NEW.content OR OLD.body IS DISTINCT FROM NEW.body)
  EXECUTE FUNCTION public.pv22_enqueue_dm_moderation();

DROP TRIGGER IF EXISTS pv22_moderation_queue_retry_after_update ON public.pv22_moderation_queue;
CREATE TRIGGER pv22_moderation_queue_retry_after_update
  AFTER UPDATE OF status ON public.pv22_moderation_queue
  FOR EACH ROW
  WHEN (OLD.status = 'failed' AND NEW.status = 'pending')
  EXECUTE FUNCTION public.pv22_moderation_queue_insert_fn();
