-- Capture direct SQL schema changes made in Supabase Dashboard / SQL Editor.
-- Only object metadata is collected; SQL bodies, row data and secret values are never captured.

create extension if not exists pg_cron;

create table if not exists public.pv_release_ddl_events (
  event_id uuid primary key default gen_random_uuid(),
  command_tag text not null,
  schema_name text not null,
  object_type text not null,
  object_identity text not null,
  operation text not null default 'ddl',
  created_at timestamptz not null default now(),
  http_request_id bigint,
  submitted_at timestamptz
);

alter table public.pv_release_ddl_events enable row level security;
revoke all on table public.pv_release_ddl_events from anon, authenticated;

create or replace function public.pv_capture_release_ddl()
returns event_trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  cmd record;
begin
  for cmd in select * from pg_event_trigger_ddl_commands()
  loop
    if cmd.schema_name = 'public'
       and cmd.command_tag in (
         'CREATE TABLE','ALTER TABLE','CREATE FUNCTION','ALTER FUNCTION',
         'CREATE POLICY','ALTER POLICY','CREATE TRIGGER','ALTER TRIGGER',
         'CREATE VIEW','ALTER VIEW','CREATE MATERIALIZED VIEW','ALTER MATERIALIZED VIEW',
         'CREATE INDEX','ALTER INDEX','CREATE TYPE','ALTER TYPE',
         'CREATE SEQUENCE','ALTER SEQUENCE'
       )
       and coalesce(cmd.object_identity,'') not like 'public.pv_release_ddl_%' then
      insert into public.pv_release_ddl_events(command_tag,schema_name,object_type,object_identity,operation)
      values (cmd.command_tag,cmd.schema_name,coalesce(cmd.object_type,'unknown'),coalesce(cmd.object_identity,'unknown'),'ddl');
    end if;
  end loop;
end;
$$;

create or replace function public.pv_capture_release_drop()
returns event_trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  obj record;
begin
  for obj in select * from pg_event_trigger_dropped_objects()
  loop
    if obj.schema_name = 'public'
       and obj.object_type in ('table','function','policy','trigger','view','materialized view','index','type','sequence')
       and coalesce(obj.object_identity,'') not like 'public.pv_release_ddl_%' then
      insert into public.pv_release_ddl_events(command_tag,schema_name,object_type,object_identity,operation)
      values ('DROP',obj.schema_name,coalesce(obj.object_type,'unknown'),coalesce(obj.object_identity,obj.object_name,'unknown'),'drop');
    end if;
  end loop;
end;
$$;

create or replace function public.pv_flush_release_ddl_events()
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, vault, net
as $$
declare
  v_events jsonb;
  v_ids uuid[];
  v_secret text;
  v_request_id bigint;
begin
  select
    jsonb_agg(jsonb_build_object(
      'command_tag',q.command_tag,
      'schema_name',q.schema_name,
      'object_type',q.object_type,
      'object_identity',q.object_identity,
      'operation',q.operation
    )),
    array_agg(q.event_id)
  into v_events,v_ids
  from (
    select event_id,command_tag,schema_name,object_type,object_identity,operation
    from public.pv_release_ddl_events
    where submitted_at is null
      and created_at <= now() - interval '20 seconds'
    order by created_at
    limit 50
    for update skip locked
  ) q;

  if v_ids is null or cardinality(v_ids)=0 then return; end if;

  select decrypted_secret into v_secret
  from vault.decrypted_secrets
  where name='playvault_security_alert_webhook_secret'
  limit 1;

  if v_secret is null or length(v_secret)<32 then
    raise warning 'PlayVault DDL release webhook secret is not configured; events remain queued.';
    return;
  end if;

  v_request_id := net.http_post(
    url := 'https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/playvault-supabase-ddl-release',
    body := jsonb_build_object('events',v_events),
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'x-playvault-release-secret',v_secret
    ),
    timeout_milliseconds := 90000
  );

  update public.pv_release_ddl_events
  set http_request_id=v_request_id,submitted_at=now()
  where event_id=any(v_ids);
end;
$$;

do $$
declare
  j record;
begin
  for j in select jobid from cron.job where jobname='playvault-release-ddl-flush'
  loop
    perform cron.unschedule(j.jobid);
  end loop;
  perform cron.schedule('playvault-release-ddl-flush','* * * * *','select public.pv_flush_release_ddl_events();');
end;
$$;

create event trigger pv_release_ddl_watch
on ddl_command_end
execute function public.pv_capture_release_ddl();

create event trigger pv_release_drop_watch
on sql_drop
execute function public.pv_capture_release_drop();

-- These SECURITY DEFINER helpers are internal-only; the cron job and event triggers run as their owner.
revoke all on function public.pv_capture_release_ddl() from public, anon, authenticated;
revoke all on function public.pv_capture_release_drop() from public, anon, authenticated;
revoke all on function public.pv_flush_release_ddl_events() from public, anon, authenticated;
