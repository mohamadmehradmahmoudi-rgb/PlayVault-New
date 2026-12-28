
create table if not exists public.pv31_telegram_inbox (
  id uuid primary key default gen_random_uuid(),
  telegram_update_id bigint not null unique,
  chat_id bigint not null,
  telegram_user_id bigint,
  username text,
  first_name text,
  kind text not null default 'general'
    check (kind in ('bug','suggestion','general')),
  message text not null
    check (char_length(btrim(message)) between 1 and 3000),
  status text not null default 'new'
    check (status in ('new','reviewing','planned','done','declined')),
  created_at timestamptz not null default now()
);
create index if not exists pv31_telegram_inbox_created_idx
  on public.pv31_telegram_inbox (created_at desc);
create index if not exists pv31_telegram_inbox_user_created_idx
  on public.pv31_telegram_inbox (telegram_user_id, created_at desc);
alter table public.pv31_telegram_inbox enable row level security;
revoke all on table public.pv31_telegram_inbox from public, anon, authenticated;
grant all on table public.pv31_telegram_inbox to service_role;
comment on table public.pv31_telegram_inbox is
  'Private Telegram bot feedback inbox. Accessible only to trusted server-side service_role.';
