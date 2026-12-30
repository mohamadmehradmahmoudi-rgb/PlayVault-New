-- Cover missing foreign-key lookups reported by Supabase's performance advisor.
-- IF NOT EXISTS makes the migration safe to resume without duplicating indexes.
create index if not exists idx_pv22_dm_folder_conversations_conversation_id_fk on public.pv22_dm_folder_conversations(conversation_id);
create index if not exists idx_pv22_dm_folder_conversations_folder_id_user_id_fk on public.pv22_dm_folder_conversations(folder_id,user_id);
create index if not exists idx_pv22_dm_saved_messages_message_id_fk on public.pv22_dm_saved_messages(message_id);
create index if not exists idx_pv22_dm_scheduled_messages_conversation_id_fk on public.pv22_dm_scheduled_messages(conversation_id);
create index if not exists idx_pv22_dm_scheduled_messages_receiver_id_fk on public.pv22_dm_scheduled_messages(receiver_id);
create index if not exists idx_pv22_dm_scheduled_messages_sent_message_id_fk on public.pv22_dm_scheduled_messages(sent_message_id);
create index if not exists idx_pv22_dm_story_views_viewer_id_fk on public.pv22_dm_story_views(viewer_id);
create index if not exists idx_pv22_dm_view_once_receipts_viewer_id_fk on public.pv22_dm_view_once_receipts(viewer_id);
create index if not exists idx_pv_channel_admins_granted_by_fk on public.pv_channel_admins(granted_by);
create index if not exists idx_pv_channel_audit_log_actor_id_fk on public.pv_channel_audit_log(actor_id);
create index if not exists idx_pv_channel_comments_author_id_fk on public.pv_channel_comments(author_id);
create index if not exists idx_pv_channel_invites_created_by_fk on public.pv_channel_invites(created_by);
create index if not exists idx_pv_channel_media_channel_id_fk on public.pv_channel_media(channel_id);
create index if not exists idx_pv_channel_media_uploaded_by_fk on public.pv_channel_media(uploaded_by);
create index if not exists idx_pv_channel_notification_preferences_user_id_fk on public.pv_channel_notification_preferences(user_id);
create index if not exists idx_pv_channel_poll_votes_user_id_fk on public.pv_channel_poll_votes(user_id);
create index if not exists idx_pv_channel_polls_created_by_fk on public.pv_channel_polls(created_by);
create index if not exists idx_pv_channel_post_views_user_id_fk on public.pv_channel_post_views(user_id);
create index if not exists idx_pv_channel_posts_author_id_fk on public.pv_channel_posts(author_id);
create index if not exists idx_pv_channel_reactions_user_id_fk on public.pv_channel_reactions(user_id);
create index if not exists idx_pv_channel_reports_channel_id_fk on public.pv_channel_reports(channel_id);
create index if not exists idx_pv_channel_reports_post_id_fk on public.pv_channel_reports(post_id);
create index if not exists idx_pv_channel_reports_reporter_id_fk on public.pv_channel_reports(reporter_id);
create index if not exists idx_pv_channel_reports_reviewed_by_fk on public.pv_channel_reports(reviewed_by);
create index if not exists idx_pv_channel_scheduled_posts_author_id_fk on public.pv_channel_scheduled_posts(author_id);
create index if not exists idx_pv_channel_scheduled_posts_published_post_id_fk on public.pv_channel_scheduled_posts(published_post_id);
create index if not exists idx_pv_channels_pinned_post_id_fk on public.pv_channels(pinned_post_id);
create index if not exists idx_pv_channels_verified_by_fk on public.pv_channels(verified_by);
create index if not exists idx_pv_group_audit_log_actor_id_fk on public.pv_group_audit_log(actor_id);
create index if not exists idx_pv_group_call_participants_invited_by_fk on public.pv_group_call_participants(invited_by);
create index if not exists idx_pv_group_call_participants_user_id_fk on public.pv_group_call_participants(user_id);
create index if not exists idx_pv_group_call_rooms_host_id_fk on public.pv_group_call_rooms(host_id);
create index if not exists idx_pv_group_invites_created_by_fk on public.pv_group_invites(created_by);
create index if not exists idx_pv_group_media_group_id_fk on public.pv_group_media(group_id);
create index if not exists idx_pv_group_media_uploaded_by_fk on public.pv_group_media(uploaded_by);
create index if not exists idx_pv_group_messages_user_id_fk on public.pv_group_messages(user_id);
create index if not exists idx_pv_view_once_media_sender_id_fk on public.pv_view_once_media(sender_id);

-- Avoid per-row re-evaluation of auth.uid() in the affected RLS policies.
alter policy pv_channel_media_insert_meta on public.pv_channel_media
with check (
 uploaded_by = (select auth.uid())
 and private.pv_channel_actor_allowed()
 and private.pv_channel_can_manage(channel_id)
 and object_path like ((channel_id::text || '/' || (select auth.uid())::text || '/%'))
);

alter policy pv_group_media_insert on public.pv_group_media
with check (
 uploaded_by = (select auth.uid())
 and private.pv_group_is_member(group_id)
 and object_path like ((group_id::text || '/' || (select auth.uid())::text || '/%'))
);

alter policy pv_group_members_read on public.pv_group_members
using (private.pv_group_is_member(group_id) or user_id = (select auth.uid()));

notify pgrst, 'reload schema';
