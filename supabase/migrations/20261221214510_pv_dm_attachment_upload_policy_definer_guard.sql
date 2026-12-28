
create or replace function public.pv_dm_attachment_can_upload(p_receiver_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, private
as $$
  select auth.uid() is not null
     and p_receiver_id is not null
     and p_receiver_id <> auth.uid()
     and private.pv_emergency_access_allowed()
     and exists (select 1 from auth.users u where u.id=p_receiver_id)
     and not exists (
       select 1 from public.pv22_account_controls c
       where c.user_id=auth.uid()
         and c.status in ('deactivated','banned')
         and (c.expires_at is null or c.expires_at>now())
     )
     and not exists (
       select 1 from (
         select s.action,s.expires_at
         from public.pv22_user_sanctions s
         where s.user_id=auth.uid()
           and s.action in ('ban','unban','deactivate','reactivate')
         order by s.created_at desc,s.id desc limit 1
       ) latest
       where latest.action in ('ban','deactivate')
         and (latest.expires_at is null or latest.expires_at>now())
     )
     and not exists (
       select 1 from public.pv22_user_blocks b
       where (b.blocker_id=auth.uid() and b.blocked_id=p_receiver_id)
          or (b.blocker_id=p_receiver_id and b.blocked_id=auth.uid())
     )
     and not exists (
       select 1 from public.pv22_blocks b
       where (b.blocker_id=auth.uid() and b.blocked_id=p_receiver_id)
          or (b.blocker_id=p_receiver_id and b.blocked_id=auth.uid())
     );
$$;
revoke all on function public.pv_dm_attachment_can_upload(uuid) from public, anon;
grant execute on function public.pv_dm_attachment_can_upload(uuid) to authenticated;

drop policy if exists pv_dm_attachments_insert on storage.objects;
create policy pv_dm_attachments_insert on storage.objects
for insert to authenticated
with check (
  bucket_id='pv-dm-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
  and (storage.foldername(name))[2] is not null
  and public.pv_dm_attachment_can_upload((storage.foldername(name))[2]::uuid)
);
