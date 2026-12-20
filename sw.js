const CACHE='mist-garden-offline-v2';
const SHELL=['./app/','./app/index.html','./app/manifest.webmanifest','./app/icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const nav=e.request.mode==='navigate';
  const hit=await c.match(e.request);
  if(!nav&&hit)return hit;
  try{
   const res=await fetch(e.request);
   if(res.ok&&(nav||u.pathname.includes('/games/')||u.pathname.endsWith('/index.html')||u.pathname.includes('/app/')))c.put(e.request,res.clone()).catch(()=>{});
   return res;
  }catch(err){
   if(hit)return hit;
   if(nav)return (await c.match('./app/index.html'))||Response.error();
   return Response.error();
  }
 }));
});
