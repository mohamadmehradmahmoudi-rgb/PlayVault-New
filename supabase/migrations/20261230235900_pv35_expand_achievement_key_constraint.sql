-- Keep the production achievement constraint aligned with every key emitted by
-- private.pv35_sync_user_achievements. Existing earned rows are preserved.
alter table public.pv35_user_achievements
  drop constraint if exists pv35_user_achievements_achievement_key_check;

alter table public.pv35_user_achievements
  add constraint pv35_user_achievements_achievement_key_check
  check (achievement_key = any (array[
    'first_visit',
    'first_favorite',
    'collector_5_favorites',
    'favorite_10',
    'first_review',
    'critic_3_reviews',
    'review_10',
    'regular_7_days',
    'streak_30',
    'streak_100',
    'follow_3_players',
    'follow_5_players',
    'join_3_groups',
    'join_5_groups',
    'group_creator',
    'group_creator_5',
    'community_message_daily',
    'weekly_3_days',
    'pro_weekly_5_days'
  ]::text[]));

-- Re-run the idempotent award synchronizer to recover achievements that were
-- skipped when the previous constraint rejected newly introduced keys.
do $$
declare r record;
begin
  for r in select id from auth.users loop
    perform private.pv35_sync_user_achievements(r.id);
  end loop;
end;
$$;

notify pgrst, 'reload schema';
