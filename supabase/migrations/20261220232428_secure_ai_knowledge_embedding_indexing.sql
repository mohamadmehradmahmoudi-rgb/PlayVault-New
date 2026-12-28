create or replace function public.pv_ai_list_knowledge_for_embedding(p_limit integer default 50)
returns table(id bigint, title text, content text)
language sql
stable
security definer
set search_path to 'pg_catalog','auth','public'
as $function$
  select k.id,k.title,k.content
  from public.pv_ai_knowledge k
  where auth.uid() is not null
    and coalesce(auth.jwt()->>'aal','aal1') = 'aal2'
    and public.pv22_is_admin()
    and k.embedding is null
  order by k.updated_at desc
  limit greatest(1,least(coalesce(p_limit,50),100));
$function$;

create or replace function public.pv_ai_store_knowledge_embedding(p_id bigint, p_embedding extensions.vector)
returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog','auth','public','extensions'
as $function$
begin
  if coalesce(auth.jwt()->>'aal','aal1') <> 'aal2' then
    raise exception 'mfa_required' using errcode = '42501';
  end if;
  if auth.uid() is null or not public.pv22_is_admin() then
    raise exception 'admin_required' using errcode = '42501';
  end if;
  update public.pv_ai_knowledge
  set embedding = p_embedding, updated_at = now()
  where id = p_id;
  return found;
end;
$function$;
