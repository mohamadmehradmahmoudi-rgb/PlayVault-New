
create or replace function public.pv_ai_get_conversation(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = pg_catalog, auth, private
as $$
declare
  v_uid uuid := auth.uid();
  v_title text;
  v_messages jsonb;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select c.title into v_title from private.pv_ai_conversations c
  where c.id=p_id and c.user_id=v_uid;
  if v_title is null then raise exception 'Conversation not found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('role',m.role,'content',m.content) order by m.created_at,m.id),'[]'::jsonb)
  into v_messages
  from (
    select role,content,created_at,id
    from private.pv_ai_messages
    where conversation_id=p_id and user_id=v_uid
    order by created_at desc,id desc limit 100
  ) m;
  return jsonb_build_object('id',p_id,'title',v_title,'messages',v_messages);
end;
$$;

create or replace function public.pv_ai_list_knowledge_for_embedding(p_limit integer default 50)
returns table(id bigint,title text,content text)
language sql
stable
security definer
set search_path = pg_catalog, auth, public
as $$
  select k.id,k.title,k.content
  from public.pv_ai_knowledge k
  where auth.uid() is not null
    and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
    and k.embedding is null
  order by k.updated_at desc
  limit greatest(1,least(coalesce(p_limit,50),100));
$$;

revoke all on function public.pv_ai_get_conversation(uuid) from public,anon;
revoke all on function public.pv_ai_list_knowledge_for_embedding(integer) from public,anon;
grant execute on function public.pv_ai_get_conversation(uuid) to authenticated;
grant execute on function public.pv_ai_list_knowledge_for_embedding(integer) to authenticated;
