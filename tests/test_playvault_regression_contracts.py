from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
ASSISTANT = (ROOT / "assistant.html").read_text(encoding="utf-8")
KING = (ROOT / "king.html").read_text(encoding="utf-8")
MIGRATION = (ROOT / "supabase/migrations/20261230131000_pv246_daily_session_presence_tracking.sql").read_text(encoding="utf-8")
INDEX_MIGRATION = (ROOT / "supabase/migrations/20261230132000_pv22_dm_foreign_key_indexes.sql").read_text(encoding="utf-8")


class PlayVaultRegressionContracts(unittest.TestCase):
    def test_daily_session_table_is_private_and_idempotent_per_tehran_day(self):
        sql = MIGRATION.lower()
        self.assertIn("create table if not exists private.pv246_daily_login_sessions", sql)
        self.assertIn("primary key (user_id, session_id, login_day)", sql)
        self.assertIn("alter table private.pv246_daily_login_sessions enable row level security", sql)
        self.assertIn("revoke all on table private.pv246_daily_login_sessions from public, anon, authenticated", sql)
        self.assertIn("(now() at time zone 'asia/tehran')::date", sql)
        self.assertIn("where login_day = v_today", sql)

    def test_both_login_and_heartbeat_write_the_daily_session(self):
        sql = MIGRATION.lower()
        self.assertGreaterEqual(sql.count("insert into private.pv246_daily_login_sessions"), 3)
        self.assertIn("create or replace function public.pv246_record_login", sql)
        self.assertIn("create or replace function public.pv246_touch_presence", sql)
        self.assertIn("on conflict (user_id, session_id, login_day) do update", sql)

    def test_unindexed_dm_foreign_keys_get_covering_indexes_and_wrapper_is_invoker(self):
        sql = INDEX_MIGRATION.lower()
        for index_name in (
            "pv22_dm_auto_delete_set_by_idx",
            "pv22_dm_call_signals_sender_id_idx",
            "pv22_dm_calls_caller_id_idx",
            "pv22_dm_hidden_messages_user_id_idx",
            "pv22_dm_message_reactions_user_id_idx",
            "pv22_dm_messages_deleted_by_idx",
            "pv22_dm_pins_message_id_idx",
            "pv22_dm_pins_pinned_by_idx",
            "pv22_dm_user_preferences_peer_id_idx",
        ):
            self.assertIn(index_name, sql)
        self.assertIn("security invoker", sql)

    def test_daily_sessions_use_the_migrated_authenticated_presence_rpcs(self):
        self.assertIn("async function pv246FreshSession()", INDEX)
        self.assertIn("pv246_record_login", INDEX)
        self.assertIn("pv246_touch_presence", INDEX)
        self.assertIn("create or replace function public.pv246_record_login", MIGRATION.lower())
        self.assertIn("create or replace function public.pv246_touch_presence", MIGRATION.lower())
        self.assertIn("event==='SIGNED_IN'", INDEX)

    def test_presence_resumes_after_mobile_webview_focus(self):
        self.assertIn("pv246FocusHeartbeat", INDEX)
        self.assertIn("pv246PageShowHeartbeat", INDEX)
        self.assertIn("setInterval(pv246Heartbeat,30000)", INDEX)
        self.assertIn("interval '3 minutes'", MIGRATION.lower())

    def test_persian_message_bubbles_do_not_force_character_level_wrapping(self):
        for source in (INDEX, ASSISTANT, KING):
            self.assertIn("overflow-wrap:break-word", source)
            self.assertIn("word-break:normal", source)
            self.assertIn("unicode-bidi:plaintext", source)
        self.assertIn('bubble.dir="auto"', ASSISTANT)
        self.assertIn('el.dir="auto"', KING)

    def test_king_refreshes_and_explicitly_sends_the_authenticated_owner_jwt(self):
        self.assertIn("async function freshOwnerSession()", KING)
        self.assertIn("auth.refreshSession()", KING)
        self.assertIn('headers:{Authorization:"Bearer "+session.access_token}', KING)
        self.assertIn('rpc("pv_emergency_is_owner_self")', KING)
        self.assertIn('rpc("pv_sensitive_stepup_valid")', KING)

    def test_missing_delete_account_endpoint_is_not_invoked_or_advertised_as_active(self):
        sources = (INDEX, ASSISTANT, KING)
        for source in sources:
            self.assertNotIn("functions.invoke('pv21-delete-account'", source)
            self.assertNotIn('functions.invoke("pv21-delete-account"', source)
        self.assertIn('disabled aria-disabled="true"', INDEX)
        self.assertIn("فعلاً غیرفعال", INDEX)

    def test_moderation_panel_points_to_the_deployed_analysis_function(self):
        self.assertIn("/functions/v1/playvault-text-analysis", INDEX)
        self.assertIn('placeholder="https://PROJECT.supabase.co/functions/v1/playvault-text-analysis"', INDEX)
        self.assertNotIn('/functions/v1/pv-moderation', INDEX)

    def test_personal_panel_keeps_existing_auth_and_mfa_hooks(self):
        self.assertIn('id="profileContent"', INDEX)
        self.assertIn('id="pv34MfaPanel"', INDEX)
        self.assertIn('id="pv34MfaStatus"', INDEX)
        self.assertIn('id="pv34MfaEnrollBox"', INDEX)
        self.assertIn('id="pv30-personal-panel-refresh"', INDEX)
        self.assertIn("showView('favorites')", INDEX)
        self.assertIn("showView('downloads')", INDEX)
        self.assertIn("pv34MfaStartEnrollment()", INDEX)

    def test_literal_edge_function_references_have_repository_implementations(self):
        sources = (INDEX, ASSISTANT, KING, (ROOT / "pv-dm-telegram.js").read_text(encoding="utf-8"))
        refs = set()
        for source in sources:
            refs.update(re.findall(r"[.]functions[.]invoke[(]['\"]([^'\"]+)['\"]", source))
            refs.update(re.findall(r"/functions/v1/([a-z0-9-]+)", source))
        available = {p.name for p in (ROOT / "supabase/functions").iterdir() if p.is_dir()}
        self.assertEqual(refs - available, set(), f"Missing Edge Function implementations: {sorted(refs - available)}")


if __name__ == "__main__":
    unittest.main()