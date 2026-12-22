-- Pin the SECURITY DEFINER function search_path to prevent object shadowing.
-- All referenced objects in this function are schema-qualified.
ALTER FUNCTION public.pv22_mark_dm_read(uuid) SET search_path = '';
