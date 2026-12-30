create role anon;
create role authenticated;

create schema auth;
create schema private;
create schema pv_archive;

create table auth.users (
  id uuid primary key,
  raw_user_meta_data jsonb not null default '{}'::jsonb
);

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;

create table pv_archive.records (
  source_table text not null,
  source_pk jsonb not null,
  row_data jsonb not null
);

create or replace function private.pv_emergency_access_allowed()
returns boolean language sql stable as $$ select true $$;

create or replace function public.pv22_is_admin()
returns boolean language sql stable as $$ select true $$;

create or replace function public.pv_sensitive_stepup_valid()
returns boolean language sql stable as $$ select true $$;

create table public.pv246_login_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null,
  device text not null,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);

create table public.pv246_presence (
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null,
  device text not null,
  last_seen_at timestamptz not null default now(),
  primary key (user_id, session_id)
);
