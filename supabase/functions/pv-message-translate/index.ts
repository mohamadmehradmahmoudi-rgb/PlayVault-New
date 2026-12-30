import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SITE = "https://mohamadmehradmahmoudi-rgb.github.io";
const cors = {"Access-Control-Allow-Origin":SITE,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE)return json({error:"forbidden_origin"},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"method_not_allowed"},405);
 const authorization=req.headers.get("authorization")||"";if(!authorization.startsWith("Bearer "))return json({error:"authentication_required"},401);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY");
 if(!url||!anon)return json({error:"server_not_configured"},503);
 const client=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)return json({error:"invalid_session"},401);
 let body:any;try{body=await req.json()}catch{return json({error:"invalid_json"},400)}
 const text=typeof body?.text==="string"?body.text.trim():"";
 const target=typeof body?.target_language==="string"?body.target_language.trim().toLowerCase():"";
 if(!text||text.length>2000||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(target))return json({error:"invalid_translation_request"},400);
 const endpoint=Deno.env.get("PLAYVAULT_TRANSLATION_URL");
 const apiKey=Deno.env.get("PLAYVAULT_TRANSLATION_API_KEY")||"";
 if(!endpoint)return json({error:"translation_provider_not_configured"},503);
 let parsed:URL;try{parsed=new URL(endpoint);if(parsed.protocol!=="https:")throw new Error()}catch{return json({error:"invalid_provider_configuration"},503)}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(parsed.href,{method:"POST",headers:{"content-type":"application/json",...(apiKey?{"authorization":"Bearer "+apiKey}:{})},body:JSON.stringify({q:text,source:"auto",target,format:"text"}),signal:controller.signal});
  if(!response.ok)return json({error:"translation_provider_error"},502);
  const result=await response.json().catch(()=>null);
  const translated=typeof result?.translatedText==="string"?result.translatedText.trim():"";
  if(!translated||translated.length>6000)return json({error:"invalid_provider_response"},502);
  return json({translated_text:translated,target_language:target});
 }catch{return json({error:"translation_timeout_or_unavailable"},502)}
 finally{clearTimeout(timer)}
});
