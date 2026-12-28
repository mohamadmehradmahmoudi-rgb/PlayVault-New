
grant select, update on table public.pv31_telegram_inbox to authenticated;
drop policy if exists pv31_telegram_admin_select on public.pv31_telegram_inbox;
create policy pv31_telegram_admin_select
on public.pv31_telegram_inbox
for select to authenticated
using (public.pv22_is_admin());
drop policy if exists pv31_telegram_admin_update on public.pv31_telegram_inbox;
create policy pv31_telegram_admin_update
on public.pv31_telegram_inbox
for update to authenticated
using (public.pv22_is_admin())
with check (public.pv22_is_admin());
