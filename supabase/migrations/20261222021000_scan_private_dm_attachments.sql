-- Ensure newly uploaded private DM attachments enter the ClamAV queue.
-- Storage reads are denied until the queue marks the object clean.
DROP TRIGGER IF EXISTS pv_storage_scan_queue_after_insert ON storage.objects;

CREATE TRIGGER pv_storage_scan_queue_after_insert
AFTER INSERT OR UPDATE OF bucket_id, name, metadata, user_metadata, version
ON storage.objects
FOR EACH ROW
WHEN (NEW.bucket_id IN ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'))
EXECUTE FUNCTION private.pv_enqueue_storage_scan();
