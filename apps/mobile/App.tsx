import React,{useCallback,useEffect,useRef,useState}from"react";
import * as Application from "expo-application";
import * as Updates from "expo-updates";
import * as Location from "expo-location";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Notifications from "expo-notifications";
import{ActivityIndicator,BackHandler,Dimensions,Keyboard,Linking,Modal,PixelRatio,Platform,Pressable,StatusBar,StyleSheet,Text,View}from"react-native";
import{SafeAreaProvider,SafeAreaView}from"react-native-safe-area-context";
import{StatusBar as ExpoStatusBar}from"expo-status-bar";
import WebView,{WebViewNavigation}from"react-native-webview";

// Winter Festival 2027 native styling is time-gated; offline WebView prefers cached content.
// Final release build uses the complete 2.5.3.12 main-branch source.
Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:true,shouldSetBadge:false})});
const SITE="https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/";
const APK_URL="https://github.com/mohamadmehradmahmoudi-rgb/PlayVault-New/releases/download/android-latest/PlayVault-Android-Release.apk";
const ORIGIN="https://mohamadmehradmahmoudi-rgb.github.io";
const APP_THEME_CSS = String.raw`
body.pv-native-app{--bg:#050505;--panel:#101010;--panel2:#0d0d0d;--line:#303030;--text:#fff;--muted:#aaa;--purple:#fff;--cyan:#fff;--pink:#fff;color-scheme:dark;background:#050505!important;color:#fff!important;overscroll-behavior-y:contain}
body.pv-native-app #pv61FxToggle,body.pv-native-app .pv61-ambient,body.pv-native-app .pv61-scanline,body.pv-native-app #pv61-cursor-glow{display:none!important}
body.pv-native-app .top{position:sticky!important;top:0!important;z-index:40!important;min-height:48px!important;padding:7px 12px!important;background:#080808!important;border-bottom:1px solid #292929!important;backdrop-filter:none!important}
body.pv-native-app .top .brand,body.pv-native-app .top .pv-nav,body.pv-native-app .top #pvSidebarToggle{display:none!important}
body.pv-native-app .top #userbar{margin-inline-start:auto!important;gap:6px!important}
body.pv-native-app main{padding:10px 12px 112px!important;min-width:0!important}
body.pv-native-app .view-pane{min-width:0!important;overflow-wrap:anywhere}
body.pv-native-app .pv30-home{width:100%!important;padding:8px 0 110px!important}
body.pv-native-app .pv30-home-hero{grid-template-columns:minmax(0,1fr)!important;gap:12px!important;min-height:0!important;padding:18px!important;border:1px solid #303030!important;border-radius:22px!important;background:linear-gradient(145deg,#121212,#080808)!important;box-shadow:none!important}
body.pv-native-app .pv30-home-hero:after{display:none!important}
body.pv-native-app .pv30-home-copy h1{font-size:clamp(29px,8vw,40px)!important;line-height:1.35!important}
body.pv-native-app .pv30-home-copy h1 span{background:none!important;color:#fff!important}
body.pv-native-app .pv30-home-copy p,body.pv-native-app .pv30-home-heading p{color:#aaa!important}
body.pv-native-app .pv30-kicker,body.pv-native-app .pv30-live-pill{color:#c8c8c8!important}
body.pv-native-app .pv30-home-orbit{min-height:158px!important;max-height:180px!important;overflow:hidden!important;filter:grayscale(1)!important}
body.pv-native-app .pv30-home-emblem{width:104px!important;height:104px!important;border-radius:28px!important;background:#171717!important;box-shadow:0 0 32px #fff1,inset 0 1px #fff2!important}
body.pv-native-app .pv30-orbit-ring{border-color:#ffffff30!important}
body.pv-native-app .pv30-orbit-chip{background:#101010!important;color:#ddd!important;border-color:#444!important}
body.pv-native-app .pv30-home-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
body.pv-native-app .pv30-home-card{min-width:0!important;min-height:132px!important;padding:13px!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:space-between!important;gap:10px!important;border:1px solid #303030!important;border-radius:17px!important;background:#101010!important;box-shadow:none!important}
body.pv-native-app .pv30-card-icon{width:42px!important;height:42px!important;flex-basis:42px!important;border-radius:13px!important;background:#1a1a1a!important;border-color:#3a3a3a!important;filter:grayscale(1)}
body.pv-native-app .pv30-card-text{gap:3px!important}
body.pv-native-app .pv30-card-text b{font-size:13px!important;color:#fff!important}
body.pv-native-app .pv30-card-text small{font-size:10px!important;color:#999!important;line-height:1.55!important}
body.pv-native-app .pv30-card-arrow{align-self:flex-end!important;color:#aaa!important}
body.pv-native-app .pv30-home-foot{background:#101010!important;border-color:#303030!important}
body.pv-native-app .pv30-home-foot>span,body.pv-native-app .pv30-home-foot small{color:#bbb!important}
body.pv-native-app .pv30-home-heading{margin:24px 2px 12px!important;align-items:center!important}
body.pv-native-app .pv30-home-heading h2{font-size:21px!important}
body.pv-native-app #games,body.pv-native-app #pvServerGames,body.pv-native-app #favGames{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
body.pv-native-app #games>.card,body.pv-native-app #pvServerGames>.card,body.pv-native-app #favGames>.card,body.pv-native-app .view-pane .panel,body.pv-native-app .view-pane .pv24-plan{min-width:0!important;border:1px solid #303030!important;border-radius:17px!important;background:#101010!important;box-shadow:none!important}
body.pv-native-app #games .cover,body.pv-native-app #pvServerGames .cover{height:auto!important;aspect-ratio:4/3!important;overflow:hidden!important}
body.pv-native-app #games .cover img,body.pv-native-app #pvServerGames .cover img{width:100%!important;height:100%!important;object-fit:cover!important}
body.pv-native-app .card-body{padding:11px!important}
body.pv-native-app .section-head{gap:10px!important;align-items:flex-start!important;flex-wrap:wrap!important}
body.pv-native-app .section-head h2{font-size:22px!important}
body.pv-native-app .view-pane .panel{padding:14px!important}
body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab){min-height:44px!important;border-radius:12px!important}
body.pv-native-app .view-pane :is(input,textarea,select){min-height:44px!important;font-size:16px!important;scroll-margin-bottom:160px!important;border-radius:12px!important;background:#0d0d0d!important;border-color:#3a3a3a!important;color:#fff!important}
body.pv-native-app .pv30-bottom-nav{display:grid!important;position:fixed!important;z-index:9995!important;left:50%!important;right:auto!important;bottom:max(8px,env(safe-area-inset-bottom))!important;transform:translateX(-50%)!important;width:calc(100% - 24px)!important;max-width:520px!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important;padding:7px!important;border:1px solid #383838!important;border-radius:20px!important;background:rgba(8,8,8,.96)!important;box-shadow:0 8px 28px #0009!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item{min-width:0!important;min-height:49px!important;padding:6px 2px!important;gap:3px!important;border-radius:13px!important;color:#aaa!important;font-size:9px!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item span{font-size:18px!important;filter:grayscale(1)}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active{background:#fff!important;color:#000!important;box-shadow:none!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active span{filter:grayscale(1)}
body.pv-native-app .pv-dock-desktop-only{display:none!important}
body.pv-native-app .modal-box,body.pv-native-app .detailbox{width:min(100% - 20px,520px)!important;max-width:520px!important;border:1px solid #444!important;border-radius:20px!important;background:#101010!important}
body.pv-native-app .pv-chat-progress{background:#111!important;border-color:#383838!important}
body.pv-native-app .pv23-dm-layout{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
body.pv-native-app .pv23-dm-layout>.panel{min-width:0!important;padding:13px!important}
body.pv-native-app .pv23-chat-head{display:flex!important;flex-wrap:wrap!important;gap:8px!important;padding-bottom:10px!important;border-bottom:1px solid #303030!important}
body.pv-native-app .pv23-chat-messages,body.pv-native-app #pv22DmMessages{max-height:calc(100dvh - 360px)!important;min-height:220px!important;overflow:auto!important;padding:10px!important;border:1px solid #303030!important;border-radius:16px!important;background:#080808!important;overscroll-behavior:contain}
body.pv-native-app .pv23-message{max-width:88%!important;padding:11px!important;margin:8px 0!important;border:1px solid #333!important;border-radius:15px!important;background:#141414!important;color:#fff!important;overflow-wrap:anywhere!important}
body.pv-native-app .pv23-message.mine{margin-inline-start:auto!important;background:#202020!important;border-color:#555!important}
body.pv-native-app .pv23-message.theirs{margin-inline-end:auto!important;background:#101010!important}
body.pv-native-app #pv22DmText{min-height:86px!important}
body.pv-native-app #pv20NotifList{display:grid!important;gap:9px!important}
body.pv-native-app #profileContent,body.pv-native-app #pv20NotifList{border-radius:16px!important}
body.pv-native-app .pv242-account-hero,body.pv-native-app .pv-plus-hero,body.pv-native-app .pv24-hero{background:#111!important;border:1px solid #333!important;box-shadow:none!important}
body.pv-native-app .pv24-plan-featured{border-color:#777!important;box-shadow:inset 0 0 0 1px #555!important}
body.pv-native-app :focus-visible{outline:2px solid #fff!important;outline-offset:2px!important}
/* Mobile-only immersive presentation and truthful data visualization */
body.pv-native-app .pv30-home-hero{perspective:900px;transform-style:preserve-3d;overflow:hidden!important}
body.pv-native-app .pv30-home-hero:before{content:"";position:absolute!important;inset:-35% -20%!important;z-index:-1!important;pointer-events:none!important;display:block!important;background:radial-gradient(ellipse at 18% 28%,rgba(255,255,255,.13),transparent 38%),radial-gradient(ellipse at 82% 72%,rgba(255,255,255,.07),transparent 42%)!important;animation:pvAppAmbient 12s ease-in-out infinite alternate!important}
body.pv-native-app .pv30-home-copy,body.pv-native-app .pv30-home-orbit{transform:translateZ(12px);will-change:transform}
body.pv-native-app .pv30-orbit-ring{animation:pvAppOrbit 18s linear infinite!important;transform-origin:center}
body.pv-native-app .pv30-home-card{position:relative!important;transform:translateZ(0);transition:transform .22s ease,border-color .22s ease,background-color .22s ease!important;overflow:hidden!important}
body.pv-native-app .pv30-home-card:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 0%,rgba(255,255,255,.055) 48%,transparent 68%);transform:translateX(-130%);transition:transform .65s ease}
body.pv-native-app .pv30-home-card:active{transform:scale(.975) translateY(1px)!important;background:#181818!important}
body.pv-native-app .pv30-home-card:active:after{transform:translateX(130%)}
body.pv-native-app .stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;margin:12px 0 24px!important;padding:0!important;border:0!important;background:transparent!important}
body.pv-native-app .stats>div{min-width:0!important;padding:13px 7px!important;border:1px solid #333!important;border-radius:15px!important;background:linear-gradient(145deg,#151515,#090909)!important;text-align:center!important}
body.pv-native-app .stats strong{font-size:clamp(16px,5vw,22px)!important;font-variant-numeric:tabular-nums!important;letter-spacing:-.4px!important}
body.pv-native-app .stats span{display:block!important;margin-top:5px!important;font-size:10px!important;line-height:1.5!important;color:#aaa!important}
body.pv-native-app .pv242-account-stats{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;width:100%!important}
body.pv-native-app .pv242-account-stats>div{min-width:0!important;padding:14px 11px!important;border:1px solid #383838!important;border-radius:15px!important;background:linear-gradient(145deg,#171717,#0a0a0a)!important;text-align:center!important;transition:transform .2s ease,border-color .2s ease!important}
body.pv-native-app .pv242-account-stats b{font-size:clamp(17px,5vw,23px)!important;font-variant-numeric:tabular-nums!important}
body.pv-native-app .pv242-account-stats span{display:block!important;margin-top:5px!important;font-size:10px!important;line-height:1.5!important;color:#aaa!important}
body.pv-native-app .view-pane :is(.progress,.progress-bar,[role=progressbar]){overflow:hidden!important;border-radius:999px!important;background:#292929!important}
body.pv-native-app .view-pane :is(.progress-bar,[role=progressbar] [aria-valuenow]){border-radius:999px!important;transition:width .5s ease!important}
@keyframes pvAppAmbient{from{transform:translate3d(-2%,0,0) scale(.96);opacity:.55}to{transform:translate3d(2%,1%,0) scale(1.05);opacity:1}}
@keyframes pvAppOrbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@media(max-width:350px){body.pv-native-app .stats{grid-template-columns:1fr!important}body.pv-native-app .pv242-account-stats{grid-template-columns:1fr!important}}
@media(prefers-reduced-motion:reduce){body.pv-native-app .pv30-home-hero:before,body.pv-native-app .pv30-orbit-ring{animation:none!important}body.pv-native-app .pv30-home-card:after{display:none!important}}

@media(max-width:380px){body.pv-native-app .pv30-home-grid{grid-template-columns:1fr!important}body.pv-native-app #games,body.pv-native-app #pvServerGames,body.pv-native-app #favGames{grid-template-columns:1fr!important}}
@media(prefers-reduced-motion:reduce){body.pv-native-app *,body.pv-native-app *:before,body.pv-native-app *:after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}

/* App-only visual polish: existing features and routes remain unchanged */
body.pv-native-app .view-pane :is(.notification,.notif-item,.pv-notification,.pv20-notification){padding:13px!important;border:1px solid #303030!important;border-radius:15px!important;background:#101010!important;box-shadow:none!important}
body.pv-native-app .view-pane :is(.profile-card,.account-card,.settings-card,.achievement-card,.community-card,.chat-card){min-width:0!important;border:1px solid #303030!important;border-radius:17px!important;background:#101010!important;box-shadow:none!important;overflow:hidden!important}
body.pv-native-app .view-pane :is(.search-row,.filters,.filter-row,.toolbar,.profile-actions){display:flex!important;flex-wrap:wrap!important;gap:8px!important;align-items:center!important}
body.pv-native-app .view-pane :is(.search-row input,.filters input,.filter-row input){flex:1 1 140px!important;min-width:0!important}
body.pv-native-app .view-pane :is(.badge,.tag,.chip,.status-pill){border:1px solid #444!important;background:#1a1a1a!important;color:#ddd!important;border-radius:999px!important}
body.pv-native-app .view-pane :is(.table-wrap,.table-container,.overflow-x-auto){max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}
body.pv-native-app .view-pane table{min-width:500px!important;border-collapse:separate!important;border-spacing:0!important}
body.pv-native-app .view-pane th{background:#181818!important;color:#eee!important}
body.pv-native-app .view-pane td,body.pv-native-app .view-pane th{border-color:#303030!important;padding:10px!important}
body.pv-native-app .view-pane :is(.empty-state,.no-results,.empty){padding:22px 14px!important;border:1px dashed #383838!important;border-radius:15px!important;color:#aaa!important;text-align:center!important}
body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab){transition:background-color .16s ease,border-color .16s ease,transform .16s ease!important}
body.pv-native-app .view-pane :is(button,.btn,.mini):active{transform:scale(.985)!important}
body.pv-native-app .view-pane :is(button.primary,.btn.primary,.btn-primary,.primary-button){background:#fff!important;color:#050505!important;border:1px solid #fff!important}
body.pv-native-app .view-pane :is(button.secondary,.btn.secondary,.btn-secondary,.outline){background:#151515!important;color:#eee!important;border:1px solid #444!important}
body.pv-native-app .view-pane :is(.modal,.modal-content,.dialog,.drawer){background:#101010!important;border:1px solid #444!important;border-radius:20px!important;color:#fff!important}
body.pv-native-app .view-pane :is(input,textarea,select):focus{border-color:#aaa!important;box-shadow:0 0 0 2px #fff1!important;outline:none!important}
body.pv-native-app .view-pane :is(.avatar,.profile-avatar){border:1px solid #444!important;object-fit:cover!important}
@media(min-width:600px){body.pv-native-app .pv30-home-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}body.pv-native-app #games,body.pv-native-app #pvServerGames,body.pv-native-app #favGames{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(max-width:359px){body.pv-native-app main{padding-inline:9px!important}body.pv-native-app .pv30-bottom-nav{width:calc(100% - 16px)!important;padding:5px!important}}

/* Cyber Future visual system: monochrome, restrained and app-only */
body.pv-native-app{background-image:radial-gradient(ellipse at 50% -18%,#252525 0%,#090909 42%,#050505 76%)!important;background-attachment:fixed!important}
body.pv-native-app .top{border-bottom-color:#3a3a3a!important;background:linear-gradient(180deg,#101010,#070707)!important}
body.pv-native-app .pv30-home-hero{position:relative!important;border-color:#555!important;background:radial-gradient(ellipse at 82% 12%,#ffffff12,transparent 42%),linear-gradient(145deg,#171717 0%,#090909 72%)!important;box-shadow:inset 0 1px #ffffff12,0 12px 30px #0008!important}
body.pv-native-app .pv30-home-hero:after{content:""!important;display:block!important;position:absolute!important;inset:10px!important;pointer-events:none!important;opacity:.34!important;background:linear-gradient(#aaa,#aaa) left top/18px 1px no-repeat,linear-gradient(#aaa,#aaa) left top/1px 18px no-repeat,linear-gradient(#aaa,#aaa) right top/18px 1px no-repeat,linear-gradient(#aaa,#aaa) right top/1px 18px no-repeat,linear-gradient(#aaa,#aaa) left bottom/18px 1px no-repeat,linear-gradient(#aaa,#aaa) left bottom/1px 18px no-repeat,linear-gradient(#aaa,#aaa) right bottom/18px 1px no-repeat,linear-gradient(#aaa,#aaa) right bottom/1px 18px no-repeat!important}
body.pv-native-app .pv30-kicker{letter-spacing:2.2px!important;text-transform:uppercase!important}
body.pv-native-app .pv30-home-card{border-color:#3c3c3c!important;background:linear-gradient(145deg,#171717,#0b0b0b)!important;box-shadow:inset 0 1px #ffffff0b,0 7px 18px #0005!important}
body.pv-native-app .pv30-home-card:active{border-color:#aaa!important;background:linear-gradient(145deg,#222,#101010)!important}
body.pv-native-app .pv30-card-icon{border-color:#555!important;background:linear-gradient(145deg,#252525,#111)!important;box-shadow:inset 0 1px #ffffff18!important}
body.pv-native-app .pv30-orbit-chip{box-shadow:0 4px 14px #0008,inset 0 1px #ffffff12!important}
body.pv-native-app .pv30-orbit-ring{border-style:dashed!important;opacity:.8!important}
body.pv-native-app .pv30-home-heading h2{letter-spacing:-.4px!important}
body.pv-native-app .pv30-home-heading h2:before{content:"";display:inline-block;width:6px;height:18px;margin-inline-end:9px;vertical-align:-2px;border-radius:4px;background:linear-gradient(180deg,#fff,#666);box-shadow:0 0 12px #fff5}
body.pv-native-app .view-pane .panel,body.pv-native-app .view-pane .pv24-plan{background:linear-gradient(145deg,#141414,#0b0b0b)!important;border-color:#3a3a3a!important;box-shadow:inset 0 1px #ffffff0a!important}
body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab){letter-spacing:.1px!important}
body.pv-native-app .pv30-bottom-nav{border-color:#555!important;background:rgba(9,9,9,.97)!important;backdrop-filter:blur(6px)!important;-webkit-backdrop-filter:blur(6px)!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active{background:linear-gradient(135deg,#fff,#d5d5d5)!important;box-shadow:0 0 16px #fff2!important}
body.pv-native-app .stats>div,body.pv-native-app .pv242-account-stats>div{position:relative!important;overflow:hidden!important}
body.pv-native-app .stats>div:before,body.pv-native-app .pv242-account-stats>div:before{content:"";position:absolute;inset:0 0 auto;height:1px;background:linear-gradient(90deg,transparent,#aaa,transparent);opacity:.45}
body.pv-native-app .view-pane :is(input,textarea,select):focus{border-color:#aaa!important;box-shadow:0 0 0 2px #ffffff12,0 0 18px #ffffff0a!important}
body.pv-native-app .pv-chat-progress{border-color:#484848!important}
@media(prefers-reduced-motion:reduce){body.pv-native-app .pv30-home-hero:before,body.pv-native-app .pv30-orbit-ring{animation:none!important}}




/* VISUAL STAGE 01 — Cyber Future: app-only monochrome foundation */
body.pv-native-app{--bg:#050505!important;--panel:#111!important;--panel2:#0b0b0b!important;--line:#343434!important;--text:#f7f7f7!important;--muted:#a3a3a3!important;background:#050505!important;color:#f7f7f7!important}
body.pv-native-app :is(.view-pane,.pv30-home){color:#f7f7f7!important}
body.pv-native-app :is(.panel,.card,.pv24-plan,.profile-card,.account-card,.settings-card,.achievement-card,.community-card,.chat-card){background:linear-gradient(145deg,#151515 0%,#0b0b0b 100%)!important;border:1px solid #353535!important;box-shadow:inset 0 1px #ffffff0a,0 8px 22px #0005!important}
body.pv-native-app .pv30-home-hero{background:radial-gradient(ellipse at 82% 10%,#ffffff13,transparent 42%),linear-gradient(145deg,#191919,#080808 76%)!important;border-color:#555!important;box-shadow:inset 0 1px #ffffff12,0 14px 34px #0009!important}
body.pv-native-app :is(.pv30-home-card,#games>.card,#pvServerGames>.card,#favGames>.card){border-color:#3b3b3b!important;background:linear-gradient(145deg,#181818,#0b0b0b)!important}
body.pv-native-app :is(.pv30-kicker,.pv30-live-pill,.eyebrow){color:#c4c4c4!important}
body.pv-native-app :is(.pv30-card-text small,.muted,.pv30-home-copy p){color:#a5a5a5!important}
body.pv-native-app :is(.pv30-home-heading h2,.section-head h2,.view-pane h2,.view-pane h3){color:#fff!important}
body.pv-native-app :is(.pv30-home-emblem,.pv30-card-icon,.pv30-orbit-chip){filter:grayscale(1)!important}
body.pv-native-app :is(.pv30-orbit-ring,.pv30-home-foot,.view-pane hr){border-color:#ffffff2b!important}
body.pv-native-app :focus-visible{outline:2px solid #eee!important;outline-offset:3px!important}


/* VISUAL STAGE 02 — floating glass navigation (mobile) */
body.pv-native-app .pv30-bottom-nav{background:rgba(12,12,12,.78)!important;border:1px solid rgba(220,220,220,.22)!important;box-shadow:0 12px 34px #000b,inset 0 1px #ffffff18!important;backdrop-filter:blur(16px) saturate(115%)!important;-webkit-backdrop-filter:blur(16px) saturate(115%)!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;color:#aaa!important;font-size:10px!important;font-weight:700!important;letter-spacing:.1px!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item span{font-size:19px!important;line-height:1!important;filter:grayscale(1)!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active{background:linear-gradient(180deg,#f8f8f8,#dcdcdc)!important;color:#080808!important;box-shadow:0 2px 12px #fff2,inset 0 1px #fff!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active span{color:#080808!important;filter:grayscale(1)!important}
@media(prefers-reduced-transparency:reduce){body.pv-native-app .pv30-bottom-nav{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#101010!important}}


/* VISUAL STAGE 03 — premium game cards and portrait artwork */
body.pv-native-app :is(#games,#pvServerGames,#favGames){align-items:stretch!important;gap:12px!important}
body.pv-native-app :is(#games>.card,#pvServerGames>.card,#favGames>.card){display:flex!important;flex-direction:column!important;min-width:0!important;overflow:hidden!important;border-radius:19px!important;border:1px solid #3c3c3c!important;background:linear-gradient(180deg,#171717,#0a0a0a)!important;box-shadow:0 9px 22px #0008,inset 0 1px #ffffff10!important;transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease!important}
body.pv-native-app :is(#games .cover,#pvServerGames .cover,#favGames .cover){position:relative!important;height:auto!important;aspect-ratio:3/4!important;overflow:hidden!important;border-radius:0!important;background:#151515!important}
body.pv-native-app :is(#games .cover img,#pvServerGames .cover img,#favGames .cover img){width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important;transition:transform .32s ease,filter .32s ease!important}
body.pv-native-app :is(#games .card-body,#pvServerGames .card-body,#favGames .card-body){display:flex!important;flex:1!important;flex-direction:column!important;gap:8px!important;padding:12px!important}
body.pv-native-app :is(#games .card-body h3,#pvServerGames .card-body h3,#favGames .card-body h3){font-size:13px!important;line-height:1.55!important;color:#fff!important}
body.pv-native-app :is(#games .card-body p,#pvServerGames .card-body p,#favGames .card-body p){font-size:10px!important;line-height:1.65!important;color:#aaa!important}
body.pv-native-app :is(#games .card-actions,#pvServerGames .card-actions,#favGames .card-actions){display:flex!important;flex-wrap:wrap!important;gap:7px!important;margin-top:auto!important}
body.pv-native-app :is(#games .card-actions button,#pvServerGames .card-actions button,#favGames .card-actions button){min-height:40px!important;flex:1 1 auto!important}
@media(hover:hover){body.pv-native-app :is(#games>.card,#pvServerGames>.card,#favGames>.card):hover{transform:translateY(-3px)!important;border-color:#777!important;box-shadow:0 15px 28px #000a,inset 0 1px #ffffff18!important}body.pv-native-app :is(#games>.card,#pvServerGames>.card,#favGames>.card):hover .cover img{transform:scale(1.035)!important}}


/* VISUAL STAGE 04 — calm live header and orbit motion */
body.pv-native-app .pv30-home-hero{isolation:isolate!important;overflow:hidden!important}
body.pv-native-app .pv30-home-hero:before{content:""!important;position:absolute!important;z-index:-1!important;inset:-28%!important;pointer-events:none!important;background:radial-gradient(ellipse at 18% 24%,#ffffff15,transparent 36%),radial-gradient(ellipse at 82% 76%,#ffffff0c,transparent 42%)!important;animation:pvNativeHeaderGlow 14s ease-in-out infinite alternate!important}
body.pv-native-app .pv30-home-orbit{position:relative!important;isolation:isolate!important}
body.pv-native-app .pv30-orbit-ring{animation:pvNativeOrbit 34s linear infinite!important;transform-origin:center!important}
body.pv-native-app .pv30-live-pill{display:inline-flex!important;align-items:center!important;gap:8px!important;padding:7px 11px!important;border:1px solid #4a4a4a!important;border-radius:999px!important;background:#101010cc!important;color:#ddd!important}
body.pv-native-app .pv30-live-pill i{background:#eee!important;box-shadow:0 0 10px #fff8!important;animation:pvNativeLivePulse 2.8s ease-in-out infinite!important}
body.pv-native-app .pv30-home-foot{border:1px solid #383838!important;background:linear-gradient(110deg,#141414,#090909)!important}
@keyframes pvNativeHeaderGlow{0%{transform:translate3d(-1.5%,0,0) scale(.98);opacity:.55}100%{transform:translate3d(1.5%,1%,0) scale(1.04);opacity:1}}
@keyframes pvNativeOrbit{to{transform:rotate(360deg)}}
@keyframes pvNativeLivePulse{0%,100%{opacity:.55;box-shadow:0 0 4px #fff4}50%{opacity:1;box-shadow:0 0 12px #fff9}}
@media(prefers-reduced-motion:reduce){body.pv-native-app .pv30-home-hero:before,body.pv-native-app .pv30-orbit-ring,body.pv-native-app .pv30-live-pill i{animation:none!important}}


/* VISUAL STAGE 05 — touch feedback, loading and success micro-interactions */
body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab,.pv61-dock-item){transform:translateZ(0)!important;transition:transform .16s ease,background-color .18s ease,border-color .18s ease,box-shadow .18s ease,opacity .18s ease!important;-webkit-tap-highlight-color:transparent!important}
body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab):active{transform:scale(.975)!important;filter:brightness(1.12)!important}
body.pv-native-app .view-pane :is(button:disabled,.btn:disabled,[aria-disabled=true]){opacity:.52!important;cursor:wait!important;filter:grayscale(1)!important}
body.pv-native-app .view-pane :is(.pv-chat-progress,.pvb-loading,.loading,[aria-busy=true]){border-color:#444!important;background:linear-gradient(110deg,#101010,#1a1a1a,#101010)!important;background-size:220% 100%!important;animation:pvNativeLoadingSweep 2.2s ease-in-out infinite!important}
body.pv-native-app .view-pane :is(.toast,.pv-toast,.alert,[role=alert],[role=status]){border:1px solid #444!important;border-radius:13px!important;background:#151515!important;color:#eee!important;box-shadow:0 10px 28px #0009!important;animation:pvNativeToastIn .2s ease-out both!important}
body.pv-native-app .view-pane :is(.success,.alert-success,[data-state=success]){border-color:#777!important;background:#171717!important;color:#fff!important}
@keyframes pvNativeLoadingSweep{0%{background-position:100% 0}100%{background-position:-120% 0}}
@keyframes pvNativeToastIn{from{opacity:0;transform:translateY(7px) scale(.99)}to{opacity:1;transform:translateY(0) scale(1)}}
@media(prefers-reduced-motion:reduce){body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab,.toast,.pv-toast,.alert,[role=alert],[role=status]){animation:none!important;transition:none!important}body.pv-native-app .view-pane :is(.pv-chat-progress,.pvb-loading,.loading,[aria-busy=true]){animation:none!important}}


/* VISUAL STAGE 07 — modern profile, badges and readable stats */
body.pv-native-app #profileContent{display:grid!important;gap:14px!important;padding:16px!important;border-radius:20px!important;background:linear-gradient(145deg,#151515,#090909)!important;border-color:#424242!important}
body.pv-native-app #profileContent :is(.profile-layout,.pv242-account-hero){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:13px!important;align-items:center!important}
body.pv-native-app #profileContent :is(.profile-avatar,.avatar,[data-profile-avatar]){width:76px!important;height:76px!important;border-radius:24px!important;border:2px solid #777!important;object-fit:cover!important;box-shadow:0 0 0 5px #ffffff0b,0 8px 20px #0008!important}
body.pv-native-app #profileContent :is(h2,h3,b,strong){color:#fff!important}
body.pv-native-app #profileContent :is(.badge,.tag,.chip,.status-pill,[class*=badge]){display:inline-flex!important;align-items:center!important;gap:5px!important;padding:6px 10px!important;border:1px solid #555!important;border-radius:999px!important;background:#1a1a1a!important;color:#eee!important;font-size:10px!important;font-weight:700!important}
body.pv-native-app #profileContent :is(.stats,.pv242-account-stats){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important;margin:10px 0!important}
body.pv-native-app #profileContent :is(.stats,.pv242-account-stats)>div{min-width:0!important;padding:13px 9px!important;border:1px solid #383838!important;border-radius:15px!important;background:linear-gradient(145deg,#1a1a1a,#0b0b0b)!important;text-align:center!important}
body.pv-native-app #profileContent :is(.stats,.pv242-account-stats) strong,body.pv-native-app #profileContent :is(.stats,.pv242-account-stats) b{font-size:clamp(17px,5vw,24px)!important;font-variant-numeric:tabular-nums!important}
body.pv-native-app #profileContent :is(.stats,.pv242-account-stats) small,body.pv-native-app #profileContent :is(.stats,.pv242-account-stats) span{display:block!important;margin-top:5px!important;color:#aaa!important;font-size:10px!important;line-height:1.5!important}
@media(min-width:600px){body.pv-native-app #profileContent :is(.profile-layout,.pv242-account-hero){grid-template-columns:minmax(0,1fr) minmax(0,2fr)!important}}


/* VISUAL STAGE 08 — modern chat and sticky composer */
body.pv-native-app .pv23-dm-layout>.panel:has(.pv-native-chat-composer){display:flex!important;flex-direction:column!important;min-height:calc(100dvh - 190px)!important;gap:9px!important}
body.pv-native-app #pv22DmMessages{flex:1 1 auto!important;min-height:220px!important;max-height:calc(100dvh - 390px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;scrollbar-width:thin!important;padding:12px!important;background:radial-gradient(ellipse at 50% 0%,#171717,#080808 70%)!important}
body.pv-native-app .pv23-message{max-width:min(88%,560px)!important;padding:12px 14px!important;border-radius:17px!important;border:1px solid #393939!important;background:linear-gradient(145deg,#191919,#101010)!important;box-shadow:0 4px 12px #0005!important;animation:pvNativeMessageIn .18s ease-out both!important}
body.pv-native-app .pv23-message.mine{border-color:#666!important;background:linear-gradient(145deg,#252525,#171717)!important}
body.pv-native-app .pv23-message.theirs{background:linear-gradient(145deg,#141414,#0b0b0b)!important}
body.pv-native-app .pv-native-chat-composer{position:sticky!important;bottom:0!important;z-index:25!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;padding:12px 0 max(10px,env(safe-area-inset-bottom))!important;border-top:1px solid #383838!important;background:linear-gradient(180deg,#0b0b0bde,#080808 18%)!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important}
body.pv-native-app .pv-native-chat-composer #pv22DmText{width:100%!important;min-height:58px!important;max-height:120px!important;resize:vertical!important;border-radius:15px!important;background:#111!important;border-color:#444!important}
body.pv-native-app .pv-native-chat-composer label{display:flex!important;align-items:center!important;justify-content:center!important;min-height:42px!important;margin:0!important;border:1px dashed #555!important;border-radius:12px!important;background:#111!important;color:#ddd!important}
body.pv-native-app .pv-native-chat-composer #pv22DmFileInfo{font-size:10px!important;color:#aaa!important}
body.pv-native-app .pv-native-chat-composer #pv22DmSendButton{min-height:46px!important;border-radius:13px!important;background:#fff!important;color:#050505!important;font-weight:900!important}
@keyframes pvNativeMessageIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){body.pv-native-app .pv23-message{animation:none!important}}


/* VISUAL STAGE 09 — consistent professional typography */
body.pv-native-app{font-family:"Vazirmatn",Tahoma,Arial,sans-serif!important;font-size:14px!important;letter-spacing:0!important;text-rendering:optimizeLegibility!important;-webkit-font-smoothing:antialiased!important}
body.pv-native-app .view-pane :is(h1,h2,h3,h4){font-family:"Vazirmatn",Tahoma,Arial,sans-serif!important;color:#f8f8f8!important;letter-spacing:-.25px!important;line-height:1.45!important;font-weight:800!important}
body.pv-native-app .view-pane h1{font-size:clamp(25px,7vw,34px)!important}
body.pv-native-app .view-pane h2{font-size:clamp(20px,5.6vw,27px)!important}
body.pv-native-app .view-pane h3{font-size:16px!important}
body.pv-native-app .view-pane :is(p,li,label,.muted,small){line-height:1.8!important}
body.pv-native-app .view-pane :is(.eyebrow,.pv30-kicker){font-size:10px!important;letter-spacing:1.3px!important;font-weight:800!important}
body.pv-native-app .view-pane :is(button,.btn,.mini,.view-tab){font-family:inherit!important;font-size:12px!important;font-weight:750!important;line-height:1.45!important}
body.pv-native-app .view-pane :is(svg,.icon,[class*=icon]){flex-shrink:0!important;vertical-align:middle!important}
body.pv-native-app .view-pane :is(.section-head,.pv30-home-heading){gap:10px!important}


/* VISUAL STAGE 10 — layered bottom sheets on mobile */
body.pv-native-app .modal{display:flex!important;align-items:flex-end!important;justify-content:center!important;padding:0!important;background:rgba(0,0,0,.76)!important;backdrop-filter:blur(7px)!important;-webkit-backdrop-filter:blur(7px)!important;z-index:10020!important}
body.pv-native-app .modal-box{position:relative!important;align-self:flex-end!important;width:min(100%,640px)!important;max-width:640px!important;max-height:min(88dvh,780px)!important;margin:0 auto!important;padding:26px 18px max(22px,env(safe-area-inset-bottom))!important;overflow-y:auto!important;border:1px solid #555!important;border-bottom:0!important;border-radius:25px 25px 0 0!important;background:linear-gradient(155deg,#191919,#090909)!important;box-shadow:0 -16px 48px #000b,inset 0 1px #ffffff18!important;animation:pvNativeSheetIn .24s cubic-bezier(.2,.8,.2,1) both!important}
body.pv-native-app .modal-box:before{content:""!important;position:absolute!important;top:9px!important;left:calc(50% - 22px)!important;width:44px!important;height:4px!important;border-radius:99px!important;background:#777!important;opacity:.8!important}
body.pv-native-app .modal-box .close{top:16px!important;left:15px!important;width:38px!important;height:38px!important;border:1px solid #444!important;border-radius:12px!important;background:#111!important;color:#fff!important}
body.pv-native-app .detailbox{width:100%!important;max-width:100%!important}
body.pv-native-app :is(.drawer,.dialog,.popover-panel){border:1px solid #4a4a4a!important;border-radius:20px!important;background:#111!important;box-shadow:0 18px 48px #000b!important}
@keyframes pvNativeSheetIn{from{opacity:.5;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){body.pv-native-app .modal-box{animation:none!important}}


/* VISUAL STAGE 11 — categorized notification center and unread states */
body.pv-native-app #pv20NotifList{display:grid!important;gap:10px!important;padding:12px!important;border:1px solid #333!important;border-radius:18px!important;background:linear-gradient(145deg,#111,#080808)!important}
body.pv-native-app #pv20NotifList .pv20-notice-row{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important;padding:14px!important;border:1px solid #333!important;border-radius:15px!important;background:linear-gradient(145deg,#171717,#0d0d0d)!important;transition:border-color .18s ease,background .18s ease!important}
body.pv-native-app #pv20NotifList .pv20-notice-row[data-read=false]{border-color:#666!important;background:linear-gradient(145deg,#202020,#101010)!important;box-shadow:inset 3px 0 #ddd!important}
body.pv-native-app #pv20NotifList .pv20-notice-row>div:first-child{display:grid!important;gap:6px!important;min-width:0!important;flex:1!important}
body.pv-native-app #pv20NotifList .pv20-notice-row b{font-size:13px!important;color:#fff!important}
body.pv-native-app #pv20NotifList .pv20-notice-row p{margin:0!important;color:#bbb!important;font-size:11px!important;line-height:1.75!important}
body.pv-native-app .pv-native-notif-category{display:inline-flex!important;justify-self:start!important;padding:4px 9px!important;border:1px solid #4b4b4b!important;border-radius:999px!important;background:#202020!important;color:#ddd!important;font-size:9px!important;font-weight:800!important}
body.pv-native-app #pv20NotifList .pv20-notice-row button{min-width:76px!important;min-height:40px!important;border:1px solid #555!important;border-radius:11px!important;background:#181818!important;color:#eee!important}
body.pv-native-app #pv20NotifCount,.pv-native-has-unread{min-width:19px!important;height:19px!important;padding:0 5px!important;border:2px solid #080808!important;border-radius:999px!important;background:#fff!important;color:#050505!important;font-size:10px!important;font-weight:900!important;box-shadow:0 0 12px #fff3!important}
body.pv-native-app .pv-bell-panel{border:1px solid #4a4a4a!important;border-radius:18px!important;background:rgba(12,12,12,.96)!important;box-shadow:0 18px 48px #000b!important;backdrop-filter:blur(16px)!important}
body.pv-native-app .pv-bell-item{border-bottom:1px solid #333!important;color:#eee!important}
body.pv-native-app #pv20NotifStatus{padding:8px 10px!important;border-radius:10px!important;background:#111!important;color:#bbb!important}
@media(max-width:420px){body.pv-native-app #pv20NotifList .pv20-notice-row{flex-direction:column!important}body.pv-native-app #pv20NotifList .pv20-notice-row button{width:100%!important}}


/* VISUAL STAGE 12 — smooth page, card and overlay transitions */
body.pv-native-app .view-pane.active{animation:pvNativePageIn .22s cubic-bezier(.2,.7,.2,1) both!important;will-change:opacity,transform!important}
body.pv-native-app :is(.pv30-home-card,#games>.card,#pvServerGames>.card,#favGames>.card){transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease,background-color .2s ease!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item{transition:background-color .18s ease,color .18s ease,transform .18s ease!important}
body.pv-native-app .view-pane :is(.panel,.modal-box,.detailbox,.pv-native-chat-composer){transition:border-color .2s ease,box-shadow .2s ease,background-color .2s ease!important}
@keyframes pvNativePageIn{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@media(prefers-reduced-motion:reduce){body.pv-native-app .view-pane.active{animation:none!important;will-change:auto!important}body.pv-native-app :is(.pv30-home-card,#games>.card,#pvServerGames>.card,#favGames>.card,.pv30-bottom-nav .pv61-dock-item,.view-pane .panel){transition:none!important}}

/* VISUAL STAGE 13 — matte black glass pill dock (native app only) */
body.pv-native-app .pv30-bottom-nav{
 display:grid!important;position:fixed!important;z-index:9995!important;
 left:50%!important;right:auto!important;bottom:max(10px,env(safe-area-inset-bottom))!important;
 transform:translateX(-50%)!important;width:calc(100% - 24px)!important;max-width:520px!important;
 grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:5px!important;
 padding:7px!important;border:1px solid rgba(255,255,255,.17)!important;
 border-radius:999px!important;background:rgba(9,9,9,.72)!important;
 box-shadow:0 12px 34px rgba(0,0,0,.62),inset 0 1px rgba(255,255,255,.10)!important;
 backdrop-filter:blur(24px) saturate(125%)!important;-webkit-backdrop-filter:blur(24px) saturate(125%)!important;
}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item{
 display:flex!important;min-width:0!important;min-height:48px!important;padding:5px 2px!important;
 flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;
 border:1px solid transparent!important;border-radius:999px!important;background:transparent!important;
 color:#aaa!important;font-size:9px!important;font-weight:700!important;letter-spacing:.1px!important;
}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item span{font-size:18px!important;line-height:1!important;filter:grayscale(1)!important}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active{
 border-color:rgba(255,255,255,.15)!important;
 background:linear-gradient(180deg,rgba(255,255,255,.19),rgba(255,255,255,.08))!important;
 color:#fff!important;box-shadow:inset 0 1px rgba(255,255,255,.12),0 2px 9px rgba(0,0,0,.22)!important;
}
body.pv-native-app .pv30-bottom-nav .pv61-dock-item.is-active span{color:#fff!important;filter:grayscale(1)!important}
@media(max-width:359px){body.pv-native-app .pv30-bottom-nav{width:calc(100% - 16px)!important;padding:6px!important;gap:3px!important}body.pv-native-app .pv30-bottom-nav .pv61-dock-item{min-height:46px!important;font-size:8px!important}}
@media(prefers-reduced-transparency:reduce){body.pv-native-app .pv30-bottom-nav{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(12,12,12,.96)!important}}

/* VISUAL STAGE 14 — floating matte black glass top panel (native app only) */
body.pv-native-app .top{
 position:sticky!important;top:6px!important;z-index:9996!important;
 width:calc(100% - 20px)!important;max-width:560px!important;min-height:48px!important;
 margin:6px auto 0!important;padding:6px 10px!important;
 border:1px solid rgba(255,255,255,.17)!important;border-radius:22px!important;
 background:rgba(9,9,9,.76)!important;
 box-shadow:0 10px 28px rgba(0,0,0,.48),inset 0 1px rgba(255,255,255,.10)!important;
 backdrop-filter:blur(22px) saturate(125%)!important;
 -webkit-backdrop-filter:blur(22px) saturate(125%)!important;
}
body.pv-native-app .top #userbar{gap:5px!important}
body.pv-native-app .top #userbar>*{max-height:36px!important}
@media(max-width:359px){body.pv-native-app .top{width:calc(100% - 14px)!important;min-height:46px!important;padding:5px 8px!important;border-radius:20px!important}}
@media(prefers-reduced-transparency:reduce){body.pv-native-app .top{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(12,12,12,.97)!important}}


/* VISUAL STAGE 15 — native group, channel and media-picker experience */
body.pv-native-app #pvGroupCommunity,
body.pv-native-app #pvBroadcastChannels,
body.pv-native-app #pv23Inbox{min-width:0!important;width:100%!important;max-width:100%!important}
body.pv-native-app .pv-group-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
body.pv-native-app .pv-group-box,
body.pv-native-app .pv-group-form,
body.pv-native-app #pvGroupDetail,
body.pv-native-app .pv-broadcast-panel,
body.pv-native-app .pv-broadcast-detail{min-width:0!important;max-width:100%!important;border:1px solid #343434!important;border-radius:18px!important;background:linear-gradient(150deg,#111,#080808)!important;box-shadow:0 8px 24px #0005!important}
body.pv-native-app .pv-group-box{padding:13px!important}
body.pv-native-app .pv-group-list{display:grid!important;gap:8px!important}
body.pv-native-app .pv-group-item{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;min-width:0!important;padding:12px!important;border:1px solid #303030!important;border-radius:14px!important;background:#141414!important}
body.pv-native-app .pv-group-item>div{min-width:0!important;display:grid!important;gap:4px!important}
body.pv-native-app .pv-group-item b{font-size:13px!important;color:#fff!important;overflow-wrap:anywhere!important}
body.pv-native-app .pv-group-item small{font-size:10px!important;color:#999!important}
body.pv-native-app .pv-group-messages{display:flex!important;flex-direction:column!important;gap:9px!important;min-height:210px!important;max-height:calc(100dvh - 330px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;padding:12px!important;margin:12px 0!important;border:1px solid #303030!important;border-radius:17px!important;background:radial-gradient(ellipse at 50% 0%,#171717,#080808 72%)!important;scrollbar-width:thin!important}
body.pv-native-app .pv-group-message{align-self:flex-start!important;width:fit-content!important;max-width:min(90%,560px)!important;margin:2px 0!important;padding:11px 13px!important;border:1px solid #393939!important;border-radius:16px 16px 16px 5px!important;background:linear-gradient(145deg,#191919,#101010)!important;color:#eee!important;box-shadow:0 4px 12px #0005!important;overflow-wrap:anywhere!important}
body.pv-native-app .pv-group-author{display:flex!important;align-items:center!important;gap:8px!important;margin-bottom:7px!important;color:#fff!important}
body.pv-native-app .pv-group-author-avatar{width:28px!important;height:28px!important;flex:0 0 28px!important;overflow:hidden!important;border-radius:50%!important;border:1px solid #484848!important;background:#222!important}
body.pv-native-app .pv-group-author-avatar img{width:100%!important;height:100%!important;object-fit:cover!important}
body.pv-native-app .pv-group-message>small{display:block!important;margin-top:7px!important;color:#999!important;font-size:9px!important;text-align:left!important}
body.pv-native-app .pv-group-send,
body.pv-native-app .pv-broadcast-compose,
body.pv-native-app .pv-broadcast-comment-form{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;padding:11px!important;border:1px solid #393939!important;border-radius:17px!important;background:rgba(12,12,12,.97)!important}
body.pv-native-app .pv-group-send{position:sticky!important;bottom:8px!important;z-index:30!important;box-shadow:0 8px 24px #0008!important}
body.pv-native-app .pv-group-send textarea,
body.pv-native-app .pv-broadcast-compose textarea,
body.pv-native-app .pv-broadcast-comment-form textarea{width:100%!important;min-height:62px!important;max-height:140px!important;padding:12px!important;border:1px solid #444!important;border-radius:14px!important;background:#101010!important;color:#fff!important;font-size:15px!important;line-height:1.7!important}
body.pv-native-app .pv-group-send input[type=file]{max-width:100%!important;font-size:11px!important;color:#aaa!important}
body.pv-native-app .pv-broadcast-search{display:flex!important;flex-wrap:wrap!important;gap:8px!important}
body.pv-native-app .pv-broadcast-search input{flex:1 1 150px!important;min-width:0!important}
body.pv-native-app .pv-broadcast-list{display:flex!important;gap:8px!important;overflow-x:auto!important;padding:6px 1px 13px!important;scroll-snap-type:x proximity!important}
body.pv-native-app .pv-broadcast-channel-chip{flex:0 0 min(220px,78vw)!important;min-height:74px!important;padding:12px!important;border:1px solid #383838!important;border-radius:15px!important;background:#141414!important;scroll-snap-align:start!important}
body.pv-native-app .pv-broadcast-channel-chip.active{border-color:#aaa!important;background:#202020!important}
body.pv-native-app .pv-broadcast-channel-head{align-items:flex-start!important;gap:9px!important;padding-bottom:12px!important;border-bottom:1px solid #333!important}
body.pv-native-app .pv-broadcast-posts{display:grid!important;gap:11px!important;margin-top:13px!important}
body.pv-native-app .pv-broadcast-post{padding:13px!important;border:1px solid #383838!important;border-radius:17px!important;background:linear-gradient(145deg,#171717,#0d0d0d)!important;box-shadow:0 5px 15px #0005!important}
body.pv-native-app .pv-broadcast-post-body{font-size:14px!important;line-height:1.9!important;color:#eee!important;overflow-wrap:anywhere!important}
body.pv-native-app .pv-broadcast-actions{display:flex!important;flex-wrap:wrap!important;gap:7px!important}
body.pv-native-app .pv-broadcast-actions button{flex:0 1 auto!important;min-height:40px!important}
body.pv-native-app .pv-broadcast-comment-list{display:grid!important;gap:8px!important}
body.pv-native-app .pv-broadcast-comment{padding:11px!important;border:1px solid #303030!important;border-radius:13px!important;background:#111!important}
body.pv-native-app .pvm-community-gif-picker{margin:9px 0!important;padding:12px!important;border:1px solid #424242!important;border-radius:16px!important;background:linear-gradient(145deg,#171717,#090909)!important;box-shadow:0 8px 20px #0007!important}
body.pv-native-app .pvm-community-gif-head{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important}
body.pv-native-app .pvm-community-gif-search{display:grid!important;grid-template-columns:76px minmax(0,1fr) auto!important;gap:7px!important}
body.pv-native-app .pvm-community-gif-search input{min-width:0!important;width:100%!important}
body.pv-native-app .pvm-community-gif-quick{display:flex!important;flex-wrap:wrap!important;gap:6px!important}
body.pv-native-app .pvm-community-gif-results{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;max-height:280px!important;overflow-y:auto!important}
body.pv-native-app .pvm-community-gif-card{min-width:0!important;min-height:92px!important;padding:0!important;overflow:hidden!important;border:1px solid #383838!important;border-radius:12px!important;background:#111!important}
body.pv-native-app .pvm-community-gif-card img{display:block!important;width:100%!important;height:100px!important;object-fit:cover!important}
body.pv-native-app .pvm-inline-gif img{max-width:min(260px,100%)!important;max-height:220px!important;border:1px solid #333!important;border-radius:13px!important}
body.pv-native-app .pv23-dm-layout #pv23Inbox{display:grid!important;gap:8px!important;min-width:0!important}
body.pv-native-app .pv23-dm-layout #pv23Inbox :is(button,[role=button]){min-width:0!important;max-width:100%!important;text-align:start!important;overflow-wrap:anywhere!important;border:1px solid #343434!important;border-radius:14px!important;background:#111!important}
@media(min-width:720px){
 body.pv-native-app .pv-group-grid{grid-template-columns:minmax(220px,.78fr) minmax(0,1.5fr)!important}
 body.pv-native-app .pv-group-messages{max-height:560px!important}
 body.pv-native-app .pvm-community-gif-results{grid-template-columns:repeat(3,minmax(0,1fr))!important}
}
@media(max-width:360px){
 body.pv-native-app .pv-group-item{align-items:flex-start!important;flex-direction:column!important}
 body.pv-native-app .pvm-community-gif-search{grid-template-columns:1fr!important}
 body.pv-native-app .pv-broadcast-search>*{width:100%!important}
}

/* Telegram-style private messenger layout shared by Android and iOS WebViews. */
body.pv-native-app #dm .pv23-dm-layout{display:block!important}
body.pv-native-app #dm .pv-dm-inbox-panel{min-height:0!important;max-height:calc(100dvh - 150px)!important;overflow:auto!important;border:0!important;border-radius:0!important;background:#080808!important}
body.pv-native-app #dm .pv23-dm-layout>.panel:last-child{display:none!important}
body.pv-native-app #dm.pv-dm-chat-open .pv-dm-inbox-panel,
body.pv-native-app #dm.pv-dm-conversation-open .pv-dm-inbox-panel{display:none!important}
body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child,
body.pv-native-app #dm.pv-dm-conversation-open .pv23-dm-layout>.panel:last-child{display:flex!important;flex-direction:column!important;height:calc(100dvh - 118px)!important;min-height:calc(100dvh - 118px)!important;max-height:none!important;overflow:hidden!important;padding:8px!important;border:0!important;border-radius:0!important;background:#080808!important}
body.pv-native-app #dm .pv23-inbox{display:flex!important;flex-direction:column!important;gap:4px!important;max-height:none!important;overflow:visible!important}
body.pv-native-app #dm .pv23-inbox button{display:flex!important;align-items:center!important;min-height:72px!important;padding:9px 8px!important;border:0!important;border-bottom:1px solid #222!important;border-radius:0!important;background:#090909!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-avatar{width:48px!important;height:48px!important;flex:0 0 48px!important;border-radius:50%!important;overflow:hidden!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-avatar img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-copy{display:flex!important;flex:1!important;min-width:0!important;flex-direction:column!important;gap:4px!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-top,
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-bottom{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;width:100%!important;min-width:0!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-top b{font-size:14px!important;color:#f5f5f5!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-top time{font-size:10px!important;color:#888!important}
body.pv-native-app #dm .pv23-inbox button .pv-dm-chat-bottom small{font-size:11px!important;color:#999!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important}
body.pv-native-app #dm .pv-dm-unread-badge{display:inline-grid!important;place-items:center!important;min-width:20px!important;height:20px!important;padding:0 6px!important;border-radius:99px!important;background:#e8e8e8!important;color:#111!important;font-weight:800!important}
body.pv-native-app #dm.pv-dm-chat-open .pv23-chat-messages,
body.pv-native-app #dm.pv-dm-conversation-open .pv23-chat-messages{flex:1 1 auto!important;min-height:80px!important;max-height:none!important;overflow:auto!important}
body.pv-native-app #dm .pv-dm-composer{position:sticky!important;bottom:0!important;padding:8px!important;background:#090909!important;border-top:1px solid #252525!important}
body.pv-native-app #dm .pv23-chat-head{position:sticky!important;top:0!important;z-index:5!important;min-height:58px!important;background:#111!important}
body.pv-native-app #dm .pv-dm-top-tools{display:flex!important;overflow-x:auto!important;flex-wrap:nowrap!important;max-width:100%!important;padding:6px 0!important}
body.pv-native-app #dm .pv-dm-top-tools .mini{flex:0 0 auto!important}
body.pv-native-app #dm .pv-dm-format-tools{display:flex!important;overflow-x:auto!important;flex-wrap:nowrap!important}
body.pv-native-app #dm .pv-dm-format-tools .mini{flex:0 0 auto!important}
@media(max-width:760px){body.pv-native-app #dm .section-head{display:none!important}}
/* v2.5.3.1: edge-to-edge private conversation on compact native screens. */
/* Release build trigger: native shell stays on the existing runtime contract. */
@media(max-width:760px){body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child,body.pv-native-app #dm.pv-dm-conversation-open .pv23-dm-layout>.panel:last-child{position:fixed!important;inset:0!important;z-index:9990!important;width:100vw!important;height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:env(safe-area-inset-top) 10px env(safe-area-inset-bottom)!important;border:0!important;border-radius:0!important;box-sizing:border-box!important}body.pv-native-app #dm.pv-dm-chat-open .pv23-chat-messages,body.pv-native-app #dm.pv-dm-conversation-open .pv23-chat-messages{flex:1 1 auto!important;min-height:0!important;max-height:none!important}}

/* V30.9.2.013 — fix native WebView chat layout cascade.
   The previous grid !important rule kept the peer list beside the chat on phones,
   overriding the website's full-screen flex layout and causing overlapping panels. */
@media(max-width:850px){
 body.pv-native-app #dm.pv-dm-chat-open{
  position:fixed!important;inset:0!important;z-index:10020!important;
  width:100vw!important;height:100dvh!important;max-height:100dvh!important;
  min-width:0!important;max-width:100vw!important;margin:0!important;
  padding:8px!important;overflow:hidden!important;box-sizing:border-box!important;
  display:block!important;background:#050505!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout{
  display:flex!important;flex:1 1 auto!important;flex-direction:column!important;
  width:100%!important;height:100%!important;max-height:100%!important;
  min-width:0!important;min-height:0!important;gap:0!important;overflow:hidden!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout>.panel:first-child{
  display:none!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{
  position:relative!important;inset:auto!important;
  display:flex!important;flex:1 1 auto!important;flex-direction:column!important;
  width:100%!important;height:100%!important;max-height:100%!important;
  min-width:0!important;min-height:0!important;overflow:hidden!important;
  padding:8px!important;margin:0!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open .pv23-chat-head{
  display:flex!important;flex:0 0 auto!important;flex-wrap:wrap!important;
  align-items:center!important;gap:7px!important;min-width:0!important;max-width:100%!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open .pv23-chat-messages,
 body.pv-native-app #dm.pv-dm-chat-open #pv22DmMessages{
  display:flex!important;flex:1 1 auto!important;flex-direction:column!important;
  min-width:0!important;min-height:0!important;max-height:none!important;
  width:100%!important;overflow-x:hidden!important;overflow-y:auto!important;
  overscroll-behavior:contain!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer,
 body.pv-native-app #dm.pv-dm-chat-open .pv-native-chat-composer{
  position:relative!important;inset:auto!important;z-index:25!important;
  display:grid!important;flex:0 0 auto!important;min-width:0!important;
  width:100%!important;max-width:100%!important;margin:0!important;
  box-sizing:border-box!important;overflow:visible!important;
  padding:8px 4px max(8px,env(safe-area-inset-bottom))!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer textarea,
 body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer input,
 body.pv-native-app #dm.pv-dm-chat-open .pv-native-chat-composer textarea{
  min-width:0!important;width:100%!important;max-width:100%!important;
  box-sizing:border-box!important;overflow-wrap:anywhere!important;
 }
}
body.pv-native-app .view-pane :is(.section-head,.pv30-home-heading,.pv23-chat-head,.pv-group-head,.pv-broadcast-head){
 min-width:0!important;max-width:100%!important;flex-wrap:wrap!important;gap:9px!important;
}
body.pv-native-app .view-pane :is(h1,h2,h3,p,small,label,a,button){
 min-width:0;max-width:100%;overflow-wrap:anywhere;
}
body.pv-native-app .view-pane :is(.card,.panel,article,section,form,fieldset){
 min-width:0;max-width:100%;box-sizing:border-box;
}


/* V30.9.2.014: compact DM toolbar and preserve a scrollable message history in WebView. */
body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:end!important;max-height:42dvh!important;overflow-y:auto!important;min-height:0!important}
body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;width:100%!important;height:42px!important;max-height:42px!important;min-height:42px!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;margin:0!important;padding:2px 0!important;scrollbar-width:none!important}
body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools>.mini{flex:0 0 auto!important;white-space:nowrap!important;min-height:34px!important;padding:6px 9px!important}
body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer #pv22DmText{min-height:48px!important;height:72px!important;max-height:96px!important;resize:vertical!important}
body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer label:has(#pv22DmFiles),body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer label:has(#pv22DmSilent){min-height:36px!important;margin:0!important}
body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer [hidden]{display:none!important}
@media(max-width:850px){
 body.pv-native-app #dm.pv-dm-chat-open{inset:0!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;padding:0!important;box-sizing:border-box!important}
 body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout{height:100%!important;max-height:100%!important;min-height:0!important}
 body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout>.panel:last-child{height:100%!important;max-height:100%!important;min-height:0!important;padding:8px!important}
 body.pv-native-app #dm.pv-dm-chat-open .pv23-chat-messages{flex:1 1 0!important;min-height:80px!important;max-height:none!important}
}

/* V30.9.2.014 — native composer bounds and minimum readable history area. */
@media(max-width:850px){
 body.pv-native-app #dm.pv-dm-chat-open .pv23-chat-messages{
  flex:1 1 0%!important;min-height:120px!important;max-height:none!important;
  overflow-y:auto!important;overflow-x:hidden!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer{
  max-height:44dvh!important;overflow-y:auto!important;overscroll-behavior:contain!important;
 }
 body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer [hidden]{display:none!important}
 body.pv-native-app #dm.pv-dm-chat-open #pvDmComposer .pv-dm-format-tools-wrap{grid-column:1/-1!important;min-width:0!important}
}
/* V30.9.2.015 — keep fixed workspaces stable and prevent collapsed disclosure content leaking into adjacent panels. */
body.pv-native-app #dm.pv-dm-chat-open.view-pane.active,
body.pv-native-app #pv23Admin.view-pane.active{
 animation:none!important;transition:none!important;transform:none!important;
 filter:none!important;will-change:auto!important;
}
body.pv-native-app:has(#pv23Admin.active)>main{z-index:1301!important}
body.pv-native-app:has(#pv23Admin.active) .pv30-bottom-nav{display:none!important}
body.pv-native-app details:not([open])>:not(summary){display:none!important}


/* V30.9.2.017 — restore native login document scrolling and the six-action mobile dock. */
@media(max-width:850px){
 html,body{height:auto!important;min-height:100%!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important}
 body.pv-native-app:not(.pv-authenticated)>main{
  position:relative!important;inset:auto!important;height:auto!important;
  min-height:100dvh!important;overflow:visible!important;overflow-y:visible!important;
 }
 body.pv-native-app:not(.pv-authenticated)>main>#login{
  position:relative!important;inset:auto!important;height:auto!important;
  min-height:100dvh!important;overflow:visible!important;overflow-y:visible!important;
  touch-action:pan-y!important;
 }
}
body.pv-native-app .pv30-bottom-nav{grid-template-columns:repeat(6,minmax(0,1fr))!important}
body.pv-native-app .pv30-bottom-nav .pv-dock-desktop-only[data-target="dm"]{display:flex!important}
body.pv-native-app .pv30-bottom-nav .pv-dock-desktop-only[data-target="plus"],
body.pv-native-app .pv30-bottom-nav #pv61AdminDockItem{display:none!important}
/* Winter Festival 2027 — native WebView-only presentation, automatically expires at Jan 4. */
body.pv-native-app.pv-native-winter{background-color:#07090d!important;background-image:radial-gradient(ellipse at 12% 0%,rgba(118,145,168,.17),transparent 38%),radial-gradient(ellipse at 92% 18%,rgba(132,91,101,.13),transparent 34%),linear-gradient(180deg,#080b10,#050608 72%)!important}
body.pv-native-app.pv-native-winter .top,body.pv-native-app.pv-native-winter .pv30-bottom-nav,body.pv-native-app.pv-native-winter .pv-language,body.pv-native-app.pv-native-winter .pv-bell-panel{background:linear-gradient(145deg,#121a23f5,#090d13f5)!important;border-color:#637789!important;box-shadow:0 8px 24px #0008,inset 0 1px #dceeff18!important}
body.pv-native-app.pv-native-winter .pv30-home-hero,body.pv-native-app.pv-native-winter .pv30-home-card,body.pv-native-app.pv-native-winter .pv30-home-foot,body.pv-native-app.pv-native-winter .card,body.pv-native-app.pv-native-winter .panel,body.pv-native-app.pv-native-winter .about,body.pv-native-app.pv-native-winter .pv24-plan,body.pv-native-app.pv-native-winter .modal-box,body.pv-native-app.pv-native-winter .pv-login-form,body.pv-native-app.pv-native-winter .pv-login-screen{background:linear-gradient(145deg,#17212b,#0b1017 76%)!important;border-color:#71869a!important;box-shadow:0 12px 30px #0007,inset 0 1px #fff2!important}
body.pv-native-app.pv-native-winter :is(h1,h2,h3,.pv30-kicker,.pv30-card-text b,.pv-version-label){font-family:Vazirmatn,"Trebuchet MS",Tahoma,sans-serif!important;text-shadow:0 1px 14px #dceeff18}
body.pv-native-app.pv-native-winter :is(button,.btn,input,textarea,select,.pv-chat-input,.pv23-chat-composer){border-color:#657b90!important}
body.pv-native-app.pv-native-winter :is(.pv23-message,.pv2644-chat-row .pv2644-chat-body,.pv20-notice-row,.pv-chat-message){border:1px solid #61778b!important;border-radius:16px 16px 5px 16px!important;background:linear-gradient(145deg,#1c2b38,#101820)!important;box-shadow:inset 0 1px #fff2,0 5px 15px #0004!important}
body.pv-native-app.pv-native-winter :is(.pv23-message.mine,.pv-chat-message.mine){background:linear-gradient(145deg,#34495a,#192b38)!important;border-color:#a0b7c9!important}
body.pv-native-app.pv-native-winter :is(.pv23-message.theirs,.pv-chat-message.theirs){background:linear-gradient(145deg,#251c24,#151116)!important;border-color:#866c79!important}
body.pv-native-app.pv-native-winter :is(.pv30-home-emblem,.pv30-card-icon,.pv30-home-foot>span){border-color:#8da4b7!important;box-shadow:0 0 25px #b6d8f01c,inset 0 1px #fff3!important}
@media(prefers-reduced-motion:reduce){body.pv-native-app.pv-native-winter *{scroll-behavior:auto!important;transition:none!important}}

`;
const APP_THEME_SCRIPT = `(function(){try{document.documentElement.classList.add(\'pv-native-app\');if(document.body)document.body.classList.add(\'pv-native-app\');var winterStart=Date.parse('2027-01-01T00:00:00+03:30'),winterEnd=Date.parse('2027-01-04T00:00:00+03:30');var syncWinter=function(){var active=Date.now()>=winterStart&&Date.now()<winterEnd;document.documentElement.classList.toggle('pv-native-winter',active);if(document.body)document.body.classList.toggle('pv-native-winter',active);};syncWinter();if(Date.now()<winterEnd){setTimeout(syncWinter,Math.max(0,winterEnd-Date.now()+25));}var css=${JSON.stringify(APP_THEME_CSS)};var add=function(){if(!document.body)return;document.body.classList.add(\'pv-native-app\');syncWinter();if(!document.getElementById(\'pv-native-app-theme\')){var s=document.createElement(\'style\');s.id=\'pv-native-app-theme\';s.textContent=css;(document.head||document.documentElement).appendChild(s)}};add();document.addEventListener(\'DOMContentLoaded\',add,{once:true});var mountChatComposer=function(){var t=document.getElementById("pv22DmText");if(!t||t.parentElement?.classList.contains("pv-native-chat-composer"))return;var p=t.parentElement;if(!p)return;var wrap=document.createElement("div");wrap.className="pv-native-chat-composer";p.insertBefore(wrap,t);var n=t,guard=0;while(n&&guard++<8){var next=n.nextElementSibling;wrap.appendChild(n);if(n.id==="pv22DmMsg")break;n=next}};mountChatComposer();var decorateNotifications=function(){try{var list=document.getElementById("pv20NotifList");if(!list)return;var items=typeof window.pv20Notifs==="function"?window.pv20Notifs():[];Array.prototype.forEach.call(list.querySelectorAll(".pv20-notice-row"),function(row,index){var item=items[index]||{};row.setAttribute("data-read",item.read?"true":"false");row.setAttribute("data-category",String(item.type||"system"));var content=row.firstElementChild;if(!content)return;var chip=content.querySelector(".pv-native-notif-category");if(!chip){chip=document.createElement("span");chip.className="pv-native-notif-category";content.insertBefore(chip,content.firstChild)}var type=String(item.type||"system").toLowerCase();chip.textContent=type==="message"?"پیام":type==="community"?"انجمن":type==="update"?"به‌روزرسانی":type==="security"?"امنیتی":"سیستم";});var count=document.getElementById("pv20NotifCount");if(count){count.classList.toggle("pv-native-has-unread",Number(count.textContent||0)>0)}}catch(e){}};var bindNotifList=function(){var list=document.getElementById("pv20NotifList");if(!list||list.dataset.pvNativeObserved)return;list.dataset.pvNativeObserved="1";var observer=new MutationObserver(function(){decorateNotifications()});observer.observe(list,{childList:true,subtree:true});decorateNotifications()};var nativeMutationQueued=false;var nativeDomObserver=new MutationObserver(function(){if(nativeMutationQueued)return;nativeMutationQueued=true;requestAnimationFrame(function(){nativeMutationQueued=false;mountChatComposer();bindNotifList()})});nativeDomObserver.observe(document.documentElement,{childList:true,subtree:true});bindNotifList();var activeField=null;var reveal=function(el){if(!el)return;activeField=el;try{el.style.scrollMarginBottom="150px";if(!el.getAttribute("aria-label")&&!el.labels?.length){var hint=el.getAttribute("placeholder")||el.getAttribute("name");if(hint)el.setAttribute("aria-label",hint)}}catch(e){}setTimeout(function(){try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){}},320)};document.addEventListener("focusin",function(e){var el=e.target;if(el&&el.matches&&el.matches("input,textarea,select,[contenteditable=true]"))reveal(el)},true);document.addEventListener("focusout",function(e){if(e.target===activeField)activeField=null},true);if(window.visualViewport){window.visualViewport.addEventListener("resize",function(){if(activeField)setTimeout(function(){reveal(activeField)},80)})}}catch(e){}})();true;`;

const BRIDGE=`(function(){if(window.__pvBridge)return true;window.__pvBridge=true;var send=function(x){try{window.ReactNativeWebView.postMessage(JSON.stringify(x))}catch(e){}};var read=function(){try{var getClient=window.__pvGetSupabaseClient;var c=typeof getClient==="function"?getClient():null;if(!c||!c.auth)throw new Error("Supabase client unavailable");c.auth.getSession().then(function(r){var s=r.data&&r.data.session;send({type:"auth",ok:!!s,email:s&&s.user.email||"",uid:s&&s.user.id||"",accessToken:s&&s.access_token||""})}).catch(function(e){send({type:"auth",ok:false,error:String(e.message||e)})})}catch(e){send({type:"auth",ok:false,error:String(e.message||e)})}};try{var getClient=window.__pvGetSupabaseClient;var authClient=typeof getClient==="function"?getClient():null;if(authClient&&authClient.auth&&authClient.auth.onAuthStateChange)authClient.auth.onAuthStateChange(function(_event,session){var user=session&&session.user;send({type:"auth",ok:!!session,email:user&&user.email||"",uid:user&&user.id||"",accessToken:session&&session.access_token||""})})}catch(e){}document.addEventListener("click",function(e){var el=e.target;var card=el&&el.closest?el.closest(".pv-app-download-android"):null;if(!card||card.getAttribute("data-pv-app-action")!=="UPDATE")return;e.preventDefault();e.stopImmediatePropagation();send({type:"ota-open"});},true);window.__pvReadAuth=read;setTimeout(read,900);return true})();true;`;
export default function App(){
 const ref=useRef<WebView>(null);const[tab,setTab]=useState<"site"|"sync">("site");const[loading,setLoading]=useState(true);const[progress,setProgress]=useState(0);const[connectionError,setConnectionError]=useState(false);const[retryingConnection,setRetryingConnection]=useState(false);const[networkStatus,setNetworkStatus]=useState("checking");const[back,setBack]=useState(false);const[account,setAccount]=useState<{ok:boolean,email:string,uid:string}>({ok:false,email:"",uid:""});const[sessionToken,setSessionToken]=useState("");const[status,setStatus]=useState("برای بررسی، ابتدا در سایت وارد حساب خود شو.");const[busy,setBusy]=useState(false);type UpdatePrompt={kind:"ota"|"apk";version:string;apkUrl:string|null;versionCode:number|null;apkMd5:string|null;apkSizeBytes:number|null};const[updatePrompt,setUpdatePrompt]=useState<UpdatePrompt|null>(null);const[updateActionBusy,setUpdateActionBusy]=useState(false);const[apkDownloadProgress,setApkDownloadProgress]=useState(0);const[apkDownloadError,setApkDownloadError]=useState("");const installedVersion=Application.nativeApplicationVersion||"0.0.0";const installedCode=Number(Application.nativeBuildVersion||0);const winterEnd=Date.parse("2027-01-04T00:00:00+03:30");const[winterActive,setWinterActive]=useState(()=>Date.now()<winterEnd&&Date.now()>=Date.parse("2027-01-01T00:00:00+03:30"));useEffect(()=>{const update=()=>setWinterActive(Date.now()<winterEnd&&Date.now()>=Date.parse("2027-01-01T00:00:00+03:30"));update();const timer=setInterval(update,30000);return()=>clearInterval(timer)},[]);
 const[otaState,setOtaState]=useState<"checking"|"current"|"downloading"|"ready"|"unavailable">("checking");const[otaMessage,setOtaMessage]=useState("در حال بررسی به‌روزرسانی کم‌حجم…");const[otaBusy,setOtaBusy]=useState(false);const[otaReady,setOtaReady]=useState(false);const otaReadyRef=useRef(false);const[otaPanelOpen,setOtaPanelOpen]=useState(false);
 const checkOtaUpdate=useCallback(async(autoApply=false)=>{if(!Updates.isEnabled||__DEV__){setOtaState("unavailable");setOtaMessage("OTA در این نسخه فعال نیست؛ برای تغییرات native باید APK کامل نصب شود.");return;}setOtaBusy(true);setOtaState("checking");setOtaMessage("در حال بررسی نسخه کم‌حجم…");try{if(autoApply&&otaReadyRef.current){setOtaState("ready");setOtaMessage("آپدیت کم‌حجم از قبل دریافت شده؛ در حال اعمال خودکار…");await Updates.reloadAsync();return;}const result=await Updates.checkForUpdateAsync();if(!result.isAvailable){otaReadyRef.current=false;setOtaReady(false);setOtaState("current");setOtaMessage("نسخه سازگار OTA موجود نیست؛ اگر نسخه native جدید باشد، APK کامل لازم است.");return;}setOtaState("downloading");setOtaMessage("آپدیت کم‌حجم پیدا شد؛ فقط فایل‌های لازم دریافت می‌شوند…");const fetched=await Updates.fetchUpdateAsync();if(fetched.isNew){otaReadyRef.current=true;setOtaReady(true);setOtaState("ready");setOtaMessage(autoApply?"آپدیت دریافت شد؛ در حال اعمال خودکار…":"آپدیت کم‌حجم آماده است؛ برای اعمال، دکمه را بزن.");if(autoApply)await Updates.reloadAsync();}else{otaReadyRef.current=false;setOtaReady(false);setOtaState("current");setOtaMessage("نسخه جدیدی برای دریافت باقی نمانده است.");}}catch(error){otaReadyRef.current=false;setOtaState("unavailable");setOtaReady(false);setOtaMessage("OTA در دسترس نبود یا با نسخه native سازگار نبود؛ برای این نسخه از APK کامل استفاده کن.");}finally{setOtaBusy(false);}},[]);

 const applyOtaUpdate=useCallback(()=>{if(!otaReady)return;setOtaBusy(true);void Updates.reloadAsync().catch(()=>{setOtaBusy(false);setOtaMessage("اعمال OTA ناموفق بود؛ برنامه را ببند و دوباره باز کن یا بعداً تلاش کن.");})},[otaReady]);
 const checkAvailableUpdate=useCallback(async()=>{
  if(Platform.OS==="web")return;
  let apk:{version:string;versionCode:number;apkUrl:string;md5:string;sizeBytes:number}|null=null;
  if(Platform.OS==="android"){
   try{
    const response=await fetch(SITE+"android-update.json?check="+Date.now(),{cache:"no-store"});
    if(response.ok){
     const data=await response.json();
     const valid=data.platform==="android"&&data.packageName==="com.playvault.mobile"&&data.apkUrl===APK_URL&&data.available===true&&typeof data.sha256==="string"&&/^[a-f0-9]{64}$/i.test(data.sha256)&&typeof data.md5==="string"&&/^[a-f0-9]{32}$/i.test(data.md5)&&Number.isSafeInteger(data.sizeBytes)&&Number(data.sizeBytes)>1024*1024;
     if(valid&&Number(data.versionCode)>installedCode)apk={version:String(data.version||"نسخه جدید"),versionCode:Number(data.versionCode),apkUrl:data.apkUrl,md5:data.md5.toLowerCase(),sizeBytes:Number(data.sizeBytes)};
    }
   }catch{}
  }
  // Native APK updates take priority: OTA cannot replace native code.
  if(apk){
   setUpdatePrompt({kind:"apk",version:apk.version,apkUrl:apk.apkUrl,versionCode:apk.versionCode,apkMd5:apk.md5,apkSizeBytes:apk.sizeBytes});
   return;
  }
  let otaAvailable=false;
  if(Updates.isEnabled&&!__DEV__){try{const result=await Updates.checkForUpdateAsync();otaAvailable=!!result.isAvailable;}catch{}}
  if(otaAvailable)setUpdatePrompt({kind:"ota",version:"به‌روزرسانی کم‌حجم",apkUrl:null,versionCode:null,apkMd5:null,apkSizeBytes:null});
  else setUpdatePrompt(null);
 },[installedCode]);
 useEffect(()=>{
  void checkAvailableUpdate();
  const timer=setInterval(()=>{void checkAvailableUpdate()},600000);
  return()=>clearInterval(timer);
 },[checkAvailableUpdate]);

 useEffect(()=>{
  if(!account.ok||!sessionToken||Platform.OS==="web")return;
  let cancelled=false;
  const register=async()=>{
   if(Platform.OS==="android")await Notifications.setNotificationChannelAsync("playvault-updates",{name:"به‌روزرسانی‌های PlayVault",importance:Notifications.AndroidImportance.HIGH,sound:"default",vibrationPattern:[0,250,150,250],lightColor:"#FFFFFF"});
   let permission=await Notifications.getPermissionsAsync();
   if(permission.status!=="granted")permission=await Notifications.requestPermissionsAsync();
   if(permission.status!=="granted")return;
   const token=(await Notifications.getExpoPushTokenAsync({projectId:"01416618-2c25-411d-a80c-a8762eeacce7"})).data;
   if(cancelled)return;
   await fetch("https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/playvault-push-register",{method:"POST",headers:{"Authorization":"Bearer "+sessionToken,"Content-Type":"application/json"},body:JSON.stringify({action:"register",token,platform:Platform.OS})});
  };
  void register().catch(()=>{});
  return()=>{cancelled=true;};
 },[account.ok,account.uid,sessionToken]);

 useEffect(()=>{
  const openUpdate=()=>{setTab("site");setOtaPanelOpen(true);void checkAvailableUpdate();};
  const subscription=Notifications.addNotificationResponseReceivedListener(response=>{
   const data=response.notification.request.content.data as {type?:string};
   if(data?.type==="app_update")openUpdate();
  });
  void Notifications.getLastNotificationResponseAsync().then(response=>{
   const data=response?.notification.request.content.data as {type?:string}|undefined;
   if(data?.type==="app_update"){openUpdate();void Notifications.clearLastNotificationResponseAsync();}
  }).catch(()=>{});
  return()=>subscription.remove();
 },[checkAvailableUpdate]);
 const acceptUpdatePrompt=useCallback(async()=>{
  if(!updatePrompt||updateActionBusy)return;
  setUpdateActionBusy(true);
  try{
   if(updatePrompt.kind==="ota"){
    if(!Updates.isEnabled||__DEV__)throw new Error("OTA is not enabled");
    const fetched=await Updates.fetchUpdateAsync();
    if(fetched.isNew){await Updates.reloadAsync();return;}
    setStatus("به‌روزرسانی کم‌حجم جدیدی دریافت نشد؛ نسخه فعلی بدون تغییر ماند.");
    setUpdatePrompt(null);
    return;
   }
   if(Platform.OS!=="android"||!updatePrompt.apkUrl||!updatePrompt.apkMd5||!updatePrompt.apkSizeBytes)throw new Error("APK update metadata is incomplete");
   setApkDownloadProgress(0);
   setApkDownloadError("");
   setStatus("در حال دانلود فایل نصب PlayVault؛ درصد دریافت را دنبال کن…");
   const baseDirectory=FileSystem.cacheDirectory||FileSystem.documentDirectory;
   if(!baseDirectory)throw new Error("NO_WRITABLE_DIRECTORY");
   const targetUri=baseDirectory+"playvault-update-"+updatePrompt.versionCode+".apk";
   const previous=await FileSystem.getInfoAsync(targetUri);
   if(previous.exists)await FileSystem.deleteAsync(targetUri,{idempotent:true});
   let stallTimer:ReturnType<typeof setTimeout>|undefined;
   let download:ReturnType<typeof FileSystem.createDownloadResumable>;
   const timedOut=new Promise<never>((_resolve,reject)=>{
    stallTimer=setTimeout(()=>{
     void download.cancelAsync().catch(()=>{});
     reject(new Error("DOWNLOAD_TIMEOUT_5_MIN"));
    },300000);
   });
   download=FileSystem.createDownloadResumable(
    updatePrompt.apkUrl,
    targetUri,
    {headers:{"Cache-Control":"no-cache"}},
    progress=>{
     const total=progress.totalBytesExpectedToWrite;
     if(total>0)setApkDownloadProgress(Math.max(0,Math.min(100,Math.floor(progress.totalBytesWritten/total*100))));
    }
   );
   let downloaded:Awaited<ReturnType<typeof download.downloadAsync>>;
   try{
    downloaded=await Promise.race([download.downloadAsync(),timedOut]);
   }finally{
    if(stallTimer)clearTimeout(stallTimer);
   }
   if(!downloaded)throw new Error("DOWNLOAD_CANCELLED");
   if(downloaded.status!==200)throw new Error("HTTP_"+downloaded.status);
   setApkDownloadProgress(100);
   const info=await FileSystem.getInfoAsync(downloaded.uri,{md5:true});
   if(!info.exists||info.size!==updatePrompt.apkSizeBytes)throw new Error("APK_SIZE_MISMATCH");
   if(!info.md5||info.md5.toLowerCase()!==updatePrompt.apkMd5)throw new Error("APK_CHECKSUM_MISMATCH");
   const contentUri=await FileSystem.getContentUriAsync(downloaded.uri);
   await IntentLauncher.startActivityAsync("android.intent.action.INSTALL_PACKAGE",{data:contentUri,type:"application/vnd.android.package-archive",flags:1});
   setStatus("فایل نصب دانلود و بررسی شد؛ پنجره رسمی نصب اندروید باز شد. نصب را در همان پنجره تأیید کن. اگر اندروید اجازه خواست، اجازه نصب برای PlayVault را فعال کن.");
   setUpdatePrompt(null);
  }catch(error){
   const code=String((error as Error)?.message||"UNKNOWN_UPDATE_ERROR");
   const reason=code==="DOWNLOAD_TIMEOUT_5_MIN"?"دانلود در بازه پنج دقیقه کامل نشد و به‌صورت امن متوقف شد. احتمالاً سرعت اینترنت پایین است یا سرور دانلود کند پاسخ می‌دهد؛ اتصال را بررسی کن و دوباره تلاش کن.":code==="APK_SIZE_MISMATCH"?"حجم فایل دریافت‌شده با اطلاعات انتشار برابر نیست؛ فایل ناقص یا خراب است.":code==="APK_CHECKSUM_MISMATCH"?"بررسی صحت فایل APK ناموفق بود؛ فایل نصب نمی‌شود.":code.startsWith("HTTP_")?"سرور دانلود خطای "+code.slice(5)+" برگرداند.":code==="NO_WRITABLE_DIRECTORY"?"فضای ذخیره‌سازی قابل نوشتن در دسترس نیست.":"عملیات به‌روزرسانی با خطا متوقف شد ("+code+"). نسخه فعلی دست‌نخورده باقی ماند.";
   setApkDownloadError(reason);
   setStatus(reason);
  }finally{setUpdateActionBusy(false);}
 },[updatePrompt,updateActionBusy]);
 

 // Native display metrics stay local to the WebView; no device identifier is uploaded.
 const sendNativeAppInfo=useCallback(()=>{const dimensions=Dimensions.get('window');const display=Dimensions.get('screen');const screenWidth=Math.round(dimensions.width),screenHeight=Math.round(dimensions.height),displayWidth=Math.round(display.width),displayHeight=Math.round(display.height);const info={version:installedVersion,versionCode:installedCode,platform:Platform.OS,locale:Intl.DateTimeFormat().resolvedOptions().locale||'fa',screenWidth,screenHeight,displayWidth,displayHeight,pixelRatio:PixelRatio.get(),fontScale:PixelRatio.getFontScale(),deviceClass:Math.min(displayWidth,displayHeight)>=600?'tablet':'phone',orientation:screenWidth>screenHeight?'landscape':'portrait',model:String((Platform.constants as any)?.Model||(Platform.constants as any)?.model||''),brand:String((Platform.constants as any)?.Brand||(Platform.constants as any)?.brand||''),manufacturer:String((Platform.constants as any)?.Manufacturer||(Platform.constants as any)?.manufacturer||''),osVersion:String(Platform.Version||'')};[0,250,700,1400].forEach(delay=>setTimeout(()=>ref.current?.injectJavaScript("window.__pvSetNativeAppInfo&&window.__pvSetNativeAppInfo("+JSON.stringify(info)+");true;"),delay))},[installedVersion,installedCode]);

 useEffect(()=>{const subscription=Dimensions.addEventListener("change",()=>sendNativeAppInfo());sendNativeAppInfo();return()=>subscription.remove()},[sendNativeAppInfo]);
 const reload=useCallback(()=>{setConnectionError(false);setLoading(true);ref.current?.reload()},[]);
 const retryConnection=useCallback(async()=>{if(retryingConnection)return;setRetryingConnection(true);const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),7000);try{const [siteResponse,healthResponse]=await Promise.all([fetch(SITE+"?pv-connect="+Date.now(),{signal:controller.signal,headers:{"Cache-Control":"no-cache"}}),fetch("https://cjtfzplxfbyqhqtwwjlv.supabase.co/auth/v1/health",{signal:controller.signal,headers:{apikey:"${KEY}"}})]);if(!siteResponse.ok||!healthResponse.ok)throw new Error("connection-unavailable");setNetworkStatus("online");setConnectionError(false);reload();}catch{setNetworkStatus("server-unavailable");setConnectionError(true);}finally{clearTimeout(timeout);setRetryingConnection(false);}},[retryingConnection,reload]);
 const check=useCallback(()=>ref.current?.injectJavaScript("window.__pvReadAuth&&window.__pvReadAuth();true;"),[]);
 useEffect(()=>{if(Platform.OS!=="android")return;const s=BackHandler.addEventListener("hardwareBackPress",()=>{if(tab==="sync"){setTab("site");return true}if(Keyboard.isVisible()){Keyboard.dismiss();return true}if(back){ref.current?.goBack();return true}return false});return()=>s.remove()},[tab,back]);
 const nav=useCallback((r:WebViewNavigation)=>{const u=r.url;const isSite=u===ORIGIN||u.startsWith(ORIGIN+"/");const isSupabaseAuth=u.startsWith("https://cjtfzplxfbyqhqtwwjlv.supabase.co/auth/v1/");if(isSite||isSupabaseAuth||u==="about:blank"||u.startsWith("blob:")||u.startsWith("data:"))return true;if(u.startsWith("https://")||u.startsWith("mailto:")||u.startsWith("tel:"))void Linking.openURL(u).catch(()=>{});return false},[]);
 const message=useCallback((e:any)=>{try{const d=JSON.parse(e.nativeEvent.data);if(d.type==="network"){const state=d.status||"server-unavailable";setNetworkStatus(state);setConnectionError(state!=="online"&&state!=="checking")}if(d.type==="auth"){setAccount({ok:!!d.ok,email:d.email||"",uid:d.uid||""});setSessionToken(d.accessToken||"");setStatus(d.ok?"حساب اصلی PlayVault شناسایی شد. داده‌های سروری با همین شناسه بین دستگاه‌ها مشترک‌اند.":d.error?("بررسی نشست ناموفق: "+d.error):"هنوز وارد حساب نشده‌ای؛ پس از ورود، دوباره بررسی کن.")}if(d.type==="sync"){setBusy(false);setStatus(d.message||"عملیات پایان یافت.")}if(d.type==="app-open"){reload()}if(d.type==="app-exit"){if(Platform.OS==="android")BackHandler.exitApp();else setConnectionError(false)}if(d.type==="ota-open"){setTab("site");setOtaPanelOpen(true);void checkOtaUpdate(true)}if(d.type==="location-request"){void(async()=>{try{const permission=await Location.requestForegroundPermissionsAsync();if(permission.status!=="granted"){ref.current?.injectJavaScript("window.__pvReceiveLocation&&window.__pvReceiveLocation({ok:false,message:\"Location permission denied.\"});true;");return;}const position=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced});const result={ok:true,latitude:position.coords.latitude,longitude:position.coords.longitude,accuracy:position.coords.accuracy,timestamp:position.timestamp};ref.current?.injectJavaScript("window.__pvReceiveLocation&&window.__pvReceiveLocation("+JSON.stringify(result)+");true;");}catch(error){const result={ok:false,message:String((error as Error)?.message||"Location unavailable.")};ref.current?.injectJavaScript("window.__pvReceiveLocation&&window.__pvReceiveLocation("+JSON.stringify(result)+");true;");}})()}}catch{}},[reload,checkOtaUpdate]);
 const sync=()=>{if(!account.ok){setStatus("ابتدا با ایمیل یا تلگرام در سایت وارد شو.");setTab("site");return}setBusy(true);setStatus("در حال همگام‌سازی…");ref.current?.injectJavaScript(`(async()=>{try{if(typeof pvCloudSync!=="function")throw Error("همگام‌سازی سایت در دسترس نیست");await pvCloudSync();let m=document.getElementById("pvCloudMsg")?.textContent||"درخواست انجام شد";window.ReactNativeWebView.postMessage(JSON.stringify({type:"sync",message:m}))}catch(e){window.ReactNativeWebView.postMessage(JSON.stringify({type:"sync",message:String(e.message||e)}))}})();true;`)};
 return <SafeAreaProvider><SafeAreaView style={[s.safe,winterActive&&s.winterSafe]} edges={["top","bottom"]}>
 <StatusBar barStyle="light-content" backgroundColor="#050505"/><ExpoStatusBar style="light"/>
 <View style={[s.header,winterActive&&s.winterHeader]}>{Platform.OS==="ios"&&back&&<Pressable accessibilityRole="button" accessibilityLabel="بازگشت به صفحه قبل" onPress={()=>ref.current?.goBack()} style={s.iosBack}><Text style={s.iosBackText}>‹</Text></Pressable>}<View style={[s.logo,winterActive&&s.winterLogo]}><Text style={s.logoText}>P</Text></View><View style={s.brandWrap}><Text style={s.brand}>PLAYVAULT</Text><Text style={s.tag}>MOBILE EXPERIENCE</Text></View><View style={s.headerActions}><Pressable accessibilityRole="button" accessibilityLabel={tab==="sync"?"Back to PlayVault":"Open cloud sync"} onPress={()=>{if(tab==="sync"){setTab("site")}else{setTab("sync");check()}}} style={[s.headerAction,winterActive&&s.winterAction]}><Text style={s.headerActionText}>{tab==="sync"?"BACK":"CLOUD"}</Text></Pressable>{tab==="site"&&<Pressable accessibilityRole="button" accessibilityLabel="Open update status" onPress={()=>setOtaPanelOpen(v=>!v)} style={[s.headerAction,winterActive&&s.winterAction]}><Text style={s.downloadIcon}>⇩</Text></Pressable>}{tab==="site"&&<Pressable accessibilityRole="button" accessibilityLabel="Refresh PlayVault" onPress={reload} style={[s.headerAction,winterActive&&s.winterAction]}><Text style={s.headerRefresh}>↻</Text></Pressable>}<View style={[s.dot,networkStatus==="online"?s.dotOn:s.dotOff]}/><Text accessibilityLiveRegion="polite" style={s.networkText}>{networkStatus==="online"?"آنلاین":networkStatus==="offline"?"اینترنت قطع":networkStatus==="checking"?"در حال بررسی":"اختلال سرور"}</Text></View></View>
 <View style={s.body}>{otaPanelOpen&&tab==="site"&&<View style={s.otaPanel}><View style={s.updateBar}><View style={{flex:1}}><Text style={s.updateTitle}>نسخه نصب‌شده · {installedVersion}</Text><Text style={s.updateHint}>بررسی خودکار سازگاری OTA و نسخه Native پس از ورود انجام می‌شود.</Text></View></View><View style={s.otaBar}><Text style={s.otaText}>{otaMessage}</Text><Pressable disabled={otaBusy} onPress={otaReady?applyOtaUpdate:()=>void checkOtaUpdate()} style={[s.otaButton,otaBusy&&s.dim]}><Text style={s.otaButtonText}>{otaBusy?"…":otaReady?"اعمال OTA":"بررسی OTA"}</Text></Pressable></View><Pressable onPress={()=>setOtaPanelOpen(false)} style={s.outline}><Text style={s.outlineText}>بستن وضعیت به‌روزرسانی</Text></Pressable></View>}<View style={[s.web,tab!=="site"&&s.hide]}>
 
 {loading&&<View pointerEvents="none" style={s.loader}><View style={s.skeletonBrand}><View style={s.skeletonLogo}/><View style={s.skeletonBrandText}><View style={s.skeletonTitle}/><View style={s.skeletonSubtitle}/></View></View><View style={s.skeletonGrid}><View style={s.skeletonCard}><View style={s.skeletonPoster}/><View style={s.skeletonLine}/><View style={s.skeletonLineShort}/></View><View style={s.skeletonCard}><View style={s.skeletonPoster}/><View style={s.skeletonLine}/><View style={s.skeletonLineShort}/></View></View><View style={s.track}><View style={[s.fill,{width:`${Math.max(4,progress*100)}%`}]}/></View><Text style={s.muted}>در حال آماده‌سازی PlayVault…</Text></View>}
 <WebView ref={ref} source={{uri:SITE}} style={s.web} originWhitelist={["https://*","about:*","blob:*","data:*"]} injectedJavaScriptBeforeContentLoaded={APP_THEME_SCRIPT} onShouldStartLoadWithRequest={nav} injectedJavaScript={BRIDGE} onMessage={message} onLoadStart={()=>{setLoading(true);setConnectionError(false)}} onLoadProgress={({nativeEvent})=>setProgress(nativeEvent.progress)} onLoadEnd={()=>{setLoading(false);check();sendNativeAppInfo()}} onNavigationStateChange={x=>setBack(x.canGoBack)} onError={()=>{setLoading(false);setConnectionError(true);setNetworkStatus("server-unavailable")}} onHttpError={e=>{if(e.nativeEvent.statusCode>=500){setLoading(false);setConnectionError(true);setNetworkStatus("server-unavailable")}}} javaScriptEnabled domStorageEnabled sharedCookiesEnabled thirdPartyCookiesEnabled allowsBackForwardNavigationGestures mediaCapturePermissionGrantType="grantIfSameHostElsePrompt" allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} scrollEnabled pullToRefreshEnabled setSupportMultipleWindows={false} cacheEnabled={false} cacheMode={Platform.OS==="android"?"LOAD_NO_CACHE":undefined} applicationNameForUserAgent={`PlayVaultMobile/${installedVersion}`} onContentProcessDidTerminate={reload} onRenderProcessGone={reload}/>
 </View>
 {tab==="sync"&&<View style={[s.sync,winterActive&&s.winterSync]}><Text style={s.eyebrow}>PLAYVAULT CLOUD</Text><Text style={s.title}>مرکز همگام‌سازی</Text><Text style={s.muted}>یک حساب مشترک؛ داده‌های سروری و تنظیمات نمایشی پشتیبانی‌شده روی دستگاه‌ها همگام می‌شوند.</Text>
 <View style={[s.card,winterActive&&s.winterCard]}><Row label="وضعیت حساب" value={account.ok?"متصل":"وارد نشده‌ای"}/><Row label="ایمیل" value={account.email||"حساب تلگرام یا ایمیل"}/><Row label="شناسه حساب" value={account.uid?account.uid.slice(0,8)+"…":"—"}/></View>
 <Text style={[s.notice,winterActive&&s.winterNotice]}>اطلاعات سروری PlayVault با همان حساب در دستگاه‌های دیگر قابل دسترسی‌اند؛ علاقه‌مندی‌ها، نقدهای ابری و تنظیمات نمایشی مجاز نیز همگام می‌شوند. تاریخچه همه بات‌ها و داده‌های محلی هنوز به‌طور کامل به ابر منتقل نشده‌اند؛ تا تکمیل این بخش، گفت‌وگوها را در دستگاه دیگر قطعی فرض نکن. برای اتصال ایمیل و تلگرام به یک حساب، از پروفایل سایت بخش هویت و اتصال تلگرام را باز کن و مالکیت هر دو روش را تأیید کن؛ دو حساب مستقل بدون تأیید ادغام نمی‌شوند.</Text>
 <Text style={s.status}>{status}</Text><Pressable onPress={check} style={s.outline}><Text style={s.outlineText}>بررسی دوباره حساب</Text></Pressable><Pressable disabled={busy||!account.ok} onPress={sync} style={[s.whiteBtn,(busy||!account.ok)&&s.dim]}>{busy?<ActivityIndicator color="#000"/>:<Text style={s.blackText}>همگام‌سازی داده‌های پشتیبانی‌شده</Text>}</Pressable><Pressable onPress={()=>setTab("site")} style={s.outline}><Text style={s.outlineText}>رفتن به سایت و ورود</Text></Pressable>
 </View>}</View>
 
 <Modal visible={!!updatePrompt} transparent animationType="fade" onRequestClose={()=>{if(!updateActionBusy)setUpdatePrompt(null)}} statusBarTranslucent>
  <View style={s.updateOverlay}><View style={s.updateModal}>
   <View style={s.updateMark}><Text style={s.updateMarkText}>↻</Text></View>
   <Text style={s.updateModalTitle}>نسخه جدید PlayVault در دسترس است</Text>
   <Text style={s.updateModalText}>{updateActionBusy&&updatePrompt?.kind==="apk"?"در حال دریافت فایل نصب؛ تا پایان دانلود برنامه را نبند.":updatePrompt?.kind==="ota"?"یک به‌روزرسانی کم‌حجم سازگار آماده اعمال است.":"نسخه "+(updatePrompt?.version||"جدید")+" آماده است؛ فایل APK دریافت و از نظر حجم و صحت بررسی می‌شود، سپس پنجره رسمی نصب اندروید باز خواهد شد."}</Text>
   {updatePrompt?.kind==="apk"&&updateActionBusy&&<View style={s.downloadProgressWrap}><View style={s.downloadProgressTrack}><View style={[s.downloadProgressFill,{width:(apkDownloadProgress+"%") as `${number}%`}]}/></View><Text style={s.downloadProgressLabel}>{apkDownloadProgress}%</Text><Text style={s.downloadProgressHint}>پیشرفت واقعی دریافت فایل APK</Text></View>}
   {!!apkDownloadError&&<Text style={s.downloadError}>{apkDownloadError}</Text>}
   <Pressable disabled={updateActionBusy} onPress={()=>{void acceptUpdatePrompt()}} style={[s.updatePrimary,updateActionBusy&&s.dim]}>{updateActionBusy?<Text style={s.updatePrimaryText}>{updatePrompt?.kind==="apk"?"دانلود "+apkDownloadProgress+"٪":"در حال آماده‌سازی…"}</Text>:<Text style={s.updatePrimaryText}>{updatePrompt?.kind==="apk"?"دانلود و نصب":"اعمال به‌روزرسانی"}</Text>}</Pressable>
   <Pressable disabled={updateActionBusy} onPress={()=>setUpdatePrompt(null)} style={s.updateSkip}><Text style={s.updateSkipText}>رد کردن و ادامه با نسخه فعلی</Text></Pressable>
   <Text style={s.updateFoot}>این پیام پس از ورود و سپس هر ۱۰ دقیقه دوباره بررسی می‌شود.</Text>
  </View></View>
 </Modal>
 <Modal visible={connectionError} transparent animationType="fade" onRequestClose={()=>{}} statusBarTranslucent>
  <View style={s.connectionOverlay}><View style={s.connectionModal}>
   <Text style={s.connectionTitle}>ارتباط برقرار نشد</Text>
   <Text style={s.connectionText}>برای استفاده از PlayVault باید ارتباط با سرور برقرار شود.</Text>
   <View style={s.connectionActions}>
    <Pressable onPress={()=>{if(Platform.OS==="android")BackHandler.exitApp();else setConnectionError(false)}} style={s.connectionSecondary}><Text style={s.connectionSecondaryText}>فهمیدم</Text></Pressable>
    <Pressable disabled={retryingConnection} onPress={()=>void retryConnection()} style={[s.connectionPrimary,retryingConnection&&s.dim]}><Text style={s.connectionPrimaryText}>{retryingConnection?"در حال بررسی…":"تلاش مجدد"}</Text></Pressable>
   </View>
   {Platform.OS==="ios"&&<Text style={s.connectionFoot}>در iOS بستن اجباری برنامه از داخل اپ مجاز نیست؛ برای خروج از صفحه برنامه‌ها آن را ببند.</Text>}
  </View></View>
 </Modal>
 </SafeAreaView></SafeAreaProvider>
}
function Row({label,value}:{label:string,value:string}){return <View style={s.row}><Text style={s.muted}>{label}</Text><Text numberOfLines={1} style={s.value}>{value}</Text></View>}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:"#050505"},winterSafe:{backgroundColor:"#080c12"},winterHeader:{backgroundColor:"#111a24",borderColor:"#71879b"},winterLogo:{borderColor:"#b5c9d9",backgroundColor:"#172431"},winterAction:{backgroundColor:"#17232e",borderColor:"#71879b"},winterSync:{backgroundColor:"#080c12"},winterCard:{backgroundColor:"#14202b",borderColor:"#71879b"},winterNotice:{backgroundColor:"#111b25",borderColor:"#71879b",color:"#dbeaf5"},header:{minHeight:60,paddingVertical:6,paddingHorizontal:10,flexDirection:"row",alignItems:"center",gap:6,borderBottomWidth:1,borderColor:"#3a3a3a",backgroundColor:"#090909"},brandWrap:{gap:2,maxWidth:96},iosBack:{width:44,height:44,alignItems:"center",justifyContent:"center",borderRadius:12,borderWidth:1,borderColor:"#383838",backgroundColor:"#111"},iosBackText:{color:"#fff",fontSize:30,lineHeight:34},headerActions:{marginLeft:"auto",flexDirection:"row",alignItems:"center",gap:4},headerAction:{minWidth:40,minHeight:42,paddingHorizontal:6,borderRadius:10,borderWidth:1,borderColor:"#383838",alignItems:"center",justifyContent:"center",backgroundColor:"#111"},socialAction:{width:24,height:38,borderRadius:9,borderWidth:1,borderColor:"#383838",alignItems:"center",justifyContent:"center",backgroundColor:"#111"},socialIcon:{color:"#fff",fontSize:16,fontWeight:"900"},downloadIcon:{color:"#eee",fontSize:21,fontWeight:"900"},headerActionText:{color:"#eee",fontSize:9,fontWeight:"900",letterSpacing:1},headerRefresh:{color:"#fff",fontSize:21,fontWeight:"700"},logo:{width:34,height:34,borderRadius:11,borderWidth:1,borderColor:"#777",alignItems:"center",justifyContent:"center"},logoText:{color:"#fff",fontSize:24,fontWeight:"900"},brand:{color:"#fff",fontSize:12,fontWeight:"900",letterSpacing:1.5},tag:{color:"#777",fontSize:7,letterSpacing:.8},dot:{width:7,height:7,borderRadius:5,backgroundColor:"#555"},dotOn:{backgroundColor:"#fff"},dotOff:{backgroundColor:"#888"},networkText:{color:"#aaa",fontSize:8,fontWeight:"800",marginLeft:2},body:{flex:1},otaPanel:{marginHorizontal:10,marginTop:10,padding:10,borderWidth:1,borderColor:"#444",borderRadius:16,backgroundColor:"#090909",gap:8},web:{flex:1,backgroundColor:"#050505"},hide:{display:"none"},loader:{...StyleSheet.absoluteFillObject,zIndex:2,backgroundColor:"#050505",alignItems:"center",justifyContent:"center",gap:18,paddingHorizontal:22},skeletonBrand:{width:"100%",maxWidth:360,flexDirection:"row",alignItems:"center",gap:12,marginBottom:4},skeletonLogo:{width:42,height:42,borderRadius:13,backgroundColor:"#202020",borderWidth:1,borderColor:"#3c3c3c"},skeletonBrandText:{flex:1,gap:8},skeletonTitle:{width:138,height:9,borderRadius:8,backgroundColor:"#292929"},skeletonSubtitle:{width:92,height:6,borderRadius:8,backgroundColor:"#1d1d1d"},skeletonGrid:{width:"100%",maxWidth:360,flexDirection:"row",gap:10},skeletonCard:{flex:1,minWidth:0,padding:10,borderRadius:16,borderWidth:1,borderColor:"#2e2e2e",backgroundColor:"#0d0d0d",gap:9},skeletonPoster:{width:"100%",height:112,borderRadius:10,backgroundColor:"#1a1a1a"},skeletonLine:{width:"78%",height:7,borderRadius:8,backgroundColor:"#292929"},skeletonLineShort:{width:"48%",height:6,borderRadius:8,backgroundColor:"#1d1d1d"},track:{width:150,height:2,backgroundColor:"#292929"},fill:{height:2,backgroundColor:"#fff"},center:{flex:1,alignItems:"center",justifyContent:"center",padding:24},title:{color:"#fff",fontSize:25,fontWeight:"900",marginVertical:8},muted:{color:"#999",fontSize:12,lineHeight:21},whiteBtn:{height:48,borderRadius:13,backgroundColor:"#fff",alignItems:"center",justifyContent:"center",marginTop:12,paddingHorizontal:12},blackText:{color:"#000",fontWeight:"900",fontSize:12},bottom:{height:62,backgroundColor:"#080808",borderTopWidth:1,borderColor:"#292929",flexDirection:"row",justifyContent:"space-around",alignItems:"center"},tab:{minWidth:80,height:48,alignItems:"center",justifyContent:"center",borderRadius:12},active:{backgroundColor:"#1b1b1b"},icon:{color:"#fff",fontSize:22},label:{color:"#aaa",fontSize:9},connectionOverlay:{flex:1,backgroundColor:"rgba(0,0,0,0.78)",alignItems:"center",justifyContent:"center",padding:22},connectionModal:{width:"100%",maxWidth:410,padding:24,alignItems:"center",borderWidth:1,borderColor:"#4a4a4a",borderRadius:22,backgroundColor:"#101010"},connectionTitle:{color:"#fff",fontSize:23,fontWeight:"900",textAlign:"center"},connectionText:{color:"#aaa",fontSize:13,lineHeight:23,textAlign:"center",marginTop:10,marginBottom:18},connectionActions:{width:"100%",flexDirection:"row",gap:9},connectionPrimary:{flex:1,minHeight:48,alignItems:"center",justifyContent:"center",borderRadius:13,backgroundColor:"#fff"},connectionPrimaryText:{color:"#000",fontSize:12,fontWeight:"900"},connectionSecondary:{flex:1,minHeight:48,alignItems:"center",justifyContent:"center",borderRadius:13,borderWidth:1,borderColor:"#555",backgroundColor:"#171717"},connectionSecondaryText:{color:"#eee",fontSize:12,fontWeight:"900"},connectionFoot:{color:"#777",fontSize:10,lineHeight:18,textAlign:"center",marginTop:13},updateOverlay:{flex:1,backgroundColor:"rgba(0,0,0,0.88)",alignItems:"center",justifyContent:"center",padding:22},updateModal:{width:"100%",maxWidth:420,backgroundColor:"#101010",borderWidth:1,borderColor:"#555",borderRadius:24,padding:24,alignItems:"center"},updateMark:{width:58,height:58,borderRadius:18,backgroundColor:"#fff",alignItems:"center",justifyContent:"center",marginBottom:16},updateMarkText:{color:"#000",fontSize:34,fontWeight:"900"},updateModalTitle:{color:"#fff",fontSize:22,fontWeight:"900",textAlign:"center"},updateModalText:{color:"#bbb",fontSize:13,lineHeight:24,textAlign:"center",marginTop:10,marginBottom:18},updatePrimary:{width:"100%",minHeight:50,backgroundColor:"#fff",borderRadius:14,alignItems:"center",justifyContent:"center"},updatePrimaryText:{color:"#000",fontSize:13,fontWeight:"900"},downloadProgressWrap:{width:"100%",marginBottom:16,alignItems:"center",gap:8},downloadProgressTrack:{width:"100%",height:16,overflow:"hidden",borderRadius:999,backgroundColor:"#303030",borderWidth:1,borderColor:"#555"},downloadProgressFill:{height:"100%",borderRadius:999,backgroundColor:"#fff"},downloadProgressLabel:{color:"#fff",fontSize:18,fontWeight:"900",fontVariant:["tabular-nums"]},downloadProgressHint:{color:"#999",fontSize:10},downloadError:{width:"100%",color:"#fff",fontSize:11,lineHeight:19,textAlign:"center",padding:10,marginBottom:12,borderRadius:12,borderWidth:1,borderColor:"#777",backgroundColor:"#1a1a1a"},updateSkip:{width:"100%",minHeight:46,marginTop:9,borderRadius:14,borderWidth:1,borderColor:"#555",alignItems:"center",justifyContent:"center"},updateSkipText:{color:"#eee",fontSize:12,fontWeight:"700"},updateFoot:{color:"#777",fontSize:10,marginTop:13},updateBar:{minHeight:58,marginHorizontal:10,marginTop:10,marginBottom:9,paddingHorizontal:13,paddingVertical:9,backgroundColor:"#101010",borderWidth:1,borderColor:"#444",borderRadius:16,flexDirection:"row",alignItems:"center",gap:11},updateTitle:{color:"#fff",fontSize:12,fontWeight:"900",letterSpacing:.35},updateHint:{color:"#aaa",fontSize:10,marginTop:4},updateButton:{backgroundColor:"#fff",paddingHorizontal:15,paddingVertical:9,borderRadius:12,minWidth:78,minHeight:44,alignItems:"center",justifyContent:"center"},updateButtonText:{color:"#000",fontSize:11,fontWeight:"900"},otaBar:{marginHorizontal:10,marginBottom:8,padding:10,borderWidth:1,borderColor:"#383838",borderRadius:13,backgroundColor:"#0b0b0b",flexDirection:"row",alignItems:"center",gap:10},otaText:{flex:1,color:"#bbb",fontSize:10,lineHeight:17},otaButton:{minHeight:40,paddingHorizontal:12,borderRadius:10,backgroundColor:"#fff",alignItems:"center",justifyContent:"center"},otaButtonText:{color:"#000",fontSize:10,fontWeight:"900"},sync:{flex:1,padding:18,backgroundColor:"#070707"},eyebrow:{color:"#bbb",fontSize:10,letterSpacing:2.4,fontWeight:"900"},card:{marginTop:20,padding:16,borderWidth:1,borderColor:"#444",borderRadius:19,backgroundColor:"#111",shadowColor:"#000",shadowOpacity:.25,shadowRadius:14,shadowOffset:{width:0,height:7},elevation:3},row:{minHeight:40,flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:10,borderBottomWidth:1,borderColor:"#292929"},value:{color:"#eee",fontSize:11,maxWidth:"60%",textAlign:"right"},notice:{color:"#aaa",fontSize:11,lineHeight:22,marginTop:15,padding:15,borderWidth:1,borderColor:"#383838",borderRadius:16,backgroundColor:"#0b0b0b"},status:{color:"#ddd",fontSize:11,lineHeight:20,marginTop:15},outline:{height:43,borderWidth:1,borderColor:"#383838",borderRadius:12,alignItems:"center",justifyContent:"center",marginTop:9},outlineText:{color:"#ddd",fontSize:11,fontWeight:"700"},dim:{opacity:.4}});
