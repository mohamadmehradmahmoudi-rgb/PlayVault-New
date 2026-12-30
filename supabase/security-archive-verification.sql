-- Read-only verification of the nightly archive and private security history.
SELECT
  b.batch_date,
  b.status,
  b.cleanup_status,
  b.total_rows,
  (SELECT count(*) FROM pv_archive.records r WHERE r.batch_id=b.id) AS actual_archived_rows,
  b.table_counts->>'public.pv_security_alert_events' AS security_alert_events,
  b.table_counts->>'private.pv_security_incidents' AS security_incidents,
  b.table_counts->>'private.pv_emergency_audit_log' AS safe_room_audit_rows,
  b.table_counts->>'private.pv_emergency_incidents' AS emergency_incidents
FROM pv_archive.batches b
ORDER BY b.batch_date DESC
LIMIT 14;

-- Latest verified batch must contain every currently retained private security row.
WITH latest AS (
  SELECT id FROM pv_archive.batches
  WHERE status='completed'
  ORDER BY completed_at DESC LIMIT 1
)
SELECT
  'public.pv_security_alert_events' AS source_table,
  (SELECT count(*) FROM public.pv_security_alert_events) AS live_rows,
  (SELECT count(*) FROM pv_archive.records r JOIN latest l ON l.id=r.batch_id
   WHERE r.source_table='public.pv_security_alert_events') AS archived_rows
UNION ALL
SELECT
  'private.pv_security_incidents',
  (SELECT count(*) FROM private.pv_security_incidents) AS live_rows,
  (SELECT count(*) FROM pv_archive.records r JOIN latest l ON l.id=r.batch_id
   WHERE r.source_table='private.pv_security_incidents') AS archived_rows
UNION ALL
SELECT
  'private.pv_emergency_audit_log',
  (SELECT count(*) FROM private.pv_emergency_audit_log),
  (SELECT count(*) FROM pv_archive.records r JOIN latest l ON l.id=r.batch_id
   WHERE r.source_table='private.pv_emergency_audit_log')
UNION ALL
SELECT
  'private.pv_emergency_incidents',
  (SELECT count(*) FROM private.pv_emergency_incidents),
  (SELECT count(*) FROM pv_archive.records r JOIN latest l ON l.id=r.batch_id
   WHERE r.source_table='private.pv_emergency_incidents');
