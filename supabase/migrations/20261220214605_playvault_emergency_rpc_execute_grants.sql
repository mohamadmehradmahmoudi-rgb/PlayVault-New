
revoke all on function public.pv_emergency_my_alert() from public, anon;
revoke all on function public.pv_emergency_acknowledge(uuid) from public, anon;
revoke all on function public.pv_emergency_chat_send(uuid,text) from public, anon;
revoke all on function public.pv_emergency_owner_dashboard() from public, anon;
revoke all on function public.pv_emergency_approve_and_lockdown(uuid) from public, anon;
revoke all on function public.pv_emergency_set_safe_mode(boolean,text) from public, anon;
revoke all on function public.pv_emergency_public_status() from public;
grant execute on function public.pv_emergency_public_status() to anon, authenticated;
grant execute on function public.pv_emergency_my_alert() to authenticated;
grant execute on function public.pv_emergency_acknowledge(uuid) to authenticated;
grant execute on function public.pv_emergency_chat_send(uuid,text) to authenticated;
grant execute on function public.pv_emergency_owner_dashboard() to authenticated;
grant execute on function public.pv_emergency_approve_and_lockdown(uuid) to authenticated;
grant execute on function public.pv_emergency_set_safe_mode(boolean,text) to authenticated;
