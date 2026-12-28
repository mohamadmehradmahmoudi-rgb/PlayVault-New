
CREATE INDEX IF NOT EXISTS pv22_community_user_created_at_idx
  ON public.pv22_community_messages (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.pv22_guard_community_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'auth', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_status text;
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

  SELECT c.status
    INTO v_status
  FROM public.pv22_account_controls c
  WHERE c.user_id = v_uid;

  IF coalesce(v_status, 'active') <> 'active' THEN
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
