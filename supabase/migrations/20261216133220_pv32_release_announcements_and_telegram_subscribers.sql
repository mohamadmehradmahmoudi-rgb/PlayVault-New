create table if not exists public.pv31_telegram_subscribers (
  telegram_user_id bigint primary key,
  chat_id bigint not null unique,
  username text,
  first_name text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.pv31_telegram_subscribers enable row level security;
revoke all on table public.pv31_telegram_subscribers from anon, authenticated;
grant all on table public.pv31_telegram_subscribers to service_role;

create table if not exists public.pv32_releases (
  version text primary key,
  title text not null,
  summary text not null default '',
  visual_changes text[] not null default '{}',
  features_added text[] not null default '{}',
  features_removed text[] not null default '{}',
  bug_fixes text[] not null default '{}',
  published_at timestamptz not null default now(),
  site_notifications_sent integer not null default 0,
  telegram_messages_sent integer not null default 0,
  channel_message_sent boolean not null default false,
  delivery_errors jsonb not null default '[]'::jsonb
);
alter table public.pv32_releases enable row level security;
revoke all on table public.pv32_releases from anon, authenticated;
grant all on table public.pv32_releases to service_role;
