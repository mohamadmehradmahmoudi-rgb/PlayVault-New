begin;
create index if not exists pv22_dm_typing_user_id_idx
  on public.pv22_dm_typing (user_id);
drop policy if exists pv22_dm_typing_select_participants
  on public.pv22_dm_typing;
create policy pv22_dm_typing_select_participants
  on public.pv22_dm_typing
  for select to authenticated
  using (private.pv_dm_typing_access(conversation_id, (select auth.uid())));
commit;
