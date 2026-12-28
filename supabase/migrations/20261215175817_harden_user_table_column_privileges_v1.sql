
-- Remove powerful table-level privileges that ordinary users never need.
REVOKE REFERENCES, TRIGGER, TRUNCATE ON TABLE public.pv22_user_blocks FROM authenticated;

-- Keep user-editable content editable, but make identity and ownership columns immutable.
REVOKE UPDATE ON TABLE public.pv22_dm_messages FROM authenticated;
GRANT UPDATE (content, body, edited_at, read_at)
  ON TABLE public.pv22_dm_messages TO authenticated;

REVOKE UPDATE ON TABLE public.pv22_community_messages FROM authenticated;
GRANT UPDATE (body)
  ON TABLE public.pv22_community_messages TO authenticated;

REVOKE UPDATE ON TABLE public.pv22_messages FROM authenticated;
GRANT UPDATE (content, edited_at)
  ON TABLE public.pv22_messages TO authenticated;

-- Profile users may edit only their public profile fields, not their account identity/timestamps.
REVOKE UPDATE ON TABLE public.pv21_profiles FROM authenticated;
GRANT UPDATE (display_name, avatar, updated_at)
  ON TABLE public.pv21_profiles TO authenticated;

-- Favorites are managed by insert/delete; changing owner or game keys is unnecessary.
REVOKE UPDATE ON TABLE public.pv19_favorites FROM authenticated;
