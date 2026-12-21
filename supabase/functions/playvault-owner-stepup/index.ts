import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
  "cache-control": "no-store"
};

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8" }
  });
}

function getSessionIdFromJwt(token: string): string | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    const sessionId = String(payload?.session_id ?? "");
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)
      ? sessionId
      : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return reply({ ok: false, error: "stepup_service_unavailable" }, 503);
  }

  const authorization = req.headers.get("authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token) return reply({ ok: false, error: "authentication_required" }, 401);

  const sessionId = getSessionIdFromJwt(token);
  if (!sessionId) return reply({ ok: false, error: "session_id_missing" }, 401);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  const password = typeof (body as any)?.password === "string" ? (body as any).password : "";
  if (!password || password.length > 256) return reply({ ok: false, error: "password_required" }, 400);

  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { data: current, error: currentError } = await authClient.auth.getUser(token);
  if (currentError || !current?.user?.id || !current.user.email) {
    return reply({ ok: false, error: "invalid_session" }, 401);
  }

  // Verify the password in an isolated client. Never return or persist this new session.
  const passwordClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { data: verified, error: passwordError } = await passwordClient.auth.signInWithPassword({
    email: current.user.email,
    password
  });
  if (passwordError || verified?.user?.id !== current.user.id) {
    return reply({ ok: false, error: "password_verification_failed" }, 401);
  }

  const service = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { data: expiresAt, error: recordError } = await service.rpc("pv_record_sensitive_stepup", {
    p_user_id: current.user.id,
    p_session_id: sessionId
  });
  if (recordError || !expiresAt) {
    console.error("stepup_record_failed", recordError?.code ?? "unknown");
    return reply({ ok: false, error: "stepup_record_failed" }, 503);
  }

  return reply({ ok: true, expires_at: expiresAt, expires_in_seconds: 600 });
});
