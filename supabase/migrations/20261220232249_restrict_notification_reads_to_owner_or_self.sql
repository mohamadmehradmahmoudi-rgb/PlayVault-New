drop policy if exists pv_emergency_notifications_select_guard on public.pv21_notifications;
drop policy if exists pv21_notifications_read_own on public.pv21_notifications;
create policy pv21_notifications_select_owner_or_self
on public.pv21_notifications
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (
    coalesce((select auth.jwt()->>'aal'),'aal1') = 'aal2'
    and (select private.pv_emergency_is_owner((select auth.uid())))
  )
);
