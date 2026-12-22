'use strict'
// Only requests under our own installation path are eligible. The hub's worker owns its other games.
const FILES={"valley.webp":[620218,"c027442d31189a8e47e7f018bb7b9ed99784e07830932c038052faadf4aa27cc"],"bank.webp":[699104,"44ea5148c352a9000cceea1845a4edc009daf1f10cb0934b2f630cdd0de099c3"],"poster.webp":[692254,"0bc6327c5ae8a66ca97dcc5fe3dad8412f6060b442b466c0cf359a3de0943f3a"],"coverfalcon.webp":[646198,"90c5e8610d1e00d69bc218bb8140102d7677dd0837b77883f7b941d721b5a178"],"covermagma.webp":[792682,"f3cb6c3234f602618af611d8b35a6e55f66c15c0b00a2706398d7229f33d9e37"],"coverblade.webp":[653454,"60e528ff40ae74f29c6dd49b95dd6972d0c331358fa10cb883f9f1325216ea18"],"coverranger.webp":[712562,"38987c3c4c0f8eba99760b1135d26a533b933652d92259aec8d25ed8dbcbf30a"],"abilities.webp":[2464012,"ea140508e8bc14bc9bd2d7241c38998ac9872457fe997e0fd1675fd36f094ef6"],"icons.webp":[2046856,"4a0f2fdc6770ec36ca69908835f7956649f673deababd5c0a783e17533cc9ddf"],"parts.webp":[1153650,"863f26cab1673ef77ba10cdaac32768abe2e9c21bdc3c42fb70cda6b59bf249a"],"beasts.webp":[673732,"c9911bf662bc27c0fe08c0bbce4cd4cbff8457d50f8863d2d3ea84c0c3e99165"],"blasts.webp":[802342,"706006bc5e876f55ccf42b780327e0282ed313c34619c57f6272e3869f4dc89f"],"falcon.webp":[1384290,"1ff90e92f788d6fc4b6c68afea5bc5610f8ad8a52ffba5c7b869e0c3a45634ff"],"magma.webp":[1385502,"fe9fe161f2987185a8edea630cb64aa4606e81f82a8e6eaaaac39f446242cfab"],"canyon.webp":[534312,"d310394b29be8c3b69a03b26b57fb183d4ac221fa9d81d4e2db76083cdb10295"],"trestle.webp":[601184,"ebccefc1b51ee6137798e7fcf9dcbb927895ac2d66ff521d3526b3df55b857a5"],"frost.webp":[625006,"d691008470ae2001ad5011c303643ee1c915b86fc7d786e4962e179c57fc43cf"],"icebank.webp":[649766,"1e82f49d6071004a0b92637a2890d8873a9b68c1b1449df639ac488e2155a3da"],"garage.webp":[591836,"51402400314017141413319c145d1651469940df220073e4f079c4a165dccaa5"],"blade.webp":[895734,"668a827164fbb7826755b734a8a01c7123f29d916a50b5278b5fe1d277c76633"],"wraith.webp":[512758,"c9002460d1e5a3329d382ced6917c42aeb87768701269d68384bd201111b16c4"],"sigils.webp":[517810,"47ba4e523c9a7587c6da2fd2e5a10b2bd0790dec412835c43bd47ef3e83ee9cb"],"raiders.webp":[502376,"ff36366743b6f837aaa217c365cf3b8c56d6e8ca8118b3ecbbb222189649fb17"],"tales.webp":[804292,"785c231a40eb67fdc335f43a06834f8ed849f77be780aa07d390574ae3653fae"],"ranger.webp":[946078,"b4067489528243a6bb141380877b6b19039acc5a5ee2cc776625f5f47421d698"],"jellies.webp":[429980,"4f938327a23bb38962cf8056b4b7f1f0b54aad328f1ffbeddcc4d3a5e52f7ec8"],"atlasmap.webp":[640638,"5c01502360f75fd345929c9b90adc781daa5c23899dab89bb31a2e58b0fa22ad"],"wharf.webp":[641036,"e93c031e83f327dd4d9f722f83d9b035cf7f50fbd01c5773be6d0f777b22bf8e"],"clockheart.webp":[455592,"e57ac51f43e8a3f2e4f2fb2cc15c0fb1a03aeb96d60a4913a07549b38ec912e5"],"vesper.webp":[571268,"3ec4365bd29b6c9a435e1e0f1de80a370d7774b2f6a53510b5f682399aac4a5d"],"captain.webp":[591400,"5a6784474e76bc491a5097276a607f1fad2159dfa16ba311dff9a5fab80864ee"],"turntable.webp":[1221110,"65848aacdf897ca9a2d9c1a30a816261c9f8696a0fd1c3d06d1ca85d893e44f0"],"kiln.webp":[694022,"ff30affb789bb58f145a85d34f4ec2982b034706776f4818ae79d7eb4d80d364"],"station.webp":[539794,"2c09211922701eed98de0b27ad6ed1b5eec3ebb53959f82d961349d2f534fdc6"],"grove.webp":[737162,"8b8d352f031f87854c1ac0f3d255db19236f1e000edf04cfafb54f078a08383d"],"spire.webp":[469578,"777a2c90c8648e83724f0c5afdce5690dc0eadc970e3048f7ee1cfb45dcdb6d4"],"crown.webp":[1176708,"835ac8ddd8a813fbe4a811b2aab2235264ff1852d0595cdbd6fdf2a236ab842d"],"gifts.webp":[586268,"e68b6725a79705a4244d3b6f6da453ea1a61238269850ba164e35bb4ff7f7fec"],"manifest.webmanifest":[621,"df1325a95f64957eab6d64f660c71aad33cdea47b1cf8e5db19b2fd2a8e84ae9"],"apple-touch-icon.png":[56570,"d9000a33b6c9920b050b1a35cb9189df09b658e19d0eb19291bad65ea9212c94"],"icon-192.png":[63488,"f6c8cdd99ab7f2b73677666357a40a302625f6746f4a81f6ce4514cc6ab80a9f"],"icon-512.png":[323005,"4c5a3c4b61ac7dd36228ecf76386b2951ae6cd278a80596c266a9cb5c8f20585"],"index.html":[643168,"bef3a00062f16fccc0c8270ee990f400e2dfc4d9b0edf48b65a352104fe0590b"]},BUILD="3526635f32f85a91b4"
const prefix='steamfist-assets:'+self.registration.scope+':',key=prefix+BUILD
const url=file=>new URL(file,self.registration.scope).href
const pointer=url('.sf-confirmed'),paths=Object.keys(FILES),total=paths.reduce((n,k)=>n+FILES[k][0],0)
const directory=new URL(self.registration.scope).pathname
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
// A returning player only needs the new page. Validate and reuse every unchanged atlas.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 try{
  if(self.navigator.onLine&&(await previous()).length&&(await status()).state!=='ready')await download(true)
 }catch{} // The last confirmed set remains playable if a download is interrupted.
 await self.clients.claim()
})()))
async function previous(){
 const versions=[]
 for(const k of (await caches.keys()).reverse())if(k.startsWith(prefix)&&k!==key){
  const old=await caches.open(k)
  if(await old.match(pointer))versions.push(old)
 }
 return versions
}
async function valid(r,file){
 if(!r||!r.ok||r.type==='opaque')return false
 const bytes=await r.arrayBuffer()
 if(bytes.byteLength!==FILES[file][0])return false
 const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 return [...sum].map(n=>n.toString(16).padStart(2,'0')).join('')===FILES[file][1]
}
async function status(){
 const cache=await caches.open(key)
 const have=new Set((await cache.keys()).map(req=>req.url))
 const done=paths.filter(f=>have.has(url(f))).length
 const ready=done===paths.length&&have.has(pointer)
 return {state:ready?'ready':'idle',done,count:paths.length,total,build:BUILD}
}
let saving=null
const subs=new Set()
function tell(port,t){try{port.postMessage(t)}catch{}}
async function download(incremental=false){
 const cache=await caches.open(key),legacy=await previous()
 let done=0,idx=0,bytes=0,failed
 const next=async()=>{
  while(!failed&&idx<paths.length){
   const file=paths[idx++],href=url(file)
   try{
    if(!await valid(await cache.match(href),file)){
     let response
     for(const old of legacy){
      const saved=await old.match(href)
      if(saved&&await valid(saved.clone(),file)){response=saved;break}
     }
     if(!response&&incremental&&file!=='index.html')throw Error('有其他资源需要更新，请使用离线下载。')
     for(const mode of response?[]:file==='index.html'?['reload']:['force-cache','reload']){
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000)
      try{
       const res=await fetch(href,{cache:mode,signal:controller.signal,credentials:'same-origin'})
       if(res.ok&&await valid(res.clone(),file)){response=res;break}
      }catch{}finally{clearTimeout(timer)}
     }
     if(!response)throw Error('无法取得完整的 '+file+'，请联网后重试。')
     await cache.put(href,response)
     if(!await valid(await cache.match(href),file))throw Error('写入未完成，请检查可用空间。')
    }
    bytes+=FILES[file][0];done++
    for(const port of subs)tell(port,{state:'progress',bytes,total,done,count:paths.length})
   }catch(e){failed=e}
  }
 }
 await Promise.all([next(),next(),next()])
 if(failed)throw failed
 const report=await status()
 if(report.done!==paths.length)throw Error('有资源未保存，请重试。')
 await cache.put(pointer,new Response(BUILD))
 // Commit only after every byte is verified, so a failed update preserves the previous offline copy.
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 return status()
}
self.addEventListener('message',event=>{
 const port=event.ports[0],action=event.data?.steamfist
 if(!port||!['status','save'].includes(action)||event.origin&&event.origin!==self.location.origin)return
 event.waitUntil((async()=>{
  try{
   if(action==='status'){tell(port,await status());return}
   subs.add(port)
   if(!saving)saving=download().finally(()=>{saving=null})
   tell(port,await saving)
  }catch(e){tell(port,{state:'error',message:e.name==='QuotaExceededError'?'设备空间不足，请腾出空间后重试。':e.message||'下载中断，请重新连接网络。'})}
  finally{subs.delete(port);port.close()}
 })())
})
async function cached(file){
 const cache=await caches.open(key)
 if(await cache.match(pointer)){
  const hit=await cache.match(url(file))
  if(hit)return hit
 }
 for(const k of (await caches.keys()).reverse())if(k.startsWith(prefix)&&k!==key){
  const old=await caches.open(k)
  if(await old.match(pointer)){const hit=await old.match(url(file));if(hit)return hit}
 }
 // Partially prepared sets are never advertised as ready.
 return null
}
self.addEventListener('fetch',e=>{
 const request=e.request,u=new URL(request.url)
 if(request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(directory))return
 const file=u.pathname.slice(directory.length)||'index.html'
 if(!paths.includes(file))return
 e.respondWith((async()=>{
  let hit
  try{hit=await cached(file)}catch{}
  if(!hit)return fetch(request)
  if(file!=='index.html'||!self.navigator.onLine)return hit
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2300)
  try{
   const fresh=await fetch(request,{cache:'no-cache',signal:controller.signal})
   return fresh.ok&&fresh.headers.get('content-type')?.includes('text/html')?fresh:hit
  }catch{return hit}finally{clearTimeout(timer)}
 })())
})
