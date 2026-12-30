from pathlib import Path

root = Path(__file__).resolve().parents[1]
migration = (root / "supabase/migrations/20261230180000_private_messaging_capabilities.sql").read_text()
view_once = (root / "supabase/functions/pv-view-once-delivery/index.ts").read_text()
translation = (root / "supabase/functions/pv-message-translate/index.ts").read_text()
group = (root / "supabase/functions/pv-group-call-token/index.ts").read_text()
cleanup = (root / "supabase/functions/pv-story-cleanup/index.ts").read_text()
scanner = (root / "supabase/functions/playvault-storage-scan-queue/index.ts").read_text()
frontend = (root / "pv-private-features.js").read_text()
dm = (root / "pv-dm-telegram.js").read_text()

assert "enable row level security" in migration.lower()
assert "pv_view_once_media" in migration and "claimed_at is null" in migration
assert "pv-view-once" in migration and "public=false" in migration
assert "pv_storage_scan_list_pending" in migration and "'pv-view-once'" in migration
assert "pv_view_once_is_clean" in view_once and "pv_claim_view_once_media" in view_once
assert "auth.getUser()" in view_once and "cache-control" in view_once.lower()
assert 'new Set(["pv-game-files", "pv24-payment-proofs", "pv-dm-attachments", "pv-view-once", "pv-stories", "pv-channel-media"])' in scanner
assert "PLAYVAULT_TRANSLATION_URL" in translation and "auth.getUser()" in translation
assert "text.length>2000" in translation and "https:" in translation
assert "sfu_provider_not_configured" in group and "auth.getUser()" in group
assert "pv_stories" in cleanup and "storage.from(\"pv-stories\").remove" in cleanup
assert "pv_view_once_media" in cleanup and "storage.from(\"pv-view-once\").remove" in cleanup
assert "navigator.contacts?.select" in frontend and "شماره تلفن این مخاطب" in frontend
assert "pv_user_devices" in frontend and "pv_is_device_active" in frontend
assert "pvViewOnceOpen" in frontend and "pv-view-once-delivery" in frontend
assert "view_once" in dm and "pv-view-once" in dm
assert "service_role" not in frontend.lower()
print("private messaging static contracts: PASS")
