create or replace function public.pv_sensitive_stepup_valid()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, auth
as $function$
  select auth.uid() is not null
     and coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2';
$function$;
