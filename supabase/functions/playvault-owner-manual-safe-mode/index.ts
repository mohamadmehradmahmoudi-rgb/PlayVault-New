import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const RELEASE_SECRET = Deno.env.get("PLAYVAULT_RELEASE_SECRET") ?? "";
const ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";
const headers = {
  "access-control-allow-origin": ORIGIN,
  "access-control-allow-headers": "authorization, apikey, x-client-info, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
  "vary": "Origin", "content-type": "application/json; charset=utf-8", "cache-control": "no-store"
};
const reply = (v: unknown, status=200) => new Response(JSON.stringify(v), {status, headers});
Deno.serve(async (req:Request)=>{
  if(req.method==="OPTIONS") return new Response("ok",{headers});
  if(req.method!=="POST") return reply({ok:false,error:"method_not_allowed"},405);
  const origin=req.headers.get("origin");
  if(origin && origin!==ORIGIN) return reply({ok:false,error:"origin_not_allowed"},403);
  if(!URL||!ANON||!SERVICE) return reply({ok:false,error:"service_unavailable"},503);
  const bearer=(req.headers.get("authorization")||"").match(/^Bearer\s+(.+)$/i)?.[1];
  if(!bearer) return reply({ok:false,error:"unauthorized"},401);
  const user=createClient(URL,ANON,{global:{headers:{Authorization:"Bearer "+bearer}},auth:{persistSession:false,autoRefreshToken:false}});
  const db=createClient(URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false}});
  const auth=await user.auth.getUser();
  if(auth.error||!auth.data.user) return reply({ok:false,error:"unauthorized"},401);
  const owner=await db.from("pv22_owners").select("user_id").eq("user_id",auth.data.user.id).maybeSingle();
  if(owner.error||!owner.data) return reply({ok:false,error:"owner_only"},403);
  let payload:any; try{payload=await req.json()}catch{return reply({ok:false,error:"invalid_json"},400)}
  const enabled=payload?.enabled;
  if(typeof enabled!=="boolean") return reply({ok:false,error:"enabled_boolean_required"},400);

  const before=await db.rpc("pv_emergency_public_status");
  if(before.error) return reply({ok:false,error:"safe_mode_status_unavailable"},503);
  const wasActive=before.data?.safe_mode===true;
  const changed=wasActive!==enabled;
  const result=await user.rpc("pv_emergency_set_safe_mode",{
    p_enabled:enabled,p_reason:enabled?"owner_manual_activation":"owner_manual_restore"
  });
  if(result.error||result.data?.ok!==true){
    const mfaRequired=String(result.error?.message||"").includes("mfa_required");
    return reply({ok:false,error:mfaRequired?"mfa_required":"safe_mode_change_failed",message:mfaRequired?"ابتدا تأیید دومرحله‌ای حساب مالک را کامل کن.":undefined},403);
  }
  if(!changed && !enabled) return reply({ok:true,changed:false,safe_mode:enabled,until:result.data.until,telegram_sent:null,site_notifications_sent:0});

  const until=result.data.until ?? before.data?.safe_mode_until ?? new Date().toISOString();
  const eventKey=(enabled?"manual-safe-mode-on:":"manual-safe-mode-off:")+String(Date.parse(String(until))||Date.now());
  const mode=enabled?"safe_mode_on":"safe_mode_off";
  const title=enabled?"🛡️ PlayVault وارد حالت امن شد":"✅ PlayVault به حالت عادی بازگشت";
  const body=enabled
    ?"مالک PlayVault حالت امن را فعال کرده است. دسترسی عمومی موقتاً محدود شده و حداکثر پس از پنج ساعت به‌صورت خودکار بازمی‌گردد."
    :"مالک PlayVault حالت امن را غیرفعال کرده است. دسترسی عادی کاربران و مدیران بازگردانده شده است.";
  let siteCount=0; let siteNoticeOk=true;
  if(!enabled){
    const site=await db.rpc("pv_emergency_manual_restore_site_notice",{p_event_key:eventKey,p_title:title,p_body:body});
    if(!site.error) siteCount=Number(site.data?.inserted ?? 0);
    else { siteNoticeOk=false; console.error("manual_restore_site_notice_failed",site.error.code); }
  } else {
    siteCount=1; // The owner-only activation RPC inserted idempotent notices for all registered users.
  }

  let telegramAdminSent=false;
  let adminSiteAlertSent=false;
  let alertError:string|null=null;
  let alertHttpStatus:number|null=null;
  if(bearer){
    try{
      const alert=await fetch(URL+"/functions/v1/playvault-security-alert",{
        method:"POST",
        headers:{"content-type":"application/json",...(RELEASE_SECRET?{"x-playvault-release-secret":RELEASE_SECRET}:{}),authorization:"Bearer "+bearer},
        body:JSON.stringify({
          event_key:eventKey,
          source:"owner-manual-safe-mode",
          title,
          summary:body,
          target_role:"owner",
          risk_score:enabled?85:35,
          confidence_score:100,
          evidence:{mode:enabled?"enabled":"disabled",changed,until}
        }),
        signal:AbortSignal.timeout(12000)
      });
      const alertData=await alert.json().catch(()=>null);
      alertHttpStatus=alert.status;
      telegramAdminSent=alertData?.telegram_admin_sent===true;
      adminSiteAlertSent=alert.ok&&Number(alertData?.admins_notified??0)>0;
      if(!alert.ok)alertError=String(alertData?.error||"security_alert_delivery_failed");
      else if(!telegramAdminSent)alertError=Array.isArray(alertData?.configuration_warnings)&&alertData.configuration_warnings.length?alertData.configuration_warnings.join(",").slice(0,500):"telegram_delivery_not_confirmed";
      if(alert.ok&&!adminSiteAlertSent&&!alertError)alertError="admin_site_alert_not_confirmed";
    }catch(e){alertError=e instanceof Error?e.name:"security_alert_unavailable";}
  }else{
    alertError="release_secret_not_configured";
  }

  const deliveryAudit=await db.rpc("pv_log_safe_mode_delivery_result",{
    p_actor_id:auth.data.user.id,
    p_event_key:eventKey,
    p_enabled:enabled,
    p_telegram_sent:telegramAdminSent,
    p_admin_site_alert_sent:adminSiteAlertSent,
    p_alert_error:alertError,
    p_alert_http_status:alertHttpStatus
  });
  if(deliveryAudit.error)console.error("safe_mode_delivery_audit_failed",deliveryAudit.error.code);

  return reply({
    ok:true,
    changed,
    safe_mode:enabled,
    until,
    site_notifications_sent:siteCount,
    site_notification_sent:siteNoticeOk,
    admin_site_alert_sent:adminSiteAlertSent,
    telegram_sent:telegramAdminSent,
    alert_error:alertError,
    notification_channel:"in_app_and_telegram_admin",
    delivery_ok:siteNoticeOk&&adminSiteAlertSent&&telegramAdminSent,
    note:"Safe Mode status was announced in PlayVault; security alert delivery to Telegram admins is reported separately."
  }, siteNoticeOk ? 200 : 503);
});
