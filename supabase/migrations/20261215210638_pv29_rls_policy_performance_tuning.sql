
drop policy if exists pv29_friend_requests_read_participants on public.pv29_friend_requests;
create policy pv29_friend_requests_read_participants on public.pv29_friend_requests for select to authenticated using ((select auth.uid()) = sender_id or (select auth.uid()) = receiver_id);
drop policy if exists pv29_friend_requests_send_own on public.pv29_friend_requests;
create policy pv29_friend_requests_send_own on public.pv29_friend_requests for insert to authenticated with check ((select auth.uid()) = sender_id and sender_id <> receiver_id and status = 'pending');
drop policy if exists pv29_friend_requests_receiver_decides on public.pv29_friend_requests;
drop policy if exists pv29_friend_requests_sender_cancels on public.pv29_friend_requests;
drop policy if exists pv29_friend_requests_update_participant on public.pv29_friend_requests;
create policy pv29_friend_requests_update_participant on public.pv29_friend_requests for update to authenticated
using (((select auth.uid()) = receiver_id and status = 'pending') or ((select auth.uid()) = sender_id and status = 'pending'))
with check (((select auth.uid()) = receiver_id and status in ('accepted','declined')) or ((select auth.uid()) = sender_id and status = 'cancelled'));

drop policy if exists pv29_game_news_admin_manage on public.pv29_game_news;
drop policy if exists pv29_game_news_admin_insert on public.pv29_game_news;
drop policy if exists pv29_game_news_admin_update on public.pv29_game_news;
drop policy if exists pv29_game_news_admin_delete on public.pv29_game_news;
create policy pv29_game_news_admin_insert on public.pv29_game_news for insert to authenticated with check (public.is_admin());
create policy pv29_game_news_admin_update on public.pv29_game_news for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy pv29_game_news_admin_delete on public.pv29_game_news for delete to authenticated using (public.is_admin());

drop policy if exists pv29_feature_flags_admin_manage on public.pv29_feature_flags;
drop policy if exists pv29_feature_flags_admin_insert on public.pv29_feature_flags;
drop policy if exists pv29_feature_flags_admin_update on public.pv29_feature_flags;
drop policy if exists pv29_feature_flags_admin_delete on public.pv29_feature_flags;
create policy pv29_feature_flags_admin_insert on public.pv29_feature_flags for insert to authenticated with check (public.is_admin());
create policy pv29_feature_flags_admin_update on public.pv29_feature_flags for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy pv29_feature_flags_admin_delete on public.pv29_feature_flags for delete to authenticated using (public.is_admin());

drop policy if exists pv29_error_events_insert_own on public.pv29_error_events;
create policy pv29_error_events_insert_own on public.pv29_error_events for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists pv29_saved_searches_own on public.pv29_saved_searches;
create policy pv29_saved_searches_own on public.pv29_saved_searches for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
