const {app,BrowserWindow,shell,Menu}=require("electron");
const path=require("node:path");
const SITE="https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/";
const ORIGIN="https://mohamadmehradmahmoudi-rgb.github.io";
let win;
function allowed(raw){try{const u=new URL(raw);return u.origin===ORIGIN&&u.pathname.startsWith("/PlayVault-New")}catch{return false}}
function create(){win=new BrowserWindow({width:1440,height:920,minWidth:980,minHeight:680,backgroundColor:"#050505",title:"PlayVault",webPreferences:{preload:path.join(__dirname,"preload.cjs"),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,allowRunningInsecureContent:false}});
win.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith("https://")||url.startsWith("mailto:"))shell.openExternal(url);return{action:"deny"}});
win.webContents.on("will-navigate",(e,url)=>{if(allowed(url)||url==="about:blank")return;e.preventDefault();if(url.startsWith("https://")||url.startsWith("mailto:"))shell.openExternal(url)});
win.loadURL(SITE);win.on("closed",()=>win=null)}
app.whenReady().then(()=>{Menu.setApplicationMenu(Menu.buildFromTemplate([{label:"PlayVault",submenu:[{label:"خانه",click:()=>win?.loadURL(SITE)},{label:"مرکز همگام‌سازی",click:()=>win?.webContents.executeJavaScript("document.getElementById('pvSync')?.scrollIntoView({behavior:'smooth'});")},{type:"separator"},{role:"reload"},{role:"toggleDevTools"},{role:"quit"}]},{label:"ناوبری",submenu:[{role:"back"},{role:"forward"},{role:"reload"}]}]));create();app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)create()})});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit()});
