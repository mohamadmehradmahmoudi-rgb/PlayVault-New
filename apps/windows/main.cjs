const {app,BrowserWindow,shell,Menu,dialog}=require("electron");
const path=require("node:path");
const SITE="https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/";
const APP_RELEASE_VERSION=require("./package.json").pvReleaseVersion||app.getVersion();
const ORIGIN="https://mohamadmehradmahmoudi-rgb.github.io";
const APP_THEME_CSS = String.raw`
body.pv-native-desktop{--bg:#050505;--panel:#101010;--panel2:#0d0d0d;--line:#303030;--text:#fff;--muted:#aaa;--purple:#fff;--cyan:#fff;--pink:#fff;color-scheme:dark;background:#050505!important;color:#fff!important}
body.pv-native-desktop #pv61FxToggle,body.pv-native-desktop .pv61-ambient,body.pv-native-desktop .pv61-scanline,body.pv-native-desktop #pv61-cursor-glow{display:none!important}
body.pv-native-desktop .top{background:rgba(7,7,7,.98)!important;border-bottom:1px solid #303030!important;backdrop-filter:none!important}
body.pv-native-desktop .pv-nav a{border-radius:12px!important;color:#ddd!important}
body.pv-native-desktop .pv-nav a[aria-current=page],body.pv-native-desktop .pv-nav a:hover{background:#1b1b1b!important;border-color:#444!important;color:#fff!important;box-shadow:none!important}
body.pv-native-desktop main{width:min(1480px,100%)!important;margin:0 auto!important;padding:20px 28px 48px!important}
body.pv-native-desktop .pv30-home{width:100%!important;padding:12px 0 34px!important}
body.pv-native-desktop .pv30-home-hero{border:1px solid #333!important;border-radius:26px!important;background:linear-gradient(120deg,#121212,#080808)!important;box-shadow:none!important}
body.pv-native-desktop .pv30-home-hero:after{display:none!important}
body.pv-native-desktop .pv30-home-copy h1 span{background:none!important;color:#fff!important}
body.pv-native-desktop .pv30-kicker,body.pv-native-desktop .pv30-live-pill{color:#ccc!important}
body.pv-native-desktop .pv30-home-copy p,body.pv-native-desktop .pv30-home-heading p{color:#aaa!important}
body.pv-native-desktop .pv30-home-emblem{background:#171717!important;box-shadow:0 0 42px #fff1,inset 0 1px #fff2!important;filter:grayscale(1)}
body.pv-native-desktop .pv30-orbit-ring{border-color:#ffffff30!important}
body.pv-native-desktop .pv30-home-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px!important}
body.pv-native-desktop .pv30-home-card{border:1px solid #303030!important;border-radius:18px!important;background:#101010!important;box-shadow:none!important}
body.pv-native-desktop .pv30-home-card:hover{border-color:#666!important;transform:translateY(-2px)!important;box-shadow:0 10px 24px #0008!important}
body.pv-native-desktop .pv30-card-icon{background:#1b1b1b!important;border-color:#444!important;filter:grayscale(1)}
body.pv-native-desktop .pv30-card-arrow{color:#ccc!important}
body.pv-native-desktop .pv30-home-foot{background:#101010!important;border-color:#333!important}
body.pv-native-desktop .pv30-home-foot>span,body.pv-native-desktop .pv30-home-foot small{color:#bbb!important}
body.pv-native-desktop .view-pane .panel,body.pv-native-desktop .view-pane .card,body.pv-native-desktop .pv24-plan{border-color:#303030!important;background:#101010!important;box-shadow:none!important}
body.pv-native-desktop .view-pane .card:hover{border-color:#666!important;box-shadow:0 12px 28px #0008!important}
body.pv-native-desktop .pv30-bottom-nav{display:none!important}
body.pv-native-desktop .pv23-dm-layout{grid-template-columns:minmax(240px,.75fr) minmax(0,1.5fr)!important;gap:16px!important}
body.pv-native-desktop .pv23-chat-messages,body.pv-native-desktop #pv22DmMessages{max-height:calc(100vh - 390px)!important;min-height:320px!important;overflow:auto!important;padding:14px!important;border:1px solid #303030!important;border-radius:16px!important;background:#080808!important}
body.pv-native-desktop .pv23-message{max-width:78%!important;padding:12px!important;border:1px solid #333!important;border-radius:15px!important;background:#141414!important;color:#fff!important}
body.pv-native-desktop .pv23-message.mine{margin-inline-start:auto!important;background:#202020!important;border-color:#555!important}
body.pv-native-desktop .pv23-message.theirs{margin-inline-end:auto!important;background:#101010!important}
body.pv-native-desktop .pv23-chat-head{border-color:#333!important}
body.pv-native-desktop #pv20NotifList{display:grid!important;gap:10px!important}
body.pv-native-desktop .pv242-account-hero,body.pv-native-desktop .pv-plus-hero,body.pv-native-desktop .pv24-hero{background:#111!important;border:1px solid #333!important;box-shadow:none!important}
body.pv-native-desktop :is(button,.btn,.mini,.view-tab){border-radius:12px!important}
body.pv-native-desktop :is(input,textarea,select){background:#0d0d0d!important;border-color:#3a3a3a!important;color:#fff!important}
body.pv-native-desktop :focus-visible{outline:2px solid #fff!important;outline-offset:2px!important}
@media(prefers-reduced-motion:reduce){body.pv-native-desktop *,body.pv-native-desktop *:before,body.pv-native-desktop *:after{animation-duration:.01ms!important;transition-duration:.01ms!important}}

/* App-only desktop visual polish */
body.pv-native-desktop .view-pane{min-width:0!important;overflow-wrap:anywhere}
body.pv-native-desktop .view-pane :is(.section-head,.toolbar,.filters,.filter-row,.profile-actions){display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:10px!important}
body.pv-native-desktop .view-pane :is(.notification,.notif-item,.pv-notification,.pv20-notification){padding:15px!important;border:1px solid #303030!important;border-radius:16px!important;background:#101010!important;box-shadow:none!important}
body.pv-native-desktop .view-pane :is(.profile-card,.account-card,.settings-card,.achievement-card,.community-card,.chat-card){border:1px solid #303030!important;border-radius:18px!important;background:#101010!important;box-shadow:none!important}
body.pv-native-desktop .view-pane :is(.table-wrap,.table-container,.overflow-x-auto){max-width:100%!important;overflow-x:auto!important}
body.pv-native-desktop .view-pane th{background:#181818!important;color:#eee!important}
body.pv-native-desktop .view-pane td,body.pv-native-desktop .view-pane th{border-color:#303030!important}
body.pv-native-desktop .view-pane :is(.empty-state,.no-results,.empty){padding:28px!important;border:1px dashed #383838!important;border-radius:16px!important;color:#aaa!important;text-align:center!important}
body.pv-native-desktop .view-pane :is(button.primary,.btn.primary,.btn-primary,.primary-button){background:#fff!important;color:#050505!important;border:1px solid #fff!important}
body.pv-native-desktop .view-pane :is(button.secondary,.btn.secondary,.btn-secondary,.outline){background:#151515!important;color:#eee!important;border:1px solid #444!important}
body.pv-native-desktop .view-pane :is(.modal,.modal-content,.dialog,.drawer){background:#101010!important;border:1px solid #444!important;border-radius:20px!important;color:#fff!important}
body.pv-native-desktop .view-pane :is(input,textarea,select):focus{border-color:#aaa!important;box-shadow:0 0 0 2px #fff1!important;outline:none!important}
body.pv-native-desktop .pv30-home-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
@media(max-width:1120px){body.pv-native-desktop .pv30-home-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}



/* VISUAL STAGE 01 — Cyber Future: app-only monochrome foundation */
body.pv-native-desktop{--bg:#050505!important;--panel:#111!important;--panel2:#0b0b0b!important;--line:#343434!important;--text:#f7f7f7!important;--muted:#a3a3a3!important;background:#050505!important;color:#f7f7f7!important}
body.pv-native-desktop :is(.view-pane,.pv30-home){color:#f7f7f7!important}
body.pv-native-desktop :is(.panel,.card,.pv24-plan,.profile-card,.account-card,.settings-card,.achievement-card,.community-card,.chat-card){background:linear-gradient(145deg,#151515 0%,#0b0b0b 100%)!important;border:1px solid #353535!important;box-shadow:inset 0 1px #ffffff0a,0 8px 22px #0005!important}
body.pv-native-desktop .pv30-home-hero{background:radial-gradient(ellipse at 82% 10%,#ffffff13,transparent 42%),linear-gradient(145deg,#191919,#080808 76%)!important;border-color:#555!important;box-shadow:inset 0 1px #ffffff12,0 14px 34px #0009!important}
body.pv-native-desktop :is(.pv30-home-card,#games>.card,#pvServerGames>.card,#favGames>.card){border-color:#3b3b3b!important;background:linear-gradient(145deg,#181818,#0b0b0b)!important}
body.pv-native-desktop :is(.pv30-kicker,.pv30-live-pill,.eyebrow){color:#c4c4c4!important}
body.pv-native-desktop :is(.pv30-card-text small,.muted,.pv30-home-copy p){color:#a5a5a5!important}
body.pv-native-desktop :is(.pv30-home-heading h2,.section-head h2,.view-pane h2,.view-pane h3){color:#fff!important}
body.pv-native-desktop :is(.pv30-home-emblem,.pv30-card-icon,.pv30-orbit-chip){filter:grayscale(1)!important}
body.pv-native-desktop :is(.pv30-orbit-ring,.pv30-home-foot,.view-pane hr){border-color:#ffffff2b!important}
body.pv-native-desktop :focus-visible{outline:2px solid #eee!important;outline-offset:3px!important}


/* VISUAL STAGE 02 — desktop navigation surface */
body.pv-native-desktop .top{background:rgba(9,9,9,.9)!important;border-bottom:1px solid #444!important;box-shadow:0 8px 24px #0005!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important}
body.pv-native-desktop .pv-nav a{min-height:42px!important;padding:10px 13px!important;border:1px solid transparent!important;border-radius:13px!important;transition:background .18s ease,border-color .18s ease,color .18s ease!important}
body.pv-native-desktop .pv-nav a[aria-current=page]{background:linear-gradient(180deg,#f2f2f2,#d7d7d7)!important;color:#080808!important;border-color:#fff!important;box-shadow:0 3px 14px #fff2!important}
body.pv-native-desktop .pv-nav a:hover:not([aria-current=page]){background:#1b1b1b!important;border-color:#4b4b4b!important;color:#fff!important}
@media(prefers-reduced-transparency:reduce){body.pv-native-desktop .top{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#090909!important}}


/* VISUAL STAGE 03 — premium game cards and portrait artwork */
body.pv-native-desktop :is(#games,#pvServerGames,#favGames){align-items:stretch!important;gap:16px!important}
body.pv-native-desktop :is(#games>.card,#pvServerGames>.card,#favGames>.card){display:flex!important;flex-direction:column!important;min-width:0!important;overflow:hidden!important;border-radius:20px!important;border:1px solid #3c3c3c!important;background:linear-gradient(180deg,#171717,#0a0a0a)!important;box-shadow:0 10px 24px #0008,inset 0 1px #ffffff10!important;transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease!important}
body.pv-native-desktop :is(#games .cover,#pvServerGames .cover,#favGames .cover){height:auto!important;aspect-ratio:3/4!important;overflow:hidden!important;background:#151515!important}
body.pv-native-desktop :is(#games .cover img,#pvServerGames .cover img,#favGames .cover img){width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;transition:transform .35s ease,filter .35s ease!important}
body.pv-native-desktop :is(#games .card-body,#pvServerGames .card-body,#favGames .card-body){display:flex!important;flex:1!important;flex-direction:column!important;gap:9px!important;padding:14px!important}
body.pv-native-desktop :is(#games .card-body h3,#pvServerGames .card-body h3,#favGames .card-body h3){font-size:15px!important;line-height:1.5!important;color:#fff!important}
body.pv-native-desktop :is(#games .card-body p,#pvServerGames .card-body p,#favGames .card-body p){font-size:12px!important;line-height:1.65!important;color:#aaa!important}
body.pv-native-desktop :is(#games .card-actions,#pvServerGames .card-actions,#favGames .card-actions){display:flex!important;flex-wrap:wrap!important;gap:8px!important;margin-top:auto!important}
@media(hover:hover){body.pv-native-desktop :is(#games>.card,#pvServerGames>.card,#favGames>.card):hover{transform:translateY(-4px)!important;border-color:#777!important;box-shadow:0 17px 32px #000a!important}body.pv-native-desktop :is(#games>.card,#pvServerGames>.card,#favGames>.card):hover .cover img{transform:scale(1.04)!important}}


/* VISUAL STAGE 04 — calm live header and orbit motion */
body.pv-native-desktop .pv30-home-hero{position:relative!important;isolation:isolate!important;overflow:hidden!important}
body.pv-native-desktop .pv30-home-hero:before{content:""!important;position:absolute!important;z-index:-1!important;inset:-28%!important;pointer-events:none!important;background:radial-gradient(ellipse at 18% 24%,#ffffff15,transparent 36%),radial-gradient(ellipse at 82% 76%,#ffffff0c,transparent 42%)!important;animation:pvDeskHeaderGlow 16s ease-in-out infinite alternate!important}
body.pv-native-desktop .pv30-home-orbit{position:relative!important;isolation:isolate!important}
body.pv-native-desktop .pv30-orbit-ring{animation:pvDeskOrbit 38s linear infinite!important;transform-origin:center!important}
body.pv-native-desktop .pv30-live-pill{display:inline-flex!important;align-items:center!important;gap:8px!important;padding:8px 12px!important;border:1px solid #4a4a4a!important;border-radius:999px!important;background:#101010cc!important;color:#ddd!important}
body.pv-native-desktop .pv30-live-pill i{background:#eee!important;box-shadow:0 0 10px #fff8!important;animation:pvDeskLivePulse 3s ease-in-out infinite!important}
body.pv-native-desktop .pv30-home-foot{border:1px solid #383838!important;background:linear-gradient(110deg,#141414,#090909)!important}
@keyframes pvDeskHeaderGlow{0%{transform:translate3d(-1%,0,0) scale(.98);opacity:.55}100%{transform:translate3d(1%,1%,0) scale(1.04);opacity:1}}
@keyframes pvDeskOrbit{to{transform:rotate(360deg)}}
@keyframes pvDeskLivePulse{0%,100%{opacity:.55;box-shadow:0 0 4px #fff4}50%{opacity:1;box-shadow:0 0 12px #fff9}}
@media(prefers-reduced-motion:reduce){body.pv-native-desktop .pv30-home-hero:before,body.pv-native-desktop .pv30-orbit-ring,body.pv-native-desktop .pv30-live-pill i{animation:none!important}}


/* VISUAL STAGE 05 — pointer feedback, loading and success micro-interactions */
body.pv-native-desktop .view-pane :is(button,.btn,.mini,.view-tab,.pv-nav a){transform:translateZ(0)!important;transition:transform .16s ease,background-color .18s ease,border-color .18s ease,box-shadow .18s ease,opacity .18s ease!important}
body.pv-native-desktop .view-pane :is(button,.btn,.mini,.view-tab):active{transform:scale(.98)!important;filter:brightness(1.12)!important}
body.pv-native-desktop .view-pane :is(button:disabled,.btn:disabled,[aria-disabled=true]){opacity:.52!important;cursor:wait!important;filter:grayscale(1)!important}
body.pv-native-desktop .view-pane :is(.pv-chat-progress,.pvb-loading,.loading,[aria-busy=true]){border-color:#444!important;background:linear-gradient(110deg,#101010,#1a1a1a,#101010)!important;background-size:220% 100%!important;animation:pvDeskLoadingSweep 2.2s ease-in-out infinite!important}
body.pv-native-desktop .view-pane :is(.toast,.pv-toast,.alert,[role=alert],[role=status]){border:1px solid #444!important;border-radius:13px!important;background:#151515!important;color:#eee!important;box-shadow:0 10px 28px #0009!important;animation:pvDeskToastIn .2s ease-out both!important}
body.pv-native-desktop .view-pane :is(.success,.alert-success,[data-state=success]){border-color:#777!important;background:#171717!important;color:#fff!important}
@keyframes pvDeskLoadingSweep{0%{background-position:100% 0}100%{background-position:-120% 0}}
@keyframes pvDeskToastIn{from{opacity:0;transform:translateY(7px) scale(.99)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(prefers-reduced-motion:reduce){body.pv-native-desktop .view-pane :is(button,.btn,.mini,.view-tab,.toast,.pv-toast,.alert,[role=alert],[role=status]){animation:none!important;transition:none!important}body.pv-native-desktop .view-pane :is(.pv-chat-progress,.pvb-loading,.loading,[aria-busy=true]){animation:none!important}}


/* VISUAL STAGE 07 — modern profile, badges and readable stats */
body.pv-native-desktop #profileContent{display:grid!important;gap:16px!important;padding:22px!important;border-radius:22px!important;background:linear-gradient(145deg,#151515,#090909)!important;border-color:#424242!important}
body.pv-native-desktop #profileContent :is(.profile-layout,.pv242-account-hero){display:grid!important;grid-template-columns:minmax(180px,.8fr) minmax(0,2fr)!important;gap:18px!important;align-items:center!important}
body.pv-native-desktop #profileContent :is(.profile-avatar,.avatar,[data-profile-avatar]){width:92px!important;height:92px!important;border-radius:26px!important;border:2px solid #777!important;object-fit:cover!important;box-shadow:0 0 0 6px #ffffff0b,0 10px 24px #0008!important}
body.pv-native-desktop #profileContent :is(h2,h3,b,strong){color:#fff!important}
body.pv-native-desktop #profileContent :is(.badge,.tag,.chip,.status-pill,[class*=badge]){display:inline-flex!important;align-items:center!important;gap:6px!important;padding:7px 11px!important;border:1px solid #555!important;border-radius:999px!important;background:#1a1a1a!important;color:#eee!important;font-size:11px!important;font-weight:700!important}
body.pv-native-desktop #profileContent :is(.stats,.pv242-account-stats){display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:11px!important;margin:12px 0!important}
body.pv-native-desktop #profileContent :is(.stats,.pv242-account-stats)>div{min-width:0!important;padding:16px 12px!important;border:1px solid #383838!important;border-radius:16px!important;background:linear-gradient(145deg,#1a1a1a,#0b0b0b)!important;text-align:center!important}
body.pv-native-desktop #profileContent :is(.stats,.pv242-account-stats) strong,body.pv-native-desktop #profileContent :is(.stats,.pv242-account-stats) b{font-size:24px!important;font-variant-numeric:tabular-nums!important}
body.pv-native-desktop #profileContent :is(.stats,.pv242-account-stats) small,body.pv-native-desktop #profileContent :is(.stats,.pv242-account-stats) span{display:block!important;margin-top:6px!important;color:#aaa!important;font-size:11px!important}


/* VISUAL STAGE 08 — modern chat and sticky composer */
body.pv-native-desktop .pv23-dm-layout>.panel:has(.pv-native-chat-composer){display:flex!important;flex-direction:column!important;min-height:calc(100vh - 230px)!important;gap:10px!important}
body.pv-native-desktop #pv22DmMessages{flex:1 1 auto!important;min-height:320px!important;max-height:calc(100vh - 390px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;padding:15px!important;background:radial-gradient(ellipse at 50% 0%,#171717,#080808 70%)!important}
body.pv-native-desktop .pv23-message{max-width:min(76%,720px)!important;padding:13px 16px!important;border-radius:17px!important;border:1px solid #393939!important;background:linear-gradient(145deg,#191919,#101010)!important;box-shadow:0 4px 12px #0005!important;animation:pvDeskMessageIn .18s ease-out both!important}
body.pv-native-desktop .pv23-message.mine{border-color:#666!important;background:linear-gradient(145deg,#252525,#171717)!important}
body.pv-native-desktop .pv23-message.theirs{background:linear-gradient(145deg,#141414,#0b0b0b)!important}
body.pv-native-desktop .pv-native-chat-composer{position:sticky!important;bottom:0!important;z-index:25!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:10px!important;padding:14px 0!important;border-top:1px solid #383838!important;background:linear-gradient(180deg,#0b0b0bde,#080808 18%)!important;backdrop-filter:blur(10px)!important}
body.pv-native-desktop .pv-native-chat-composer #pv22DmText{grid-column:1/-1!important;width:100%!important;min-height:72px!important;max-height:160px!important;border-radius:15px!important;background:#111!important;border-color:#444!important}
body.pv-native-desktop .pv-native-chat-composer label{display:flex!important;align-items:center!important;justify-content:center!important;min-height:42px!important;margin:0!important;border:1px dashed #555!important;border-radius:12px!important;background:#111!important;color:#ddd!important}
body.pv-native-desktop .pv-native-chat-composer #pv22DmFileInfo{font-size:11px!important;color:#aaa!important}
body.pv-native-desktop .pv-native-chat-composer #pv22DmSendButton{min-width:130px!important;min-height:46px!important;border-radius:13px!important;background:#fff!important;color:#050505!important;font-weight:900!important}
@keyframes pvDeskMessageIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){body.pv-native-desktop .pv23-message{animation:none!important}}


/* VISUAL STAGE 09 — consistent professional typography */
body.pv-native-desktop{font-family:"Vazirmatn",Tahoma,Arial,sans-serif!important;font-size:14px!important;letter-spacing:0!important;text-rendering:optimizeLegibility!important;-webkit-font-smoothing:antialiased!important}
body.pv-native-desktop .view-pane :is(h1,h2,h3,h4){font-family:"Vazirmatn",Tahoma,Arial,sans-serif!important;color:#f8f8f8!important;letter-spacing:-.3px!important;line-height:1.45!important;font-weight:800!important}
body.pv-native-desktop .view-pane h1{font-size:34px!important}
body.pv-native-desktop .view-pane h2{font-size:27px!important}
body.pv-native-desktop .view-pane h3{font-size:18px!important}
body.pv-native-desktop .view-pane :is(p,li,label,.muted,small){line-height:1.8!important}
body.pv-native-desktop .view-pane :is(.eyebrow,.pv30-kicker){font-size:11px!important;letter-spacing:1.5px!important;font-weight:800!important}
body.pv-native-desktop .view-pane :is(button,.btn,.mini,.view-tab){font-family:inherit!important;font-size:13px!important;font-weight:750!important;line-height:1.45!important}
body.pv-native-desktop .view-pane :is(svg,.icon,[class*=icon]){flex-shrink:0!important;vertical-align:middle!important}
body.pv-native-desktop .view-pane :is(.section-head,.pv30-home-heading){gap:12px!important}


/* VISUAL STAGE 10 — layered floating dialogs on Windows */
body.pv-native-desktop .modal{display:grid!important;place-items:center!important;padding:28px!important;background:rgba(0,0,0,.78)!important;backdrop-filter:blur(8px)!important;-webkit-backdrop-filter:blur(8px)!important;z-index:10020!important}
body.pv-native-desktop .modal-box{position:relative!important;width:min(620px,100%)!important;max-width:620px!important;max-height:86vh!important;margin:auto!important;padding:30px!important;overflow-y:auto!important;border:1px solid #555!important;border-radius:24px!important;background:linear-gradient(155deg,#191919,#090909)!important;box-shadow:0 24px 70px #000c,inset 0 1px #ffffff18!important;animation:pvDeskDialogIn .2s ease-out both!important}
body.pv-native-desktop .modal-box .close{top:16px!important;left:16px!important;width:40px!important;height:40px!important;border:1px solid #444!important;border-radius:12px!important;background:#111!important;color:#fff!important}
body.pv-native-desktop .detailbox{width:100%!important;max-width:100%!important}
body.pv-native-desktop :is(.drawer,.dialog,.popover-panel){border:1px solid #4a4a4a!important;border-radius:20px!important;background:#111!important;box-shadow:0 22px 60px #000c!important}
@keyframes pvDeskDialogIn{from{opacity:.5;transform:translateY(9px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(prefers-reduced-motion:reduce){body.pv-native-desktop .modal-box{animation:none!important}}


/* VISUAL STAGE 11 — categorized notification center and unread states */
body.pv-native-desktop #pv20NotifList{display:grid!important;gap:12px!important;padding:16px!important;border:1px solid #333!important;border-radius:20px!important;background:linear-gradient(145deg,#111,#080808)!important}
body.pv-native-desktop #pv20NotifList .pv20-notice-row{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:16px!important;padding:17px!important;border:1px solid #333!important;border-radius:16px!important;background:linear-gradient(145deg,#171717,#0d0d0d)!important;transition:border-color .18s ease,background .18s ease!important}
body.pv-native-desktop #pv20NotifList .pv20-notice-row[data-read=false]{border-color:#666!important;background:linear-gradient(145deg,#202020,#101010)!important;box-shadow:inset 3px 0 #ddd!important}
body.pv-native-desktop #pv20NotifList .pv20-notice-row>div:first-child{display:grid!important;gap:7px!important;min-width:0!important;flex:1!important}
body.pv-native-desktop #pv20NotifList .pv20-notice-row b{font-size:15px!important;color:#fff!important}
body.pv-native-desktop #pv20NotifList .pv20-notice-row p{margin:0!important;color:#bbb!important;font-size:13px!important;line-height:1.75!important}
body.pv-native-desktop .pv-native-notif-category{display:inline-flex!important;justify-self:start!important;padding:5px 10px!important;border:1px solid #4b4b4b!important;border-radius:999px!important;background:#202020!important;color:#ddd!important;font-size:10px!important;font-weight:800!important}
body.pv-native-desktop #pv20NotifList .pv20-notice-row button{min-width:90px!important;min-height:42px!important;border:1px solid #555!important;border-radius:12px!important;background:#181818!important;color:#eee!important}
body.pv-native-desktop #pv20NotifCount,.pv-native-has-unread{min-width:20px!important;height:20px!important;padding:0 6px!important;border:2px solid #080808!important;border-radius:999px!important;background:#fff!important;color:#050505!important;font-size:10px!important;font-weight:900!important;box-shadow:0 0 12px #fff3!important}
body.pv-native-desktop .pv-bell-panel{border:1px solid #4a4a4a!important;border-radius:20px!important;background:rgba(12,12,12,.96)!important;box-shadow:0 20px 55px #000b!important;backdrop-filter:blur(16px)!important}
body.pv-native-desktop .pv-bell-item{border-bottom:1px solid #333!important;color:#eee!important}
body.pv-native-desktop #pv20NotifStatus{padding:9px 12px!important;border-radius:10px!important;background:#111!important;color:#bbb!important}


/* VISUAL STAGE 12 — smooth page, card and overlay transitions */
body.pv-native-desktop .view-pane.active{animation:pvDeskPageIn .2s cubic-bezier(.2,.7,.2,1) both!important;will-change:opacity,transform!important}
body.pv-native-desktop :is(.pv30-home-card,#games>.card,#pvServerGames>.card,#favGames>.card){transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease,background-color .22s ease!important}
body.pv-native-desktop .pv-nav a{transition:background-color .18s ease,color .18s ease,border-color .18s ease,transform .18s ease!important}
body.pv-native-desktop .view-pane :is(.panel,.modal-box,.detailbox){transition:border-color .2s ease,box-shadow .2s ease,background-color .2s ease!important}
@keyframes pvDeskPageIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){body.pv-native-desktop .view-pane.active{animation:none!important;will-change:auto!important}body.pv-native-desktop :is(.pv30-home-card,#games>.card,#pvServerGames>.card,#favGames>.card,.pv-nav a,.view-pane .panel){transition:none!important}}
`;

let win;
const mediaPermissionGrants=new Set();

let loadingWin;
function showLoadingSkeleton(){
 if(!win||loadingWin)return;
 loadingWin=new BrowserWindow({parent:win,modal:false,width:440,height:292,frame:false,resizable:false,movable:false,backgroundColor:"#050505",show:false,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
 const html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:28px;background:#050505;color:#fff;font-family:Arial,sans-serif;display:grid;place-items:center}.wrap{width:100%;max-width:380px}.brand{display:flex;align-items:center;gap:12px;margin-bottom:24px}.logo{width:42px;height:42px;border-radius:13px;background:#202020;border:1px solid #444}.lines{display:grid;gap:8px}.line{height:8px;width:138px;border-radius:9px;background:#292929}.short{width:90px;height:6px;background:#1d1d1d}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.card{padding:10px;border:1px solid #303030;border-radius:16px;background:#0d0d0d;display:grid;gap:10px}.poster{height:112px;border-radius:10px;background:#1a1a1a}.wide{width:78%}.small{width:48%;height:6px;background:#1d1d1d}.shimmer{background-image:linear-gradient(100deg,#151515 25%,#292929 45%,#151515 65%);background-size:220% 100%;animation:shine 1.8s ease-in-out infinite}@keyframes shine{to{background-position:-220% 0}}@media(prefers-reduced-motion:reduce){.shimmer{animation:none}}</style></head><body><main class="wrap"><div class="brand"><div class="logo shimmer"></div><div class="lines"><div class="line shimmer"></div><div class="line short shimmer"></div></div></div><div class="grid"><section class="card"><div class="poster shimmer"></div><div class="line wide shimmer"></div><div class="line small shimmer"></div></section><section class="card"><div class="poster shimmer"></div><div class="line wide shimmer"></div><div class="line small shimmer"></div></section></div></main></body></html>';
 loadingWin.loadURL("data:text/html;charset=utf-8,"+encodeURIComponent(html));
 loadingWin.once("ready-to-show",()=>loadingWin?.show());
 loadingWin.on("closed",()=>{loadingWin=null});
}
function hideLoadingSkeleton(){if(loadingWin){loadingWin.close();loadingWin=null}}
function allowed(raw){try{const u=new URL(raw);return u.origin===ORIGIN&&u.pathname.startsWith("/PlayVault-New")}catch{return false}}
function create(){win=new BrowserWindow({width:1440,height:920,minWidth:980,minHeight:680,backgroundColor:"#050505",title:"PlayVault",webPreferences:{preload:path.join(__dirname,"preload.cjs"),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,allowRunningInsecureContent:false}});win.webContents.session.setPermissionRequestHandler((contents,permission,callback,details)=>{
 const requestingUrl=details?.requestingUrl||contents.getURL();
 if(!allowed(requestingUrl)){callback(false);return;}
 if(permission==="media"){
  if(mediaPermissionGrants.has(contents.id)){callback(true);return;}
  const mediaTypes=Array.isArray(details?.mediaTypes)?details.mediaTypes:[];
  if(mediaTypes.length&&!mediaTypes.some(type=>type==="audio"||type==="video")){callback(false);return;}
  const requested=mediaTypes.map(type=>type==="video"?"camera":type==="audio"?"microphone":type).join(" and ")||"camera and microphone";
  dialog.showMessageBox(win,{type:"question",buttons:["Allow for this session","Deny"],defaultId:1,cancelId:1,title:"PlayVault camera and microphone",message:"Allow PlayVault to use the "+requested+"?",detail:"Used only for private voice/video calls and voice or round-video messages on the official PlayVault website."}).then(({response})=>{const allow=response===0;if(allow)mediaPermissionGrants.add(contents.id);callback(allow);}).catch(()=>callback(false));
  return;
 }
 if(permission!=="geolocation"){callback(false);return;}
 dialog.showMessageBox(win,{type:"question",buttons:["Allow once","Deny"],defaultId:1,cancelId:1,title:"PlayVault location permission",message:"Allow PlayVault to access your location?",detail:"Only for this request. Your location is displayed locally and is not uploaded automatically."}).then(({response})=>callback(response===0)).catch(()=>callback(false));
});
win.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith("https://")||url.startsWith("mailto:"))shell.openExternal(url);return{action:"deny"}});
win.webContents.on("will-navigate",(e,url)=>{if(allowed(url)||url==="about:blank")return;e.preventDefault();if(url.startsWith("https://")||url.startsWith("mailto:"))shell.openExternal(url)});
win.webContents.on("did-finish-load",()=>{const script="(()=>{try{document.body.classList.add(\\u0027pv-native-desktop\\u0027);if(!document.getElementById(\\u0027pv-native-desktop-theme\\u0027)){const s=document.createElement(\\u0027style\\u0027);s.id=\\u0027pv-native-desktop-theme\\u0027;s.textContent="+JSON.stringify(APP_THEME_CSS)+";(document.head||document.documentElement).appendChild(s)}const info={version:"+JSON.stringify(APP_RELEASE_VERSION)+",versionCode:0,platform:\\u0027windows\\u0027};let tries=0;const timer=setInterval(()=>{if(typeof window.__pvSetNativeAppInfo===\\u0027function\\u0027){window.__pvSetNativeAppInfo(info);clearInterval(timer)}else if(++tries>40)clearInterval(timer)},250);if(typeof window.__pvSetNativeAppInfo===\\u0027function\\u0027)window.__pvSetNativeAppInfo(info)}catch(e){}})();";void win.webContents.executeJavaScript(script).catch(()=>{});});win.webContents.on("did-start-loading",showLoadingSkeleton);win.webContents.on("did-finish-load",()=>hideLoadingSkeleton());showLoadingSkeleton();win.loadURL(SITE);win.on("closed",()=>{hideLoadingSkeleton();mediaPermissionGrants.clear();win=null})}
app.whenReady().then(()=>{Menu.setApplicationMenu(Menu.buildFromTemplate([{label:"PlayVault",submenu:[{label:"خانه",click:()=>win?.loadURL(SITE)},{label:"مرکز همگام‌سازی",click:()=>win?.webContents.executeJavaScript("document.getElementById('pvSync')?.scrollIntoView({behavior:'smooth'});")},{type:"separator"},{role:"reload"},{role:"toggleDevTools"},{role:"quit"}]},{label:"ناوبری",submenu:[{role:"back"},{role:"forward"},{role:"reload"}]}]));create();app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)create()})});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit()});
