alter table public.pv_emergency_manual_broadcasts enable row level security;
drop policy if exists pv_emergency_manual_broadcasts_safe_mode_guard on public.pv_emergency_manual_broadcasts;
create policy pv_emergency_manual_broadcasts_safe_mode_guard
on public.pv_emergency_manual_broadcasts
as restrictive
for all
to public
using (private.pv_emergency_access_allowed())
with check (private.pv_emergency_access_allowed());
