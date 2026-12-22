-- Fix PL/pgSQL output-column shadowing in the Plus checkout order RPC.
-- The RETURNS TABLE output parameter "status" conflicts with unqualified
-- pv24_orders.status references in UPDATE/EXISTS statements.
CREATE OR REPLACE FUNCTION public.pv24_create_order(p_plan_key text)
RETURNS TABLE(id uuid, plan_key text, amount_toman integer, duration_days integer, status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_amount integer;
  v_days integer;
  v_order public.pv24_orders%rowtype;
BEGIN
  IF NOT private.pv_emergency_access_allowed() THEN
    RAISE EXCEPTION 'safe_mode_active' USING ERRCODE = '42501';
  END IF;
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'ابتدا وارد حساب شو.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.pv24_payment_settings AS s
    WHERE s.id = 1
      AND s.enabled = true
      AND s.card_number IS NOT NULL
      AND length(regexp_replace(s.card_number, '[^0-9]', '', 'g')) = 16
  ) THEN
    RAISE EXCEPTION 'روش پرداخت هنوز توسط مدیر تنظیم و فعال نشده است.';
  END IF;

  CASE p_plan_key
    WHEN 'm1' THEN v_amount := 49000; v_days := 30;
    WHEN 'm3' THEN v_amount := 129000; v_days := 90;
    WHEN 'm6' THEN v_amount := 229000; v_days := 180;
    WHEN 'y1' THEN v_amount := 399000; v_days := 365;
    ELSE RAISE EXCEPTION 'پلن معتبر نیست.';
  END CASE;

  UPDATE public.pv24_orders AS o
  SET status = 'expired'
  WHERE o.user_id = v_user
    AND o.status = 'pending_payment'
    AND o.created_at < now() - interval '24 hours';

  IF EXISTS (
    SELECT 1
    FROM public.pv24_orders AS o
    WHERE o.user_id = v_user
      AND o.status IN ('pending_payment', 'under_review')
  ) THEN
    RAISE EXCEPTION 'یک سفارش باز داری؛ همان سفارش را ادامه بده یا تا پایان بررسی صبر کن.';
  END IF;

  INSERT INTO public.pv24_orders(user_id, plan_key, amount_toman, duration_days)
  VALUES (v_user, p_plan_key, v_amount, v_days)
  RETURNING * INTO v_order;

  RETURN QUERY
  SELECT v_order.id, v_order.plan_key, v_order.amount_toman, v_order.duration_days, v_order.status;
END;
$function$;
