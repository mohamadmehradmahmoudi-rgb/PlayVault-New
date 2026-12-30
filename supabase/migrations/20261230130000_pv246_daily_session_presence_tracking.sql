-- Daily session activity for accurate Tehran-day analytics.
-- Keeps real sign-in events separate from a session that remains active across midnight.
create table if not exists private.pv246_daily_login_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null,
  login_day date not null,
  device text not null check (device in ('Android', 'iOS', 'Desktop', 'Other')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (user_id, session_id, login_day)
);

alter table private.pv246_daily_login_sessions enable row level security;
revoke all on table private.pv246_daily_login_sessions from public, anon, authenticated;

create index if not exists pv246_daily_login_sessions_day_device_idx
  on private.pv246_daily_login_sessions (login_day, device);
create index if not exists pv246_daily_login_sessions_day_seen_idx
  on private.pv246_daily_login_sessions (login_day, last_seen_at desc);

comment on table private.pv246_daily_login_sessions is
  'Private per-Tehran-day session activity used by owner login analytics; no direct client access.';

-- Backfill historical real login events and sessions that are online now.
insert into private.pv246_daily_login_sessions
  (user_id, session_id, login_day, device, first_seen_at, last_seen_at)
select e.user_id, e.session_id,
       (e.created_at at time zone 'Asia/Tehran')::date,
       case when e.device in ('Android','iOS','Desktop','Other') then e.device else 'Other' end,
       e.created_at, e.created_at
from public.pv246_login_events e
union all
select p.user_id, p.session_id,
       (now() at time zone 'Asia/Tehran')::date,
       case when p.device in ('Android','iOS','Desktop','Other') then p.device else 'Other' end,
       p.last_seen_at, p.last_seen_at
from public.pv246_presence p
where p.last_seen_at >= now() - interval '3 minutes'
on conflict (user_id, session_id, login_day) do update
set last_seen_at = greatest(
      private.pv246_daily_login_sessions.last_seen_at,
      excluded.last_seen_at
    ),
    device = excluded.device;

create or replace function public.pv246_record_login(p_session_id uuid, p_device text)
returns boolean
language plpgsql
security definer
set search_path = 'pg_catalog'
as $function$
declare
  v_user_id uuid := auth.uid();
  v_device text := case when p_device in ('Android','iOS','Desktop','Other') then p_device else 'Other' end;
  v_day date := (now() at time zone 'Asia/Tehran')::date;
begin
  if not private.pv_emergency_access_allowed() then
    raise exception 'safe_mode_active' using errcode = '42501';
  end if;
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_session_id is null then raise exception 'Invalid session identifier'; end if;

  -- Preserve the immutable, actual sign-in event once per auth session.
  insert into public.pv246_login_events(user_id, session_id, device)
  values (v_user_id, p_session_id, v_device)
  on conflict (user_id, session_id) do nothing;

  -- Count this session once per Tehran calendar day, including long-lived sessions.
  insert into private.pv246_daily_login_sessions
    (user_id, session_id, login_day, device, first_seen_at, last_seen_at)
  values (v_user_id, p_session_id, v_day, v_device, now(), now())
  on conflict (user_id, session_id, login_day) do update
    set device = excluded.device,
        last_seen_at = greatest(
          private.pv246_daily_login_sessions.last_seen_at,
          excluded.last_seen_at
        );

  insert into public.pv246_presence(user_id, session_id, device, last_seen_at)
  values (v_user_id, p_session_id, v_device, now())
  on conflict (user_id, session_id)
  do update set device = excluded.device, last_seen_at = now();

  delete from public.pv246_presence where last_seen_at < now() - interval '1 day';
  return true;
end;
$function$;

create or replace function public.pv246_touch_presence(p_session_id uuid, p_device text)
returns boolean
language plpgsql
security definer
set search_path = 'pg_catalog'
as $function$
declare
  v_user_id uuid := auth.uid();
  v_device text := case when p_device in ('Android','iOS','Desktop','Other') then p_device else 'Other' end;
  v_day date := (now() at time zone 'Asia/Tehran')::date;
begin
  if not private.pv_emergency_access_allowed() then
    raise exception 'safe_mode_active' using errcode = '42501';
  end if;
  if v_user_id is null then return false; end if;
  if p_session_id is null then raise exception 'Invalid session identifier'; end if;

  insert into public.pv246_presence(user_id, session_id, device, last_seen_at)
  values (v_user_id, p_session_id, v_device, now())
  on conflict (user_id, session_id)
  do update set device = excluded.device, last_seen_at = now();

  -- This daily upsert is idempotent and automatically starts a new row after Tehran midnight.
  insert into private.pv246_daily_login_sessions
    (user_id, session_id, login_day, device, first_seen_at, last_seen_at)
  values (v_user_id, p_session_id, v_day, v_device, now(), now())
  on conflict (user_id, session_id, login_day) do update
    set device = excluded.device,
        last_seen_at = greatest(
          private.pv246_daily_login_sessions.last_seen_at,
          excluded.last_seen_at
        );

  delete from public.pv246_presence where last_seen_at < now() - interval '1 day';
  return true;
end;
$function$;

create or replace function public.pv246_admin_login_analytics()
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog'
as $function$
declare
  v_result jsonb;
  v_today date := (now() at time zone 'Asia/Tehran')::date;
begin
  if not private.pv_emergency_access_allowed() then
    raise exception 'safe_mode_active' using errcode = '42501';
  end if;
  if not public.pv_sensitive_stepup_valid()
     or not coalesce(public.pv22_is_admin(), false) then
    raise exception 'Admin access required';
  end if;

  perform public.pv246_cleanup_old_login_events();

  select jsonb_build_object(
    'total_logins',
      (select count(*) from private.pv246_daily_login_sessions
       where login_day = v_today),
    'online_count',
      (select count(distinct user_id) from public.pv246_presence
       where last_seen_at >= now() - interval '3 minutes'),
    'devices',
      coalesce((
        select jsonb_agg(
          jsonb_build_object('device', d.device, 'count', d.device_count)
          order by d.device
        )
        from (
          select device, count(*)::integer as device_count
          from private.pv246_daily_login_sessions
          where login_day = v_today
          group by device
        ) d
      ), '[]'::jsonb),
    'recent',
      coalesce((
        select jsonb_agg(
          jsonb_build_object(
            'user_id', g.user_id,
            'display_name', g.display_name,
            'device', g.devices,
            'created_at', g.last_login,
            'count', g.login_count,
            'day', to_char(g.local_day, 'YYYY-MM-DD')
          )
          order by g.last_login desc
        )
        from (
          select
            e.user_id,
            coalesce(
              nullif(u.raw_user_meta_data->>'display_name', ''),
              nullif(u.raw_user_meta_data->>'username', ''),
              'کاربر'
            ) as display_name,
            e.login_day as local_day,
            string_agg(distinct e.device, '، ' order by e.device) as devices,
            count(*)::integer as login_count,
            max(e.first_seen_at) as last_login
          from private.pv246_daily_login_sessions e
          left join auth.users u on u.id = e.user_id
          where e.login_day = v_today
          group by e.user_id, u.id, e.login_day
        ) g
      ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$function$;

create or replace function public.pv246_cleanup_old_login_events()
returns void
language plpgsql
security definer
set search_path = 'pg_catalog'
as $function$
begin
  if not coalesce(public.pv22_is_admin(), false) then
    raise exception 'Admin access required';
  end if;

  delete from public.pv246_login_events e
  where e.created_at < now() - interval '30 days'
    and exists (
      select 1
      from pv_archive.records a
      where a.source_table = 'pv246_login_events'
        and a.source_pk = jsonb_build_object('id', to_jsonb(e.id))
        and a.row_data = to_jsonb(e)
    );

  delete from private.pv246_daily_login_sessions
  where login_day < (now() at time zone 'Asia/Tehran')::date - 90;
end;
$function$;

revoke all on table private.pv246_daily_login_sessions from public, anon, authenticated;
revoke all on function public.pv246_cleanup_old_login_events() from public, anon, authenticated;
revoke all on function public.pv246_record_login(uuid, text) from public, anon;
revoke all on function public.pv246_touch_presence(uuid, text) from public, anon;
revoke all on function public.pv246_admin_login_analytics() from public, anon;
grant execute on function public.pv246_record_login(uuid, text) to authenticated;
grant execute on function public.pv246_touch_presence(uuid, text) to authenticated;
grant execute on function public.pv246_admin_login_analytics() to authenticated;
