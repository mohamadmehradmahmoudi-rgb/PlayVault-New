import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const OWNER_USER_ID = "db85d083-7359-4166-8916-a9237345dc58";
const FACTOR_NAME = "PlayVault Admin Authenticator";
const ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";

const corsHeaders = {
  "access-control-allow-origin": ORIGIN,
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
  "cache-control": "no-store",
  "vary": "Origin"
};

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8" }
  });
}

function isTargetFactor(factor: any) {
  const name = String(factor?.friendly_name ?? "").trim().toLowerCase();
  return factor?.factor_type === "totp" && name === FACTOR_NAME.toLowerCase();
}

async function listAdminFactors(userId: string) {
  const response = await fetch(
    SUPABASE_URL + "/auth/v1/admin/users/" + encodeURIComponent(userId) + "/factors",
    {
      method: "GET",
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        authorization: "Bearer " + SUPABASE_SERVICE_ROLE_KEY,
        accept: "application/json"
      }
    }
  );
  const raw = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("mfa_admin_list_failed", response.status, raw?.code ?? raw?.error_code ?? "unknown");
    throw new Error("admin_factor_list_failed");
  }
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.factors)) return raw.factors;
  throw new Error("admin_factor_list_invalid_response");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return reply({ ok: false, error: "mfa_recovery_service_unavailable" }, 503);
  }

  const authorization = req.headers.get("authorization") ?? "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token) return reply({ ok: false, error: "authentication_required" }, 401);

  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { data: current, error: authError } = await authClient.auth.getUser(token);
  if (authError || !current?.user?.id) return reply({ ok: false, error: "invalid_session" }, 401);
  if (current.user.id !== OWNER_USER_ID) return reply({ ok: false, error: "owner_only" }, 403);

  try {
    let factors = await listAdminFactors(current.user.id);
    const target = factors.filter(isTargetFactor);
    const verified = target.find((factor: any) => factor.status === "verified");
    if (verified) {
      return reply({
        ok: true,
        active: true,
        removed: 0,
        message: "target_factor_already_verified",
        factors: target.map((factor: any) => ({ factor_type: factor.factor_type, status: factor.status }))
      });
    }

    const pending = target.filter((factor: any) => factor.status === "unverified");
    let removed = 0;
    for (const factor of pending) {
      if (!factor?.id) continue;
      const response = await fetch(
        SUPABASE_URL + "/auth/v1/admin/users/" + encodeURIComponent(current.user.id) + "/factors/" + encodeURIComponent(factor.id),
        {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_SERVICE_ROLE_KEY,
            authorization: "Bearer " + SUPABASE_SERVICE_ROLE_KEY,
            accept: "application/json"
          }
        }
      );
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        console.error("mfa_admin_delete_failed", response.status, result?.code ?? result?.error_code ?? "unknown");
        return reply({ ok: false, error: "pending_factor_delete_failed" }, 502);
      }
      removed++;
    }

    factors = await listAdminFactors(current.user.id);
    const remaining = factors.filter(isTargetFactor);
    if (remaining.some((factor: any) => factor.status === "unverified")) {
      return reply({ ok: false, error: "pending_factor_still_exists", removed }, 409);
    }
    if (remaining.some((factor: any) => factor.status === "verified")) {
      return reply({ ok: true, active: true, removed, message: "target_factor_already_verified" });
    }

    return reply({
      ok: true,
      active: false,
      removed,
      verified_factors_preserved: true,
      message: removed ? "pending_factor_removed" : "no_matching_pending_factor"
    });
  } catch (error) {
    console.error("mfa_recovery_failed", error instanceof Error ? error.message : "unknown");
    return reply({ ok: false, error: error instanceof Error ? error.message : "mfa_recovery_failed" }, 503);
  }
});