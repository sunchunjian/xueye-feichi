'use strict';
const prefix='collection-skycannon-',name=prefix+'cbba96feffca',files=["index.html","apple-touch-icon.png","manifest.webmanifest","media/part-1-2fb314e735.bin","media/part-2-2eb4e6cc1e.bin","media/part-3-e17ca96192.bin","media/part-4-61f219935e.bin","media/part-5-f64ea4361e.bin","media/part-6-c4a87a1650.bin","media/part-7-3c71af55f3.bin","audio/bgm-dating-ea1048b3b.mp3","audio/bgm-dating2-11d26cde6.mp3","audio/bgm-dating3-483a6ff8c.mp3","audio/bgm-denglu-267efadf1.mp3","audio/bgm-denglu2-83a9ae760.mp3","audio/bgm-fangjian-e87baddaf.mp3","audio/bgm-jiesuan-7deaddb14.mp3","audio/bgm-loading-2997dda37.mp3","audio/map-biohazard-a76d74bcc.mp3","audio/map-chunjie-2fa29d42b.mp3","audio/map-london-51347873f.mp3","audio/map-mayan-e38d03c4d.mp3","audio/map-mushroom-89696e938.mp3","audio/map-noah-c8b98d4f1.mp3","audio/map-starwars-15eb9531a.mp3","audio/map-submarine-b450d47de.mp3","audio/map-titanic-72f6319fb.mp3","audio/map-tutorial-ab2648248.mp3"];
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
 if(!response)return fetch(req);
 const range=req.headers.get('range');
 if(!range)return response;
 const match=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!match)return response;
 const body=await response.arrayBuffer(),size=body.byteLength;
 const first=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const last=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1;
 if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(body.slice(first,last+1),{status:206,headers:{
  'Accept-Ranges':'bytes','Content-Type':response.headers.get('Content-Type')||'audio/mpeg',
  'Content-Range':'bytes '+first+'-'+last+'/'+size,'Content-Length':String(last-first+1)
 }})
}
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||!req.url.startsWith(base))return;
 const u=new URL(req.url);u.hash='';u.search='';
 const key=u.href===base?toPath('index.html'):u.href;
 if(known.has(key))e.respondWith(respond(req,key))
});
