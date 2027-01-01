/* PlayVault Messenger navigation shell.
 * Keeps the proven DM, group and channel engines intact while presenting one
 * consistent entry point. Data and permissions remain server-authoritative.
 */
(()=>{'use strict';
if(window.__pvMessengerShellV2)return;
window.__pvMessengerShellV2=true;
const $=id=>document.getElementById(id);
const labels={dm:'پیام خصوصی',groups:'گروه‌ها',channels:'کانال‌ها'};
let current='groups';
function addStyles(){
 if($('pvMessengerShellStyle'))return;
 const s=document.createElement('style');s.id='pvMessengerShellStyle';
 s.textContent=`
 .pv-messenger-switcher{display:flex;align-items:center;gap:7px;flex-wrap:nowrap;overflow-x:auto;padding:9px;margin:0 0 14px;border:1px solid #292929;border-radius:16px;background:#0b0b0b;scrollbar-width:thin}
 .pv-messenger-switcher__title{flex:0 0 auto;padding:0 8px;color:#aaa;font-size:11px;font-weight:800;letter-spacing:.3px}
 .pv-messenger-switcher button{flex:1 0 auto;min-height:42px;padding:9px 14px;border:1px solid #333;border-radius:11px;background:#151515;color:#ddd;font-weight:700;cursor:pointer;transition:background .16s,border-color .16s}
 .pv-messenger-switcher button[aria-pressed=true]{background:#eee;color:#080808;border-color:#eee}
 .pv-messenger-switcher button:focus-visible{outline:2px solid #fff;outline-offset:2px}
 #community[data-pvm-tab=groups] #pvBroadcastChannels{display:none!important}
 #community[data-pvm-tab=channels] #pvGroupCommunity{display:none!important}
 #community[data-pvm-tab=groups] #pvGroupCommunity,#community[data-pvm-tab=channels] #pvBroadcastChannels{width:100%;max-width:none}
 @media(max-width:600px){.pv-messenger-switcher{position:sticky;top:65px;z-index:4;border-radius:12px;padding:6px;background:#090909f2;backdrop-filter:blur(12px)}.pv-messenger-switcher__title{display:none}.pv-messenger-switcher button{min-height:40px;padding:8px 12px;font-size:13px}}
 @media(prefers-reduced-motion:reduce){.pv-messenger-switcher button{transition:none}}
 `;
 document.head.appendChild(s);
}
function markup(scope){
 const nav=document.createElement('nav');nav.className='pv-messenger-switcher';nav.id='pvMessengerSwitcher-'+scope;
 nav.setAttribute('aria-label','بخش‌های پیام‌رسان PlayVault');
 const title=document.createElement('span');title.className='pv-messenger-switcher__title';title.textContent='PLAYVAULT MESSENGER';nav.appendChild(title);
 for(const [key,label] of Object.entries(labels)){
  const b=document.createElement('button');b.type='button';b.dataset.pvMessengerTab=key;b.textContent=label;b.setAttribute('aria-pressed','false');nav.appendChild(b);
 }
 return nav;
}
function sync(){
 document.querySelectorAll('[data-pv-messenger-tab]').forEach(b=>{
  const active=b.dataset.pvMessengerTab===current;
  b.setAttribute('aria-pressed',String(active));
  b.classList.toggle('active',active);
 });
 const community=$('community');
 if(community)community.dataset.pvmTab=current==='channels'?'channels':'groups';
}
function navigate(tab){
 if(!labels[tab])return;
 current=tab;sync();
 if(tab==='dm')window.showView?.('dm');
 else window.showView?.('community');
}
function mount(){
 const dm=$('dm'),community=$('community');
 if(!dm||!community)return;
 addStyles();
 if(!$('pvMessengerSwitcher-dm'))dm.insertBefore(markup('dm'),dm.querySelector('.section-head')||dm.firstChild);
 if(!$('pvMessengerSwitcher-community'))community.insertBefore(markup('community'),community.querySelector('.section-head')||community.firstChild);
 if(!community.dataset.pvmTab)community.dataset.pvmTab='groups';
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pv-messenger-tab]');
  if(b)navigate(b.dataset.pvMessengerTab);
 });
 const dock=document.querySelector('.pv30-bottom-nav');
 if(dock&&!dock.querySelector('[data-pv-messenger-dock]')){
  const b=document.createElement('button');b.type='button';b.className='pv61-dock-item';b.dataset.pvMessengerDock='1';b.dataset.target='dm';
  b.innerHTML='<span aria-hidden="true">💬</span>پیام‌رسان';
  b.addEventListener('click',()=>navigate('dm'));
  const communityButton=dock.querySelector('[data-target="community"]');
  if(communityButton)communityButton.insertAdjacentElement('afterend',b);else dock.appendChild(b);
 }
 if(typeof window.showView==='function'&&!window.__pvMessengerShowViewWrapped){
  const original=window.showView;
  window.showView=function(name,...args){
   if(name==='messenger')name='dm';
   const result=original.call(this,name,...args);
   if(name==='dm'){current='dm';sync();}
   else if(name==='community'){if(current==='dm')current='groups';sync();}
   return result;
  };
  window.__pvMessengerShowViewWrapped=true;
 }
 sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();