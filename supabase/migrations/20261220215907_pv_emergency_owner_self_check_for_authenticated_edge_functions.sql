
CREATE OR REPLACE FUNCTION public.pv_emergency_is_owner_self()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
  SELECT auth.uid() IS NOT NULL AND private.pv_emergency_is_owner(auth.uid());
$function$;

REVOKE ALL ON FUNCTION public.pv_emergency_is_owner_self() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pv_emergency_is_owner_self() TO authenticated;
