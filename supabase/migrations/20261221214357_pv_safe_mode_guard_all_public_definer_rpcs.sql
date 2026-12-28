
create or replace function private.pv_emergency_access_allowed()
returns boolean language plpgsql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_until timestamptz;
begin
  if auth.role() = 'service_role' then return true; end if;
  select safe_mode_until into v_until from private.pv_emergency_state where singleton=true;
  if v_until is null or v_until<=now() then return true; end if;
  return private.pv_emergency_is_owner(auth.uid());
end;
$$;

create or replace function public.pv22_dm_unread_counts()
returns table(other_user_id uuid,unread_count bigint)
language sql stable security definer
set search_path to 'pg_catalog','public'
as $$
  select m.sender_id,count(*)::bigint
  from public.pv22_dm_messages m
  where auth.uid() is not null
    and private.pv_emergency_access_allowed()
    and m.receiver_id=auth.uid()
    and m.read_at is null
  group by m.sender_id;
$$;

create or replace function public.pv22_public_user_badges(p_user_ids uuid[])
returns table(user_id uuid,role text,plan text)
language sql stable security definer
set search_path to 'pg_catalog'
as $$
  select ids.user_id,
    case
      when exists(select 1 from public.pv22_owners o where o.user_id=ids.user_id) then 'owner'
      when exists(select 1 from public.pv22_admins a where a.user_id=ids.user_id) then 'admin'
      else 'user'
    end as role,
    case when exists(
      select 1 from public.pv21_subscriptions s
      where s.user_id=ids.user_id and s.plan='plus' and s.status='active'
        and (s.starts_at is null or s.starts_at<=now())
        and (s.ends_at is null or s.ends_at>now())
    ) then 'pro' else 'free' end as plan
  from (select distinct unnest(coalesce(p_user_ids,array[]::uuid[])) as user_id) ids
  where auth.uid() is not null and private.pv_emergency_access_allowed();
$$;

create or replace function public.pv24_my_plan()
returns table(plan_key text,starts_at timestamptz,ends_at timestamptz,active boolean)
language sql stable security definer
set search_path to 'pg_catalog'
as $$
  SELECT 'y1'::text,now(),'infinity'::timestamptz,true
  WHERE auth.uid() IS NOT NULL AND private.pv_emergency_access_allowed() AND public.pv22_is_admin()
  UNION ALL
  SELECT COALESCE(s.plan,'free'),s.starts_at,s.ends_at,
         COALESCE(s.status='active' AND s.ends_at>now(),false)
  FROM (SELECT 1) seed
  LEFT JOIN public.pv21_subscriptions s ON s.user_id=auth.uid()
  WHERE auth.uid() IS NOT NULL AND private.pv_emergency_access_allowed() AND NOT public.pv22_is_admin();
$$;

create or replace function public.pv2645_search_players(search_term text)
returns table(user_id uuid,display_name text,avatar text)
language sql stable security definer
set search_path to 'pg_catalog'
as $$
  WITH term AS (
    SELECT LEFT(BTRIM(COALESCE(search_term,'')),64) AS q,
      REPLACE(REPLACE(REPLACE(LEFT(BTRIM(COALESCE(search_term,'')),64),'!','!!'),'%','!%'),'_','!_') AS escaped_q
  ), accounts AS (
    SELECT au.id AS account_id,
      COALESCE(NULLIF(BTRIM(vp.display_name),''),NULLIF(BTRIM(p.display_name),''),
        NULLIF(BTRIM(au.raw_user_meta_data->>'display_name'),''),
        NULLIF(BTRIM(au.raw_user_meta_data->>'username'),''),'Player') AS public_name,
      COALESCE(NULLIF(vp.avatar,''),'🎮') AS public_avatar,
      NULLIF(BTRIM(au.raw_user_meta_data->>'username'),'') AS public_username
    FROM auth.users au
    LEFT JOIN public.pv21_profiles vp ON vp.user_id=au.id
    LEFT JOIN public.profiles p ON p.id=au.id
  )
  SELECT a.account_id,a.public_name,a.public_avatar
  FROM accounts a CROSS JOIN term t
  WHERE auth.uid() IS NOT NULL
    AND private.pv_emergency_access_allowed()
    AND t.q<>''
    AND a.account_id<>auth.uid()
    AND (a.public_name ILIKE ('%'||t.escaped_q||'%') ESCAPE '!'
      OR COALESCE(a.public_username,'') ILIKE ('%'||t.escaped_q||'%') ESCAPE '!')
  ORDER BY CASE WHEN LOWER(a.public_name)=LOWER(t.q) THEN 0
                WHEN a.public_name ILIKE (t.escaped_q||'%') ESCAPE '!' THEN 1 ELSE 2 END,
           LOWER(a.public_name)
  LIMIT 5;
$$;

create or replace function public.pv_ai_list_conversations(p_limit integer default 30)
returns table(id uuid,title text,updated_at timestamptz,message_count bigint,last_message text)
language sql stable security definer
set search_path to 'pg_catalog','auth','private'
as $$
  select c.id,c.title,c.updated_at,count(m.id) as message_count,
         (array_agg(m.content order by m.created_at desc,m.id desc))[1] as last_message
  from private.pv_ai_conversations c
  left join private.pv_ai_messages m on m.conversation_id=c.id and m.user_id=auth.uid()
  where auth.uid() is not null and private.pv_emergency_access_allowed() and c.user_id=auth.uid()
  group by c.id order by c.updated_at desc limit greatest(1,least(coalesce(p_limit,30),50));
$$;

create or replace function public.pv_ai_list_knowledge_for_embedding(p_limit integer default 50)
returns table(id bigint,title text,content text)
language sql stable security definer
set search_path to 'pg_catalog','auth','public'
as $$
  select k.id,k.title,k.content from public.pv_ai_knowledge k
  where auth.uid() is not null and private.pv_emergency_access_allowed()
    and public.pv_sensitive_stepup_valid() and public.pv22_is_admin()
    and k.embedding is null
  order by k.updated_at desc limit greatest(1,least(coalesce(p_limit,50),100));
$$;

create or replace function public.pv_ai_search_knowledge(p_query text,p_limit integer default 5)
returns table(title text,content text,rank real)
language sql stable security definer
set search_path to 'pg_catalog','auth'
as $$
  WITH tokens AS (
    SELECT string_agg(quote_literal(token),' | ') AS query_text
    FROM (
      SELECT DISTINCT regexp_replace(lower(btrim(t)),'[[:punct:]]','','g') AS token
      FROM regexp_split_to_table(left(coalesce(p_query,''),300),'\\s+') AS t
    ) x
    WHERE length(token)>=3
      AND token NOT IN ('و','به','از','در','برای','با','که','را','این','آن','یک','چیست','چطور','چگونه','the','and','for','with','what','how')
  ), q AS (
    SELECT CASE WHEN query_text IS NULL OR query_text=''
      THEN plainto_tsquery('simple','playvault') ELSE to_tsquery('simple',query_text) END AS tsq
    FROM tokens
  )
  SELECT k.title,k.content,ts_rank_cd(k.search_vector,q.tsq) AS rank
  FROM public.pv_ai_knowledge k CROSS JOIN q
  WHERE auth.uid() IS NOT NULL AND private.pv_emergency_access_allowed()
    AND nullif(btrim(coalesce(p_query,'')),'') IS NOT NULL
    AND (k.search_vector@@q.tsq OR (length(btrim(coalesce(p_query,'')))>=4
      AND k.content ILIKE '%'||left(btrim(p_query),80)||'%'))
  ORDER BY rank DESC,k.updated_at DESC
  LIMIT greatest(1,least(coalesce(p_limit,5),6));
$$;

create or replace function public.pv_ai_search_knowledge_vector(p_embedding vector,p_limit integer default 5)
returns table(title text,content text,similarity real)
language sql stable security definer
set search_path to 'pg_catalog','auth','public','extensions'
as $$
  select k.title,k.content,(1-(k.embedding<=>p_embedding))::real as similarity
  from public.pv_ai_knowledge k
  where auth.uid() is not null and private.pv_emergency_access_allowed() and k.embedding is not null
  order by k.embedding<=>p_embedding
  limit greatest(1,least(coalesce(p_limit,5),6));
$$;

do $$
declare r record; v_def text; v_new text; v_count integer:=0;
begin
  for r in
    select p.oid,p.proname
    from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    join pg_language l on l.oid=p.prolang
    where n.nspname='public' and p.prosecdef and l.lanname='plpgsql'
      and (has_function_privilege('anon',p.oid,'EXECUTE') or has_function_privilege('authenticated',p.oid,'EXECUTE'))
      and p.proname not in ('pv22_is_owner','pv22_my_role','pv_sensitive_stepup_valid')
      and p.prosrc not ilike '%pv_emergency_access_allowed%'
      and p.prosrc not ilike '%pv_emergency_is_owner%'
  loop
    v_def:=pg_get_functiondef(r.oid);
    v_new:=regexp_replace(v_def,
      E'(\\r?\\n[[:space:]]*BEGIN[[:space:]]*\\r?\\n)',
      E'\nBEGIN\n  IF NOT private.pv_emergency_access_allowed() THEN RAISE EXCEPTION ''safe_mode_active'' USING ERRCODE = ''42501''; END IF;\n',
      'i');
    if v_new=v_def then
      raise exception 'Could not insert Safe Mode guard into %',r.proname;
    end if;
    execute v_new;
    v_count:=v_count+1;
  end loop;
  raise notice 'Safe Mode guards added to % SECURITY DEFINER PL/pgSQL functions',v_count;
end $$;
