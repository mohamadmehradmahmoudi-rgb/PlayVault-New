-- Defense-in-depth: keep internal manual broadcasts inaccessible to non-owners
-- while PlayVault Safe Mode is active. The public status table remains intentionally
-- readable so clients can discover the current lock state.
ALTER TABLE public.pv_emergency_manual_broadcasts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pv_emergency_manual_broadcasts_safe_mode_guard
  ON public.pv_emergency_manual_broadcasts;

CREATE POLICY pv_emergency_manual_broadcasts_safe_mode_guard
  ON public.pv_emergency_manual_broadcasts
  AS RESTRICTIVE
  FOR ALL
  TO public
  USING (private.pv_emergency_access_allowed())
  WITH CHECK (private.pv_emergency_access_allowed());
