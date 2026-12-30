-- Add covering indexes for foreign keys flagged by Supabase's performance advisor.
-- Current affected tables are small; these indexes avoid slow parent-row deletes/updates as data grows.
create index if not exists pv22_dm_auto_delete_set_by_idx
  on public.pv22_dm_auto_delete (set_by);
create index if not exists pv22_dm_call_signals_sender_id_idx
  on public.pv22_dm_call_signals (sender_id);
create index if not exists pv22_dm_calls_caller_id_idx
  on public.pv22_dm_calls (caller_id);
create index if not exists pv22_dm_hidden_messages_user_id_idx
  on public.pv22_dm_hidden_messages (user_id);
create index if not exists pv22_dm_message_reactions_user_id_idx
  on public.pv22_dm_message_reactions (user_id);
create index if not exists pv22_dm_messages_deleted_by_idx
  on public.pv22_dm_messages (deleted_by);
create index if not exists pv22_dm_pins_message_id_idx
  on public.pv22_dm_pins (message_id);
create index if not exists pv22_dm_pins_pinned_by_idx
  on public.pv22_dm_pins (pinned_by);
create index if not exists pv22_dm_user_preferences_peer_id_idx
  on public.pv22_dm_user_preferences (peer_id);

-- This compatibility wrapper delegates to the guarded SECURITY DEFINER v2 RPC.
-- It does not need its own elevated privileges.
alter function public.pv2647_send_dm_with_attachments(uuid, text, jsonb) security invoker;
