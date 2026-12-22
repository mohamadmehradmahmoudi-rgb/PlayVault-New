create or replace function public.pv21_delete_own_notifications()
returns integer
language sql
security invoker
set search_path = ''
as $function$
  select private.pv21_delete_own_notifications();
$function$;

revoke all on function public.pv21_delete_own_notifications() from public;
revoke all on function public.pv21_delete_own_notifications() from anon;
grant execute on function public.pv21_delete_own_notifications() to authenticated;

comment on function public.pv21_delete_own_notifications() is
'Authenticated-only invoker wrapper for permanently deleting only the caller notification rows.';
