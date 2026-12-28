create or replace function public.pv_ai_search_knowledge(p_query text,p_limit integer default 5)
returns table(title text,content text,rank real)
language sql stable security definer
set search_path to 'pg_catalog','auth'
as $function$
  WITH tokens AS (
    SELECT string_agg(quote_literal(token),' | ') AS query_text
    FROM (
      SELECT DISTINCT regexp_replace(lower(btrim(t)),'[[:punct:]]','','g') AS token
      FROM regexp_split_to_table(left(coalesce(p_query,''),300),'[[:space:]]+') AS t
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
$function$;

create or replace function public.pv_dm_attachment_is_clean(p_object_name text)
returns boolean
language sql stable security definer
set search_path to 'pg_catalog','private'
as $function$
  select auth.uid() is not null
     and private.pv_emergency_access_allowed()
     and (
       split_part(coalesce(p_object_name,''),'/',1)=auth.uid()::text
       or split_part(coalesce(p_object_name,''),'/',2)=auth.uid()::text
     )
     and exists (
       select 1 from private.pv_storage_scan_queue q
       where q.bucket_id='pv-dm-attachments'
         and q.object_name=p_object_name
         and q.status='clean'
     );
$function$;
