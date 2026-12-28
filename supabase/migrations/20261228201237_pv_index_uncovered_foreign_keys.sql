-- Cover the foreign keys identified by the Supabase performance advisor.
create index if not exists pv31_telegram_ai_sessions_auth_user_id_idx on public.pv31_telegram_ai_sessions(auth_user_id);
create index if not exists pv_next_community_rooms_created_by_idx on public.pv_next_community_rooms(created_by);
create index if not exists pv_next_room_messages_user_id_idx on public.pv_next_room_messages(user_id);
notify pgrst,'reload schema';
