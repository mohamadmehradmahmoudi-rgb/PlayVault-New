-- PlayVault non-destructive security smoke checks.
-- Read-only. Run as a database owner in Supabase SQL Editor.
-- No user rows, Storage objects, settings, or sessions are modified.

select
  current_database() as database_name,
  (select count(*)::int from pg_tables where schemaname='public') as public_tables,
  (select count(*)::int from pg_tables where schemaname='public' and rowsecurity) as public_tables_with_rls,
  (select count(*)::int from pg_tables where schemaname='public' and not rowsecurity) as public_tables_without_rls,
  (select count(*)::int from storage.buckets where id in ('pv-game-files','pv24-payment-proofs') and public=false) as private_playvault_buckets,
  (select count(*)::int from storage.objects where bucket_id in ('pv-game-files','pv24-payment-proofs')) as playvault_storage_objects,
  (select count(*)::int from private.pv_storage_scan_queue where status='pending') as pending_scans,
  (select count(*)::int from private.pv_storage_scan_queue where status='clean') as clean_scans,
  (select count(*)::int from private.pv_storage_scan_queue where status='quarantined') as quarantined_scans,
  (select count(*)::int from private.pv_storage_scan_queue where status='error') as scan_errors;

select
  has_table_privilege('anon','public.profiles','SELECT') as anon_can_select_profiles,
  has_table_privilege('anon','public.pv21_notifications','SELECT') as anon_can_select_notifications,
  has_table_privilege('anon','private.pv_storage_scan_queue','SELECT') as anon_can_select_scan_queue,
  has_table_privilege('authenticated','private.pv_storage_scan_queue','SELECT') as user_can_select_scan_queue,
  has_function_privilege('anon','public.pv_storage_scan_list_pending()','EXECUTE') as anon_can_list_pending,
  has_function_privilege('authenticated','public.pv_storage_scan_list_pending()','EXECUTE') as user_can_list_pending,
  has_function_privilege('anon','public.pv_storage_scan_record_result(uuid,text,text,text,integer)','EXECUTE') as anon_can_write_scan_result,
  has_function_privilege('authenticated','public.pv_storage_scan_record_result(uuid,text,text,text,integer)','EXECUTE') as user_can_write_scan_result,
  has_function_privilege('anon','private.pv_enqueue_storage_scan()','EXECUTE') as anon_can_execute_trigger_function,
  has_function_privilege('authenticated','private.pv_enqueue_storage_scan()','EXECUTE') as user_can_execute_trigger_function;

-- Expected security results: client permissions above should be false.
-- Private Storage downloads should remain unavailable until the queue status is 'clean'.
