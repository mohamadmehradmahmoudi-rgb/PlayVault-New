import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const db = url && serviceKey ? createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!db) return json({ ok: false, error: "service_unavailable" }, 503);
  const authorization = req.headers.get("Authorization") ?? "";
  const token = authorization.match(/^Bearer\\s+(.+)$/i)?.[1] ?? "";
  if (!token) return json({ ok: false, error: "unauthorized" }, 401);

  const { data: authData, error: authError } = await db.auth.getUser(token);
  const user = authData?.user;
  if (authError || !user) return json({ ok: false, error: "invalid_session" }, 401);

  let body: any;
  try { body = await req.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
  const action = body?.action === "unregister" ? "unregister" : "register";
  const pushToken = typeof body?.token === "string" ? body.token.trim() : "";
  const platform = body?.platform === "ios" ? "ios" : body?.platform === "android" ? "android" : "";
  if (!/^Expo(nent)?PushToken\\[[A-Za-z0-9_-]+\\]$/.test(pushToken) || !platform) {
    return json({ ok: false, error: "invalid_push_token" }, 400);
  }

  if (action === "unregister") {
    const { error } = await db.from("pv_push_tokens").update({ enabled: false, updated_at: new Date().toISOString(), last_seen_at: new Date().toISOString() })
      .eq("user_id", user.id).eq("expo_push_token", pushToken);
    if (error) return json({ ok: false, error: "token_update_failed" }, 500);
    return json({ ok: true, registered: false });
  }

  const now = new Date().toISOString();
  const { error } = await db.from("pv_push_tokens").upsert({
    user_id: user.id, expo_push_token: pushToken, platform, enabled: true, updated_at: now, last_seen_at: now
  }, { onConflict: "expo_push_token" });
  if (error) return json({ ok: false, error: "token_registration_failed" }, 500);
  return json({ ok: true, registered: true, platform });
});
