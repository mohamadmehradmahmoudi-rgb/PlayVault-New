-- Server-owned XP leaderboard. Only users who explicitly opt in are listed.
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
   coalesce(
    nullif(pg_catalog.btrim(au.raw_user_meta_data->>'display_name'),''),
    nullif(pg_catalog.btrim(au.raw_user_meta_data->>'username'),''),
    nullif(pg_catalog.btrim(p.display_name),''),
    'بازیکن'
   ) as public_name,
   coalesce(nullif(p.avatar,''),'🎮') as public_avatar
  from public.pv21_profiles p
  join auth.users au on au.id=p.user_id
  where pg_catalog.lower(coalesce(au.raw_user_meta_data->>'leaderboard_public','false'))='true'
 ),
 player_scores as (
  select pp.user_id,pp.public_name,pp.public_avatar,
   least(10000,coalesce(sum(x.xp_awarded),0))::bigint as total_xp,
   (select count(*)::bigint from public.pv35_user_achievements a where a.user_id=pp.user_id) as total_badges
  from public_players pp
  left join public.pv_next_xp_events x on x.user_id=pp.user_id
  group by pp.user_id,pp.public_name,pp.public_avatar
 ),
 ranked as (
  select pg_catalog.row_number() over(order by s.total_xp desc,s.public_name asc)::bigint as rank_no,
   s.user_id,s.public_name,s.public_avatar,s.total_xp,
   case
    when s.total_xp>=7500 then 9
    when s.total_xp>=5000 then 8
    when s.total_xp>=3200 then 7
    when s.total_xp>=2000 then 6
    when s.total_xp>=1200 then 5
    when s.total_xp>=700 then 4
    when s.total_xp>=300 then 3
    when s.total_xp>=100 then 2
    else 1
   end as player_level,
   s.total_badges
  from player_scores s
 )
 select r.rank_no,r.user_id,r.public_name,r.public_avatar,r.total_xp,r.player_level,r.total_badges
 from ranked r
 order by r.rank_no
 limit greatest(1,least(coalesce(p_limit,20),50));
end;
$function$;
revoke all on function public.pv_next_player_leaderboard(integer) from public,anon;
grant execute on function public.pv_next_player_leaderboard(integer) to authenticated;
notify pgrst,'reload schema';
