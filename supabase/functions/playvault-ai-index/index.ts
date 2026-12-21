import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SITE_ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";
const corsHeaders = {"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
function json(data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:{...corsHeaders,"Content-Type":"application/json; charset=utf-8"}});}
Deno.serve(async(req:Request):Promise<Response>=>{
 const origin=req.headers.get("Origin");if(origin&&origin!==SITE_ORIGIN)return new Response("Forbidden origin",{status:403});
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});if(req.method!=="POST")return json({error:"فقط POST پذیرفته می‌شود."},405);
 const authorization=req.headers.get("Authorization");if(!authorization?.startsWith("Bearer "))return json({error:"ورود به حساب لازم است."},401);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),openAiKey=Deno.env.get("OPENAI_API_KEY");
 if(!url||!anon)return json({error:"تنظیمات Supabase ناقص است."},500);
 if(!openAiKey)return json({error:"برای فعال‌کردن RAG معنایی، مدیر باید OPENAI_API_KEY را در Edge Function Secrets ثبت کند."},503);
 const supabase=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:userData,error:userError}=await supabase.auth.getUser();if(userError||!userData.user)return json({error:"نشست معتبر نیست."},401);
 const {data:assurance,error:assuranceError}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
 if(assuranceError||assurance?.currentLevel!=="aal2")return json({error:"برای ایندکس دانش، ابتدا تأیید دومرحله‌ای حساب مدیر یا مالک را کامل کن."},403);
 const {data:emergencyMode,error:emergencyModeError}=await supabase.rpc("pv_emergency_public_status");
 if(emergencyModeError)return json({error:"وضعیت اضطراری سایت قابل بررسی نیست."},503);
 const {data:isOwner,error:ownerError}=await supabase.rpc("pv_emergency_is_owner_self");
 if(emergencyMode?.safe_mode&&(ownerError||isOwner!==true))return json({error:"PlayVault در حالت امن است؛ فقط مالک دسترسی دارد."},423);
 const {data:profile,error:profileError}=await supabase.from("profiles").select("role").eq("id",userData.user.id).maybeSingle();
 if(isOwner!==true&&(profileError||profile?.role!=="admin"))return json({error:"فقط مدیر یا مالک مجاز به ایندکس دانش است."},403);
 const {data:docs,error:docsError}=await supabase.rpc("pv_ai_list_knowledge_for_embedding",{p_limit:50});
 if(docsError)return json({error:"خواندن اسناد برای ایندکس ناموفق بود."},503);
 if(!Array.isArray(docs)||docs.length===0)return json({ok:true,indexed:0,message:"همه اسناد فعلی قبلاً ایندکس شده‌اند."});
 const input=docs.map((d:any)=>(String(d.title||"")+String.fromCharCode(10)+String(d.content||"")).slice(0,8000));
 const embeddingResponse=await fetch("https://api.openai.com/v1/embeddings",{method:"POST",headers:{Authorization:"Bearer "+openAiKey,"Content-Type":"application/json"},body:JSON.stringify({model:"text-embedding-3-small",input,encoding_format:"float"})});
 const embeddingPayload=await embeddingResponse.json().catch(()=>null);
 if(!embeddingResponse.ok||!Array.isArray(embeddingPayload?.data))return json({error:"ساخت Embedding از سرویس ارائه‌دهنده ناموفق بود."},502);
 const ordered=embeddingPayload.data.slice().sort((a:any,b:any)=>a.index-b.index);let indexed=0;
 for(let i=0;i<docs.length;i++){const vector=ordered[i]?.embedding;if(!Array.isArray(vector)||vector.length!==1536)continue;
  const {data,error}=await supabase.rpc("pv_ai_store_knowledge_embedding",{p_id:docs[i].id,p_embedding:"["+vector.join(",")+"]"});if(!error&&data===true)indexed++;
 }
 return json({ok:true,indexed,total:docs.length,remaining:docs.length-indexed});
});
