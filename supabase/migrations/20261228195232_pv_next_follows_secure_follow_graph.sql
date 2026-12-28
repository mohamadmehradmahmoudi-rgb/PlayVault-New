create table if not exists public.pv_next_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  followed_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint pv_next_follows_pkey primary key (follower_id, followed_id),
  constraint pv_next_follows_no_self_follow check (follower_id <> followed_id)
);

create index if not exists pv_next_follows_followed_id_idx
  on public.pv_next_follows (followed_id, created_at desc);

alter table public.pv_next_follows enable row level security;

drop policy if exists pv_next_follows_select_participant on public.pv_next_follows;
create policy pv_next_follows_select_participant
  on public.pv_next_follows
  for select
  to authenticated
  using ((select auth.uid()) = follower_id or (select auth.uid()) = followed_id);

drop policy if exists pv_next_follows_insert_self on public.pv_next_follows;
create policy pv_next_follows_insert_self
  on public.pv_next_follows
  for insert
  to authenticated
  with check ((select auth.uid()) = follower_id and (select auth.uid()) <> followed_id);

drop policy if exists pv_next_follows_delete_self on public.pv_next_follows;
create policy pv_next_follows_delete_self
  on public.pv_next_follows
  for delete
  to authenticated
  using ((select auth.uid()) = follower_id);

revoke all on table public.pv_next_follows from anon, public;
grant select, insert, delete on table public.pv_next_follows to authenticated;

notify pgrst, 'reload schema';
