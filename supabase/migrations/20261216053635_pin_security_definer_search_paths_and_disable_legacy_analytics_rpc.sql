DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS signature
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prosecdef
      AND NOT (coalesce(p.proconfig, ARRAY[]::text[]) @> ARRAY['search_path=pg_catalog'])
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = pg_catalog', r.signature);
  END LOOP;
END
$$;
REVOKE EXECUTE ON FUNCTION public.pv22_track_view(text, text) FROM PUBLIC, anon, authenticated;
