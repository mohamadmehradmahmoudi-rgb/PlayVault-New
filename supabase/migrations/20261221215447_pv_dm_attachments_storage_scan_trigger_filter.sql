drop trigger if exists pv_storage_scan_queue_after_insert on storage.objects;
create trigger pv_storage_scan_queue_after_insert
after insert or update of bucket_id,name,metadata,user_metadata,version on storage.objects
for each row
when (new.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'))
execute function private.pv_enqueue_storage_scan();
