-- Typing state is part of private messaging and must be owner-only during Safe Mode.
DROP POLICY IF EXISTS pv_emergency_owner_only_safe_mode
  ON public.pv22_dm_typing;

CREATE POLICY pv_emergency_owner_only_safe_mode
  ON public.pv22_dm_typing
  AS RESTRICTIVE
  FOR ALL
  TO public
  USING (private.pv_emergency_access_allowed())
  WITH CHECK (private.pv_emergency_access_allowed());
