const CACHE='mist-garden-offline-v3';
const SHELL=['./app/','./app/index.html','./app/manifest.webmanifest','./app/icon.svg','./autosave.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),nav=e.request.mode==='navigate';
  const game=nav&&(u.pathname===scope.pathname||u.pathname===scope.pathname+'index.html'||u.pathname.startsWith(scope.pathname+'games/wuyehuayuan/')||u.pathname.startsWith(scope.pathname+'games/dawang/'));
  let res;
  const hit=await cache.match(e.request)||(nav&&await cache.match(u.pathname,{ignoreSearch:true}));
  if(!nav&&hit)return hit;
  try{
   res=await fetch(e.request);
   if(!res.ok&&hit)res=hit;
   else if(res.ok&&(nav||u.pathname.includes('/games/')||u.pathname.endsWith('/autosave.js')||u.pathname.includes('/app/'))){
    await cache.put(e.request,res.clone()).catch(()=>{});
   }
  }catch{
   res=hit;
   if(!res&&nav&&u.pathname===scope.pathname)res=await cache.match(new URL('index.html',scope).href);
   if(!res)return Response.error();
  }
  if(game&&res.ok&&res.headers.get('content-type')?.includes('text/html')){
   let html=await res.text();
   const url=new URL('autosave.js',scope).href;
   if(!html.includes(url))html=html.replace('</body>','<script src="'+url+'"></script></body>');
   return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
  }
  return res;
 })());
});