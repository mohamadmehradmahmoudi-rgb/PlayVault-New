-- Allow private DM objects to be recorded in the existing ClamAV scan queue.
ALTER TABLE private.pv_storage_scan_queue
  DROP CONSTRAINT IF EXISTS pv_storage_scan_queue_bucket_id_check;

ALTER TABLE private.pv_storage_scan_queue
  ADD CONSTRAINT pv_storage_scan_queue_bucket_id_check
  CHECK (bucket_id IN ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'));
