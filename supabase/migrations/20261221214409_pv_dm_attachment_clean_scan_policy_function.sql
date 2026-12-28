
create or replace function public.pv_dm_attachment_is_clean(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select auth.uid() is not null
     and (
       split_part(coalesce(p_object_name,''),'/',1)=auth.uid()::text
       or split_part(coalesce(p_object_name,''),'/',2)=auth.uid()::text
     )
     and exists (
       select 1 from private.pv_storage_scan_queue q
       where q.bucket_id='pv-dm-attachments'
         and q.object_name=p_object_name
         and q.status='clean'
     );
$$;
revoke all on function public.pv_dm_attachment_is_clean(text) from public, anon;
grant execute on function public.pv_dm_attachment_is_clean(text) to authenticated;

drop policy if exists pv_dm_attachments_read on storage.objects;
create policy pv_dm_attachments_read on storage.objects
for select to authenticated
using (
  bucket_id='pv-dm-attachments'
  and (
    (storage.foldername(name))[1]=auth.uid()::text
    or (storage.foldername(name))[2]=auth.uid()::text
  )
  and exists (
    select 1 from public.pv22_dm_messages m
    where m.attachments @> jsonb_build_array(jsonb_build_object('path',name))
      and (
        (m.sender_id=auth.uid() and m.receiver_id=(storage.foldername(name))[2]::uuid)
        or (m.receiver_id=auth.uid() and m.sender_id=(storage.foldername(name))[1]::uuid)
      )
  )
  and public.pv_dm_attachment_is_clean(name)
);
