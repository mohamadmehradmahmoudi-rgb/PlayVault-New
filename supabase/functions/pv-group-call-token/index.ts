import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SITE="https://mohamadmehradmahmoudi-rgb.github.io";
const cors={"Access-Control-Allow-Origin":SITE,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin");if(origin&&origin!==SITE)return json({error:"forbidden_origin"},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"method_not_allowed"},405);
 const authorization=req.headers.get("authorization")||"";if(!authorization.startsWith("Bearer "))return json({error:"authentication_required"},401);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY");if(!url||!anon)return json({error:"server_not_configured"},503);
 const client=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)return json({error:"invalid_session"},401);
 let body:any;try{body=await req.json()}catch{return json({error:"invalid_json"},400)}
 const roomId=body?.room_id;if(typeof roomId!=="string"||!/^[0-9a-f-]{36}$/i.test(roomId))return json({error:"invalid_room_id"},400);
 const {data:room,error:roomError}=await client.from("pv_group_call_rooms").select("id,status,expires_at,provider").eq("id",roomId).maybeSingle();
 if(roomError)return json({error:"room_lookup_failed"},500);
 if(!room||room.status==="ended"||new Date(room.expires_at).getTime()<=Date.now())return json({error:"room_unavailable"},404);
 const {data:membership,error:memberError}=await client.from("pv_group_call_participants").select("room_id").eq("room_id",roomId).eq("user_id",user.id).maybeSingle();
 if(memberError)return json({error:"membership_check_failed"},500);
 if(!membership)return json({error:"not_a_room_participant"},403);
 if(room.provider!=="livekit")return json({error:"sfu_provider_not_configured",group_calls_enabled:false},503);
 // No provider SDK, API key, or SFU endpoint is configured in this repository.
 // Fail closed rather than minting a fake or unsigned room token.
 return json({error:"sfu_provider_not_configured",group_calls_enabled:false},503);
});
