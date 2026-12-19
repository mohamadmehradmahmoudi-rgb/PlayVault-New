import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RELEASE_SECRET = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const db = URL && SERVICE ? createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
const ANALYZER_URL = "https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/playvault-smart-release-analyzer";

const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

function safe(value: unknown, max = 240): string {
  return typeof value === "string" ? value.replace(/[\r\n\u0000-\u001f]/g, " ").trim().slice(0, max) : "";
}
async function authorized(value: string): Promise<boolean> {
  if (!db || !value) return false;
  const { data, error } = await db.rpc("pv_verify_security_alert_secret", { p_supplied: value });
  return !error && data === true;
}
async function digest(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!db || !RELEASE_SECRET) return reply({ ok: false, error: "service_not_configured" }, 503);
  const supplied = req.headers.get("x-playvault-release-secret") ?? "";
  if (!(await authorized(supplied))) return reply({ ok: false, error: "unauthorized" }, 401);

  let payload: any;
  try { payload = await req.json(); } catch { return reply({ ok: false, error: "invalid_json" }, 400); }
  if (!Array.isArray(payload?.events) || payload.events.length < 1 || payload.events.length > 50) {
    return reply({ ok: false, error: "invalid_events_batch" }, 400);
  }
  const events = payload.events.map((event: any) => ({
    command_tag: safe(event?.command_tag, 60),
    schema_name: safe(event?.schema_name, 60),
    object_type: safe(event?.object_type, 80),
    object_identity: safe(event?.object_identity, 240),
    operation: safe(event?.operation, 30)
  })).filter((event: any) => event.command_tag && event.schema_name === "public" && event.object_identity);
  if (!events.length) return reply({ ok: true, skipped: true, reason: "no_supported_public_schema_events" });

  const fingerprint = await digest(JSON.stringify(events));
  const version = "auto-" + fingerprint.slice(0, 16);
  const diff = [
    "diff --git a/supabase/dashboard-ddl-events.sql b/supabase/dashboard-ddl-events.sql",
    "index 0000000..1111111 100644",
    "--- a/supabase/dashboard-ddl-events.sql",
    "+++ b/supabase/dashboard-ddl-events.sql",
    ...events.flatMap((event: any) => [
      "@@ -0,0 +1 @@",
      "+-- Operation: " + event.command_tag,
      "+-- Schema: " + event.schema_name,
      "+-- Object type: " + event.object_type,
      "+-- Object identity: " + event.object_identity
    ])
  ].join("\n").slice(0, 30000);

  try {
    const response = await fetch(ANALYZER_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-playvault-release-secret": RELEASE_SECRET },
      body: JSON.stringify({
        version,
        commit_message: "Supabase dashboard schema change batch",
        commit_sha: fingerprint,
        diff
      }),
      signal: AbortSignal.timeout(85000)
    });
    const result = await response.json().catch(() => null);
    return reply({
      ok: response.ok && result?.ok === true,
      source: "supabase_dashboard_ddl",
      events_received: events.length,
      analyzer: result,
      error: response.ok && result?.ok === true ? null : "analyzer_request_failed"
    }, response.ok && result?.ok === true ? 200 : 502);
  } catch {
    return reply({ ok: false, error: "analyzer_unreachable", events_received: events.length }, 502);
  }
});
