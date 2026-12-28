const{contextBridge}=require("electron");
const{version}=require("./package.json");
contextBridge.exposeInMainWorld("playVaultDesktop",Object.freeze({platform:"windows",version}));
