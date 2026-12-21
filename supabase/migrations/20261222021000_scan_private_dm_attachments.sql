-- Ensure newly uploaded private DM attachments enter the ClamAV queue.
-- Expand the queue constraint before enabling the Storage trigger so no upload
-- can hit a trigger whose queue insert is rejected by the old bucket allowlist.
ALTER TABLE private.pv_storage_scan_queue
  DROP CONSTRAINT IF EXISTS pv_storage_scan_queue_bucket_id_check;

ALTER TABLE private.pv_storage_scan_queue
  ADD CONSTRAINT pv_storage_scan_queue_bucket_id_check
  CHECK (bucket_id IN ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'));

-- Storage reads are denied until the queue marks the object clean.
DROP TRIGGER IF EXISTS pv_storage_scan_queue_after_insert ON storage.objects;

CREATE TRIGGER pv_storage_scan_queue_after_insert
AFTER INSERT OR UPDATE OF bucket_id, name, metadata, user_metadata, version
ON storage.objects
FOR EACH ROW
WHEN (NEW.bucket_id IN ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'))
EXECUTE FUNCTION private.pv_enqueue_storage_scan();
