
CREATE OR REPLACE FUNCTION public.pv_ai_search_knowledge(p_query text, p_limit integer DEFAULT 5)
RETURNS TABLE(title text, content text, rank real)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'auth', 'pg_temp'
AS $function$
  WITH tokens AS (
    SELECT string_agg(quote_literal(token), ' | ') AS query_text
    FROM (
      SELECT DISTINCT regexp_replace(lower(btrim(t)), '[[:punct:]]', '', 'g') AS token
      FROM regexp_split_to_table(left(coalesce(p_query,''),300), '\s+') AS t
    ) x
    WHERE length(token) >= 3
      AND token NOT IN ('و','به','از','در','برای','با','که','را','این','آن','یک','چیست','چطور','چگونه','the','and','for','with','what','how')
  ),
  q AS (
    SELECT CASE WHEN query_text IS NULL OR query_text=''
                THEN plainto_tsquery('simple','playvault')
                ELSE to_tsquery('simple',query_text) END AS tsq
    FROM tokens
  )
  SELECT k.title, k.content, ts_rank_cd(k.search_vector, q.tsq) AS rank
  FROM public.pv_ai_knowledge k CROSS JOIN q
  WHERE auth.uid() IS NOT NULL
    AND nullif(btrim(coalesce(p_query,'')),'') IS NOT NULL
    AND (k.search_vector @@ q.tsq
      OR (length(btrim(coalesce(p_query,''))) >= 4
          AND k.content ILIKE '%' || left(btrim(p_query), 80) || '%'))
  ORDER BY rank DESC, k.updated_at DESC
  LIMIT greatest(1, least(coalesce(p_limit,5), 6));
$function$;
