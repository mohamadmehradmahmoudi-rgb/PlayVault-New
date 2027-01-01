import fs from "node:fs";import path from "node:path";
const root=process.cwd(),out=path.resolve(root,"apps/mobile/dist-release/offline-site");
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const pages=["index.html","assistant.html","king.html","offline.html"];
function copy(relative){const clean=relative.replace(/^\.\//,"").split(/[?#]/)[0];if(!clean||clean.startsWith("/")||clean.includes(".."))return;const src=path.join(root,clean),dest=path.join(out,clean);if(!fs.existsSync(src)||!fs.statSync(src).isFile())return;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest)}
for(const page of pages)copy(page);
for(const page of pages){const file=path.join(root,page);if(!fs.existsSync(file))continue;const html=fs.readFileSync(file,"utf8");for(const match of html.matchAll(/(?:src|href)\s*=\s*["']([^"'#]+)["']/gi)){const ref=match[1];if(/^(?:https?:|data:|mailto:|tel:|javascript:|#)/i.test(ref))continue;copy(ref)}}
for(const file of ["sw.js","manifest.webmanifest","icon.svg","OFFLINE-README.md"])copy(file);
const assets=path.join(root,"apps/mobile/assets");
if(fs.existsSync(assets)){const walk=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if(entry.isDirectory())walk(full);else{const rel=path.relative(root,full),dest=path.join(out,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(full,dest)}}};walk(assets)}
const missing=pages.filter(page=>!fs.existsSync(path.join(out,page)));if(missing.length)throw new Error("Offline backup missing pages: "+missing.join(", "));
console.log("Offline backup prepared with",fs.readdirSync(out).length,"top-level entries.");
