\set ON_ERROR_STOP on

insert into auth.users (id, raw_user_meta_data)
values ('11111111-1111-4111-8111-111111111111', '{"display_name":"Regression Owner"}');

select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);

select public.pv246_record_login('22222222-2222-4222-8222-222222222222', 'Android');
select public.pv246_touch_presence('22222222-2222-4222-8222-222222222222', 'Android');

-- Simulate a session that was active yesterday but remains open after Tehran midnight.
delete from private.pv246_daily_login_sessions
where user_id = '11111111-1111-4111-8111-111111111111'
  and session_id = '22222222-2222-4222-8222-222222222222'
  and login_day = (now() at time zone 'Asia/Tehran')::date;

insert into private.pv246_daily_login_sessions
  (user_id, session_id, login_day, device, first_seen_at, last_seen_at)
values (
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222',
  (now() at time zone 'Asia/Tehran')::date - 1,
  'Android',
  now() - interval '1 day',
  now() - interval '1 day'
);

select public.pv246_touch_presence('22222222-2222-4222-8222-222222222222', 'Android');
select public.pv246_touch_presence('22222222-2222-4222-8222-222222222222', 'Android');

do $$
declare
  v_today date := (now() at time zone 'Asia/Tehran')::date;
  v_today_rows integer;
  v_yesterday_rows integer;
  v_analytics jsonb;
begin
  select count(*) into v_today_rows
  from private.pv246_daily_login_sessions
  where user_id = '11111111-1111-4111-8111-111111111111'
    and session_id = '22222222-2222-4222-8222-222222222222'
    and login_day = v_today;

  select count(*) into v_yesterday_rows
  from private.pv246_daily_login_sessions
  where user_id = '11111111-1111-4111-8111-111111111111'
    and session_id = '22222222-2222-4222-8222-222222222222'
    and login_day = v_today - 1;

  if v_today_rows <> 1 then
    raise exception 'Expected exactly one daily session row for today, got %', v_today_rows;
  end if;
  if v_yesterday_rows <> 1 then
    raise exception 'Expected yesterday row to remain separate, got %', v_yesterday_rows;
  end if;

  v_analytics := public.pv246_admin_login_analytics();
  if (v_analytics->>'total_logins')::integer <> 1 then
    raise exception 'Daily analytics count did not reset correctly: %', v_analytics;
  end if;
  if (v_analytics->>'online_count')::integer <> 1 then
    raise exception 'Expected one online user: %', v_analytics;
  end if;
  if not coalesce(v_analytics->'devices' @> '[{"device":"Android","count":1}]'::jsonb, false) then
    raise exception 'Daily device analytics mismatch: %', v_analytics;
  end if;
  if not coalesce((select relrowsecurity from pg_class where oid='private.pv246_daily_login_sessions'::regclass), false) then
    raise exception 'RLS is not enabled on the private daily table';
  end if;
  if has_table_privilege('authenticated', 'private.pv246_daily_login_sessions', 'SELECT') then
    raise exception 'Authenticated role must not read the private daily table directly';
  end if;
end
$$;


do $
declare
  v_index_count integer;
  v_wrapper_definer boolean;
begin
  select count(*) into v_index_count
  from pg_class
  where relkind = 'i'
    and relname in (
      'pv22_dm_auto_delete_set_by_idx',
      'pv22_dm_call_signals_sender_id_idx',
      'pv22_dm_calls_caller_id_idx',
      'pv22_dm_hidden_messages_user_id_idx',
      'pv22_dm_message_reactions_user_id_idx',
      'pv22_dm_messages_deleted_by_idx',
      'pv22_dm_pins_message_id_idx',
      'pv22_dm_pins_pinned_by_idx',
      'pv22_dm_user_preferences_peer_id_idx'
    );
  if v_index_count <> 9 then
    raise exception 'Expected 9 FK indexes, found %', v_index_count;
  end if;

  select p.prosecdef into v_wrapper_definer
  from pg_proc p
  join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname='pv2647_send_dm_with_attachments';
  if v_wrapper_definer is distinct from false then
    raise exception 'Compatibility DM wrapper must be SECURITY INVOKER';
  end if;
end
$;

select 'PASS: daily rollover, idempotency, online/device analytics, RLS, FK indexes and invoker wrapper' as result;
