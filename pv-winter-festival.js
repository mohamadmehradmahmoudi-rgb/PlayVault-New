(function(){
'use strict';
const START=Date.parse('2027-01-01T00:00:00+03:30'),END=Date.parse('2027-01-04T00:00:00+03:30');
const PRICES=[49000,129000,229000,399000];const currentLanguage=()=>window.PV_I18N?.getLanguage?.()||document.documentElement.lang||'fa';const formatNumber=n=>Number(n).toLocaleString(currentLanguage()==='fa'?'fa-IR':currentLanguage());
let timer=null,expired=false;
const status=m=>document.querySelectorAll('[data-pv-winter-status]').forEach(x=>x.textContent=m);
function styles(){
 if(document.getElementById('pv-winter-festival-style'))return;
 const s=document.createElement('style');s.id='pv-winter-festival-style';
 s.textContent=[
 'body.pv-winter-festival{background-color:#07090d!important;background-image:radial-gradient(ellipse at 12% 0%,rgba(118,145,168,.17),transparent 38%),radial-gradient(ellipse at 92% 18%,rgba(132,91,101,.13),transparent 34%),linear-gradient(180deg,#080b10,#050608 72%)!important}',
 'body.pv-winter-festival :is(h1,h2,h3,h4,.pv30-kicker,.section-head){font-family:Vazirmatn,"Trebuchet MS",Tahoma,sans-serif!important;text-shadow:0 1px 14px #dceeff18}',
 'body.pv-winter-festival .top,body.pv-winter-festival .pv30-bottom-nav,body.pv-winter-festival .pv-bell-panel{background:linear-gradient(145deg,#121a23f5,#090d13f5)!important;border-color:#637789!important;box-shadow:0 8px 24px #0008,inset 0 1px #dceeff18!important}',
 'body.pv-winter-festival .pv30-home-hero,body.pv-winter-festival .pv30-home-card,body.pv-winter-festival .pv30-home-foot,body.pv-winter-festival .card,body.pv-winter-festival .panel,body.pv-winter-festival .about,body.pv-winter-festival .pv24-plan,body.pv-winter-festival .modal-box,body.pv-winter-festival .pv-login-form,body.pv-winter-festival .pv-login-screen{background:linear-gradient(145deg,#17212b,#0b1017 76%)!important;border-color:#71869a!important;box-shadow:0 12px 30px #0007,inset 0 1px #fff2!important}',
 'body.pv-winter-festival :is(button,.btn,input,textarea,select,.pv-chat-input,.pv23-chat-composer){border-color:#657b90!important}',
 'body.pv-winter-festival :is(.pv23-message,.pv2644-chat-row .pv2644-chat-body,.pv20-notice-row,.pv-chat-message){border:1px solid #61778b!important;border-radius:16px 16px 5px 16px!important;background:linear-gradient(145deg,#1c2b38,#101820)!important;box-shadow:inset 0 1px #fff2,0 5px 15px #0004!important}',
 'body.pv-winter-festival :is(.pv23-message.mine,.pv-chat-message.mine){background:linear-gradient(145deg,#34495a,#192b38)!important;border-color:#a0b7c9!important}',
 'body.pv-winter-festival :is(.pv23-message.theirs,.pv-chat-message.theirs){background:linear-gradient(145deg,#251c24,#151116)!important;border-color:#866c79!important}',
 'body.pv-winter-festival .pv30-home-emblem,body.pv-winter-festival .pv30-card-icon{border-color:#8da4b7!important;box-shadow:0 0 25px #b6d8f01c,inset 0 1px #fff3!important}',
 'body.pv-winter-festival .pv24-plan{border-color:#777!important;box-shadow:inset 0 1px #ffffff12,0 12px 28px #0008!important}',
 'body.pv-winter-festival .pv24-plan-featured{border-color:#e5e5e5!important}',
 '.pv-winter-banner,.pv-winter-plus-note{position:relative;display:flex;align-items:center;justify-content:space-between;gap:18px;margin:18px 0;padding:clamp(16px,3vw,24px);border:1px solid #777;border-radius:20px;background:radial-gradient(ellipse at 85% 0%,#ffffff16,transparent 48%),linear-gradient(145deg,#171717,#080808 78%);color:#f5f5f5;box-shadow:inset 0 1px #ffffff12,0 12px 28px #0007;overflow:hidden}',
 '.pv-winter-banner:after,.pv-winter-plus-note:after{content:"✧";position:absolute;left:18px;top:8px;color:#ffffff55;font-size:58px;pointer-events:none}',
 '.pv-winter-copy{min-width:0;position:relative;z-index:1}.pv-winter-kicker{color:#d8d8d8;font-size:10px;font-weight:900;letter-spacing:2px}',
 '.pv-winter-banner h2,.pv-winter-plus-note h3{margin:8px 0 5px;color:#fff;font-size:clamp(18px,2.5vw,25px)}',
 '.pv-winter-banner p,.pv-winter-plus-note p{margin:4px 0;color:#bcbcbc;font-size:13px;line-height:1.8}',
 '.pv-winter-countdown{display:inline-flex;gap:7px;align-items:center;margin-top:8px;padding:7px 11px;border:1px solid #555;border-radius:999px;background:#ffffff0a;color:#eee;font-size:12px;font-variant-numeric:tabular-nums}',
 '.pv-winter-banner button,.pv-winter-plus-note button{position:relative;z-index:1;flex:0 0 auto;border:1px solid #eee;border-radius:12px;padding:11px 15px;background:linear-gradient(135deg,#f4f4f4,#bdbdbd);color:#080808;font:inherit;font-weight:900;cursor:pointer}',
 '.pv-winter-banner button:disabled,.pv-winter-plus-note button:disabled{opacity:.65;cursor:default}.pv-winter-status{display:block;min-height:20px;margin-top:7px;color:#d5d5d5;font-size:12px}',
 '.pv-winter-plus-note{margin:16px 0 22px}.pv-winter-sale-price{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:5px 0}',
 '.pv-winter-sale-price del{color:#969696;font-size:13px}.pv-winter-sale-price strong{color:#fff;font-size:25px;font-weight:900}',
 '.pv-winter-sale-chip{padding:4px 9px;border:1px solid #aaa;border-radius:999px;color:#f2f2f2;font-size:11px;font-weight:800}',
 '#pv-winter-festival-layer{position:fixed;inset:0;z-index:4;overflow:hidden;pointer-events:none;contain:layout paint}',
 '#pv-winter-festival-layer span{position:absolute;top:-12vh;left:var(--x);color:#f7f8fa;font-size:var(--size);line-height:1;text-shadow:0 0 9px #ffffffaa;opacity:0;will-change:transform,opacity;animation:pvWinterFall var(--duration) linear var(--delay) infinite}',
 '@keyframes pvWinterFall{0%{transform:translate3d(0,-8vh,0) rotate(0);opacity:0}9%{opacity:.72}88%{opacity:.62}100%{transform:translate3d(var(--drift),112vh,0) rotate(330deg);opacity:0}}',
 'body.pv-winter-paused #pv-winter-festival-layer span{animation-play-state:paused!important}',
 '@media(max-width:650px){.pv-winter-banner,.pv-winter-plus-note{align-items:stretch;flex-direction:column;gap:12px;padding:16px}.pv-winter-banner button,.pv-winter-plus-note button{width:100%}}',
 '@media(prefers-reduced-motion:reduce){#pv-winter-festival-layer{display:none!important}body.pv-winter-festival .pv24-plan{transition:none!important;transform:none!important}}'
 ].join('\n');document.head.appendChild(s);
}
function snow(){
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('div');layer.id='pv-winter-festival-layer';layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';layer.style.position='fixed';layer.style.inset='0';layer.style.zIndex='4';layer.style.overflow='hidden';
 const hw=Number(navigator.hardwareConcurrency||0),mem=Number(navigator.deviceMemory||0),low=innerWidth<600||(hw>0&&hw<=4)||(mem>0&&mem<=3),count=low?8:14,icons=['✦','✧','❄','·'];
 for(let i=0;i<count;i++){const p=document.createElement('span');p.textContent=icons[i%icons.length];p.style.setProperty('--x',(Math.random()*100).toFixed(2)+'%');p.style.setProperty('--size',(7+Math.random()*8).toFixed(1)+'px');p.style.setProperty('--duration',(13+Math.random()*13).toFixed(1)+'s');p.style.setProperty('--delay',(-Math.random()*24).toFixed(1)+'s');p.style.setProperty('--drift',((Math.random()-.5)*90).toFixed(1)+'px');layer.appendChild(p);}
 document.body.appendChild(layer);
}
function banners(){
 const hero=document.querySelector('#home .pv30-home-hero');
 if(hero&&!document.getElementById('pvWinterHomeBanner')){const b=document.createElement('aside');b.id='pvWinterHomeBanner';b.className='pv-winter-banner';b.setAttribute('aria-label','جشنواره زمستانی PlayVault');b.innerHTML='<div class="pv-winter-copy"><span class="pv-winter-kicker">PLAYVAULT WINTER FESTIVAL 2027</span><h2>سال نو، حال‌وهوای تازه در PlayVault 🎄</h2><p>برف و ستاره‌های زمستانی، ۲۰٪ تخفیف خریدهای جدید Plus و هدیهٔ سه‌روزه برای حساب‌های واجد شرایط.</p><span class="pv-winter-countdown">⏳ پایان جشنواره: <b data-pv-winter-countdown>…</b></span><small class="pv-winter-status" data-pv-winter-status role="status" aria-live="polite"></small></div><button type="button" data-pv-winter-claim>🎁 دریافت هدیهٔ ۳ روزه Plus</button>';hero.insertAdjacentElement('afterend',b);}
 const plans=document.querySelector('.pv24-plans');
 if(plans&&!document.getElementById('pvWinterPlusNote')){const n=document.createElement('aside');n.id='pvWinterPlusNote';n.className='pv-winter-plus-note';n.innerHTML='<div class="pv-winter-copy"><span class="pv-winter-kicker">WINTER SALE · PLUS</span><h3>۲۰٪ تخفیف روی خریدهای جدید Plus</h3><p>مبلغ نهایی سفارش در سرور محاسبه می‌شود؛ سفارش‌های باز قبلی مبلغ ثبت‌شده خود را حفظ می‌کنند.</p><p>خرید Pro هنوز فعال نیست؛ تخفیف ۳۰٪ آن تا راه‌اندازی مسیر خرید Pro قابل اعمال نیست.</p><span class="pv-winter-countdown">⏳ <b data-pv-winter-countdown>…</b></span><small class="pv-winter-status" data-pv-winter-status role="status" aria-live="polite"></small></div><button type="button" data-pv-winter-claim>🎁 دریافت هدیهٔ ۳ روزه Plus</button>';plans.insertAdjacentElement('afterend',n);}
}
function prices(){document.querySelectorAll('.pv24-plans .pv24-plan').forEach((card,i)=>{const el=card.querySelector('.pv24-price'),base=PRICES[i];if(!el||!base)return;if(!el.dataset.pvWinterOriginal)el.dataset.pvWinterOriginal=el.innerHTML;el.innerHTML='<div class="pv-winter-sale-price"><del>'+formatNumber(base)+' <small>تومان</small></del><strong>'+formatNumber(Math.round(base*.8))+'</strong><small>تومان</small><span class="pv-winter-sale-chip">۲۰٪ تخفیف</span></div>';});}
function tick(){const ms=END-Date.now();if(ms<=0){cleanup();return;}const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),lang=currentLanguage(),day={fa:'روز',en:'days',es:'días',fr:'jours',de:'Tage','zh-CN':'天'}[lang]||'days',label=formatNumber(d)+' '+day+' · '+formatNumber(h).padStart(2,lang==='fa'?'۰':'0')+':'+formatNumber(m).padStart(2,lang==='fa'?'۰':'0')+':'+formatNumber(s).padStart(2,lang==='fa'?'۰':'0');document.querySelectorAll('[data-pv-winter-countdown]').forEach(x=>x.textContent=label);}
async function claim(){
 const buttons=[...document.querySelectorAll('[data-pv-winter-claim]')];buttons.forEach(b=>b.disabled=true);status('در حال بررسی حساب و ثبت هدیه…');
 try{
  if(typeof pvInit==='function'&&(typeof pvSupabase==='undefined'||!pvSupabase))pvInit();
  const client=typeof pvSupabase!=='undefined'?pvSupabase:null;if(!client||!client.auth)throw Error('اتصال امن به حساب در دسترس نیست.');
  const {data:session,error:sessionError}=await client.auth.getSession();if(sessionError)throw sessionError;
  if(!session?.session){if(typeof showView==='function')showView('login');status('برای دریافت هدیه ابتدا وارد حساب PlayVault شو.');buttons.forEach(b=>b.disabled=false);return;}
  const {error}=await client.rpc('pv24_claim_winter_gift');if(error)throw error;
  status('هدیهٔ سه‌روزه Plus با موفقیت به حساب اضافه شد. ✨');buttons.forEach(b=>{b.textContent='✓ هدیه دریافت شد';b.disabled=true;});try{if(typeof pv24LoadPlan==='function')await pv24LoadPlan();}catch(_){}
 }catch(e){const msg=String(e?.message||e||'خطای ناشناخته');status(/قبلاً|already/i.test(msg)?'این هدیه قبلاً برای این حساب دریافت شده است.':/مهلت|expired|window/i.test(msg)?'مهلت دریافت هدیه به پایان رسیده است.':'دریافت هدیه انجام نشد: '+msg);buttons.forEach(b=>b.disabled=false);}
}
function cleanup(){if(expired)return;expired=true;if(timer)clearInterval(timer);document.body.classList.remove('pv-winter-festival','pv-winter-paused');['pv-winter-festival-layer','pv-winter-festival-style','pvWinterHomeBanner','pvWinterPlusNote'].forEach(id=>document.getElementById(id)?.remove());document.querySelectorAll('.pv24-price[data-pv-winter-original]').forEach(n=>{n.innerHTML=n.dataset.pvWinterOriginal;delete n.dataset.pvWinterOriginal;});}
function boot(){const now=Date.now();if(now<START||now>=END)return;document.body.classList.add('pv-winter-festival');styles();snow();banners();prices();tick();timer=setInterval(tick,1000);document.addEventListener('visibilitychange',()=>document.body.classList.toggle('pv-winter-paused',document.hidden));document.addEventListener('pv:languagechange',()=>{prices();tick();});document.addEventListener('click',e=>{const b=e.target?.closest?.('[data-pv-winter-claim]');if(b){e.preventDefault();void claim();}});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();