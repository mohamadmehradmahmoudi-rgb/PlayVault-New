-- Harden read-only channel analytics RPCs against suspended users and Safe Mode.
-- The backing tables intentionally remain inaccessible directly; access is through scoped RPCs only.
create or replace function public.pv_channel_poll_results(p_poll_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path=''
as $$
declare
  v_channel uuid;
  v_options jsonb;
  v_votes jsonb;
begin
  if auth.uid() is null or not private.pv_channel_actor_allowed() then
    raise exception 'حساب مجاز نیست یا Safe Mode فعال است.' using errcode='42501';
  end if;

  select channel_id, options
    into v_channel, v_options
  from public.pv_channel_polls
  where id=p_poll_id;

  if not found or not private.pv_channel_can_read(v_channel) then
    raise exception 'نظرسنجی در دسترس نیست.' using errcode='42501';
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'option_index', i,
        'label', v_options->>i,
        'votes', coalesce(v.cnt,0)
      ) order by i
    ),
    '[]'::jsonb
  )
  into v_votes
  from generate_series(0,jsonb_array_length(v_options)-1) i
  left join (
    select option_index,count(*) cnt
    from public.pv_channel_poll_votes
    where poll_id=p_poll_id
    group by option_index
  ) v on v.option_index=i;

  return jsonb_build_object(
    'question',(select question from public.pv_channel_polls where id=p_poll_id),
    'options',v_votes,
    'total',(select count(*) from public.pv_channel_poll_votes where poll_id=p_poll_id),
    'my_vote',(select option_index from public.pv_channel_poll_votes where poll_id=p_poll_id and user_id=auth.uid())
  );
end;
$$;

create or replace function public.pv_channel_post_stats(p_channel_id uuid)
returns table(
  post_id uuid,
  view_count bigint,
  is_pinned boolean,
  edited_at timestamptz,
  poll_id uuid,
  poll_question text,
  poll_options jsonb
)
language plpgsql
stable
security definer
set search_path=''
as $$
begin
  if auth.uid() is null or not private.pv_channel_actor_allowed() then
    raise exception 'حساب مجاز نیست یا Safe Mode فعال است.' using errcode='42501';
  end if;

  if not private.pv_channel_can_read(p_channel_id) then
    raise exception 'کانال در دسترس نیست.' using errcode='42501';
  end if;

  return query
  select
    p.id,
    (select count(*) from public.pv_channel_post_views v where v.post_id=p.id),
    c.pinned_post_id=p.id,
    p.edited_at,
    pl.id,
    pl.question,
    pl.options
  from public.pv_channel_posts p
  join public.pv_channels c on c.id=p.channel_id
  left join public.pv_channel_polls pl on pl.post_id=p.id
  where p.channel_id=p_channel_id and c.is_active
  order by p.created_at desc
  limit 50;
end;
$$;

revoke all on function public.pv_channel_poll_results(uuid),public.pv_channel_post_stats(uuid)
  from public,anon;
grant execute on function public.pv_channel_poll_results(uuid),public.pv_channel_post_stats(uuid)
  to authenticated;

notify pgrst,'reload schema';

-- Reports are allowed only for posts the reporting user can actually read.
create or replace function public.pv_channel_report_post(p_post_id uuid,p_reason text)
returns uuid
language plpgsql
security definer
set search_path=''
as $$
declare
  v_channel uuid;
  v_id uuid;
begin
  if auth.uid() is null or not private.pv_channel_actor_allowed() then
    raise exception 'حساب مجاز نیست یا Safe Mode فعال است.' using errcode='42501';
  end if;
  if char_length(btrim(coalesce(p_reason,''))) not between 3 and 500 then
    raise exception 'دلیل گزارش باید ۳ تا ۵۰۰ نویسه باشد.';
  end if;
  select channel_id into v_channel
  from public.pv_channel_posts
  where id=p_post_id;
  if not found or not private.pv_channel_can_read(v_channel) then
    raise exception 'پست در دسترس نیست.' using errcode='42501';
  end if;
  if exists(
    select 1 from public.pv_channel_reports
    where post_id=p_post_id and reporter_id=auth.uid() and status in ('open','reviewing')
  ) then
    raise exception 'این پست را قبلاً گزارش کرده‌ای.';
  end if;
  insert into public.pv_channel_reports(channel_id,post_id,reporter_id,reason)
  values(v_channel,p_post_id,auth.uid(),btrim(p_reason))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.pv_channel_report_post(uuid,text) from public,anon;
grant execute on function public.pv_channel_report_post(uuid,text) to authenticated;
