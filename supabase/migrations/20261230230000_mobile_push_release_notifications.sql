-- Native Android release push notifications.
create table if not exists public.pv_push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  expo_push_token text not null unique,
  platform text not null check (platform in ('android','ios')),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index if not exists pv_push_tokens_enabled_platform_idx
  on public.pv_push_tokens (platform, enabled) where enabled = true;
create index if not exists pv_push_tokens_user_id_idx on public.pv_push_tokens(user_id);
alter table public.pv_push_tokens enable row level security;
revoke all on table public.pv_push_tokens from public, anon, authenticated;
grant all on table public.pv_push_tokens to service_role;

alter table public.pv32_release_deliveries
  drop constraint if exists pv32_release_deliveries_destination_check;
alter table public.pv32_release_deliveries
  add constraint pv32_release_deliveries_destination_check
  check (destination = any (array['telegram_private'::text,'telegram_channel'::text,'expo_push'::text]));

alter table public.pv32_releases
  add column if not exists push_notifications_sent integer not null default 0;
