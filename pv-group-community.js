(function(){
'use strict';
if(window.__pvGroupCommunityLoaded)return;window.__pvGroupCommunityLoaded=true;
const esc=v=>typeof window.pv22Esc==='function'?window.pv22Esc(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const db=()=>typeof pvSupabase!=='undefined'?pvSupabase:null;
const el=id=>document.getElementById(id);
let groups=[],active=null,messages=[],busy=false,currentUser=null,messageCursor=null,messageCursorId=null;
const say=t=>{const n=el('pvGroupStatus');if(n)n.textContent=t||'';};
async function auth(){if(!db())throw Error('اتصال سرور آماده نیست.');const {data,error}=await db().auth.getUser();if(error)throw error;if(!data?.user)throw Error('برای استفاده از گروه‌ها وارد حساب شو.');return data.user;}
function mount(){
 const host=el('community');if(!host||el('pvGroupCommunity'))return;
 const section=document.createElement('section');section.id='pvGroupCommunity';section.className='pv-group-community';
 section.innerHTML='<style>.pv-group-community{margin:22px 0;padding:16px;border:1px solid #303030;border-radius:18px;background:#0b0b0b;color:#f5f5f5}.pv-group-community h3{margin:0 0 6px}.pv-group-community p,.pv-group-community small{color:#aaa}.pv-group-grid{display:grid;grid-template-columns:minmax(210px,.8fr) minmax(0,1.2fr);gap:12px;margin-top:12px}.pv-group-box{border:1px solid #292929;border-radius:13px;padding:12px;min-width:0}.pv-group-list{display:grid;gap:7px;max-height:390px;overflow:auto}.pv-group-item{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:right;padding:10px;border:1px solid #292929;border-radius:10px;background:#111;color:#fff}.pv-group-item small{display:block}.pv-group-community input,.pv-group-community textarea,.pv-group-community select{width:100%;box-sizing:border-box;background:#151515;color:#fff;border:1px solid #393939;border-radius:9px;padding:10px;margin:5px 0}.pv-group-community button{background:#242424;color:#fff;border:1px solid #454545;border-radius:9px;padding:8px 12px;cursor:pointer}.pv-group-community button:disabled{opacity:.5}.pv-group-form{display:grid;gap:7px;margin-top:10px}.pv-group-messages{height:310px;overflow:auto;display:flex;flex-direction:column-reverse;gap:7px;padding:8px;background:#080808;border-radius:10px}.pv-group-message{background:#171717;border:1px solid #292929;border-radius:10px;padding:9px;overflow-wrap:anywhere}.pv-group-message small{display:block;margin-top:4px}.pv-group-send{display:flex;gap:7px;margin-top:8px}.pv-group-send textarea{flex:1;min-width:0}.pv-group-muted{color:#999;font-size:12px}@media(max-width:680px){.pv-group-grid{grid-template-columns:1fr}.pv-group-messages{height:260px}}</style><div><h3>💬 گروه‌های کاربران</h3><p>گروه‌های گفت‌وگو مستقل از کانال‌های رسمی هستند؛ هر کاربر می‌تواند گروه خودش را بسازد و مدیریت کند.</p></div><div class="pv-group-grid"><div class="pv-group-box"><form id="pvGroupSearch" class="pv-group-form"><input name="q" maxlength="60" placeholder="جست‌وجوی گروه‌ها"><button>جست‌وجو</button></form><div id="pvGroupList" class="pv-group-list"><p>در حال بارگذاری گروه‌ها…</p></div><details><summary>＋ ساخت گروه</summary><form id="pvGroupCreate" class="pv-group-form"><input name="name" minlength="2" maxlength="60" required placeholder="نام گروه"><textarea name="description" maxlength="500" placeholder="توضیحات گروه"></textarea><select name="visibility"><option value="public">عمومی</option><option value="private">خصوصی با دعوت‌نامه</option></select><button>ساخت گروه</button></form></details><form id="pvGroupJoinInvite" class="pv-group-form"><input name="token" minlength="64" maxlength="64" required placeholder="کد دعوت گروه خصوصی"><button>پیوستن با دعوت‌نامه</button></form></div><div class="pv-group-box"><div id="pvGroupDetail"><p class="pv-group-muted">برای شروع یک گروه انتخاب کن.</p></div></div></div><p id="pvGroupStatus" class="pv-group-muted" role="status"></p>';
 host.appendChild(section);
 section.addEventListener('click',click);section.addEventListener('submit',submit);
}
async function loadGroups(q=''){
 const {data,error}=await db().rpc('pv_group_discover',{p_search:q||null,p_after:null,p_limit:30});
 if(error)throw error;groups=data||[];renderList();
}
function renderList(){
 const box=el('pvGroupList');if(!box)return;
 box.innerHTML=groups.map(g=>'<div class="pv-group-item"><div><b>'+esc(g.name)+'</b><small>'+esc(g.member_count)+' عضو · '+(g.visibility==='private'?'خصوصی':'عمومی')+'</small></div><button type="button" data-action="open" data-id="'+esc(g.id)+'">'+(g.is_member?'بازکردن':'مشاهده')+'</button></div>').join('')||'<p class="pv-group-muted">گروهی پیدا نشد.</p>';
}
function renderDetail(){
 const box=el('pvGroupDetail');if(!box)return;
 if(!active){box.innerHTML='<p class="pv-group-muted">برای شروع یک گروه انتخاب کن.</p>';return;}
 box.innerHTML='<h3>'+esc(active.name)+'</h3><p>'+esc(active.description||'بدون توضیحات')+'</p><p class="pv-group-muted">'+esc(active.member_count)+' عضو · '+(active.visibility==='private'?'خصوصی':'عمومی')+'</p>'+
 (active.is_member?'<div style="display:flex;gap:7px;flex-wrap:wrap">'+(['owner','admin'].includes(active.my_role)?'<button type="button" data-action="invite">ساخت دعوت‌نامه</button>':'')+'<button type="button" data-action="leave">خروج از گروه</button></div><div id="pvGroupMessages" class="pv-group-messages"><p class="pv-group-muted">در حال بارگذاری پیام‌ها…</p></div><form id="pvGroupSend" class="pv-group-send"><textarea name="body" maxlength="4000" rows="2" required placeholder="پیام گروه…"></textarea><input type="file" name="media" aria-label="پیوست گروه" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf,text/plain,application/zip"><button>ارسال</button></form><small>پیوست‌ها پس از اسکن ClamAV نمایش داده می‌شوند.</small>':'<button type="button" data-action="join">عضویت در گروه</button>')+
 '<div id="pvGroupInviteOutput" class="pv-group-muted"></div>';
}
async function openGroup(id){
 active=groups.find(g=>g.id===id)||null;if(!active)throw Error('گروه پیدا نشد.');
 renderDetail();
 if(active.is_member)await loadMessages();
}
async function loadMessages(){const {data,error}=await db().rpc('pv_group_messages_page',{p_group_id:active.id,p_before:null,p_before_id:null,p_limit:40});if(error)throw error;messages=(data||[]).reverse();messageCursor=(data||[]).length?data[data.length-1].created_at:null;messageCursorId=(data||[]).length?data[data.length-1].id:null;await renderMessages(true)}
async function loadOlderMessages(){if(!active||!messageCursor||busy)return;busy=true;try{const {data,error}=await db().rpc('pv_group_messages_page',{p_group_id:active.id,p_before:messageCursor,p_before_id:messageCursorId,p_limit:40});if(error)throw error;const older=(data||[]).reverse();if(older.length){messages=[...older,...messages];messageCursor=data[data.length-1].created_at;messageCursorId=data[data.length-1].id;await renderMessages(false)}else{messageCursor=null;await renderMessages(false)}}catch(e){say(e.message||'بارگذاری پیام‌های قدیمی‌تر ناموفق بود.')}finally{busy=false}}
async function renderMessages(resetScroll){const box=el('pvGroupMessages');if(!box||!active)return;const ids=messages.map(x=>x.id),mediaByMessage=new Map();if(ids.length){const mr=await db().from('pv_group_media').select('id,message_id,object_path,mime_type').in('message_id',ids);if(mr.error)throw mr.error;await Promise.all((mr.data||[]).map(async item=>{const signed=await db().storage.from('pv-channel-media').createSignedUrl(item.object_path,600);if(!signed.error&&signed.data?.signedUrl){const a=mediaByMessage.get(item.message_id)||[];a.push({...item,url:signed.data.signedUrl});mediaByMessage.set(item.message_id,a)}}))}const olderButton=el('pvGroupOlder');if(olderButton)olderButton.hidden=!messageCursor;box.innerHTML=messages.map(m=>{const media=(mediaByMessage.get(m.id)||[]).map(x=>x.mime_type.startsWith('image/')?'<img loading="lazy" src="'+esc(x.url)+'" alt="پیوست گروه" style="max-width:100%;max-height:300px;border-radius:10px">':x.mime_type.startsWith('video/')?'<video controls preload="none" style="max-width:100%;max-height:300px"><source src="'+esc(x.url)+'" type="'+esc(x.mime_type)+'"></video>':'<a target="_blank" rel="noopener" href="'+esc(x.url)+'">دریافت فایل</a>').join('');return '<div class="pv-group-message"><b>'+esc(m.user_id===active.owner_id?'مالک گروه':'عضو گروه')+'</b><div>'+esc(m.body)+'</div>'+media+'<small>'+esc(new Date(m.created_at).toLocaleString('fa-IR'))+'</small>'+(m.user_id===currentUser?.id||['owner','admin'].includes(active.my_role)?'<button type="button" data-action="delete-message" data-id="'+esc(m.id)+'">حذف پیام</button>':'')+'</div>'}).join('')||'<p class="pv-group-muted">هنوز پیامی ارسال نشده است.</p>';if(resetScroll)box.scrollTop=box.scrollHeight;}
async function click(e){
 const b=e.target.closest('[data-action]');if(!b)return;
 const action=b.dataset.action,id=b.dataset.id;
 try{
  if(action==='open'){await auth();await openGroup(id);return;}
  await auth();
  if(action==='join'){const r=await db().rpc('pv_group_join',{p_group_id:active.id});if(r.error)throw r.error;await loadGroups();active=groups.find(g=>g.id===active.id);await openGroup(active.id);say('به گروه پیوستی.');return;}
  if(action==='invite'){const r=await db().rpc('pv_group_create_invite',{p_group_id:active.id,p_expires_at:null,p_max_uses:50});if(r.error)throw r.error;const out=el('pvGroupInviteOutput');if(out){out.textContent='کد دعوت (فقط همین بار نمایش داده می‌شود): '+r.data;try{await navigator.clipboard.writeText(r.data);out.textContent+=' · کپی شد';}catch(_){}}return;}
  if(action==='load-older'){await loadOlderMessages();return;}
  if(action==='delete-message'){if(!confirm('این پیام حذف شود؟'))return;const r=await db().rpc('pv_group_delete_message',{p_message_id:id});if(r.error)throw r.error;await loadMessages();say('پیام حذف شد.');return;}
  if(action==='leave'){if(!confirm('از این گروه خارج شوی؟'))return;const r=await db().rpc('pv_group_leave',{p_group_id:active.id});if(r.error)throw r.error;active=null;await loadGroups();renderDetail();say('از گروه خارج شدی.');return;}
 }catch(err){say(err?.message||'عملیات انجام نشد.');}
}
async function submit(e){
 const f=e.target;if(!(f instanceof HTMLFormElement))return;
 try{
  if(f.id==='pvGroupSearch'){e.preventDefault();await loadGroups(new FormData(f).get('q')||'');return;}
  if(f.id==='pvGroupCreate'){e.preventDefault();await auth();const d=new FormData(f),r=await db().rpc('pv_group_create',{p_name:String(d.get('name')||'').trim(),p_description:String(d.get('description')||'').trim(),p_visibility:String(d.get('visibility')||'public')});if(r.error)throw r.error;f.reset();await loadGroups();const g=groups.find(x=>x.id===r.data);if(g)await openGroup(g.id);say('گروه ساخته شد.');return;}
  if(f.id==='pvGroupJoinInvite'){e.preventDefault();await auth();const r=await db().rpc('pv_group_join_invite',{p_token:String(new FormData(f).get('token')||'').trim()});if(r.error)throw r.error;f.reset();await loadGroups();const g=groups.find(x=>x.id===r.data);if(g)await openGroup(g.id);say('با دعوت‌نامه به گروه پیوستی.');return;}
  if(f.id==='pvGroupSend'){e.preventDefault();await auth();if(!active)throw Error('گروهی انتخاب نشده است.');const d=new FormData(f),r=await db().rpc('pv_group_send_message',{p_group_id:active.id,p_body:String(d.get('body')||'').trim()});if(r.error)throw r.error;const file=f.querySelector('input[name="media"]')?.files?.[0];if(file){try{const path=await uploadGroupFile(file,active.id);const meta=await db().from('pv_group_media').insert({group_id:active.id,message_id:r.data,uploaded_by:currentUser.id,object_path:path,mime_type:file.type,byte_size:file.size});if(meta.error)throw meta.error;say('پیام ارسال شد؛ پیوست پس از اسکن نمایش داده می‌شود.')}catch(err){say('پیام ارسال شد، اما پیوست بارگذاری نشد: '+(err.message||'خطا'))}}f.reset();await loadMessages();return;}
 }catch(err){say(err?.message||'ثبت اطلاعات ناموفق بود.');}
}
async function init(){
 mount();if(!db())return;
 try{await auth();await loadGroups();}catch(e){say(e?.message||'برای دیدن گروه‌ها وارد حساب شو.');}
 db().auth.onAuthStateChange(event=>{if(['SIGNED_IN','TOKEN_REFRESHED'].includes(event))setTimeout(()=>loadGroups().catch(e=>say(e.message)),0);if(event==='SIGNED_OUT'){groups=[];active=null;messages=[];renderList();renderDetail();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();