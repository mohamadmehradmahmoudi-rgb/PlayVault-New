
create table if not exists public.pv_emergency_public_status_state (
  singleton boolean primary key default true check(singleton),
  safe_mode_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.pv_emergency_public_status_state enable row level security;
drop policy if exists pv_emergency_public_status_read on public.pv_emergency_public_status_state;
create policy pv_emergency_public_status_read on public.pv_emergency_public_status_state
  for select to anon,authenticated using(true);
grant select on public.pv_emergency_public_status_state to anon,authenticated;
revoke insert,update,delete,truncate,references,trigger on public.pv_emergency_public_status_state from anon,authenticated,public;
insert into public.pv_emergency_public_status_state(singleton,safe_mode_until)
select true,safe_mode_until from private.pv_emergency_state where singleton=true
on conflict(singleton) do update set safe_mode_until=excluded.safe_mode_until,updated_at=now();

create or replace function private.pv_emergency_sync_public_status()
returns trigger language plpgsql security definer
set search_path=pg_catalog,public,private
as $$
begin
  insert into public.pv_emergency_public_status_state(singleton,safe_mode_until,updated_at)
  values(true,new.safe_mode_until,now())
  on conflict(singleton) do update set safe_mode_until=excluded.safe_mode_until,updated_at=now();
  return new;
end; $$;
drop trigger if exists pv_emergency_sync_public_status on private.pv_emergency_state;
create trigger pv_emergency_sync_public_status
after insert or update of safe_mode_until on private.pv_emergency_state
for each row execute function private.pv_emergency_sync_public_status();

create or replace function public.pv_emergency_public_status()
returns jsonb language sql stable security invoker
set search_path=pg_catalog,public
as $$
  select jsonb_build_object(
    'safe_mode',coalesce(safe_mode_until>now(),false),
    'until',case when safe_mode_until>now() then safe_mode_until else null end
  )
  from public.pv_emergency_public_status_state
  where singleton=true;
$$;
revoke all on function public.pv_emergency_public_status() from public;
grant execute on function public.pv_emergency_public_status() to anon,authenticated;
