create or replace function public.pv33_enforce_write_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user uuid;
  v_action text;
  v_window interval;
  v_max integer;
  v_count integer;
begin
  if tg_table_name = 'pv22_community_messages' then
    v_user := new.user_id; v_action := 'community_message'; v_window := interval '10 minutes'; v_max := 5;
  elsif tg_table_name = 'pv22_dm_messages' then
    v_user := new.sender_id; v_action := 'direct_message'; v_window := interval '1 minute'; v_max := 12;
  elsif tg_table_name = 'pv22_reports' then
    v_user := new.reporter_id; v_action := 'report'; v_window := interval '1 hour'; v_max := 5;
  else
    raise exception 'Unsupported rate-limit target';
  end if;
  if v_user is null or (auth.uid() is not null and auth.uid() <> v_user) then
    raise exception 'Invalid sender identity';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_user::text || ':' || v_action, 0));
  delete from public.pv33_abuse_events
   where user_id = v_user and action = v_action and created_at < now() - interval '2 days';
  select count(*) into v_count from public.pv33_abuse_events
   where user_id = v_user and action = v_action and created_at >= now() - v_window;
  if v_count >= v_max then
    raise exception 'Rate limit exceeded. Please wait before trying again.';
  end if;
  insert into public.pv33_abuse_events(user_id, action) values (v_user, v_action);
  return new;
end;
$$;
