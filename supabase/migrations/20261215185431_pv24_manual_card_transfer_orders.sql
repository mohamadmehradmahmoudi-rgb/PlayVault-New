
CREATE TABLE IF NOT EXISTS public.pv24_payment_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  bank_label text NOT NULL DEFAULT 'کارت‌به‌کارت',
  card_number text,
  card_holder text,
  enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.pv24_payment_settings (id, enabled)
VALUES (1, false)
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.pv24_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_key text NOT NULL CHECK (plan_key IN ('m1','m3','m6','y1')),
  amount_toman integer NOT NULL CHECK (amount_toman > 0),
  duration_days integer NOT NULL CHECK (duration_days IN (30,90,180,365)),
  status text NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment','under_review','approved','rejected')),
  tracking_code text,
  proof_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  rejection_reason text
);

CREATE INDEX IF NOT EXISTS pv24_orders_user_created_idx
  ON public.pv24_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS pv24_orders_status_created_idx
  ON public.pv24_orders (status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS pv24_one_open_order_per_user_idx
  ON public.pv24_orders (user_id)
  WHERE status IN ('pending_payment','under_review');

ALTER TABLE public.pv24_payment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pv24_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pv24_payment_settings_read_enabled ON public.pv24_payment_settings;
CREATE POLICY pv24_payment_settings_read_enabled
  ON public.pv24_payment_settings FOR SELECT TO authenticated
  USING (enabled OR public.pv22_is_admin());

DROP POLICY IF EXISTS pv24_payment_settings_admin_update ON public.pv24_payment_settings;
CREATE POLICY pv24_payment_settings_admin_update
  ON public.pv24_payment_settings FOR UPDATE TO authenticated
  USING (public.pv22_is_admin())
  WITH CHECK (public.pv22_is_admin());

DROP POLICY IF EXISTS pv24_orders_read_own_or_admin ON public.pv24_orders;
CREATE POLICY pv24_orders_read_own_or_admin
  ON public.pv24_orders FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR public.pv22_is_admin());

REVOKE ALL ON public.pv24_payment_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.pv24_payment_settings TO authenticated;
REVOKE ALL ON public.pv24_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.pv24_orders TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('pv24-payment-proofs', 'pv24-payment-proofs', false, 5242880, ARRAY['image/png','image/jpeg','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/png','image/jpeg','image/webp'];

DROP POLICY IF EXISTS pv24_proofs_insert_own ON storage.objects;
CREATE POLICY pv24_proofs_insert_own
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'pv24-payment-proofs'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS pv24_proofs_read_own_or_admin ON storage.objects;
CREATE POLICY pv24_proofs_read_own_or_admin
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'pv24-payment-proofs'
    AND (
      (storage.foldername(name))[1] = (select auth.uid())::text
      OR public.pv22_is_admin()
    )
  );

CREATE OR REPLACE FUNCTION public.pv24_create_order(p_plan_key text)
RETURNS TABLE(id uuid, plan_key text, amount_toman integer, duration_days integer, status text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth','storage','pg_temp'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_amount integer;
  v_days integer;
  v_order public.pv24_orders%rowtype;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد حساب شو.'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.pv24_payment_settings s WHERE s.id=1 AND s.enabled=true AND s.card_number IS NOT NULL AND length(regexp_replace(s.card_number,'[^0-9]','','g'))=16) THEN
    RAISE EXCEPTION 'روش کارت‌به‌کارت هنوز توسط مدیر تنظیم و فعال نشده است.';
  END IF;
  CASE p_plan_key
    WHEN 'm1' THEN v_amount:=49000; v_days:=30;
    WHEN 'm3' THEN v_amount:=129000; v_days:=90;
    WHEN 'm6' THEN v_amount:=229000; v_days:=180;
    WHEN 'y1' THEN v_amount:=399000; v_days:=365;
    ELSE RAISE EXCEPTION 'پلن معتبر نیست.';
  END CASE;
  IF EXISTS (SELECT 1 FROM public.pv24_orders o WHERE o.user_id=v_user AND o.status IN ('pending_payment','under_review')) THEN
    RAISE EXCEPTION 'یک سفارش باز داری؛ ابتدا وضعیت همان سفارش را پیگیری کن.';
  END IF;
  INSERT INTO public.pv24_orders(user_id,plan_key,amount_toman,duration_days)
  VALUES(v_user,p_plan_key,v_amount,v_days)
  RETURNING * INTO v_order;
  RETURN QUERY SELECT v_order.id,v_order.plan_key,v_order.amount_toman,v_order.duration_days,v_order.status;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv24_submit_proof(
  p_order_id uuid,
  p_tracking_code text,
  p_proof_path text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth','storage','pg_temp'
AS $function$
DECLARE v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'ابتدا وارد حساب شو.'; END IF;
  IF p_tracking_code IS NULL OR length(btrim(p_tracking_code)) NOT BETWEEN 4 AND 80
     OR p_tracking_code ~ '[[:cntrl:]]' THEN
    RAISE EXCEPTION 'کد پیگیری معتبر نیست.';
  END IF;
  IF p_proof_path IS NULL OR left(p_proof_path,length(v_user::text||'/'||p_order_id::text||'/')) <> v_user::text||'/'||p_order_id::text||'/' THEN
    RAISE EXCEPTION 'مسیر رسید معتبر نیست.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM storage.objects so
    WHERE so.bucket_id='pv24-payment-proofs' AND so.name=p_proof_path
  ) THEN RAISE EXCEPTION 'فایل رسید بارگذاری نشده است.'; END IF;
  UPDATE public.pv24_orders o
  SET tracking_code=btrim(p_tracking_code),
      proof_path=p_proof_path,
      status='under_review',
      submitted_at=now()
  WHERE o.id=p_order_id AND o.user_id=v_user AND o.status='pending_payment';
  IF NOT FOUND THEN RAISE EXCEPTION 'سفارش پیدا نشد یا قابل ارسال نیست.'; END IF;
  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv24_admin_review_order(
  p_order_id uuid,
  p_decision text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth','pg_temp'
AS $function$
DECLARE
  v_order public.pv24_orders%rowtype;
  v_days integer;
  v_start timestamptz;
BEGIN
  IF auth.uid() IS NULL OR NOT public.pv22_is_admin() THEN
    RAISE EXCEPTION 'دسترسی مدیر تأیید نشد.';
  END IF;
  IF p_decision NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'تصمیم نامعتبر است.'; END IF;
  SELECT * INTO v_order FROM public.pv24_orders WHERE id=p_order_id FOR UPDATE;
  IF NOT FOUND OR v_order.status <> 'under_review' THEN
    RAISE EXCEPTION 'سفارش در صف بررسی نیست.';
  END IF;
  IF p_decision='approved' THEN
    v_days := v_order.duration_days;
    SELECT CASE WHEN s.status='active' AND s.ends_at > now() THEN s.ends_at ELSE now() END
      INTO v_start
    FROM public.pv21_subscriptions s WHERE s.user_id=v_order.user_id;
    v_start := COALESCE(v_start,now());
    INSERT INTO public.pv21_subscriptions
      (user_id,plan,status,starts_at,ends_at,provider,provider_reference,updated_at)
    VALUES
      (v_order.user_id,'plus','active',v_start,v_start + make_interval(days=>v_days),'manual_card_transfer',v_order.id::text,now())
    ON CONFLICT (user_id) DO UPDATE SET
      plan='plus',status='active',starts_at=EXCLUDED.starts_at,ends_at=EXCLUDED.ends_at,
      provider='manual_card_transfer',provider_reference=EXCLUDED.provider_reference,updated_at=now();
  END IF;
  UPDATE public.pv24_orders
  SET status=p_decision,reviewed_at=now(),reviewed_by=auth.uid()
  WHERE id=p_order_id;
  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv24_my_plan()
RETURNS TABLE(plan_key text, starts_at timestamptz, ends_at timestamptz, active boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','auth','pg_temp'
AS $function$
  SELECT 'y1'::text, now(), 'infinity'::timestamptz, true
  WHERE auth.uid() IS NOT NULL AND public.pv22_is_admin()
  UNION ALL
  SELECT COALESCE(s.plan,'free'), s.starts_at, s.ends_at,
         COALESCE(s.status='active' AND s.ends_at > now(),false)
  FROM (SELECT 1) seed
  LEFT JOIN public.pv21_subscriptions s ON s.user_id=auth.uid()
  WHERE auth.uid() IS NOT NULL AND NOT public.pv22_is_admin();
$function$;

REVOKE ALL ON FUNCTION public.pv24_create_order(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_create_order(text) TO authenticated;
REVOKE ALL ON FUNCTION public.pv24_submit_proof(uuid,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_submit_proof(uuid,text,text) TO authenticated;
REVOKE ALL ON FUNCTION public.pv24_admin_review_order(uuid,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_admin_review_order(uuid,text) TO authenticated;
REVOKE ALL ON FUNCTION public.pv24_my_plan() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_my_plan() TO authenticated;
