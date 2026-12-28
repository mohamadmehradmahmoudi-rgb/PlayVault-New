drop policy if exists pv21_notifications_select_owner_or_self on public.pv21_notifications;
create policy pv21_notifications_select_owner_or_self
on public.pv21_notifications
for select
to authenticated
using (
  user_id = (select auth.uid())
  or (
    ((select auth.jwt())->>'aal') = 'aal2'
    and (select private.pv_emergency_is_owner(auth.uid()))
  )
);
