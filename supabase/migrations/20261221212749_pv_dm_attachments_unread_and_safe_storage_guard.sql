
alter table public.pv22_dm_messages
  add column if not exists attachments jsonb not null default '[]'::jsonb;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values (
  'pv-dm-attachments','pv-dm-attachments',false,10485760,
  array['image/jpeg','image/png','image/webp','image/gif','application/pdf','text/plain','application/zip','application/x-7z-compressed','application/vnd.rar']
)
on conflict (id) do update set
  public=false,
  file_size_limit=10485760,
  allowed_mime_types=excluded.allowed_mime_types;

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
);
drop policy if exists pv_dm_attachments_delete_own on storage.objects;
create policy pv_dm_attachments_delete_own on storage.objects
for delete to authenticated
using (
  bucket_id='pv-dm-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
  and not exists (
    select 1 from public.pv22_dm_messages m
    where m.attachments @> jsonb_build_array(jsonb_build_object('path',name))
  )
);

drop policy if exists pv_emergency_storage_owner_only on storage.objects;
create policy pv_emergency_storage_owner_only on storage.objects
as restrictive for all to anon, authenticated
using (private.pv_emergency_access_allowed())
with check (private.pv_emergency_access_allowed());

create or replace function public.pv2647_send_dm_with_attachments(
  p_receiver_id uuid,
  p_message text,
  p_attachments jsonb
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, storage, private
as $$
declare
  v_sender uuid := auth.uid();
  v_item jsonb;
  v_path text;
  v_count integer := 0;
  v_ok boolean;
begin
  if v_sender is null then raise exception 'Authentication required' using errcode='28000'; end if;
  if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then
    raise exception 'Invalid attachments' using errcode='22023';
  end if;
  if jsonb_array_length(p_attachments)>5 then raise exception 'Maximum 5 attachments' using errcode='22023'; end if;
  for v_item in select value from jsonb_array_elements(p_attachments) loop
    v_path := v_item->>'path';
    if v_path is null or split_part(v_path,'/',1)<>v_sender::text
       or split_part(v_path,'/',2)<>p_receiver_id::text
       or length(v_path)>500
       or coalesce((v_item->>'size')::bigint,0)>10485760
       or coalesce(v_item->>'mime','') not in (
         'image/jpeg','image/png','image/webp','image/gif','application/pdf',
         'text/plain','application/zip','application/x-7z-compressed','application/vnd.rar'
       )
    then raise exception 'Invalid attachment metadata' using errcode='22023'; end if;
    select exists(select 1 from storage.objects o where o.bucket_id='pv-dm-attachments' and o.name=v_path)
      into v_ok;
    if not v_ok then raise exception 'Attachment upload not found' using errcode='22023'; end if;
    v_count := v_count+1;
  end loop;

  perform public.pv2647_send_dm(p_receiver_id, coalesce(nullif(btrim(p_message),''),'📎 پیوست'));
  if v_count>0 then
    update public.pv22_dm_messages m
       set attachments=p_attachments
     where m.id=(
       select x.id from public.pv22_dm_messages x
       where x.sender_id=v_sender and x.receiver_id=p_receiver_id
       order by x.created_at desc,x.id desc limit 1
     );
  end if;
  return true;
end;
$$;

create or replace function public.pv22_dm_unread_counts()
returns table(other_user_id uuid, unread_count bigint)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select m.sender_id, count(*)::bigint
  from public.pv22_dm_messages m
  where auth.uid() is not null
    and m.receiver_id=auth.uid()
    and m.read_at is null
  group by m.sender_id;
$$;

revoke all on function public.pv2647_send_dm_with_attachments(uuid,text,jsonb) from public, anon;
grant execute on function public.pv2647_send_dm_with_attachments(uuid,text,jsonb) to authenticated;
revoke all on function public.pv22_dm_unread_counts() from public, anon;
grant execute on function public.pv22_dm_unread_counts() to authenticated;
