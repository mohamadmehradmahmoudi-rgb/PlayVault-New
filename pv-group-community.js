(function(){
'use strict';
if(window.__pvGroupCommunityLoaded)return;window.__pvGroupCommunityLoaded=true;
const esc=v=>typeof window.pv22Esc==='function'?window.pv22Esc(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const db=()=>typeof pvSupabase!=='undefined'?pvSupabase:null;
const el=id=>document.getElementById(id);
let groups=[],active=null,messages=[],busy=false,currentUser=null,messageCursor=null,messageCursorId=null,groupHost=null,groupMarker=null,activeTopic=null,groupTopics=[];
const say=t=>{const n=el('pvGroupStatus');if(n)n.textContent=t||'';};
async function auth(){if(!db())throw Error('اتصال سرور آماده نیست.');const {data,error}=await db().auth.getUser();if(error)throw error;if(!data?.user){currentUser=null;throw Error('برای استفاده از گروه‌ها وارد حساب شو.');}currentUser=data.user;return currentUser;}
function mount(){
 const host=el('community');if(!host||el('pvGroupCommunity'))return;
 const section=document.createElement('section');section.id='pvGroupCommunity';section.className='pv-group-community';groupHost=host;groupMarker=document.createComment('pv-group-community-anchor');host.appendChild(groupMarker);
 section.innerHTML='<style>.pv-group-community{margin:22px 0;padding:16px;border:1px solid #303030;border-radius:18px;background:#0b0b0b;color:#f5f5f5}.pv-group-community h3{margin:0 0 6px}.pv-group-community p,.pv-group-community small{color:#aaa}.pv-group-grid{display:grid;grid-template-columns:minmax(210px,.8fr) minmax(0,1.2fr);gap:12px;margin-top:12px}.pv-group-box{border:1px solid #292929;border-radius:13px;padding:12px;min-width:0}.pv-group-list{display:grid;gap:7px;max-height:390px;overflow:auto}.pv-group-item{display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:right;padding:10px;border:1px solid #292929;border-radius:10px;background:#111;color:#fff}.pv-group-item small{display:block}.pv-group-community input,.pv-group-community textarea,.pv-group-community select{width:100%;box-sizing:border-box;background:#151515;color:#fff;border:1px solid #393939;border-radius:9px;padding:10px;margin:5px 0}.pv-group-community button{background:#242424;color:#fff;border:1px solid #454545;border-radius:9px;padding:8px 12px;cursor:pointer}.pv-group-community button:disabled{opacity:.5}.pv-group-form{display:grid;gap:7px;margin-top:10px}.pv-group-messages{height:310px;overflow:auto;display:flex;flex-direction:column;gap:7px;padding:8px;background:#080808;border-radius:10px}.pv-group-message{background:#171717;border:1px solid #292929;border-radius:10px;padding:9px;overflow-wrap:anywhere}.pv-group-message small{display:block;margin-top:4px}.pv-group-send{display:flex;gap:7px;margin-top:8px}.pv-group-send textarea{flex:1;min-width:0}.pv-group-muted{color:#999;font-size:12px}@media(max-width:680px){.pv-group-grid{grid-template-columns:1fr}.pv-group-messages{height:260px}}</style><div><h3>💬 گروه‌های کاربران</h3><p>گروه‌های گفت‌وگو مستقل از کانال‌های رسمی هستند؛ هر کاربر می‌تواند گروه خودش را بسازد و مدیریت کند.</p></div><div class="pv-group-grid"><div class="pv-group-box"><form id="pvGroupSearch" class="pv-group-form"><input name="q" maxlength="60" placeholder="جست‌وجوی گروه‌ها"><button>جست‌وجو</button></form><div id="pvGroupList" class="pv-group-list"><p>در حال بارگذاری گروه‌ها…</p></div><details><summary>＋ ساخت گروه</summary><form id="pvGroupCreate" class="pv-group-form"><input name="name" minlength="2" maxlength="60" required placeholder="نام گروه"><textarea name="description" maxlength="500" placeholder="توضیحات گروه"></textarea><select name="visibility"><option value="public">عمومی</option><option value="private">خصوصی با دعوت‌نامه</option></select><button>ساخت گروه</button></form></details><form id="pvGroupJoinInvite" class="pv-group-form"><input name="token" minlength="64" maxlength="64" required placeholder="کد دعوت گروه خصوصی"><button>پیوستن با دعوت‌نامه</button></form></div><div class="pv-group-box"><div id="pvGroupDetail"><p class="pv-group-muted">برای شروع یک گروه انتخاب کن.</p></div></div></div><p id="pvGroupStatus" class="pv-group-muted" role="status"></p>';
 host.insertBefore(section,groupMarker.nextSibling);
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
 const panel=el('pvGroupCommunity');
 if(!active){panel?.classList.remove('pv-group-chat-open');if(panel&&groupHost&&panel.parentElement!==groupHost)groupHost.insertBefore(panel,groupMarker?.nextSibling||null);box.innerHTML='<p class="pv-group-muted">برای شروع یک گروه انتخاب کن.</p>';return;}
 /* A true body-level portal prevents transformed/scrolling application shells from trapping fixed overlays. */
 if(panel&&panel.parentElement!==document.body)document.body.appendChild(panel);
 panel?.classList.add('pv-group-chat-open');
 box.innerHTML='<button type="button" class="pv-group-back mini" data-action="back">← بازگشت به گروه‌ها</button><h3>'+esc(active.name)+'</h3><p>'+esc(active.description||'بدون توضیحات')+'</p><details class="pv-group-status"><summary>وضعیت و دسترسی گروه</summary><p class="pv-group-muted">'+esc(active.member_count)+' عضو · '+(active.visibility==='private'?'خصوصی':'عمومی')+' · '+(active.is_member?'عضو هستی':'هنوز عضو نیستی')+(active.my_role?' · نقش: '+esc(active.my_role):'')+'</p></details>'+
 (active.is_member?'<details class="pv-group-options"><summary>⚙️ گزینه‌ها و مدیریت گروه</summary><div style="display:flex;gap:7px;flex-wrap:wrap;padding-top:10px">'+(['owner','admin'].includes(active.my_role)?'<button type="button" data-action="invite">ساخت دعوت‌نامه</button><button type="button" data-action="members">اعضا و مدیران</button>':'<button type="button" data-action="members">فهرست اعضا</button>')+'<button type="button" data-action="leave">خروج از گروه</button></div></details><div id="pvGroupMessages" class="pv-group-messages"><p class="pv-group-muted">در حال بارگذاری پیام‌ها…</p></div><form id="pvGroupSend" class="pv-group-send"><textarea name="body" maxlength="4000" rows="2" required placeholder="پیام گروه…"></textarea><input type="file" name="media" aria-label="پیوست گروه" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,application/pdf,text/plain,application/zip"><button>ارسال</button></form><small>پیوست‌ها پس از اسکن ClamAV نمایش داده می‌شوند.</small>':'<button type="button" data-action="join">عضویت در گروه</button>')+
 '<div id="pvGroupInviteOutput" class="pv-group-muted"></div>';
}
async function fetchGroupMessages(before,beforeId,limit){
 let r=await db().rpc('pv_group_topic_messages_page',{p_group_id:active.id,p_topic_id:activeTopic,p_before:before||null,p_before_id:beforeId||null,p_limit:limit});
 if(r.error&&r.error.code==='PGRST202'){
  if(activeTopic)throw Error('برای استفاده از موضوعات گروه، مهاجرت جدید دیتابیس باید اعمال شود.');
  r=await db().rpc('pv_group_messages_page',{p_group_id:active.id,p_before:before||null,p_before_id:beforeId||null,p_limit:limit});
 }
 if(r.error)throw r.error;
 return r.data||[];
}
function mountTopicControls(){
 const messagesBox=el('pvGroupMessages');if(!messagesBox||el('pvGroupTopics'))return;
 const members=document.createElement('details');members.id='pvGroupMembersPanel';members.className='pv-group-members-panel';members.innerHTML='<summary>اعضا و مدیران</summary><div id="pvGroupMembersList" class="pv-group-members-list"><p>در حال بارگذاری اعضا…</p></div>';messagesBox.insertAdjacentElement('beforebegin',members);
 const wrap=document.createElement('section');wrap.id='pvGroupTopics';wrap.className='pv-group-topics';
 wrap.innerHTML='<div class="pv-group-topic-tabs" id="pvGroupTopicTabs"><button type="button" data-action="select-topic" data-id="" aria-pressed="true">💬 عمومی</button></div>'+
  '<div id="pvGroupPinnedBar" class="pv-group-pinned-bar" hidden></div>'+
  (['owner','admin'].includes(active?.my_role)?'<form id="pvGroupTopicCreate" class="pv-group-topic-create"><input name="title" maxlength="50" placeholder="نام موضوع جدید" required><input name="icon" maxlength="8" value="💬" aria-label="نماد موضوع"><button type="submit">افزودن موضوع</button></form>':'');
 messagesBox.insertAdjacentElement('beforebegin',wrap);
 if(!el('pvGroupTopicsStyle')){const style=document.createElement('style');style.id='pvGroupTopicsStyle';style.textContent='.pv-group-members-panel{border:1px solid #333;border-radius:12px;padding:9px;margin:8px 0;background:#111}.pv-group-members-panel summary{cursor:pointer;font-weight:700}.pv-group-member-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px;border-bottom:1px solid #292929;flex-wrap:wrap}.pv-group-member-row:last-child{border:0}.pv-group-member-actions{display:flex;gap:5px;flex-wrap:wrap}.pv-group-member-actions button{padding:6px 8px;border:1px solid #444;border-radius:8px;background:#222;color:#eee}.pv-group-permission-form{display:flex;gap:8px;flex-wrap:wrap;padding:8px;background:#171717;border-radius:10px}.pv-group-permission-form label{font-size:11px;color:#ccc}.pv-group-topics{display:grid;gap:8px;margin:8px 0}.pv-group-topic-tabs{display:flex;gap:6px;overflow:auto;padding:3px 0}.pv-group-topic-tabs button{flex:0 0 auto;padding:8px 12px;border:1px solid #383838;border-radius:99px;background:#171717;color:#ddd}.pv-group-topic-tabs button[aria-pressed=true]{background:#eee;color:#111;border-color:#eee}.pv-group-topic-create{display:flex;gap:7px;flex-wrap:wrap}.pv-group-topic-create input{min-width:0;flex:1 1 100px;padding:8px;border:1px solid #383838;border-radius:9px;background:#111;color:#fff}.pv-group-topic-create button,.pv-group-reactions button,.pv-group-message-actions button{padding:6px 9px;border:1px solid #444;border-radius:9px;background:#202020;color:#eee}.pv-group-pinned-bar{padding:8px 10px;border:1px solid #4a4a4a;border-radius:10px;background:#171717;color:#ddd;font-size:12px}.pv-group-reactions,.pv-group-message-actions{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}.pv-group-reactions button.active{background:#eee;color:#111;border-color:#eee}.pv-group-message-actions button{font-size:11px}';document.head.appendChild(style);}
}
async function loadTopics(){
 const tabs=el('pvGroupTopicTabs');if(!tabs||!active)return;
 const r=await db().rpc('pv_group_topics_list',{p_group_id:active.id});
 if(r.error){if(r.error.code==='PGRST202'){groupTopics=[];return;}throw r.error;}
 groupTopics=r.data||[];
 tabs.innerHTML='<button type="button" data-action="select-topic" data-id="" aria-pressed="'+String(!activeTopic)+'">💬 عمومی</button>'+
  groupTopics.map(t=>'<button type="button" data-action="select-topic" data-id="'+esc(t.id)+'" aria-pressed="'+String(activeTopic===t.id)+'">'+esc(t.icon)+' '+esc(t.title)+(t.is_closed?' 🔒':'')+'</button>').join('');
}
async function loadPinnedMessages(){
 const box=el('pvGroupPinnedBar');if(!box||!active)return;
 const r=await db().rpc('pv_group_pinned_messages',{p_group_id:active.id});
 if(r.error){if(r.error.code==='PGRST202'){box.hidden=true;return;}throw r.error;}
 const rows=r.data||[];box.hidden=!rows.length;
 box.textContent=rows.length?'📌 پیام سنجاق‌شده: '+rows.map(x=>String(x.body||'').slice(0,90)).join(' · '):'';
}
async function loadMembersPanel(){
 const box=el('pvGroupMembersList');if(!box||!active)return;
 const {data,error}=await db().from('pv_group_members').select('user_id,role,joined_at').eq('group_id',active.id).order('joined_at',{ascending:true}).limit(200);
 if(error)throw error;
 const ids=(data||[]).map(x=>x.user_id);
 const [profiles,permissions]=await Promise.all([
  ids.length?db().from('pv21_profiles').select('user_id,display_name,avatar').in('user_id',ids):Promise.resolve({data:[],error:null}),
  db().from('pv_group_admin_permissions').select('user_id,permissions').eq('group_id',active.id)
 ]);
 if(profiles.error)throw profiles.error;
 if(permissions.error&&!['42501','PGRST205','42P01'].includes(permissions.error.code))throw permissions.error;
 const names=new Map((profiles.data||[]).map(x=>[x.user_id,x.display_name||'بازیکن']));
 const perms=new Map((permissions.data||[]).map(x=>[x.user_id,x.permissions||{}]));
 box.innerHTML=(data||[]).map(member=>{
  const isOwner=member.role==='owner',isMe=member.user_id===currentUser?.id,canOwner=currentUser?.id===active.owner_id;
  const role=member.role==='owner'?'مالک':member.role==='admin'?'مدیر':'عضو';
  const roleButtons=canOwner&&!isOwner?'<button type="button" data-action="set-role" data-id="'+esc(member.user_id)+'" data-role="'+(member.role==='admin'?'member':'admin')+'">'+(member.role==='admin'?'تبدیل به عضو':'ارتقای مدیر')+'</button>':'';
  const removeButton=!isOwner&&!isMe&&['owner','admin'].includes(active.my_role)?'<button type="button" data-action="remove-member" data-id="'+esc(member.user_id)+'">حذف عضو</button>':'';
  const permissionForm=canOwner&&member.role==='admin'?'<details><summary>مجوزهای مدیر</summary><form class="pv-group-permission-form" id="pvGroupAdminPermissions" data-user-id="'+esc(member.user_id)+'">'+[['manage_topics','مدیریت موضوعات'],['pin_messages','سنجاق پیام'],['delete_messages','حذف پیام'],['manage_members','مدیریت اعضا'],['invite_members','دعوت اعضا'],['manage_settings','تنظیمات گروه'],['restrict_members','محدودسازی اعضا']].map(([key,label])=>'<label><input type="checkbox" name="'+key+'" '+(perms.get(member.user_id)?.[key]?'checked':'')+'> '+label+'</label>').join('')+'<button type="submit">ذخیره دسترسی‌ها</button></form></details>':'';
  return '<article class="pv-group-member-row"><span><b>'+esc(names.get(member.user_id)||'بازیکن')+'</b><small> · '+role+(isMe?' · شما':'')+'</small></span><span class="pv-group-member-actions">'+roleButtons+removeButton+'</span>'+permissionForm+'</article>';
 }).join('')||'<p class="pv-group-muted">هنوز عضوی وجود ندارد.</p>';
}
async function openGroup(id){
 active=groups.find(g=>g.id===id)||null;if(!active)throw Error('گروه پیدا نشد.');activeTopic=null;groupTopics=[];
 renderDetail();
 if(active.is_member){mountTopicControls();await loadTopics();await loadPinnedMessages();await loadMembersPanel();await loadMessages();}
}
async function loadMessages(){const data=await fetchGroupMessages(null,null,40);messages=data.reverse();messageCursor=data.length?data[data.length-1].created_at:null;messageCursorId=data.length?data[data.length-1].id:null;await renderMessages(true)}
async function loadOlderMessages(){if(!active||!messageCursor||busy)return;busy=true;try{const data=await fetchGroupMessages(messageCursor,messageCursorId,40);const older=data.reverse();if(older.length){messages=[...older,...messages];messageCursor=data[data.length-1].created_at;messageCursorId=data[data.length-1].id;await renderMessages(false)}else{messageCursor=null;await renderMessages(false)}}catch(e){say(window.pvFriendlyError?.(e)||'خطای نامشخص'||'بارگذاری پیام‌های قدیمی‌تر ناموفق بود.')}finally{busy=false}}
async function renderMessages(resetScroll){
 const box=el('pvGroupMessages');if(!box||!active)return;
 const ids=messages.map(x=>x.id),userIds=[...new Set(messages.map(x=>x.user_id).filter(Boolean))],mediaByMessage=new Map();
 const [mr,pr,rr]=await Promise.all([
  ids.length?db().from('pv_group_media').select('id,message_id,object_path,mime_type').in('message_id',ids):Promise.resolve({data:[],error:null}),
  userIds.length?db().from('pv21_profiles').select('user_id,display_name,avatar').in('user_id',userIds):Promise.resolve({data:[],error:null}),
  ids.length?db().rpc('pv_group_message_reactions_page',{p_group_id:active.id,p_message_ids:ids}):Promise.resolve({data:[],error:null})
 ]);
 if(mr.error)throw mr.error;
 if(rr.error&&rr.error.code!=='PGRST202')throw rr.error;
 const reactionsByMessage=new Map();(rr.data||[]).forEach(x=>{const a=reactionsByMessage.get(x.message_id)||[];a.push(x);reactionsByMessage.set(x.message_id,a);});
 const profilesByUser=new Map((pr.data||[]).map(profile=>[profile.user_id,profile]));
 await Promise.all((mr.data||[]).map(async item=>{
  const signed=await db().storage.from('pv-channel-media').createSignedUrl(item.object_path,600);
  if(!signed.error&&signed.data?.signedUrl){const a=mediaByMessage.get(item.message_id)||[];a.push({...item,url:signed.data.signedUrl});mediaByMessage.set(item.message_id,a);}
 }));
 const olderButton=el('pvGroupOlder');if(olderButton)olderButton.hidden=!messageCursor;
 box.innerHTML=messages.map(m=>{
  const profile=profilesByUser.get(m.user_id)||{};
  const avatar=typeof pv2644AvatarMarkup==='function'?pv2644AvatarMarkup(profile.avatar||'🎮'):'🎮';
  const author=profile.display_name|| (m.user_id===active.owner_id?'مالک گروه':'عضو گروه');
  const media=(mediaByMessage.get(m.id)||[]).map(x=>x.mime_type.startsWith('image/')?'<img loading="lazy" src="'+esc(x.url)+'" alt="پیوست گروه" style="max-width:100%;max-height:300px;border-radius:10px">':x.mime_type.startsWith('video/')?'<video controls preload="none" style="max-width:100%;max-height:300px"><source src="'+esc(x.url)+'" type="'+esc(x.mime_type)+'"></video>':'<a target="_blank" rel="noopener" href="'+esc(x.url)+'">دریافت فایل</a>').join('');
  const reactionRows=reactionsByMessage.get(m.id)||[];
  const reactions=reactionRows.map(x=>'<button type="button" class="'+(x.reacted_by_me?'active':'')+'" data-action="toggle-reaction" data-id="'+esc(m.id)+'" data-emoji="'+esc(x.emoji)+'">'+esc(x.emoji)+' '+Number(x.reaction_count)+'</button>').join('');
  const quick=['👍','❤️','🔥'].map(emoji=>'<button type="button" data-action="toggle-reaction" data-id="'+esc(m.id)+'" data-emoji="'+emoji+'">'+emoji+'</button>').join('');
  const adminActions=['owner','admin'].includes(active.my_role)?'<div class="pv-group-message-actions"><button type="button" data-action="pin-message" data-id="'+esc(m.id)+'">📌 سنجاق</button></div>':'';
  return '<div class="pv-group-message"><div class="pv-group-author"><span class="pv-group-author-avatar">'+avatar+'</span><b>'+esc(author)+'</b></div><div>'+window.pvMessengerSafeGiphyText(m.body)+'</div>'+media+'<small>'+esc(new Date(m.created_at).toLocaleString('fa-IR'))+'</small><div class="pv-group-reactions">'+reactions+quick+'</div>'+adminActions+(m.user_id===currentUser?.id||['owner','admin'].includes(active.my_role)?'<button type="button" data-action="delete-message" data-id="'+esc(m.id)+'">حذف پیام</button>':'')+'</div>';
 }).join('')||'<p class="pv-group-muted">هنوز پیامی ارسال نشده است.</p>';
 if(resetScroll)box.scrollTop=box.scrollHeight;
}
async function click(e){
 const b=e.target.closest('[data-action]');if(!b)return;
 const action=b.dataset.action,id=b.dataset.id;
 try{
  if(action==='back'){active=null;document.getElementById('pvGroupCommunity')?.classList.remove('pv-group-chat-open');renderDetail();return;}
  if(action==='open'){await auth();await openGroup(id);return;}
  await auth();
  if(action==='join'){const r=await db().rpc('pv_group_join',{p_group_id:active.id});if(r.error)throw r.error;await loadGroups();active=groups.find(g=>g.id===active.id);await openGroup(active.id);say('به گروه پیوستی.');return;}
  if(action==='invite'){const r=await db().rpc('pv_group_create_invite',{p_group_id:active.id,p_expires_at:null,p_max_uses:50});if(r.error)throw r.error;const out=el('pvGroupInviteOutput');if(out){out.textContent='کد دعوت (فقط همین بار نمایش داده می‌شود): '+r.data;try{await navigator.clipboard.writeText(r.data);out.textContent+=' · کپی شد';}catch(_){}}return;}
  if(action==='load-older'){await loadOlderMessages();return;}
  if(action==='select-topic'){activeTopic=id||null;await loadTopics();await loadMessages();return;}
  if(action==='members'){const panel=el('pvGroupMembersPanel');if(panel){panel.open=!panel.open;if(panel.open)await loadMembersPanel();}return;}
  if(action==='remove-member'){if(!confirm('این عضو از گروه حذف شود؟'))return;const r=await db().rpc('pv_group_remove_member',{p_group_id:active.id,p_user_id:id});if(r.error)throw r.error;await loadMembersPanel();say('عضو از گروه حذف شد.');return;}
  if(action==='set-role'){const r=await db().rpc('pv_group_set_member_role',{p_group_id:active.id,p_user_id:id,p_role:b.dataset.role});if(r.error)throw r.error;await loadMembersPanel();say('نقش عضو تغییر کرد.');return;}
  if(action==='toggle-reaction'){const r=await db().rpc('pv_group_message_toggle_reaction',{p_message_id:id,p_emoji:b.dataset.emoji});if(r.error)throw r.error;await renderMessages(false);return;}
  if(action==='pin-message'){const r=await db().rpc('pv_group_pin_message',{p_message_id:id});if(r.error)throw r.error;await loadPinnedMessages();say('پیام سنجاق شد.');return;}
  if(action==='delete-message'){if(!confirm('این پیام حذف شود؟'))return;const r=await db().rpc('pv_group_delete_message',{p_message_id:id});if(r.error)throw r.error;await loadMessages();say('پیام حذف شد.');return;}
  if(action==='leave'){if(!confirm('از این گروه خارج شوی؟'))return;const r=await db().rpc('pv_group_leave',{p_group_id:active.id});if(r.error)throw r.error;active=null;await loadGroups();renderDetail();say('از گروه خارج شدی.');return;}
 }catch(err){say(window.pvFriendlyError?.(err)||'خطای نامشخص'||'عملیات انجام نشد.');}
}
async function submit(e){
 const f=e.target;if(!(f instanceof HTMLFormElement))return;
 try{
  if(f.id==='pvGroupAdminPermissions'){e.preventDefault();await auth();const userId=f.dataset.userId,formData=new FormData(f),permissions={};for(const key of ['manage_topics','pin_messages','delete_messages','manage_members','invite_members','manage_settings','restrict_members'])permissions[key]=formData.get(key)==='on';const r=await db().rpc('pv_group_set_admin_permissions',{p_group_id:active.id,p_user_id:userId,p_permissions:permissions});if(r.error)throw r.error;await loadMembersPanel();say('دسترسی‌های مدیر ذخیره شد.');return;}
  if(f.id==='pvGroupTopicCreate'){e.preventDefault();await auth();if(!active)throw Error('گروهی انتخاب نشده است.');const d=new FormData(f),r=await db().rpc('pv_group_topic_create',{p_group_id:active.id,p_title:String(d.get('title')||'').trim(),p_icon:String(d.get('icon')||'💬').trim()});if(r.error)throw r.error;f.reset();await loadTopics();say('موضوع جدید ساخته شد.');return;}
  if(f.id==='pvGroupSearch'){e.preventDefault();await loadGroups(new FormData(f).get('q')||'');return;}
  if(f.id==='pvGroupCreate'){e.preventDefault();await auth();const d=new FormData(f),r=await db().rpc('pv_group_create',{p_name:String(d.get('name')||'').trim(),p_description:String(d.get('description')||'').trim(),p_visibility:String(d.get('visibility')||'public')});if(r.error)throw r.error;f.reset();await loadGroups();const g=groups.find(x=>x.id===r.data);if(g)await openGroup(g.id);say('گروه ساخته شد.');return;}
  if(f.id==='pvGroupJoinInvite'){e.preventDefault();await auth();const r=await db().rpc('pv_group_join_invite',{p_token:String(new FormData(f).get('token')||'').trim()});if(r.error)throw r.error;f.reset();await loadGroups();const g=groups.find(x=>x.id===r.data);if(g)await openGroup(g.id);say('با دعوت‌نامه به گروه پیوستی.');return;}
  if(f.id==='pvGroupSend'){e.preventDefault();await auth();if(!active)throw Error('گروهی انتخاب نشده است.');const d=new FormData(f);let r=await db().rpc('pv_group_send_message_in_topic',{p_group_id:active.id,p_topic_id:activeTopic,p_body:String(d.get('body')||'').trim()});if(r.error&&r.error.code==='PGRST202'&&!activeTopic)r=await db().rpc('pv_group_send_message',{p_group_id:active.id,p_body:String(d.get('body')||'').trim()});if(r.error)throw r.error;const file=f.querySelector('input[name="media"]')?.files?.[0];if(file){try{const path=await uploadGroupFile(file,active.id);const meta=await db().from('pv_group_media').insert({group_id:active.id,message_id:r.data,uploaded_by:currentUser.id,object_path:path,mime_type:file.type,byte_size:file.size});if(meta.error)throw meta.error;say('پیام ارسال شد؛ پیوست پس از اسکن نمایش داده می‌شود.')}catch(err){say('پیام ارسال شد، اما پیوست بارگذاری نشد: '+(window.pvFriendlyError?.(err)||'خطای نامشخص'||'خطا'))}}f.reset();await loadMessages();return;}
 }catch(err){say(window.pvFriendlyError?.(err)||'خطای نامشخص'||'ثبت اطلاعات ناموفق بود.');}
}
async function init(){
 mount();if(!db())return;
 try{await auth();await loadGroups();}catch(e){say(window.pvFriendlyError?.(e)||'خطای نامشخص'||'برای دیدن گروه‌ها وارد حساب شو.');}
 db().auth.onAuthStateChange(event=>{if(['SIGNED_IN','TOKEN_REFRESHED'].includes(event))setTimeout(()=>loadGroups().catch(e=>say(window.pvFriendlyError?.(e)||'خطای نامشخص')),0);if(event==='SIGNED_OUT'){currentUser=null;groups=[];active=null;messages=[];renderList();renderDetail();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
/* PlayVault Messenger refresh — resilient DM opening, default player discovery and Telegram-inspired layout. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const validUid=value=>/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value||''));
 let openingToken=0,directoryBusy=false;
 const originalInbox=window.pv23LoadInbox;

 const pvBaseDmFilter=window.pvDmFilterInbox;
 const pvBaseDmSetFilter=window.pvDmSetInboxFilter;
 window.pvDmFilterInbox=function(){
  if(typeof pvBaseDmFilter==='function')pvBaseDmFilter.apply(this,arguments);
  if(window.__pvDmInboxFilter==='unread'){
   const box=document.getElementById('pv23Inbox');
   box?.querySelectorAll('button[data-conversation-id]').forEach(row=>{row.hidden=row.hidden||Number(row.dataset.pvUnread||row.dataset.unread||0)<=0;});
  }
 };
 window.pvDmSetInboxFilter=function(filter,button){
  if(filter==='unread'){
   window.__pvDmInboxFilter='unread';
   document.querySelectorAll('.pv-dm-inbox-tabs [data-filter]').forEach(item=>item.classList.toggle('active',item===button));
   window.pvDmFilterInbox();
  }else if(typeof pvBaseDmSetFilter==='function')pvBaseDmSetFilter(filter,button);
 };
 function injectStyles(){
  if($('pvMessengerRefreshStyles'))return;
  const style=document.createElement('style');style.id='pvMessengerRefreshStyles';
  style.textContent=[
   ':root{--pvm-bg:#080808;--pvm-panel:#111;--pvm-card:#171717;--pvm-line:#292929;--pvm-text:#f5f5f5;--pvm-muted:#a3a3a3}',
   '#dm .pv23-dm-layout{display:grid!important;grid-template-columns:minmax(270px,340px) minmax(0,1fr);gap:12px;align-items:stretch}',
   '#dm .pv23-dm-layout>aside{width:auto!important;max-width:none!important;min-width:0;min-height:560px;height:auto;max-height:calc(100dvh - 160px);overflow:auto;background:var(--pvm-panel)!important;border:1px solid var(--pvm-line)!important;border-radius:18px!important;padding:14px!important}',
   '#dm .pv23-dm-layout>.panel:last-child{min-width:0;background:var(--pvm-panel)!important;border:1px solid var(--pvm-line)!important;border-radius:18px!important}',
   '#dm .pv-dm-inbox-heading{padding:4px 2px 12px;border-bottom:1px solid var(--pvm-line)}',
   '#dm .pv23-inbox{display:grid;gap:5px;margin-top:10px}',
   '#dm .pv23-inbox button{display:flex;align-items:center;gap:11px;width:100%;min-height:68px;padding:9px 10px;text-align:start;border:1px solid transparent;border-radius:14px;background:#151515!important;color:var(--pvm-text)!important;transition:background .15s,border-color .15s}',
   '#dm .pv23-inbox button:hover,#dm .pv23-inbox button.active{background:#202020!important;border-color:#3b3b3b!important}',
   '#dm .pv23-inbox button .pv-dm-chat-avatar{width:46px;height:46px;flex:0 0 46px;border-radius:50%;background:#292929;border:1px solid #3a3a3a}',
   '#dm .pv23-inbox button .pv-dm-chat-copy{display:flex;flex:1;min-width:0;flex-direction:column;align-items:flex-start;gap:4px}',
   '#dm .pv23-inbox button .pv-dm-chat-top,#dm .pv23-inbox button .pv-dm-chat-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-width:0}',
   '#dm .pv23-inbox button .pv-dm-chat-top b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}',
   '#dm .pv23-inbox button .pv-dm-chat-top time{flex:0 0 auto;color:#8d8d8d;font-size:10px}',
   '#dm .pv23-inbox button .pv-dm-chat-bottom small{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#aaa!important;font-size:11px}',
   '#dm .pv23-inbox button .pv-dm-unread-badge{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#e9e9e9;color:#111;font-size:10px;font-weight:800}',
   '#dm .pv23-inbox button .pv-dm-preview-status{flex:0 0 auto;color:#a0a0a0;font-size:11px;font-weight:900;letter-spacing:-2px}',
   '#dm .pv-dm-inbox-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}',
   '#dm .pv-dm-inbox-tabs button{flex:0 0 auto;min-width:78px;padding:8px 12px;border-radius:99px;background:#1b1b1b;color:#aaa;border:1px solid #333}',
   '#dm .pv-dm-inbox-tabs button.active{background:#e8e8e8;color:#111;border-color:#e8e8e8}',
   '#dm .pv23-inbox button .pv-dm-chat-copy small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#aaa!important}',
   '#pvMessengerDirectory{margin-top:16px;padding-top:14px;border-top:1px solid var(--pvm-line)}',
   '#pvMessengerDirectory h4{margin:0 0 9px;font-size:14px}',
   '#pvMessengerDirectory .pvm-directory-note{font-size:11px;color:var(--pvm-muted);margin:0 0 8px}',
   '#pvMessengerDirectory .pvm-directory-list{display:grid;gap:5px}',
   '#pvMessengerDirectory button{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;min-height:54px;text-align:start;border:1px solid transparent;border-radius:13px;background:#151515;color:#f5f5f5}',
   '#pvMessengerDirectory button:hover{background:#222;border-color:#383838}',
   '#pvMessengerDirectory .pvm-avatar{width:36px;height:36px;flex:0 0 36px;border-radius:50%;display:grid;place-items:center;background:#2a2a2a;overflow:hidden;font-size:18px}',
   '#pvMessengerDirectory .pvm-avatar img{width:100%;height:100%;object-fit:cover}',
   '#pvMessengerDirectory .pvm-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}',
   '#dm .pv23-chat-head{display:flex;align-items:center;gap:10px;min-height:64px;padding:10px 12px;background:#111!important;border-bottom:1px solid var(--pvm-line)}',
   '#dm .pv23-chat-head #pv23ChatTitle{flex:1;min-width:0;color:#fff}',
   '#dm .pv23-chat-messages{background:#090909!important;border:1px solid #202020!important;border-radius:16px!important;padding:14px!important;gap:10px}',
   '#dm .pv23-message{max-width:min(78%,680px);padding:10px 13px!important;border:1px solid #303030!important;border-radius:17px!important;background:#1a1a1a!important;color:#f5f5f5!important;box-shadow:none!important}',
   '#dm .pv23-message.mine{align-self:flex-start;background:#252525!important;border-color:#444!important;border-bottom-right-radius:6px!important}',
   '#dm .pv23-message.theirs{align-self:flex-end;background:#111!important;border-color:#333!important;border-bottom-left-radius:6px!important}',
   '#dm .pv23-message>b{font-size:11px;color:#c8c8c8}',
   '#dm .pv-dm-message-body{line-height:1.8;overflow-wrap:anywhere}',
   '#dm .pv23-message small{color:#999}',
   '#dm .pv-dm-top-tools,#dm .pv-dm-format-tools{gap:6px}',
   '#dm .pv-dm-top-tools .mini,#dm .pv-dm-format-tools .mini{background:#171717!important;border:1px solid #343434!important;color:#eee!important;border-radius:12px}',
   '#dm #pv22DmText{min-height:48px;max-height:150px;resize:vertical;background:#151515!important;border:1px solid #393939!important;border-radius:18px!important;color:#fff!important}',
   '#dm #pv22DmSendButton{min-height:44px;border-radius:14px;background:#eee!important;color:#111!important}',
   '#dm .pv-dm-gif-picker{background:#101010!important;border:1px solid #383838!important;border-radius:16px}',
   '#dm .pv-dm-gif-item{background:#1a1a1a!important;border-color:#333!important;border-radius:12px}',
   '#dm .pv-dm-gif-item img{height:100px;object-fit:cover}',
   '#pvMessengerGifQuick{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}',
   '#pvMessengerGifQuick button{background:#202020;color:#eee;border:1px solid #383838;border-radius:99px;padding:6px 10px;font-size:11px}',
   '.pv-group-community{background:#0b0b0b!important;border:1px solid #303030!important;border-radius:20px!important;padding:16px!important;color:#f5f5f5!important}',
   '.pv-group-grid{grid-template-columns:minmax(250px,.8fr) minmax(0,1.2fr)!important;gap:14px!important}',
   '.pv-group-box{background:#111!important;border:1px solid #292929!important;border-radius:16px!important;padding:14px!important}',
   '.pv-group-item{background:#181818!important;border:1px solid #333!important;border-radius:14px!important;padding:12px!important}',
   '.pv-group-item button,.pv-group-community button{background:#242424!important;border:1px solid #444!important;border-radius:11px!important;color:#f5f5f5!important}',
   '.pv-group-messages{height:min(58vh,560px)!important;min-height:260px;background:#090909!important;border:1px solid #292929!important;border-radius:16px!important;padding:12px!important}',
   '.pv-group-message{max-width:88%;background:#1a1a1a!important;border:1px solid #333!important;border-radius:15px!important;padding:11px 13px!important}',
   '.pv-group-author{display:flex;align-items:center;gap:8px;margin-bottom:7px}.pv-group-author-avatar{width:28px;height:28px;flex:0 0 28px;display:grid;place-items:center;overflow:hidden;border-radius:50%;background:#292929;border:1px solid #444}.pv-group-author-avatar img{width:100%;height:100%;object-fit:cover}',
   '.pv-group-community textarea,.pv-group-community input{background:#151515!important;border:1px solid #393939!important;color:#fff!important;border-radius:12px!important}',
   '.pv-broadcast-panel{background:#0b0b0b!important;border:1px solid #303030!important;border-radius:20px!important;color:#f5f5f5!important}',
   '.pv-broadcast-channel-chip{background:#171717!important;border:1px solid #333!important;border-radius:15px!important;color:#eee!important;padding:12px!important}',
   '.pv-broadcast-channel-chip.active{background:#242424!important;border-color:#666!important}',
   '.pv-broadcast-detail,.pv-broadcast-posts,.pv-broadcast-compose{background:#111!important;border:1px solid #303030!important;border-radius:16px!important;padding:14px!important}',
   '.pv-broadcast-post{background:#181818!important;border:1px solid #333!important;border-radius:16px!important;padding:14px!important;margin:10px 0!important}',
   '.pv-broadcast-panel input,.pv-broadcast-panel textarea,.pv-broadcast-panel select{background:#151515!important;color:#fff!important;border:1px solid #393939!important;border-radius:11px!important}',
   '.pv-broadcast-panel button{border-radius:11px!important}',
   '@media(max-width:760px){#dm .pv23-dm-layout{display:block!important}#dm .pv23-dm-layout>aside{max-height:none;min-height:0}#dm:not(.pv-dm-chat-open) .pv23-dm-layout>.panel:last-child{display:none!important}#dm.pv-dm-chat-open .pv23-dm-layout>aside{display:none!important}#dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{display:flex!important;flex-direction:column;height:calc(100dvh - 88px);min-height:calc(100dvh - 88px);max-height:none;overflow:hidden;border-radius:0!important;padding:8px!important}#dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child>.pv23-chat-messages{flex:1;min-height:100px;max-height:none!important;overflow:auto}#dm .pv23-message{max-width:92%}.pv-group-grid{grid-template-columns:1fr!important}.pv-group-messages{height:48vh!important}}',
   '@media(max-width:760px){#pvGroupCommunity.pv-group-chat-open>.pv-group-grid{display:block!important}#pvGroupCommunity.pv-group-chat-open>.pv-group-grid>.pv-group-box:first-child{display:none!important}#pvGroupCommunity.pv-group-chat-open>.pv-group-grid>.pv-group-box:last-child{display:flex!important;flex-direction:column!important;min-height:calc(100dvh - 100px)!important;width:100%!important}#pvGroupCommunity.pv-group-chat-open #pvGroupDetail{min-height:calc(100dvh - 120px)!important}#pvGroupCommunity.pv-group-chat-open #pvGroupMessages{flex:1 1 auto!important;height:calc(100dvh - 330px)!important;min-height:40dvh!important;max-height:none!important}#pvGroupCommunity.pv-group-chat-open .pv-group-send{flex:0 0 auto!important}}',
   '@media(max-width:760px){#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-list{display:none!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-detail{display:flex!important;flex-direction:column!important;min-height:calc(100dvh - 100px)!important;max-height:none!important;overflow:visible!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-posts{flex:1 1 auto!important;max-height:none!important;overflow:visible!important}}',
   '#community:has(#pvGroupCommunity.pv-group-chat-open),#community:has(#pvBroadcastChannels.pv-broadcast-chat-open){transform:none!important;filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important}',
   '@media(prefers-reduced-motion:reduce){#dm .pv23-inbox button{transition:none!important}}',
   '@media(max-width:760px){#community:has(#pvGroupCommunity.pv-group-chat-open),#community:has(#pvBroadcastChannels.pv-broadcast-chat-open),main:has(#pvGroupCommunity.pv-group-chat-open),main:has(#pvBroadcastChannels.pv-broadcast-chat-open),body:has(#pvGroupCommunity.pv-group-chat-open),body:has(#pvBroadcastChannels.pv-broadcast-chat-open),html:has(#pvGroupCommunity.pv-group-chat-open),html:has(#pvBroadcastChannels.pv-broadcast-chat-open){transform:none!important;filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;perspective:none!important;contain:none!important;content-visibility:visible!important;container-type:normal!important;will-change:auto!important}}',
   '@media(max-width:760px){#pvGroupCommunity.pv-group-chat-open{position:fixed!important;inset:0!important;z-index:10020!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:8px!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;border:0!important;border-radius:0!important}#pvGroupCommunity.pv-group-chat-open>div:first-of-type{display:none!important}#pvGroupCommunity.pv-group-chat-open>.pv-group-grid{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;height:100%!important;max-height:100%!important;gap:0!important;margin:0!important}#pvGroupCommunity.pv-group-chat-open>.pv-group-grid>.pv-group-box:first-child{display:none!important}#pvGroupCommunity.pv-group-chat-open>.pv-group-grid>.pv-group-box:last-child{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;height:100%!important;overflow:hidden!important;width:100%!important;padding:8px!important}#pvGroupCommunity.pv-group-chat-open #pvGroupDetail{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;height:100%!important;overflow:hidden!important}#pvGroupCommunity.pv-group-chat-open #pvGroupMessages{flex:1 1 auto!important;height:auto!important;min-height:120px!important;max-height:none!important;overflow:auto!important}#pvGroupCommunity.pv-group-chat-open .pv-group-status,#pvGroupCommunity.pv-group-chat-open .pv-group-options{max-height:14dvh!important;overflow:auto!important;flex:0 0 auto!important}#pvGroupCommunity.pv-group-chat-open #pvGroupSend{flex:0 0 auto!important;display:flex!important;flex-wrap:wrap!important;align-items:flex-end!important;gap:7px!important;margin-top:8px!important;padding-bottom:env(safe-area-inset-bottom,0px)!important}#pvGroupCommunity.pv-group-chat-open #pvGroupSend textarea{flex:1 1 180px!important;min-width:0!important;max-height:18dvh!important}#pvGroupCommunity.pv-group-chat-open #pvGroupStatus{display:none!important}}',
   '@media(max-width:760px){#pvBroadcastChannels.pv-broadcast-chat-open{position:fixed!important;inset:0!important;z-index:10020!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:8px!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;border:0!important;border-radius:0!important}#pvBroadcastChannels.pv-broadcast-chat-open>.pv-broadcast-head,#pvBroadcastChannels.pv-broadcast-chat-open>.pv-broadcast-search,#pvBroadcastChannels.pv-broadcast-chat-open>.pv-broadcast-list,#pvBroadcastChannels.pv-broadcast-chat-open>.pv-broadcast-create,#pvBroadcastChannels.pv-broadcast-chat-open>#pvBroadcastChannelStatus{display:none!important}#pvBroadcastChannels.pv-broadcast-chat-open>#pvBroadcastDetail{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;height:100%!important;max-height:100%!important;overflow:hidden!important;padding:8px!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-back{flex:0 0 auto!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-channel-head{flex:0 0 auto!important;max-height:20dvh!important;overflow:auto!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-posts{display:grid!important;flex:1 1 auto!important;min-height:80px!important;max-height:none!important;overflow:auto!important;align-content:start!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-admin{flex:0 1 auto!important;max-height:18dvh!important;overflow:auto!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-compose{flex:0 1 auto!important;max-height:24dvh!important;overflow:auto!important;margin-top:6px!important;padding:8px!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-compose textarea{min-height:48px!important;max-height:12dvh!important}#pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-comment-list{max-height:18dvh!important;overflow:auto!important}}',
  ].join('\n');
  document.head.appendChild(style);
 }

 function ensureDirectory(){
  const inbox=$('pv23Inbox');if(!inbox)return null;
  let panel=$('pvMessengerDirectory');if(panel)return panel;
  panel=document.createElement('section');panel.id='pvMessengerDirectory';
  panel.innerHTML='<h4>👥 شروع گفت‌وگوی جدید</h4><p class="pvm-directory-note">بازیکنان PlayVault؛ فقط نام نمایشی و تصویر عمومی نمایش داده می‌شود.</p><div class="pvm-directory-list" id="pvMessengerDirectoryList"><small class="muted">در حال دریافت کاربران…</small></div>';
  const searchResults=$('pv23UserResults');
  if(searchResults)searchResults.insertAdjacentElement('afterend',panel);else inbox.insertAdjacentElement('afterend',panel);
  return panel;
 }

 async function loadDirectory(){
  const panel=ensureDirectory(),list=$('pvMessengerDirectoryList');
  const client=typeof pvSupabase!=='undefined'?pvSupabase:null;if(!panel||!list||directoryBusy||!client)return;
  directoryBusy=true;
  try{
   const user=await pv22Auth();if(!user){list.innerHTML='<small class="muted">برای دیدن بازیکنان وارد حساب شو.</small>';return;}
   const {data,error}=await client.rpc('pv2645_discover_players',{p_limit:12});
   if(error)throw error;
   const rows=Array.isArray(data)?data:[];
   if(!rows.length){list.innerHTML='<small class="muted">فعلاً بازیکن دیگری برای نمایش وجود ندارد.</small>';return;}
   list.innerHTML=rows.map(row=>{
    const id=String(row.user_id||'');if(!validUid(id))return '';
    const name=esc(row.display_name||'بازیکن');
    let avatar='<span class="pvm-avatar">🎮</span>';
    if(typeof pv2644AvatarMarkup==='function')avatar='<span class="pvm-avatar">'+pv2644AvatarMarkup(row.avatar||'🎮')+'</span>';
    else if(/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(String(row.avatar||'')))avatar='<span class="pvm-avatar"><img src="'+esc(row.avatar)+'" alt=""></span>';
    return '<button type="button" data-pvm-user="'+id+'">'+avatar+'<span class="pvm-name">'+name+'</span><span class="muted">›</span></button>';
   }).join('');
   list.querySelectorAll('[data-pvm-user]').forEach(button=>button.addEventListener('click',()=>window.pv23OpenConversation(button.dataset.pvmUser)));
  }catch(error){list.innerHTML='<small class="muted">فهرست کاربران بارگذاری نشد: '+esc(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطا')+'</small>';}
  finally{directoryBusy=false;}
 }

 function basicRows(rows){
  return rows.map(row=>{
   const mine=row.sender_id===window.__pvDmUserId;
   const body=esc(row.deleted_for_everyone_at?'این پیام حذف شد':(row.body||row.content||'')).replace(/\n/g,'<br>');
   const date=row.created_at?new Date(row.created_at).toLocaleString('fa-IR'):'';
   return '<article class="pv23-message '+(mine?'mine':'theirs')+'"><b>'+(mine?'من':esc(window.__pvDmOtherName||'بازیکن'))+'</b><div class="pv-dm-message-body">'+body+'</div><small>'+esc(date)+'</small></article>';
  }).join('');
 }

 async function loadMessages(older){
  const box=$('pv22DmMessages'),msg=$('pv22DmMsg'),target=$('pv22DmTarget')?.value.trim(),olderButton=$('pv22OlderMessages');
  if(!box||!msg)throw Error('بخش پیام‌ها در صفحه پیدا نشد.');
  const user=await pv22Auth();if(!user)throw Error('نشست ورود معتبر نیست؛ دوباره وارد شو.');
  if(!validUid(target)||target===user.id)throw Error('گیرندهٔ گفتگو معتبر نیست.');
  const offset=older?Number(window.__pvDmOffset||0):0;
  const beforeHeight=box.scrollHeight,beforeTop=box.scrollTop;
  if(!older)msg.textContent='در حال دریافت پیام‌ها…';
  const {data,error}=await pvSupabase.from('pv22_dm_messages')
   .select('id,sender_id,receiver_id,body,content,created_at,read_at,edited_at,attachments,reply_to_message_id,deleted_for_everyone_at,forwarded_from_message_id,is_silent')
   .or('and(sender_id.eq.'+user.id+',receiver_id.eq.'+target+'),and(sender_id.eq.'+target+',receiver_id.eq.'+user.id+')')
   .order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+49);
  if(error)throw error;
  const ids=(data||[]).map(row=>row.id);
  let hidden=[];
  if(ids.length){
   const result=await pvSupabase.from('pv22_dm_hidden_messages').select('message_id').eq('user_id',user.id).in('message_id',ids);
   if(result.error)throw result.error;
   hidden=result.data||[];
  }
  const hiddenSet=new Set(hidden.map(row=>row.message_id));
  const visible=(data||[]).filter(row=>!hiddenSet.has(row.id));
  window.__pvDmUserId=user.id;window.__pvDmTargetId=target;window.__pvDmLoadedRows=new Map();
  const ordered=[...visible].reverse();
  let html='';
  try{html=typeof window.pv22RenderDmRows==='function'?await window.pv22RenderDmRows(ordered):basicRows(ordered);}
  catch(renderError){console.warn('DM rich renderer failed; showing safe text fallback:',renderError);html=basicRows(ordered);}
  if(older){if(html)box.insertAdjacentHTML('afterbegin',html);box.scrollTop=box.scrollHeight-beforeHeight+beforeTop;}
  else{box.innerHTML=html||'<p class="muted">هنوز پیامی در این گفت‌وگو نیست. اولین پیام را بفرست 👋</p>';box.scrollTop=box.scrollHeight;}
  window.__pvDmOffset=offset+(data||[]).length;
  if(olderButton)olderButton.hidden=(data||[]).length<50;
  const history=$('pv22HistoryStatus');if(history)history.textContent=(data||[]).length<50?'همهٔ پیام‌های موجود نمایش داده شدند.':'برای پیام‌های قدیمی‌تر، دکمهٔ بالای گفتگو را بزن.';
  msg.textContent='گفت‌وگو بارگذاری شد.';
  window.pvRefreshThreeStepScroll?.(box);
  if(!older){
   pvSupabase.rpc('pv22_mark_dm_read',{p_sender_id:target}).then(({error})=>{if(error)console.warn('DM read receipt:',window.pvFriendlyError?.(error)||'خطای نامشخص');}).catch(()=>{});
   if(typeof window.pvDmLoadPinned==='function')window.pvDmLoadPinned().catch(error=>console.warn('Pinned message unavailable:',error));
   if(typeof window.pv23LoadInbox==='function')window.pv23LoadInbox().catch(()=>{});
  }
  return true;
 }

 window.pv22LoadDm=async function(older){try{return await loadMessages(!!older);}catch(error){const msg=$('pv22DmMsg');if(msg)msg.textContent='گفت‌وگو بارگذاری نشد: '+(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطای نامشخص');return false;}};

 window.pv23OpenConversation=async function(uid){
  const targetId=String(uid||'').trim(),token=++openingToken,status=$('pv22DmMsg'),title=$('pv23ChatTitle'),box=$('pv22DmMessages'),target=$('pv22DmTarget');
  try{
   if(!validUid(targetId))throw Error('شناسهٔ کاربر معتبر نیست.');
   if(typeof pvSupabase==='undefined'||!pvSupabase)throw Error('اتصال امن پیام‌رسان آماده نیست؛ صفحه را تازه‌سازی کن.');
   const user=await pv22Auth();if(!user)throw Error('ابتدا وارد حساب شو.');
   if(user.id===targetId)throw Error('نمی‌توانی با حساب خودت گفتگو باز کنی.');
   if(!target||!box)throw Error('اجزای گفت‌وگوی خصوصی پیدا نشدند.');
   if(typeof window.pv23SetDmTyping==='function')await Promise.resolve(window.pv23SetDmTyping(false)).catch(()=>{});
   window.pv22ClearDmReply?.();
   document.querySelectorAll('#pv23Inbox [data-conversation-id]').forEach(button=>button.classList.toggle('active',button.dataset.conversationId===targetId));
   target.value=targetId;window.__pvDmTargetId=targetId;window.__pvDmOffset=0;window.__pvDmLoadedRows=new Map();
   if(status)status.textContent='در حال بازکردن گفت‌وگو…';
   if(title)title.textContent='در حال دریافت اطلاعات بازیکن…';
   box.replaceChildren();
   const [profileResult,pairResult]=await Promise.all([
    pvSupabase.from('pv21_profiles').select('display_name,avatar').eq('user_id',targetId).maybeSingle(),
    pvSupabase.rpc('pv2647_dm_pair_status',{p_other_user_id:targetId})
   ]);
   if(token!==openingToken)return false;
   if(profileResult.error)throw profileResult.error;
   const profile=profileResult.data||{};
   window.__pvDmOtherName=profile.display_name||'بازیکن';
   if(title)title.textContent=window.__pvDmOtherName;
   let locked=true,lockReason='وضعیت دسترسی پیام‌رسان مشخص نشد؛ فعلاً فقط مشاهده مجاز است.';
   if(!pairResult.error){
    const state=(pairResult.data||[])[0]||{};
    locked=!!(state.blocked_by_me||state.blocked_me);
    lockReason=state.blocked_me?'این کاربر تو را مسدود کرده است.':state.blocked_by_me?'برای ارسال پیام ابتدا مسدودیت را بردار.':'';
    const block=$('pv23BlockButton');if(block){block.dataset.userId=targetId;block.textContent=state.blocked_me?'این کاربر تو را مسدود کرده':state.blocked_by_me?'رفع مسدودیت':'مسدودسازی';block.disabled=!!state.blocked_me;}
   }else{const block=$('pv23BlockButton');if(block){block.disabled=true;block.textContent='وضعیت مسدودسازی نامشخص';}}
   if(typeof window.pv23SetDmComposerLocked==='function')window.pv23SetDmComposerLocked(locked,lockReason);
   const report=$('pv23ReportUserButton');if(report)report.disabled=false;
   const head=document.querySelector('#dm .pv23-chat-head');
   if(head){
    let avatar=$('pvDmPeerAvatar');
    if(!avatar){avatar=document.createElement('span');avatar.id='pvDmPeerAvatar';avatar.className='pv-dm-peer-avatar';head.insertBefore(avatar,head.firstChild);}
    avatar.textContent='🎮';
    if(/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(String(profile.avatar||''))){avatar.textContent='';const image=document.createElement('img');image.src=profile.avatar;image.alt='';avatar.append(image);}
   }
   window.pvDmShowChatPage?.(true);$('dm')?.classList.add('pv-dm-chat-open','pv-dm-conversation-open');
   const ok=await loadMessages(false);
   if(token!==openingToken)return false;
   if(!ok)throw Error(status?.textContent||'پیام‌ها دریافت نشدند.');
   if(typeof window.pv23SetupDmTyping==='function')await window.pv23SetupDmTyping(targetId).catch(error=>console.warn('Typing status unavailable:',error));
   if(typeof window.pvDmRefreshPresence==='function')window.pvDmRefreshPresence(targetId).catch(()=>{});
   if(typeof window.pvDmRefreshAutoDelete==='function')window.pvDmRefreshAutoDelete(targetId).catch(()=>{});
   if(status)status.textContent='گفت‌وگو آماده است.';
   return true;
  }catch(error){
   if(status)status.textContent='گفت‌وگو باز نشد: '+(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطای نامشخص');
   console.error('PlayVault messenger open:',error);
   return false;
  }
 };

 if(typeof originalInbox==='function'){
  window.pv23LoadInbox=async function(){
   const result=await originalInbox.apply(this,arguments);
   await loadDirectory();
   window.pvDmFilterInbox?.();
   return result;
  };
 }
 const originalBack=window.pv23BackToInbox;
 if(typeof originalBack==='function')window.pv23BackToInbox=async function(){const result=await originalBack.apply(this,arguments);$('dm')?.classList.remove('pv-dm-chat-open','pv-dm-conversation-open');window.pvDmShowChatPage?.(false);return result;};
 window.pv2645LoadPlayerDirectory=loadDirectory;

 function addGifQuickSearch(){
  const picker=$('pvDmGifPicker'),results=$('pvDmGifResults');if(!picker||!results||$('pvMessengerGifQuick'))return;
  const quick=document.createElement('div');quick.id='pvMessengerGifQuick';
  const terms=['خنده','سلام','تبریک','بازی','واکنش','گربه','آفرین','تعجب'];
  quick.innerHTML=terms.map(term=>'<button type="button" data-gif-term="'+esc(term)+'">'+esc(term)+'</button>').join('');
  const tools=picker.querySelector('.pv-dm-gif-tools');
  if(tools)tools.insertAdjacentElement('afterend',quick);else results.insertAdjacentElement('beforebegin',quick);
  quick.querySelectorAll('[data-gif-term]').forEach(button=>button.addEventListener('click',()=>{
   const input=$('pvDmGifQuery');if(input)input.value=button.dataset.gifTerm;
   if(typeof window.pvDmSearchGifs==='function')window.pvDmSearchGifs(true);
  }));
 }

 function boot(){injectStyles();ensureDirectory();addGifQuickSearch();if(typeof pvSupabase!=='undefined'&&pvSupabase&&$('pv23Inbox'))loadDirectory();}
 window.addEventListener('pv:supabase-ready',()=>setTimeout(boot,0));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,150),{once:true});
 else setTimeout(boot,150);
 const observer=new MutationObserver(()=>{if($('pvDmGifPicker'))addGifQuickSearch();if($('pv23Inbox'))ensureDirectory();});
 if(document.body)observer.observe(document.body,{childList:true,subtree:true});
})();

/* Shared safe GIPHY renderer and ready-GIF picker for groups and broadcast channels. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const validMedia=value=>{
  try{const u=new URL(String(value||''));return u.protocol==='https:'&&!u.username&&!u.password&&/^(?:media\d*|i)\.giphy\.com$/i.test(u.hostname)&&/\.gif$/i.test(u.pathname)?u.href:null;}catch(_){return null;}
 };
 window.pvMessengerSafeGiphyText=function(value){
  const source=String(value||''),pattern=/https:\/\/(?:media\d*|i)\.giphy\.com\/[^\s<>"']+?\.gif(?:\?[^\s<>"']*)?/gi;
  let output='',cursor=0,match;
  while((match=pattern.exec(source))){
   const safe=validMedia(match[0]);if(!safe)continue;
   output+=esc(source.slice(cursor,match.index)).replace(/\n/g,'<br>');
   output+='<figure class="pvm-inline-gif"><img src="'+esc(safe)+'" alt="GIF" loading="lazy" referrerpolicy="no-referrer"><figcaption>GIF · GIPHY</figcaption></figure>';
   cursor=match.index+match[0].length;
  }
  return output+esc(source.slice(cursor)).replace(/\n/g,'<br>');
 };
 function panelMarkup(id){
  const panel=document.createElement('section');panel.id=id;panel.className='pvm-community-gif-picker';panel.hidden=true;
  panel.innerHTML='<div class="pvm-community-gif-head"><b>GIF و استیکر آماده</b><button type="button" data-pvm-gif-close>بستن</button></div><div class="pvm-community-gif-search"><select aria-label="نوع رسانه"><option value="gif">GIF</option><option value="sticker">استیکر</option></select><input maxlength="80" placeholder="جست‌وجو: خنده، سلام، بازی…"><button type="button" data-pvm-gif-search>جست‌وجو</button></div><div class="pvm-community-gif-quick">'+['خنده','سلام','تبریک','بازی','واکنش','گربه','تعجب'].map(x=>'<button type="button" data-pvm-gif-term="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div><div class="pvm-community-gif-results" aria-live="polite">یک عبارت را جست‌وجو کن.</div>';
  return panel;
 }
 function ensurePicker(form,kind){
  if(!form||form.dataset.pvmGifReady==='1')return;
  form.dataset.pvmGifReady='1';
  const button=document.createElement('button');button.type='button';button.className='mini pvm-community-gif-open';button.dataset.pvmGifOpen=kind;button.textContent='GIF / استیکر آماده';form.appendChild(button);
  const panel=panelMarkup(kind==='group'?'pvGroupGifPicker':'pvChannelGifPicker');form.insertAdjacentElement('afterend',panel);
 }
 function mount(){
  ensurePicker($('pvGroupSend'),'group');
  ensurePicker(document.querySelector('#pvBroadcastDetail .pv-broadcast-compose'),'channel');
 }
 async function search(panel,kind,query){
  const results=panel.querySelector('.pvm-community-gif-results'),select=panel.querySelector('select');
  if(!results)return;if(query.length<2){results.textContent='حداقل دو نویسه وارد کن.';return;}
  results.textContent='در حال دریافت GIFها…';
  try{
   if(typeof pvSupabase==='undefined'||!pvSupabase)throw Error('اتصال امن آماده نیست؛ دوباره وارد شو.');
   const {data,error}=await pvSupabase.functions.invoke('playvault-dm-gif-search',{body:{q:query,kind:select?.value==='sticker'?'sticker':'gif',offset:0}});
   if(error)throw error;
   if(!data?.ok){const messages={gif_provider_not_configured:'کلید امن GIPHY در تنظیمات سرور ثبت نشده است.',gif_rate_limited:'محدودیت موقت جست‌وجو؛ کمی بعد دوباره تلاش کن.',gif_provider_unavailable:'سرویس GIF موقتاً در دسترس نیست.'};throw Error(messages[data?.error]||'جست‌وجوی GIF ناموفق بود.');}
   results.replaceChildren();
   for(const item of Array.isArray(data.results)?data.results:[]){
    const url=validMedia(item.media_url),preview=validMedia(item.preview_url);if(!url||!preview)continue;
    const card=document.createElement('button');card.type='button';card.className='pvm-community-gif-card';
    const img=document.createElement('img');img.src=preview;img.alt=String(item.title||'GIF');img.loading='lazy';card.append(img);
    card.addEventListener('click',()=>{
     const input=kind==='group'?$('pvGroupSend')?.querySelector('textarea[name="body"]'):document.querySelector('#pvBroadcastDetail .pv-broadcast-compose textarea');
     if(!input){results.textContent='محل نوشتن پیام پیدا نشد.';return;}
     input.value=(input.value.trim()?input.value.trim()+'\n':'')+url;input.dispatchEvent(new Event('input',{bubbles:true}));panel.hidden=true;input.focus();
    });results.append(card);
   }
   if(!results.children.length)results.textContent='نتیجه‌ای پیدا نشد.';
  }catch(error){results.textContent=window.pvFriendlyError?.(error)||'خطای نامشخص'||'جست‌وجوی GIF ناموفق بود.';}
 }
 document.addEventListener('click',event=>{
  const open=event.target.closest('[data-pvm-gif-open]');
  if(open){const panel=$(open.dataset.pvmGifOpen==='group'?'pvGroupGifPicker':'pvChannelGifPicker');if(panel){panel.hidden=!panel.hidden;panel.querySelector('input')?.focus();}return;}
  const close=event.target.closest('[data-pvm-gif-close]');if(close){close.closest('.pvm-community-gif-picker').hidden=true;return;}
  const searchButton=event.target.closest('[data-pvm-gif-search]');if(searchButton){const panel=searchButton.closest('.pvm-community-gif-picker');search(panel,panel.id==='pvGroupGifPicker'?'group':'channel',panel.querySelector('input')?.value.trim()||'');return;}
  const term=event.target.closest('[data-pvm-gif-term]');if(term){const panel=term.closest('.pvm-community-gif-picker'),input=panel?.querySelector('input');if(input){input.value=term.dataset.pvmGifTerm;search(panel,panel.id==='pvGroupGifPicker'?'group':'channel',input.value);}return;}
 });
 if(!document.getElementById('pvmCommunityGifStyles')){
  const style=document.createElement('style');style.id='pvmCommunityGifStyles';style.textContent='.pvm-community-gif-picker{margin:10px 0;padding:12px;border:1px solid #333;border-radius:15px;background:#101010;color:#eee}.pvm-community-gif-picker[hidden]{display:none!important}.pvm-community-gif-head,.pvm-community-gif-search{display:flex;align-items:center;gap:7px;justify-content:space-between;margin-bottom:8px}.pvm-community-gif-search input{flex:1;min-width:0;background:#171717;color:#fff;border:1px solid #383838;border-radius:9px;padding:8px}.pvm-community-gif-search select,.pvm-community-gif-picker button{background:#202020;color:#eee;border:1px solid #3b3b3b;border-radius:9px;padding:7px}.pvm-community-gif-quick{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.pvm-community-gif-quick button{border-radius:99px;font-size:11px}.pvm-community-gif-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;max-height:300px;overflow:auto}.pvm-community-gif-card{padding:0;overflow:hidden}.pvm-community-gif-card img{display:block;width:100%;height:90px;object-fit:cover}.pvm-inline-gif{margin:8px 0}.pvm-inline-gif img{display:block;max-width:min(260px,100%);max-height:220px;border-radius:12px}.pvm-inline-gif figcaption{font-size:10px;color:#999;margin-top:3px}.pv-broadcast-post-body .pvm-inline-gif img{max-width:min(340px,100%)}@media(max-width:520px){.pvm-community-gif-results{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(style);
 }
 function syncCommunityOverlayViewport(){
  const body=document.body;if(!body)return;
  const nodes=[
   {el:document.getElementById('pvGroupCommunity'),cls:'pv-group-chat-open'},
   {el:document.getElementById('pvBroadcastChannels'),cls:'pv-broadcast-chat-open'}
  ];
  const active=nodes.filter(x=>x.el&&x.el.classList.contains(x.cls));
  if(active.length){
   if(body.dataset.pvOverlayOverflowSaved!=='1'){
    body.dataset.pvOverlayOverflowSaved='1';
    body.dataset.pvOverlayPrevOverflow=body.style.getPropertyValue('overflow');
    body.dataset.pvOverlayPrevOverflowPriority=body.style.getPropertyPriority('overflow');
   }
   body.style.setProperty('overflow','hidden','important');
   active.forEach(({el})=>{
    const parent=el.parentElement;
    const r=parent?.getBoundingClientRect();
    if(!r)return;
    el.style.setProperty('top',(-r.top)+'px','important');
    el.style.setProperty('left',(-r.left)+'px','important');
    el.style.setProperty('right','auto','important');
    el.style.setProperty('bottom','auto','important');
    el.style.setProperty('width','100vw','important');
    el.style.setProperty('height','100dvh','important');
   });
  }else{
   nodes.forEach(({el})=>{
    if(!el)return;
    ['top','left','right','bottom','width','height'].forEach(k=>el.style.removeProperty(k));
   });
   if(body.dataset.pvOverlayOverflowSaved==='1'){
    const prev=body.dataset.pvOverlayPrevOverflow||'';
    const priority=body.dataset.pvOverlayPrevOverflowPriority||'';
    if(prev)body.style.setProperty('overflow',prev,priority);else body.style.removeProperty('overflow');
    delete body.dataset.pvOverlayOverflowSaved;
    delete body.dataset.pvOverlayPrevOverflow;
    delete body.dataset.pvOverlayPrevOverflowPriority;
   }
  }
 }
 window.pvSyncCommunityOverlayViewport=syncCommunityOverlayViewport;
 const overlayClassObserver=new MutationObserver(syncCommunityOverlayViewport);
 if(document.body)overlayClassObserver.observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
 window.addEventListener('resize',syncCommunityOverlayViewport,{passive:true});
 window.addEventListener('scroll',syncCommunityOverlayViewport,{passive:true});
 syncCommunityOverlayViewport();
 const observer=new MutationObserver(mount);if(document.body)observer.observe(document.body,{childList:true,subtree:true});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else setTimeout(mount,120);
 window.addEventListener('pv:supabase-ready',()=>setTimeout(mount,0));
})();
