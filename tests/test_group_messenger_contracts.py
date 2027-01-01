from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
SQL = (ROOT / "supabase/migrations/20270102010000_pv_group_topics_reactions_and_pins.sql").read_text(encoding="utf-8").lower()
BASE = (ROOT / "supabase/migrations/20261230210000_pv_channels_groups_separation_and_controls.sql").read_text(encoding="utf-8").lower()
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
SHELL = (ROOT / "pv-messenger-v1.js").read_text(encoding="utf-8")
GROUPJS = (ROOT / "pv-group-community.js").read_text(encoding="utf-8")

class GroupMessengerContracts(unittest.TestCase):
    def test_existing_group_data_is_extended_not_replaced(self):
        self.assertIn("alter table public.pv_group_messages", SQL)
        self.assertIn("add column if not exists topic_id", SQL)
        self.assertNotIn("drop table public.pv_group_messages", SQL)

    def test_topics_are_member_read_and_manager_written(self):
        self.assertIn("create table if not exists public.pv_group_topics", SQL)
        self.assertIn("private.pv_group_has_permission(p_group_id,'manage_topics')", SQL)
        self.assertIn("private.pv_group_is_member(group_id)", SQL)
        self.assertIn("pv_group_topic_create", SQL)
        self.assertIn("pv_group_topic_update", SQL)
        self.assertIn("pv_group_topic_messages_page", SQL)

    def test_reactions_are_scoped_to_group_members(self):
        self.assertIn("pv_group_message_reactions", SQL)
        self.assertIn("private.pv_group_is_member(v_group)", SQL)
        self.assertIn("pv_group_message_toggle_reaction", SQL)
        self.assertIn("pv_group_message_reactions_page", SQL)
        self.assertIn("pv_group_message_reactions_list", SQL)

    def test_pinning_requires_explicit_permission(self):
        self.assertIn("private.pv_group_has_permission(v_group,'pin_messages')", SQL)
        self.assertIn("pv_group_pin_message", SQL)
        self.assertIn("pv_group_unpin_message", SQL)
        self.assertIn("pv_group_pinned_messages", SQL)

    def test_admin_rights_are_owner_granted_and_audited(self):
        self.assertIn("pv_group_set_admin_permissions", SQL)
        self.assertIn("auth.uid()<>v_owner", SQL)
        self.assertIn("admin_permissions_changed", SQL)
        self.assertIn("pv_group_admin_permissions", SQL)

    def test_member_removal_rpc_is_not_public(self):
        self.assertIn("revoke all on function public.pv_group_remove_member(uuid,uuid)", SQL)
        self.assertIn("grant execute on function public.pv_group_remove_member(uuid,uuid)", SQL)
        self.assertIn("pv_group_has_permission(p_group_id,'manage_members')", SQL)
        self.assertIn("member_removed", SQL)

    def test_group_rpc_authorization_remains_server_side(self):
        self.assertIn("security definer set search_path=''", SQL)
        self.assertIn("revoke all on public.pv_group_topics", SQL)
        self.assertIn("to authenticated", SQL)
        self.assertIn("private.pv_group_is_member", BASE)
        self.assertIn("private.pv_group_can_manage", BASE)

    def test_mobile_uses_the_same_site_messenger(self):
        mobile = (ROOT / "apps/mobile/App.tsx").read_text(encoding="utf-8")
        self.assertIn("https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/", mobile)
        self.assertIn("source={{uri:SITE}}", mobile)
        self.assertIn("pv-messenger-v1.js", INDEX)
        self.assertIn("pvMessengerSwitcher-community", SHELL)
        self.assertIn("pvGroupTopics", GROUPJS)
        self.assertIn("pv_group_topic_create", GROUPJS)
        self.assertIn("pv_group_message_toggle_reaction", GROUPJS)
        self.assertIn("pvGroupMembersPanel", GROUPJS)
        self.assertIn("pv_group_remove_member", GROUPJS)
        self.assertIn("currentUser=data.user", GROUPJS)
        self.assertIn("pv_group_set_admin_permissions", GROUPJS)
        self.assertIn("PGRST205", GROUPJS)
        self.assertIn("pv_group_pin_message", GROUPJS)

if __name__ == "__main__":
    unittest.main()
