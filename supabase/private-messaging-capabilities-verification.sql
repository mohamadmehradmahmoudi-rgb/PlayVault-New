-- Read-only verification for the private messaging capability migration.
-- Run only after applying the staged migration to an isolated Supabase staging branch.
select table_name, row_security
from information_schema.tables t
join pg_class c on c.relname=t.table_name
join pg_namespace n on n.oid=c.relnamespace and n.nspname=t.table_schema
where t.table_schema='public'
  and t.table_name in ('pv_contact_shares','pv_stories','pv_view_once_media','pv_user_devices','pv_group_call_rooms','pv_group_call_participants')
order by table_name;

select policyname, tablename, cmd, roles
from pg_policies
where schemaname='public'
  and tablename in ('pv_contact_shares','pv_stories','pv_view_once_media','pv_user_devices','pv_group_call_rooms','pv_group_call_participants')
order by tablename, policyname;

select id, name, public, file_size_limit
from storage.buckets
where id in ('pv-stories','pv-view-once')
order by id;

select p.proname,
       has_function_privilege('anon',p.oid,'EXECUTE') as anon_can_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_can_execute,
       has_function_privilege('service_role',p.oid,'EXECUTE') as service_role_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
  and p.proname in ('pv_claim_view_once_media','pv_view_once_is_clean','pv_is_device_active')
order by p.proname;

select bucket_id,status,count(*) as objects
from private.pv_storage_scan_queue
where bucket_id='pv-view-once'
group by bucket_id,status
order by status;

select jobname,schedule
from cron.job
where jobname='pv-expired-story-cleanup';

-- The expected result is: all six tables have RLS; both buckets are private;
-- claim/is_clean execute only as service_role; device status is authenticated;
-- scanner queue knows pv-view-once; hourly cleanup job exists.
