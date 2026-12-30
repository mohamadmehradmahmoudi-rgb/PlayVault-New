import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const URL=Deno.env.get("SUPABASE_URL")||"";
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
const ANON=Deno.env.get("SUPABASE_ANON_KEY")||"";
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
Deno.serve(async(req)=>{
 if(req.method!=="POST")return json({ok:false,error:"method_not_allowed"},405);
 if(!URL||!SERVICE||!ANON)return json({ok:false,error:"service_unavailable"},503);
 const supplied=req.headers.get("x-playvault-release-secret")||"";
 const admin=createClient(URL,SERVICE,{auth:{persistSession:false,autoRefreshToken:false}});
 if(!supplied)return json({ok:false,error:"unauthorized"},401);
 const {data:authorized,error:authError}=await admin.rpc("pv_verify_security_alert_secret",{p_supplied:supplied});
 if(authError||authorized!==true)return json({ok:false,error:"unauthorized"},401);
 const {data:expired,error}=await admin.from("pv_stories").select("id,media_path").lte("expires_at",new Date().toISOString()).limit(500);
 if(error)return json({ok:false,error:"story_query_failed"},500);
 let removed=0,failed=0;
 for(let i=0;i<(expired||[]).length;i+=100){
  const batch=expired.slice(i,i+100),paths=batch.map(x=>x.media_path);
  const {error:storageError}=await admin.storage.from("pv-stories").remove(paths);
  if(storageError){failed+=batch.length;continue;}
  const ids=batch.map(x=>x.id);
  const {error:deleteError}=await admin.from("pv_stories").delete().in("id",ids);
  if(deleteError){failed+=batch.length;continue;}
  removed+=batch.length;
 }
 const {data:expiredOnce,error:onceError}=await admin.from("pv_view_once_media")
  .select("id,storage_path").is("claimed_at",null).lte("expires_at",new Date().toISOString()).limit(500);
 if(onceError)return json({ok:false,error:"view_once_expiry_query_failed",removed_stories:removed,failed_stories:failed},500);
 let removedOnce=0,failedOnce=0;
 for(let i=0;i<(expiredOnce||[]).length;i+=100){
  const batch=expiredOnce.slice(i,i+100),paths=batch.map(x=>x.storage_path);
  const {error:storageError}=await admin.storage.from("pv-view-once").remove(paths);
  if(storageError){failedOnce+=batch.length;continue;}
  const {error:deleteError}=await admin.from("pv_view_once_media").delete().in("id",batch.map(x=>x.id));
  if(deleteError){failedOnce+=batch.length;continue;}
  removedOnce+=batch.length;
 }
 return json({ok:failed===0&&failedOnce===0,removed_stories:removed,failed_stories:failed,removed_expired_view_once:removedOnce,failed_expired_view_once:failedOnce,remaining_limit_reached:(expired||[]).length===500||(expiredOnce||[]).length===500},failed||failedOnce?207:200);
});
