
CREATE OR REPLACE FUNCTION public.pv22_owner_apply_sanction(
  p_user_id uuid,
  p_action text,
  p_reason text DEFAULT NULL,
  p_duration_hours integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_id uuid;
  v_expires timestamptz;
  v_title text;
  v_body text;
  v_reason text;
BEGIN
  IF coalesce(auth.jwt()->>'aal','aal1') <> 'aal2' THEN
    RAISE EXCEPTION 'mfa_required' USING ERRCODE = '42501';
  END IF;
  IF auth.uid() IS NULL OR NOT public.pv22_is_owner() THEN
    RAISE EXCEPTION 'فقط مالک اجازه این عملیات را دارد.';
  END IF;
  IF p_user_id IS NULL OR p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'حساب هدف معتبر نیست.';
  END IF;
  IF p_action NOT IN ('warning','ban','unban') THEN
    RAISE EXCEPTION 'نوع اقدام پشتیبانی نمی‌شود.';
  END IF;
  IF p_duration_hours IS NOT NULL AND p_duration_hours NOT BETWEEN 1 AND 8760 THEN
    RAISE EXCEPTION 'مدت محرومیت باید بین ۱ تا ۸۷۶۰ ساعت باشد.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id=p_user_id) THEN
    RAISE EXCEPTION 'حساب کاربر پیدا نشد.';
  END IF;

  v_reason := coalesce(nullif(btrim(coalesce(p_reason,'')),''),'اقدام مالک بدون توضیح');
  v_expires := CASE WHEN p_action='ban' AND p_duration_hours IS NOT NULL
                    THEN now()+make_interval(hours=>p_duration_hours) ELSE NULL END;
  v_title := CASE p_action WHEN 'ban' THEN 'محدودیت حساب PlayVault'
                           WHEN 'unban' THEN 'رفع محدودیت PlayVault'
                           ELSE 'اخطار از طرف مالک PlayVault' END;
  v_body := CASE p_action WHEN 'ban' THEN 'مالک حساب شما را محدود کرده است.'
                          WHEN 'unban' THEN 'مالک محدودیت حساب شما را برداشته است.'
                          ELSE 'یک اخطار از طرف مالک برای حساب شما ثبت شده است.' END;

  INSERT INTO public.pv22_user_sanctions(user_id,action,reason,created_by,expires_at,details)
  VALUES(p_user_id,p_action,v_reason,auth.uid(),v_expires,
         jsonb_build_object('source','owner_panel','reason_supplied',nullif(btrim(coalesce(p_reason,'')),'') IS NOT NULL,
                            'duration_hours',p_duration_hours))
  RETURNING id INTO v_id;

  IF p_action='ban' THEN
    INSERT INTO public.pv22_account_controls(user_id,status,reason,changed_by,expires_at,updated_at)
    VALUES(p_user_id,'banned',v_reason,auth.uid(),v_expires,now())
    ON CONFLICT (user_id) DO UPDATE SET
      status = CASE WHEN public.pv22_account_controls.status='deactivated' THEN 'deactivated' ELSE 'banned' END,
      reason = CASE WHEN public.pv22_account_controls.status='deactivated' THEN public.pv22_account_controls.reason ELSE EXCLUDED.reason END,
      changed_by = CASE WHEN public.pv22_account_controls.status='deactivated' THEN public.pv22_account_controls.changed_by ELSE EXCLUDED.changed_by END,
      expires_at = CASE WHEN public.pv22_account_controls.status='deactivated' THEN public.pv22_account_controls.expires_at ELSE EXCLUDED.expires_at END,
      updated_at = now();
  ELSIF p_action='unban' THEN
    UPDATE public.pv22_account_controls
    SET status='active',reason=v_reason,changed_by=auth.uid(),expires_at=NULL,updated_at=now()
    WHERE user_id=p_user_id AND status='banned';
  END IF;

  INSERT INTO public.pv21_notifications(user_id,title,body) VALUES(p_user_id,v_title,v_body);
  INSERT INTO public.pv22_admin_audit_log(admin_id,action,target_user_id,target_type,target_id,reason,details)
  VALUES(auth.uid(),'owner_user_'||p_action,p_user_id,'user_sanction',v_id::text,
         nullif(btrim(coalesce(p_reason,'')),''),
         jsonb_build_object('performed_by_role','owner','expires_at',v_expires,'duration_hours',p_duration_hours));
  RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv22_admin_apply_sanction(
  p_user_id uuid,
  p_action text,
  p_reason text,
  p_duration_hours integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_id uuid;
  v_expires timestamptz;
  v_title text;
  v_body text;
BEGIN
  IF auth.uid() IS NULL OR coalesce(auth.jwt()->>'aal','aal1') <> 'aal2'
     OR NOT public.pv22_is_admin() THEN
    RAISE EXCEPTION 'دسترسی مدیر تأیید نشد.';
  END IF;
  IF public.pv22_is_owner() THEN
    RAISE EXCEPTION 'مالک باید از عملیات مالک استفاده کند.';
  END IF;
  IF p_user_id IS NULL OR p_user_id=auth.uid() THEN
    RAISE EXCEPTION 'حساب هدف معتبر نیست.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.pv22_owners o WHERE o.user_id=p_user_id)
     OR EXISTS (SELECT 1 FROM public.pv22_admins a WHERE a.user_id=p_user_id) THEN
    RAISE EXCEPTION 'مدیران اجازه اعمال محدودیت روی مدیر یا مالک را ندارند.';
  END IF;
  IF p_action NOT IN ('warning','ban','unban') THEN
    RAISE EXCEPTION 'نوع اقدام پشتیبانی نمی‌شود.';
  END IF;
  IF length(btrim(coalesce(p_reason,''))) NOT BETWEEN 5 AND 500 THEN
    RAISE EXCEPTION 'دلیل باید بین ۵ تا ۵۰۰ نویسه باشد.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id=p_user_id) THEN
    RAISE EXCEPTION 'حساب کاربر پیدا نشد.';
  END IF;

  IF p_action='ban' THEN
    IF p_duration_hours IS NOT NULL AND p_duration_hours NOT BETWEEN 1 AND 8760 THEN
      RAISE EXCEPTION 'مدت محرومیت باید بین ۱ تا ۸۷۶۰ ساعت باشد.';
    END IF;
    v_expires := CASE WHEN p_duration_hours IS NULL THEN NULL ELSE now()+make_interval(hours=>p_duration_hours) END;
    v_title := 'محدودیت حساب PlayVault';
    v_body := 'حساب شما به دلیل نقض قوانین محدود شده است. دلیل: '||btrim(p_reason);
  ELSIF p_action='unban' THEN
    v_expires := NULL;
    v_title := 'رفع محدودیت PlayVault';
    v_body := 'محدودیت حساب شما برداشته شد. توضیح: '||btrim(p_reason);
  ELSE
    v_expires := NULL;
    v_title := 'اخطار از طرف مدیریت PlayVault';
    v_body := 'یک اخطار مدیریتی برای حساب شما ثبت شده است. دلیل: '||btrim(p_reason);
  END IF;

  INSERT INTO public.pv22_user_sanctions(user_id,action,reason,created_by,expires_at,details)
  VALUES(p_user_id,p_action,btrim(p_reason),auth.uid(),v_expires,
         jsonb_build_object('source','admin_panel','duration_hours',p_duration_hours))
  RETURNING id INTO v_id;

  IF p_action='ban' THEN
    INSERT INTO public.pv22_account_controls(user_id,status,reason,changed_by,expires_at,updated_at)
    VALUES(p_user_id,'banned',btrim(p_reason),auth.uid(),v_expires,now())
    ON CONFLICT (user_id) DO UPDATE SET
      status = CASE WHEN public.pv22_account_controls.status='deactivated' THEN 'deactivated' ELSE 'banned' END,
      reason = CASE WHEN public.pv22_account_controls.status='deactivated' THEN public.pv22_account_controls.reason ELSE EXCLUDED.reason END,
      changed_by = CASE WHEN public.pv22_account_controls.status='deactivated' THEN public.pv22_account_controls.changed_by ELSE EXCLUDED.changed_by END,
      expires_at = CASE WHEN public.pv22_account_controls.status='deactivated' THEN public.pv22_account_controls.expires_at ELSE EXCLUDED.expires_at END,
      updated_at = now();
  ELSIF p_action='unban' THEN
    UPDATE public.pv22_account_controls
    SET status='active',reason=btrim(p_reason),changed_by=auth.uid(),expires_at=NULL,updated_at=now()
    WHERE user_id=p_user_id AND status='banned';
  END IF;

  INSERT INTO public.pv21_notifications(user_id,title,body) VALUES(p_user_id,v_title,left(v_body,1000));
  INSERT INTO public.pv22_admin_audit_log(admin_id,action,target_user_id,target_type,target_id,reason,details)
  VALUES(auth.uid(),'user_'||p_action,p_user_id,'user_sanction',v_id::text,btrim(p_reason),
         jsonb_build_object('expires_at',v_expires,'duration_hours',p_duration_hours,'performed_by_role','admin'));
  RETURN v_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv22_guard_dm_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_status text;
  v_expires_at timestamptz;
BEGIN
  SELECT c.status,c.expires_at
  INTO v_status,v_expires_at
  FROM public.pv22_account_controls c
  WHERE c.user_id=NEW.sender_id;

  IF v_status='deactivated'
     OR (v_status='banned' AND (v_expires_at IS NULL OR v_expires_at>now())) THEN
    RAISE EXCEPTION 'account_restricted' USING ERRCODE='42501';
  END IF;

  IF NEW.receiver_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.pv22_user_blocks b
    WHERE (b.blocker_id=NEW.sender_id AND b.blocked_id=NEW.receiver_id)
       OR (b.blocker_id=NEW.receiver_id AND b.blocked_id=NEW.sender_id)
  ) THEN
    RAISE EXCEPTION 'messaging_blocked';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv22_guard_community_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_status text;
  v_control_expires_at timestamptz;
  v_latest_action text;
  v_expires_at timestamptz;
  v_display_name text;
  v_recent_count integer;
  v_body text := btrim(coalesce(NEW.body, ''));
BEGIN
  IF v_uid IS NULL OR NEW.user_id IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'Authentication required or invalid message owner'
      USING ERRCODE = '42501';
  END IF;

  IF char_length(v_body) < 1 OR char_length(v_body) > 8000 THEN
    RAISE EXCEPTION 'Community message must contain 1 to 8000 characters'
      USING ERRCODE = '22023';
  END IF;

  SELECT c.status,c.expires_at
  INTO v_status,v_control_expires_at
  FROM public.pv22_account_controls c
  WHERE c.user_id = v_uid;

  IF v_status='deactivated'
     OR (v_status='banned' AND (v_control_expires_at IS NULL OR v_control_expires_at>now())) THEN
    RAISE EXCEPTION 'account_restricted' USING ERRCODE = '42501';
  END IF;

  SELECT s.action, s.expires_at
    INTO v_latest_action, v_expires_at
  FROM public.pv22_user_sanctions s
  WHERE s.user_id = v_uid
    AND s.action IN ('ban', 'unban', 'deactivate', 'reactivate')
  ORDER BY s.created_at DESC, s.id DESC
  LIMIT 1;

  IF FOUND
     AND v_latest_action IN ('ban', 'deactivate')
     AND (v_expires_at IS NULL OR v_expires_at > now()) THEN
    RAISE EXCEPTION 'account_restricted' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pv22_community:' || v_uid::text, 0)
  );

  SELECT count(*)::integer
    INTO v_recent_count
  FROM public.pv22_community_messages m
  WHERE m.user_id = v_uid
    AND m.created_at > now() - interval '1 minute';

  IF v_recent_count >= 10 THEN
    RAISE EXCEPTION 'Community post rate limit exceeded'
      USING ERRCODE = '54000';
  END IF;

  SELECT coalesce(
    nullif(btrim(vp.display_name), ''),
    nullif(btrim(p.display_name), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''),
    nullif(btrim(u.raw_user_meta_data ->> 'username'), ''),
    'کاربر'
  )
  INTO v_display_name
  FROM auth.users u
  LEFT JOIN public.pv21_profiles vp ON vp.user_id = u.id
  LEFT JOIN public.profiles p ON p.id = u.id
  WHERE u.id = v_uid;

  NEW.body := v_body;
  NEW.created_at := now();
  NEW.display_name := left(coalesce(v_display_name, 'کاربر'), 64);

  RETURN NEW;
END;
$function$;
