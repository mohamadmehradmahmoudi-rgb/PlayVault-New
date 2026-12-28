
create table if not exists public.pv_telegram_auth_challenges (
  request_id uuid primary key default gen_random_uuid(),
  status text not null default 'pending'
    check (status in ('pending','awaiting_contact','code_sent','verified','expired','cancelled')),
  telegram_user_id bigint,
  chat_id bigint,
  phone_e164 text,
  otp_hash text,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  requester_hash text,
  username text,
  first_name text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  verified_at timestamptz
);

create index if not exists pv_telegram_auth_challenges_rate_idx
  on public.pv_telegram_auth_challenges (requester_hash, created_at desc);
create index if not exists pv_telegram_auth_challenges_user_idx
  on public.pv_telegram_auth_challenges (telegram_user_id, status, created_at desc);

create table if not exists public.pv_telegram_auth_identities (
  telegram_user_id bigint primary key,
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  phone_e164 text not null unique,
  username text,
  first_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pv_telegram_auth_challenges enable row level security;
alter table public.pv_telegram_auth_identities enable row level security;

revoke all on table public.pv_telegram_auth_challenges from anon, authenticated;
revoke all on table public.pv_telegram_auth_identities from anon, authenticated;
grant all on table public.pv_telegram_auth_challenges to service_role;
grant all on table public.pv_telegram_auth_identities to service_role;
