import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const CHANNEL = Deno.env.get("TELEGRAM_CHANNEL_ID") || "@PlayVaultOfficial";
const ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";

const headers = {
  "access-control-allow-origin": ORIGIN,
  "access-control-allow-headers": "authorization, apikey, x-client-info, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
  "vary": "Origin",
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers });

const isUuid = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

async function sendTelegram(text: string) {
  if (!BOT_TOKEN) return { ok: false, error: "telegram_not_configured", messageId: null };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: CHANNEL,
        text,
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data?.ok !== true) {
      return {
        ok: false,
        error: "telegram_delivery_failed",
        messageId: null,
      };
    }
    return { ok: true, error: null, messageId: Number(data?.result?.message_id) || null };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error && error.name === "AbortError" ? "telegram_timeout" : "telegram_network_error",
      messageId: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);

  const origin = req.headers.get("origin");
  if (origin && origin !== ORIGIN) return reply({ ok: false, error: "origin_not_allowed" }, 403);
  if (!URL || !ANON || !SERVICE) return reply({ ok: false, error: "service_unavailable" }, 503);

  const bearer = (req.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1];
  if (!bearer) return reply({ ok: false, error: "unauthorized" }, 401);

  const userClient = createClient(URL, ANON, {
    global: { headers: { Authorization: "Bearer " + bearer } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const service = createClient(URL, SERVICE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: authError } = await userClient.auth.getUser();
  if (authError || !userData.user) return reply({ ok: false, error: "unauthorized" }, 401);

  const { data: owner, error: ownerError } = await service
    .from("pv22_owners").select("user_id").eq("user_id", userData.user.id).maybeSingle();
  if (ownerError || !owner) return reply({ ok: false, error: "owner_only" }, 403);

  let payload: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 3000) return reply({ ok: false, error: "payload_too_large" }, 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
    payload = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  const incidentId = payload.incident_id;
  if (!isUuid(incidentId)) return reply({ ok: false, error: "invalid_incident_id" }, 400);

  const { data: before, error: contextError } = await service.rpc(
    "pv_emergency_public_broadcast_context",
    { p_incident_id: incidentId },
  );
  if (contextError || !before) return reply({ ok: false, error: "incident_not_found" }, 404);

  let approval: Record<string, unknown> | null = null;
  if (!before.public_approved_at) {
    const { data, error } = await userClient.rpc("pv_emergency_approve_and_lockdown", {
      p_incident_id: incidentId,
    });
    if (error || !data?.ok) {
      const mfaRequired=String(error?.message||"").includes("mfa_required");
      console.error("emergency_owner_approval_failed", error?.code ?? "unknown");
      return reply({ ok: false, error: mfaRequired ? "mfa_required" : "owner_approval_failed", message: mfaRequired ? "ابتدا تأیید دومرحله‌ای حساب مالک را کامل کن." : undefined }, 403);
    }
    approval = data;
  }

  const { data: claim, error: claimError } = await service.rpc(
    "pv_emergency_claim_public_broadcast",
    { p_incident_id: incidentId },
  );
  if (claimError || !claim) {
    console.error("emergency_public_broadcast_claim_failed", claimError?.code ?? "unknown");
    return reply({
      ok: false,
      site_notification_sent: Boolean(approval?.public_notice_sent),
      safe_mode_active: approval !== null || before.safe_mode_active === true,
      error: "broadcast_claim_failed",
    }, 503);
  }

  if (claim.claimed !== true) {
    if (claim.status === "sent") {
      return reply({
        ok: true,
        already_sent: true,
        site_notification_sent: Boolean(approval?.public_notice_sent),
        telegram_channel_sent: true,
        safe_mode_active: approval !== null || before.safe_mode_active === true,
        safe_mode_until: approval?.safe_mode_until ?? before.safe_mode_until,
      });
    }
    return reply({
      ok: false,
      delivery_pending: claim.status === "pending",
      attempts: claim.attempt ?? 0,
      site_notification_sent: Boolean(approval?.public_notice_sent),
      error: claim.status === "pending" ? "broadcast_already_in_progress" : "broadcast_attempts_exhausted",
    }, 409);
  }

  const safeModeActive = approval !== null || before.safe_mode_active === true;
  const safeModeUntil = approval?.safe_mode_until ?? before.safe_mode_until ?? null;
  const publicMessage = safeModeActive
    ? "🚨 هشدار امنیتی تأییدشده PlayVault\\n\\n" +
      "مالک PlayVault یک رخداد امنیتی را تأیید کرده است. برای محافظت از حساب‌ها و اطلاعات، سایت موقتاً وارد حالت امن شده است.\\n\\n" +
      "در این مدت فقط مالک دسترسی کامل به بخش‌های سایت دارد. اطلاعات کاربران حذف نشده و پس از پایان بازهٔ پنج‌ساعته، دسترسی عادی به‌صورت خودکار بازمی‌گردد.\\n\\n" +
      "لطفاً رمز عبور، کد ورود یا توکن حساب خود را در اختیار هیچ‌کس قرار ندهید.\\n\\n" +
      "🌐 PlayVault: " + ORIGIN + "/PlayVault-New/"
    : "ℹ️ اطلاعیه امنیتی PlayVault\\n\\n" +
      "مالک PlayVault یک رخداد امنیتی را بررسی و تأیید کرده است. بازهٔ پنج‌ساعتهٔ حالت امن به پایان رسیده و دسترسی عادی سایت به‌صورت خودکار بازگشته است. اطلاعات کاربران حذف نشده‌اند.\\n\\n" +
      "لطفاً رمز عبور، کد ورود یا توکن حساب خود را در اختیار هیچ‌کس قرار ندهید.\\n\\n" +
      "🌐 PlayVault: " + ORIGIN + "/PlayVault-New/";

  const telegram = await sendTelegram(publicMessage);
  const { error: finishError } = await service.rpc("pv_emergency_finish_public_broadcast", {
    p_incident_id: incidentId,
    p_status: telegram.ok ? "sent" : "failed",
    p_telegram_message_id: telegram.messageId,
    p_error: telegram.error,
  });

  if (finishError) console.error("emergency_public_broadcast_status_save_failed", finishError.code ?? "unknown");

  return reply({
    ok: telegram.ok,
    site_notification_sent: Boolean(approval?.public_notice_sent) || Boolean(before.public_approved_at),
    telegram_channel_sent: telegram.ok,
    safe_mode_active: safeModeActive,
    safe_mode_until: safeModeUntil,
    attempts: claim.attempt ?? 1,
    error: telegram.ok ? null : telegram.error,
    note: telegram.ok
      ? "The owner-approved notice was sent to the site and official Telegram channel."
      : safeModeActive ? "Safe Mode and site notifications are active; Telegram delivery can be retried from the owner panel." : "The five-hour Safe Mode window has ended; the public Telegram notice can still be retried from the owner panel.",
  });
});
