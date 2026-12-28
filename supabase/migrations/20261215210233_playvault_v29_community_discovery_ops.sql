
create table if not exists public.pv29_friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pv29_friend_requests_no_self check (sender_id <> receiver_id),
  constraint pv29_friend_requests_unique_pair unique (sender_id, receiver_id)
);
create index if not exists pv29_friend_requests_receiver_status_idx on public.pv29_friend_requests(receiver_id,status,created_at desc);
create index if not exists pv29_friend_requests_sender_status_idx on public.pv29_friend_requests(sender_id,status,created_at desc);
alter table public.pv29_friend_requests enable row level security;
drop policy if exists pv29_friend_requests_read_participants on public.pv29_friend_requests;
create policy pv29_friend_requests_read_participants on public.pv29_friend_requests for select to authenticated using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists pv29_friend_requests_send_own on public.pv29_friend_requests;
create policy pv29_friend_requests_send_own on public.pv29_friend_requests for insert to authenticated with check (auth.uid() = sender_id and sender_id <> receiver_id and status = 'pending');
drop policy if exists pv29_friend_requests_receiver_decides on public.pv29_friend_requests;
create policy pv29_friend_requests_receiver_decides on public.pv29_friend_requests for update to authenticated using (auth.uid() = receiver_id and status = 'pending') with check (auth.uid() = receiver_id and status in ('accepted','declined'));
drop policy if exists pv29_friend_requests_sender_cancels on public.pv29_friend_requests;
create policy pv29_friend_requests_sender_cancels on public.pv29_friend_requests for update to authenticated using (auth.uid() = sender_id and status = 'pending') with check (auth.uid() = sender_id and status = 'cancelled');

create table if not exists public.pv29_game_news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 140),
  summary text not null check (char_length(summary) between 10 and 1200),
  category text not null default 'خبر' check (char_length(category) <= 40),
  source_url text,
  published boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  constraint pv29_game_news_url_safe check (source_url is null or source_url ~ '^https://')
);
create index if not exists pv29_game_news_published_idx on public.pv29_game_news(published,published_at desc);
alter table public.pv29_game_news enable row level security;
drop policy if exists pv29_game_news_public_read on public.pv29_game_news;
create policy pv29_game_news_public_read on public.pv29_game_news for select to anon,authenticated using (published = true);
drop policy if exists pv29_game_news_admin_manage on public.pv29_game_news;
create policy pv29_game_news_admin_manage on public.pv29_game_news for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.pv29_feature_flags (
  flag_key text primary key check (flag_key ~ '^[a-z][a-z0-9_]{1,48}$'),
  enabled boolean not null default false,
  public_config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
alter table public.pv29_feature_flags enable row level security;
drop policy if exists pv29_feature_flags_public_read on public.pv29_feature_flags;
create policy pv29_feature_flags_public_read on public.pv29_feature_flags for select to anon,authenticated using (true);
drop policy if exists pv29_feature_flags_admin_manage on public.pv29_feature_flags;
create policy pv29_feature_flags_admin_manage on public.pv29_feature_flags for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.pv29_error_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  category text not null default 'client' check (category in ('client','network','feature')),
  message text not null check (char_length(message) between 1 and 500),
  page_path text not null default '/' check (char_length(page_path) <= 240),
  created_at timestamptz not null default now()
);
create index if not exists pv29_error_events_created_idx on public.pv29_error_events(created_at desc);
alter table public.pv29_error_events enable row level security;
drop policy if exists pv29_error_events_insert_own on public.pv29_error_events;
create policy pv29_error_events_insert_own on public.pv29_error_events for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists pv29_error_events_admin_read on public.pv29_error_events;
create policy pv29_error_events_admin_read on public.pv29_error_events for select to authenticated using (public.is_admin());

create table if not exists public.pv29_saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 50),
  filters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint pv29_saved_searches_user_label_unique unique(user_id,label)
);
create index if not exists pv29_saved_searches_user_idx on public.pv29_saved_searches(user_id,created_at desc);
alter table public.pv29_saved_searches enable row level security;
drop policy if exists pv29_saved_searches_own on public.pv29_saved_searches;
create policy pv29_saved_searches_own on public.pv29_saved_searches for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into public.pv29_feature_flags(flag_key,enabled,public_config) values
 ('recommendations',true,'{"version":1}'::jsonb),
 ('friend_requests',true,'{"version":1}'::jsonb),
 ('game_news',true,'{"version":1}'::jsonb),
 ('diagnostics',true,'{"version":1}'::jsonb),
 ('saved_searches',true,'{"version":1}'::jsonb)
on conflict (flag_key) do nothing;

grant select on public.pv29_game_news, public.pv29_feature_flags to anon, authenticated;
grant select,insert,update on public.pv29_friend_requests to authenticated;
grant select,insert,update,delete on public.pv29_saved_searches to authenticated;
grant insert on public.pv29_error_events to authenticated;
grant select on public.pv29_error_events to authenticated;
