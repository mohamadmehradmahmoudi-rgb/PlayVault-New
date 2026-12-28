import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const broadcastSecret = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const telegramChannel = Deno.env.get("TELEGRAM_CHANNEL_ID") || "@PlayVaultOfficial";
const db = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

const welcomeMessage = `🎮 به PlayVault خوش آمدید!

سلام بازیکن عزیز! 🖤

به دنیای PlayVault خوش آمدی؛ جایی برای کشف بازی‌ها، آشنایی با قابلیت‌های جدید و دنبال‌کردن تازه‌ترین اتفاقات دنیای گیمینگ.

🌐 سایت رسمی:
https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/

🤖 ربات هوشمند:
https://t.me/PlayVaultAssistantBot

📢 کانال رسمی:
https://t.me/PlayVaultOfficial

از طریق ربات می‌توانی سؤال بپرسی، مشکلاتت را گزارش کنی و پیشنهادهایت را برای بهترشدن PlayVault بفرستی.

از همراهی‌ات ممنونیم؛ ماجراجویی تازه شروع شده! 🎮🖤

تیم PlayVault`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function equalSecret(a: string, b: string): boolean {
  const aa = new TextEncoder().encode(a);
  const bb = new TextEncoder().encode(b);
  let diff = aa.length ^ bb.length;
  for (let i = 0; i < Math.max(aa.length, bb.length); i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

async function telegramSend(chatId: string | number): Promise<boolean> {
  if (!telegramToken) return false;
  try {
    const response = await fetch("https://api.telegram.org/bot" + telegramToken + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: welcomeMessage, disable_web_page_preview: true }),
    });
    const data = await response.json().catch(() => null);
    return response.ok && data?.ok === true;
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!db || !broadcastSecret || !telegramToken) return json({ ok: false, error: "welcome_broadcast_not_configured" }, 503);
  const supplied = req.headers.get("x-playvault-release-secret") ?? "";
  if (!equalSecret(supplied, broadcastSecret)) return json({ ok: false, error: "unauthorized" }, 401);
  const { data: emergencyMode, error: emergencyModeError } = await db.rpc("pv_emergency_public_status");
  if (emergencyModeError) return json({ ok: false, error: "emergency_mode_check_failed" }, 503);
  if (emergencyMode?.safe_mode) return json({ ok: false, paused: true, error: "safe_mode_active" }, 423);

  let payload: any;
  try { payload = await req.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
  if (payload?.confirm !== "SEND_WELCOME") return json({ ok: false, error: "explicit_confirmation_required" }, 400);

  const { data: prepared, error: prepareError } = await db.rpc("pv_prepare_welcome_broadcast", {
    p_title: "🎮 به PlayVault خوش آمدید!",
    p_body: welcomeMessage,
  });
  if (prepareError) {
    return json({ ok: false, error: "welcome_database_prepare_failed", details: prepareError.message }, 500);
  }

  const siteCount = Number(prepared?.site_notifications_inserted ?? 0);
  const chatIds: (string | number)[] = Array.isArray(prepared?.telegram_chat_ids)
    ? prepared.telegram_chat_ids
    : [];
  let telegramCount = 0;
  const errors: string[] = [];
  for (let i = 0; i < chatIds.length; i += 15) {
    const batch = chatIds.slice(i, i + 15);
    const results = await Promise.all(batch.map((chatId) => telegramSend(chatId)));
    telegramCount += results.filter(Boolean).length;
  }

  const channelSent = await telegramSend(telegramChannel);
  if (!channelSent) errors.push("telegram_channel_send_failed_check_bot_admin_permission");

  return json({
    ok: errors.length === 0,
    site_notifications_sent: siteCount,
    telegram_private_messages_sent: telegramCount,
    channel_message_sent: channelSent,
    errors,
    note: "Run this welcome broadcast only once. Telegram private messages can reach only users who started the bot.",
  }, errors.length ? 207 : 200);
});