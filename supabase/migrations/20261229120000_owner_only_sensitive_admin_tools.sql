-- Restrict operational tools requested for the owner to the owner role only.
DROP POLICY IF EXISTS pv31_telegram_admin_select ON public.pv31_telegram_inbox;
CREATE POLICY pv31_telegram_owner_select ON public.pv31_telegram_inbox FOR SELECT TO authenticated USING (public.pv22_is_owner());
DROP POLICY IF EXISTS pv31_telegram_admin_update ON public.pv31_telegram_inbox;
CREATE POLICY pv31_telegram_owner_update ON public.pv31_telegram_inbox FOR UPDATE TO authenticated USING (public.pv22_is_owner()) WITH CHECK (public.pv22_is_owner());

DROP POLICY IF EXISTS pv24_payment_settings_read_enabled ON public.pv24_payment_settings;
CREATE POLICY pv24_payment_settings_read_enabled ON public.pv24_payment_settings FOR SELECT TO authenticated USING (enabled OR public.pv22_is_owner());
DROP POLICY IF EXISTS pv24_payment_settings_admin_update ON public.pv24_payment_settings;
CREATE POLICY pv24_payment_settings_owner_update ON public.pv24_payment_settings FOR UPDATE TO authenticated USING (public.pv22_is_owner()) WITH CHECK (public.pv22_is_owner());

DROP POLICY IF EXISTS pv24_orders_read_own_or_admin ON public.pv24_orders;
CREATE POLICY pv24_orders_read_own_or_owner ON public.pv24_orders FOR SELECT TO authenticated USING (user_id = (select auth.uid()) OR public.pv22_is_owner());
DROP POLICY IF EXISTS pv24_proofs_read_own_or_admin ON storage.objects;
CREATE POLICY pv24_proofs_read_own_or_owner ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'pv24-payment-proofs' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR public.pv22_is_owner()));

DO $pv_owner_only$
DECLARE v_oid regprocedure; v_def text; v_old text := 'NOT public.pv22_is_admin()'; v_new text := 'NOT public.pv22_is_owner()'; v_target text;
BEGIN
  FOREACH v_target IN ARRAY ARRAY['public.pv24_admin_recent_audit(integer)','public.pv24_admin_review_order(uuid,text)','public.pv24_admin_save_payment_settings(text,text,text,boolean)'] LOOP
    v_oid := v_target::regprocedure; v_def := pg_get_functiondef(v_oid);
    IF position(v_old IN v_def) = 0 THEN RAISE EXCEPTION 'Expected admin guard not found in %', v_target; END IF;
    EXECUTE replace(v_def, v_old, v_new);
  END LOOP;
END
$pv_owner_only$;
