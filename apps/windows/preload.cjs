const{contextBridge}=require("electron");
const{pvReleaseVersion:version}=require("./package.json");
contextBridge.exposeInMainWorld("playVaultDesktop",Object.freeze({platform:"windows",version}));
