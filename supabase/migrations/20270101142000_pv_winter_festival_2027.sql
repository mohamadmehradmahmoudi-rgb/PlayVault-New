ALTER TABLE public.pv24_orders
  ADD COLUMN IF NOT EXISTS original_amount_toman integer,
  ADD COLUMN IF NOT EXISTS discount_percent smallint NOT NULL DEFAULT 0;
UPDATE public.pv24_orders SET original_amount_toman=amount_toman WHERE original_amount_toman IS NULL;
ALTER TABLE public.pv24_orders ALTER COLUMN original_amount_toman SET NOT NULL;
DO $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='pv24_orders_original_amount_check') THEN
  ALTER TABLE public.pv24_orders ADD CONSTRAINT pv24_orders_original_amount_check CHECK(original_amount_toman>=amount_toman AND original_amount_toman>0);
 END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_constraint WHERE conname='pv24_orders_discount_percent_check') THEN
  ALTER TABLE public.pv24_orders ADD CONSTRAINT pv24_orders_discount_percent_check CHECK(discount_percent IN(0,20));
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS private.pv24_winter_gift_claims(user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,claimed_at timestamptz NOT NULL DEFAULT now(),event_key text NOT NULL DEFAULT 'winter-festival-2027');
ALTER TABLE private.pv24_winter_gift_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.pv24_winter_gift_claims FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.pv24_create_order(p_plan_key text)
RETURNS TABLE(id uuid,plan_key text,amount_toman integer,duration_days integer,status text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'pg_catalog'
AS $function$
DECLARE
 v_user uuid:=auth.uid();v_original_amount integer;v_amount integer;v_days integer;v_discount smallint:=0;v_order public.pv24_orders%rowtype;v_tehran_now timestamp:=now() AT TIME ZONE 'Asia/Tehran';
BEGIN
 IF NOT private.pv_emergency_access_allowed() THEN RAISE EXCEPTION 'safe_mode_active' USING ERRCODE='42501';END IF;
 IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد حساب شو.';END IF;
 IF NOT EXISTS(SELECT 1 FROM public.pv24_payment_settings s WHERE s.id=1 AND s.enabled=true AND s.card_number IS NOT NULL AND length(regexp_replace(s.card_number,'[^0-9]','','g'))=16) THEN RAISE EXCEPTION 'روش پرداخت هنوز توسط مدیر تنظیم و فعال نشده است.';END IF;
 CASE p_plan_key WHEN 'm1' THEN v_original_amount:=49000;v_days:=30 WHEN 'm3' THEN v_original_amount:=129000;v_days:=90 WHEN 'm6' THEN v_original_amount:=229000;v_days:=180 WHEN 'y1' THEN v_original_amount:=399000;v_days:=365 ELSE RAISE EXCEPTION 'پلن معتبر نیست.';END CASE;
 IF v_tehran_now>=timestamp '2027-01-01 00:00:00' AND v_tehran_now<timestamp '2027-01-04 00:00:00' THEN v_discount:=20;END IF;
 v_amount:=round(v_original_amount::numeric*(100-v_discount)/100)::integer;
 UPDATE public.pv24_orders o SET status='expired' WHERE o.user_id=v_user AND o.status='pending_payment' AND o.created_at<now()-interval '24 hours';
 IF EXISTS(SELECT 1 FROM public.pv24_orders o WHERE o.user_id=v_user AND o.status IN('pending_payment','under_review')) THEN RAISE EXCEPTION 'یک سفارش باز داری؛ همان سفارش را ادامه بده یا تا پایان بررسی صبر کن.';END IF;
 INSERT INTO public.pv24_orders(user_id,plan_key,amount_toman,duration_days,original_amount_toman,discount_percent) VALUES(v_user,p_plan_key,v_amount,v_days,v_original_amount,v_discount) RETURNING * INTO v_order;
 RETURN QUERY SELECT v_order.id,v_order.plan_key,v_order.amount_toman,v_order.duration_days,v_order.status;
END;$function$;
CREATE OR REPLACE FUNCTION public.pv24_claim_winter_gift()
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'pg_catalog'
AS $function$
DECLARE v_user uuid:=auth.uid();v_claimed uuid;v_ends_at timestamptz;v_tehran_now timestamp:=now() AT TIME ZONE 'Asia/Tehran';
BEGIN
 IF NOT private.pv_emergency_access_allowed() THEN RAISE EXCEPTION 'safe_mode_active' USING ERRCODE='42501';END IF;
 IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد حساب شو.' USING ERRCODE='42501';END IF;
 IF public.pv22_is_admin() THEN RAISE EXCEPTION 'این هدیه برای حساب‌های کاربری عادی در نظر گرفته شده است.';END IF;
 IF v_tehran_now<timestamp '2027-01-01 00:00:00' OR v_tehran_now>=timestamp '2027-01-04 00:00:00' THEN RAISE EXCEPTION 'مهلت دریافت هدیه به پایان رسیده است.';END IF;
 INSERT INTO private.pv24_winter_gift_claims(user_id) VALUES(v_user) ON CONFLICT(user_id) DO NOTHING RETURNING user_id INTO v_claimed;
 IF v_claimed IS NULL THEN RAISE EXCEPTION 'این هدیه قبلاً برای حساب تو دریافت شده است.';END IF;
 INSERT INTO public.pv21_subscriptions(user_id,plan,status,starts_at,ends_at,provider,provider_reference,updated_at)
 VALUES(v_user,'plus','active',now(),now()+interval '3 days','winter_festival_gift','winter-festival-2027',now())
 ON CONFLICT(user_id) DO UPDATE SET
 plan='plus',status='active',
 starts_at=CASE WHEN public.pv21_subscriptions.status='active' AND public.pv21_subscriptions.ends_at>now() THEN public.pv21_subscriptions.starts_at ELSE now() END,
 ends_at=CASE WHEN public.pv21_subscriptions.status='active' AND public.pv21_subscriptions.ends_at>now() THEN public.pv21_subscriptions.ends_at ELSE now() END+interval '3 days',
 provider=CASE WHEN public.pv21_subscriptions.status='active' AND public.pv21_subscriptions.ends_at>now() THEN public.pv21_subscriptions.provider ELSE 'winter_festival_gift' END,
 provider_reference=CASE WHEN public.pv21_subscriptions.status='active' AND public.pv21_subscriptions.ends_at>now() THEN public.pv21_subscriptions.provider_reference ELSE 'winter-festival-2027' END,
 updated_at=now()
 RETURNING ends_at INTO v_ends_at;
 RETURN v_ends_at;
END;$function$;
REVOKE ALL ON FUNCTION public.pv24_claim_winter_gift() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.pv24_claim_winter_gift() TO authenticated;
