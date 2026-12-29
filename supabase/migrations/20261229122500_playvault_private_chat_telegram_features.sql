-- PlayVault 2.1.0.0: Telegram-style private messaging foundation.
-- Existing messages, conversations and attachment scan gates are preserved.

alter table public.pv22_dm_messages
  add column if not exists deleted_for_everyone_at timestamptz,
  add column if not exists deleted_by uuid references auth.users(id) on delete set null,
  add column if not exists forwarded_from_message_id uuid references public.pv22_dm_messages(id) on delete set null,
  add column if not exists delete_after timestamptz;

create index if not exists pv22_dm_messages_conversation_created_idx
  on public.pv22_dm_messages(conversation_id, created_at desc, id desc);
create index if not exists pv22_dm_messages_forwarded_idx
  on public.pv22_dm_messages(forwarded_from_message_id)
  where forwarded_from_message_id is not null;

create or replace function private.pv_dm_is_participant(p_conversation_id uuid,p_user_id uuid)
returns boolean language sql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
  select exists(select 1 from public.pv22_participants p
    where p.conversation_id=p_conversation_id and p.user_id=p_user_id);
$$;
create or replace function private.pv_dm_users_share_conversation(p_user_id uuid,p_peer_id uuid)
returns boolean language sql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
  select p_user_id=p_peer_id or exists(
    select 1 from public.pv22_participants mine
    join public.pv22_participants theirs on theirs.conversation_id=mine.conversation_id
    where mine.user_id=p_user_id and theirs.user_id=p_peer_id
  );
$$;
create or replace function private.pv_dm_message_in_conversation(p_message_id uuid,p_conversation_id uuid)
returns boolean language sql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
  select exists(select 1 from public.pv22_dm_messages m
    where m.id=p_message_id and m.conversation_id=p_conversation_id
      and m.deleted_for_everyone_at is null);
$$;
revoke all on function private.pv_dm_is_participant(uuid,uuid) from public,anon;
revoke all on function private.pv_dm_users_share_conversation(uuid,uuid) from public,anon;
revoke all on function private.pv_dm_message_in_conversation(uuid,uuid) from public,anon;
grant execute on function private.pv_dm_is_participant(uuid,uuid) to authenticated;
grant execute on function private.pv_dm_users_share_conversation(uuid,uuid) to authenticated;
grant execute on function private.pv_dm_message_in_conversation(uuid,uuid) to authenticated;

create table if not exists public.pv22_dm_auto_delete (
  conversation_id uuid primary key references public.pv22_conversations(id) on delete cascade,
  seconds integer not null default 0 check(seconds in (0,86400,604800,2592000)),
  set_by uuid not null references auth.users(id) on delete cascade,
  updated_at timestamptz not null default now()
);
alter table public.pv22_dm_auto_delete enable row level security;
revoke all on public.pv22_dm_auto_delete from anon,authenticated;
grant select on public.pv22_dm_auto_delete to authenticated;
drop policy if exists pv22_dm_auto_delete_participants on public.pv22_dm_auto_delete;
create policy pv22_dm_auto_delete_participants on public.pv22_dm_auto_delete
for select to authenticated using (
  private.pv_dm_is_participant(conversation_id,(select auth.uid()))
);

create or replace function private.pv22_dm_apply_auto_delete()
returns trigger language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_seconds integer;
begin
  select seconds into v_seconds from public.pv22_dm_auto_delete
    where conversation_id=new.conversation_id;
  new.deleted_by:=null;
  new.deleted_for_everyone_at:=null;
  if coalesce(v_seconds,0)>0 then
    new.delete_after:=now()+make_interval(secs=>v_seconds);
  else
    new.delete_after:=null;
  end if;
  return new;
end;
$$;
drop trigger if exists pv22_dm_auto_delete_before_insert on public.pv22_dm_messages;
create trigger pv22_dm_auto_delete_before_insert
before insert on public.pv22_dm_messages
for each row execute function private.pv22_dm_apply_auto_delete();

create or replace function public.pv2647_set_dm_auto_delete(p_other_user_id uuid,p_seconds integer)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_conversation uuid;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_other_user_id is null or p_other_user_id=v_user or p_seconds is null
     or p_seconds not in (0,86400,604800,2592000) then
    raise exception 'invalid_auto_delete_setting' using errcode='22023';
  end if;
  select c.id into v_conversation from public.pv22_conversations c
  where exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=v_user)
    and exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=p_other_user_id)
    and (select count(*) from public.pv22_participants p where p.conversation_id=c.id)=2
  order by c.created_at asc limit 1;
  if v_conversation is null then raise exception 'conversation_not_found' using errcode='42501'; end if;
  insert into public.pv22_dm_auto_delete(conversation_id,seconds,set_by,updated_at)
    values(v_conversation,p_seconds,v_user,now())
  on conflict(conversation_id) do update set seconds=excluded.seconds,set_by=v_user,updated_at=now();
  return true;
end;
$$;
revoke all on function public.pv2647_set_dm_auto_delete(uuid,integer) from public,anon;
grant execute on function public.pv2647_set_dm_auto_delete(uuid,integer) to authenticated;

create table if not exists public.pv22_dm_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.pv22_dm_presence enable row level security;
revoke all on public.pv22_dm_presence from anon,authenticated;
grant select on public.pv22_dm_presence to authenticated;
drop policy if exists pv22_dm_presence_contacts_read on public.pv22_dm_presence;
create policy pv22_dm_presence_contacts_read on public.pv22_dm_presence
for select to authenticated using (
  private.pv_dm_users_share_conversation((select auth.uid()),user_id)
);

create table if not exists public.pv22_dm_message_reactions (
  message_id uuid not null references public.pv22_dm_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','😮','😢','🔥','👏','🎮','💯')),
  created_at timestamptz not null default now(),
  primary key(message_id,user_id)
);
alter table public.pv22_dm_message_reactions enable row level security;
revoke all on public.pv22_dm_message_reactions from anon, authenticated;
grant select,insert,update,delete on public.pv22_dm_message_reactions to authenticated;
drop policy if exists pv22_dm_reactions_read_participants on public.pv22_dm_message_reactions;
create policy pv22_dm_reactions_read_participants on public.pv22_dm_message_reactions
for select to authenticated using (
  exists(select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id
    where m.id=message_id and p.user_id=(select auth.uid()))
);
drop policy if exists pv22_dm_reactions_insert_self on public.pv22_dm_message_reactions;
create policy pv22_dm_reactions_insert_self on public.pv22_dm_message_reactions
for insert to authenticated with check (
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id
    where m.id=message_id and p.user_id=(select auth.uid())
      and m.deleted_for_everyone_at is null
  )
);
drop policy if exists pv22_dm_reactions_update_self on public.pv22_dm_message_reactions;
create policy pv22_dm_reactions_update_self on public.pv22_dm_message_reactions
for update to authenticated using (
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id
    where m.id=message_id and p.user_id=(select auth.uid())
  )
) with check (
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id
    where m.id=message_id and p.user_id=(select auth.uid())
      and m.deleted_for_everyone_at is null
  )
);
drop policy if exists pv22_dm_reactions_delete_self on public.pv22_dm_message_reactions;
create policy pv22_dm_reactions_delete_self on public.pv22_dm_message_reactions
for delete to authenticated using (user_id=(select auth.uid()));

create table if not exists public.pv22_dm_hidden_messages (
  message_id uuid not null references public.pv22_dm_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  hidden_at timestamptz not null default now(),
  primary key(message_id,user_id)
);
alter table public.pv22_dm_hidden_messages enable row level security;
revoke all on public.pv22_dm_hidden_messages from anon,authenticated;
grant select,insert,delete on public.pv22_dm_hidden_messages to authenticated;
drop policy if exists pv22_dm_hidden_self on public.pv22_dm_hidden_messages;
create policy pv22_dm_hidden_self on public.pv22_dm_hidden_messages
for all to authenticated using (
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id
    where m.id=message_id and p.user_id=(select auth.uid())
  )
) with check (
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id
    where m.id=message_id and p.user_id=(select auth.uid())
  )
);

create table if not exists public.pv22_dm_user_preferences (
  user_id uuid not null references auth.users(id) on delete cascade,
  peer_id uuid not null references auth.users(id) on delete cascade,
  is_archived boolean not null default false,
  is_muted boolean not null default false,
  is_pinned boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key(user_id,peer_id),
  check(user_id<>peer_id)
);
alter table public.pv22_dm_user_preferences enable row level security;
revoke all on public.pv22_dm_user_preferences from anon,authenticated;
grant select,insert,update,delete on public.pv22_dm_user_preferences to authenticated;
drop policy if exists pv22_dm_preferences_self on public.pv22_dm_user_preferences;
create policy pv22_dm_preferences_self on public.pv22_dm_user_preferences
for all to authenticated using(
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_participants p
    where p.user_id=(select auth.uid()) and exists(
      select 1 from public.pv22_participants other
      where other.conversation_id=p.conversation_id and other.user_id=peer_id
    )
  )
) with check(
  user_id=(select auth.uid()) and exists(
    select 1 from public.pv22_participants p
    where p.user_id=(select auth.uid()) and exists(
      select 1 from public.pv22_participants other
      where other.conversation_id=p.conversation_id and other.user_id=peer_id
    )
  )
);

create table if not exists public.pv22_dm_pins (
  conversation_id uuid primary key references public.pv22_conversations(id) on delete cascade,
  message_id uuid not null references public.pv22_dm_messages(id) on delete cascade,
  pinned_by uuid not null references auth.users(id) on delete cascade,
  pinned_at timestamptz not null default now()
);
alter table public.pv22_dm_pins enable row level security;
revoke all on public.pv22_dm_pins from anon,authenticated;
grant select,insert,update,delete on public.pv22_dm_pins to authenticated;
drop policy if exists pv22_dm_pins_participants on public.pv22_dm_pins;
create policy pv22_dm_pins_participants on public.pv22_dm_pins
for all to authenticated using (
  private.pv_dm_is_participant(conversation_id,(select auth.uid()))
) with check (
  pinned_by=(select auth.uid())
  and private.pv_dm_is_participant(conversation_id,(select auth.uid()))
  and private.pv_dm_message_in_conversation(message_id,conversation_id)
);

create table if not exists public.pv22_dm_calls (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.pv22_conversations(id) on delete cascade,
  caller_id uuid not null references auth.users(id) on delete cascade,
  callee_id uuid not null references auth.users(id) on delete cascade,
  call_type text not null check(call_type in ('voice','video')),
  status text not null default 'ringing'
    check(status in ('ringing','accepted','rejected','ended','missed')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  ended_at timestamptz,
  expires_at timestamptz not null default (now()+interval '60 seconds'),
  check(caller_id<>callee_id)
);
create index if not exists pv22_dm_calls_callee_active_idx
  on public.pv22_dm_calls(callee_id,created_at desc) where status='ringing';
create index if not exists pv22_dm_calls_conversation_idx
  on public.pv22_dm_calls(conversation_id,created_at desc);
alter table public.pv22_dm_calls enable row level security;
revoke all on public.pv22_dm_calls from anon,authenticated;
grant select on public.pv22_dm_calls to authenticated;
drop policy if exists pv22_dm_calls_participants_read on public.pv22_dm_calls;
create policy pv22_dm_calls_participants_read on public.pv22_dm_calls
for select to authenticated using (
  caller_id=(select auth.uid()) or callee_id=(select auth.uid())
);

create table if not exists public.pv22_dm_call_signals (
  id bigint generated always as identity primary key,
  call_id uuid not null references public.pv22_dm_calls(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  signal_type text not null check(signal_type in ('offer','answer','ice')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  check(octet_length(payload::text)<=20000)
);
create index if not exists pv22_dm_call_signals_call_idx
  on public.pv22_dm_call_signals(call_id,id);
alter table public.pv22_dm_call_signals enable row level security;
revoke all on public.pv22_dm_call_signals from anon,authenticated;
grant select on public.pv22_dm_call_signals to authenticated;
drop policy if exists pv22_dm_call_signals_read_participants on public.pv22_dm_call_signals;
create policy pv22_dm_call_signals_read_participants on public.pv22_dm_call_signals
for select to authenticated using (
  exists(select 1 from public.pv22_dm_calls c
    where c.id=call_id and (c.caller_id=(select auth.uid()) or c.callee_id=(select auth.uid())))
);

do $$
declare v_table text;
begin
  foreach v_table in array array[
    'pv22_dm_message_reactions','pv22_dm_hidden_messages',
    'pv22_dm_user_preferences','pv22_dm_pins',
    'pv22_dm_calls','pv22_dm_call_signals','pv22_dm_presence','pv22_dm_auto_delete'
  ] loop
    execute format('drop policy if exists pv_emergency_guard on public.%I',v_table);
    execute format(
      'create policy pv_emergency_guard on public.%I as restrictive for all to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',
      v_table
    );
  end loop;
end $$;

create or replace function public.pv2647_set_dm_presence()
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  insert into public.pv22_dm_presence(user_id,last_seen_at,updated_at)
    values(v_user,now(),now())
  on conflict(user_id) do update set last_seen_at=excluded.last_seen_at,updated_at=now();
  return true;
end;
$$;
revoke all on function public.pv2647_set_dm_presence() from public,anon;
grant execute on function public.pv2647_set_dm_presence() to authenticated;

create or replace function public.pv2647_edit_dm_message(p_message_id uuid,p_message text)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_text text:=btrim(coalesce(p_message,''));
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if char_length(v_text) not between 1 and 2000 then raise exception 'invalid_message_length' using errcode='22023'; end if;
  update public.pv22_dm_messages
    set body=v_text,content=v_text,edited_at=now()
  where id=p_message_id and sender_id=v_user
    and deleted_for_everyone_at is null
    and created_at>now()-interval '48 hours';
  if not found then raise exception 'message_edit_not_allowed' using errcode='42501'; end if;
  return true;
end;
$$;

create or replace function public.pv2647_delete_dm_message(p_message_id uuid,p_for_everyone boolean default false)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_row public.pv22_dm_messages%rowtype;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  select * into v_row from public.pv22_dm_messages
    where id=p_message_id and (sender_id=v_user or receiver_id=v_user) for update;
  if not found then raise exception 'message_not_found' using errcode='42501'; end if;
  if p_for_everyone then
    if v_row.sender_id<>v_user or v_row.created_at<now()-interval '48 hours' then
      raise exception 'delete_for_everyone_not_allowed' using errcode='42501';
    end if;
    update public.pv22_dm_messages set
      body='این پیام حذف شد',content='این پیام حذف شد',
      attachments='[]'::jsonb,deleted_for_everyone_at=now(),deleted_by=v_user
    where id=p_message_id;
  else
    insert into public.pv22_dm_hidden_messages(message_id,user_id)
      values(p_message_id,v_user) on conflict do nothing;
  end if;
  return true;
end;
$$;

create or replace function public.pv2647_forward_dm_message(p_message_id uuid,p_receiver_id uuid)
returns uuid language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_source public.pv22_dm_messages%rowtype; v_new_id uuid;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_receiver_id is null or p_receiver_id=v_user then raise exception 'invalid_receiver' using errcode='22023'; end if;
  select m.* into v_source from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id=m.conversation_id and p.user_id=v_user
    where m.id=p_message_id and m.deleted_for_everyone_at is null;
  if not found then raise exception 'source_message_unavailable' using errcode='42501'; end if;
  select c.message_id into v_new_id from private.pv2647_send_dm_core(p_receiver_id,v_source.body) c;
  if v_new_id is null then raise exception 'forward_failed'; end if;
  update public.pv22_dm_messages set forwarded_from_message_id=p_message_id where id=v_new_id;
  return v_new_id;
end;
$$;


create or replace function public.pv2647_mark_dm_forwarded(p_message_id uuid,p_source_message_id uuid)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if not exists(select 1 from public.pv22_dm_messages n
      where n.id=p_message_id and n.sender_id=v_user)
     or not exists(select 1 from public.pv22_dm_messages o
      join public.pv22_participants p on p.conversation_id=o.conversation_id
      where o.id=p_source_message_id and p.user_id=v_user
        and o.deleted_for_everyone_at is null) then
    raise exception 'forward_not_allowed' using errcode='42501';
  end if;
  update public.pv22_dm_messages set forwarded_from_message_id=p_source_message_id
    where id=p_message_id and sender_id=v_user;
  return true;
end; 
$$;
create or replace function public.pv2647_create_dm_call(p_receiver_id uuid,p_call_type text)
returns uuid language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_conversation uuid; v_call uuid; v_recent integer;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_receiver_id is null or p_receiver_id=v_user or p_call_type not in ('voice','video') then
    raise exception 'invalid_call_target' using errcode='22023';
  end if;
  if exists(select 1 from public.pv22_user_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_receiver_id)
       or (b.blocker_id=p_receiver_id and b.blocked_id=v_user))
    or exists(select 1 from public.pv22_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_receiver_id)
       or (b.blocker_id=p_receiver_id and b.blocked_id=v_user)) then
    raise exception 'messaging_blocked' using errcode='42501';
  end if;

  if exists(select 1 from public.pv22_account_controls ac
      where ac.user_id in (v_user,p_receiver_id)
        and ac.status in ('banned','deactivated')
        and (ac.expires_at is null or ac.expires_at>now())) then
    raise exception 'account_restricted' using errcode='42501';
  end if;
  select c.id into v_conversation from public.pv22_conversations c
  where exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=v_user)
    and exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=p_receiver_id)
    and (select count(*) from public.pv22_participants p where p.conversation_id=c.id)=2
  order by c.created_at asc limit 1;
  if v_conversation is null then
    insert into public.pv22_conversations default values returning id into v_conversation;
    insert into public.pv22_participants(conversation_id,user_id)
      values(v_conversation,v_user),(v_conversation,p_receiver_id);
  end if;
  select count(*) into v_recent from public.pv22_dm_calls
    where caller_id=v_user and created_at>now()-interval '10 minutes';
  if v_recent>=8 then raise exception 'call_rate_limited' using errcode='P0001'; end if;
  if exists(select 1 from public.pv22_dm_calls c
    where (c.status='accepted' or (c.status='ringing' and c.expires_at>now()))
      and c.created_at>now()-interval '30 minutes'
      and (c.caller_id in (v_user,p_receiver_id) or c.callee_id in (v_user,p_receiver_id))) then
    raise exception 'call_already_active' using errcode='55000';
  end if;
  insert into public.pv22_dm_calls(conversation_id,caller_id,callee_id,call_type)
    values(v_conversation,v_user,p_receiver_id,p_call_type) returning id into v_call;
  return v_call;
end;
$$;

create or replace function public.pv2647_update_dm_call(p_call_id uuid,p_status text)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_call public.pv22_dm_calls%rowtype;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_status not in ('accepted','rejected','ended','missed') then raise exception 'invalid_call_status'; end if;
  select * into v_call from public.pv22_dm_calls where id=p_call_id for update;
  if not found or v_user not in (v_call.caller_id,v_call.callee_id) then raise exception 'call_not_allowed' using errcode='42501'; end if;
  if p_status in ('accepted','rejected','missed') and v_user<>v_call.callee_id then
    raise exception 'callee_action_only' using errcode='42501';
  end if;

  if p_status<>'ended' and (
    exists(select 1 from public.pv22_user_blocks b
      where (b.blocker_id=v_call.caller_id and b.blocked_id=v_call.callee_id)
         or (b.blocker_id=v_call.callee_id and b.blocked_id=v_call.caller_id))
    or exists(select 1 from public.pv22_blocks b
      where (b.blocker_id=v_call.caller_id and b.blocked_id=v_call.callee_id)
         or (b.blocker_id=v_call.callee_id and b.blocked_id=v_call.caller_id))
    or exists(select 1 from public.pv22_account_controls ac
      where ac.user_id in (v_call.caller_id,v_call.callee_id)
        and ac.status='banned' and (ac.expires_at is null or ac.expires_at>now()))
  ) then raise exception 'messaging_blocked_or_restricted' using errcode='42501';
  end if;
  if p_status='accepted' and (v_call.status<>'ringing' or v_call.expires_at<now()) then
    raise exception 'call_expired';
  end if;
  if p_status in ('rejected','missed','ended') and v_call.status not in ('ringing','accepted') then
    return true;
  end if;
  update public.pv22_dm_calls set status=p_status,
    answered_at=case when p_status='accepted' then now() else answered_at end,
    ended_at=case when p_status in ('rejected','ended','missed') then now() else ended_at end
  where id=p_call_id;
  if p_status in ('rejected','ended','missed') then
    delete from public.pv22_dm_call_signals where call_id=p_call_id;
  end if;
  return true;
end;
$$;

create or replace function public.pv2647_add_dm_call_signal(p_call_id uuid,p_signal_type text,p_payload jsonb)
returns bigint language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid(); v_id bigint; v_call public.pv22_dm_calls%rowtype; v_recent integer;
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_signal_type not in ('offer','answer','ice') or p_payload is null
     or octet_length(p_payload::text)>20000 then raise exception 'invalid_call_signal' using errcode='22023'; end if;
  select * into v_call from public.pv22_dm_calls where id=p_call_id
    and v_user in (caller_id,callee_id)
    and (status='accepted' or (status='ringing' and expires_at>now()))
    and created_at>now()-interval '30 minutes';

  if not found then raise exception 'call_not_active' using errcode='42501'; end if;
  if (p_signal_type='offer' and v_user<>v_call.caller_id)
     or (p_signal_type='answer' and v_user<>v_call.callee_id) then
    raise exception 'invalid_call_signal_role' using errcode='42501';
  end if;
  if exists(select 1 from public.pv22_user_blocks b
    where (b.blocker_id=v_call.caller_id and b.blocked_id=v_call.callee_id)
       or (b.blocker_id=v_call.callee_id and b.blocked_id=v_call.caller_id))
    or exists(select 1 from public.pv22_blocks b
    where (b.blocker_id=v_call.caller_id and b.blocked_id=v_call.callee_id)
       or (b.blocker_id=v_call.callee_id and b.blocked_id=v_call.caller_id))
    or exists(select 1 from public.pv22_account_controls ac
      where ac.user_id in (v_call.caller_id,v_call.callee_id)
        and ac.status='banned' and (ac.expires_at is null or ac.expires_at>now())) then
    raise exception 'messaging_blocked_or_restricted' using errcode='42501';
  end if;
  select count(*) into v_recent from public.pv22_dm_call_signals
    where call_id=p_call_id and sender_id=v_user and created_at>now()-interval '1 minute';
  if v_recent>=100 then raise exception 'call_signal_rate_limited' using errcode='54000'; end if;
  insert into public.pv22_dm_call_signals(call_id,sender_id,signal_type,payload)
    values(p_call_id,v_user,p_signal_type,p_payload) returning id into v_id;
  return v_id;
end;
$$;

create or replace function private.pv22_notify_dm_receiver()
returns trigger language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_sender_name text; v_preview text; v_key text;
begin
  if new.receiver_id is null or new.sender_id is null then return new; end if;
  if exists(select 1 from public.pv22_dm_user_preferences pref
    where pref.user_id=new.receiver_id and pref.peer_id=new.sender_id and pref.is_muted) then
    return new;
  end if;
  v_key:='dm:'||new.sender_id::text||':'||new.id::text;
  if exists(select 1 from public.pv21_notifications n
    where n.user_id=new.receiver_id and n.idempotency_key=v_key) then return new; end if;
  select coalesce(nullif(p.display_name,''),'بازیکن') into v_sender_name
    from public.pv21_profiles p where p.user_id=new.sender_id limit 1;
  v_preview:=left(coalesce(nullif(new.body,''),nullif(new.content,''),'پیام جدید'),140);
  insert into public.pv21_notifications(user_id,title,body,idempotency_key)
  values(new.receiver_id,'پیام خصوصی جدید',coalesce(v_sender_name,'بازیکن')||': '||v_preview,v_key)
  on conflict(idempotency_key) do nothing;
  return new;
end; 
$$;
create or replace function public.pv_dm_attachment_is_clean(p_object_name text)
returns boolean language sql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
  select auth.uid() is not null
     and private.pv_emergency_access_allowed()
     and (
       split_part(coalesce(p_object_name,''),'/',1)=auth.uid()::text
       or split_part(coalesce(p_object_name,''),'/',2)=auth.uid()::text
     )
     and exists (
       select 1 from private.pv_storage_scan_queue q
       where q.bucket_id='pv-dm-attachments'
         and q.object_name=p_object_name
         and q.status='clean'
     )
     and exists (
       select 1 from public.pv22_dm_messages m
       where m.deleted_for_everyone_at is null
         and (m.sender_id=auth.uid() or m.receiver_id=auth.uid())
         and not exists (
           select 1 from public.pv22_dm_hidden_messages h
           where h.message_id=m.id and h.user_id=auth.uid()
         )
         and exists (
           select 1 from jsonb_array_elements(coalesce(m.attachments,'[]'::jsonb)) as a(item)
           where a.item->>'path'=p_object_name
         )
     );
$$;

-- Extend the existing private attachment bucket; every upload still enters the existing malware scan queue.
update storage.buckets set
  public=false,
  file_size_limit=26214400,
  allowed_mime_types=array[
    'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif',
    'video/mp4','video/webm','video/quicktime','video/x-matroska','video/3gpp',
    'audio/webm','audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/aac','audio/x-m4a',
    'application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain','application/zip','application/x-zip-compressed','application/x-7z-compressed','application/vnd.rar','application/x-rar-compressed'
  ]
where id='pv-dm-attachments';

do $$
declare v_def text;
begin
  select pg_get_functiondef('public.pv2647_send_dm_v2(uuid,text,jsonb,uuid)'::regprocedure) into v_def;
  if position('video/mp4' in v_def)=0 then
    v_def:=replace(v_def,
      '''image/jpeg'',''image/png'',''image/webp'',''image/gif'',''application/pdf'',
         ''text/plain'',''application/zip'',''application/x-7z-compressed'',''application/vnd.rar''',
      '''image/jpeg'',''image/png'',''image/webp'',''image/gif'',''image/avif'',''image/heic'',''image/heif'',''video/mp4'',''video/webm'',''video/quicktime'',''video/x-matroska'',''video/3gpp'',
         ''audio/webm'',''audio/mpeg'',''audio/mp4'',''audio/ogg'',''audio/wav'',''audio/aac'',''audio/x-m4a'',''application/pdf'',
         ''application/msword'',''application/vnd.openxmlformats-officedocument.wordprocessingml.document'',
         ''application/vnd.ms-excel'',''application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'',
         ''application/vnd.ms-powerpoint'',''application/vnd.openxmlformats-officedocument.presentationml.presentation'',
         ''text/plain'',''application/zip'',''application/x-zip-compressed'',''application/x-7z-compressed'',''application/vnd.rar'',''application/x-rar-compressed''');
    v_def:=replace(v_def,'>10485760','>26214400');
    if position('video/mp4' in v_def)=0 or position('26214400' in v_def)=0 then
      raise exception 'Could not safely extend pv2647_send_dm_v2 attachment allowlist';
    end if;
    execute v_def;
  end if;
end $$;

do $$
declare v_job_id bigint;
begin
  for v_job_id in select jobid from cron.job where jobname='pv22-dm-auto-delete' loop
    perform cron.unschedule(v_job_id);
  end loop;
  perform cron.schedule(
    'pv22-dm-auto-delete',
    '*/5 * * * *',
    $job$
      update public.pv22_dm_messages
      set body='این پیام به‌صورت خودکار حذف شد',
          content='این پیام به‌صورت خودکار حذف شد',
          attachments='[]'::jsonb,
          deleted_for_everyone_at=now(),
          deleted_by=null
      where delete_after is not null
        and delete_after<=now()
        and deleted_for_everyone_at is null;
    $job$
  );
end $$;

revoke all on function public.pv2647_edit_dm_message(uuid,text) from public,anon;
revoke all on function public.pv2647_delete_dm_message(uuid,boolean) from public,anon;

revoke all on function public.pv2647_forward_dm_message(uuid,uuid) from public,anon;
revoke all on function public.pv2647_mark_dm_forwarded(uuid,uuid) from public,anon;
revoke all on function public.pv2647_create_dm_call(uuid,text) from public,anon;
revoke all on function public.pv2647_update_dm_call(uuid,text) from public,anon;
revoke all on function public.pv2647_add_dm_call_signal(uuid,text,jsonb) from public,anon;
grant execute on function public.pv2647_edit_dm_message(uuid,text) to authenticated;
grant execute on function public.pv2647_delete_dm_message(uuid,boolean) to authenticated;

grant execute on function public.pv2647_forward_dm_message(uuid,uuid) to authenticated;
grant execute on function public.pv2647_mark_dm_forwarded(uuid,uuid) to authenticated;
grant execute on function public.pv2647_create_dm_call(uuid,text) to authenticated;
grant execute on function public.pv2647_update_dm_call(uuid,text) to authenticated;
grant execute on function public.pv2647_add_dm_call_signal(uuid,text,jsonb) to authenticated;

do $$
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    begin alter publication supabase_realtime add table public.pv22_dm_message_reactions; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.pv22_dm_calls; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.pv22_dm_call_signals; exception when duplicate_object then null; end;
  end if;
end $$;
