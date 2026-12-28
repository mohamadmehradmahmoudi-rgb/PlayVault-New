grant select on table public.pv_telegram_auth_identities to authenticated;
create policy pv_telegram_identity_select_own
on public.pv_telegram_auth_identities
for select
to authenticated
using ((select auth.uid()) = auth_user_id);
