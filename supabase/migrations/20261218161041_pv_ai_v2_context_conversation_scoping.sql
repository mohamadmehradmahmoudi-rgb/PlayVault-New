
drop function if exists public.pv_ai_get_context();
create function public.pv_ai_get_context(p_conversation_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, auth, private
as $$
declare
  v_uid uuid := auth.uid();
  v_conversation_id uuid := p_conversation_id;
  v_memory text := '';
  v_enabled boolean := false;
  v_messages jsonb := '[]'::jsonb;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;

  select m.memory_text, m.enabled into v_memory, v_enabled
  from private.pv_ai_user_memory m where m.user_id = v_uid;

  if v_conversation_id is not null then
    if not exists (
      select 1 from private.pv_ai_conversations c
      where c.id = v_conversation_id and c.user_id = v_uid
    ) then raise exception 'Conversation not found'; end if;
  else
    select c.id into v_conversation_id
    from private.pv_ai_conversations c
    where c.user_id = v_uid and c.updated_at > now() - interval '45 minutes'
    order by c.updated_at desc limit 1;
  end if;

  if v_conversation_id is not null then
    select coalesce(jsonb_agg(x.item order by x.created_at), '[]'::jsonb) into v_messages
    from (
      select jsonb_build_object('role', m.role, 'content', m.content) as item, m.created_at
      from private.pv_ai_messages m
      where m.conversation_id = v_conversation_id and m.user_id = v_uid
      order by m.created_at desc limit 12
    ) x;
  end if;

  return jsonb_build_object(
    'conversation_id', v_conversation_id,
    'memory_enabled', coalesce(v_enabled, false),
    'memory_text', case when coalesce(v_enabled, false) then coalesce(v_memory, '') else '' end,
    'recent_messages', v_messages
  );
end;
$$;
revoke all on function public.pv_ai_get_context(uuid) from public, anon;
grant execute on function public.pv_ai_get_context(uuid) to authenticated;
