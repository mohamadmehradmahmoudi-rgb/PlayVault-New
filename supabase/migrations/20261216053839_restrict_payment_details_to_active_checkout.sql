DROP POLICY IF EXISTS pv24_payment_settings_read_enabled ON public.pv24_payment_settings;
CREATE POLICY pv24_payment_settings_read_active_checkout
ON public.pv24_payment_settings
FOR SELECT
TO authenticated
USING (
  public.pv22_is_admin()
  OR (
    enabled IS TRUE
    AND EXISTS (
      SELECT 1
      FROM public.pv24_orders AS o
      WHERE o.user_id = (SELECT auth.uid())
        AND o.status = 'pending_payment'
        AND o.created_at >= now() - interval '24 hours'
    )
  )
);
