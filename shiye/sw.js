const cacheName='shiye-offline-0928079f1b',base=new URL('./',self.location.href),includes=['./','index.html','icon.png','app.webmanifest'].map(p=>new URL(p,base).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{await (await caches.open(cacheName)).addAll(includes);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('shiye-offline-')&&k!==cacheName)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.hash='';u.search='';
 if(!includes.includes(u.href))return;
 e.respondWith((async()=>{
   const c=await caches.open(cacheName);
   try{const r=await fetch(e.request);if(r.ok)await c.put(u.href,r.clone());return r}catch{return await c.match(u.href)||Response.error()}
 })())
});
