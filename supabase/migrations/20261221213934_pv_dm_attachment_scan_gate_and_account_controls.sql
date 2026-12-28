
drop policy if exists pv_dm_attachments_insert on storage.objects;
create policy pv_dm_attachments_insert on storage.objects
for insert to authenticated
with check (
  bucket_id='pv-dm-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
  and (storage.foldername(name))[2] is not null
  and (storage.foldername(name))[2] <> auth.uid()::text
  and exists (select 1 from auth.users u where u.id=(storage.foldername(name))[2]::uuid)
  and not exists (
    select 1 from public.pv22_account_controls c
    where c.user_id=auth.uid()
      and (c.status='deactivated' or (c.status='banned' and (c.expires_at is null or c.expires_at>now())))
  )
  and not exists (
    select 1 from public.pv22_user_blocks b
    where (b.blocker_id=auth.uid() and b.blocked_id=(storage.foldername(name))[2]::uuid)
       or (b.blocker_id=(storage.foldername(name))[2]::uuid and b.blocked_id=auth.uid())
  )
);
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
  and exists (
    select 1 from private.pv_storage_scan_queue q
    where q.bucket_id='pv-dm-attachments'
      and q.object_name=name
      and q.status='clean'
  )
);
