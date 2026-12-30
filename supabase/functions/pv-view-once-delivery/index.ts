import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = {
  "Access-Control-Allow-Origin": "https://mohamadmehradmahmoudi-rgb.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (origin && origin !== "https://mohamadmehradmahmoudi-rgb.github.io") return json({error:"forbidden_origin"},403);
  if (req.method === "OPTIONS") return new Response("ok", {headers:cors});
  if (req.method !== "POST") return json({error:"method_not_allowed"},405);
  const authorization = req.headers.get("authorization") || "";
  if (!authorization.startsWith("Bearer ")) return json({error:"authentication_required"},401);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return json({error:"server_not_configured"},503);
  const userClient = createClient(url, anon, {global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:{user},error:authError} = await userClient.auth.getUser();
  if (authError || !user) return json({error:"invalid_session"},401);
  let body: unknown;
  try { body = await req.json(); } catch { return json({error:"invalid_json"},400); }
  const id = (body as {media_id?:unknown})?.media_id;
  if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return json({error:"invalid_media_id"},400);
  const admin = createClient(url, service, {auth:{persistSession:false,autoRefreshToken:false}});
  // One UPDATE with claimed_at IS NULL is the atomic single-winner gate.
  const {data:eligible,error:eligibleError} = await admin.rpc("pv_view_once_is_clean",{p_storage_path: (await admin.from("pv_view_once_media").select("storage_path").eq("id",id).eq("recipient_id",user.id).maybeSingle()).data?.storage_path ?? ""});
  if (eligibleError) return json({error:"scan_status_unavailable"},503);
  if (eligible !== true) return json({error:"media_pending_or_blocked_by_security_scan"},425);
  const {data:claim,error:claimError} = await admin.rpc("pv_claim_view_once_media",{p_media_id:id,p_recipient_id:user.id});
  if (claimError) return json({error:"claim_failed"},500);
  const row = Array.isArray(claim) ? claim[0] : null;
  if (!row?.storage_path) return json({error:"already_viewed_or_unavailable"},410);
  const {data:file,error:fileError} = await admin.storage.from("pv-view-once").download(row.storage_path);
  if (fileError || !file) return json({error:"media_unavailable_after_claim"},410);
  if (file.size > 26_214_400) return json({error:"media_too_large"},413);
  // Remove the stored object after a successful server-side fetch. A failed
  // removal does not reopen delivery: claimed_at remains the atomic one-use gate.
  await admin.storage.from("pv-view-once").remove([row.storage_path]).catch(() => undefined);
  const headers = new Headers({
    ...cors,
    "content-type": row.mime_type || "application/octet-stream",
    "content-length": String(file.size),
    "cache-control": "no-store, no-cache, must-revalidate, private",
    "pragma": "no-cache",
    "x-content-type-options": "nosniff",
    "content-disposition": "inline"
  });
  return new Response(file.stream(), {status:200,headers});
});
