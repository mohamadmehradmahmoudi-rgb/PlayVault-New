from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parents[1]
SQL=(ROOT/"supabase/migrations/20261230190000_pv_broadcast_channels.sql").read_text(encoding="utf-8").lower()
PRO=(ROOT/"supabase/migrations/20261230200000_pv_channel_professional_features.sql").read_text(encoding="utf-8").lower()
CORE=(ROOT/"supabase/migrations/20261230210000_pv_channels_groups_separation_and_controls.sql").read_text(encoding="utf-8").lower()
GROUPJS=(ROOT/"pv-group-community.js").read_text(encoding="utf-8").lower()
JS=(ROOT/"pv-channel-community.js").read_text(encoding="utf-8")
INDEX=(ROOT/"index.html").read_text(encoding="utf-8")
MOBILE=(ROOT/"apps/mobile/App.tsx").read_text(encoding="utf-8")

class BroadcastChannelContracts(unittest.TestCase):
 def test_server_enforces_owner_admin_publishing(self):
  self.assertIn("private.pv_channel_can_manage(p_channel_id)",SQL)
  self.assertIn("public.pv_channel_publish",SQL)
  self.assertIn("revoke all on table public.pv_channels",SQL)
  self.assertIn("public.pv_channel_publish(uuid,text)",SQL)
  self.assertIn("where auth.uid() is not null",SQL)
  self.assertIn("if not private.pv_channel_actor_allowed()",SQL)
  self.assertIn("فقط مالک یا مدیر کانال اجازه انتشار پست دارد",SQL)
 def test_followers_cannot_directly_insert_posts(self):
  self.assertIn("revoke all on table public.pv_channels",SQL)
  self.assertNotIn("grant insert on table public.pv_channel_posts",SQL)
  self.assertIn("private.pv_channel_can_read(channel_id)",SQL)
 def test_optional_comments_and_reactions(self):
  for token in ("comments_enabled","reactions_enabled","pv_channel_add_comment","pv_channel_toggle_reaction"):
   self.assertIn(token,SQL)
  self.assertIn("pv_channel_add_comment",JS)
  self.assertIn("pv_channel_toggle_reaction",JS)
 def test_owner_scoped_admin_assignment(self):
  self.assertIn("public.pv_channel_set_admin",SQL)
  self.assertIn("auth.uid()<>v_owner",SQL)
  self.assertNotIn("pv22_is_owner()",SQL)
  self.assertIn("pv_channel_set_admin",JS)
  self.assertIn("برای تغییر دسترسی از دکمه",JS)
 def test_mutations_check_emergency_gate_and_auth(self):
  self.assertIn("private.pv_emergency_access_allowed()",SQL)
  self.assertIn("private.pv_channel_actor_allowed()",SQL)
  self.assertIn("pv_channel_safe_mode_lock",SQL)
  self.assertIn("pv_channel_admins_safe_mode_lock",SQL)
  self.assertIn("revoke all on function public.pv_channel_list",SQL)
  self.assertIn("to authenticated",SQL)
  self.assertNotIn("pv22_is_admin()",SQL)
 def test_website_loads_shared_channel_client(self):
  self.assertIn('<script src="./pv-channel-community.js" defer></script>',INDEX)
  self.assertIn("pvBroadcastChannels",JS)
  self.assertIn("typeof pvSupabase",JS)
  self.assertIn('<script src="./pv-group-community.js" defer></script>',INDEX)
  self.assertNotIn("window.pvSupabase",JS)
 def test_mobile_wraps_same_website(self):
  self.assertIn('const SITE="https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/"',MOBILE)
  self.assertIn("source={{uri:SITE}}",MOBILE)
 def test_professional_capabilities_are_server_authorized_and_audited(self):
  for token in ("pv_channel_pin_post","pv_channel_edit_post","pv_channel_record_view","pv_channel_record_views","pv_channel_set_notifications","pv_channel_get_notifications","pv_channel_create_poll","pv_channel_vote_poll","pv_channel_report_post","pv_channel_review_report"):
   self.assertIn(token,PRO)
  self.assertIn("enable row level security",PRO)
  self.assertIn("revoke all on table",PRO)
  self.assertIn("private.pv_channel_can_manage",PRO)
  self.assertIn("pv_channel_audit_log",PRO)
  self.assertIn("primary key(post_id,user_id)",PRO)
 def test_channels_and_groups_are_separate_and_server_guarded(self):
  for token in ("create table if not exists public.pv_groups","pv_group_members","pv_group_messages","pv_group_invites","pv_group_create","pv_group_join_invite","pv_group_send_message","pv_group_messages_page","pv_group_set_member_role","pv_group_leave"):
   self.assertIn(token,CORE)
  self.assertIn("pv_group_create",GROUPJS)
  self.assertIn("pv_group_send_message",GROUPJS)
  self.assertIn("pv_channel_discover",JS)
  self.assertIn("pv_channel_join_invite",JS)
  self.assertIn("pv_channel_schedule_post",JS)
  self.assertIn("pv_channel_list_reports",JS)
  self.assertIn("pv-channel-media",CORE)
  self.assertIn("private.pv_storage_object_is_clean",CORE)
 def test_dynamic_content_is_escaped(self):
  self.assertIn("esc(p.body)",JS)
  self.assertIn("esc(c.title)",JS)

if __name__=="__main__": unittest.main()
