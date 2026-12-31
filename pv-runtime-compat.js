/* PlayVault responsive device bridge and home distribution guard. */
(function(){
 'use strict';
 const root=document.documentElement;
 const style=document.createElement('style');
 style.id='pv-runtime-compat-styles';
 style.textContent=`
 #pvGroupCommunity.pv-group-chat-open{position:fixed!important;inset:54px 0 calc(78px + env(safe-area-inset-bottom))!important;z-index:80!important;margin:0!important;padding:10px!important;border-radius:0!important;overflow:hidden!important;background:#050505!important}
 /* Private conversations use the full viewport on desktop and mobile, not a narrow card. */
 #dm.pv-dm-chat-open{position:fixed!important;inset:54px 0 calc(78px + env(safe-area-inset-bottom))!important;z-index:80!important;margin:0!important;padding:10px!important;overflow:hidden!important;background:#050505!important;display:flex!important;flex-direction:column!important}
 #dm.pv-dm-chat-open .pv23-dm-layout{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;width:100%!important;height:100%!important;min-height:0!important;gap:0!important}
 #dm.pv-dm-chat-open .pv23-dm-layout>aside{display:none!important}
 #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;overflow:hidden!important;border-radius:0!important}
 #dm.pv-dm-chat-open .pv23-chat-messages,#dm.pv-dm-chat-open #pv22DmMessages{flex:1 1 auto!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overscroll-behavior:contain!important}
 #dm.pv-dm-chat-open #pvDmComposer{flex:0 0 auto!important;position:sticky!important;bottom:0!important}
 #pvGroupCommunity.pv-group-chat-open .pv-group-grid{display:block!important;height:100%!important;min-height:0!important}
 #pvGroupCommunity.pv-group-chat-open .pv-group-grid>.pv-group-box:first-child{display:none!important}
 #pvGroupCommunity.pv-group-chat-open .pv-group-grid>.pv-group-box:last-child{height:100%!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
 #pvGroupCommunity.pv-group-chat-open #pvGroupDetail{height:100%!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
 #pvGroupCommunity.pv-group-chat-open #pvGroupMessages{height:auto!important;flex:1 1 auto!important;min-height:0!important;overflow:auto!important}
 #pvGroupCommunity.pv-group-chat-open #pvGroupSend{flex:0 0 auto!important;position:sticky!important;bottom:0!important;background:#080808!important;padding:8px!important}
 #pvBroadcastChannels:not(.pv-broadcast-chat-open) .pv-broadcast-back{display:none!important}
 #pvBroadcastChannels.pv-broadcast-chat-open{position:fixed!important;inset:54px 0 calc(78px + env(safe-area-inset-bottom))!important;z-index:80!important;margin:0!important;padding:10px!important;border-radius:0!important;overflow:hidden!important;background:#050505!important;display:flex!important;flex-direction:column!important}
 #pvBroadcastChannels.pv-broadcast-chat-open>.pv-broadcast-head,#pvBroadcastChannels.pv-broadcast-chat-open>#pvBroadcastSearch,#pvBroadcastChannels.pv-broadcast-chat-open>#pvBroadcastList,#pvBroadcastChannels.pv-broadcast-chat-open>.pv-broadcast-create,#pvBroadcastChannels.pv-broadcast-chat-open>#pvBroadcastChannelStatus{display:none!important}
 #pvBroadcastChannels.pv-broadcast-chat-open #pvBroadcastDetail{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;overflow:auto!important}
 #pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-posts{flex:1 1 auto!important;min-height:0!important;overflow:auto!important}
 #pvBroadcastChannels.pv-broadcast-chat-open .pv-broadcast-back{display:block!important;position:sticky!important;top:0!important;z-index:5!important;align-self:flex-start!important}
 .pv-eitaa-local-icon{width:58px;height:58px;display:inline-grid;place-items:center;flex:0 0 58px;border-radius:15px;overflow:hidden}
 .pv-eitaa-local-icon svg{width:58px;height:58px;display:block}
 .pv-eitaa-local-icon,.pv-eitaa-local-icon svg,.pv-social-contact-card>svg{visibility:visible!important;opacity:1!important;filter:none!important;display:inline-grid!important}.pv-eitaa-local-icon svg,.pv-social-contact-card>svg{display:block!important;flex:0 0 58px!important}
 #pv-home-app-download .pv-app-download-soon{cursor:default!important;pointer-events:none!important;opacity:.72}
 #pv-home-app-download .pv-app-download-soon *{pointer-events:none!important}
 @media(max-width:760px){
  #dm.pv-dm-chat-open{position:fixed!important;inset:54px 0 calc(78px + env(safe-area-inset-bottom))!important;z-index:80!important;margin:0!important;padding:10px!important;overflow:hidden!important;background:#050505!important}
  #dm.pv-dm-chat-open .pv23-dm-layout{display:flex!important;flex-direction:column!important;height:100%!important;min-height:0!important;gap:0!important}
  #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;overflow:hidden!important;padding:10px!important}
  #dm.pv-dm-chat-open .pv23-chat-messages,#dm.pv-dm-chat-open #pv22DmMessages{flex:1 1 auto!important;min-height:0!important;max-height:none!important;overflow-y:auto!important;overscroll-behavior:contain!important}
  #dm.pv-dm-chat-open #pvDmComposer{flex:0 0 auto!important;position:sticky!important;bottom:0!important}
  #dm .pv-dm-extra-tools:not([open])> :not(summary){display:none!important}
  #dm .pv-dm-extra-tools>summary{cursor:pointer;min-height:42px;display:flex;align-items:center}
  #dm .pv-dm-inbox-panel{max-height:calc(100dvh - 150px)!important}
 }
 body.pv-native-app #dm.pv-dm-chat-open{inset:48px 0 calc(76px + env(safe-area-inset-bottom))!important}
 @media(min-width:761px){#dm .pv23-dm-layout{min-height:min(72vh,820px)}#dm .pv23-dm-layout>.panel:last-child{min-height:600px}}
 body{font-size:calc(1rem * var(--pv-device-font-scale,1))}
 @media(prefers-reduced-motion:reduce){#dm *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
 `;
 document.head.appendChild(style);
 function setDevice(info){
  const value=info||{};
  const width=Number(value.viewportWidth)||Number(value.screenWidth)||window.innerWidth||root.clientWidth||0;
  const height=Number(value.viewportHeight)||Number(value.screenHeight)||window.innerHeight||root.clientHeight||0;
  const ratio=Number(value.pixelRatio)||window.devicePixelRatio||1;
  const fontScale=Math.max(.85,Math.min(1.6,Number(value.fontScale)||1));
  const deviceClass=value.deviceClass||(width>=600?'tablet':'phone');
  root.style.setProperty('--pv-device-width',width+'px');
  root.style.setProperty('--pv-device-height',height+'px');
  root.style.setProperty('--pv-device-pixel-ratio',String(ratio));
  root.style.setProperty('--pv-device-font-scale',String(fontScale));
  root.dataset.pvDeviceClass=deviceClass;
  root.dataset.pvDeviceOrientation=value.orientation||(width>height?'landscape':'portrait');
  if(value.brand)root.dataset.pvDeviceBrand=String(value.brand).slice(0,40);
  if(value.model)root.dataset.pvDeviceModel=String(value.model).slice(0,60);
  if(value.platform)root.dataset.pvDevicePlatform=String(value.platform).slice(0,16);
  window.dispatchEvent(new CustomEvent('pv:deviceinfochange',{detail:{width,height,ratio,deviceClass}}));
 }
 function guardDownloads(){
  const windows=document.getElementById('pvWindowsDownload');
  if(windows&&windows.tagName==='A'){
   const replacement=document.createElement('div');
   replacement.id=windows.id;replacement.className=windows.className;
   replacement.setAttribute('role','group');replacement.setAttribute('aria-disabled','true');
   replacement.setAttribute('aria-label','نسخه ویندوز PlayVault به‌زودی');
   replacement.innerHTML=windows.innerHTML;windows.replaceWith(replacement);
  }
  document.querySelectorAll('#pv-home-app-download .pv-app-download-windows,#pv-home-app-download .pv-app-download-soon').forEach(el=>{
   el.removeAttribute('href');el.removeAttribute('target');el.setAttribute('aria-disabled','true');
  });
 }
 function repairEitaa(){
  document.querySelectorAll('a[href^="https://eitaa.com/"]').forEach(anchor=>{
   const old=anchor.querySelector('img[alt*="Eitaa"]');
   if(!old||anchor.querySelector('.pv-eitaa-local-icon'))return;
   const icon=document.createElement('span');icon.className='pv-eitaa-local-icon';icon.setAttribute('role','img');icon.setAttribute('aria-label','Eitaa');
   icon.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="18" fill="#18a66a"/><path d="M17 18h30a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H32L21 53v-8h-4a5 5 0 0 1-5-5V23a5 5 0 0 1 5-5Z" fill="#fff"/><path d="M23 28h18M23 35h13" stroke="#18a66a" stroke-width="4" stroke-linecap="round"/></svg>';
   old.replaceWith(icon);
  });
 }
 const nativeSetter=window.__pvSetNativeAppInfo;
 if(typeof nativeSetter==='function'){
  window.__pvSetNativeAppInfo=function(info){nativeSetter(info);setDevice(info);};
 }
 setDevice(window.__pvNativeAppInfo||{});
 guardDownloads();repairEitaa();
 const observer=new MutationObserver(()=>{guardDownloads();repairEitaa();});
 observer.observe(document.documentElement,{subtree:true,childList:true});
 let resizeFrame=0;
 window.addEventListener('resize',()=>{if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;setDevice(window.__pvNativeAppInfo||{});});},{passive:true});
})();
