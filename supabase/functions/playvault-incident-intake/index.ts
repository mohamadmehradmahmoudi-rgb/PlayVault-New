import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const PROJECT_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RELEASE_SECRET = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const db = PROJECT_URL && SERVICE ? createClient(PROJECT_URL, SERVICE, {
  auth: { persistSession: false, autoRefreshToken: false }
}) : null;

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

async function authorized(supplied: string): Promise<boolean> {
  if (RELEASE_SECRET && equalSecret(supplied, RELEASE_SECRET)) return true;
  if (!db || !supplied) return false;
  const { data, error } = await db.rpc("pv_verify_security_alert_secret", { p_supplied: supplied });
  return !error && data === true;
}

function safeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
}

function safeEvidence(value: unknown): Record<string, string | number | boolean | null> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const allowed = new Set(["rule_id", "rule_name", "path_category", "country_code", "asn", "edge_action", "request_count", "window_seconds", "correlation_id", "source"]);
  const out: Record<string, string | number | boolean | null> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>).slice(0, 20)) {
    if (!allowed.has(key)) continue;
    if (typeof val === "string") out[key] = safeText(val, 180);
    else if (typeof val === "number" && Number.isFinite(val)) out[key] = val;
    else if (typeof val === "boolean" || val === null) out[key] = val;
  }
  return out;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!db) return reply({ ok: false, error: "service_unavailable" }, 503);

  const supplied = req.headers.get("x-playvault-release-secret") ?? "";
  if (!(await authorized(supplied))) return reply({ ok: false, error: "unauthorized" }, 401);

  const rawLength = Number(req.headers.get("content-length") ?? "0");
  if (rawLength > 8192) return reply({ ok: false, error: "payload_too_large" }, 413);

  let payload: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 8192) return reply({ ok: false, error: "payload_too_large" }, 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
    payload = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  const severity = ["low", "medium", "high", "critical"].includes(String(payload.severity))
    ? String(payload.severity) : "medium";
  const eventType = safeText(payload.event_type, 64) || "suspicious_activity";
  const summary = safeText(payload.summary, 800);
  if (!summary) return reply({ ok: false, error: "summary_required" }, 400);

  const cfIp = safeText(req.headers.get("cf-connecting-ip"), 100);
  const realIp = safeText(req.headers.get("x-real-ip"), 100);
  const forwarded = safeText(req.headers.get("x-forwarded-for"), 300);
  const ipCandidate = cfIp || realIp || (forwarded ? forwarded.split(",")[0].trim() : "");
  const ipHeaderSource = cfIp ? "cf-connecting-ip" : realIp ? "x-real-ip" : forwarded ? "x-forwarded-for" : "not-provided";
  const requestUrl = new URL(req.url);
  const requestPath = safeText(payload.request_path, 240) || requestUrl.pathname;
  const userAgent = safeText(req.headers.get("user-agent") ?? payload.user_agent, 512);
  const acceptLanguage = safeText(req.headers.get("accept-language") ?? payload.accept_language, 128);
  const requestId = safeText(req.headers.get("x-request-id") ?? req.headers.get("cf-ray") ?? payload.request_id, 128);
  const evidence = safeEvidence(payload.evidence);

  const { data: insertedRows, error } = await db.rpc("pv_record_security_incident", {
    p_event_type: eventType,
    p_severity: severity,
    p_source_ip: ipCandidate,
    p_ip_header_source: ipHeaderSource,
    p_user_agent: userAgent,
    p_accept_language: acceptLanguage,
    p_http_method: safeText(payload.http_method, 16) || req.method,
    p_request_path: requestPath,
    p_request_id: requestId,
    p_summary: summary,
    p_evidence: evidence
  });
  const inserted = Array.isArray(insertedRows) ? insertedRows[0] : insertedRows;

  if (error || !inserted?.id) {
    console.error("incident_record_failed", error?.code ?? "unknown");
    return reply({ ok: false, error: "incident_record_failed" }, 500);
  }

  const riskScore = Number(payload.risk_score);
  const targetUserId = typeof payload.target_user_id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.target_user_id)
      ? payload.target_user_id : null;

  if (Number.isFinite(riskScore) && riskScore >= 85) {
    const { data: emergency, error: emergencyError } = await db.rpc("pv_emergency_create_incident", {
      p_target_user_id: targetUserId,
      p_risk_score: Math.min(100, Math.max(85, Math.round(riskScore))),
      p_reason: summary,
      p_recommendation: safeText(payload.recommendation, 1200),
      p_evidence: evidence
    });
    if (emergencyError) {
      console.error("emergency_incident_dispatch_failed", emergencyError.code ?? "unknown");
      return reply({ ok: false, error: "emergency_incident_dispatch_failed", incident_id: inserted.id }, 500);
    }
    return reply({
      ok: true,
      incident_id: inserted.id,
      emergency_incident_id: emergency?.incident_id ?? null,
      target_alert_enabled: emergency?.target_alert_enabled === true,
      admin_alert: "private_admin_panel_only",
      telegram_sent: false,
      recorded_at: inserted.occurred_at
    }, 201);
  }

  let adminAlert = "not_sent";
  if (severity === "high" || severity === "critical") {
    const eventKey = "incident-" + String(inserted.id).replaceAll("-", "");
    try {
      const alertResponse = await fetch(PROJECT_URL + "/functions/v1/playvault-security-alert", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-playvault-release-secret": supplied
        },
        body: JSON.stringify({
          event_key: eventKey,
          source: "incident-intake",
          title: severity === "critical" ? "رخداد امنیتی بحرانی PlayVault" : "رخداد امنیتی مهم PlayVault",
          summary: summary.slice(0, 1000)
        })
      });
      adminAlert = alertResponse.ok ? "sent" : "failed";
    } catch {
      adminAlert = "failed";
    }
  }

  return reply({
    ok: true,
    incident_id: inserted.id,
    recorded_at: inserted.occurred_at,
    admin_alert: adminAlert,
    note: "IP data is a proxy-provided candidate and does not establish a person's identity or precise location."
  }, 201);
});