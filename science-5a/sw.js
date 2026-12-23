const prefix='oujiang-science-5a-',name=prefix+'v1'
const files=['./','./index.html','./icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest']
const url=p=>new URL(p,self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name)
 await c.addAll(files.map(url))
 try{await c.add(url('./review.pdf'))}catch{}
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n.startsWith(prefix)&&n!==name)await caches.delete(n)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 u.hash='';u.search=''
 const current=u.href
 if(!files.concat('./review.pdf').map(url).includes(current))return
 e.respondWith((async()=>{
  const c=await caches.open(name)
  const stored=await c.match(current)
  const doc=current===url('./')||current===url('./index.html')
  if(!doc&&stored)return stored
  try{
   const response=await fetch(req)
   if(response.status===200&&(!doc||(response.headers.get('content-type')||'').includes('text/html'))){
    await c.put(current,response.clone()).catch(()=>{})
    if(doc)await c.put(current===url('./')?url('./index.html'):url('./'),response.clone()).catch(()=>{})
    return response
   }
   return stored||response
  }catch{return stored||Response.error()}
 })())
})
