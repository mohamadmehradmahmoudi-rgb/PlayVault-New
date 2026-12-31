/* PlayVault 2.1.0.0 — Telegram-style private messaging enhancements.
   Uses the existing Supabase DM tables, RLS, private attachment bucket and malware scan gate. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=s=>typeof pv22Esc==='function'?pv22Esc(String(s??'')):String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const allowed=new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif','video/mp4','video/webm','video/quicktime','video/x-matroska','video/3gpp','audio/webm','audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/aac','audio/x-m4a','application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','text/plain','application/zip','application/x-zip-compressed','application/x-7z-compressed','application/vnd.rar','application/x-rar-compressed']);
 const emojis=['👍','❤️','😂','😮','😢','🔥','👏','🎮','💯','😀','😎','🥳','🙏','✨','😍','🥰','😘','🤩','🤣','😊','😉','🙃','🤔','🤯','😴','😭','😡','🤬','🤗','🫡','🤝','👋','👌','✌️','🤟','🤘','🤙','👀','💪','🫶','💔','💕','💖','💘','💝','💗','💓','💞','💟','❤️‍🔥','💜','🖤','🤍','💛','💚','💙','🩵','🩷','🧡','💥','🎉','🎊','🏆','🥇','🚀','⚡','🌟','⭐','💫','🎯','🎵','🎧','🕹️','👑','🐱','🐶','🦊','🐼','🦄','🍕','🍔','☕','🌹','🌈','☀️','🌙','❄️','☔','💬','✅','❌','⚠️','🆒','🆗','🫠','🫣','🫢','🫨','🧠','🤖'];
 window.pvDmRenderBody=function(body){
  let source=String(body||'');
  const gifs=[],profiles=[];
  const profilePrefix='__PV_PROFILE_'+(crypto.randomUUID?crypto.randomUUID().replace(/-/g,''):String(Date.now())+Math.random().toString(36).slice(2))+'_';
  source=source.replace(/\[\[PV_PROFILE:v1:([0-9a-fA-F-]{36}):([A-Za-z0-9%._~-]{1,720})\]\]/g,(raw,id,encoded)=>{
   if(!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89aAbB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(id))return raw;
   try{
    const name=decodeURIComponent(encoded).replace(/[\u0000-\u001f\u007f]/g,'').slice(0,80)||'بازیکن';
    const token=profilePrefix+profiles.length+'_END';
    profiles.push({id,name,token});
    return token;
   }catch(_){return raw;}
  });
  source=source.replace(/https:\/\/[^\s<>"']+/g,raw=>{
   try{
    const u=new URL(raw);
    if(/^(?:media\d*|i)\.giphy\.com$/.test(u.hostname)&&/\.gif$/i.test(u.pathname)){
     const index=gifs.push(u.href)-1;
     return '__PV_GIPHY_'+index+'__';
    }
   }catch(_){}
   return raw;
  });
  let s=esc(source);
  s=s.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/~~(.+?)~~/g,'<del>$1</del>').replace(/_([^_\n]+)_/g,'<em>$1</em>').replace(/\n/g,'<br>');
  s=s.replace(/__PV_GIPHY_(\d+)__/g,(_,n)=>{
   const url=gifs[Number(n)];
   return url?'<figure class="pv-dm-gif-message"><img class="pv-dm-inline-gif" src="'+esc(url)+'" alt="GIF via GIPHY" loading="lazy" referrerpolicy="no-referrer"><figcaption>GIF via GIPHY</figcaption></figure>':_;
  });
  for(const profile of profiles){
   const card='<div class="pv-dm-profile-card"><div><strong>'+esc(profile.name)+'</strong><small>پروفایل PlayVault · اشتراک‌گذاری‌شده با اجازهٔ صاحب حساب</small></div><button class="mini" type="button" onclick="pvDmOpenSharedProfile(\''+esc(profile.id)+'\')">شروع گفتگو</button></div>';
   s=s.replaceAll(profile.token,card);
  }
  return s;
 };
 window.pv22RenderDmRows=async function(rows){
  const list=rows||[],ids=list.map(x=>x.id).filter(Boolean);
  window.__pvDmLoadedRows=window.__pvDmLoadedRows||new Map();
  list.forEach(x=>window.__pvDmLoadedRows.set(x.id,x));
  let reactions=[];
  if(ids.length){const rr=await pvSupabase.from('pv22_dm_message_reactions').select('message_id,user_id,emoji').in('message_id',ids);if(!rr.error)reactions=rr.data||[];}
  const byMessage=new Map();for(const r of reactions){const a=byMessage.get(r.message_id)||[];a.push(r);byMessage.set(r.message_id,a);}
  const paths=[...new Set(list.filter(x=>!x.deleted_for_everyone_at).flatMap(x=>(Array.isArray(x.attachments)?x.attachments:[]).filter(a=>a?.kind!=='view_once').map(a=>a?.path).filter(Boolean)))];
  const signedBatch=paths.length?await pvSupabase.storage.from('pv-dm-attachments').createSignedUrls(paths,60):{data:[],error:null};
  const urlByPath=new Map((signedBatch.data||[]).filter(x=>x.signedUrl).map(x=>[x.path,x.signedUrl]));
  const out=[];
  for(const x of list){
   const mine=x.sender_id===window.__pvDmUserId,deleted=!!x.deleted_for_everyone_at;
   const name=mine?'من':(window.__pvDmOtherName||'بازیکن');
   let media='';
   for(const item of Array.isArray(x.attachments)?x.attachments:[]){
    if(item?.kind==='view_once'&&/^[0-9a-f-]{36}$/i.test(String(item.view_once_id||''))){
     if(mine)media+='<small class="muted">👁️ رسانهٔ یک‌بارمشاهده ارسال شد.</small>';
     else media+='<button class="mini pv-view-once-open" type="button" onclick="pvViewOnceOpen(\''+esc(item.view_once_id)+'\',this)">👁️ مشاهدهٔ یک‌باره</button>';
     continue;
    }
    const url=urlByPath.get(item.path);
    if(!url){media+='<small class="muted">پیوست در دسترس نیست؛ ممکن است اسکن امنیتی تمام نشده یا فرستنده دسترسی را لغو کرده باشد.</small>';continue;}
    const safeUrl=esc(url),mime=String(item.mime||'').toLowerCase(),nameSafe=esc(item.name||'پیوست');
    if(mime.startsWith('image/'))media+='<a href="'+safeUrl+'" target="_blank" rel="noopener noreferrer"><img src="'+safeUrl+'" alt="'+nameSafe+'" loading="lazy"></a>';
    else if(mime.startsWith('video/'))media+=item.kind==='round_video'?'<video class="pv-dm-round-video" controls playsinline preload="metadata" src="'+safeUrl+'"></video>':'<video controls playsinline preload="metadata" src="'+safeUrl+'"></video>';
    else if(mime.startsWith('audio/'))media+='<small class="muted">'+(item.kind==='voice_note'?'🎙️ پیام صوتی':'فایل صوتی')+'</small><audio controls preload="metadata" src="'+safeUrl+'"></audio>';
    else media+='<a class="mini" href="'+safeUrl+'" target="_blank" rel="noopener noreferrer" download="'+nameSafe+'">📎 '+nameSafe+' · دریافت فایل</a>';
   }
   let reply='';
   if(x.reply_to_message_id){const p=window.__pvDmLoadedRows.get(x.reply_to_message_id);reply='<div class="pv-dm-reply"><small>↪ '+esc((p?.body||p?.content||'پیام قبلی').slice(0,100))+'</small><button class="mini" type="button" onclick="pv22JumpToMessage(\''+esc(x.reply_to_message_id)+'\')">مشاهده پیام اصلی</button></div>';}
   const forwarded=x.forwarded_from_message_id?'<small class="muted">↪ پیام فورواردشده</small>':'';
   const body=deleted?'<i>این پیام حذف شد</i>':window.pvDmRenderBody(x.body||x.content||'');
   const receipt=mine?(x.read_at?'✓✓ خوانده‌شده':'✓ ارسال‌شده'):'';
   const reactionRows=byMessage.get(x.id)||[];
   const reactionEmojiList=[...new Set(reactionRows.map(r=>r.emoji))];
   const reactionHtml=reactionEmojiList.length?'<div class="pv-dm-reactions">'+reactionEmojiList.map(e=>{const n=reactionRows.filter(r=>r.emoji===e).length;const own=reactionRows.some(r=>r.emoji===e&&r.user_id===window.__pvDmUserId);return '<button class="'+(own?'mine':'')+'" type="button" aria-label="واکنش '+esc(e)+'، '+n+'" onclick="pvDmToggleReaction(\''+esc(x.id)+'\',\''+esc(e)+'\')">'+esc(e)+' '+n+'</button>';}).join('')+'</div>':'';
   const actions=deleted?'':'<div class="pv-dm-action-wrap"><button class="pv-dm-more" type="button" aria-label="گزینه‌های پیام" aria-expanded="false" onclick="pvDmToggleMessageMenu(\''+esc(x.id)+'\',this)">⋮</button><div class="pv-dm-actions" hidden><button class="mini" type="button" onclick="pv22ReplyToMessage(\''+esc(x.id)+'\')">پاسخ</button><button class="mini" type="button" onclick="pvDmForwardMessage(\''+esc(x.id)+'\')">فوروارد همین پیام</button>'+'<button class="mini" type="button" onclick="pvDmOpenReactionPicker(\''+esc(x.id)+'\')">😊 انتخاب واکنش</button>'+(mine?'<button class="mini" type="button" onclick="pvDmEditMessage(\''+esc(x.id)+'\')">ویرایش</button><button class="mini" type="button" onclick="pvDmDeleteMessage(\''+esc(x.id)+'\',true)">حذف برای همه</button>':'')+(mine&&Array.isArray(x.attachments)&&x.attachments.length?'<button class="mini" type="button" onclick="pvDmToggleAttachmentAccess(\''+esc(x.id)+'\')">مدیریت دسترسی پیوست</button>':'')+'<button class="mini" type="button" onclick="pvDmDeleteMessage(\''+esc(x.id)+'\',false)">حذف برای من</button>'+(mine?'':'<button class="mini" type="button" onclick="pv22Report(\'dm\',\''+esc(x.id)+'\')">گزارش</button>')+'</div></div>';
   out.push('<article id="pv22-message-'+esc(x.id)+'" class="pv23-message '+(mine?'mine':'theirs')+'"><b>'+esc(name)+'</b>'+forwarded+reply+'<div class="pv-dm-message-body">'+body+'</div>'+(media?'<div class="pv-dm-message-media">'+media+'</div>':'')+reactionHtml+'<small>'+new Date(x.created_at).toLocaleString('fa-IR')+' '+(x.edited_at&&!deleted?'<span class="pv-dm-edited">· ویرایش‌شده</span>':'')+(receipt?' · '+receipt:'')+'</small>'+actions+'</article>');
  }
  return out.join('');
 };
 window.pv22LoadDm=async function(older){
  older=!!older;const box=$('pv22DmMessages'),msg=$('pv22DmMsg'),target=$('pv22DmTarget')?.value.trim(),olderButton=$('pv22OlderMessages');
  try{
   const u=await pv22Auth();if(!u)throw Error('ابتدا وارد شو.');if(!target)throw Error('ابتدا یک بازیکن را انتخاب کن.');
   if(!older){window.__pvDmOffset=0;window.__pvDmLoadedRows=new Map();}
   const offset=Number(window.__pvDmOffset||0),beforeHeight=box.scrollHeight,beforeTop=box.scrollTop;
   const queryPromise=pvSupabase.from('pv22_dm_messages').select('id,sender_id,receiver_id,body,content,created_at,read_at,edited_at,attachments,reply_to_message_id,deleted_for_everyone_at,forwarded_from_message_id').or('and(sender_id.eq.'+u.id+',receiver_id.eq.'+target+'),and(sender_id.eq.'+target+',receiver_id.eq.'+u.id+')').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+49);
   const readPromise=!older?pvSupabase.rpc('pv22_mark_dm_read',{p_sender_id:target}):Promise.resolve({error:null});
   const [{data,error},read]=await Promise.all([queryPromise,readPromise]);
   if(error)throw error;if(read.error)console.warn(read.error.message);
   const messageIds=(data||[]).map(x=>x.id),ids=[...new Set([u.id,target])];
   const [hidden,pr]=await Promise.all([
    messageIds.length?pvSupabase.from('pv22_dm_hidden_messages').select('message_id').eq('user_id',u.id).in('message_id',messageIds):Promise.resolve({data:[],error:null}),
    pvSupabase.from('pv21_profiles').select('user_id,display_name,avatar').in('user_id',ids)
   ]);
   if(hidden.error)throw hidden.error;if(pr.error)throw pr.error;
   const hiddenSet=new Set((hidden.data||[]).map(x=>x.message_id)),visible=(data||[]).filter(x=>!hiddenSet.has(x.id));
   const people=new Map((pr.data||[]).map(p=>[p.user_id,p]));
   window.__pvDmUserId=u.id;window.__pvDmOtherName=(people.get(target)||{}).display_name||$('pv23ChatTitle')?.textContent||'بازیکن';
   const html=await window.pv22RenderDmRows([...visible].reverse());
   if(older){box.insertAdjacentHTML('afterbegin',html);box.scrollTop=box.scrollHeight-beforeHeight+beforeTop;}
   else{box.innerHTML=html||'<p class="muted">هنوز پیامی در این گفتگو نیست.</p>';box.scrollTop=box.scrollHeight;}
   window.__pvDmOffset=offset+(data||[]).length;if(olderButton)olderButton.hidden=(data||[]).length<50;
   msg.textContent='گفتگو بارگذاری شد.';window.pvRefreshThreeStepScroll?.(box);
   await pvDmLoadPinned();
  }catch(e){if(msg)msg.textContent='گفتگو بارگذاری نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا');}
 };
 window.pv22ShowSelectedFiles=function(){
  const input=$('pv22DmFiles'),out=$('pv22DmFileInfo'),preview=$('pvDmMediaPreview'),files=[...(input?.files||[])];
  if(out)out.textContent=files.length?files.length+' فایل انتخاب شده · '+files.map(f=>f.name+' ('+(f.size/1048576).toFixed(1)+' MB)').join(' · '):'حداکثر ۵ فایل، هرکدام تا ۲۵ مگابایت';
  if(!preview)return;(window.__pvDmPreviewUrls||[]).forEach(URL.revokeObjectURL);window.__pvDmPreviewUrls=[];preview.replaceChildren();preview.hidden=!files.length;
  for(const file of files){
   const item=document.createElement('div');
   const url=URL.createObjectURL(file);
   let previewUrl;
   try{
    const parsedUrl=new URL(url,window.location.href);
    if(parsedUrl.protocol!=='blob:'||parsedUrl.origin!==window.location.origin)throw new Error('آدرس پیش‌نمایش فایل معتبر نیست.');
    previewUrl=parsedUrl.href;
   }catch(error){URL.revokeObjectURL(url);throw error;}
   window.__pvDmPreviewUrls.push(url);
   if(file.type.startsWith('image/')){
    const media=document.createElement('img');media.setAttribute('src',previewUrl);media.alt='';item.appendChild(media);
   }else if(file.type.startsWith('video/')){
    const media=document.createElement('video');media.setAttribute('src',previewUrl);media.muted=true;media.playsInline=true;item.appendChild(media);
   }else{
    const media=document.createElement('div');media.style.height='68px';media.style.display='grid';media.style.placeItems='center';media.style.fontSize='25px';media.textContent=file.type.startsWith('audio/')?'🎵':'📎';item.appendChild(media);
   }
   const name=document.createElement('small');name.textContent=file.name;item.appendChild(name);
   const size=document.createElement('small');size.textContent=((file.size/1048576).toFixed(1))+' MB';item.appendChild(size);
   preview.appendChild(item);
  }
 };
 window.pv22SendDm=async function(){
  if(window.__pvDmSending)return;
  window.__pvDmSending=true;
  const sendButton=$('pv22DmSendButton');if(sendButton){sendButton.disabled=true;sendButton.setAttribute('aria-busy','true');sendButton.textContent='در حال ارسال…';}
  const msg=$('pv22DmMsg'),text=$('pv22DmText'),input=$('pv22DmFiles'),body=(text?.value||'').trim(),target=$('pv22DmTarget')?.value.trim(),files=[...(input?.files||[])],uploaded=[];let messageCommitted=false;
  try{
   const u=await pv22Auth();if(!u)throw Error('ابتدا وارد حساب آنلاین شو.');
   if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(target)||target===u.id)throw Error('گیرنده معتبر نیست.');
   if(!body&&!files.length)throw Error('متن یا فایل پیوست انتخاب کن.');
   if(body.length>2000)throw Error('متن پیام حداکثر ۲۰۰۰ نویسه است.');
   if(files.length>5)throw Error('حداکثر ۵ فایل در هر پیام مجاز است.');
   for(const file of files){const mime=file.type.split(';')[0];if(!allowed.has(mime))throw Error('نوع فایل پشتیبانی نمی‌شود: '+file.name);if(!file.size||file.size>26214400)throw Error('هر فایل باید حداکثر ۲۵ مگابایت باشد: '+file.name);}
   const attachments=[];
   for(let i=0;i<files.length;i+=2){
    const results=await Promise.all(files.slice(i,i+2).map(async(file,j)=>{
     const mime=file.type.split(';')[0],safeName=file.name.replace(/[^\w.\-\u0600-\u06FF]/g,'_').slice(-100),path=u.id+'/'+target+'/'+crypto.randomUUID()+'_'+safeName;
     msg.textContent='در حال بارگذاری فایل‌ها · '+Math.min(i+j+1,files.length)+' از '+files.length;
     const oneTime=window.__pvDmOneTimeMode===true;
     const bucket=oneTime?'pv-view-once':'pv-dm-attachments';
     const up=await pvSupabase.storage.from(bucket).upload(path,file,{contentType:mime,upsert:false});if(up.error)throw up.error;
     let viewOnceId=null;
     if(oneTime){
      const {data:record,error:recordError}=await pvSupabase.from('pv_view_once_media').insert({sender_id:u.id,recipient_id:target,storage_path:path,mime_type:mime,byte_size:file.size}).select('id').single();
      if(recordError||!record?.id){await pvSupabase.storage.from(bucket).remove([path]);throw recordError||Error('ثبت یک‌بارمشاهده ناموفق بود.');}
      viewOnceId=record.id;
     }
     return {path,name:file.name.slice(0,160),mime,size:file.size,kind:oneTime?'view_once':(window.__pvDmNextAttachmentKind||'file'),view_once_id:viewOnceId,bucket};
    }));
    results.forEach(item=>{uploaded.push({bucket:item.bucket||'pv-dm-attachments',path:item.path,viewOnceId:item.view_once_id||null});attachments.push(item);});
   }
   msg.textContent='در حال ثبت پیام امن…';
   const {data,error}=await pvSupabase.rpc('pv2647_send_dm_v2',{p_receiver_id:target,p_message:body,p_attachments:attachments,p_reply_to_message_id:window.__pvDmReplyToId||null});
   if(error)throw error;if(data!==true)throw Error('سرور ارسال پیام را تأیید نکرد.');messageCommitted=true;
   if(text)text.value='';if(input)input.value='';pv22ShowSelectedFiles();pv22ClearDmReply();await pv23SetDmTyping(false);
   window.__pvDmNextAttachmentKind=null;window.__pvDmOneTimeMode=false;msg.textContent=files.length?(attachments.some(a=>a.kind==='view_once')?'رسانهٔ یک‌بارمشاهده ثبت شد؛ پس از اسکن امنیتی فقط یک‌بار از سرور تحویل می‌شود.':'پیام ثبت شد؛ رسانه پس از اسکن امنیتی برای طرفین قابل مشاهده می‌شود.'):'پیام ارسال شد.';
   window.__pvDmOffset=0;await Promise.all([pv22LoadDm(false),pv23LoadInbox()]);await pv23SetupDmTyping(target);
  }catch(e){
   if(!messageCommitted){
    const buckets=[...new Set(uploaded.map(x=>x.bucket))];
    for(const bucket of buckets){const rows=uploaded.filter(x=>x.bucket===bucket);const paths=rows.map(x=>x.path);try{await pvSupabase.storage.from(bucket).remove(paths);}catch(_){}}
    const viewOnceIds=uploaded.map(x=>x.viewOnceId).filter(Boolean);if(viewOnceIds.length)try{await pvSupabase.from('pv_view_once_media').delete().in('id',viewOnceIds);}catch(_){}
    if(msg)msg.textContent='ارسال انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطای نامشخص');
   }else if(msg){msg.textContent='پیام در سرور ثبت شده، اما تازه‌سازی گفتگو ناموفق بود. دوباره گفتگو را بارگذاری کن.';}
   window.__pvDmNextAttachmentKind=null;window.__pvDmOneTimeMode=false;
  }
  finally{window.__pvDmSending=false;if(sendButton){sendButton.disabled=false;sendButton.removeAttribute('aria-busy');sendButton.textContent='ارسال پیام';}}
 };
 window.pvDmWrapSelection=function(before,after){
  const t=$('pv22DmText');if(!t)return;const start=t.selectionStart,end=t.selectionEnd,selected=t.value.slice(start,end);
  t.setRangeText(before+selected+after,start,end,'select');t.focus();pv23SetDmTyping(!!t.value.trim());
 };
 window.pvDmToggleEmojiPicker=function(){
  const box=$('pvDmEmojiPicker');if(!box)return;box.hidden=!box.hidden;
  if(!box.dataset.ready){box.innerHTML=emojis.map(e=>'<button type="button" onclick="pvDmInsertEmoji(\''+e+'\')">'+e+'</button>').join('');box.dataset.ready='1';}
 };
 window.pvDmInsertEmoji=function(e){const t=$('pv22DmText');if(t){t.setRangeText(e,t.selectionStart,t.selectionEnd,'end');t.focus();}if($('pvDmEmojiPicker'))$('pvDmEmojiPicker').hidden=true;};
 window.pvDmOpenReactionPicker=function(messageId){
  let modal=document.getElementById('pvDmReactionPicker');
  if(!modal){
   modal=document.createElement('div');modal.id='pvDmReactionPicker';modal.className='pv-dm-reaction-overlay';
   const panel=document.createElement('section');panel.className='pv-dm-reaction-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','انتخاب واکنش');
   const head=document.createElement('header'),title=document.createElement('b'),close=document.createElement('button');title.textContent='واکنش به پیام';close.type='button';close.className='mini';close.textContent='بستن';close.onclick=()=>{modal.hidden=true;};head.append(title,close);
   const search=document.createElement('input');search.type='search';search.placeholder='جست‌وجوی ایموجی…';search.setAttribute('aria-label','جست‌وجوی ایموجی');
   const tabs=document.createElement('nav');tabs.className='pv-dm-reaction-tabs';const grid=document.createElement('div');grid.className='pv-dm-reaction-grid';
   panel.append(head,search,tabs,grid);modal.append(panel);document.body.append(modal);modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true;});
   const groups={
    'احساسات':['😀','😃','😄','😁','😆','😅','😂','🤣','🥲','😊','😇','🙂','🙃','😉','😍','🥰','😘','😗','😙','😚','🤩','🥳','😎','🤔','🫡','🤯','😱','😴','🥱','😭','😢','😡','🤬','🤗','🫠','🫣','🫢','🫨'],
    'دست‌ها':['👍','👎','👏','🙌','👐','🤲','🤝','🙏','💪','🫶','👋','👌','✌️','🤞','🤟','🤘','🤙','👊','✊','🫰','🖐️','👀'],
    'قلب‌ها':['❤️','🧡','💛','💚','💙','🩵','💜','🖤','🤍','🩷','🤎','💔','💕','💞','💓','💗','💖','💘','💝','💟','❤️‍🔥'],
    'جشن':['🔥','🎉','🎊','🥳','🏆','🥇','🚀','⚡','🌟','⭐','💫','🎯','💯','✨','💥','🌈','🌹','☀️','🌙'],
    'بازی':['🎮','🕹️','👑','🏆','🥇','💎','🧩','🎲','🚀','🔥','💯','🎯'],
    'نمادها':['✅','❌','⚠️','❓','❗','💬','🆒','🆗','🔔','🔒','🔑','📌','💡','♻️','☑️']
   };
   const all=[...new Set(Object.values(groups).flat())];let active='همه';
   const render=()=>{const q=search.value.trim();const list=active==='همه'?all:(groups[active]||all);grid.replaceChildren();list.filter(e=>!q||e.includes(q)).forEach(e=>{const b=document.createElement('button');b.type='button';b.textContent=e;b.setAttribute('aria-label','واکنش '+e);b.onclick=()=>{modal.hidden=true;window.pvDmToggleReaction(modal.dataset.messageId,e);};grid.append(b);});if(!grid.childElementCount){const p=document.createElement('p');p.className='muted';p.textContent='ایموجی پیدا نشد.';grid.append(p);}};
   [['همه','🌟'],['احساسات','😀'],['دست‌ها','👍'],['قلب‌ها','❤️'],['جشن','🎉'],['بازی','🎮'],['نمادها','✅']].forEach(([name,icon])=>{const b=document.createElement('button');b.type='button';b.className='mini';b.textContent=icon+' '+name;b.onclick=()=>{active=name;tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));render();};if(name==='همه')b.classList.add('active');tabs.append(b);});
   search.addEventListener('input',render);render();
  }
  modal.dataset.messageId=messageId;modal.hidden=false;
 };
window.pvDmToggleReaction=async function(messageId,emoji){
  try{const u=await pv22Auth();if(!u)throw Error('ابتدا وارد شو.');const {data:existing,error}=await pvSupabase.from('pv22_dm_message_reactions').select('emoji').eq('message_id',messageId).eq('user_id',u.id).maybeSingle();if(error)throw error;
   const result=existing?.emoji===emoji?await pvSupabase.from('pv22_dm_message_reactions').delete().eq('message_id',messageId).eq('user_id',u.id):await pvSupabase.from('pv22_dm_message_reactions').upsert({message_id:messageId,user_id:u.id,emoji},{onConflict:'message_id,user_id'});
   if(result.error)throw result.error;await pv22LoadDm(false);
   const row=document.getElementById('pv22-message-'+messageId);
   if(row){let style=document.getElementById('pvDmReactionEffectStyle');if(!style){style=document.createElement('style');style.id='pvDmReactionEffectStyle';style.textContent='@keyframes pvDmReactionBurst{0%{opacity:0;transform:translateY(8px) scale(.45)}25%{opacity:1;transform:translateY(-8px) scale(1.2)}100%{opacity:0;transform:translateY(-34px) scale(.9)}}.pv-dm-reaction-burst{position:absolute;inset-inline-end:12px;top:-8px;z-index:5;pointer-events:none;font-size:30px;animation:pvDmReactionBurst .85s ease-out forwards;filter:drop-shadow(0 3px 8px #0008)}.pv23-message{position:relative}';document.head.appendChild(style);}
    const burst=document.createElement('span');burst.className='pv-dm-reaction-burst';burst.textContent=emoji;burst.setAttribute('aria-hidden','true');row.appendChild(burst);setTimeout(()=>burst.remove(),900);
   }
  }catch(e){if($('pv22DmMsg'))$('pv22DmMsg').textContent='ثبت واکنش ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا');}
 };
 window.pvDmEditMessage=async function(id){
  try{const row=window.__pvDmLoadedRows?.get(id);if(!row)throw Error('پیام در دسترس نیست.');const next=prompt('ویرایش پیام (تا ۴۸ ساعت پس از ارسال):',row.body||row.content||'');if(next===null)return;
   const {error}=await pvSupabase.rpc('pv2647_edit_dm_message',{p_message_id:id,p_message:next});if(error)throw error;await pv22LoadDm(false);
  }catch(e){alert('ویرایش پیام انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmDeleteMessage=async function(id,all){
  if(!confirm(all?'این پیام برای هر دو طرف حذف شود؟':'این پیام فقط از فهرست شما حذف شود؟'))return;
  try{const row=window.__pvDmLoadedRows?.get(id),paths=all?(row?.attachments||[]).map(x=>x.path).filter(Boolean):[];
   const {error}=await pvSupabase.rpc('pv2647_delete_dm_message',{p_message_id:id,p_for_everyone:!!all});if(error)throw error;
   if(paths.length)await pvSupabase.storage.from('pv-dm-attachments').remove(paths);
   await pv22LoadDm(false);
  }catch(e){alert('حذف پیام انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmToggleMessageMenu=function(id,button){
   const menu=button?.closest('.pv-dm-action-wrap')?.querySelector('.pv-dm-actions');if(!menu)return;
   document.querySelectorAll('.pv-dm-actions:not([hidden])').forEach(x=>{if(x!==menu)x.hidden=true;});
   menu.hidden=!menu.hidden;button.setAttribute('aria-expanded',String(!menu.hidden));
  };
  window.pvDmForwardMessage=async function(id){
   const row=window.__pvDmLoadedRows?.get(id);if(!row){alert('این پیام در دسترس نیست.');return;}
   let modal=document.getElementById('pvDmForwardDialog');
   if(!modal){modal=document.createElement('div');modal.id='pvDmForwardDialog';modal.className='pv-dm-forward-overlay';modal.innerHTML='<section class="pv-dm-forward-dialog" role="dialog" aria-modal="true" aria-labelledby="pvDmForwardTitle"><header><b id="pvDmForwardTitle">فوروارد یک پیام</b><button type="button" class="mini" data-close>بستن</button></header><p class="muted" id="pvDmForwardPreview"></p><input id="pvDmForwardSearch" type="search" maxlength="80" placeholder="جست‌وجوی گفت‌وگو یا نام بازیکن"><div id="pvDmForwardTargets" class="pv-dm-forward-targets">در حال بارگذاری…</div><small id="pvDmForwardStatus" class="muted" role="status"></small></section>';document.body.appendChild(modal);modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]'))modal.hidden=true;});}
   const preview=document.getElementById('pvDmForwardPreview'),search=document.getElementById('pvDmForwardSearch'),targets=document.getElementById('pvDmForwardTargets'),status=document.getElementById('pvDmForwardStatus'),body=String(row.body||row.content||'').trim();
   preview.textContent=body?body.slice(0,180):((row.attachments||[]).length?'📎 '+row.attachments.length+' پیوست':'پیام بدون متن');status.textContent='فقط همین پیام انتخاب‌شده ارسال می‌شود.';modal.hidden=false;search.value='';targets.textContent='در حال دریافت فهرست گفت‌وگوها…';
   try{
    const u=await pv22Auth();if(!u)throw Error('ابتدا وارد حساب شو.');
    const {data:messages,error}=await pvSupabase.from('pv22_dm_messages').select('sender_id,receiver_id,body,content,created_at').or('sender_id.eq.'+u.id+',receiver_id.eq.'+u.id).order('created_at',{ascending:false}).limit(300);if(error)throw error;
    const latest=new Map();for(const m of messages||[]){const peer=m.sender_id===u.id?m.receiver_id:m.sender_id;if(peer&&peer!==u.id&&!latest.has(peer))latest.set(peer,m);}
    const ids=[...latest.keys()],{data:profiles,error:pe}=ids.length?await pvSupabase.from('pv21_profiles').select('user_id,display_name').in('user_id',ids):{data:[],error:null};if(pe)throw pe;
    const names=new Map((profiles||[]).map(p=>[p.user_id,p.display_name||'بازیکن']));
    const render=q=>{const query=q.trim().toLocaleLowerCase(),peers=ids.filter(peer=>names.get(peer).toLocaleLowerCase().includes(query));targets.replaceChildren();if(!peers.length){targets.textContent='گفت‌وگویی پیدا نشد.';return;}for(const peer of peers){const button=document.createElement('button');button.type='button';button.className='pv-dm-forward-target';const name=document.createElement('b');name.textContent=names.get(peer);const last=document.createElement('small');last.textContent=String(latest.get(peer)?.body||latest.get(peer)?.content||'').slice(0,70);button.append(name,last);button.addEventListener('click',()=>send(peer,names.get(peer)));targets.appendChild(button);}};
    render('');search.oninput=()=>render(search.value);
    async function send(receiver,label){
     if(status.dataset.busy==='1')return;status.dataset.busy='1';status.textContent='در حال ارسال همین پیام به '+label+'…';let paths=[],sent=false;
     try{
      const attachments=[];
      for(const item of row.attachments||[]){const signed=await pvSupabase.storage.from('pv-dm-attachments').createSignedUrl(item.path,300);if(signed.error)throw signed.error;const response=await fetch(signed.data.signedUrl);if(!response.ok)throw Error('دریافت رسانه ناموفق بود.');const blob=await response.blob(),mime=item.mime||blob.type,path=u.id+'/'+receiver+'/'+crypto.randomUUID()+'_'+String(item.name||'forwarded').replace(/[^\w.\-\u0600-\u06FF]/g,'_').slice(-90);const up=await pvSupabase.storage.from('pv-dm-attachments').upload(path,blob,{contentType:mime,upsert:false});if(up.error)throw up.error;paths.push(path);attachments.push({path,name:item.name||'فوروارد',mime,size:blob.size,kind:item.kind||'file'});}
      const {error}=await pvSupabase.rpc('pv2647_send_dm_v2',{p_receiver_id:receiver,p_message:row.body||row.content||'پیام فورواردشده',p_attachments:attachments,p_reply_to_message_id:null});if(error)throw error;sent=true;
      const {data:created}=await pvSupabase.from('pv22_dm_messages').select('id').eq('sender_id',u.id).eq('receiver_id',receiver).order('created_at',{ascending:false}).limit(1).maybeSingle();
      if(created?.id){const mark=await pvSupabase.rpc('pv2647_mark_dm_forwarded',{p_message_id:created.id,p_source_message_id:id});if(mark.error)console.warn('Forward marker:',mark.error.message);}
      status.textContent='همین یک پیام برای '+label+' ارسال شد.';setTimeout(()=>{modal.hidden=true;},500);
     }catch(error){if(!sent&&paths.length)await pvSupabase.storage.from('pv-dm-attachments').remove(paths);status.textContent=(sent?'پیام ارسال شد؛ برچسب فوروارد ثبت نشد: ':'فوروارد ناموفق بود: ')+(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطا');}
     finally{status.dataset.busy='0';}
    }
   }catch(error){targets.textContent='فهرست مقصدها بارگذاری نشد: '+(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطا');}
  };
  window.pvDmPinMessage=async function(id){
  try{const target=$('pv22DmTarget')?.value,u=await pv22Auth();if(!u||!target)throw Error('گفتگو انتخاب نشده است.');
   const {data:conversation,error}=await pvSupabase.rpc('pv2647_get_dm_conversation_id',{p_other_user_id:target});if(error)throw error;if(!conversation)throw Error('شناسه گفتگو پیدا نشد.');
   const {error:up}=await pvSupabase.from('pv22_dm_pins').upsert({conversation_id:conversation,message_id:id,pinned_by:u.id},{onConflict:'conversation_id'});if(up)throw up;window.__pvDmConversationId=conversation;await pvDmLoadPinned();
  }catch(e){alert('سنجاق پیام ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmLoadPinned=async function(){
  const bar=$('pvDmPinnedBar'),target=$('pv22DmTarget')?.value;if(!bar||!target)return;
  try{
   const u=await pv22Auth(),{data:conv}=await pvSupabase.rpc('pv2647_get_dm_conversation_id',{p_other_user_id:target});if(!conv){bar.hidden=true;return;}
   const {data,error}=await pvSupabase.from('pv22_dm_pins').select('message_id').eq('conversation_id',conv).maybeSingle();if(error)throw error;
   if(!data){bar.hidden=true;return;}
   const {data:hidden}=await pvSupabase.from('pv22_dm_hidden_messages').select('message_id').eq('user_id',u.id).eq('message_id',data.message_id).maybeSingle();
   const {data:m}=await pvSupabase.from('pv22_dm_messages').select('body,content,deleted_for_everyone_at').eq('id',data.message_id).maybeSingle();
   const label=hidden?'پیام سنجاق‌شده برای شما مخفی است':m?.deleted_for_everyone_at?'پیام سنجاق‌شده حذف شده است':(m?.body||m?.content||'پیام سنجاق‌شده').slice(0,90);
   bar.hidden=false;bar.innerHTML='<span>📌 '+esc(label)+'</span>'+(hidden||m?.deleted_for_everyone_at?'':'<button class="mini" type="button" onclick="pv22JumpToMessage(\''+esc(data.message_id)+'\')">رفتن به پیام</button>')+'<button class="mini" type="button" onclick="pvDmUnpinMessage()">برداشتن سنجاق</button>';
  }catch(_){bar.hidden=true;}
 };
 window.pvDmUnpinMessage=async function(){try{const peer=$('pv22DmTarget')?.value,{data:conv,error}=await pvSupabase.rpc('pv2647_get_dm_conversation_id',{p_other_user_id:peer});if(error)throw error;if(!conv)throw Error('گفتگو پیدا نشد.');const {error:del}=await pvSupabase.from('pv22_dm_pins').delete().eq('conversation_id',conv);if(del)throw del;await pvDmLoadPinned();}catch(e){alert('برداشتن سنجاق ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}};
 window.pvDmToggleSearch=function(){const b=$('pvDmSearchBox');if(b){b.hidden=!b.hidden;if(!b.hidden)$('pvDmSearchInput')?.focus();}};
 window.pvDmSearchMessages=async function(){
  const term=($('pvDmSearchInput')?.value||'').trim().replace(/[,%()]/g,' '),target=$('pv22DmTarget')?.value,out=$('pvDmSearchResults');if(!out)return;
  if(term.length<2){out.textContent='حداقل دو نویسه وارد کن.';return;}
  try{const u=await pv22Auth(),safe=term.slice(0,80);const {data,error}=await pvSupabase.from('pv22_dm_messages').select('id,body,content,created_at').or('and(sender_id.eq.'+u.id+',receiver_id.eq.'+target+'),and(sender_id.eq.'+target+',receiver_id.eq.'+u.id+')').ilike('content','%'+safe+'%').order('created_at',{ascending:false}).limit(30);if(error)throw error;
   const resultIds=(data||[]).map(m=>m.id),hidden=resultIds.length?await pvSupabase.from('pv22_dm_hidden_messages').select('message_id').eq('user_id',u.id).in('message_id',resultIds):{data:[],error:null};if(hidden.error)throw hidden.error;const hiddenIds=new Set((hidden.data||[]).map(x=>x.message_id));
   out.innerHTML=(data||[]).filter(m=>!hiddenIds.has(m.id)).map(m=>'<button class="mini" style="display:block;width:100%;text-align:right;margin:5px 0" onclick="pv22JumpToMessage(\''+esc(m.id)+'\')">'+esc((m.body||m.content||'').slice(0,120))+' · '+new Date(m.created_at).toLocaleDateString('fa-IR')+'</button>').join('')||'نتیجه‌ای پیدا نشد.';
  }catch(e){out.textContent='جست‌وجو ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا');}
 };
 window.pvDmShowGallery=async function(close){
  const panel=$('pvDmGalleryPanel');if(!panel)return;if(close){panel.hidden=true;return;}panel.hidden=false;
  const out=$('pvDmGalleryItems'),target=$('pv22DmTarget')?.value;if(!out||!target)return;out.textContent='در حال دریافت رسانه‌ها…';
  try{const u=await pv22Auth(),{data,error}=await pvSupabase.from('pv22_dm_messages').select('id,attachments,created_at,deleted_for_everyone_at').or('and(sender_id.eq.'+u.id+',receiver_id.eq.'+target+'),and(sender_id.eq.'+target+',receiver_id.eq.'+u.id+')').order('created_at',{ascending:false}).limit(250);if(error)throw error;
   const messageIds=(data||[]).map(m=>m.id),hidden=messageIds.length?await pvSupabase.from('pv22_dm_hidden_messages').select('message_id').eq('user_id',u.id).in('message_id',messageIds):{data:[],error:null};
   if(hidden.error)throw hidden.error;const hiddenSet=new Set((hidden.data||[]).map(x=>x.message_id));
   const items=(data||[]).filter(m=>!m.deleted_for_everyone_at&&!hiddenSet.has(m.id)).flatMap(m=>(m.attachments||[]).map(a=>({...a,created_at:m.created_at})));if(!items.length){out.textContent='هنوز رسانه‌ای در این گفتگو ارسال نشده است.';return;}
   const paths=[...new Set(items.map(a=>a.path).filter(Boolean))],signed=await pvSupabase.storage.from('pv-dm-attachments').createSignedUrls(paths,600);
   const urlByPath=new Map((signed.data||[]).filter(x=>x.signedUrl).map(x=>[x.path,x.signedUrl]));
   const grid=document.createElement('div');grid.className='pv-dm-gallery-grid';
   for(const a of items){const url=urlByPath.get(a.path);if(!url)continue;const el=document.createElement('div');if((a.mime||'').startsWith('image/'))el.innerHTML='<a href="'+esc(url)+'" target="_blank"><img src="'+esc(url)+'" loading="lazy" alt=""></a>';else if((a.mime||'').startsWith('video/'))el.innerHTML='<video controls playsinline src="'+esc(url)+'"></video>';else if((a.mime||'').startsWith('audio/'))el.innerHTML='<audio controls src="'+esc(url)+'"></audio>';else el.innerHTML='<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">📎 '+esc(a.name||'فایل')+'</a>';grid.appendChild(el);}
   out.replaceChildren(grid);
  }catch(e){out.textContent='رسانه‌ها بارگذاری نشدند: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا');}
 };
 window.pvDmSetPreference=async function(kind,value){
  const u=await pv22Auth(),peer=$('pv22DmTarget')?.value;if(!u||!peer)throw Error('گفتگو انتخاب نشده است.');
  const {data,error}=await pvSupabase.from('pv22_dm_user_preferences').select('is_archived,is_muted,is_pinned').eq('user_id',u.id).eq('peer_id',peer).maybeSingle();if(error)throw error;
  const row={user_id:u.id,peer_id:peer,is_archived:!!data?.is_archived,is_muted:!!data?.is_muted,is_pinned:!!data?.is_pinned,updated_at:new Date().toISOString()};
  if(kind==='archive')row.is_archived=value;if(kind==='mute')row.is_muted=value;if(kind==='pin')row.is_pinned=value;
  const {error:up}=await pvSupabase.from('pv22_dm_user_preferences').upsert(row,{onConflict:'user_id,peer_id'});if(up)throw up;
 };
 window.pvDmTogglePinChat=async function(){try{const u=await pv22Auth(),peer=$('pv22DmTarget')?.value;const {data}=await pvSupabase.from('pv22_dm_user_preferences').select('is_pinned').eq('user_id',u.id).eq('peer_id',peer).maybeSingle();await pvDmSetPreference('pin',!data?.is_pinned);await pv23LoadInbox();alert(data?.is_pinned?'گفتگو از سنجاق برداشته شد.':'گفتگو در بالای فهرست سنجاق شد.');}catch(e){alert('سنجاق گفتگو ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}};
 window.pvDmSetAutoDelete=async function(){
  try{
   const peer=$('pv22DmTarget')?.value,u=await pv22Auth(),select=$('pvDmAutoDeleteSelect');if(!u||!peer)throw Error('گفتگو انتخاب نشده است.');
   const {data:conv,error}=await pvSupabase.rpc('pv2647_get_dm_conversation_id',{p_other_user_id:peer});if(error)throw error;if(!conv)throw Error('ابتدا یک پیام در این گفتگو ارسال کن.');
   const seconds=Number(select?.value||0);if(![0,86400,604800,2592000].includes(seconds))throw Error('زمان حذف خودکار معتبر نیست.');
   const {error:save}=await pvSupabase.rpc('pv2647_set_dm_auto_delete',{p_other_user_id:peer,p_seconds:seconds});if(save)throw save;
   await pvDmRefreshAutoDelete(peer);
   alert(seconds===0?'حذف خودکار خاموش شد.':'پیام‌های جدید این گفتگو پس از زمان انتخاب‌شده برای هر دو طرف حذف می‌شوند.');
  }catch(e){alert('تنظیم حذف خودکار ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmToggleArchive=async function(){try{const u=await pv22Auth(),peer=$('pv22DmTarget')?.value;const {data}=await pvSupabase.from('pv22_dm_user_preferences').select('is_archived').eq('user_id',u.id).eq('peer_id',peer).maybeSingle();await pvDmSetPreference('archive',!data?.is_archived);await pv23BackToInbox();}catch(e){alert('آرشیو انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}};
 window.pvDmClearHistoryForMe=async function(){
  const target=$('pv22DmTarget')?.value,u=await pv22Auth();
  if(!u||!target){alert('ابتدا یک گفتگو را باز کن.');return;}
  if(!confirm('تمام پیام‌های این گفتگو فقط از حساب تو مخفی شوند؟ برای طرف مقابل حذف نمی‌شوند. این کار قابل بازگردانی نیست.'))return;
  const button=document.querySelector('[onclick="pvDmClearHistoryForMe()"]');if(button)button.disabled=true;
  try{
   let offset=0,ids=[];
   while(true){
    const {data,error}=await pvSupabase.from('pv22_dm_messages').select('id').or('and(sender_id.eq.'+u.id+',receiver_id.eq.'+target+'),and(sender_id.eq.'+target+',receiver_id.eq.'+u.id+')').order('created_at',{ascending:true}).range(offset,offset+499);
    if(error)throw error;
    const batch=data||[];ids.push(...batch.map(x=>x.id));if(batch.length<500)break;offset+=batch.length;
   }
   for(let i=0;i<ids.length;i+=8){
    const results=await Promise.all(ids.slice(i,i+8).map(messageId=>pvSupabase.rpc('pv2647_delete_dm_message',{p_message_id:messageId,p_for_everyone:false})));
    const failed=results.find(x=>x.error);if(failed)throw failed.error;
   }
   await pv22LoadDm(false);alert('تاریخچه برای حساب تو پاک شد. پیام‌ها برای طرف مقابل باقی می‌مانند.');
  }catch(e){alert('پاک‌کردن تاریخچه کامل نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
  finally{if(button)button.disabled=false;}
 };
 window.pvDmToggleMute=async function(){try{const u=await pv22Auth(),peer=$('pv22DmTarget')?.value;const {data}=await pvSupabase.from('pv22_dm_user_preferences').select('is_muted').eq('user_id',u.id).eq('peer_id',peer).maybeSingle();await pvDmSetPreference('mute',!data?.is_muted);alert(data?.is_muted?'اعلان‌های گفتگو دوباره فعال شد.':'گفتگو بی‌صدا شد.');}catch(e){alert('تغییر اعلان انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}};
 window.pvDmToggleArchivedInbox=function(){window.__pvDmShowArchived=!window.__pvDmShowArchived;pv23LoadInbox();};
 const baseInbox=window.pv23LoadInbox;
 window.__pvDmInboxFilter='all';
 window.pvDmSetInboxFilter=function(filter,button){
  window.__pvDmInboxFilter=filter==='pinned'?'pinned':'all';
  document.querySelectorAll('.pv-dm-inbox-tabs [data-filter]').forEach(x=>x.classList.toggle('active',x===button));
  window.pvDmFilterInbox();
 };
 window.pvDmFilterInbox=function(){
  const box=$('pv23Inbox'),query=String($('pvDmInboxSearch')?.value||'').trim().toLocaleLowerCase(),folder=String($('pvDmFolderFilter')?.value||'');
  if(!box)return;
  box.querySelectorAll('button[data-conversation-id]').forEach(button=>{
   const text=String(button.textContent||'').toLocaleLowerCase(),isPinned=button.dataset.pvPinned==='1',archiveHidden=button.dataset.pvArchivedHidden==='1';
   const folderMatch=!folder||button.dataset.pvFolderId===folder;
   button.hidden=archiveHidden||!folderMatch||!( !query||text.includes(query))||(window.__pvDmInboxFilter==='pinned'&&!isPinned);
  });
 };
 window.pvDmApplyInboxSort=function(){
  const box=$('pv23Inbox'),mode=$('pvDmInboxSort')?.value||'recent';if(!box)return;
  const buttons=[...box.querySelectorAll('button[data-conversation-id]')];
  buttons.sort((a,b)=>{
   const pin=Number(b.dataset.pvPinned==='1')-Number(a.dataset.pvPinned==='1');if(pin)return pin;
   if(mode==='unread')return Number(b.dataset.pvUnread||0)-Number(a.dataset.pvUnread||0)||Date.parse(b.dataset.pvLastAt||0)-Date.parse(a.dataset.pvLastAt||0);
   if(mode==='name')return String(a.dataset.pvName||'').localeCompare(String(b.dataset.pvName||''),'fa');
   return Date.parse(b.dataset.pvLastAt||0)-Date.parse(a.dataset.pvLastAt||0);
  });
  buttons.forEach(b=>box.appendChild(b));
 };
 window.pvDmLoadFolders=async function(userId){
  const filter=$('pvDmFolderFilter'),assign=$('pvDmFolderAssign');if(!filter&&!assign)return;
  const {data:folders,error}=await pvSupabase.from('pv22_dm_folders').select('id,name,sort_order').eq('user_id',userId).order('sort_order').order('created_at');
  if(error)throw error;
  const ids=(folders||[]).map(x=>x.id),{data:links,error:linkError}=ids.length?await pvSupabase.from('pv22_dm_folder_conversations').select('folder_id,conversation_id').eq('user_id',userId).in('folder_id',ids):{data:[],error:null};
  if(linkError)throw linkError;
  window.__pvDmFolderLinks=new Map((links||[]).map(x=>[x.conversation_id,x.folder_id]));
  const options='<option value="">'+ 'همه پوشه‌ها' +'</option>'+(folders||[]).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
  if(filter){const selected=filter.value;filter.innerHTML=options;filter.value=ids.includes(selected)?selected:'';}
  if(assign){const selected=assign.value;assign.innerHTML='<option value="">انتخاب پوشه برای گفتگوی باز</option>'+(folders||[]).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');assign.value=ids.includes(selected)?selected:'';}
  const box=$('pv23Inbox');box?.querySelectorAll('button[data-conversation-id]').forEach(b=>{b.dataset.pvFolderId=window.__pvDmFolderLinks.get(b.dataset.pvConversation)||'';});
 };
 window.pvDmCreateFolder=async function(){
  try{const u=await pv22Auth();if(!u)throw Error('ابتدا وارد حساب شو.');const name=String(prompt('نام پوشه جدید (حداکثر ۴۰ نویسه):')||'').trim();if(!name)return;if(name.length>40)throw Error('نام پوشه حداکثر ۴۰ نویسه باشد.');
   const {error}=await pvSupabase.from('pv22_dm_folders').insert({user_id:u.id,name,sort_order:Date.now()%1000000});if(error)throw error;
   await pv23LoadInbox();alert('پوشه ساخته شد.');
  }catch(e){alert('ساخت پوشه انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmAssignCurrentFolder=async function(){
  try{const u=await pv22Auth(),peer=$('pv22DmTarget')?.value,folder=$('pvDmFolderAssign')?.value;if(!u||!peer||!folder)throw Error('گفتگو و پوشه را انتخاب کن.');
   const {data:conversation,error}=await pvSupabase.rpc('pv2647_get_dm_conversation_id',{p_other_user_id:peer});if(error)throw error;if(!conversation)throw Error('شناسه گفتگو پیدا نشد.');
   const {error:delError}=await pvSupabase.from('pv22_dm_folder_conversations').delete().eq('user_id',u.id).eq('conversation_id',conversation);if(delError)throw delError;
   const {error:insertError}=await pvSupabase.from('pv22_dm_folder_conversations').insert({user_id:u.id,folder_id:folder,conversation_id:conversation});if(insertError)throw insertError;
   await pv23LoadInbox();alert('گفتگو به پوشه منتقل شد.');
  }catch(e){alert('انتقال به پوشه ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 
 window.__pvDmInboxFilter='all';
 window.pvDmSetInboxFilter=function(filter,button){
  window.__pvDmInboxFilter=filter==='pinned'?'pinned':'all';
  document.querySelectorAll('.pv-dm-inbox-tabs [data-filter]').forEach(x=>x.classList.toggle('active',x===button));
  window.pvDmFilterInbox();
 };
 window.pv23LoadInbox=async function(){
  const result=await baseInbox();const box=$('pv23Inbox');if(!box)return result;try{
   const u=await pv22Auth();if(!u)return result;await pvDmInitCalls(u.id);
   const {data,error}=await pvSupabase.from('pv22_dm_user_preferences').select('peer_id,is_archived,is_pinned').eq('user_id',u.id);if(error)throw error;
   const archived=new Set((data||[]).filter(x=>x.is_archived).map(x=>x.peer_id)),pinned=new Set((data||[]).filter(x=>x.is_pinned).map(x=>x.peer_id));
   const buttons=[...box.querySelectorAll('button[data-conversation-id]')];
   buttons.forEach(b=>{const peer=b.dataset.conversationId;b.dataset.pvArchivedHidden=(window.__pvDmShowArchived?!archived.has(peer):archived.has(peer))?'1':'0';b.dataset.pvPinned=pinned.has(peer)?'1':'0';b.classList.toggle('pv-dm-pinned-chat',pinned.has(peer));});
   try{await pvDmLoadFolders(u.id);}catch(folderError){console.warn('DM folders are unavailable until their migration is applied:',window.pvFriendlyError?.(folderError)||'خطای نامشخص'||folderError);}
   const toggle=document.querySelector('[onclick="pvDmToggleArchivedInbox()"]');if(toggle)toggle.textContent=window.__pvDmShowArchived?'بازگشت به گفتگوها':'نمایش آرشیو';
   pvDmApplyInboxSort();pvDmFilterInbox();
  }catch(e){console.warn('DM inbox preferences',window.pvFriendlyError?.(e)||'خطای نامشخص'||e);}return result;
 };
 window.pvDmRecordVoice=async function(){
  const status=$('pvDmRecordingPreview');if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){alert('ضبط صوت در این مرورگر پشتیبانی نمی‌شود.');return;}
  try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const type=MediaRecorder.isTypeSupported('audio/webm;codecs=opus')?'audio/webm;codecs=opus':(MediaRecorder.isTypeSupported('audio/mp4')?'audio/mp4':'');
   const recorder=new MediaRecorder(stream,type?{mimeType:type}:undefined),chunks=[];status.hidden=false;status.textContent='در حال ضبط پیام صوتی…';
   const stop=document.createElement('button');stop.className='mini';stop.textContent='پایان ضبط و ارسال';stop.onclick=()=>{if(recorder.state!=='inactive')recorder.stop();};status.appendChild(stop);
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());const mime=(recorder.mimeType||'audio/webm').split(';')[0],blob=new Blob(chunks,{type:mime}),file=new File([blob],'voice-note-'+Date.now()+(mime==='audio/mp4'?'.m4a':'.webm'),{type:mime});
    const input=$('pv22DmFiles'),dt=new DataTransfer();dt.items.add(file);input.files=dt.files;pv22ShowSelectedFiles();status.textContent='پیام صوتی آماده ارسال است.';window.__pvDmNextAttachmentKind='voice_note';await pv22SendDm();status.hidden=true;};
   recorder.start();
  }catch(e){status.hidden=true;alert('دسترسی میکروفون یا ضبط صوت ممکن نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmRecordRoundVideo=async function(){
  const status=$('pvDmRecordingPreview');if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){alert('ضبط ویدئو در این مرورگر پشتیبانی نمی‌شود.');return;}
  try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:480}},audio:true});
   const type=MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')?'video/webm;codecs=vp8,opus':(MediaRecorder.isTypeSupported('video/mp4')?'video/mp4':'');
   const recorder=new MediaRecorder(stream,type?{mimeType:type}:undefined),chunks=[];status.hidden=false;status.textContent='در حال ضبط ویدئوی گرد؛ حداکثر ۶۰ ثانیه.';
   const stop=document.createElement('button');stop.className='mini';stop.textContent='پایان ضبط و ارسال';stop.onclick=()=>{if(recorder.state!=='inactive')recorder.stop();};status.appendChild(stop);
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   const limit=setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop();},60000);
   recorder.onstop=async()=>{clearTimeout(limit);stream.getTracks().forEach(t=>t.stop());const mime=(recorder.mimeType||'video/webm').split(';')[0],blob=new Blob(chunks,{type:mime}),file=new File([blob],'round-video-'+Date.now()+(mime==='video/mp4'?'.mp4':'.webm'),{type:mime});
    const input=$('pv22DmFiles'),dt=new DataTransfer();dt.items.add(file);input.files=dt.files;pv22ShowSelectedFiles();status.textContent='ویدئوی گرد آماده ارسال است.';window.__pvDmNextAttachmentKind='round_video';await pv22SendDm();status.hidden=true;};
   recorder.start();
  }catch(e){status.hidden=true;alert('دسترسی دوربین یا میکروفون ممکن نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 let incomingChannel=null,incomingUserId=null,incomingStateChannel=null,signalChannel=null,stateChannel=null,pc=null,localStream=null,remoteStream=null,screenStream=null,cameraTrack=null,currentCall=null,callMode=null,authListenerBound=false;
 const iceServers=()=>Array.isArray(window.PV_CALL_ICE_SERVERS)&&window.PV_CALL_ICE_SERVERS.length?window.PV_CALL_ICE_SERVERS:[{urls:'stun:stun.l.google.com:19302'}];
 function callUi(){const overlay=$('pvDmCallOverlay');if(overlay)overlay.hidden=false;}
 function callStatus(t){if($('pvDmCallStatus'))$('pvDmCallStatus').textContent=t;}
 async function cleanupCall(){
  clearTimeout(window.__pvDmIncomingTimeout);clearTimeout(window.__pvDmCallTimeout);
  try{if(pc){pc.onicecandidate=null;pc.close();pc=null;}}catch(_){}
  if(screenStream){screenStream.getTracks().forEach(t=>t.stop());screenStream=null;}cameraTrack=null;
  if(localStream){localStream.getTracks().forEach(t=>t.stop());localStream=null;}
  if(remoteStream){remoteStream.getTracks().forEach(t=>t.stop());remoteStream=null;}
  ['pvDmLocalVideo','pvDmRemoteVideo','pvDmRemoteAudio'].forEach(id=>{const el=$(id);if(el){el.srcObject=null;el.pause?.();}});
  if(signalChannel){await signalChannel.unsubscribe();signalChannel=null;}
  if(stateChannel){await stateChannel.unsubscribe();stateChannel=null;}
  if(incomingStateChannel){await incomingStateChannel.unsubscribe();incomingStateChannel=null;}
  if(window.__pvDmSignalPoll){clearInterval(window.__pvDmSignalPoll);window.__pvDmSignalPoll=null;}
  window.__pvDmSeenSignals=new Set();
  currentCall=null;callMode=null;if($('pvDmCallOverlay'))$('pvDmCallOverlay').hidden=true;
 }
 function showIncomingCall(call){
  if(!call||call.status!=='ringing'||new Date(call.expires_at).getTime()<Date.now()||currentCall)return;
  currentCall=call;callMode='incoming';
  incomingStateChannel=pvSupabase.channel('pv-dm-incoming-state-'+call.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'pv22_dm_calls',filter:'id=eq.'+call.id},payload=>{if(['ended','rejected','missed'].includes(payload.new.status)){callStatus('تماس لغو شد.');setTimeout(cleanupCall,300);}}).subscribe();
  $('pvDmCallTitle').textContent=call.call_type==='video'?'تماس تصویری ورودی':'تماس صوتی ورودی';
  callStatus('بازیکن در حال تماس با تو است.');
  $('pvDmIncomingActions').hidden=false;$('pvDmActiveActions').hidden=true;callUi();
  window.__pvDmIncomingTimeout=setTimeout(async()=>{if(currentCall?.id===call.id&&callMode==='incoming'){callStatus('تماس منقضی شد.');await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:call.id,p_status:'missed'}).catch(()=>{});await cleanupCall();}},Math.max(0,new Date(call.expires_at).getTime()-Date.now()));
 }
 function setIncomingPolling(userId,enabled){
  if(enabled&&!window.__pvDmIncomingPoll)window.__pvDmIncomingPoll=setInterval(()=>pollIncomingCall(userId),5000);
  if(!enabled&&window.__pvDmIncomingPoll){clearInterval(window.__pvDmIncomingPoll);window.__pvDmIncomingPoll=null;}
 }
 async function pollIncomingCall(userId){
  if(currentCall){
   if(callMode==='incoming'){
    const status=await pvSupabase.from('pv22_dm_calls').select('status').eq('id',currentCall.id).maybeSingle();
    if(!status.error&&['ended','rejected','missed'].includes(status.data?.status)){callStatus('تماس لغو شد.');await cleanupCall();}
   }
   return;
  }
  const pending=await pvSupabase.from('pv22_dm_calls').select('*').eq('callee_id',userId).eq('status','ringing').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(1);
  if(!pending.error&&pending.data?.[0])showIncomingCall(pending.data[0]);
 }
 function setCallSignalPolling(call,enabled){
  if(enabled&&!window.__pvDmSignalPoll)window.__pvDmSignalPoll=setInterval(async()=>{
   if(!currentCall||!pc)return;
   const polled=await pvSupabase.from('pv22_dm_call_signals').select('id,signal_type,payload,sender_id').eq('call_id',call.id).order('id',{ascending:true}).limit(100);
   if(!polled.error)for(const signal of polled.data||[])receiveCallSignal(signal);
   const state=await pvSupabase.from('pv22_dm_calls').select('status').eq('id',call.id).maybeSingle();
   if(!state.error&&['ended','rejected','missed'].includes(state.data?.status)){callStatus('تماس پایان یافت.');await cleanupCall();}
  },2000);
  if(!enabled&&window.__pvDmSignalPoll){clearInterval(window.__pvDmSignalPoll);window.__pvDmSignalPoll=null;}
 }
 function subscribeRealtime(channel,onStatus){
  return new Promise(resolve=>{
   let settled=false;const timer=setTimeout(()=>{if(!settled){settled=true;resolve(false);}},5000);
   channel.subscribe(status=>{
    if(typeof onStatus==='function')onStatus(status);
    if(['SUBSCRIBED','CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)&&!settled){
     settled=true;clearTimeout(timer);resolve(status==='SUBSCRIBED');
    }
   });
  });
 }
 function receiveCallSignal(signal){
  if(!signal||!currentCall)return;
  window.__pvDmSeenSignals=window.__pvDmSeenSignals||new Set();
  if(signal.id&&window.__pvDmSeenSignals.has(signal.id))return;
  if((callMode==='incoming'&&signal.sender_id!==currentCall.caller_id)||(callMode==='outgoing'&&signal.sender_id!==currentCall.callee_id))return;
  if(signal.id)window.__pvDmSeenSignals.add(signal.id);
  processSignal(signal);
 }
 async function processSignal(signal){
  if(!pc||!signal)return;
  try{
   if(signal.signal_type==='offer'&&callMode==='incoming'){
    await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
    const answer=await pc.createAnswer();await pc.setLocalDescription(answer);await callSignal(currentCall.id,'answer',pc.localDescription.toJSON());
    const queued=window.__pvDmPendingIce||[];window.__pvDmPendingIce=[];for(const candidate of queued)await pc.addIceCandidate(new RTCIceCandidate(candidate));
   }else if(signal.signal_type==='answer'&&callMode==='outgoing'){
    await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
    const queued=window.__pvDmPendingIce||[];window.__pvDmPendingIce=[];for(const candidate of queued)await pc.addIceCandidate(new RTCIceCandidate(candidate));
   }else if(signal.signal_type==='ice'&&signal.payload){
    if(!pc.remoteDescription){window.__pvDmPendingIce=window.__pvDmPendingIce||[];window.__pvDmPendingIce.push(signal.payload);}
    else try{await pc.addIceCandidate(new RTCIceCandidate(signal.payload));}catch(e){console.warn('ICE candidate',window.pvFriendlyError?.(e)||'خطای نامشخص'||e);}
   }
  }catch(e){callStatus('برقراری تماس ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 }
 async function setupPeer(call,mode){
  currentCall=call;callMode=mode;const video=call.call_type==='video';
  localStream=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{facingMode:'user'}:false});
  const local=$('pvDmLocalVideo');if(local){local.srcObject=video?localStream:null;local.hidden=!video;}
  const remoteVideo=$('pvDmRemoteVideo');if(remoteVideo)remoteVideo.hidden=!video;
  remoteStream=new MediaStream();const remoteVideoEl=$('pvDmRemoteVideo'),remoteAudio=$('pvDmRemoteAudio');
  pc=new RTCPeerConnection({iceServers:iceServers()});
  localStream.getTracks().forEach(t=>pc.addTrack(t,localStream));
  pc.onconnectionstatechange=()=>{if(pc?.connectionState==='connected'){clearTimeout(window.__pvDmCallTimeout);callStatus('تماس برقرار است.');}};
  pc.ontrack=e=>{e.streams?.[0]?.getTracks().forEach(t=>{if(!remoteStream.getTracks().some(x=>x.id===t.id))remoteStream.addTrack(t);});if(remoteVideoEl){remoteVideoEl.srcObject=video?remoteStream:null;remoteVideoEl.hidden=!video;}if(remoteAudio)remoteAudio.srcObject=video?null:remoteStream;};
  pc.onicecandidate=e=>{if(e.candidate&&currentCall)callSignal(currentCall.id,'ice',e.candidate.toJSON()).then(r=>{if(r.error)console.warn(r.error.message);});};
  window.__pvDmPendingIce=[];
  window.__pvDmSeenSignals=new Set();
  signalChannel=pvSupabase.channel('pv-dm-call-signal-'+call.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'pv22_dm_call_signals',filter:'call_id=eq.'+call.id},payload=>receiveCallSignal(payload.new));
  let signalReady=false,stateReady=false;
  const syncSignalFallback=()=>setCallSignalPolling(call,!(signalReady&&stateReady));
  const signalInitial=await subscribeRealtime(signalChannel,status=>{signalReady=status==='SUBSCRIBED';syncSignalFallback();});signalReady=signalInitial;
  stateChannel=pvSupabase.channel('pv-dm-call-state-'+call.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'pv22_dm_calls',filter:'id=eq.'+call.id},payload=>{if(['ended','rejected','missed'].includes(payload.new.status)){callStatus('تماس پایان یافت.');setTimeout(cleanupCall,500);}});
  const stateInitial=await subscribeRealtime(stateChannel,status=>{stateReady=status==='SUBSCRIBED';syncSignalFallback();});stateReady=stateInitial;
  syncSignalFallback();
  if(!signalReady||!stateReady)callStatus('اتصال زنده ناپایدار است؛ تلاش پشتیبان فعال شد.');
  $('pvDmIncomingActions').hidden=true;$('pvDmActiveActions').hidden=false;callUi();
  callStatus(video?'در حال برقراری تماس تصویری…':'در حال برقراری تماس صوتی…');
  const history=await pvSupabase.from('pv22_dm_call_signals').select('id,signal_type,payload,sender_id').eq('call_id',call.id).order('id',{ascending:true});
  if(!history.error)for(const signal of history.data||[])receiveCallSignal(signal);
  if(mode==='outgoing'){const offer=await pc.createOffer();await pc.setLocalDescription(offer);const sent=await callSignal(call.id,'offer',pc.localDescription.toJSON());if(sent.error)throw sent.error;}
 }
 window.pvDmInitCalls=async function(userId){
  if(!userId)return;
  if(incomingChannel&&incomingUserId===userId)return;
  if(incomingChannel){await cleanupCall();await incomingChannel.unsubscribe();incomingChannel=null;}if(window.__pvDmIncomingPoll){clearInterval(window.__pvDmIncomingPoll);window.__pvDmIncomingPoll=null;}
  incomingUserId=userId;
  incomingChannel=pvSupabase.channel('pv-dm-incoming-'+userId).on('postgres_changes',{event:'INSERT',schema:'public',table:'pv22_dm_calls',filter:'callee_id=eq.'+userId},payload=>showIncomingCall(payload.new));
  const incomingReady=await subscribeRealtime(incomingChannel,status=>{
   if(status==='SUBSCRIBED')setIncomingPolling(userId,false);
   else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status))setIncomingPolling(userId,true);
  });
  await pollIncomingCall(userId);
  if(!incomingReady)setIncomingPolling(userId,true);
 };
 window.pvDmHideCallHistory=function(){const panel=$('pvDmCallHistory');if(panel)panel.hidden=true;};
 window.pvDmShowCallHistory=async function(){
  const panel=$('pvDmCallHistory'),items=$('pvDmCallHistoryItems'),status=$('pvDmCallHistoryStatus');
  if(!panel||!items||!status)return;panel.hidden=false;items.replaceChildren();status.textContent='در حال بارگذاری…';
  try{
   const u=await pv22Auth();if(!u)throw Error('برای دیدن تاریخچه وارد حساب شو.');
   const {data:calls,error}=await pvSupabase.from('pv22_dm_calls').select('id,caller_id,callee_id,call_type,status,created_at,answered_at,ended_at').or('caller_id.eq.'+u.id+',callee_id.eq.'+u.id).order('created_at',{ascending:false}).limit(50);
   if(error)throw error;
   if(!calls?.length){status.textContent='هنوز تماسی ثبت نشده است.';return;}
   const peerIds=[...new Set(calls.map(c=>c.caller_id===u.id?c.callee_id:c.caller_id))];
   const {data:profiles,error:profileError}=await pvSupabase.from('pv21_profiles').select('user_id,display_name,avatar').in('user_id',peerIds);
   if(profileError)console.warn('Call history profile lookup:',window.pvFriendlyError?.(profileError)||'خطای نامشخص'||profileError);
   const names=new Map((profiles||[]).map(p=>[p.user_id,p.display_name||'بازیکن']));
   const statusText={ringing:'بی‌پاسخ',accepted:'پاسخ داده‌شده',rejected:'ردشده',ended:'پایان‌یافته',missed:'از دست‌رفته'};
   for(const call of calls){
    const peer=call.caller_id===u.id?call.callee_id:call.caller_id;
    const row=document.createElement('div');row.className='panel';row.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px';
    const copy=document.createElement('div');copy.style.cssText='display:grid;gap:4px;min-width:0';
    const title=document.createElement('b');title.textContent=names.get(peer)||'بازیکن';
    const detail=document.createElement('small');detail.textContent=(call.call_type==='video'?'تماس تصویری':'تماس صوتی')+' · '+(statusText[call.status]||'نامشخص');
    const date=document.createElement('small');date.textContent=new Date(call.created_at).toLocaleString();
    copy.append(title,detail,date);const direction=document.createElement('span');direction.textContent=call.caller_id===u.id?'↗ خروجی':'↙ ورودی';row.append(copy,direction);items.appendChild(row);
   }
   status.textContent='آخرین '+calls.length+' تماس';
  }catch(e){status.textContent='بارگذاری تاریخچه ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا');}
 };
 window.pvDmStartCall=async function(type){
  let createdCallId=null;
  try{const u=await pv22Auth(),target=$('pv22DmTarget')?.value;if(!u||!target)throw Error('ابتدا یک گفت‌وگو باز کن.');if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection)throw Error('تماس در این مرورگر پشتیبانی نمی‌شود.');
   const {data:callId,error}=await pvSupabase.rpc('pv2647_create_dm_call',{p_receiver_id:target,p_call_type:type});if(error)throw error;createdCallId=callId;
   const {data:call,error:readError}=await pvSupabase.from('pv22_dm_calls').select('*').eq('id',callId).single();if(readError)throw readError;
   $('pvDmCallTitle').textContent=type==='video'?'تماس تصویری خروجی':'تماس صوتی خروجی';$('pvDmIncomingActions').hidden=true;$('pvDmActiveActions').hidden=false;callUi();
   await setupPeer(call,'outgoing');callStatus('در انتظار پاسخ بازیکن…');
   window.__pvDmCallTimeout=setTimeout(async()=>{if(currentCall?.id===callId){await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:callId,p_status:'ended'});await cleanupCall();}},60000);
  }catch(e){if(createdCallId)await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:createdCallId,p_status:'ended'}).catch(()=>{});await cleanupCall();alert('شروع تماس ممکن نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmAcceptCall=async function(){
  try{if(!currentCall||callMode!=='incoming')return;clearTimeout(window.__pvDmIncomingTimeout);if(incomingStateChannel){await incomingStateChannel.unsubscribe();incomingStateChannel=null;}const {error}=await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:currentCall.id,p_status:'accepted'});if(error)throw error;const {data:call,error:re}=await pvSupabase.from('pv22_dm_calls').select('*').eq('id',currentCall.id).single();if(re)throw re;await setupPeer(call,'incoming');callStatus('در تماس…');}
  catch(e){if(currentCall?.id)await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:currentCall.id,p_status:'ended'}).catch(()=>{});alert('پاسخ به تماس ممکن نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));await cleanupCall();}
 };
 window.pvDmRejectCall=async function(){try{if(currentCall)await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:currentCall.id,p_status:'rejected'});}finally{await cleanupCall();}};
 window.pvDmEndCall=async function(){try{if(currentCall)await pvSupabase.rpc('pv2647_update_dm_call',{p_call_id:currentCall.id,p_status:'ended'});}finally{clearTimeout(window.__pvDmCallTimeout);await cleanupCall();}};
 window.pvDmToggleScreenShare=async function(){
  try{
   if(!currentCall||!pc)throw Error('تماس فعالی وجود ندارد.');
   if(!navigator.mediaDevices?.getDisplayMedia)throw Error('اشتراک صفحه در این مرورگر یا دستگاه پشتیبانی نمی‌شود.');
   const sender=pc.getSenders().find(x=>x.track?.kind==='video');
   if(!sender)throw Error('برای اشتراک صفحه، ابتدا تماس تصویری برقرار کن.');
   if(screenStream){
    const screenTrack=screenStream.getVideoTracks()[0];if(screenTrack)screenTrack.stop();
    await sender.replaceTrack(cameraTrack||null);screenStream.getTracks().forEach(t=>t.stop());screenStream=null;
    callStatus('اشتراک صفحه متوقف شد.');return;
   }
   const display=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:12,max:20}},audio:false});
   const track=display.getVideoTracks()[0];if(!track)throw Error('جریان تصویر صفحه دریافت نشد.');
   cameraTrack=sender.track;await sender.replaceTrack(track);screenStream=display;
   track.onended=async()=>{try{if(pc&&sender)await sender.replaceTrack(cameraTrack||null);}catch(_){}display.getTracks().forEach(t=>t.stop());screenStream=null;callStatus('اشتراک صفحه پایان یافت.');};
   callStatus('اشتراک صفحه فعال است؛ برای توقف دوباره دکمه را بزن.');
  }catch(e){callStatus('اشتراک صفحه انجام نشد: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
 };
 window.pvDmToggleCamera=function(){if(!localStream)return;const track=localStream.getVideoTracks()[0];if(track)track.enabled=!track.enabled;};
 window.pvDmToggleMic=function(){if(!localStream)return;const track=localStream.getAudioTracks()[0];if(track)track.enabled=!track.enabled;};

 window.pvDmRefreshPresencePrivacy=async function(){
  const button=$('pvDmPresencePrivacyButton');if(!button)return;
  try{const u=await pv22Auth();if(!u)return;const {data,error}=await pvSupabase.from('pv22_dm_presence').select('show_presence').eq('user_id',u.id).maybeSingle();if(error)throw error;
   const visible=data?.show_presence!==false;button.textContent=visible?'👁️ وضعیت آنلاین: روشن':'🙈 وضعیت آنلاین: مخفی';button.setAttribute('aria-pressed',String(visible));
  }catch(e){button.textContent='تنظیم حریم خصوصی در دسترس نیست';button.disabled=true;console.warn('Presence privacy read:',window.pvFriendlyError?.(e)||'خطای نامشخص'||e);}
 };
 void window.pvDmRefreshPresencePrivacy();
 window.pvDmTogglePresencePrivacy=async function(){
  const button=$('pvDmPresencePrivacyButton');if(!button)return;
  button.disabled=true;
  try{const u=await pv22Auth();if(!u)throw Error('ابتدا وارد حساب شو.');const {data,error}=await pvSupabase.from('pv22_dm_presence').select('show_presence').eq('user_id',u.id).maybeSingle();if(error)throw error;
   const next=data?.show_presence===false;const {error:save}=await pvSupabase.rpc('pv2647_set_dm_presence_visibility',{p_visible:next});if(save)throw save;
   button.textContent=next?'👁️ وضعیت آنلاین: روشن':'🙈 وضعیت آنلاین: مخفی';button.setAttribute('aria-pressed',String(next));
   alert(next?'نمایش آنلاین بودن و آخرین بازدید برای مخاطبان فعال شد.':'آنلاین بودن و آخرین بازدیدت از مخاطبان مخفی شد.');
  }catch(e){alert('تغییر حریم خصوصی ناموفق بود: '+(window.pvFriendlyError?.(e)||'خطای نامشخص'||'خطا'));}
  finally{button.disabled=false;}
 };
 window.pvDmSetPresence=async function(){try{if(!pvSupabase)return;await pvSupabase.rpc('pv2647_set_dm_presence');}catch(_){}};
 window.pvDmRefreshAutoDelete=async function(peer){
  const el=$('pvDmAutoDeleteStatus');if(!el)return;
  try{
   if(!peer){el.textContent='';const select=$('pvDmAutoDeleteSelect');if(select)select.value='0';return;}
   const {data:conv,error}=await pvSupabase.rpc('pv2647_get_dm_conversation_id',{p_other_user_id:peer});if(error||!conv){el.textContent='';const select=$('pvDmAutoDeleteSelect');if(select)select.value='0';return;}
   const {data,error:readError}=await pvSupabase.from('pv22_dm_auto_delete').select('seconds').eq('conversation_id',conv).maybeSingle();if(readError)throw readError;
   const seconds=data?.seconds||0;const select=$('pvDmAutoDeleteSelect');if(select)select.value=String(seconds);
   el.textContent=seconds===86400?'⏳ حذف خودکار پیام‌های جدید: ۱ روز':seconds===604800?'⏳ حذف خودکار پیام‌های جدید: ۷ روز':seconds===2592000?'⏳ حذف خودکار پیام‌های جدید: ۳۰ روز':'';
  }catch(_){el.textContent='';const select=$('pvDmAutoDeleteSelect');if(select)select.value='0';}
 };
 window.pvDmRefreshPresence=async function(peer){
  const title=$('pv23ChatTitle');if(!title||!peer)return;
  try{
   const {data,error}=await pvSupabase.from('pv22_dm_presence').select('last_seen_at').eq('user_id',peer).maybeSingle();if(error)throw error;
   const name=window.__pvDmOtherName||title.textContent||'بازیکن';
   if(!data?.last_seen_at){title.textContent=name+' · وضعیت نامشخص';return;}
   const seen=new Date(data.last_seen_at),online=Date.now()-seen.getTime()<90000;
   title.textContent=name+(online?' · آنلاین':' · آخرین بازدید '+seen.toLocaleString('fa-IR'));
  }catch(_){}
 };
 const baseBackToInbox=window.pv23BackToInbox;
 window.pv23BackToInbox=async function(){
  window.__pvDmPresencePeer=null;pvDmRefreshAutoDelete(null);
  document.getElementById('dm')?.classList.remove('pv-dm-chat-open');
  return baseBackToInbox.apply(this,arguments);
 };
  function pvDmSetPeerAvatar(profile){
  const head=document.querySelector('#dm .pv23-chat-head');if(!head)return;
  let avatar=document.getElementById('pvDmPeerAvatar');
  if(!avatar){avatar=document.createElement('span');avatar.id='pvDmPeerAvatar';avatar.className='pv-dm-peer-avatar';avatar.setAttribute('aria-hidden','true');head.insertBefore(avatar,head.firstChild);}
  avatar.replaceChildren();
  const raw=String(profile?.avatar||'').trim();
  if(/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/]+=*$/i.test(raw)){
   const img=document.createElement('img');img.src=raw;img.alt='';img.loading='lazy';img.decoding='async';avatar.appendChild(img);
  }else avatar.textContent='🎮';
 }
const baseOpenConversation=window.pv23OpenConversation;
 window.pv23OpenConversation=async function(uid){
  const result=await baseOpenConversation.apply(this,arguments);
  document.getElementById('dm')?.classList.add('pv-dm-chat-open');
  window.__pvDmPresencePeer=uid;await pvDmRefreshPresence(uid);await pvDmRefreshAutoDelete(uid);
  try{
   const {data:profile,error}=await pvSupabase.from('pv21_profiles').select('display_name,avatar').eq('user_id',uid).maybeSingle();
   if(error)throw error;
   if(profile?.display_name)window.__pvDmOtherName=profile.display_name;
   pvDmSetPeerAvatar(profile||{});
  }catch(error){console.warn('DM peer avatar lookup:',window.pvFriendlyError?.(error)||'خطای نامشخص'||error);pvDmSetPeerAvatar({});}

  if(window.__pvDmPresenceTimer)clearInterval(window.__pvDmPresenceTimer);
  window.__pvDmPresenceTimer=setInterval(()=>{if(document.visibilityState==='visible'){pvDmSetPresence();pvDmRefreshPresence(window.__pvDmPresencePeer);}},45000);
  return result;
 };
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pvDmSetPresence();});

 async function bootCalls(){
  try{
   if(!pvSupabase)pvInit();
   if(!authListenerBound&&pvSupabase?.auth?.onAuthStateChange){
    authListenerBound=true;
    pvSupabase.auth.onAuthStateChange(async(_event,session)=>{
     const uid=session?.user?.id;
     if(uid){await pvDmInitCalls(uid);await pvDmSetPresence();if(!window.__pvDmPresenceTimer)window.__pvDmPresenceTimer=setInterval(()=>{if(document.visibilityState==='visible')pvDmSetPresence();},45000);}
     else{if(incomingChannel){await incomingChannel.unsubscribe();incomingChannel=null;incomingUserId=null;}if(window.__pvDmIncomingPoll){clearInterval(window.__pvDmIncomingPoll);window.__pvDmIncomingPoll=null;}if(window.__pvDmPresenceTimer){clearInterval(window.__pvDmPresenceTimer);window.__pvDmPresenceTimer=null;}await cleanupCall();}
    });
   }
   const user=await pv22Auth();if(user){await pvDmInitCalls(user.id);await pvDmSetPresence();if(!window.__pvDmPresenceTimer)window.__pvDmPresenceTimer=setInterval(()=>{if(document.visibilityState==='visible')pvDmSetPresence();},45000);}
  }catch(_){}
 }
 window.addEventListener('pv:supabase-ready',bootCalls);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(bootCalls,500),{once:true});else setTimeout(bootCalls,500);
 window.addEventListener('beforeunload',()=>{try{localStream?.getTracks().forEach(t=>t.stop());pc?.close();}catch(_){}});
  if(!document.getElementById('pv-dm-telegram-ux-v2')){
   const style=document.createElement('style');style.id='pv-dm-telegram-ux-v2';style.textContent=`
    .pv-dm-action-wrap{position:relative;display:flex;justify-content:flex-end;margin-top:6px}
    .pv-dm-more{width:34px;height:34px;border:1px solid #444;border-radius:50%;background:#151515;color:#fff;font-size:23px;line-height:1;cursor:pointer}
    .pv-dm-actions{position:absolute;z-index:30;inset-inline-end:0;bottom:40px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;min-width:min(300px,85vw);padding:10px;border:1px solid #4a4a4a;border-radius:18px;background:#171717;box-shadow:0 12px 34px #000b}
    .pv-dm-actions[hidden]{display:none!important}.pv-dm-actions .mini{min-height:38px;white-space:normal}
    .pv-dm-forward-overlay{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:18px;background:#000b}
    .pv-dm-forward-overlay[hidden]{display:none!important}
    .pv-dm-forward-dialog{width:min(100%,440px);max-height:min(78vh,680px);display:flex;flex-direction:column;gap:12px;padding:18px;border:1px solid #555;border-radius:22px;background:#111;color:#fff;box-shadow:0 20px 60px #000c}
    .pv-dm-forward-dialog header{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .pv-dm-forward-dialog input{width:100%;min-height:44px;padding:10px 12px;border:1px solid #444;border-radius:12px;background:#080808;color:#fff}
    .pv-dm-forward-targets{overflow:auto;display:grid;gap:7px;min-height:70px}
    .pv-dm-forward-target{display:flex;flex-direction:column;gap:4px;padding:12px;text-align:right;border:1px solid #383838;border-radius:13px;background:#1a1a1a;color:#fff}
    .pv-dm-forward-target small{color:#aaa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .pv-dm-reaction-overlay{position:fixed;inset:0;z-index:100001;display:grid;place-items:center;padding:18px;background:#000b}
    .pv-dm-reaction-overlay[hidden]{display:none!important}
    .pv-dm-reaction-panel{width:min(100%,420px);max-height:min(76vh,620px);display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid #505050;border-radius:22px;background:#101010;color:#fff;box-shadow:0 20px 60px #000d}
    .pv-dm-reaction-panel header{display:flex;align-items:center;justify-content:space-between}
    .pv-dm-reaction-panel input{width:100%;min-height:42px;padding:10px 12px;border:1px solid #444;border-radius:12px;background:#080808;color:#fff}
    .pv-dm-reaction-tabs{display:flex;gap:6px;overflow:auto;padding-bottom:3px}
    .pv-dm-reaction-tabs .active{border-color:#fff;background:#303030}
    .pv-dm-reaction-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;overflow:auto;min-height:180px}
    .pv-dm-reaction-grid button{min-height:42px;border:1px solid #282828;border-radius:11px;background:#191919;color:#fff;font-size:23px}
    .pv-dm-reactions button{min-height:30px;font-size:14px}
    .pv23-message{position:relative;box-shadow:0 5px 18px #0003}
    .pv23-message.mine{border-radius:18px 18px 5px 18px}
    .pv23-message.theirs{border-radius:18px 18px 18px 5px}
    .pv23-chat-head{position:sticky;top:0;z-index:8;padding:10px 12px;border:1px solid #333;border-radius:16px;background:#080808ed;backdrop-filter:blur(16px)}
    .pv-dm-top-tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:7px;padding:10px;border:1px solid #292929;border-radius:16px;background:#080808}
    .pv-dm-top-tools .mini{min-height:40px;border-radius:12px}
    .pv-dm-format-tools{position:sticky;bottom:calc(68px + env(safe-area-inset-bottom));z-index:7;display:flex;flex-wrap:wrap;gap:6px;padding:8px;border:1px solid #303030;border-radius:16px;background:#080808ed;backdrop-filter:blur(14px)}
    .pv-dm-format-tools .mini{min-height:38px;border-radius:12px}
    #pv22DmText{min-height:52px;max-height:150px;resize:vertical}
    #pv22DmSendButton{min-height:44px;min-width:110px;border-radius:14px}
    .pv23-inbox{max-height:min(68vh,680px);overscroll-behavior:contain}
    .pv23-inbox button{display:flex;align-items:center;gap:10px;min-height:66px;padding:12px 14px;border-radius:16px;text-align:right;transition:background .15s ease,border-color .15s ease}
    .pv23-inbox button.active{background:#242424;border-color:#777}
    .pv-dm-gallery-grid{grid-template-columns:repeat(auto-fill,minmax(125px,1fr))}
    /* Accessible, fixed composer: keep message history independently scrollable. */
    #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child:has(#pvDmComposer){display:flex;flex-direction:column;min-height:0;max-height:calc(100dvh - 86px);overflow:hidden}
    #dm.pv-dm-chat-open .pv23-chat-messages{flex:1 1 auto;min-height:120px;max-height:none!important;overflow-y:auto;overscroll-behavior:contain}
    #dm.pv-dm-chat-open #pvDmComposer{position:sticky;bottom:0;z-index:4;flex:0 0 auto;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;padding:10px;margin:8px -10px -10px;background:rgba(8,8,8,.97);border-top:1px solid #383838;box-shadow:0 -8px 24px rgba(0,0,0,.35);padding-bottom:max(10px,env(safe-area-inset-bottom))}
    #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools,#dm.pv-dm-chat-open #pvDmComposer #pvDmEmojiPicker,#dm.pv-dm-chat-open #pvDmComposer #pvDmRecordingPreview,#dm.pv-dm-chat-open #pvDmComposer #pvDmMediaPreview,#dm.pv-dm-chat-open #pvDmComposer #pv22DmReplyPreview,#dm.pv-dm-chat-open #pvDmComposer #pv22DmText,#dm.pv-dm-chat-open #pvDmComposer #pv22DmFileInfo,#dm.pv-dm-chat-open #pvDmComposer #pv22DmMsg{grid-column:1/-1;min-width:0}
    #dm.pv-dm-chat-open #pvDmComposer #pv22DmText{min-height:46px;max-height:24dvh;resize:vertical}
    #dm.pv-dm-chat-open #pvDmComposer #pv22DmFiles{max-width:100%}
    #dm.pv-dm-chat-open #pvDmComposer #pv22DmSendButton{grid-column:2;grid-row:auto;min-width:104px}
    #dm.pv-dm-chat-open #pvDmComposer label[for="pv22DmFiles"]{grid-column:1}
    @media(max-width:760px){#dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child:has(#pvDmComposer){height:calc(100dvh - 86px);min-height:calc(100dvh - 86px)}#dm.pv-dm-chat-open #pvDmComposer{margin-inline:-10px;border-radius:14px 14px 0 0}}
    @media(max-width:760px){
     #dm .section-head{padding-inline:12px}
     #dm .pv23-dm-layout{gap:0}
     #dm .pv23-dm-layout>aside{padding:14px;border-radius:0;min-height:calc(100dvh - 180px)}
     #dm:not(.pv-dm-chat-open) .pv23-dm-layout> .panel:last-child{display:none}
     #dm.pv-dm-chat-open .pv23-dm-layout>aside{display:none}
     #dm.pv-dm-chat-open .pv23-dm-layout> .panel:last-child{height:calc(100dvh - 165px);min-height:calc(100dvh - 165px);overflow:hidden}
     #dm.pv-dm-chat-open .pv23-chat-messages{min-height:120px;max-height:none!important;flex:1}
     #dm .pv-dm-top-tools{grid-template-columns:repeat(2,minmax(0,1fr));max-height:34vh;overflow:auto}
     #dm .pv-dm-top-tools .mini{font-size:11px}
     #dm .pv-dm-format-tools{bottom:calc(70px + env(safe-area-inset-bottom))}
    }
    @media(max-width:760px){
     #dm .pv23-dm-layout{display:block;min-height:calc(100dvh - 170px)}
     #dm.pv-dm-chat-open .pv23-dm-layout>aside{display:none}
     #dm.pv-dm-chat-open .pv23-dm-layout> .panel:last-child{display:flex;flex-direction:column;min-height:calc(100dvh - 170px);height:calc(100dvh - 170px);padding:12px;border-radius:0}
     #dm.pv-dm-chat-open .pv23-chat-messages{flex:1;min-height:180px;max-height:none!important;overflow:auto;overscroll-behavior:contain}
     #dm .pv-dm-top-tools{grid-template-columns:repeat(2,minmax(0,1fr))}
     #dm .pv-dm-top-tools button{min-width:0}
    }`;document.head.appendChild(style);
  }
  window.pvDmShowChatPage=function(open){
    const root=document.getElementById('dm');if(!root)return;
    root.classList.toggle('pv-dm-chat-open',!!open);
    const messages=root.querySelector('.pv23-chat-messages');
    if(open&&messages){messages.style.setProperty('min-height','120px','important');messages.style.setProperty('flex','1 1 0%','important');}
    else if(messages){messages.style.removeProperty('min-height');messages.style.removeProperty('flex');}
    if(open){
      root.style.setProperty('position','fixed','important');
      root.style.setProperty('inset','0','important');
      root.style.setProperty('top','0','important');
      root.style.setProperty('right','0','important');
      root.style.setProperty('bottom','0','important');
      root.style.setProperty('left','0','important');
      root.style.setProperty('width','100vw','important');
      root.style.setProperty('height','100dvh','important');
      root.style.setProperty('max-height','100dvh','important');
      root.style.setProperty('margin','0','important');
      root.style.setProperty('z-index','10020','important');
    }else{
      ['position','inset','top','right','bottom','left','width','height','max-height','margin','z-index'].forEach(k=>root.style.removeProperty(k));
    }
  };
  const openOriginal=window.pv23OpenConversation;
  if(typeof openOriginal==='function'&&!openOriginal.__pvDmPageWrapped){const wrapped=async function(){window.pvDmShowChatPage(true);return openOriginal.apply(this,arguments);};wrapped.__pvDmPageWrapped=true;window.pv23OpenConversation=wrapped;}
  const backOriginal=window.pv23BackToInbox;
  if(typeof backOriginal==='function'&&!backOriginal.__pvDmPageWrapped){const wrapped=async function(){window.pvDmShowChatPage(false);return backOriginal.apply(this,arguments);};wrapped.__pvDmPageWrapped=true;window.pv23BackToInbox=wrapped;}
  const pvDmRawInboxLoader=window.pv23LoadInbox;
  let pvDmInboxPromise=null,pvDmInboxPending=false;
  window.pv23LoadInbox=async function(){
   if(pvDmInboxPromise){pvDmInboxPending=true;return pvDmInboxPromise;}
   const context=this,args=arguments;
   pvDmInboxPromise=(async()=>{let result;do{pvDmInboxPending=false;result=await pvDmRawInboxLoader.apply(context,args);}while(pvDmInboxPending);return result;})();
   try{return await pvDmInboxPromise;}finally{pvDmInboxPromise=null;}
  };
  const pvDmRawMessageLoader=window.pv22LoadDm;
  let pvDmMessagePromise=null,pvDmMessagePending=false;
  window.pv22LoadDm=async function(older){
   if(older)return pvDmRawMessageLoader.apply(this,arguments);
   if(pvDmMessagePromise){pvDmMessagePending=true;return pvDmMessagePromise;}
   const context=this;
   pvDmMessagePromise=(async()=>{let result;do{pvDmMessagePending=false;result=await pvDmRawMessageLoader.call(context,false);}while(pvDmMessagePending);return result;})();
   try{return await pvDmMessagePromise;}finally{pvDmMessagePromise=null;}
  };
  if(!document.getElementById('pv-dm-fullscreen-and-avatar-v1')){
   const style=document.createElement('style');style.id='pv-dm-fullscreen-and-avatar-v1';style.textContent=`
    #dm .pv23-dm-layout{display:block!important;min-height:0}
    #dm .pv23-dm-layout>aside{display:block;width:100%;max-width:none;min-height:calc(100dvh - 190px);height:auto;max-height:none;overflow:auto}
    #dm:not(.pv-dm-chat-open) .pv23-dm-layout>.panel:last-child{display:none!important}
    #dm.pv-dm-chat-open .pv23-dm-layout>aside{display:none!important}
    #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{display:flex!important;flex-direction:column;width:100%;max-width:none;min-width:0;height:calc(100dvh - 110px);min-height:calc(100dvh - 110px);max-height:none;overflow:hidden;border-radius:18px}
    #dm.pv-dm-chat-open .pv23-chat-head{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:12px;flex-wrap:wrap;min-height:64px}
    #dm .pv-dm-peer-avatar{width:46px;height:46px;flex:0 0 46px;display:grid;place-items:center;overflow:hidden;border:1px solid #555;border-radius:50%;background:#242424;color:#fff;font-size:23px}
    #dm .pv-dm-peer-avatar img,#dm .pv-dm-chat-avatar img{width:100%;height:100%;display:block;object-fit:cover;border-radius:inherit}
    #dm .pv23-chat-head #pv23ChatTitle{min-width:0;flex:1}
    #dm.pv-dm-chat-open .pv23-chat-messages{display:flex;flex:1 1 auto;min-height:160px;max-height:none!important;overflow:auto;overscroll-behavior:contain}
    #dm.pv-dm-chat-open .pv-dm-top-tools{flex:0 0 auto;max-height:24vh;overflow:auto}
    #dm.pv-dm-chat-open .pv-dm-format-tools{flex:0 0 auto}
    #dm .pv23-inbox button{display:flex;align-items:center;gap:11px;min-height:72px;text-align:start}
    #dm .pv23-inbox button .pv-dm-chat-avatar{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;overflow:hidden;border-radius:50%;background:#252525;border:1px solid #444;font-size:22px}
    #dm .pv23-inbox button b{min-width:0;overflow-wrap:anywhere}#dm .pv23-inbox button .pv-dm-chat-copy{display:flex;flex:1;min-width:0;flex-direction:column;align-items:flex-start;gap:3px}#dm .pv23-inbox button .pv-dm-chat-copy small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    @media(max-width:760px){
     #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{height:calc(100dvh - 86px);min-height:calc(100dvh - 86px);padding:10px;border-radius:0}
     #dm.pv-dm-chat-open .pv-dm-top-tools{grid-template-columns:repeat(2,minmax(0,1fr));max-height:22vh}
     #dm.pv-dm-chat-open .pv23-chat-head{border-radius:0}
    }
    @media(prefers-reduced-motion:reduce){#dm .pv23-inbox button{transition:none!important}}
   `;document.head.appendChild(style);
  }



 window.pvDmToggleAttachmentAccess=async function(messageId){
  const status=document.getElementById('pv22DmMsg');
  try{
   const user=await pv22Auth();
   if(!user)throw Error('ابتدا وارد حساب شو.');
   const {data:message,error:readError}=await pvSupabase.from('pv22_dm_messages')
    .select('sender_id,attachments_accessible').eq('id',messageId).maybeSingle();
   if(readError)throw readError;
   if(!message||message.sender_id!==user.id)throw Error('فقط فرستنده می‌تواند دسترسی پیوست را تغییر دهد.');
   const next=message.attachments_accessible===false;
   if(!next&&!confirm('دسترسی همه گیرندگان به فایل‌های این پیام لغو شود؟ لینک‌های قبلی حداکثر تا ۶۰ ثانیه دیگر منقضی می‌شوند.'))return;
   const {data,error}=await pvSupabase.rpc('pv2647_set_dm_attachment_access',{
    p_message_id:messageId,p_accessible:next
   });
   if(error)throw error;
   if(data!==true)throw Error('سرور تغییر دسترسی را تأیید نکرد.');
   if(status)status.textContent=next?'دسترسی پیوست دوباره فعال شد.':'دسترسی پیوست برای همه لغو شد.';
   await pv22LoadDm();
  }catch(error){if(status)status.textContent='تغییر دسترسی ناموفق بود: '+(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطا');}
 };

 window.pvDmOpenSharedProfile=function(userId){
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(userId||'')))return;
  if(typeof window.pv23OpenConversation==='function')window.pv23OpenConversation(userId);
  else if(typeof window.pv23SetDmTarget==='function')window.pv23SetDmTarget(userId);
  else{const status=document.getElementById('pv22DmMsg');if(status)status.textContent='بازکردن گفتگو در این نسخه در دسترس نیست.';}
 };
 window.pvDmShareOwnContact=async function(){
  const status=document.getElementById('pv22DmMsg');
  try{
   const user=await pv22Auth();
   if(!user)throw Error('ابتدا وارد حساب شو.');
   const receiver=document.getElementById('pv22DmTarget')?.value.trim();
   if(!receiver||receiver===user.id)throw Error('ابتدا گفتگوی یک مخاطب دیگر را باز کن.');
   const {data:profile,error}=await pvSupabase.from('pv21_profiles').select('display_name').eq('user_id',user.id).maybeSingle();
   if(error)throw error;
   const name=String(profile?.display_name||user.user_metadata?.display_name||'بازیکن').replace(/[\r\n\u0000-\u001f\u007f]/g,' ').trim().slice(0,80)||'بازیکن';
   if(!confirm('فقط نام نمایشی و شناسهٔ داخلی پروفایل PlayVault شما برای این مخاطب ارسال می‌شود؛ ایمیل و شماره تلفن ارسال نمی‌شود. ادامه می‌دهی؟'))return;
   const input=document.getElementById('pv22DmText');
   if(!input)throw Error('کادر پیام در دسترس نیست.');
   const safeName=encodeURIComponent(name).replace(/[!'()*]/g,char=>'%'+char.charCodeAt(0).toString(16).toUpperCase());
   const marker='[[PV_PROFILE:v1:'+user.id+':'+safeName+']]';
   input.value=(input.value.trim()?input.value.trim()+'\n':'')+marker;
   input.dispatchEvent(new Event('input',{bubbles:true}));
   if(typeof window.pv22SendDm!=='function')throw Error('ارسال پیام در دسترس نیست.');
   window.pv22SendDm();
   if(status)status.textContent='کارت پروفایل با اجازهٔ شما برای ارسال آماده شد.';
  }catch(error){if(status)status.textContent='اشتراک پروفایل انجام نشد: '+(window.pvFriendlyError?.(error)||'خطای نامشخص'||'خطا');}
 };
 (function installProfileCardUi(){
  const toolbar=document.querySelector('#dm .pv-dm-format-tools');
  if(toolbar&&!document.getElementById('pvDmShareContactButton')){
   const button=document.createElement('button');
   button.id='pvDmShareContactButton';button.type='button';button.className='mini';
   button.textContent='👤 اشتراک پروفایل من';
   button.addEventListener('click',()=>window.pvDmShareOwnContact());
   toolbar.appendChild(button);
  }
  if(!document.getElementById('pvDmProfileCardStyles')){
   const style=document.createElement('style');style.id='pvDmProfileCardStyles';
   style.textContent='.pv-dm-profile-card{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:360px;padding:12px;margin:8px 0;border:1px solid var(--line);border-radius:14px;background:var(--panel2)}.pv-dm-profile-card>div{display:grid;gap:4px;min-width:0}.pv-dm-profile-card small{font-size:11px;color:var(--muted)}.pv-dm-profile-card button{white-space:nowrap}';
   document.head.appendChild(style);
  }
 })();
 // Replace the one-shot Storage upload with resumable TUS chunks. The upload
 // session URL stays in memory and is always constrained to this Supabase origin.
 window.pv22UploadWithRetry=async function(path,file,onStatus){
  const client=window.pvSupabase||pvSupabase;
  if(!client?.supabaseUrl||!client?.supabaseKey)throw Error('پیکربندی امن بارگذاری در دسترس نیست.');
  const sessionResult=await client.auth.getSession();
  const accessToken=sessionResult?.data?.session?.access_token;
  if(sessionResult?.error||!accessToken)throw Error('نشست ورود منقضی شده است؛ دوباره وارد شو.');
  const baseUrl=new URL('/storage/v1/upload/resumable',client.supabaseUrl);
  if(baseUrl.protocol!=='https:')throw Error('اتصال امن بارگذاری الزامی است.');
  const headers={
   'Authorization':'Bearer '+accessToken,
   'apikey':client.supabaseKey,
   'Tus-Resumable':'1.0.0'
  };
  const b64=value=>btoa(Array.from(new TextEncoder().encode(String(value)),byte=>String.fromCharCode(byte)).join(''));
  const metadata=[
   'bucketName '+b64('pv-dm-attachments'),
   'objectName '+b64(path),
   'contentType '+b64(file.type||'application/octet-stream'),
   'cacheControl '+b64('3600')
  ].join(',');
  const created=await fetch(baseUrl.href,{
   method:'POST',
   headers:{...headers,'Upload-Length':String(file.size),'Upload-Metadata':metadata,'x-upsert':'false'}
  });
  if(!created.ok)throw Error('شروع آپلود تکه‌ای ناموفق بود ('+created.status+').');
  const location=created.headers.get('Location');
  if(!location)throw Error('سرور نشانی ادامه آپلود را برنگرداند.');
  const uploadUrl=new URL(location,baseUrl);
  if(uploadUrl.origin!==baseUrl.origin||!uploadUrl.pathname.startsWith('/storage/v1/upload/resumable/')){
   throw Error('نشانی نشست آپلود معتبر نیست.');
  }
  const chunkSize=5*1024*1024;
  let offset=0;
  const waitOnline=()=>new Promise((resolve,reject)=>{
   if(navigator.onLine)return resolve();
   const timer=setTimeout(()=>{window.removeEventListener('online',online);reject(Error('اتصال اینترنت برنگشت.'));},60000);
   function online(){clearTimeout(timer);window.removeEventListener('online',online);resolve();}
   window.addEventListener('online',online,{once:true});
  });
  const recoverOffset=async()=>{
   const head=await fetch(uploadUrl.href,{method:'HEAD',headers});
   if(!head.ok)throw Error('بازیابی وضعیت آپلود ممکن نشد ('+head.status+').');
   const value=Number(head.headers.get('Upload-Offset'));
   if(!Number.isInteger(value)||value<0||value>file.size)throw Error('موقعیت آپلود از سرور معتبر نیست.');
   return value;
  };
  while(offset<file.size){
   if(!navigator.onLine){onStatus('اتصال قطع است؛ انتظار برای ادامه آپلود…');await waitOnline();}
   const end=Math.min(offset+chunkSize,file.size);
   let completed=false,lastError;
   for(let attempt=1;attempt<=3&&!completed;attempt++){
    try{
     onStatus('آپلود تکه '+(Math.floor(offset/chunkSize)+1)+' از '+Math.ceil(file.size/chunkSize)+' · '+Math.floor(offset/file.size*100)+'٪');
     const response=await fetch(uploadUrl.href,{
      method:'PATCH',
      headers:{...headers,'Upload-Offset':String(offset),'Content-Type':'application/offset+octet-stream'},
      body:file.slice(offset,end)
     });
     if(response.status===204){
      const next=Number(response.headers.get('Upload-Offset'));
      offset=Number.isInteger(next)&&next>offset?next:await recoverOffset();
      if(offset>end)throw Error('سرور بیش از اندازه داده دریافت کرده است.');
      completed=true;
     }else if(response.status===409){
      offset=await recoverOffset();
      completed=offset>=end;
     }else{
      throw Error('آپلود تکه ناموفق بود ('+response.status+').');
     }
    }catch(error){
     lastError=error;
     if(attempt<3){
      try{offset=await recoverOffset();if(offset>=end){completed=true;break;}}catch(recoveryError){lastError=recoveryError;}
      if(!navigator.onLine){onStatus('اتصال قطع است؛ انتظار برای ادامه آپلود…');await waitOnline();}
      await new Promise(resolve=>setTimeout(resolve,500*attempt));
     }
    }
   }
   if(!completed)throw lastError||Error('ادامه آپلود ناموفق بود.');
  }
  onStatus('آپلود کامل شد · در انتظار اسکن امنیتی');
  return {data:{path},error:null};
 };
})();


/* V30.9.2.012: compact, full-height private conversation layout on small screens. */
(function(){
 if(document.getElementById('pv-dm-fullpage-layout-v3012'))return;
 const style=document.createElement('style');style.id='pv-dm-fullpage-layout-v3012';
 style.textContent=`
 #dm.pv-dm-chat-open{box-sizing:border-box;min-width:0;max-width:100%;height:calc(100dvh - 8px);max-height:calc(100dvh - 8px);overflow:hidden;overscroll-behavior:contain}
 #dm.pv-dm-chat-open .pv23-dm-layout{display:flex!important;min-width:0;min-height:0;height:100%;max-height:100%;gap:10px}
 #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child:has(#pvDmComposer){box-sizing:border-box;flex:1 1 auto;min-width:0;width:100%;max-width:100%;min-height:0;height:100%;max-height:100%;display:flex;flex-direction:column;overflow:hidden}
 #dm.pv-dm-chat-open .pv23-chat-head{box-sizing:border-box;display:flex;align-items:center;gap:9px;flex:0 0 auto;min-width:0;max-width:100%;padding:10px 12px}
 #dm.pv-dm-chat-open .pv23-chat-head>*{min-width:0}
 #dm.pv-dm-chat-open .pv23-chat-messages{box-sizing:border-box;flex:1 1 auto;min-height:0;max-height:none!important;min-width:0;overflow-y:auto;overflow-x:hidden;padding:10px;overscroll-behavior:contain}
 #dm.pv-dm-chat-open #pvDmComposer{box-sizing:border-box;position:relative;bottom:auto;z-index:5;flex:0 0 auto;min-width:0;width:100%;max-width:100%;margin:0;padding:9px 8px max(9px,env(safe-area-inset-bottom));grid-template-columns:minmax(0,1fr) auto;gap:7px;background:#090909;border-top:1px solid #333;box-shadow:0 -5px 18px #0008}
 #dm.pv-dm-chat-open #pvDmComposer textarea,#dm.pv-dm-chat-open #pvDmComposer input{box-sizing:border-box;min-width:0;width:100%;max-width:100%;max-height:120px;overflow-wrap:anywhere}
 #dm.pv-dm-chat-open .pv-dm-peer-avatar{flex:0 0 38px;width:38px;height:38px;overflow:hidden;border-radius:50%}
 #dm.pv-dm-chat-open .pv-dm-peer-avatar img{width:100%;height:100%;object-fit:cover}
 @media(max-width:850px){
  #dm.pv-dm-chat-open{position:fixed!important;inset:0!important;z-index:10020!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:8px!important;border-radius:0!important;background:#050505!important}
  #dm.pv-dm-chat-open .pv23-dm-layout{display:flex!important;flex-direction:column!important;gap:0!important}
  #dm.pv-dm-chat-open .pv23-dm-layout>.panel:first-child{display:none!important}
  #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child:has(#pvDmComposer){height:100%;max-height:100%;padding:8px!important;border:0;border-radius:0;background:#080808}
  #dm.pv-dm-chat-open .pv23-chat-head{min-height:54px;padding:8px 5px}
  #dm.pv-dm-chat-open .pv23-chat-messages{padding:8px 4px}
  #dm.pv-dm-chat-open #pvDmComposer{padding:8px 4px max(8px,env(safe-area-inset-bottom))}
 }
 @media(max-width:380px){
  #dm.pv-dm-chat-open{padding:5px!important}
  #dm.pv-dm-chat-open .pv23-chat-head{gap:6px}
  #dm.pv-dm-chat-open #pvDmComposer{grid-template-columns:minmax(0,1fr) 42px;gap:5px}
 }

 #dm.pv-dm-chat-open #pvDmComposer [hidden]{display:none!important}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools-wrap{grid-column:1/-1;min-width:0;margin:0}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools-wrap>summary{display:flex;align-items:center;justify-content:center;min-height:38px;padding:7px 12px;cursor:pointer;list-style:none}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools-wrap>summary::-webkit-details-marker{display:none}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools{position:static!important;bottom:auto!important;max-height:24dvh;overflow:auto;flex:0 0 auto}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools-wrap[open] .pv-dm-format-tools{position:static!important;bottom:auto!important}
 #dm.pv-dm-chat-open #pvDmComposer label:has(#pv22DmSilent){grid-column:1/-1!important;width:100%!important;min-height:44px!important;display:flex!important;align-items:center!important;flex-wrap:wrap!important}
 #dm.pv-dm-chat-open #pvDmComposer #pv22DmSilent{width:auto!important;min-height:0!important}
 #dm.pv-dm-chat-open #pvDmComposer{max-height:44dvh;overflow-y:auto;overscroll-behavior:contain}
 @media(prefers-reduced-motion:reduce){#dm.pv-dm-chat-open *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}

 /* V30.9.2.014: keep composer compact; toolbar scrolls horizontally rather than stacking. */
 #dm.pv-dm-chat-open #pvDmComposer{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:end!important;max-height:42dvh!important;overflow-y:auto!important;min-height:0!important}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;width:100%!important;height:42px!important;max-height:42px!important;min-height:42px!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;margin:0!important;padding:2px 0!important;scrollbar-width:none!important;overscroll-behavior-x:contain}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools::-webkit-scrollbar{display:none!important}
 #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools>.mini{flex:0 0 auto!important;white-space:nowrap!important;min-height:34px!important;padding:6px 9px!important}
 #dm.pv-dm-chat-open #pvDmComposer #pv22DmText{min-height:48px!important;height:72px!important;max-height:96px!important;resize:vertical!important}
 #dm.pv-dm-chat-open #pvDmComposer #pv22DmFileInfo{font-size:11px!important;line-height:1.35!important}
 #dm.pv-dm-chat-open #pvDmComposer label:has(#pv22DmFiles){min-height:36px!important;padding:6px 9px!important;margin:0!important}
 #dm.pv-dm-chat-open #pvDmComposer label:has(#pv22DmSilent){min-height:36px!important;margin:0!important}
 #dm.pv-dm-chat-open #pvDmComposer #pv22DmSendButton{min-height:40px!important}
 #dm.pv-dm-chat-open #pvDmComposer [hidden]{display:none!important}
 @media(max-width:850px){
  #dm.pv-dm-chat-open{inset:0!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;padding:0!important;box-sizing:border-box!important}
  #dm.pv-dm-chat-open .pv23-dm-layout{height:100%!important;max-height:100%!important;min-height:0!important}
  #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child:has(#pvDmComposer){height:100%!important;max-height:100%!important;min-height:0!important;padding:8px!important}
  #dm.pv-dm-chat-open .pv23-chat-messages{flex:1 1 0!important;min-height:80px!important;max-height:none!important}
  #dm.pv-dm-chat-open #pvDmComposer{max-height:42dvh!important}
 }

 `;
 document.head.appendChild(style);
})();
