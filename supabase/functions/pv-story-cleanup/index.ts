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
 return json({ok:failed===0,removed,failed,remaining_limit_reached:(expired||[]).length===500},failed?207:200);
});
