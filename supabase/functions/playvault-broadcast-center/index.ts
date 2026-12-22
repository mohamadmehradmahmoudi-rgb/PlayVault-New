import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL") || Deno.env.get("URL") || "";
const defaultSecretKey = (() => { try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}")?.default ?? ""; } catch { return ""; } })();
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || defaultSecretKey || "";
const defaultPublishableKey = (() => { try { return JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}")?.default ?? ""; } catch { return ""; } })();
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_ANON") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || defaultPublishableKey || "";
const SECRET = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const CHANNEL = Deno.env.get("TELEGRAM_CHANNEL_ID") || "@PlayVaultOfficial";
const ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";
const SITE_URL = "https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/";
const adminDb = URL && SERVICE ? createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
const authDb = URL && ANON ? createClient(URL, ANON, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
const headers = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": ORIGIN,
  "access-control-allow-headers": "authorization, apikey, x-client-info, content-type, x-playvault-release-secret",
  "access-control-allow-methods": "POST, OPTIONS",
  "vary": "Origin",
  "cache-control": "no-store"
};
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });
const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
function equalSecret(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}
async function telegramSend(chatId: string | number, text: string) {
  if (!BOT_TOKEN) return false;
  try {
    const r = await fetch("https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true })
    });
    const data = await r.json().catch(() => null);
    return r.ok && data?.ok === true;
  } catch { return false; }
}
async function sendLedgerItem(eventKey: string, destination: string, recipient: string, message: string): Promise<boolean> {
  const { data: existing, error: readError } = await adminDb!.from("pv32_release_deliveries")
    .select("status,attempts")
    .eq("event_key",eventKey).eq("destination",destination).eq("recipient",recipient)
    .maybeSingle();
  if (readError) return false;
  if (existing?.status === "sent") return true;

  const { error: ledgerError } = await adminDb!.from("pv32_release_deliveries").upsert({
    event_key:eventKey,destination,recipient,status:"pending"
  },{onConflict:"event_key,destination,recipient",ignoreDuplicates:true});
  if (ledgerError) return false;

  const ok = await telegramSend(recipient,message);
  const { error: finishError } = await adminDb!.from("pv32_release_deliveries").update({
    status:ok?"sent":"failed",
    attempts:Number(existing?.attempts??0)+1,
    last_error:ok?null:"telegram_delivery_failed",
    updated_at:new Date().toISOString()
  }).eq("event_key",eventKey).eq("destination",destination).eq("recipient",recipient);
  return ok && !finishError;
}

async function sendToTargets(title: string, body: string, key: string, targets: {site:boolean;bot:boolean;channel:boolean}) {
  if (!adminDb) throw new Error("service_unavailable");
  const { data: prepared, error } = await adminDb.rpc("pv_prepare_playvault_broadcast", {
    p_title:title,p_body:body,p_event_key:key,
    p_send_site:targets.site,p_send_bot:targets.bot
  });
  if (error) throw new Error("broadcast_prepare_failed");

  const chats: (string|number)[] = Array.isArray(prepared?.telegram_chat_ids)?prepared.telegram_chat_ids:[];
  const telegramSignature = "✦ ━━━━━━━━━━━━━ ✦\\n       PLAYVAULT GROUP\\n✦ ━━━━━━━━━━━━━ ✦";
  const telegramText = title + "\\n\\n" + body + "\\n\\n" + telegramSignature + "\\n\\n🌐 " + SITE_URL;
  let privateSent=0,privateFailed=0,channelSent:boolean|null=null;
  const warnings:string[]=[];

  if (targets.bot && chats.length===0) warnings.push("no_active_bot_subscribers");
  for(let i=0;i<chats.length;i+=15){
    const results=await Promise.all(chats.slice(i,i+15).map(id=>
      sendLedgerItem(key,"telegram_private",String(id),telegramText)
    ));
    privateSent+=results.filter(Boolean).length;
    privateFailed+=results.filter(x=>!x).length;
  }
  if(targets.channel){
    channelSent=await sendLedgerItem(key,"telegram_channel",CHANNEL,telegramText);
  }

  let siteCount:number|null=null;
  if(targets.site){
    const siteRows=await adminDb.from("pv21_notifications")
      .select("id",{count:"exact",head:true})
      .like("idempotency_key",key+":%");
    siteCount=siteRows.count??Number(prepared?.site_notifications_inserted??0);
  }

  return {
    site_notifications_sent:siteCount,
    telegram_private_messages_attempted:targets.bot?chats.length:null,
    telegram_private_messages_sent:targets.bot?privateSent:null,
    telegram_private_messages_failed:targets.bot?privateFailed:null,
    channel_message_sent:channelSent,
    warnings
  };
}
async function requireAdmin(req: Request) {
  if (!authDb || !adminDb) throw new Error("service_unavailable");
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new Error("unauthorized");
  const { data, error } = await authDb.auth.getUser(token);
  if (error || !data.user) throw new Error("unauthorized");
  // Verify a fresh password step-up recorded for this exact authenticated session.
  const userDb = createClient(URL, ANON, {
    global: { headers: { Authorization: "Bearer " + token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: stepupValid, error: stepupError } = await userDb.rpc("pv_sensitive_stepup_valid");
  if (stepupError || stepupValid !== true) throw new Error("mfa_required");
  const { data: member, error: memberError } = await adminDb.from("pv22_admins")
    .select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (memberError) throw new Error("admin_check_failed");
  if (!member) throw new Error("forbidden");
  const { data: emergencyMode, error: emergencyModeError } = await adminDb.rpc("pv_emergency_public_status");
  if (emergencyModeError) throw new Error("emergency_mode_check_failed");
  if (emergencyMode?.safe_mode) {
    const { data: ownerMembership, error: ownerError } = await adminDb
      .from("pv22_owners").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (ownerError) throw new Error("emergency_owner_check_failed");
    if (!ownerMembership) throw new Error("safe_mode_owner_only");
  }
  return data.user;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return reply({ok:false,error:"method_not_allowed"},405);
  const origin = req.headers.get("origin");
  if (origin && origin !== ORIGIN) return reply({ok:false,error:"forbidden_origin"},403);
  if (!adminDb) return reply({ok:false,error:"service_unavailable"},503);

  const isSecurityEvent = req.headers.has("x-playvault-release-secret");
  try {
    const payload = await req.json();
    if (isSecurityEvent) {
      if (!SECRET || !equalSecret(req.headers.get("x-playvault-release-secret") ?? "", SECRET))
        return reply({ok:false,error:"unauthorized"},401);
      const eventKey = clean(payload?.event_key,120);
      const source = clean(payload?.source,80) || "github-actions";
      const title = clean(payload?.title,140);
      const summary = clean(payload?.summary,1200);
      if (!/^[A-Za-z0-9._:-]{12,150}$/.test(eventKey) || !title || !summary)
        return reply({ok:false,error:"invalid_security_event"},400);

      const { error: eventError } = await adminDb.from("pv_security_alert_events")
        .insert({event_key:eventKey,source,title,summary,delivery_status:"pending"});
      if (eventError && eventError.code !== "23505")
        return reply({ok:false,error:"security_event_record_failed"},500);

      const { data, error } = await adminDb.rpc("pv_prepare_playvault_security_alert",{p_event_key:eventKey});
      if (error) return reply({ok:false,error:"security_alert_prepare_failed"},500);
      if (!data?.claimed) return reply({ok:true,duplicate:true,event_key:eventKey});
      const admins = Number(data.admins_notified ?? 0);
      if (admins < 1) {
        await adminDb.from("pv_security_alert_events")
          .update({delivery_status:"failed",last_error:"no_admin_recipients"}).eq("event_key",eventKey);
        return reply({ok:false,error:"no_admin_recipients"},503);
      }
      return reply({
        ok:true,event_key:eventKey,admins_notified:admins,
        destination:"admin_site_notifications",
        configuration_warnings:["Telegram administrator DM is handled separately by playvault-security-alert"]
      });
    }

    const manager = await requireAdmin(req);
    const title = clean(payload?.title,140);
    const body = clean(payload?.body,3500);
    const targets = {
      site: payload?.targets?.site === true,
      bot: payload?.targets?.bot === true,
      channel: payload?.targets?.channel === true
    };
    if (!title || !body || !Object.values(targets).some(Boolean) || payload?.confirm !== true)
      return reply({ok:false,error:"invalid_broadcast_or_confirmation"},400);

    const requestId = clean(payload?.request_id, 64);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))
      return reply({ok:false,error:"invalid_request_id"},400);
    const eventKey = "manual:" + requestId;
    const result = await sendToTargets(title,body,eventKey,targets);
    const errors: string[] = [];
    if (targets.bot && Number(result.telegram_private_messages_failed ?? 0) > 0) errors.push("some_private_telegram_messages_failed");
    if (targets.channel && result.channel_message_sent !== true) errors.push("telegram_channel_send_failed");
    if (result.warnings.length) errors.push(...result.warnings);

    const auditKey = "broadcast:" + eventKey;
    const { data: priorAudit, error: auditReadError } = await adminDb.from("pv22_admin_audit_log")
      .select("id").eq("idempotency_key",auditKey).maybeSingle();
    if (auditReadError) {
      errors.push("admin_audit_log_check_failed");
    } else if (!priorAudit) {
      const { error: auditError } = await adminDb.from("pv22_admin_audit_log").insert({
        admin_id:manager.id, action:"broadcast_announcement",
        target_type:"broadcast", target_id:eventKey, reason:title,
        idempotency_key:auditKey,
        details:{targets,...result,errors}
      });
      if (auditError) errors.push("admin_audit_log_failed");
    }

    return reply({ok:errors.length===0,event_key:eventKey,...result,errors},errors.length?207:200);
  } catch (e) {
    const message = e instanceof Error ? e.message : "internal_error";
    const status = message==="unauthorized"?401:(message==="forbidden"||message==="mfa_required")?403:500;
    return reply({ok:false,error:message==="mfa_required"?"mfa_required":status===401?"unauthorized":status===403?"forbidden":message},status);
  }
});