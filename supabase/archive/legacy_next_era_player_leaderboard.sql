-- PlayVault NEXT ERA: opt-in player leaderboard derived from server activity.
-- XP is calculated from trusted activity rows; no client-supplied score is accepted.

create or replace function public.pv_next_player_leaderboard(p_limit integer default 20)
returns table(
 rank_no bigint,
 user_id uuid,
 display_name text,
 avatar text,
 xp bigint,
 level integer,
 badge_count bigint
)
language plpgsql
stable
security definer
set search_path=''
as $function$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if not private.pv_emergency_access_allowed() then raise exception 'Leaderboard is paused by emergency safe mode'; end if;
 return query
 with public_players as materialized (
  select p.user_id,
   coalesce(nullif(pg_catalog.btrim(p.display_name),''),'Player') as display_name,
   coalesce(p.avatar,'🎮') as avatar
  from public.pv21_profiles p
  join auth.users au on au.id=p.user_id
  where pg_catalog.lower(coalesce(au.raw_user_meta_data->>'leaderboard_public','false'))='true'
 ), favorite_counts as (
  select f.user_id,count(*)::bigint as total
  from public.pv19_favorites f
  join public_players pp on pp.user_id=f.user_id
  group by f.user_id
 ), review_counts as (
  select r.user_id,count(*)::bigint as total
  from public.pv19_reviews r
  join public_players pp on pp.user_id=r.user_id
  group by r.user_id
 ), visit_counts as (
  select v.user_id,count(*)::bigint as total
  from public.pv2633_daily_visits v
  join public_players pp on pp.user_id=v.user_id
  group by v.user_id
 ), badge_counts as (
  select a.user_id,count(*)::bigint as total
  from public.pv35_user_achievements a
  join public_players pp on pp.user_id=a.user_id
  group by a.user_id
 ), player_scores as (
  select p.user_id,p.display_name,p.avatar,
   (coalesce(f.total,0)*10+coalesce(r.total,0)*25+coalesce(v.total,0)*5+coalesce(a.total,0)*50)::bigint as xp,
   coalesce(a.total,0)::bigint as badge_count
  from public_players p
  left join favorite_counts f on f.user_id=p.user_id
  left join review_counts r on r.user_id=p.user_id
  left join visit_counts v on v.user_id=p.user_id
  left join badge_counts a on a.user_id=p.user_id
 )
 select
  pg_catalog.row_number() over(order by s.xp desc,s.display_name asc)::bigint,
  s.user_id,s.display_name,s.avatar,s.xp,
  (pg_catalog.floor(pg_catalog.sqrt(s.xp::numeric/100))::integer+1),
  s.badge_count
 from player_scores s
 order by s.xp desc,s.display_name asc
 limit greatest(1,least(coalesce(p_limit,20),50));
end;
$function$;

revoke all on function public.pv_next_player_leaderboard(integer) from public,anon;
grant execute on function public.pv_next_player_leaderboard(integer) to authenticated;

create or replace function public.pv_next_mission_summary()
returns table(
 favorites_count bigint,
 reviews_count bigint,
 visits_count bigint,
 today_checked_in boolean,
 badge_count bigint
)
language plpgsql
stable
security definer
set search_path=''
as $function$
declare v_uid uuid:=auth.uid();
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 if not private.pv_emergency_access_allowed() then raise exception 'Mission progress is paused by emergency safe mode'; end if;
 return query select
  (select count(*)::bigint from public.pv19_favorites f where f.user_id=v_uid),
  (select count(*)::bigint from public.pv19_reviews r where r.user_id=v_uid),
  (select count(*)::bigint from public.pv2633_daily_visits v where v.user_id=v_uid),
  exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=(now() at time zone 'Asia/Tehran')::date),
  (select count(*)::bigint from public.pv35_user_achievements a where a.user_id=v_uid);
end;
$function$;
revoke all on function public.pv_next_mission_summary() from public,anon;
grant execute on function public.pv_next_mission_summary() to authenticated;
