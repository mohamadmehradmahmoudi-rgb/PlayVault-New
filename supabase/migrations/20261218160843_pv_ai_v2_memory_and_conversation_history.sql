
create table if not exists private.pv_ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'گفت‌وگوی جدید',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pv_ai_conversations_user_updated_idx
  on private.pv_ai_conversations(user_id, updated_at desc);

create table if not exists private.pv_ai_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references private.pv_ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) between 1 and 12000),
  created_at timestamptz not null default now()
);
create index if not exists pv_ai_messages_conversation_created_idx
  on private.pv_ai_messages(conversation_id, created_at desc);

create table if not exists private.pv_ai_user_memory (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  memory_text text not null default '',
  updated_at timestamptz not null default now(),
  check (char_length(memory_text) <= 4000)
);

alter table private.pv_ai_conversations enable row level security;
alter table private.pv_ai_messages enable row level security;
alter table private.pv_ai_user_memory enable row level security;
revoke all on private.pv_ai_conversations, private.pv_ai_messages, private.pv_ai_user_memory from public, anon, authenticated;

create or replace function public.pv_ai_get_context()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, auth, private
as $$
declare
  v_uid uuid := auth.uid();
  v_conversation_id uuid;
  v_memory text := '';
  v_enabled boolean := false;
  v_messages jsonb := '[]'::jsonb;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;

  select m.memory_text, m.enabled
    into v_memory, v_enabled
  from private.pv_ai_user_memory m
  where m.user_id = v_uid;

  select c.id into v_conversation_id
  from private.pv_ai_conversations c
  where c.user_id = v_uid
    and c.updated_at > now() - interval '45 minutes'
  order by c.updated_at desc
  limit 1;

  if v_conversation_id is not null then
    select coalesce(jsonb_agg(x.item order by x.created_at), '[]'::jsonb)
      into v_messages
    from (
      select jsonb_build_object('role', m.role, 'content', m.content) as item,
             m.created_at
      from private.pv_ai_messages m
      where m.conversation_id = v_conversation_id
        and m.user_id = v_uid
      order by m.created_at desc
      limit 12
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

create or replace function public.pv_ai_save_turn(
  p_conversation_id uuid,
  p_user_message text,
  p_assistant_message text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, auth, private
as $$
declare
  v_uid uuid := auth.uid();
  v_conversation_id uuid := p_conversation_id;
  v_title text;
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_user_message is null or char_length(btrim(p_user_message)) not between 1 and 12000
     or p_assistant_message is null or char_length(btrim(p_assistant_message)) not between 1 and 12000 then
    raise exception 'Invalid message';
  end if;

  if v_conversation_id is not null and not exists (
    select 1 from private.pv_ai_conversations c
    where c.id = v_conversation_id and c.user_id = v_uid
  ) then
    raise exception 'Conversation not found';
  end if;

  if v_conversation_id is null then
    select c.id into v_conversation_id
    from private.pv_ai_conversations c
    where c.user_id = v_uid
      and c.updated_at > now() - interval '45 minutes'
    order by c.updated_at desc
    limit 1;
  end if;

  if v_conversation_id is null then
    v_title := left(regexp_replace(btrim(p_user_message), '\s+', ' ', 'g'), 80);
    insert into private.pv_ai_conversations(user_id, title)
    values (v_uid, coalesce(nullif(v_title,''), 'گفت‌وگوی جدید'))
    returning id into v_conversation_id;
  end if;

  insert into private.pv_ai_messages(conversation_id, user_id, role, content)
  values
    (v_conversation_id, v_uid, 'user', btrim(p_user_message)),
    (v_conversation_id, v_uid, 'assistant', btrim(p_assistant_message));

  update private.pv_ai_conversations
  set updated_at = now()
  where id = v_conversation_id and user_id = v_uid;

  delete from private.pv_ai_messages m
  where m.conversation_id = v_conversation_id
    and m.user_id = v_uid
    and m.id not in (
      select keep.id from private.pv_ai_messages keep
      where keep.conversation_id = v_conversation_id and keep.user_id = v_uid
      order by keep.created_at desc, keep.id desc
      limit 100
    );

  return v_conversation_id;
end;
$$;

create or replace function public.pv_ai_update_memory(p_memory_text text, p_enabled boolean default true)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, auth, private
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Authentication required'; end if;
  if p_memory_text is null or char_length(p_memory_text) > 4000 then
    raise exception 'Memory text must be 4000 characters or fewer';
  end if;
  insert into private.pv_ai_user_memory(user_id, enabled, memory_text, updated_at)
  values (v_uid, coalesce(p_enabled, true), case when coalesce(p_enabled, true) then p_memory_text else '' end, now())
  on conflict (user_id) do update
    set enabled = excluded.enabled,
        memory_text = excluded.memory_text,
        updated_at = now();
  return true;
end;
$$;

revoke all on function public.pv_ai_get_context() from public, anon;
revoke all on function public.pv_ai_save_turn(uuid,text,text) from public, anon;
revoke all on function public.pv_ai_update_memory(text,boolean) from public, anon;
grant execute on function public.pv_ai_get_context() to authenticated;
grant execute on function public.pv_ai_save_turn(uuid,text,text) to authenticated;
grant execute on function public.pv_ai_update_memory(text,boolean) to authenticated;
