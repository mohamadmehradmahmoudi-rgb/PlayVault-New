
alter table public.pv31_telegram_subscribers
  add column if not exists pending_kind text;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid='public.pv31_telegram_subscribers'::regclass
      and conname='pv31_telegram_subscribers_pending_kind_check'
  ) then
    alter table public.pv31_telegram_subscribers
      add constraint pv31_telegram_subscribers_pending_kind_check
      check (pending_kind is null or pending_kind in ('bug','suggestion','general'));
  end if;
end $$;

create or replace function public.pv_ai_search_public_site(p_query text, p_limit integer default 8)
returns table(source_type text, title text, content text)
language sql
stable
security definer
set search_path = pg_catalog, public, auth, private
as $$
  with q as (
    select nullif(left(btrim(coalesce(p_query,'')), 160), '') as term
  ),
  results as (
    select 'game'::text as source_type, g.title,
      concat_ws(E'\n',
        'دسته‌بندی: ' || coalesce(g.category,'نامشخص'),
        'پلتفرم: ' || coalesce(array_to_string(g.platforms, ', '), g.platform, 'نامشخص'),
        'توضیحات: ' || coalesce(g.description,''),
        'وضعیت قیمت: ' || coalesce(g.price_status,'نامشخص'),
        'توضیح قیمت: ' || coalesce(g.price_note,''),
        'لینک رسمی: ' || coalesce(g.official_url,''),
        'لینک فروشگاه: ' || coalesce(g.store_url,'')
      ) as content,
      case when q.term is null then 1 else
        (case when g.title ilike '%'||q.term||'%' then 5 else 0 end) +
        (case when coalesce(g.description,'') ilike '%'||q.term||'%' then 2 else 0 end) +
        (case when coalesce(g.category,'') ilike '%'||q.term||'%' then 2 else 0 end) +
        (case when coalesce(g.platform,'') ilike '%'||q.term||'%' or array_to_string(g.platforms, ',') ilike '%'||q.term||'%' then 2 else 0 end)
      end as score, g.created_at as sort_at
    from public.games g cross join q
    where g.published = true
      and (q.term is null or g.title ilike '%'||q.term||'%' or coalesce(g.description,'') ilike '%'||q.term||'%' or coalesce(g.category,'') ilike '%'||q.term||'%' or coalesce(g.platform,'') ilike '%'||q.term||'%' or array_to_string(g.platforms, ',') ilike '%'||q.term||'%')

    union all
    select 'game_news', n.title,
      concat_ws(E'\n','دسته: '||n.category,'خلاصه: '||n.summary,'منبع: '||coalesce(n.source_url,''),'تاریخ انتشار: '||coalesce(n.published_at::text,'')),
      case when q.term is null then 1 else (case when n.title ilike '%'||q.term||'%' then 5 else 0 end)+(case when n.summary ilike '%'||q.term||'%' then 3 else 0 end)+(case when n.category ilike '%'||q.term||'%' then 2 else 0 end) end,
      coalesce(n.published_at,n.created_at)
    from public.pv29_game_news n cross join q
    where n.published = true
      and (q.term is null or n.title ilike '%'||q.term||'%' or n.summary ilike '%'||q.term||'%' or n.category ilike '%'||q.term||'%')

    union all
    select 'release', 'نسخه '||r.version||' — '||r.title,
      concat_ws(E'\n','خلاصه: '||r.summary,'تغییرات: '||array_to_string(r.visual_changes, '؛ '),'قابلیت‌های اضافه‌شده: '||array_to_string(r.features_added, '؛ '),'رفع باگ‌ها: '||array_to_string(r.bug_fixes, '؛ '),'منتشرشده: '||r.published_at::text),
      case when q.term is null then 1 else (case when r.version ilike '%'||q.term||'%' or r.title ilike '%'||q.term||'%' then 5 else 0 end)+(case when r.summary ilike '%'||q.term||'%' then 3 else 0 end)+(case when array_to_string(r.features_added,' ') ilike '%'||q.term||'%' or array_to_string(r.bug_fixes,' ') ilike '%'||q.term||'%' then 2 else 0 end) end,
      r.published_at
    from public.pv32_releases r cross join q
    where q.term is null or r.version ilike '%'||q.term||'%' or r.title ilike '%'||q.term||'%' or r.summary ilike '%'||q.term||'%' or array_to_string(r.features_added,' ') ilike '%'||q.term||'%' or array_to_string(r.bug_fixes,' ') ilike '%'||q.term||'%'

    union all
    select 'review', 'نظر درباره '||g.title,
      concat_ws(E'\n','امتیاز: '||rv.rating::text,'متن نظر: '||coalesce(rv.body,''),'تاریخ: '||coalesce(rv.created_at::text,'')),
      case when q.term is null then 1 else (case when g.title ilike '%'||q.term||'%' then 4 else 0 end)+(case when coalesce(rv.body,'') ilike '%'||q.term||'%' then 3 else 0 end) end,
      rv.created_at
    from public.reviews rv join public.games g on g.id=rv.game_id cross join q
    where g.published = true and (q.term is null or g.title ilike '%'||q.term||'%' or coalesce(rv.body,'') ilike '%'||q.term||'%')

    union all
    select 'public_feature', f.flag_key,
      left(coalesce(f.public_config,'{}'::jsonb)::text, 1400),
      case when q.term is null then 1 else (case when f.flag_key ilike '%'||q.term||'%' then 4 else 0 end)+(case when f.public_config::text ilike '%'||q.term||'%' then 3 else 0 end) end,
      f.updated_at
    from public.pv29_feature_flags f cross join q
    where f.enabled = true and (q.term is null or f.flag_key ilike '%'||q.term||'%' or f.public_config::text ilike '%'||q.term||'%')
  )
  select r.source_type, r.title, left(r.content, 1800)
  from results r
  where r.score > 0
    and private.pv_emergency_access_allowed()
  order by r.score desc, r.sort_at desc nulls last
  limit greatest(1, least(coalesce(p_limit,8),12));
$$;
