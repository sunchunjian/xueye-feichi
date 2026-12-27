'use strict';
const build='v1-20261227',cachePrefix='collection-science-quest-',files=["index.html","science.js","cover.webp","biomes.webp","e0.webp","e1.webp","e2.webp","e3.webp","mages.webp","tall.webp","manifest.webmanifest","apple-touch-icon.png","icon-512.png"],name=cachePrefix+build;
const base=self.registration.scope;
const resolve=f=>new URL(f,base).href;
const paths=new Set(files.map(resolve));
let job=null;
async function fill(){
 const bin=await caches.open(name),todo=files.slice();
 async function part(){
  while(todo.length){
   const k=todo.shift(),href=resolve(k);
   if(await bin.match(href))continue;
   const res=await fetch(href,{cache:'reload'});
   if(!res.ok)throw Error(k);
   await bin.put(href,res)
  }
 }
 await Promise.all([part(),part(),part(),part()]);
 return files.length
}
function saveAll(){if(!job)job=fill().finally(()=>job=null);return job}
self.addEventListener('install',event=>event.waitUntil(saveAll().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys()){
  if(k.startsWith(cachePrefix)&&k!==name)await caches.delete(k);
  if(k.startsWith('mist-garden-offline-')){
   const hub=await caches.open(k);
   for(const req of await hub.keys())if(req.url.startsWith(base))await hub.delete(req)
  }
 }
 await self.clients.claim()
})()));
self.addEventListener('message',evt=>{
 if(evt.data?.action!=='offline')return;
 evt.waitUntil(saveAll().then(n=>evt.ports[0].postMessage({ok:true,n})).catch(e=>evt.ports[0].postMessage({ok:false,error:e.message})))
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!req.url.startsWith(base))return;
 const url=new URL(req.url);url.search='';url.hash='';
 const key=url.href===base?resolve('index.html'):url.href;
 if(!paths.has(key))return;
 event.respondWith((async()=>{
  const bin=await caches.open(name),saved=await bin.match(key);
  if(saved)return saved;
  const res=await fetch(req);if(res.ok)await bin.put(key,res.clone());return res
 })())
});
