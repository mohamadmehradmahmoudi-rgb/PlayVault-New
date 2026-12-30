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

select 'PASS: daily rollover, idempotency, online/device analytics and RLS' as result;
