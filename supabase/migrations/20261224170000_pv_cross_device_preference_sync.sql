-- Cross-device sync for a strict allowlist of non-sensitive user preferences.
-- Chat transcripts, credentials, moderation state, roles, and security controls are
-- deliberately excluded from this generic key/value store.
create table if not exists public.pv_user_sync_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  state_key text not null,
  state_value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, state_key)
);

alter table public.pv_user_sync_state enable row level security;
revoke all on public.pv_user_sync_state from anon, public;
grant select, insert, update, delete on public.pv_user_sync_state to authenticated;

drop policy if exists pv_user_sync_state_select_own on public.pv_user_sync_state;
create policy pv_user_sync_state_select_own
  on public.pv_user_sync_state for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists pv_user_sync_state_insert_own on public.pv_user_sync_state;
create policy pv_user_sync_state_insert_own
  on public.pv_user_sync_state for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists pv_user_sync_state_update_own on public.pv_user_sync_state;
create policy pv_user_sync_state_update_own
  on public.pv_user_sync_state for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists pv_user_sync_state_delete_own on public.pv_user_sync_state;
create policy pv_user_sync_state_delete_own
  on public.pv_user_sync_state for delete to authenticated
  using (user_id = (select auth.uid()));
