create policy pv_emergency_notifications_select_guard
on public.pv21_notifications
as restrictive
for select
to authenticated
using (private.pv_emergency_access_allowed());
