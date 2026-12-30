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

create table public.pv22_dm_messages (
  id uuid primary key,
  deleted_by uuid references auth.users(id)
);
create table public.pv22_dm_auto_delete (set_by uuid references auth.users(id));
create table public.pv22_dm_call_signals (sender_id uuid references auth.users(id));
create table public.pv22_dm_calls (caller_id uuid references auth.users(id));
create table public.pv22_dm_hidden_messages (user_id uuid references auth.users(id));
create table public.pv22_dm_message_reactions (user_id uuid references auth.users(id));
create table public.pv22_dm_pins (
  message_id uuid references public.pv22_dm_messages(id),
  pinned_by uuid references auth.users(id)
);
create table public.pv22_dm_user_preferences (peer_id uuid references auth.users(id));

create or replace function public.pv2647_send_dm_with_attachments(
  p_receiver_id uuid, p_message text, p_attachments jsonb
)
returns boolean
language sql
security definer
as $$ select true $$;
