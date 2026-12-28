create or replace function private.pv_dm_typing_access(p_conversation_id uuid,p_user_id uuid)
returns boolean language plpgsql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_other uuid;
begin
  if p_user_id is null or auth.uid() is distinct from p_user_id
     or not private.pv_emergency_access_allowed() then return false; end if;
  if not exists(select 1 from public.pv22_participants p
    where p.conversation_id=p_conversation_id and p.user_id=p_user_id) then return false; end if;
  select p.user_id into v_other from public.pv22_participants p
    where p.conversation_id=p_conversation_id and p.user_id<>p_user_id limit 1;
  if v_other is null then return false; end if;
  return not exists(select 1 from public.pv22_user_blocks b
    where (b.blocker_id=p_user_id and b.blocked_id=v_other)
       or (b.blocker_id=v_other and b.blocked_id=p_user_id))
    and not exists(select 1 from public.pv22_blocks b
    where (b.blocker_id=p_user_id and b.blocked_id=v_other)
       or (b.blocker_id=v_other and b.blocked_id=p_user_id));
end;
$$;
grant execute on function private.pv_dm_typing_access(uuid,uuid) to authenticated;

alter table public.pv22_dm_messages
  add column if not exists reply_to_message_id uuid
  references public.pv22_dm_messages(id) on delete set null;
create index if not exists pv22_dm_messages_reply_to_idx
  on public.pv22_dm_messages(reply_to_message_id) where reply_to_message_id is not null;

create table if not exists public.pv22_dm_typing (
  conversation_id uuid not null references public.pv22_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  updated_at timestamptz not null default now(),
  primary key(conversation_id,user_id)
);
alter table public.pv22_dm_typing enable row level security;
revoke all on public.pv22_dm_typing from anon,authenticated;
grant select on public.pv22_dm_typing to authenticated;
drop policy if exists pv22_dm_typing_select_participants on public.pv22_dm_typing;
create policy pv22_dm_typing_select_participants on public.pv22_dm_typing
for select to authenticated using (private.pv_dm_typing_access(conversation_id,auth.uid()));

create or replace function public.pv2647_get_dm_conversation_id(p_other_user_id uuid)
returns uuid language plpgsql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_id uuid;
begin
  if v_user is null or p_other_user_id is null or p_other_user_id=v_user then
    raise exception 'invalid_conversation' using errcode='42501';
  end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if exists(select 1 from public.pv22_user_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_other_user_id)
       or (b.blocker_id=p_other_user_id and b.blocked_id=v_user))
    or exists(select 1 from public.pv22_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_other_user_id)
       or (b.blocker_id=p_other_user_id and b.blocked_id=v_user)) then return null; end if;
  select c.id into v_id from public.pv22_conversations c
  where exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=v_user)
    and exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=p_other_user_id)
    and (select count(*) from public.pv22_participants p where p.conversation_id=c.id)=2
  order by c.created_at asc,c.id asc limit 1;
  return v_id;
end;
$$;
revoke all on function public.pv2647_get_dm_conversation_id(uuid) from public,anon;
grant execute on function public.pv2647_get_dm_conversation_id(uuid) to authenticated;

create or replace function public.pv2647_set_dm_typing(p_conversation_id uuid,p_is_typing boolean)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_dm_typing_access(p_conversation_id,v_user) then
    raise exception 'typing_not_allowed' using errcode='42501';
  end if;
  if p_is_typing then
    insert into public.pv22_dm_typing(conversation_id,user_id,updated_at)
    values(p_conversation_id,v_user,now())
    on conflict(conversation_id,user_id) do update set updated_at=excluded.updated_at;
  else
    delete from public.pv22_dm_typing where conversation_id=p_conversation_id and user_id=v_user;
  end if;
  return true;
end;
$$;
revoke all on function public.pv2647_set_dm_typing(uuid,boolean) from public,anon;
grant execute on function public.pv2647_set_dm_typing(uuid,boolean) to authenticated;

create or replace function public.pv2647_dm_typing_status(p_conversation_id uuid)
returns table(user_id uuid,display_name text)
language plpgsql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_dm_typing_access(p_conversation_id,v_user) then
    raise exception 'typing_not_allowed' using errcode='42501';
  end if;
  return query
  select t.user_id,coalesce(p.display_name,'بازیکن')
  from public.pv22_dm_typing t
  left join public.pv21_profiles p on p.user_id=t.user_id
  where t.conversation_id=p_conversation_id and t.user_id<>v_user
    and t.updated_at>now()-interval '8 seconds';
end;
$$;
revoke all on function public.pv2647_dm_typing_status(uuid) from public,anon;
grant execute on function public.pv2647_dm_typing_status(uuid) to authenticated;

create or replace function public.pv2647_send_dm_v2(
  p_receiver_id uuid,
  p_message text,
  p_attachments jsonb default '[]'::jsonb,
  p_reply_to_message_id uuid default null
) returns boolean
language plpgsql security definer
set search_path to 'pg_catalog','public','storage','private'
as $$
declare
  v_sender uuid:=auth.uid(); v_item jsonb; v_path text; v_count integer:=0;
  v_ok boolean; v_new_id uuid; v_conversation_id uuid; v_reply_conversation_id uuid;
begin
  if v_sender is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then raise exception 'invalid_attachments' using errcode='22023'; end if;
  if jsonb_array_length(p_attachments)>5 then raise exception 'maximum_5_attachments' using errcode='22023'; end if;
  for v_item in select value from jsonb_array_elements(p_attachments) loop
    v_path:=v_item->>'path';
    if v_path is null or split_part(v_path,'/',1)<>v_sender::text
       or split_part(v_path,'/',2)<>p_receiver_id::text or length(v_path)>500
       or coalesce((v_item->>'size')::bigint,0)>10485760
       or coalesce(v_item->>'mime','') not in (
         'image/jpeg','image/png','image/webp','image/gif','application/pdf',
         'text/plain','application/zip','application/x-7z-compressed','application/vnd.rar'
       ) then raise exception 'invalid_attachment_metadata' using errcode='22023'; end if;
    select exists(select 1 from storage.objects o where o.bucket_id='pv-dm-attachments' and o.name=v_path) into v_ok;
    if not v_ok then raise exception 'attachment_upload_not_found' using errcode='22023'; end if;
    v_count:=v_count+1;
  end loop;
  if p_reply_to_message_id is not null then
    select m.conversation_id into v_reply_conversation_id from public.pv22_dm_messages m
    where m.id=p_reply_to_message_id
      and ((m.sender_id=v_sender and m.receiver_id=p_receiver_id)
        or (m.sender_id=p_receiver_id and m.receiver_id=v_sender));
    if not found then raise exception 'reply_target_not_in_conversation' using errcode='42501'; end if;
  end if;
  perform public.pv2647_send_dm(p_receiver_id,
    coalesce(nullif(btrim(p_message),''),case when v_count>0 then '📎 پیوست' else '' end));
  select m.id,m.conversation_id into v_new_id,v_conversation_id from public.pv22_dm_messages m
  where m.sender_id=v_sender and m.receiver_id=p_receiver_id
  order by m.created_at desc,m.id desc limit 1;
  if v_new_id is null then raise exception 'message_insert_failed'; end if;
  if p_reply_to_message_id is not null and v_reply_conversation_id is distinct from v_conversation_id then
    raise exception 'reply_target_not_in_active_conversation' using errcode='42501';
  end if;
  update public.pv22_dm_messages
    set attachments=case when v_count>0 then p_attachments else attachments end,
        reply_to_message_id=p_reply_to_message_id
  where id=v_new_id;
  return true;
end;
$$;
revoke all on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) from public,anon;
grant execute on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) to authenticated;

create index if not exists pv22_dm_typing_updated_at_idx on public.pv22_dm_typing(updated_at);
do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pv22_dm_typing') then
    alter publication supabase_realtime add table public.pv22_dm_typing;
  end if;
end $$;
