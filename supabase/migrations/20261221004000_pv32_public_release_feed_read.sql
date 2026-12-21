-- Public read-only release feed. Emergency shield policy continues to restrict
-- access while safe mode is active.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='pv32_releases'
      AND policyname='pv32_releases_public_read'
  ) THEN
    CREATE POLICY pv32_releases_public_read
      ON public.pv32_releases
      FOR SELECT
      TO anon, authenticated
      USING (private.pv_emergency_access_allowed());
  END IF;
END $$;

GRANT SELECT ON TABLE public.pv32_releases TO anon, authenticated;
