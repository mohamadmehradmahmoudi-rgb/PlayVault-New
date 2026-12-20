CREATE OR REPLACE FUNCTION public.pv_watch_auth_security_events()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_action text;
  v_actor_id text;
  v_title text;
  v_summary text;
  v_event_key text;
  v_signup_count integer := 0;
  v_request_id text;
  v_user_agent text;
  v_accept_language text;
BEGIN
  v_action := coalesce(NEW.payload->>'action', NEW.payload #>> '{auth_event,action}', '');
  v_actor_id := coalesce(
    NEW.payload->>'user_id',
    NEW.payload->>'actor_id',
    NEW.payload #>> '{traits,user_id}'
  );
  v_request_id := coalesce(NEW.payload->>'request_id', NEW.payload #>> '{auth_event,request_id}', NEW.id::text);
  v_user_agent := coalesce(NEW.payload->>'user_agent', NEW.payload #>> '{auth_event,user_agent}');
  v_accept_language := coalesce(NEW.payload->>'accept_language', NEW.payload #>> '{auth_event,accept_language}');

  -- Only confirmed Supabase Auth audit events enter the incident ledger.
  IF v_action = 'login' AND EXISTS (
    SELECT 1 FROM public.pv22_admins a WHERE a.user_id::text = v_actor_id
  ) THEN
    v_title := 'ورود مدیر به حساب PlayVault';
    v_summary := 'یک حساب مدیریتی وارد PlayVault شده است. اگر این ورود را نمی‌شناسی، نشست‌های فعال و تنظیمات احراز هویت دومرحله‌ای را بررسی کن.';
    v_event_key := 'auth-admin-login:' || NEW.id::text;

  ELSIF v_action = 'user_repeated_signup' THEN
    v_title := 'تلاش تکراری برای ساخت حساب شناسایی شد';
    v_summary := 'سامانه احراز هویت یک تلاش تکراری برای ثبت‌نام را ثبت کرده است. در صورت تکرار، محدودیت‌های ضدبات و نرخ درخواست‌ها را بررسی کن.';
    v_event_key := 'auth-repeat-signup:' || NEW.id::text;

    PERFORM public.pv_record_security_incident(
      'auth_repeated_signup',
      'medium',
      NEW.ip_address::text,
      'auth.audit_log_entries.ip_address',
      v_user_agent,
      v_accept_language,
      'POST',
      '/auth/signup',
      v_request_id,
      'Supabase Auth recorded a repeated signup attempt.',
      jsonb_build_object(
        'rule_id','auth.repeated_signup',
        'rule_name','Repeated signup audit event',
        'source','supabase-auth-audit',
        'correlation_id',NEW.id::text
      )
    );

  ELSIF v_action = 'user_signedup' THEN
    -- Alert and record only on a burst; normal registrations remain unlogged here.
    SELECT count(*)::integer INTO v_signup_count
    FROM auth.audit_log_entries e
    WHERE e.payload->>'action' = 'user_signedup'
      AND e.created_at >= now() - interval '10 minutes';

    IF v_signup_count < 10 THEN
      RETURN NEW;
    END IF;

    v_title := 'افزایش غیرعادی ثبت‌نام در PlayVault';
    v_summary := 'تعداد ثبت‌نام‌ها در بازه کوتاه از آستانه نظارتی عبور کرده است. احتمال ثبت‌نام انبوه یا فعالیت خودکار وجود دارد؛ گزارش‌های احراز هویت و محدودیت‌های Auth را بررسی کن.';
    v_event_key := 'auth-signup-burst:' || floor(extract(epoch FROM now()) / 600)::bigint::text;

    PERFORM public.pv_record_security_incident(
      'auth_signup_burst',
      'high',
      NEW.ip_address::text,
      'auth.audit_log_entries.ip_address',
      v_user_agent,
      v_accept_language,
      'POST',
      '/auth/signup',
      v_request_id,
      'Supabase Auth recorded a signup burst reaching at least 10 registrations in 10 minutes.',
      jsonb_build_object(
        'rule_id','auth.signup_burst',
        'rule_name','Signup burst threshold 10 per 10 minutes',
        'request_count',v_signup_count,
        'window_seconds',600,
        'source','supabase-auth-audit',
        'correlation_id',NEW.id::text
      )
    );

  ELSIF v_action IN (
    'user_deleted',
    'user_updated_password',
    'user_modified',
    'user_recovery_requested',
    'user_reauthenticate_requested',
    'factor_unenrolled',
    'factor_deleted',
    'identity_unlinked',
    'recovery_codes_deleted',
    'generate_recovery_codes'
  ) THEN
    v_title := CASE v_action
      WHEN 'user_deleted' THEN 'یک حساب کاربری حذف شد'
      WHEN 'user_updated_password' THEN 'گذرواژه یک حساب تغییر کرد'
      WHEN 'user_modified' THEN 'اطلاعات یک حساب تغییر کرد'
      WHEN 'user_recovery_requested' THEN 'درخواست بازیابی حساب ثبت شد'
      WHEN 'user_reauthenticate_requested' THEN 'درخواست احراز هویت دوباره ثبت شد'
      WHEN 'factor_unenrolled' THEN 'عامل احراز هویت دومرحله‌ای حذف شد'
      WHEN 'factor_deleted' THEN 'عامل احراز هویت حذف شد'
      WHEN 'identity_unlinked' THEN 'یک روش ورود از حساب جدا شد'
      WHEN 'recovery_codes_deleted' THEN 'کدهای بازیابی احراز هویت حذف شدند'
      ELSE 'کدهای بازیابی احراز هویت ساخته شدند'
    END;
    v_summary := 'یک رویداد حساس در سیستم ورود PlayVault ثبت شده است. اگر این فعالیت را نمی‌شناسی، حساب و نشست‌های فعال را بررسی کن.';
    v_event_key := 'auth-audit:' || NEW.id::text;

  ELSE
    RETURN NEW;
  END IF;

  PERFORM public.pv_queue_security_alert_event(
    v_event_key,
    'auth-audit',
    v_title,
    v_summary
  );
  RETURN NEW;
END;
$function$;
