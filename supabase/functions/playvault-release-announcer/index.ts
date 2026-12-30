import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const releaseSecret = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const telegramChannel = Deno.env.get("TELEGRAM_CHANNEL_ID") || "@PlayVaultOfficial";
const db = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function safeString(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function safeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 10).map((x) => safeString(x, 180)).filter(Boolean);
}
function equalSecret(a: string, b: string): boolean {
  const aa = new TextEncoder().encode(a);
  const bb = new TextEncoder().encode(b);
  let diff = aa.length ^ bb.length;
  for (let i = 0; i < Math.max(aa.length, bb.length); i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}
function makeMessage(r: {version:string;title:string;summary:string;visual_changes:string[];features_added:string[];features_removed:string[];bug_fixes:string[]}): string {
  const lines = [
    "🎮 تغییرات تازهٔ PlayVault",
    "نسخه: " + r.version,
    "",
    "📌 خلاصهٔ ساده",
    r.summary,
    "",
    r.title,
  ];
  const sections: [string, string[]][] = [
    ["🎨 چه چیزی در ظاهر سایت تغییر کرده؟", r.visual_changes],
    ["✨ چه قابلیت یا امکان تازه‌ای اضافه یا بهتر شده؟", r.features_added],
    ["🛠 چه مشکلی برطرف شده؟", r.bug_fixes],
    ["➖ چه چیزی حذف شده؟", r.features_removed],
  ];
  for (const [heading, items] of sections) {
    if (items.length) lines.push("", heading, ...items.map((x) => "• " + x));
  }
  lines.push(
    "",
    "اگر انجام کاری از طرف شما لازم باشد، باید در خلاصهٔ بالا روشن گفته شده باشد.",
    "",
    "✦ PLAYVAULT GROUP",
    "تیم سازندهٔ PlayVault",
    "🌐 https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/"
  );
  return lines.join("\n").slice(0, 3900);
}
async function telegramSend(chatId: string | number, text: string): Promise<boolean> {
  if (!telegramToken) return false;
  try {
    const response = await fetch("https://api.telegram.org/bot" + telegramToken + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    });
    const data = await response.json().catch(() => null);
    return response.ok && data?.ok === true;
  } catch {
    return false;
  }
}

async function sendExpoPush(token: string, version: string): Promise<boolean> {
  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Accept": "application/json", "Accept-encoding": "gzip, deflate", "Content-Type": "application/json" },
      body: JSON.stringify({
        to: token,
        title: "خبر خبر 🎉🎮",
        body: "نسخه جدید اپلیکیشن PlayVault رسید! 🚀\\nنسخه " + version + "\\nبرای دانلود زودتر وارد برنامه شو. ✨🔥",
        sound: "default",
        priority: "high",
        channelId: "playvault-updates",
        ttl: 86400,
        data: { type: "app_update", version, route: "app-update" }
      })
    });
    const data = await response.json().catch(() => null);
    return response.ok && data?.data?.status === "ok";
  } catch {
    return false;
  }
}

async function sendLedgerItem(eventKey: string, destination: string, recipient: string, message: string, pushVersion?: string): Promise<boolean> {
  const { data: existing, error: readError } = await db!.from("pv32_release_deliveries")
    .select("status,attempts")
    .eq("event_key", eventKey)
    .eq("destination", destination)
    .eq("recipient", recipient)
    .maybeSingle();
  if (readError) return false;
  if (existing?.status === "sent") return true;

  const { error: ledgerError } = await db!.from("pv32_release_deliveries").upsert({
    event_key: eventKey, destination, recipient, status: "pending"
  }, { onConflict: "event_key,destination,recipient", ignoreDuplicates: true });
  if (ledgerError) return false;

  const ok = destination === "expo_push" ? await sendExpoPush(recipient, pushVersion ?? "جدید") : await telegramSend(recipient, message);
  await db!.from("pv32_release_deliveries").update({
    status: ok ? "sent" : "failed",
    attempts: Number(existing?.attempts ?? 0) + 1,
    last_error: ok ? null : "telegram_delivery_failed",
    updated_at: new Date().toISOString()
  }).eq("event_key", eventKey).eq("destination", destination).eq("recipient", recipient);
  return ok;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!db || !releaseSecret) return json({ ok: false, error: "release_service_not_configured" }, 503);
  const supplied = req.headers.get("x-playvault-release-secret") ?? "";
  if (!equalSecret(supplied, releaseSecret)) return json({ ok: false, error: "unauthorized" }, 401);
  const { data: emergencyMode, error: emergencyModeError } = await db!.rpc("pv_emergency_public_status");
  if (emergencyModeError) return json({ ok: false, error: "emergency_mode_check_failed" }, 503);
  if (emergencyMode?.safe_mode) return json({ ok: false, paused: true, error: "safe_mode_active" }, 423);

  let payload: any;
  try { payload = await req.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
  const version = safeString(payload?.version, 40);
  const title = safeString(payload?.title, 120);
  const summary = safeString(payload?.summary, 400);
  const visual_changes = safeList(payload?.visual_changes);
  const features_added = safeList(payload?.features_added);
  const features_removed = safeList(payload?.features_removed);
  const bug_fixes = safeList(payload?.bug_fixes);
  if (!/^[A-Za-z0-9][A-Za-z0-9._+-]{0,39}$/.test(version) || !title ||
      (!summary && !visual_changes.length && !features_added.length && !features_removed.length && !bug_fixes.length)) {
    return json({ ok: false, error: "invalid_release_manifest" }, 400);
  }

  const release = { version, title, summary, visual_changes, features_added, features_removed, bug_fixes };
  let { data: saved, error: readError } = await db.from("pv32_releases").select("*").eq("version", version).maybeSingle();
  if (readError) return json({ ok: false, error: "release_record_read_failed" }, 500);

  const retriedExistingRelease = Boolean(saved);
  if (saved) {
    const same = saved.title === title && saved.summary === summary &&
      JSON.stringify(saved.visual_changes ?? []) === JSON.stringify(visual_changes) &&
      JSON.stringify(saved.features_added ?? []) === JSON.stringify(features_added) &&
      JSON.stringify(saved.features_removed ?? []) === JSON.stringify(features_removed) &&
      JSON.stringify(saved.bug_fixes ?? []) === JSON.stringify(bug_fixes);
    if (!same) return json({ ok: false, error: "release_tag_manifest_mismatch" }, 409);
  } else {
    const { error: insertError } = await db.from("pv32_releases").insert(release);
    if (insertError && insertError.code !== "23505") {
      console.error("release_record_insert_failed", insertError.code);
      return json({ ok: false, error: "release_record_failed" }, 500);
    }
    const reread = await db.from("pv32_releases").select("*").eq("version", version).maybeSingle();
    saved = reread.data;
    if (reread.error || !saved) return json({ ok: false, error: "release_record_read_failed" }, 500);
  }

  const noticeBody = makeMessage(release);
  const eventKey = "release:" + version;
  const errors: string[] = [];
  let siteCount = Number(saved.site_notifications_sent ?? 0);

  const { data: prepared, error: prepareError } = await db.rpc("pv_prepare_playvault_broadcast", {
    p_title: "🎮 نسخه جدید PlayVault " + version,
    p_body: noticeBody,
    p_event_key: eventKey,
    p_send_site: true,
    p_send_bot: true,
  });

  if (prepareError) {
    errors.push("broadcast_prepare_failed");
  } else {
    const newlyInserted = Number(prepared?.site_notifications_inserted ?? 0);
    siteCount = Math.max(siteCount, newlyInserted);
    const siteRows = await db.from("pv21_notifications")
      .select("id", { count: "exact", head: true })
      .like("idempotency_key", eventKey + ":%");
    if (siteRows.count !== null) siteCount = siteRows.count;
    const chatIds: (string | number)[] = Array.isArray(prepared?.telegram_chat_ids) ? prepared.telegram_chat_ids : [];
    for (let i = 0; i < chatIds.length; i += 15) {
      const results = await Promise.all(chatIds.slice(i, i + 15).map((chatId) =>
        sendLedgerItem(eventKey, "telegram_private", String(chatId), noticeBody)
      ));
      if (results.some((ok) => !ok)) errors.push("some_private_telegram_messages_failed");
    }
  }

  const { data: pushRows, error: pushReadError } = await db.from("pv_push_tokens")
    .select("expo_push_token")
    .eq("enabled", true)
    .eq("platform", "android")
    .limit(5000);
  let pushSent = 0;
  if (pushReadError) {
    errors.push("push_token_read_failed");
  } else {
    const tokens: string[] = (pushRows ?? []).map((row: {expo_push_token:string}) => row.expo_push_token);
    for (let i = 0; i < tokens.length; i += 50) {
      const results = await Promise.all(tokens.slice(i, i + 50).map((token) =>
        sendLedgerItem(eventKey, "expo_push", token, noticeBody, version)
      ));
      pushSent += results.filter(Boolean).length;
      if (results.some((ok) => !ok)) errors.push("some_android_push_notifications_failed");
    }
  }

  const channelOk = await sendLedgerItem(eventKey, "telegram_channel", telegramChannel, noticeBody);
  if (!channelOk) errors.push("telegram_channel_send_failed_check_bot_admin_permission");

  const privateRows = await db.from("pv32_release_deliveries").select("recipient", { count: "exact", head: true })
    .eq("event_key", eventKey).eq("destination", "telegram_private").eq("status", "sent");
  const privateSent = Number(privateRows.count ?? 0);
  const channelRows = await db.from("pv32_release_deliveries").select("status")
    .eq("event_key", eventKey).eq("destination", "telegram_channel").eq("recipient", telegramChannel).maybeSingle();
  const channelSent = channelRows.data?.status === "sent";

  await db.from("pv32_releases").update({
    site_notifications_sent: siteCount,
    telegram_messages_sent: privateSent,
    push_notifications_sent: pushSent,
    channel_message_sent: channelSent,
    delivery_errors: errors,
  }).eq("version", version);

  return json({
    ok: errors.length === 0,
    version,
    retried_existing_release: retriedExistingRelease,
    site_notifications_sent: siteCount,
    telegram_messages_sent: privateSent,
    push_notifications_sent: pushSent,
    channel_message_sent: channelSent,
    errors,
  }, errors.length ? 207 : 200);
});