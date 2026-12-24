const{contextBridge}=require("electron");
contextBridge.exposeInMainWorld("playVaultDesktop",Object.freeze({platform:"windows",version:"1.0.0"}));
