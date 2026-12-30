import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const GIPHY_API_KEY = Deno.env.get("GIPHY_API_KEY") ?? "";
const corsHeaders = {
  "access-control-allow-origin": "https://mohamadmehradmahmoudi-rgb.github.io",
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "content-type": "application/json; charset=utf-8"
};
const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: corsHeaders });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return reply({ ok: false, error: "service_unavailable" }, 503);

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return reply({ ok: false, error: "authentication_required" }, 401);
  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: userData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !userData.user) return reply({ ok: false, error: "authentication_required" }, 401);
  if (!GIPHY_API_KEY) return reply({ ok: false, error: "gif_provider_not_configured" }, 503);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 2048) return reply({ ok: false, error: "payload_too_large" }, 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  const query = typeof body.q === "string" ? body.q.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 80) : "";
  const kind = body.kind === "sticker" ? "sticker" : "gif";
  const offset = Number.isInteger(body.offset) ? Math.max(0, Math.min(Number(body.offset), 500)) : 0;
  if (query.length < 2) return reply({ ok: false, error: "query_too_short" }, 400);

  const endpoint = kind === "sticker" ? "stickers/search" : "gifs/search";
  const url = new URL(`https://api.giphy.com/v1/${endpoint}`);
  url.searchParams.set("api_key", GIPHY_API_KEY);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "18");
  url.searchParams.set("offset", String(offset));
  url.searchParams.set("rating", "g");
  url.searchParams.set("lang", "fa");
  url.searchParams.set("bundle", "messaging_non_clips");

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 8000);
  try {
    const response = await fetch(url, { signal: abort.signal, headers: { accept: "application/json" } });
    if (!response.ok) return reply({ ok: false, error: response.status === 429 ? "gif_rate_limited" : "gif_provider_failed" }, response.status === 429 ? 429 : 502);
    const payload = await response.json();
    const results = (Array.isArray(payload?.data) ? payload.data : []).flatMap((item: any) => {
      const images = item?.images ?? {};
      const preview = images.fixed_width_small?.url ?? images.preview_gif?.url ?? images.fixed_width?.url;
      const full = images.original?.url ?? images.fixed_width?.url;
      if (typeof preview !== "string" || typeof full !== "string") return [];
      try {
        const p = new URL(preview), f = new URL(full);
        if (p.protocol !== "https:" || f.protocol !== "https:" ||
            !/^(media\d*|i)\.giphy\.com$/.test(p.hostname) ||
            !/^(media\d*|i)\.giphy\.com$/.test(f.hostname) ||
            !/\.gif$/i.test(f.pathname)) return [];
        return [{
          id: String(item.id ?? "").slice(0, 80),
          title: String(item.title ?? "GIF").slice(0, 120),
          preview_url: p.href,
          media_url: f.href,
          width: Number(images.original?.width) || 0,
          height: Number(images.original?.height) || 0
        }];
      } catch {
        return [];
      }
    });
    return reply({
      ok: true,
      provider: "GIPHY",
      results,
      next_offset: offset + results.length,
      has_more: results.length === 18
    });
  } catch {
    return reply({ ok: false, error: "gif_provider_unavailable" }, 502);
  } finally {
    clearTimeout(timer);
  }
});
