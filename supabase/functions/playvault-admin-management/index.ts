import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !ANON_KEY) {
  throw new Error("Missing required Supabase environment variables.");
}

const adminDb = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const authDb = createClient(SUPABASE_URL, ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SITE_ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";
const corsHeaders = {
  "access-control-allow-origin": SITE_ORIGIN,
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
  "vary": "Origin",
  "content-type": "application/json; charset=utf-8",
};

type JsonObject = Record<string, unknown>;
type Decision = "warning" | "ban" | "dismiss";

const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: corsHeaders });

const isUuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const cleanText = (value: unknown, max = 1000): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const isObject = (value: unknown): value is JsonObject =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function getBearerToken(req: Request): string | null {
  const header = req.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

async function requireAdmin(req: Request) {
  const token = getBearerToken(req);
  if (!token) throw new Error("unauthorized");

  const { data, error } = await authDb.auth.getUser(token);
  if (error || !data.user) throw new Error("unauthorized");

  // The access token is verified by getUser; privileged access additionally
  // requires a short-lived, server-recorded password step-up for this exact session.
  const userDb = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: "Bearer " + token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: stepupValid, error: stepupError } = await userDb.rpc("pv_sensitive_stepup_valid");
  if (stepupError || stepupValid !== true) throw new Error("mfa_required");

  // pv22_admins is the canonical source of administrator membership.
  const { data: membership, error: membershipError } = await adminDb
    .from("pv22_admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (membershipError) {
    console.error("admin_membership_check_failed", membershipError.message);
    throw new Error("admin_check_failed");
  }
  if (!membership) throw new Error("forbidden");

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

async function assertCanModerateTarget(managerId: string, targetUserId: string) {
  if (managerId === targetUserId) throw new Error("self_target_protected");

  const [ownerTarget, adminTarget, managerOwner] = await Promise.all([
    adminDb.from("pv22_owners").select("user_id").eq("user_id", targetUserId).maybeSingle(),
    adminDb.from("pv22_admins").select("user_id").eq("user_id", targetUserId).maybeSingle(),
    adminDb.from("pv22_owners").select("user_id").eq("user_id", managerId).maybeSingle(),
  ]);

  if (ownerTarget.error || adminTarget.error || managerOwner.error) {
    throw new Error("target_role_check_failed");
  }
  if (ownerTarget.data) throw new Error("owner_target_protected");
  if (adminTarget.data && !managerOwner.data) throw new Error("admin_target_owner_only");
}

async function writeAudit(
  adminId: string, action: string,
  details: { user_id?: string | null; target_type?: string | null; target_id?: string | null; reason?: string | null; details?: JsonObject } = {},
  idempotencyKey?: string,
) {
  const payload: Record<string, unknown> = {
    admin_id: adminId, action: action.slice(0, 100),
    target_user_id: isUuid(details.user_id) ? details.user_id : null,
    target_type: details.target_type?.slice(0, 40) ?? null,
    target_id: details.target_id?.slice(0, 100) ?? null,
    reason: details.reason?.slice(0, 1000) ?? null, details: details.details ?? {},
  };
  if (idempotencyKey) payload.idempotency_key = idempotencyKey;
  const result = idempotencyKey
    ? await adminDb.from("pv22_admin_audit_log").upsert(payload, { onConflict: "idempotency_key" })
    : await adminDb.from("pv22_admin_audit_log").insert(payload);
  if (result.error) { console.error("admin_audit_insert_failed", result.error.message); throw new Error("audit_log_failed"); }
}

async function getReportedContent(report: any) {
  const targetId = String(report.target_id ?? "");
  const snapshot = cleanText(report.target_content_snapshot, 10000);

  if (report.target_type === "community") {
    if (!/^\d+$/.test(targetId) || !Number.isSafeInteger(Number(targetId))) {
      return {
        content: snapshot || "Ù…Ø­ØªÙˆØ§ÛŒ Ú¯Ø²Ø§Ø±Ø´â€ŒØ´Ø¯Ù‡ Ø¯Ø± Ø¯Ø³ØªØ±Ø³ Ù†ÛŒØ³Øª.",
        user_id: report.target_user_id ?? null,
      };
    }

    const { data, error } = await adminDb
      .from("pv22_community_messages")
      .select("*")
      .eq("id", Number(targetId))
      .maybeSingle();

    if (error) console.error("reported_community_message_read_failed", error.message);
    return {
      content: snapshot || data?.body || data?.content || "Ù¾ÛŒØ§Ù… Ø­Ø°Ù Ø´Ø¯Ù‡ ÛŒØ§ Ø¯Ø± Ø¯Ø³ØªØ±Ø³ Ù†ÛŒØ³Øª.",
      user_id: data?.user_id || report.target_user_id || null,
    };
  }

  if (report.target_type === "dm") {
    if (!isUuid(targetId)) {
      return {
        content: snapshot || "Ù¾ÛŒØ§Ù… Ø®ØµÙˆØµÛŒ Ú¯Ø²Ø§Ø±Ø´â€ŒØ´Ø¯Ù‡ Ø¯Ø± Ø¯Ø³ØªØ±Ø³ Ù†ÛŒØ³Øª.",
        user_id: report.target_user_id ?? null,
      };
    }

    // Service-role access is used only to retrieve the exact message attached to this report.
    const { data, error } = await adminDb
      .from("pv22_dm_messages")
      .select("*")
      .eq("id", targetId)
      .maybeSingle();

    if (error) console.error("reported_dm_read_failed", error.message);
    return {
      content: snapshot || data?.content || data?.body || "Ù¾ÛŒØ§Ù… Ø®ØµÙˆØµÛŒ Ø­Ø°Ù Ø´Ø¯Ù‡ ÛŒØ§ Ø¯Ø± Ø¯Ø³ØªØ±Ø³ Ù†ÛŒØ³Øª.",
      user_id: data?.sender_id || report.target_user_id || null,
    };
  }

  return {
    content: snapshot || "Ù†ÙˆØ¹ Ù…Ø­ØªÙˆØ§ÛŒ Ú¯Ø²Ø§Ø±Ø´â€ŒØ´Ø¯Ù‡ Ø´Ù†Ø§Ø³Ø§ÛŒÛŒ Ù†Ø´Ø¯.",
    user_id: report.target_user_id || null,
  };
}

async function getLatestQueueAnalysis(targetType: string, targetId: string) {
  const { data, error } = await adminDb
    .from("pv22_moderation_queue")
    .select("id,target_type,target_id,ai_reason,confidence,category,severity,decision,status,created_at")
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("queue_analysis_read_failed", error.message);
    return null;
  }
  return data;
}

async function createNotification(userId: string, title: string, body: string, idempotencyKey?: string) {
  // id is an identity column: intentionally omit it from the insert.
  const payload: Record<string, unknown> = { user_id: userId, title, body };
  if (idempotencyKey) payload.idempotency_key = idempotencyKey;
  const result = idempotencyKey
    ? await adminDb.from("pv21_notifications").upsert(payload, { onConflict: "idempotency_key" })
    : await adminDb.from("pv21_notifications").insert(payload);
  if (result.error) throw new Error("notification_insert_failed");
}

async function addSanction(
  userId: string, action: string, reason: string, adminId: string,
  relatedReportId?: string, idempotencyKey?: string, expiresAt?: string | null,
) {
  const payload: Record<string, unknown> = { user_id: userId, action, reason, created_by: adminId };
  if (relatedReportId && isUuid(relatedReportId)) payload.related_report_id = relatedReportId;
  if (idempotencyKey) payload.idempotency_key = idempotencyKey;
  if (expiresAt) payload.expires_at = expiresAt;
  const result = idempotencyKey
    ? await adminDb.from("pv22_user_sanctions").upsert(payload, { onConflict: "idempotency_key" }).select("id").single()
    : await adminDb.from("pv22_user_sanctions").insert(payload).select("id").single();
  if (result.error) throw new Error("sanction_insert_failed");
  return result.data?.id ?? null;
}

async function setAccountStatus(
  userId: string,
  status: "active" | "banned" | "deactivated",
  reason: string | null,
  adminId: string,
  durationHours: number | null = 24,
) {
  const now = new Date().toISOString();
  const expiresAt = status === "banned" && durationHours
    ? new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString()
    : null;
  const { error } = await adminDb.from("pv22_account_controls").upsert({
    user_id: userId, status, reason, changed_by: adminId,
    changed_at: now, updated_at: now, expires_at: expiresAt,
  }, { onConflict: "user_id" });
  if (error) throw new Error("account_control_update_failed");

  // Ordinary bans are temporary by default (24h); deactivation remains an explicit longer restriction.
  const banDuration = status === "active" ? "none"
    : status === "banned" && durationHours ? `${durationHours}h` : "876000h";
  const { error: authError } = await adminDb.auth.admin.updateUserById(userId, { ban_duration: banDuration });
  if (authError) throw new Error("auth_account_status_update_failed");
  return expiresAt;
}

async function applyDecision(
  decision: Decision, userId: string, reason: string, adminId: string,
  relatedReportId?: string, idempotencyKey?: string,
) {
  if (decision === "dismiss") return;
  await assertCanModerateTarget(adminId, userId);
  if (decision === "warning") {
    const sanctionId = await addSanction(userId, "warning", reason, adminId, relatedReportId, idempotencyKey);
    await createNotification(
      userId, "اخطار مدیریتی PlayVault",
      `یک اخطار برای حساب شما ثبت شد. دلیل: ${reason}`,
      sanctionId ? `sanction-notification:${sanctionId}` : undefined,
    );
    return;
  }
  const expiresAt = await setAccountStatus(userId, "banned", reason, adminId, 24);
  await addSanction(userId, "ban", reason, adminId, relatedReportId, idempotencyKey, expiresAt);
}

async function reviewQueueItem(manager: any, body: any) {
  if (!isUuid(body.queue_id)) return reply({ error: "invalid_queue_id" }, 400);
  const decision = String(body.decision ?? "") as Decision;
  if (!["warning", "ban", "dismiss"].includes(decision)) return reply({ error: "invalid_decision" }, 400);
  const reason = cleanText(body.reason);
  if (!reason) return reply({ error: "reason_required" }, 400);

  const { data: item, error } = await adminDb.from("pv22_moderation_queue").select("*").eq("id", body.queue_id).maybeSingle();
  if (error) throw new Error("queue_item_read_failed");
  if (!item) return reply({ error: "queue_item_not_found" }, 404);
  if (!["pending", "review", "failed", "processing"].includes(item.status)) return reply({ error: "queue_item_already_reviewed_or_locked" }, 409);

  const now = new Date().toISOString();
  const { data: claimed, error: claimError } = await adminDb.from("pv22_moderation_queue")
    .update({ status: "reviewing", reviewed_by: manager.id, reviewed_at: now })
    .eq("id", item.id).eq("status", item.status).select("id").maybeSingle();
  if (claimError) throw new Error("queue_claim_failed");
  if (!claimed) return reply({ error: "queue_item_claimed_by_another_moderator" }, 409);

  try {
    const targetUserId = item.user_id;
    if (decision !== "dismiss" && !isUuid(targetUserId)) throw new Error("target_user_unavailable");
    if (decision !== "dismiss") await applyDecision(decision, targetUserId, reason, manager.id, undefined, `queue:${item.id}`);

    const finalStatus = decision === "dismiss" ? "dismissed" : "resolved";
    const { data: updated, error: updateError } = await adminDb.from("pv22_moderation_queue")
      .update({ status: finalStatus, decision, reviewed_by: manager.id, reviewed_at: now, processed_at: now, moderator_note: reason })
      .eq("id", item.id).eq("status", "reviewing").select("id").maybeSingle();
    if (updateError) throw new Error("queue_review_update_failed");
    if (!updated) throw new Error("queue_item_changed_during_review");

    await writeAudit(manager.id, `queue_${decision}`, {
      user_id: isUuid(targetUserId) ? targetUserId : null,
      target_type: item.target_type, target_id: String(item.target_id), reason,
      details: { queue_id: item.id },
    }, `queue-audit:${item.id}`);
    return reply({ success: true, status: finalStatus });
  } catch (error) {
    await adminDb.from("pv22_moderation_queue").update({ status: item.status, reviewed_by: null, reviewed_at: null })
      .eq("id", item.id).eq("status", "reviewing");
    throw error;
  }
}

async function reviewReport(manager: any, body: any) {
  if (!isUuid(body.report_id)) return reply({ error: "invalid_report_id" }, 400);
  const decision = String(body.decision ?? "") as Decision;
  if (!["warning", "ban", "dismiss"].includes(decision)) return reply({ error: "invalid_decision" }, 400);
  const reason = cleanText(body.reason);
  if (!reason) return reply({ error: "reason_required" }, 400);

  const { data: report, error } = await adminDb.from("pv22_reports").select("*").eq("id", body.report_id).maybeSingle();
  if (error) throw new Error("report_read_failed");
  if (!report) return reply({ error: "report_not_found" }, 404);
  if (report.status !== "pending") return reply({ error: "report_already_reviewed_or_locked" }, 409);

  const now = new Date().toISOString();
  const { data: claimed, error: claimError } = await adminDb.from("pv22_reports")
    .update({ status: "reviewing", reviewed_by: manager.id, reviewed_at: now })
    .eq("id", report.id).eq("status", "pending").select("id").maybeSingle();
  if (claimError) throw new Error("report_claim_failed");
  if (!claimed) return reply({ error: "report_claimed_by_another_moderator" }, 409);

  try {
    const detail = await getReportedContent(report);
    const targetUserId = detail.user_id || report.target_user_id || null;
    if (decision !== "dismiss" && !isUuid(targetUserId)) throw new Error("invalid_target_user");
    if (decision !== "dismiss") await applyDecision(decision, targetUserId, reason, manager.id, report.id, `report:${report.id}`);

    const resolution = decision === "dismiss" ? "no_violation" : decision;
    const { data: updatedReport, error: updateError } = await adminDb.from("pv22_reports")
      .update({ status: "resolved", resolution, reviewed_at: now, reviewed_by: manager.id, moderator_note: reason })
      .eq("id", report.id).eq("status", "reviewing").select("id").maybeSingle();
    if (updateError) throw new Error("report_review_update_failed");
    if (!updatedReport) throw new Error("report_changed_during_review");

    const queueItem = await getLatestQueueAnalysis(report.target_type, String(report.target_id));
    if (queueItem?.id) {
      const { error: queueUpdateError } = await adminDb.from("pv22_moderation_queue")
        .update({ status: decision === "dismiss" ? "dismissed" : "resolved", decision, reviewed_by: manager.id, reviewed_at: now, processed_at: now, moderator_note: reason })
        .eq("id", queueItem.id).in("status", ["pending", "review", "failed", "processing", "approved"]);
      if (queueUpdateError) throw new Error("related_queue_update_failed");
    }

    await writeAudit(manager.id, `report_${decision}`, {
      user_id: isUuid(targetUserId) ? targetUserId : null,
      target_type: report.target_type, target_id: String(report.target_id), reason,
      details: { report_id: report.id, queue_id: queueItem?.id ?? null },
    }, `report-audit:${report.id}`);
    return reply({ success: true, status: "resolved", resolution });
  } catch (error) {
    await adminDb.from("pv22_reports").update({ status: "pending", reviewed_by: null, reviewed_at: null })
      .eq("id", report.id).eq("status", "reviewing");
    throw error;
  }
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (origin && origin !== SITE_ORIGIN) return new Response("Forbidden origin", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);

  try {
    const manager = await requireAdmin(req);
    const body = await req.json().catch(() => null);
    if (!isObject(body) || typeof body.action !== "string") {
      return reply({ error: "invalid_request" }, 400);
    }

    const action = body.action;

    if (action === "list_reports") {
      const { data, error } = await adminDb
        .from("pv22_reports")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw new Error("reports_list_failed");

      const reports = await Promise.all((data ?? []).map(async (report: any) => {
        const [detail, queue] = await Promise.all([
          getReportedContent(report),
          getLatestQueueAnalysis(report.target_type, String(report.target_id)),
        ]);

        return {
          ...report,
          reported_content: detail.content,
          target_user_id: detail.user_id || report.target_user_id || null,
          ai_reason: queue?.ai_reason ?? null,
          confidence: queue?.confidence ?? null,
          category: queue?.category ?? null,
          severity: queue?.severity ?? null,
          ai_decision: queue?.decision ?? null,
          queue_status: queue?.status ?? null,
          queue_id: queue?.id ?? null,
        };
      }));

      return reply({ reports });
    }

    if (action === "list_queue") {
      const requestedStatus = cleanText(body.status, 30);
      let query = adminDb
        .from("pv22_moderation_queue")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (requestedStatus) {
        query = query.eq("status", requestedStatus);
      } else {
        query = query.in("status", ["pending", "review", "failed", "processing", "reviewing"]);
      }

      const { data, error } = await query;
      if (error) throw new Error("queue_list_failed");

      const queue = await Promise.all((data ?? []).map(async (item: any) => {
        const pseudoReport = {
          target_type: item.target_type,
          target_id: item.target_id,
          target_content_snapshot: item.content_snapshot,
          target_user_id: item.user_id,
        };
        const detail = await getReportedContent(pseudoReport);
        return { ...item, reported_content: detail.content, target_user_id: detail.user_id };
      }));

      return reply({ queue });
    }

    if (action === "review_queue") return await reviewQueueItem(manager, body);
    if (action === "review_report") return await reviewReport(manager, body);
    if (action === "retry_failed") {
      if (!isUuid(body.queue_id)) return reply({ error: "invalid_queue_id" }, 400);
      const { data: retried, error: retryError } = await adminDb.from("pv22_moderation_queue")
        .update({ status: "pending", last_error: null, processed_at: null, reviewed_by: null, reviewed_at: null })
        .eq("id", body.queue_id).eq("status", "failed").select("id").maybeSingle();
      if (retryError) throw new Error("queue_retry_failed");
      if (!retried) return reply({ error: "queue_item_not_failed_or_already_retried" }, 409);
      await writeAudit(manager.id, "moderation_retry", {
        target_type: "moderation_queue", target_id: body.queue_id,
        details: { queue_id: body.queue_id },
      }, `retry:${body.queue_id}:${Date.now()}`);
      return reply({ success: true, status: "pending" }, 202);
    }

    if (["list_admins", "grant_admin", "revoke_admin"].includes(action)) {
      const { data: ownerMembership, error: ownerError } = await adminDb
        .from("pv22_owners").select("user_id").eq("user_id", manager.id).maybeSingle();
      if (ownerError) throw new Error("owner_check_failed");
      if (!ownerMembership) return reply({ error: "owner_only" }, 403);

      if (action === "list_admins") {
        const { data: memberships, error } = await adminDb
          .from("pv22_admins").select("user_id,created_at").order("created_at", { ascending: true }).limit(200);
        if (error) throw new Error("admin_list_failed");
        const admins = await Promise.all((memberships ?? []).map(async (row: any) => {
          const [{ data: authData }, { data: ownerRow }] = await Promise.all([
            adminDb.auth.admin.getUserById(row.user_id),
            adminDb.from("pv22_owners").select("user_id").eq("user_id", row.user_id).maybeSingle(),
          ]);
          return { user_id: row.user_id, email: authData?.user?.email ?? null, created_at: row.created_at, is_owner: Boolean(ownerRow) };
        }));
        return reply({ admins });
      }

      if (action === "grant_admin") {
        const email = cleanText(body.email, 254).toLowerCase();
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return reply({ error: "invalid_email" }, 400);
        let target: any = null;
        for (let page = 1; page <= 100 && !target; page++) {
          const { data, error } = await adminDb.auth.admin.listUsers({ page, perPage: 1000 });
          if (error) throw new Error("account_lookup_failed");
          target = (data.users ?? []).find((user: any) => String(user.email ?? "").toLowerCase() === email) ?? null;
          if (!target || (data.users ?? []).length < 1000) break;
        }
        if (!target) return reply({ error: "account_not_found" }, 404);
        const { data: ownerTarget, error: ownerTargetError } = await adminDb
          .from("pv22_owners").select("user_id").eq("user_id", target.id).maybeSingle();
        if (ownerTargetError) throw new Error("target_role_check_failed");
        if (ownerTarget) return reply({ error: "owner_cannot_be_added_as_admin" }, 409);
        const { data: existing, error: existingError } = await adminDb
          .from("pv22_admins").select("user_id").eq("user_id", target.id).maybeSingle();
        if (existingError) throw new Error("admin_membership_read_failed");
        if (existing) return reply({ success: true, already_admin: true });
        const { error: insertError } = await adminDb.from("pv22_admins").insert({ user_id: target.id });
        if (insertError) throw new Error("admin_grant_failed");
        const { error: profileError } = await adminDb.from("profiles").update({ role: "admin" }).eq("id", target.id);
        if (profileError) throw new Error("legacy_profile_role_update_failed");
        const { error: legacyError } = await adminDb.from("pv21_admins").upsert({ user_id: target.id, role: "admin" }, { onConflict: "user_id" });
        if (legacyError) throw new Error("legacy_admin_membership_update_failed");
        await writeAudit(manager.id, "grant_admin", { user_id: target.id, details: { email, role: "admin" } });
        return reply({ success: true, already_admin: false, user_id: target.id });
      }

      if (!isUuid(body.user_id)) return reply({ error: "invalid_user_id" }, 400);
      const targetId = body.user_id;
      const { data: protectedOwner, error: protectedOwnerError } = await adminDb
        .from("pv22_owners").select("user_id").eq("user_id", targetId).maybeSingle();
      if (protectedOwnerError) throw new Error("target_role_check_failed");
      if (protectedOwner) return reply({ error: "owner_target_protected" }, 403);
      const { data: removed, error: removeError } = await adminDb
        .from("pv22_admins").delete().eq("user_id", targetId).select("user_id").maybeSingle();
      if (removeError) throw new Error("admin_revoke_failed");
      if (!removed) return reply({ error: "admin_not_found" }, 404);
      const { error: profileError } = await adminDb.from("profiles").update({ role: "user" }).eq("id", targetId);
      if (profileError) throw new Error("legacy_profile_role_update_failed");
      const { error: legacyError } = await adminDb.from("pv21_admins").delete().eq("user_id", targetId);
      if (legacyError) throw new Error("legacy_admin_membership_update_failed");
      await writeAudit(manager.id, "revoke_admin", { user_id: targetId, details: { role: "user" } });
      return reply({ success: true });
    }

    if (action === "list_accounts") {
      const page = Math.max(1, Math.min(1000, Number(body.page) || 1));
      const perPage = 100;
      const { data, error } = await adminDb.auth.admin.listUsers({ page, perPage });
      if (error) throw new Error("accounts_list_failed");

      const ids = (data.users ?? []).map((user) => user.id);
      const { data: controls, error: controlsError } = ids.length
        ? await adminDb
          .from("pv22_account_controls")
          .select("user_id,status,reason,changed_at,expires_at")
          .in("user_id", ids)
        : { data: [], error: null };

      if (controlsError) throw new Error("account_controls_read_failed");

      const controlMap = new Map((controls ?? []).map((row: any) => [row.user_id, row]));
      const accounts = (data.users ?? []).map((user) => {
        const control: any = controlMap.get(user.id);
        const authBanned = Boolean(user.banned_until && Date.parse(user.banned_until) > Date.now());
        const controlDeactivated = control?.status === "deactivated";
        const controlBanned = control?.status === "banned" &&
          (!control.expires_at || Date.parse(control.expires_at) > Date.now());
        const status = controlDeactivated ? "deactivated"
          : controlBanned ? "banned"
          : authBanned ? "auth_banned" : "active";

        return {
          id: user.id,
          email: user.email ?? null,
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at,
          confirmed_at: user.email_confirmed_at,
          status,
          status_reason: control?.reason ?? null,
          status_changed_at: control?.changed_at ?? null,
          status_expires_at: control?.expires_at ?? null,
          auth_banned_until: user.banned_until ?? null,
        };
      });

      return reply({
        accounts,
        next_page: accounts.length === perPage ? page + 1 : null,
      });
    }

    if (action === "list_sanctions") {
      if (!isUuid(body.user_id)) return reply({ error: "invalid_user_id" }, 400);
      const { data, error } = await adminDb
        .from("pv22_user_sanctions")
        .select("*")
        .eq("user_id", body.user_id)
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw new Error("sanctions_list_failed");
      return reply({ sanctions: data ?? [] });
    }

    if (action === "list_audit") {
      const { data, error } = await adminDb
        .from("pv22_admin_audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw new Error("audit_list_failed");
      return reply({ events: data ?? [] });
    }

    if (["warn_user", "ban_user", "unban_user", "deactivate_user", "reactivate_user"].includes(action)) {
      if (!isUuid(body.user_id)) return reply({ error: "invalid_user_id" }, 400);

      const userId = body.user_id;
      const reason = cleanText(body.reason);
      await assertCanModerateTarget(manager.id, userId);
      if (!["unban_user", "reactivate_user"].includes(action) && !reason) {
        return reply({ error: "reason_required" }, 400);
      }

      if (action === "warn_user") {
        await addSanction(userId, "warning", reason, manager.id);
        await createNotification(
          userId,
          "Ø§Ø®Ø·Ø§Ø± Ù…Ø¯ÛŒØ±ÛŒØªÛŒ PlayVault",
          `ÛŒÚ© Ø§Ø®Ø·Ø§Ø± Ø¨Ø±Ø§ÛŒ Ø­Ø³Ø§Ø¨ Ø´Ù…Ø§ Ø«Ø¨Øª Ø´Ø¯Ù‡ Ø§Ø³Øª. Ø¯Ù„ÛŒÙ„: ${reason}`,
        );
      } else if (action === "ban_user" || action === "deactivate_user") {
        const status = action === "ban_user" ? "banned" : "deactivated";
        const requestedDuration = Object.prototype.hasOwnProperty.call(body, "duration_hours")
          ? (body.duration_hours === null ? null : Number(body.duration_hours))
          : 24;
        if (status === "banned" && requestedDuration !== null &&
            (!Number.isInteger(requestedDuration) || requestedDuration < 1 || requestedDuration > 8760)) {
          return reply({ error: "invalid_ban_duration" }, 400);
        }
        const durationHours = status === "banned" ? requestedDuration : null;
        const expiresAt = await setAccountStatus(userId, status, reason, manager.id, durationHours);
        await addSanction(userId, status === "banned" ? "ban" : "deactivate", reason, manager.id, undefined, undefined, expiresAt);
      } else {
        await setAccountStatus(userId, "active", null, manager.id);
        await addSanction(
          userId,
          action === "unban_user" ? "unban" : "reactivate",
          reason || (action === "unban_user" ? "Ø±ÙØ¹ Ø¨Ù† ØªÙˆØ³Ø· Ù…Ø¯ÛŒØ±" : "ÙØ¹Ø§Ù„â€ŒØ³Ø§Ø²ÛŒ Ù…Ø¬Ø¯Ø¯ ØªÙˆØ³Ø· Ù…Ø¯ÛŒØ±"),
          manager.id,
        );
      }

      await writeAudit(manager.id, action, { user_id: userId, reason: reason || null });
      return reply({ success: true });
    }

    return reply({ error: "unknown_action" }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "internal_error";
    const status =
      message === "unauthorized" ? 401 :
      message === "forbidden" || message === "mfa_required" || message === "safe_mode_owner_only" ||
      message === "self_target_protected" || message === "owner_target_protected" ||
      message === "admin_target_owner_only" ? 403 :
      message === "admin_check_failed" || message === "target_role_check_failed" ? 500 : 500;

    console.error("admin_management_error", message);
    return reply({
      error: status === 401 ? "unauthorized" :
        message === "mfa_required" ? "mfa_required" :
        message === "safe_mode_owner_only" ? "safe_mode_owner_only" :
        message === "owner_target_protected" ? "مالک قابل محدودسازی نیست." :
        message === "admin_target_owner_only" ? "فقط مالک می‌تواند روی حساب مدیر اقدام کند." :
        message === "self_target_protected" ? "نمی‌توانی روی حساب خودت این عملیات را اجرا کنی." :
        status === 403 ? "forbidden" :
        message === "audit_log_failed" ? "operation_completed_but_audit_failed_check_admin_log" :
        "server_error",
    }, status);
  }
});
