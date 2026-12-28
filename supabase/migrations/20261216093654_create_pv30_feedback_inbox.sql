
create table if not exists public.pv30_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('bug','suggestion')),
  title text not null check (char_length(btrim(title)) between 4 and 120),
  details text not null check (char_length(btrim(details)) between 10 and 2000),
  page_path text check (page_path is null or char_length(page_path) <= 160),
  status text not null default 'new' check (status in ('new','reviewing','planned','done','declined')),
  admin_note text check (admin_note is null or char_length(admin_note) <= 1000),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists pv30_feedback_created_at_idx
  on public.pv30_feedback (created_at desc);
create index if not exists pv30_feedback_user_created_idx
  on public.pv30_feedback (user_id, created_at desc);

alter table public.pv30_feedback enable row level security;

revoke all on table public.pv30_feedback from public, anon, authenticated;
grant select, insert, update on table public.pv30_feedback to authenticated;

drop policy if exists pv30_feedback_insert_own on public.pv30_feedback;
create policy pv30_feedback_insert_own
  on public.pv30_feedback
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists pv30_feedback_select_own_or_admin on public.pv30_feedback;
create policy pv30_feedback_select_own_or_admin
  on public.pv30_feedback
  for select to authenticated
  using ((select auth.uid()) = user_id or public.pv22_is_admin());

drop policy if exists pv30_feedback_update_admin on public.pv30_feedback;
create policy pv30_feedback_update_admin
  on public.pv30_feedback
  for update to authenticated
  using (public.pv22_is_admin())
  with check (public.pv22_is_admin());

comment on table public.pv30_feedback is
  'PlayVault user feedback inbox. Users can submit and view only their own items; verified admins can review and update status.';
