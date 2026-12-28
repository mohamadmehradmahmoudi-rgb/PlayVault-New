-- Create one in-app notification for each newly received private message.
-- This deliberately does not call Telegram or any external messaging service.
create or replace function private.pv22_notify_dm_receiver()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_sender_name text;
  v_preview text;
  v_key text;
begin
  if new.receiver_id is null or new.sender_id is null then
    return new;
  end if;

  v_key := 'dm:' || new.sender_id::text || ':' || new.id::text;
  if exists (
    select 1
    from public.pv21_notifications n
    where n.user_id = new.receiver_id
      and n.idempotency_key = v_key
  ) then
    return new;
  end if;

  select coalesce(nullif(p.display_name, ''), 'بازیکن')
    into v_sender_name
  from public.pv21_profiles p
  where p.user_id = new.sender_id
  limit 1;

  v_preview := left(coalesce(nullif(new.body, ''), nullif(new.content, ''), 'پیام جدید'), 140);

  insert into public.pv21_notifications(user_id, title, body, idempotency_key)
  values (
    new.receiver_id,
    'پیام خصوصی جدید',
    coalesce(v_sender_name, 'بازیکن') || ': ' || v_preview,
    v_key
  )
  on conflict (idempotency_key) do nothing;

  return new;
end;
$$;

revoke all on function private.pv22_notify_dm_receiver() from public, anon, authenticated;

drop trigger if exists pv22_dm_notify_receiver on public.pv22_dm_messages;
create trigger pv22_dm_notify_receiver
after insert on public.pv22_dm_messages
for each row execute function private.pv22_notify_dm_receiver();
