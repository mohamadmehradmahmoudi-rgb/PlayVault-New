/* PlayVault private messaging capabilities — staged feature controls.
 * Contact Picker requires an explicit user gesture. Stories are private and expire server-side.
 * One-time media is delivered by the server once; screenshots/copies cannot be prevented.
 * Device revocation is app-level until all sensitive APIs validate device binding.
 * E2EE and SFU remain disabled until audited protocol/provider configuration exists.
 */
(function(){
 'use strict';
 const SITE='https://mohamadmehradmahmoudi-rgb.github.io';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const uuid=()=>crypto.randomUUID();
 const status=(message)=>{const el=$('pvPrivateFeatureStatus');if(el)el.textContent=message;};
 const client=()=>typeof pvSupabase!=='undefined'&&pvSupabase?pvSupabase:null;
 const user=async()=>{const c=client();if(!c)throw Error('اتصال امن در دسترس نیست.');const {data,error}=await c.auth.getUser();if(error||!data.user)throw Error('ابتدا وارد حساب شو.');return data.user;};
 const validIds=value=>String(value||'').split(/[,\s]+/).filter(Boolean).map(x=>x.trim()).filter(x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x)).slice(0,500);
 let deviceId=null;
 function addStyle(){
  if($('pvPrivateFeatureStyle'))return;
  const style=document.createElement('style');style.id='pvPrivateFeatureStyle';
  style.textContent='.pv-private-tools{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0}.pv-private-tools button,.pv-private-tools select{background:#111;color:#fff;border:1px solid #444;border-radius:10px;padding:8px 10px}.pv-private-panel{border:1px solid #333;border-radius:13px;background:#090909;color:#fff;padding:10px;margin:10px 0}.pv-private-panel-summary{cursor:pointer;font-weight:700;list-style:none}.pv-private-panel-summary::-webkit-details-marker{display:none}.pv-private-panel-summary:after{content:"＋";float:inline-end;color:#aaa}.pv-private-panel[open]>.pv-private-panel-summary:after{content:"−"}.pv-private-panel-body{padding-top:8px}.pv-private-panel input,.pv-private-panel textarea,.pv-private-panel select{box-sizing:border-box;width:100%;margin:5px 0;padding:9px;background:#111;color:#fff;border:1px solid #444;border-radius:9px}.pv-private-panel button{background:#171717;color:#fff;border:1px solid #555;border-radius:9px;padding:8px 10px;margin:3px}.pv-private-muted{font-size:11px;color:#aaa}.pv-translation-result{white-space:pre-wrap;border-inline-start:2px solid #aaa;padding:8px;margin:8px 0;color:#ddd;background:#151515;border-radius:8px}.pv-private-story{display:flex;gap:8px;align-items:center;justify-content:space-between;border-bottom:1px solid #333;padding:8px 0}.pv-view-once-modal{position:fixed;inset:0;z-index:999999;background:#000e;display:grid;place-items:center;padding:16px}.pv-view-once-modal>div{max-width:640px;width:100%;max-height:85vh;overflow:auto;background:#111;border:1px solid #555;border-radius:15px;padding:14px;color:#fff}.pv-view-once-modal img,.pv-view-once-modal video{max-width:100%;max-height:65vh;display:block;margin:auto}.pv-contact-card{border:1px solid #444;border-radius:12px;padding:10px}';
  document.head.appendChild(style);
 }
 function addContactRenderer(){
  if(typeof window.pvDmRenderBody!=='function'||window.pvDmRenderBody.__pvContacts)return;
  const original=window.pvDmRenderBody;
  const wrapped=function(body){
   const cards=[];
   let source=String(body||'');
   const prefix='__PV_CONTACT_CARD_'+uuid().replace(/-/g,'')+'_';
   source=source.replace(/\[\[PV_CONTACT:v1:([A-Za-z0-9%._~-]{1,1800})\]\]/g,(raw,encoded)=>{
    try{
     const value=JSON.parse(decodeURIComponent(encoded));
     const name=String(value.display_name||'').slice(0,100);
     const phone=String(value.phone||'').slice(0,40);
     const email=String(value.email||'').slice(0,120);
     if(!name||(!phone&&!email))return raw;
     const token=prefix+cards.length+'__';cards.push({token,name,phone,email});return token;
    }catch(_){return raw;}
   });
   let html=original(source);
   for(const c of cards){
    const details=[c.phone?'☎ '+esc(c.phone):'',c.email?'✉ '+esc(c.email):''].filter(Boolean).join('<br>');
    const card='<div class="pv-contact-card"><strong>'+esc(c.name)+'</strong><div>'+details+'</div><small>کارت مخاطب اشتراک‌گذاری‌شده با رضایت فرستنده</small></div>';
    html=html.replaceAll(c.token,card);
   }
   return html;
  };
  wrapped.__pvContacts=true;window.pvDmRenderBody=wrapped;
 }
 async function shareContact(){
  let c={};
  if(navigator.contacts?.select){
   const selected=await navigator.contacts.select(['name','tel','email'],{multiple:false});
   if(!selected?.length)return;
   c=selected[0]||{};
  }else{
   const name=prompt('نام مخاطبی که می‌خواهی با رضایت خودت به اشتراک بگذاری:')||'';
   const phone=prompt('شماره تلفن (اختیاری؛ خالی بگذار تا ارسال نشود):')||'';
   const email=prompt('ایمیل (اختیاری؛ خالی بگذار تا ارسال نشود):')||'';
   c={name:[name],tel:phone?[phone]:[],email:email?[email]:[]};
  }
  const name=String(c.name?.[0]||'').trim();
  if(!name)throw Error('نام مخاطب در دسترس نیست.');
  const phoneOptions=(c.tel||[]).map(String).filter(Boolean),emailOptions=(c.email||[]).map(String).filter(Boolean);
  let phone='',email='';
  if(phoneOptions.length&&confirm('شماره تلفن این مخاطب هم برای گیرنده فرستاده شود؟'))phone=phoneOptions[0].slice(0,40);
  if(emailOptions.length&&confirm('ایمیل این مخاطب هم برای گیرنده فرستاده شود؟'))email=emailOptions[0].slice(0,120);
  if(!phone&&!email)throw Error('برای اشتراک‌گذاری باید حداقل شماره یا ایمیل را جداگانه تأیید کنی.');
  if(!confirm('کارت مخاطب «'+name+'» با '+(phone?'شماره':'')+(phone&&email?' و ':'')+(email?'ایمیل':'')+' برای گیرندهٔ همین گفتگو ارسال شود؟'))return;
  const input=$('pv22DmText');if(!input)throw Error('کادر پیام در دسترس نیست.');
  const payload={display_name:name.slice(0,100),phone,email};
  input.value=(input.value?input.value+'\n':'')+'[[PV_CONTACT:v1:'+encodeURIComponent(JSON.stringify(payload))+']]';
  input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
  status('کارت مخاطب آمادهٔ ارسال است؛ دکمهٔ ارسال پیام را بزن.');
 }
 async function translateMessage(button){
  const article=button.closest('.pv23-message'),body=article?.querySelector('.pv-dm-message-body');
  if(!body)throw Error('متن پیام پیدا نشد.');
  const text=body.innerText.trim();if(!text||text.length>2000)throw Error('متن پیام خالی یا بیش از حد طولانی است.');
  const language=$('pvDmTranslateLanguage')?.value||'fa';
  if(!confirm('متن این پیام برای ترجمه به سرویس ترجمهٔ پیکربندی‌شدهٔ PlayVault فرستاده می‌شود. ادامه می‌دهی؟'))return;
  button.disabled=true;button.textContent='در حال ترجمه…';
  try{
   const c=client(),{data:{session}}=await c.auth.getSession();if(!session?.access_token)throw Error('نشست معتبر نیست.');
   const response=await fetch('https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/pv-message-translate',{method:'POST',headers:{'content-type':'application/json','apikey':c.supabaseKey||localStorage.getItem('pv_sup_key')||'',authorization:'Bearer '+session.access_token},body:JSON.stringify({text,target_language:language})});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(result.error==='translation_provider_not_configured'?'سرویس ترجمه هنوز تنظیم نشده است.':(result.error||'ترجمه انجام نشد.'));
   let output=article.querySelector('.pv-translation-result');if(!output){output=document.createElement('div');output.className='pv-translation-result';body.insertAdjacentElement('afterend',output);}
   output.textContent=result.translated_text;
  }finally{button.disabled=false;button.textContent='ترجمه';}
 }
 function addTranslationButtons(root){
  (root||document).querySelectorAll('.pv23-message').forEach(article=>{
   if(article.querySelector('.pv-translate-message'))return;
   const body=article.querySelector('.pv-dm-message-body');if(!body||!body.textContent.trim())return;
   const button=document.createElement('button');button.type='button';button.className='mini pv-translate-message';button.textContent='ترجمه';
   button.addEventListener('click',()=>translateMessage(button).catch(e=>status(window.pvFriendlyError?.(e)||'ترجمه ناموفق بود.')));
   const actions=article.querySelector('.pv-dm-action-wrap');(actions||article).appendChild(button);
  });
 }
 function createPanel(){
  if($('pvPrivateFeaturesPanel'))return;
  const anchor=$('pv22DmText')?.closest('.panel')||$('pv22DmText')?.parentElement;
  if(!anchor)return;
  const panel=document.createElement('details');panel.id='pvPrivateFeaturesPanel';panel.className='pv-private-panel';panel.open=false;
  panel.innerHTML='<summary class="pv-private-panel-summary">قابلیت‌های پیشرفتهٔ پیام‌رسان</summary><div class="pv-private-panel-body"><div class="pv-private-tools"><button id="pvShareAddressContact" type="button">اشتراک مخاطب</button><button id="pvToggleOneTime" type="button" aria-pressed="false">یک‌بارمشاهده: خاموش</button><select id="pvDmTranslateLanguage" aria-label="زبان ترجمه"><option value="fa">فارسی</option><option value="en">English</option><option value="de">Deutsch</option><option value="fr">Français</option><option value="ar">العربية</option><option value="tr">Türkçe</option><option value="es">Español</option><option value="ru">Русский</option></select><button id="pvOpenStories" type="button">استوری‌ها</button><button id="pvOpenDevices" type="button">دستگاه‌ها</button><button id="pvCreateGroupCall" type="button">تماس گروهی</button></div><div class="pv-private-muted">تماس گروهی تا اتصال SFU فعال نیست. رمزنگاری سرتاسری نیز تا تکمیل پروتکل و ممیزی خاموش است.</div><div id="pvPrivateFeatureStatus" role="status" aria-live="polite"></div><div id="pvPrivateSubPanel"></div></div>';
  anchor.appendChild(panel);
  $('pvShareAddressContact').addEventListener('click',()=>shareContact().catch(e=>status(window.pvFriendlyError?.(e)||'این عملیات انجام نشد؛ دوباره تلاش کن.')));
  $('pvToggleOneTime').addEventListener('click',()=>{
   window.__pvDmOneTimeMode=!window.__pvDmOneTimeMode;
   const on=!!window.__pvDmOneTimeMode;$('pvToggleOneTime').textContent='یک‌بارمشاهده: '+(on?'روشن':'خاموش');$('pvToggleOneTime').setAttribute('aria-pressed',String(on));
   status(on?'فایل‌های بعدی با تحویل یک‌بارهٔ سرور ارسال می‌شوند؛ پس از اسکن امنیتی.':'حالت یک‌بارمشاهده خاموش شد.');
  });
  $('pvOpenStories').addEventListener('click',()=>openStories().catch(e=>status(window.pvFriendlyError?.(e)||'این عملیات انجام نشد؛ دوباره تلاش کن.')));
  $('pvOpenDevices').addEventListener('click',()=>openDevices().catch(e=>status(window.pvFriendlyError?.(e)||'این عملیات انجام نشد؛ دوباره تلاش کن.')));
  $('pvCreateGroupCall').addEventListener('click',()=>createGroupCall().catch(e=>status(window.pvFriendlyError?.(e)||'این عملیات انجام نشد؛ دوباره تلاش کن.')));
 }
 async function openStories(){
  const c=client(),u=await user(),host=$('pvPrivateSubPanel');host.replaceChildren();
  const panel=document.createElement('div');panel.className='pv-private-panel';panel.innerHTML='<strong>استوری‌های خصوصی · ۲۴ ساعت</strong><p class="pv-private-muted">مخاطبان را با شناسهٔ حساب انتخاب کن. فایل‌ها خصوصی هستند و پس از انقضا از دید خارج می‌شوند.</p><input id="pvStoryFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"><input id="pvStoryCaption" maxlength="500" placeholder="متن استوری (اختیاری)"><input id="pvStoryAudience" placeholder="شناسهٔ کاربرها، جداشده با ویرگول"><button id="pvStoryPublish" type="button">انتشار استوری</button><div id="pvStoryList"></div>';
  host.appendChild(panel);
  $('pvStoryPublish').addEventListener('click',async()=>{
   const file=$('pvStoryFile').files?.[0],caption=$('pvStoryCaption').value.trim(),audience=validIds($('pvStoryAudience').value);
   if(!file)throw status('یک تصویر یا ویدئو انتخاب کن.');
   if(file.size>48000000)throw status('حداکثر حجم استوری ۵۰ مگابایت است.');
   const id=uuid(),path=u.id+'/'+id+'/'+file.name.replace(/[^\w.\-\u0600-\u06FF]/g,'_').slice(-80);
   const button=$('pvStoryPublish');button.disabled=true;
   try{
    const {error:rowError}=await c.from('pv_stories').insert({id,owner_id:u.id,caption,media_path:path,media_type:file.type,audience_user_ids:audience});
    if(rowError)throw rowError;
    const {error:uploadError}=await c.storage.from('pv-stories').upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError){await c.from('pv_stories').delete().eq('id',id);throw uploadError;}
    $('pvStoryFile').value='';$('pvStoryCaption').value='';status('استوری ثبت شد؛ فایل پس از تأیید اسکن امنیتی برای مخاطبان مجاز قابل مشاهده می‌شود. انقضای پیش‌فرض ۲۴ ساعت است.');await renderStories();
   }finally{button.disabled=false;}
  });
  async function renderStories(){
   const list=$('pvStoryList');list.replaceChildren();
   const {data,error}=await c.from('pv_stories').select('id,owner_id,caption,media_path,media_type,created_at,expires_at').order('created_at',{ascending:false}).limit(50);
   if(error)throw error;
   for(const story of data||[]){
    const row=document.createElement('div');row.className='pv-private-story';
    const info=document.createElement('span');info.textContent=(story.owner_id===u.id?'استوری من':'استوری از مخاطب')+' · '+(story.caption||'بدون متن')+' · پایان '+new Date(story.expires_at).toLocaleString();
    const actions=document.createElement('span'),view=document.createElement('button');view.textContent='مشاهده';view.onclick=async()=>{
     const {data:signed,error:signError}=await c.storage.from('pv-stories').createSignedUrl(story.media_path,60);if(signError){status('فایل هنوز اسکن امنیتی نشده یا دسترسی آن مجاز نیست. پس از تأیید اسکن دوباره امتحان کن.');return;}
     const modal=document.createElement('div');modal.className='pv-view-once-modal';const box=document.createElement('div'),close=document.createElement('button');close.textContent='بستن';close.onclick=()=>modal.remove();box.append(close);
     if(story.media_type.startsWith('video/')){const media=document.createElement('video');media.src=signed.signedUrl;media.controls=true;media.playsInline=true;box.append(media);}else{const media=document.createElement('img');media.src=signed.signedUrl;media.alt='استوری';box.append(media);}
     const caption=document.createElement('p');caption.textContent=story.caption||'';box.append(caption);modal.append(box);document.body.append(modal);
    };actions.append(view);
    if(story.owner_id===u.id){const del=document.createElement('button');del.textContent='حذف';del.onclick=async()=>{if(!confirm('این استوری حذف شود؟'))return;await c.storage.from('pv-stories').remove([story.media_path]);const {error:delError}=await c.from('pv_stories').delete().eq('id',story.id);if(delError)throw delError;await renderStories();};actions.append(del);}
    row.append(info,actions);list.append(row);
   }
  }
  await renderStories();
 }
 async function openDevices(){
  const c=client(),u=await user(),host=$('pvPrivateSubPanel');host.replaceChildren();
  const panel=document.createElement('div');panel.className='pv-private-panel';panel.innerHTML='<strong>دستگاه‌های متصل</strong><p class="pv-private-muted">لغو دستگاه، دسترسی در رابط PlayVault را غیرفعال می‌کند؛ نشست JWT اصلی Supabase تا پایان اعتبارش را به‌تنهایی باطل نمی‌کند.</p><div id="pvDeviceList"></div>';
  host.append(panel);
  const {data,error}=await c.from('pv_user_devices').select('device_id,device_label,platform,created_at,last_seen_at,revoked_at').order('last_seen_at',{ascending:false}).limit(30);if(error)throw error;
  const list=$('pvDeviceList');
  for(const d of data||[]){
   const row=document.createElement('div');row.className='pv-private-story';const label=document.createElement('span');label.textContent=d.device_label+' · '+d.platform+' · '+(d.revoked_at?'لغوشده':'فعال')+' · آخرین فعالیت '+new Date(d.last_seen_at).toLocaleString();
   row.append(label);
   if(!d.revoked_at){const revoke=document.createElement('button');revoke.textContent='لغو دسترسی';revoke.onclick=async()=>{if(!confirm('دسترسی این دستگاه در PlayVault لغو شود؟'))return;const {error:revokeError}=await c.from('pv_user_devices').update({revoked_at:new Date().toISOString()}).eq('device_id',d.device_id);if(revokeError)throw revokeError;await openDevices();if(d.device_id===deviceId){await c.auth.signOut();status('دستگاه فعلی لغو شد؛ دوباره وارد شو.');}};row.append(revoke);}
   list.append(row);
  }
 }
 async function registerDevice(){
  if(window.__pvDeviceRegistering)return;
  window.__pvDeviceRegistering=true;
  try{
  const c=client();if(!c)return;
  const u=await user();
  let stored=localStorage.getItem('pv_device_id');
  if(!stored){stored=uuid();localStorage.setItem('pv_device_id',stored);}
  deviceId=stored;
  const {data:existing,error:readError}=await c.from('pv_user_devices').select('revoked_at').eq('device_id',stored).maybeSingle();
  if(readError)throw readError;
  if(existing?.revoked_at){await c.auth.signOut();throw Error('این دستگاه قبلاً لغو شده است؛ برای امنیت از مالک بخواه دوباره مجازش کند.');}
  const label=(/Android/i.test(navigator.userAgent)?'Android':/iPhone|iPad/i.test(navigator.userAgent)?'iOS':/Windows/i.test(navigator.userAgent)?'Windows':'Web')+' · '+(navigator.platform||'Device').slice(0,25);
  if(!existing){const {error}=await c.from('pv_user_devices').insert({user_id:u.id,device_id:stored,device_label:label,platform:/Android/i.test(navigator.userAgent)?'android':/iPhone|iPad/i.test(navigator.userAgent)?'ios':/Windows/i.test(navigator.userAgent)?'windows':'web'});if(error)throw error;}
  else{const {error}=await c.from('pv_user_devices').update({last_seen_at:new Date().toISOString()}).eq('device_id',stored);if(error)throw error;}
  const {data:active,error:activeError}=await c.rpc('pv_is_device_active',{p_device_id:stored});if(activeError||active!==true){await c.auth.signOut();throw Error('دسترسی این دستگاه فعال نیست.');}
  if(!window.__pvDeviceRevocationTimer){
   window.__pvDeviceRevocationTimer=setInterval(async()=>{
    try{const current=client();if(!current)return;const {data:{user:activeUser}}=await current.auth.getUser();if(!activeUser)return;const {data:isActive,error}=await current.rpc('pv_is_device_active',{p_device_id:deviceId});if(error||isActive!==true){await current.auth.signOut();status('دسترسی این دستگاه لغو شد؛ از حساب خارج شدی.');}}
    catch(_){}
   },180000);
  }
  }finally{window.__pvDeviceRegistering=false;}
 }
 async function createGroupCall(){
  const c=client(),u=await user();
  const {data:room,error}=await c.from('pv_group_call_rooms').insert({host_id:u.id,title:'تماس گروهی PlayVault',provider:'unconfigured'}).select('id').single();
  if(error)throw error;
  const {error:memberError}=await c.from('pv_group_call_participants').insert({room_id:room.id,user_id:u.id,invited_by:u.id});
  if(memberError)throw memberError;
  const {data:{session}}=await c.auth.getSession();
  const response=await fetch('https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/pv-group-call-token',{method:'POST',headers:{'content-type':'application/json','apikey':localStorage.getItem('pv_sup_key')||'','authorization':'Bearer '+session.access_token},body:JSON.stringify({room_id:room.id})});
  const result=await response.json().catch(()=>({}));
  if(response.status===503||result.error==='sfu_provider_not_configured'){status('اتاق تماس آزمایشی ساخته شد، اما SFU و سرویس صادرکنندهٔ توکن هنوز پیکربندی نشده‌اند؛ تماس گروهی فعال نیست.');return;}
  if(!response.ok)throw Error(result.error||'ساخت توکن تماس ناموفق بود.');
  status('توکن تماس آماده شد.');
 }
 async function viewOnceOpen(id,button){
  if(button?.disabled)return;button.disabled=true;button.textContent='در حال دریافت امن…';
  let modal=null,url=null;
  try{
   const c=client(),{data:{session}}=await c.auth.getSession();if(!session?.access_token)throw Error('نشست معتبر نیست.');
   const response=await fetch('https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/pv-view-once-delivery',{method:'POST',headers:{'content-type':'application/json','apikey':localStorage.getItem('pv_sup_key')||'','authorization':'Bearer '+session.access_token},body:JSON.stringify({media_id:id})});
   if(!response.ok){const result=await response.json().catch(()=>({}));throw Error(result.error==='media_pending_or_blocked_by_security_scan'?'فایل هنوز اسکن امنیتی نشده است.':result.error==='already_viewed_or_unavailable'?'این رسانه قبلاً مشاهده شده یا منقضی شده است.':(result.error||'دریافت یک‌باره ناموفق بود.'));}
   const blob=await response.blob();url=URL.createObjectURL(blob);
   modal=document.createElement('div');modal.className='pv-view-once-modal';const box=document.createElement('div'),close=document.createElement('button');close.textContent='بستن و پایان مشاهده';close.onclick=()=>{if(url)URL.revokeObjectURL(url);modal.remove();};box.append(close);
   if(blob.type.startsWith('video/')){const media=document.createElement('video');media.src=url;media.controls=true;media.playsInline=true;box.append(media);}else if(blob.type.startsWith('image/')){const media=document.createElement('img');media.src=url;media.alt='رسانهٔ یک‌بارمشاهده';box.append(media);}else{const note=document.createElement('p');note.textContent='فایل یک‌بارمشاهده دریافت شد. پیش‌نمایش این نوع فایل درون برنامه پشتیبانی نمی‌شود.';box.append(note);}
   const disclaimer=document.createElement('small');disclaimer.textContent='سرور فقط یک بار تحویل را مجاز کرد؛ اما جلوگیری قطعی از عکس‌گرفتن از صفحه یا کپی پس از دریافت ممکن نیست.';box.append(disclaimer);modal.append(box);document.body.append(modal);
   button.textContent='مشاهده‌شده';button.disabled=true;
  }catch(e){button.disabled=false;button.textContent='👁️ مشاهدهٔ یک‌باره';status(window.pvFriendlyError?.(e)||'دریافت ناموفق بود.');}
 }
 window.pvViewOnceOpen=viewOnceOpen;
 function boot(){
  addStyle();addContactRenderer();createPanel();
  const box=$('pv22DmMessages');
  if(box&&!window.__pvPrivateObserver){window.__pvPrivateObserver=new MutationObserver(()=>{addTranslationButtons(box);addContactRenderer();});window.__pvPrivateObserver.observe(box,{childList:true,subtree:true});}
  addTranslationButtons(document);
  const c=client();
  if(c&&!window.__pvDeviceInitialCheck){
   window.__pvDeviceInitialCheck=true;
   c.auth.getSession().then(({data})=>{if(data?.session?.user?.id)registerDevice().catch(e=>status(window.pvFriendlyError?.(e)||'این عملیات انجام نشد؛ دوباره تلاش کن.'));}).catch(()=>{});
  }
  if(c&&!window.__pvPrivateAuthHook&&typeof pvAuthOnChange==='function'){
   window.__pvPrivateAuthHook=true;
   pvAuthOnChange((event,session)=>{if(session?.user?.id&&['SIGNED_IN','TOKEN_REFRESHED','INITIAL_SESSION'].includes(event))registerDevice().catch(e=>status(window.pvFriendlyError?.(e)||'این عملیات انجام نشد؛ دوباره تلاش کن.'));});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 window.addEventListener('load',boot,{once:true});
})();
