-- PlayVault AI V3 semantic search and conversation-management migration.
-- This source file documents the migration already applied to the connected Supabase project.
-- pgvector and RPC setup:
create extension if not exists vector with schema extensions;

alter table public.pv_ai_knowledge
  add column if not exists embedding extensions.vector(1536);

create index if not exists pv_ai_knowledge_embedding_hnsw_idx
  on public.pv_ai_knowledge using hnsw (embedding extensions.vector_cosine_ops)
  where embedding is not null;

create or replace function public.pv_ai_search_knowledge_vector(
  p_embedding extensions.vector(1536), p_limit integer default 5
)
returns table(title text, content text, similarity real)
language sql stable security definer
set search_path = pg_catalog, auth, public, extensions
as $$
  select k.title, k.content, (1 - (k.embedding <=> p_embedding))::real
  from public.pv_ai_knowledge k
  where auth.uid() is not null and k.embedding is not null
  order by k.embedding <=> p_embedding
  limit greatest(1, least(coalesce(p_limit,5),6));
$$;

create or replace function public.pv_ai_store_knowledge_embedding(
  p_id bigint, p_embedding extensions.vector(1536)
)
returns boolean language plpgsql security definer
set search_path = pg_catalog, auth, public, extensions
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'
  ) then raise exception 'Administrator access required'; end if;
  update public.pv_ai_knowledge set embedding=p_embedding, updated_at=now() where id=p_id;
  return found;
end;
$$;

create or replace function public.pv_ai_list_conversations(p_limit integer default 30)
returns table(id uuid,title text,updated_at timestamptz,message_count bigint,last_message text)
language sql stable security definer
set search_path = pg_catalog, auth, private
as $$
  select c.id,c.title,c.updated_at,count(m.id),
    (array_agg(m.content order by m.created_at desc,m.id desc))[1]
  from private.pv_ai_conversations c
  left join private.pv_ai_messages m on m.conversation_id=c.id and m.user_id=auth.uid()
  where auth.uid() is not null and c.user_id=auth.uid()
  group by c.id order by c.updated_at desc
  limit greatest(1,least(coalesce(p_limit,30),50));
$$;

create or replace function public.pv_ai_rename_conversation(p_id uuid,p_title text)
returns boolean language plpgsql security definer
set search_path = pg_catalog,auth,private
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 80 then
    raise exception 'Title must be 1 to 80 characters';
  end if;
  update private.pv_ai_conversations set title=btrim(p_title),updated_at=now()
  where id=p_id and user_id=auth.uid();
  return found;
end;
$$;

create or replace function public.pv_ai_delete_conversation(p_id uuid)
returns boolean language plpgsql security definer
set search_path = pg_catalog,auth,private
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  delete from private.pv_ai_conversations where id=p_id and user_id=auth.uid();
  return found;
end;
$$;

create or replace function public.pv_ai_get_conversation(p_id uuid)
returns jsonb language plpgsql stable security definer
set search_path = pg_catalog,auth,private
as $$
declare v_uid uuid:=auth.uid(); v_title text; v_messages jsonb;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  select c.title into v_title from private.pv_ai_conversations c where c.id=p_id and c.user_id=v_uid;
  if v_title is null then raise exception 'Conversation not found'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('role',m.role,'content',m.content) order by m.created_at,m.id),'[]'::jsonb)
  into v_messages
  from (select role,content,created_at,id from private.pv_ai_messages
        where conversation_id=p_id and user_id=v_uid
        order by created_at desc,id desc limit 100) m;
  return jsonb_build_object('id',p_id,'title',v_title,'messages',v_messages);
end;
$$;

create or replace function public.pv_ai_list_knowledge_for_embedding(p_limit integer default 50)
returns table(id bigint,title text,content text)
language sql stable security definer
set search_path = pg_catalog,auth,public
as $$
  select k.id,k.title,k.content from public.pv_ai_knowledge k
  where auth.uid() is not null
    and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
    and k.embedding is null
  order by k.updated_at desc limit greatest(1,least(coalesce(p_limit,50),100));
$$;

revoke all on function public.pv_ai_search_knowledge_vector(extensions.vector,integer) from public,anon;
revoke all on function public.pv_ai_store_knowledge_embedding(bigint,extensions.vector) from public,anon;
revoke all on function public.pv_ai_list_conversations(integer) from public,anon;
revoke all on function public.pv_ai_rename_conversation(uuid,text) from public,anon;
revoke all on function public.pv_ai_delete_conversation(uuid) from public,anon;
revoke all on function public.pv_ai_get_conversation(uuid) from public,anon;
revoke all on function public.pv_ai_list_knowledge_for_embedding(integer) from public,anon;
grant execute on function public.pv_ai_search_knowledge_vector(extensions.vector,integer) to authenticated;
grant execute on function public.pv_ai_store_knowledge_embedding(bigint,extensions.vector) to authenticated;
grant execute on function public.pv_ai_list_conversations(integer) to authenticated;
grant execute on function public.pv_ai_rename_conversation(uuid,text) to authenticated;
grant execute on function public.pv_ai_delete_conversation(uuid) to authenticated;
grant execute on function public.pv_ai_get_conversation(uuid) to authenticated;
grant execute on function public.pv_ai_list_knowledge_for_embedding(integer) to authenticated;
