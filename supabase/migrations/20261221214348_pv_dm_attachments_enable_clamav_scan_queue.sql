alter table private.pv_storage_scan_queue drop constraint if exists pv_storage_scan_queue_bucket_id_check;
alter table private.pv_storage_scan_queue add constraint pv_storage_scan_queue_bucket_id_check
check (bucket_id = any (array['pv-game-files'::text,'pv24-payment-proofs'::text,'pv-dm-attachments'::text]));
