
CREATE OR REPLACE FUNCTION private.pv_emergency_is_admin(p_user uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.pv22_admins a
    WHERE a.user_id = p_user
  );
$function$;

CREATE OR REPLACE FUNCTION public.pv22_owner_list_users(
  p_search text DEFAULT NULL,
  p_limit integer DEFAULT 100,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  user_id uuid,
  email text,
  username text,
  display_name text,
  role text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  is_banned boolean,
  ban_expires_at timestamptz,
  warning_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_search text := lower(btrim(coalesce(p_search, '')));
BEGIN
  IF auth.uid() IS NULL OR coalesce(auth.jwt()->>'aal', 'aal1') <> 'aal2' THEN
    RAISE EXCEPTION 'mfa_required' USING ERRCODE = '42501';
  END IF;

  IF NOT public.pv22_is_owner() THEN
    RAISE EXCEPTION 'فقط مالک اجازه مشاهده فهرست کاربران را دارد.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    au.id,
    au.email::text,
    coalesce(nullif(btrim(au.raw_user_meta_data->>'username'), ''), '')::text,
    coalesce(
      nullif(btrim(vp.display_name), ''),
      nullif(btrim(pr.display_name), ''),
      nullif(btrim(au.raw_user_meta_data->>'display_name'), ''),
      nullif(btrim(au.raw_user_meta_data->>'username'), ''),
      'کاربر'
    )::text,
    CASE
      WHEN EXISTS (SELECT 1 FROM public.pv22_owners o WHERE o.user_id = au.id) THEN 'owner'
      WHEN EXISTS (SELECT 1 FROM public.pv22_admins a WHERE a.user_id = au.id) THEN 'admin'
      ELSE 'user'
    END::text,
    au.created_at,
    au.last_sign_in_at,
    coalesce(
      latest_ban.action = 'ban'
      AND (latest_ban.expires_at IS NULL OR latest_ban.expires_at > now()),
      false
    ),
    CASE
      WHEN latest_ban.action = 'ban'
       AND (latest_ban.expires_at IS NULL OR latest_ban.expires_at > now())
      THEN latest_ban.expires_at
      ELSE NULL
    END,
    (
      SELECT count(*)::bigint
      FROM public.pv22_user_sanctions s
      WHERE s.user_id = au.id AND s.action = 'warning'
    )
  FROM auth.users au
  LEFT JOIN public.pv21_profiles vp ON vp.user_id = au.id
  LEFT JOIN public.profiles pr ON pr.id = au.id
  LEFT JOIN LATERAL (
    SELECT s.action, s.expires_at
    FROM public.pv22_user_sanctions s
    WHERE s.user_id = au.id AND s.action IN ('ban', 'unban')
    ORDER BY s.created_at DESC
    LIMIT 1
  ) latest_ban ON true
  WHERE
    v_search = ''
    OR lower(coalesce(au.email, '')) LIKE '%' || v_search || '%'
    OR lower(coalesce(au.raw_user_meta_data->>'username', '')) LIKE '%' || v_search || '%'
    OR lower(coalesce(vp.display_name, pr.display_name, au.raw_user_meta_data->>'display_name', '')) LIKE '%' || v_search || '%'
  ORDER BY au.created_at DESC, au.id
  LIMIT greatest(1, least(coalesce(p_limit, 100), 100))
  OFFSET greatest(0, least(coalesce(p_offset, 0), 10000));
END;
$function$;

REVOKE ALL ON FUNCTION public.pv22_owner_list_users(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pv22_owner_list_users(text, integer, integer) TO authenticated;
