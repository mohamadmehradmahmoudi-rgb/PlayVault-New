import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RELEASE_SECRET = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const db = URL && SERVICE ? createClient(URL, SERVICE, {
  auth: { persistSession: false, autoRefreshToken: false }
}) : null;

function equalSecret(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

const allowedBuckets = new Set(["pv-game-files", "pv24-payment-proofs", "pv-dm-attachments", "pv-view-once", "pv-stories", "pv-channel-media"]);

function cleanText(value: unknown, max: number): string {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max)
    : "";
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ ok: false, error: "method_not_allowed" }, 405);
  if (!db) return reply({ ok: false, error: "service_unavailable" }, 503);

  const supplied = req.headers.get("x-playvault-release-secret") ?? "";
  if (!supplied) return reply({ ok: false, error: "unauthorized" }, 401);
  let authorized = Boolean(RELEASE_SECRET && equalSecret(supplied, RELEASE_SECRET));
  if (!authorized) {
    const { data, error } = await db.rpc("pv_verify_security_alert_secret", { p_supplied: supplied });
    authorized = !error && data === true;
  }
  if (!authorized) return reply({ ok: false, error: "unauthorized" }, 401);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 12000) return reply({ ok: false, error: "payload_too_large" }, 413);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  if (body.action === "list_pending") {
    const { data: rows, error } = await db.rpc("pv_storage_scan_list_pending");
    if (error) return reply({ ok: false, error: "queue_read_failed" }, 500);

    const files = [];
    for (const row of rows ?? []) {
      if (!allowedBuckets.has(row.bucket_id)) continue;
      const { data: signed, error: signError } = await db.storage
        .from(row.bucket_id)
        .createSignedUrl(row.object_name, 600);
      if (signError || !signed?.signedUrl) continue;
      files.push({
        id: row.id,
        bucket_id: row.bucket_id,
        object_name: row.object_name,
        attempts: row.attempts,
        signed_url: signed.signedUrl
      });
    }
    return reply({ ok: true, count: files.length, files });
  }

  if (body.action === "record_result") {
    const id = cleanText(body.id, 64);
    const status = cleanText(body.status, 20);
    const sha256 = cleanText(body.sha256, 64).toLowerCase();
    const detail = cleanText(body.detail, 500);
    const attempts = Number(body.attempts);
    if (!Number.isInteger(attempts) || attempts < 1 || attempts > 5) return reply({ ok: false, error: "invalid_attempt_count" }, 400);
    if (!/^[0-9a-f-]{36}$/i.test(id) ||
        !["clean", "quarantined", "error"].includes(status) ||
        (status !== "error" && !/^[a-f0-9]{64}$/.test(sha256))) {
      return reply({ ok: false, error: "invalid_scan_result" }, 400);
    }

    const { data, error } = await db.rpc("pv_storage_scan_record_result", {
      p_id: id,
      p_status: status,
      p_sha256: sha256 || null,
      p_detail: detail || null,
      p_attempts: attempts
    });

    if (error) return reply({ ok: false, error: "scan_result_write_failed" }, 500);
    if (!data) return reply({ ok: false, error: "queue_item_not_found" }, 404);
    const item = data;
    return reply({ ok: true, item }, 200);
  }

  if (body.action === "publish_due_channel_posts") {
    const { data, error } = await db.rpc("pv_channel_publish_due_scheduled", { p_batch: 100 });
    if (error) return reply({ ok: false, error: "scheduled_publish_failed" }, 500);
    return reply({ ok: true, published: Number(data ?? 0) });
  }

  return reply({ ok: false, error: "unknown_action" }, 400);
});
