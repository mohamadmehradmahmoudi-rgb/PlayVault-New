import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = SUPABASE_URL && SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  }
});

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!db || !SERVICE_ROLE_KEY) return reply({ ok: false, error: "service_unavailable" }, 503);

  // The function must be invoked by a trusted scheduler using the service-role JWT.
  // Never accept a user JWT or a caller-supplied user id for delivery.
  if (req.headers.get("authorization") !== `Bearer ${SERVICE_ROLE_KEY}`) {
    return reply({ ok: false, error: "service_role_required" }, 401);
  }

  let limit = 25;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 1024) return reply({ ok: false, error: "payload_too_large" }, 413);
    if (raw.trim()) {
      const body = JSON.parse(raw);
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid");
      if (body.limit !== undefined) {
        const requested = Number(body.limit);
        if (!Number.isInteger(requested) || requested < 1 || requested > 50) {
          return reply({ ok: false, error: "invalid_limit" }, 400);
        }
        limit = requested;
      }
    }
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  const { data, error } = await db.rpc("pv22_dm_process_scheduled_batch", { p_limit: limit });
  if (error) return reply({ ok: false, error: "scheduled_delivery_failed" }, 500);
  return reply({ ok: true, processed: Number(data) || 0 });
});
