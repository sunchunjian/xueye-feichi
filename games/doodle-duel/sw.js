'use strict';
const prefix='collection-doodle-duel-',name=prefix+'20261228-v1',files=['index.html','apple-touch-icon.png','manifest.webmanifest'];
const base=self.registration.scope,toPath=f=>new URL(f,base).href,known=new Set(files.map(toPath));
let busy;
async function cacheAll(){
 const bin=await caches.open(name),todo=files.slice();
 async function part(){
  while(todo.length){
   const key=toPath(todo.shift());
   if(await bin.match(key))continue;
   const res=await fetch(key,{cache:'no-cache'});
   if(!res.ok||res.status===206)throw Error('unavailable');
   await bin.put(key,res)
  }
 }
 await Promise.all([part(),part(),part(),part()]);
 return files.length
}
const prepare=()=>busy||(busy=cacheAll().finally(()=>busy=null));
self.addEventListener('install',e=>e.waitUntil(prepare().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data?.action!=='offline'||!e.ports[0])return;
 e.waitUntil(prepare().then(n=>e.ports[0].postMessage({ok:true,n})).catch(()=>e.ports[0].postMessage({ok:false})))
});
async function respond(req,key){
 const bin=await caches.open(name),response=await bin.match(key);
 if(response)return response;
 const fresh=await fetch(req);
 if(fresh.ok && fresh.status===200)await bin.put(key,fresh.clone()).catch(()=>{});
 return fresh
}
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||!req.url.startsWith(base))return;
 const u=new URL(req.url);u.hash='';u.search='';
 const key=u.href===base?toPath('index.html'):u.href;
 if(known.has(key))e.respondWith(respond(req,key))
});
