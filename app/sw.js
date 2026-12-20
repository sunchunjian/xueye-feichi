const CACHE='mist-garden-app-shell-v2';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('mist-garden-hub-')||k==='mist-garden-app-shell-v1').map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(res=>{
   if(res.ok)caches.open(CACHE).then(c=>c.put(e.request,res.clone()));
   return res;
  }).catch(()=>caches.match(e.request).then(hit=>hit||caches.match('./index.html'))));
 }
});
