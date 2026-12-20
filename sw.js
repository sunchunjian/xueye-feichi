const CACHE='mist-garden-offline-v2';
const SHELL=['./app/','./app/index.html','./app/manifest.webmanifest','./app/icon.svg','./autosave.js'];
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
   let res=await fetch(e.request);
   const gamePage=nav&&(u.pathname.includes('/games/wuyehuayuan/')||u.pathname.includes('/games/dawang/'));
   if(res.ok&&gamePage&&res.headers.get('content-type')?.includes('text/html')){
    let html=await res.text();
    const scriptURL=new URL('autosave.js',self.registration.scope).href;
    if(!html.includes(scriptURL))html=html.replace('</body>', '<script src="'+scriptURL+'"></script></body>');
    res=new Response(html,{status:res.status,statusText:res.statusText,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   }
   if(res.ok&&(nav||u.pathname.includes('/games/')||u.pathname.endsWith('/index.html')||u.pathname.includes('/app/')))c.put(e.request,res.clone()).catch(()=>{});
   return res;
  }catch(err){
   if(hit)return hit;
   if(nav)return (await c.match('./app/index.html'))||Response.error();
   return Response.error();
  }
 }));
});
