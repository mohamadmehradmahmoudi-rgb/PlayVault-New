-- Preserve private security and Safe Room audit history in every verified nightly archive.
-- This runs BEFORE a batch transitions to completed, so cleanup_after_backup cannot
-- observe a completed batch until the private security records have also been archived.
CREATE OR REPLACE FUNCTION pv_archive.capture_private_security_records()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, pv_archive, pg_temp
AS $function$
DECLARE
  v_table text;
  v_count bigint;
  v_total bigint;
  v_counts jsonb := coalesce(NEW.table_counts, '{}'::jsonb);
BEGIN
  IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN
    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT NEW.id, 'public.pv_security_alert_events',
           jsonb_build_object('event_key', t.event_key), to_jsonb(t)
    FROM public.pv_security_alert_events AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT NEW.id, 'private.pv_security_incidents',
           jsonb_build_object('id', t.id), to_jsonb(t)
    FROM private.pv_security_incidents AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT NEW.id, 'private.pv_emergency_audit_log',
           jsonb_build_object('id', t.id), to_jsonb(t)
    FROM private.pv_emergency_audit_log AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT NEW.id, 'private.pv_emergency_incidents',
           jsonb_build_object('id', t.id), to_jsonb(t)
    FROM private.pv_emergency_incidents AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    FOREACH v_table IN ARRAY ARRAY[
      'public.pv_security_alert_events',
      'private.pv_security_incidents',
      'private.pv_emergency_audit_log',
      'private.pv_emergency_incidents'
    ] LOOP
      SELECT count(*) INTO v_count
      FROM pv_archive.records
      WHERE batch_id = NEW.id AND source_table = v_table;
      v_counts := v_counts || jsonb_build_object(v_table, v_count);
    END LOOP;

    SELECT count(*) INTO v_total
    FROM pv_archive.records
    WHERE batch_id = NEW.id;

    NEW.table_counts := v_counts;
    NEW.total_rows := v_total;
  END IF;

  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION pv_archive.capture_private_security_records() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS pv_archive_capture_private_security_records ON pv_archive.batches;
CREATE TRIGGER pv_archive_capture_private_security_records
BEFORE UPDATE OF status ON pv_archive.batches
FOR EACH ROW
WHEN (NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed')
EXECUTE FUNCTION pv_archive.capture_private_security_records();

-- Backfill the currently retained private audit/security rows into the latest
-- verified archive batch. No live rows are deleted or modified by this backfill.
DO $backfill$
DECLARE
  v_batch_id uuid;
  v_counts jsonb;
  v_total bigint;
BEGIN
  SELECT id INTO v_batch_id
  FROM pv_archive.batches
  WHERE status = 'completed'
  ORDER BY completed_at DESC
  LIMIT 1;

  IF v_batch_id IS NOT NULL THEN
    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT v_batch_id, 'public.pv_security_alert_events',
           jsonb_build_object('event_key', t.event_key), to_jsonb(t)
    FROM public.pv_security_alert_events AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT v_batch_id, 'private.pv_security_incidents',
           jsonb_build_object('id', t.id), to_jsonb(t)
    FROM private.pv_security_incidents AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT v_batch_id, 'private.pv_emergency_audit_log',
           jsonb_build_object('id', t.id), to_jsonb(t)
    FROM private.pv_emergency_audit_log AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    INSERT INTO pv_archive.records(batch_id, source_table, source_pk, row_data)
    SELECT v_batch_id, 'private.pv_emergency_incidents',
           jsonb_build_object('id', t.id), to_jsonb(t)
    FROM private.pv_emergency_incidents AS t
    ON CONFLICT (batch_id, source_table, source_pk) DO NOTHING;

    SELECT count(*) INTO v_total FROM pv_archive.records WHERE batch_id = v_batch_id;
    SELECT coalesce(jsonb_object_agg(source_table, row_count), '{}'::jsonb)
      INTO v_counts
    FROM (
      SELECT source_table, count(*) AS row_count
      FROM pv_archive.records
      WHERE batch_id = v_batch_id
        AND source_table IN (
          'public.pv_security_alert_events',
          'private.pv_security_incidents',
          'private.pv_emergency_audit_log',
          'private.pv_emergency_incidents'
        )
      GROUP BY source_table
    ) AS archived_private;

    UPDATE pv_archive.batches
    SET total_rows = v_total,
        table_counts = table_counts || v_counts
    WHERE id = v_batch_id;
  END IF;
END;
$backfill$;
