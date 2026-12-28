
create table if not exists public.pv33_abuse_events (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  action text not null check (action in ('community_message','direct_message','report')),
  created_at timestamptz not null default now()
);
create index if not exists pv33_abuse_events_user_action_time_idx
  on public.pv33_abuse_events(user_id, action, created_at desc);
alter table public.pv33_abuse_events enable row level security;
revoke all on public.pv33_abuse_events from public, anon, authenticated;
grant select, insert, delete on public.pv33_abuse_events to service_role;
revoke all on sequence public.pv33_abuse_events_id_seq from public, anon, authenticated;
grant usage, select on sequence public.pv33_abuse_events_id_seq to service_role;

create or replace function public.pv33_enforce_write_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user uuid;
  v_action text;
  v_window interval;
  v_max integer;
  v_count integer;
begin
  if tg_table_name = 'pv22_community_messages' then
    v_user := new.user_id; v_action := 'community_message'; v_window := interval '10 minutes'; v_max := 5;
  elsif tg_table_name = 'pv22_dm_messages' then
    v_user := new.sender_id; v_action := 'direct_message'; v_window := interval '1 minute'; v_max := 12;
  elsif tg_table_name = 'pv22_reports' then
    v_user := new.reporter_id; v_action := 'report'; v_window := interval '1 hour'; v_max := 5;
  else
    raise exception 'Unsupported rate-limit target';
  end if;

  if v_user is null or (auth.uid() is not null and auth.uid() <> v_user) then
    raise exception 'Invalid sender identity';
  end if;

  delete from public.pv33_abuse_events
   where user_id = v_user and action = v_action and created_at < now() - interval '2 days';

  select count(*) into v_count
    from public.pv33_abuse_events
   where user_id = v_user and action = v_action and created_at >= now() - v_window;

  if v_count >= v_max then
    raise exception 'Rate limit exceeded. Please wait before trying again.';
  end if;

  insert into public.pv33_abuse_events(user_id, action) values (v_user, v_action);
  return new;
end;
$$;
revoke all on function public.pv33_enforce_write_rate_limit() from public, anon, authenticated;
grant execute on function public.pv33_enforce_write_rate_limit() to service_role;

drop trigger if exists pv33_limit_community_messages on public.pv22_community_messages;
create trigger pv33_limit_community_messages
before insert on public.pv22_community_messages
for each row execute function public.pv33_enforce_write_rate_limit();

drop trigger if exists pv33_limit_dm_messages on public.pv22_dm_messages;
create trigger pv33_limit_dm_messages
before insert on public.pv22_dm_messages
for each row execute function public.pv33_enforce_write_rate_limit();

drop trigger if exists pv33_limit_reports on public.pv22_reports;
create trigger pv33_limit_reports
before insert on public.pv22_reports
for each row execute function public.pv33_enforce_write_rate_limit();

create table if not exists public.pv33_integrity_events (
  id bigint generated always as identity primary key,
  user_id uuid,
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists pv33_integrity_events_created_idx
  on public.pv33_integrity_events(created_at desc);
alter table public.pv33_integrity_events enable row level security;
revoke all on public.pv33_integrity_events from public, anon, authenticated;
grant all on public.pv33_integrity_events to service_role;
