import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const RELEASE_SECRET = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const ADMIN_CHAT = Deno.env.get("TELEGRAM_ADMIN_CHAT_ID") ?? "";
const db = URL && SERVICE ? createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } }) : null;

const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

function equalSecret(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

async function authorized(supplied: string, authorization: string): Promise<boolean> {
  if (RELEASE_SECRET && equalSecret(supplied, RELEASE_SECRET)) return true;
  if (db && supplied) {
    const { data, error } = await db.rpc("pv_verify_security_alert_secret", { p_supplied: supplied });
    if (!error && data === true) return true;
  }
  // Manual Safe Mode alerts may be submitted by the authenticated owner after MFA step-up.
  const bearer = authorization.match(/^Bearer\s+(.+)$/i)?.[1] ?? "";
  const parts = bearer.split(".");
  if (!URL || !ANON || !db || parts.length !== 3) return false;
  try {
    const encodedPayload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const paddedPayload = encodedPayload.padEnd(Math.ceil(encodedPayload.length / 4) * 4, "=");
    const payload = JSON.parse(atob(paddedPayload));
    if (payload.aal !== "aal2") return false;
    const userClient = createClient(URL, ANON, {
      global: { headers: { Authorization: "Bearer " + bearer } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: auth, error: authError } = await userClient.auth.getUser();
    if (authError || !auth.user) return false;
    const { data: owner, error: ownerError } = await db.from("pv22_owners")
      .select("user_id").eq("user_id", auth.user.id).maybeSingle();
    return !ownerError && !!owner;
  } catch {
    return false;
  }
}

async function telegramAdminSend(message: string): Promise<boolean> {
  if (!BOT_TOKEN || !ADMIN_CHAT) return false;
  try {
    const response = await fetch("https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: ADMIN_CHAT, text: message, disable_web_page_preview: true })
    });
    const data = await response.json().catch(() => null);
    return response.ok && data?.ok === true;
  } catch {
    return false;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!db) return reply({ ok: false, error: "service_unavailable" }, 503);

  const supplied = req.headers.get("x-playvault-release-secret") ?? "";
  if (!(await authorized(supplied, req.headers.get("authorization") ?? ""))) return reply({ ok: false, error: "unauthorized" }, 401);

  let payload: any;
  try { payload = await req.json(); } catch { return reply({ ok: false, error: "invalid_json" }, 400); }

  const eventKey = typeof payload?.event_key === "string" ? payload.event_key.trim() : "";
  const source = typeof payload?.source === "string" ? payload.source.trim().slice(0, 80) : "database-security-event";
  let title = typeof payload?.title === "string" ? payload.title.trim().slice(0, 140) : "";
  let summary = typeof payload?.summary === "string" ? payload.summary.trim().slice(0, 1200) : "";
  const targetUserId = typeof payload?.target_user_id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.target_user_id)
    ? payload.target_user_id : null;
  const targetRole = ["owner", "admin"].includes(String(payload?.target_role ?? "").toLowerCase())
    ? String(payload.target_role).toLowerCase() : null;
  const riskScore = Number.isInteger(payload?.risk_score) && payload.risk_score >= 0 && payload.risk_score <= 100 ? payload.risk_score : null;
  const confidenceScore = Number.isInteger(payload?.confidence_score) && payload.confidence_score >= 0 && payload.confidence_score <= 100 ? payload.confidence_score : null;
  const evidence = payload?.evidence && typeof payload.evidence === "object" && !Array.isArray(payload.evidence)
    ? Object.fromEntries(Object.entries(payload.evidence).slice(0, 20).map(([k,v]) => [
        String(k).slice(0,80),
        Array.isArray(v) ? v.slice(0,12).map(x => String(x).slice(0,180)).join(", ") : String(v).slice(0,500)
      ]))
    : {};

  // Turn automation jargon into a short explanation that an owner or admin can act on.
  if (source === "github-sensitive-repository-change") {
    const reason = String(evidence.classification_reason ?? "");
    const files = String(evidence.changed_files ?? "");
    const actor = String(evidence.actor ?? "");
    const commitUrl = String(evidence.commit_url ?? "");
    let reasonFa = "یکی از بخش‌های مهم و حساس پروژه تغییر کرده است.";
    if (/authentication|authorization|session|input-security/i.test(reason)) {
      reasonFa = "کد مربوط به ورود، تأیید هویت یا کنترل دسترسی تغییر کرده است.";
    } else if (/Database migration|SQL access-control/i.test(reason)) {
      reasonFa = "قوانین ذخیره‌سازی اطلاعات یا سطح دسترسی به داده‌ها تغییر کرده است.";
    } else if (/GitHub Actions|security configuration/i.test(reason)) {
      reasonFa = "تنظیمات اجرای خودکار و محافظت از مخزن تغییر کرده است.";
    } else if (/Dependency manifest/i.test(reason)) {
      reasonFa = "فهرست کتابخانه‌ها و وابستگی‌های پروژه تغییر کرده است.";
    } else if (/Security policy/i.test(reason)) {
      reasonFa = "قوانین و دستورالعمل‌های امنیتی پروژه تغییر کرده است.";
    }
    title = "🔐 تغییر مهمی در بخش حساس PlayVault ثبت شد";
    summary = [
      "چه اتفاقی افتاده؟ در مخزن اصلی PlayVault یک تغییر مهم ثبت شده است.",
      "دلیل اعلام: " + reasonFa,
      "این پیام به معنی حمله یا نفوذ نیست؛ فقط می‌گوید تغییری انجام شده که باید قابل‌پیگیری باشد.",
      "چه کاری لازم است؟ اگر این تغییر را خودتان انجام داده‌اید، نتیجهٔ آزمون‌های خودکار را بررسی کنید. اگر آن را نمی‌شناسید، جزئیات تغییر را بازبینی کنید.",
      files ? "فایل‌های مرتبط: " + files : "",
      actor ? "ثبت‌کنندهٔ تغییر: " + actor : "",
      commitUrl ? "مشاهدهٔ جزئیات تغییر: " + commitUrl : ""
    ].filter(Boolean).join("\n\n").slice(0,1200);
  } else if (source === "github-actions-failure") {
    const workflowName = String(evidence.workflow_name ?? "یکی از بررسی‌های خودکار PlayVault");
    const runUrl = String(evidence.run_url ?? "");
    title = "⚠️ یکی از بررسی‌های خودکار PlayVault کامل نشد";
    summary = [
      "چه اتفاقی افتاده؟ بررسی خودکار «" + workflowName + "» با موفقیت تمام نشده است.",
      "این یعنی چه؟ فقط یعنی آن بررسی نتوانسته کارش را کامل کند؛ به‌تنهایی نشانهٔ حمله یا خراب‌شدن سایت نیست.",
      "چه کاری لازم است؟ گزارش اجرا را باز کنید و اولین مرحلهٔ ناموفق را بررسی کنید. تا روشن‌شدن علت، انتشار یا ارسال مشابه را دوباره اجرا نکنید.",
      runUrl ? "گزارش کامل: " + runUrl : ""
    ].filter(Boolean).join("\n\n").slice(0,1200);
  }

  if (!/^[A-Za-z0-9._:-]{12,150}$/.test(eventKey) || !title || !summary) {
    return reply({ ok: false, error: "invalid_security_event" }, 400);
  }

  const { error: insertError } = await db.from("pv_security_alert_events").upsert({
    event_key: eventKey, source, title, summary, delivery_status: "pending",
    target_user_id: targetUserId, target_role: targetRole,
    risk_score: riskScore, confidence_score: confidenceScore, evidence
  }, { onConflict: "event_key", ignoreDuplicates: true });
  if (insertError && insertError.code !== "23505") {
    console.error("security_event_record_failed", insertError.code);
    return reply({ ok: false, error: "security_event_record_failed" }, 500);
  }

  const { data, error } = await db.rpc("pv_prepare_playvault_security_alert", { p_event_key: eventKey });
  if (error) {
    console.error("security_alert_prepare_failed", error.message);
    return reply({ ok: false, error: "security_alert_prepare_failed" }, 500);
  }
  if (!data?.claimed) return reply({ ok: true, duplicate: true, event_key: eventKey });

  const notified = Number(data.admins_notified ?? 0);
  if (notified < 1) {
    await db.from("pv_security_alert_events")
      .update({ delivery_status: "failed", last_error: "no_admin_recipients" })
      .eq("event_key", eventKey);
    return reply({ ok: false, error: "no_admin_recipients", event_key: eventKey }, 503);
  }

  const telegramConfigured = Boolean(BOT_TOKEN && ADMIN_CHAT);
  const telegramMessage = "🛡️ هشدار امنیتی PlayVault\n\n" + String(data.title ?? title) +
    "\n\n" + String(data.summary ?? summary) +
    (data.target_role ? "\n\nحساب هدف: " + String(data.target_role) : "") +
    (data.risk_score !== null && data.risk_score !== undefined ? "\nامتیاز خطر تخمینی: " + String(data.risk_score) + "%" : "") +
    (data.confidence_score !== null && data.confidence_score !== undefined ? "\nاطمینان ارزیابی: " + String(data.confidence_score) + "%" : "") +
    (data.evidence ? "\nشواهد: " + JSON.stringify(data.evidence).slice(0,700) : "") +
    "\n\nاین گزارش خصوصی برای مالک و مدیران است.";
  const telegramSent = telegramConfigured ? await telegramAdminSend(telegramMessage) : false;
  const deliveryFailed = !telegramConfigured || !telegramSent;

  const { error: finishError } = await db.from("pv_security_alert_events")
    .update({
      delivery_status: deliveryFailed ? "failed" : "sent",
      processed_at: new Date().toISOString(),
      last_error: deliveryFailed ? (telegramConfigured ? "telegram_admin_delivery_failed" : "telegram_admin_not_configured") : null
    })
    .eq("event_key", eventKey);
  if (finishError) {
    console.error("security_alert_finalize_failed", finishError.message);
    return reply({ ok: false, error: "security_alert_finalize_failed", admins_notified: notified }, 500);
  }

  return reply({
    ok: !deliveryFailed,
    event_key: eventKey,
    admins_notified: notified,
    telegram_admin_sent: telegramConfigured && telegramSent,
    configuration_warnings: telegramConfigured ? [] : ["TELEGRAM_ADMIN_CHAT_ID_or_bot_token_not_configured"],
    destination: "admin_site_notifications"
  }, deliveryFailed ? 207 : 200);
});