import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE_ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";
const corsHeaders = {"Access-Control-Allow-Origin":SITE_ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
function json(data:unknown,status=200){return new Response(JSON.stringify(data),{status,headers:{...corsHeaders,"Content-Type":"application/json; charset=utf-8"}});}
async function fetchWithTimeout(url:string,init:RequestInit,ms:number){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{return await fetch(url,{...init,signal:c.signal});}finally{clearTimeout(t);}}
function parseModelJson(raw:string){const s=raw.trim().replace(/^`{3}(?:json)?\s*/i,"").replace(/\s*`{3}$/i,"");return JSON.parse(s);}
const REQUIRED=["package.json","app.json","eas.json","tsconfig.json","App.tsx","src/lib/supabase.ts","README.md"];

function localFallback(type:string,messages:any[],currentHtml:string,currentFiles:any){
 const prompt=String(messages[messages.length-1]?.content||"").slice(0,1000);
 if(currentHtml||Object.keys(currentFiles||{}).length)return null;
 const safe=(s:string)=>s.replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c));
 const title="پروژه جدید PlayVault";
 if(type==="web"){
  const html="<!doctype html><html lang=\"fa\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#050505\"><title>"+title+"</title><style>*{box-sizing:border-box}body{margin:0;background:#050505;color:#f5f5f5;font-family:Tahoma,Arial,sans-serif;line-height:1.9}.wrap{max-width:980px;margin:auto;padding:28px 20px}.nav{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #333;padding:16px 0}.brand{font-weight:900;letter-spacing:1px}.hero{padding:90px 0 70px}.tag{color:#aaa;font-size:12px;letter-spacing:2px}.hero h1{font-size:clamp(34px,7vw,64px);line-height:1.35;margin:12px 0}.hero p{color:#bbb;max-width:650px}.btn{display:inline-block;background:#fff;color:#000;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold;margin-top:12px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin:32px 0}.card{border:1px solid #333;border-radius:16px;padding:20px;background:#101010}.card h2{font-size:18px}.card p{color:#aaa;font-size:14px}footer{border-top:1px solid #333;padding:24px 0;color:#888;font-size:12px}@media(max-width:600px){.hero{padding:55px 0}.wrap{padding:20px 16px}}</style></head><body><main class=\"wrap\"><nav class=\"nav\"><div class=\"brand\">PLAYVAULT STUDIO</div><span>نسخهٔ مستقل</span></nav><section class=\"hero\"><span class=\"tag\">LOCAL STARTER · OFFLINE FALLBACK</span><h1>"+title+"</h1><p>این پروژه از قالب محلی PlayVault ساخته شده است. درخواست اصلی شما ثبت شد؛ برای تبدیل آن به نسخهٔ دقیق و اختصاصی، موتور هوش مصنوعی باید در دسترس باشد.</p><a class=\"btn\" href=\"#features\">مشاهده بخش‌ها</a></section><section id=\"features\" class=\"grid\"><article class=\"card\"><h2>ساختار آماده</h2><p>صفحه واکنش‌گرا با HTML و CSS مستقل.</p></article><article class=\"card\"><h2>قابل ویرایش</h2><p>کد پروژه در Studio قابل مشاهده و تغییر است.</p></article><article class=\"card\"><h2>درخواست شما</h2><p>"+safe(prompt)+"</p></article></section><footer>ساخته‌شده با موتور قالب محلی PlayVault · بدون وابستگی به API در این مرحله</footer></main></body></html>";
  return {provider_used:"local-fallback",engine_mode:"local_template_fallback",project_type:"web",title,summary:"موتورهای آنلاین در دسترس نبودند؛ یک قالب پایهٔ محلی ساخته شد. این خروجی پاسخ هوشمند کامل به درخواست شما نیست و برای اجرای دقیق درخواست باید موتور اصلی دوباره در دسترس باشد.",html};
 }
 const files=[
  {path:"package.json",content:JSON.stringify({name:"playvault-mobile-app",version:"1.0.0",private:true,main:"node_modules/expo/AppEntry.js",scripts:{start:"expo start",android:"expo start --android",ios:"expo start --ios",web:"expo start --web"},dependencies:{"@expo/vector-icons":"^14.1.0","@supabase/supabase-js":"^2.57.0","expo":"~54.0.0","expo-status-bar":"~3.0.0","react":"19.1.0","react-native":"0.81.4"},devDependencies:{"@types/react":"~19.1.10","typescript":"~5.9.2"},engines:{node:">=20"}},null,2)},
  {path:"app.json",content:JSON.stringify({expo:{name:"PlayVault App",slug:"playvault-app",version:"1.0.0",orientation:"portrait",userInterfaceStyle:"dark",newArchEnabled:true,ios:{supportsTablet:true,bundleIdentifier:"com.playvault.app"},android:{package:"com.playvault.app",adaptiveIcon:{backgroundColor:"#050505"}},plugins:[]}},null,2)},
  {path:"eas.json",content:JSON.stringify({cli:{version:">= 16.0.0",appVersionSource:"remote"},build:{development:{developmentClient:true,distribution:"internal"},preview:{distribution:"internal",android:{buildType:"apk"}},production:{android:{buildType:"app-bundle"}}},submit:{production:{}}},null,2)},
  {path:"tsconfig.json",content:JSON.stringify({extends:"expo/tsconfig.base",compilerOptions:{strict:true}},null,2)},
  {path:"App.tsx",content:"import React from 'react';\nimport { SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';\nexport default function App(){return <SafeAreaView style={s.root}><StatusBar barStyle=\"light-content\"/><View style={s.card}><Text style={s.kicker}>PLAYVAULT STUDIO · LOCAL STARTER</Text><Text style={s.title}>پروژه جدید</Text><Text style={s.body}>این قالب پایه به‌صورت محلی ساخته شده است. برای پیاده‌سازی دقیق درخواست، موتور هوش مصنوعی باید در دسترس باشد.</Text><Text style={s.note}>درخواست: "+safe(prompt)+"</Text></View></SafeAreaView>}\nconst s=StyleSheet.create({root:{flex:1,backgroundColor:'#050505',justifyContent:'center',padding:22},card:{borderWidth:1,borderColor:'#333',borderRadius:22,padding:22,backgroundColor:'#101010'},kicker:{color:'#aaa',fontSize:10,letterSpacing:1},title:{color:'#fff',fontSize:30,fontWeight:'800',marginTop:18,textAlign:'right'},body:{color:'#ccc',fontSize:15,lineHeight:26,marginTop:12,textAlign:'right'},note:{color:'#888',fontSize:12,marginTop:22,textAlign:'right'}});"},
  {path:"src/lib/supabase.ts",content:"import { createClient } from '@supabase/supabase-js';\nconst url=process.env.EXPO_PUBLIC_SUPABASE_URL||'';\nconst anon=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY||'';\nexport const supabase=url&&anon?createClient(url,anon):null;"},
  {path:"README.md",content:"# PlayVault Mobile Starter\n\nاین قالب پایه به‌صورت محلی ایجاد شده است و پیاده‌سازی کامل درخواست نیست.\n\n## اجرا\n- Node.js 20+\n- npm install\n- npx expo start\n\n## Supabase\nدر صورت نیاز، متغیرهای EXPO_PUBLIC_SUPABASE_URL و EXPO_PUBLIC_SUPABASE_ANON_KEY را در محیط محلی تنظیم کنید. هرگز service role key را در اپ قرار ندهید.\n\n## ساخت\nبرای APK/AAB باید EAS Build را جداگانه پیکربندی و اجرا کنید. این فایل‌ها به‌معنای ساخته‌شدن APK یا امضای iOS نیستند.\n"}
 ];
 return {provider_used:"local-fallback",engine_mode:"local_template_fallback",project_type:"mobile",title,summary:"موتورهای آنلاین در دسترس نبودند؛ اسکلت پایهٔ Expo به‌صورت محلی ساخته شد. این خروجی پاسخ هوشمند کامل به درخواست شما نیست و برای اجرای دقیق درخواست باید موتور اصلی دوباره در دسترس باشد.",files};
}

Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("Origin");if(origin&&origin!==SITE_ORIGIN)return new Response("Forbidden origin",{status:403});
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});if(req.method!=="POST")return json({error:"فقط POST پذیرفته می‌شود."},405);
 try{
  const authorization=req.headers.get("Authorization");if(!authorization?.startsWith("Bearer "))return json({error:"برای استفاده وارد حساب شوید."},401);
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),groq=Deno.env.get("GROQ_API_KEY"),openAi=Deno.env.get("OPENAI_API_KEY");if(!url||!anon)return json({error:"تنظیمات امن اتصال کامل نیست."},503);
  const sb=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:auth,error:authErr}=await sb.auth.getUser();if(authErr||!auth.user)return json({error:"نشست معتبر نیست؛ دوباره وارد شوید."},401);
  const {data:profile,error:profileErr}=await sb.from("profiles").select("role").eq("id",auth.user.id).maybeSingle();if(profileErr)return json({error:"بررسی نقش حساب ناموفق بود."},503);
  let owner=false;try{const {data}=await sb.rpc("pv_emergency_is_owner_self");owner=data===true;}catch{}
  const role=String(profile?.role||"").toLowerCase();
  let pro=false;
  if(!owner&&role!=="admin"&&role!=="owner"){
   try{const {data:plans,error:planError}=await sb.rpc("pv24_my_plan");if(!planError&&Array.isArray(plans))pro=plans.some((p:any)=>p?.active===true&&typeof p?.plan_key==="string"&&p.plan_key!=="free");}catch{}
  }
  if(!owner&&role!=="admin"&&role!=="owner"&&!pro)return json({error:"سازنده هوشمند فقط برای مالک، مدیران و کاربران دارای اشتراک فعال Pro/Plus در دسترس است."},403);
  let body:any;try{body=await req.json();}catch{return json({error:"بدنه درخواست نامعتبر است."},400);}
  const type=body.project_type==="mobile"?"mobile":"web";
  if(!Array.isArray(body.messages)||body.messages.length<1||body.messages.length>8)return json({error:"تاریخچه گفت‌وگو معتبر نیست."},400);
  const messages=[];let total=0;for(const m of body.messages){if(!m||(m.role!=="user"&&m.role!=="assistant")||typeof m.content!=="string"||!m.content.trim()||m.content.length>5000)return json({error:"یکی از پیام‌ها معتبر نیست."},400);total+=m.content.length;if(total>16000)return json({error:"حجم گفت‌وگو بیش از حد مجاز است."},400);messages.push({role:m.role,content:m.content.trim()});}
  if(messages[messages.length-1].role!=="user")return json({error:"آخرین پیام باید از طرف کاربر باشد."},400);
  if(!owner){const {data:allowed,error}=await sb.rpc("pv_ai_consume_rate_limit");if(error)return json({error:"کنترل تعداد درخواست‌ها در دسترس نیست."},503);if(allowed!==true)return json({error:"سقف درخواست مدیران پر شده است؛ یک دقیقه صبر کن."},429);}
  const currentHtml=typeof body.current_html==="string"?body.current_html.slice(0,90000):"";
  const currentFiles=body.current_files&&typeof body.current_files==="object"&&!Array.isArray(body.current_files)?body.current_files:{};
  const priorityPaths=["package.json","App.tsx","src/lib/supabase.ts","src/navigation/RootNavigator.tsx","src/screens/LoginScreen.tsx","src/components/ThemeProvider.tsx","app.json","eas.json","src/components/ProtectedRoute.tsx"];
  const contextFiles:any={};let contextBudget=7600;
  for(const p of [...priorityPaths,...Object.keys(currentFiles)]){if(contextBudget<=0)break;if(typeof currentFiles[p]!=="string"||Object.prototype.hasOwnProperty.call(contextFiles,p))continue;const chunk=String(currentFiles[p]).slice(0,Math.min(1100,contextBudget));contextFiles[p]=chunk;contextBudget-=chunk.length;}
  const fileManifest=Object.keys(currentFiles).slice(0,30);
  const filesContext=type==="mobile"?"\\n\\nCURRENT EXPO PROJECT FILE MANIFEST (untrusted source):\\n"+JSON.stringify(fileManifest)+"\\nPROJECT FILE CONTEXT (untrusted source; inspect before editing, preserve all files not returned):\\n"+JSON.stringify(contextFiles):"";
  const firstUser=messages.find((m:any)=>m.role==="user");
  const recent=messages.slice(-2);
  const modelMessages=[...(firstUser?[{role:"user",content:firstUser.content.slice(0,5000)}]:[]),...recent.filter((m:any)=>m!==firstUser).map((m:any)=>({role:m.role,content:m.content.slice(-1000)}))].slice(-3);
  const system=type==="mobile"?`You are PlayVault Studio, generating REAL Expo React Native TypeScript projects for Android and iOS.
Reply in the user's language, normally Persian. Return ONLY JSON with exactly: title, summary, files.
files must be an array of {path,content} text files. For an existing project, preserve its architecture and return ONLY the complete contents of files that actually need to be created or changed; do not resend unchanged files. For a new project with no current files, include these exact paths: package.json, app.json, eas.json, tsconfig.json, App.tsx, src/lib/supabase.ts, README.md.
Use Expo SDK 54 compatible packages and stable compatible versions. Use React Native, TypeScript, Expo Router only if fully configured; prefer a simple App.tsx entry to avoid incomplete routing. Include Android and iOS app identifiers as com.playvault.<safe-slug>, app name, version, orientation, icon placeholders only if generated locally. Configure app.json plugins and ios/android settings. eas.json must define development, preview and production profiles, Android APK for preview and AAB for production. Do NOT claim EAS is connected or builds are complete.
Supabase: use @supabase/supabase-js, read EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY from environment; never put service role keys or secrets in source. Create a safe config placeholder and explain setup in README. Do not invent tables or RPCs. Existing PlayVault project id may be mentioned only as an optional documented value, but never invent anon key.
Create functional, polished, accessible Persian RTL-first UI with English language switch when asked. Preserve existing requested features. No external secret values.
For broad requests, internally prioritize the work as a coherent sequence of small patches. In this response return the highest-priority complete patch of at most 5 changed files; preserve every other file. Use the complete file manifest and provided snippets to avoid breaking imports. In summary, state what this batch completed and name the next logical batch. Never claim the whole project is complete from one patch. Ensure imports and package dependencies are consistent. Do not include node_modules, lockfiles, binaries or generated native folders; Expo prebuild creates native Android/iOS projects.
Max 30 files and 120000 total characters. Valid JSON only.`:`You are PlayVault Studio, a private website and web-app builder. Return ONLY JSON with title, summary, html. html must be a complete standalone responsive HTML document. Modify CURRENT PROJECT HTML when provided. Implement client-side behavior, never fake backend/auth/payments. No secrets, external scripts, tracking, malware, network requests or iframe escape. Persian RTL-first. Keep HTML <=90000 characters.`;
  const groqModel=Deno.env.get("GROQ_MODEL_COMPLEX")||Deno.env.get("GROQ_MODEL")||"openai/gpt-oss-120b";
  const openAiModel=Deno.env.get("OPENAI_BUILDER_MODEL")||Deno.env.get("OPENAI_STRONG_MODEL")||"gpt-4o";
  const responseMessages=[{role:"system",content:system+(type==="mobile"?filesContext:(currentHtml?"\\nCURRENT HTML:\\n"+currentHtml:"\\nCreate a new web project."))},...(type==="mobile"?modelMessages:messages)];
  const providers=[
    ...(openAi?[{name:"openai",key:openAi,url:"https://api.openai.com/v1/chat/completions",model:openAiModel,maxTokens:type==="mobile"?5200:7000}]:[]),
    ...(groq?[{name:"groq",key:groq,url:"https://api.groq.com/openai/v1/chat/completions",model:groqModel,maxTokens:type==="mobile"?1900:2400}]:[])
  ];
  let payload:any=null,providerUrl="",providerName="",providerKey="",model="";
  const providerFailures:any[]=[];
  const requestBodyFor=(p:any)=>({model:p.model,messages:p.name==="groq"?responseMessages.map((m:any,i:number)=>i===0?{...m,content:m.content.slice(0,11500)}:{...m,content:m.content.slice(0,750)}):responseMessages,temperature:0.1,max_tokens:p.maxTokens,response_format:{type:"json_object"}});
  for(const provider of providers){
    try{
      const response=await fetchWithTimeout(provider.url,{method:"POST",headers:{Authorization:`Bearer ${provider.key}`,"Content-Type":"application/json"},body:JSON.stringify(requestBodyFor(provider))},provider.name==="openai"?25000:30000);
      const candidate=await response.json().catch(()=>null);
      const candidateText=candidate?.choices?.[0]?.message?.content;
      if(response.ok&&typeof candidateText==="string"&&candidateText.trim()){
        payload=candidate;providerUrl=provider.url;providerName=provider.name;providerKey=provider.key;model=provider.model;break;
      }
      const code=String(candidate?.error?.code||candidate?.error?.type||"provider_error").slice(0,80);
      providerFailures.push({provider:provider.name,status:response.status,code});
      console.error("builder provider failed",provider.name,response.status,code);
    }catch(error){
      providerFailures.push({provider:provider.name,status:0,code:"network_or_timeout"});
      console.error("builder provider network failure",provider.name,error instanceof Error?error.name:"unknown");
    }
  }
  if(!payload){const fallback=localFallback(type,messages,currentHtml,currentFiles);if(fallback)return json({...fallback,diagnostic:{providers:providerFailures,request_id:crypto.randomUUID()}});return json({error:"موتورهای هوش مصنوعی فعلاً پاسخ ندادند؛ برای جلوگیری از خراب‌شدن پروژهٔ موجود، تغییر محلی خودکار اعمال نشد.",diagnostic:{providers:providerFailures,request_id:crypto.randomUUID()}},502);}
  const raw=payload?.choices?.[0]?.message?.content;if(typeof raw!=="string"||!raw.trim())return json({error:"پاسخ موتور خالی بود."},502);
  let result:any;try{result=parseModelJson(raw);}catch{
   console.warn("builder returned malformed JSON; attempting one repair pass");
   const repairBody={model,messages:[{role:"system",content:"Repair the supplied model output into one valid JSON object. Do not add or remove file paths. Return only JSON with keys title, summary, files. Each files item must have path and content."},{role:"user",content:raw.slice(0,6000)}],temperature:0,max_tokens:type==="mobile"?1800:2400,response_format:{type:"json_object"}};
   const repair=await fetchWithTimeout(providerUrl,{method:"POST",headers:{Authorization:`Bearer ${providerKey}`,"Content-Type":"application/json"},body:JSON.stringify(repairBody)},20000);
   const repaired=await repair.json().catch(()=>null);const repairedRaw=repaired?.choices?.[0]?.message?.content;
   if(!repair.ok||typeof repairedRaw!=="string")return json({error:"پاسخ موتور JSON معتبر نبود و تلاش خودکار برای ترمیم هم موفق نشد.",diagnostic:{provider:providerName,repair_status:repair.status,providers:providerFailures}},502);
   try{result=parseModelJson(repairedRaw);}catch{return json({error:"پاسخ موتور پس از ترمیم هم JSON معتبر نبود."},502);}
  }
  if(type==="mobile"){
   if(!Array.isArray(result.files)||result.files.length<1||result.files.length>(Object.keys(currentFiles).length?5:12))return json({error:"تعداد فایل‌های خروجی معتبر نیست؛ تغییرات را به بخش کوچک‌تری تقسیم کن."},502);
   const out:any[]=[];let size=0;const seen=new Set<string>();
   for(const f of result.files){if(!f||typeof f.path!=="string"||typeof f.content!=="string")return json({error:"ساختار یکی از فایل‌های پروژه معتبر نیست."},502);const path=f.path.replace(/^\.\//,"");if(path.startsWith("/")||path.split("/").includes("..")||! /^[A-Za-z0-9._/-]+$/.test(path)||seen.has(path))return json({error:"مسیر فایل نامعتبر یا تکراری است."},502);seen.add(path);size+=f.content.length;if(size>120000)return json({error:"پروژه بیش از حد بزرگ است؛ درخواست را ساده‌تر کن."},502);out.push({path,content:f.content});}
   const combinedPaths=new Set([...Object.keys(currentFiles),...seen]);const missing=REQUIRED.filter(p=>!combinedPaths.has(p));if(missing.length)return json({error:"پروژه هنوز فایل‌های ضروری را ندارد: "+missing.join(", ")},502);
   return json({provider_used:providerName,project_type:"mobile",title:String(result.title||"اپ PlayVault").slice(0,80),summary:String(result.summary||"پروژه Expo آماده بررسی است.").slice(0,1500),files:out,model});
  }
  if(typeof result.html!=="string"||!result.html.toLowerCase().includes("<html")||result.html.length>90000)return json({error:"نسخه HTML کامل و معتبر تولید نشد."},502);
  return json({provider_used:providerName,project_type:"web",title:String(result.title||"پروژه PlayVault").slice(0,80),summary:String(result.summary||"نسخه جدید آماده شد.").slice(0,1500),html:result.html,model});
 }catch(e){console.error("builder internal error",e instanceof Error?e.name:"unknown");return json({error:"خطای داخلی در سازنده هوشمند رخ داد."},500);}
});