const release='collection-poke-league-9a7a3c7043b2',files=[["index.html",895194],["field.webp",336748],["sounds.js",1138966],["particles.js",3922168],["apple-touch-icon.png",24416],["p0.bin",1811749],["p1.bin",1976138],["p2.bin",1931424],["p3.bin",1886931],["p4.bin",714522],["p5.bin",2026299],["p6.bin",1971415],["p7.bin",2005872],["p8.bin",1729059],["p9.bin",1898886],["p10.bin",1915618],["p11.bin",1593081],["p12.bin",1659939],["p13.bin",1876955],["p14.bin",1819236],["p15.bin",1788121],["p16.bin",1941343],["p17.bin",1666677],["p18.bin",1812034],["p19.bin",1707606],["p20.bin",1999706],["p21.bin",1400376],["p22.bin",1365929],["p23.bin",1984316],["p24.bin",2031571],["p25.bin",1314440],["p26.bin",1406542],["p27.bin",2034909],["p28.bin",1956544],["p29.bin",2006941],["p30.bin",1961013],["p31.bin",1914525],["p32.bin",1965354],["p33.bin",1893089],["p34.bin",2030817],["p35.bin",1804078],["p36.bin",1978268],["p37.bin",1762672],["p38.bin",1965548],["p39.bin",2006233],["p40.bin",1843798],["p41.bin",1992596],["p42.bin",1512278],["p43.bin",1884066],["p44.bin",1932324],["p45.bin",1750093],["p46.bin",2039750],["p47.bin",1758631],["p48.bin",1868449],["p49.bin",1999270],["p50.bin",1898427],["p51.bin",1944037],["p52.bin",1893335],["p53.bin",1674933],["p54.bin",1639677],["p55.bin",1590169],["p56.bin",2220058],["p57.bin",1801409],["p58.bin",1946729],["p59.bin",1944021],["p60.bin",1868617],["p61.bin",1990788],["p62.bin",1905078],["p63.bin",1914621],["p64.bin",1972957],["p65.bin",1695425],["p66.bin",1939728],["p67.bin",2013687],["p68.bin",1557043],["p69.bin",1918269],["p70.bin",1563209],["p71.bin",1997476],["p72.bin",1950769],["p73.bin",1845669],["p74.bin",2014816],["p75.bin",2027866],["p76.bin",2017964],["p77.bin",1950996],["p78.bin",2025514],["p79.bin",1603081],["p80.bin",1916415],["p81.bin",2034124],["p82.bin",1874530],["p83.bin",1980529],["p84.bin",1884873],["p85.bin",1886791],["p86.bin",1838211],["p87.bin",1586531],["p88.bin",1581272],["p89.bin",1720665],["p90.bin",1855980],["p91.bin",1995908],["p92.bin",1890151],["p93.bin",2038543],["p94.bin",2323908],["p95.bin",1652129],["p96.bin",1893944],["p97.bin",1771822],["p98.bin",1604798],["p99.bin",1573017],["p100.bin",1912032],["p101.bin",1330871],["p102.bin",1332709],["p103.bin",1670323],["p104.bin",1751785],["p105.bin",1914412],["p106.bin",1632107],["p107.bin",1831028],["p108.bin",1978284],["p109.bin",2036251],["p110.bin",2018777],["p111.bin",1807639],["p112.bin",2008397],["p113.bin",1825539],["p114.bin",1984892],["p115.bin",1954430],["p116.bin",1228136],["p117.bin",1481869],["p118.bin",1943443],["p119.bin",1059285],["p120.bin",1968375],["p121.bin",1431862],["p122.bin",1416639],["p123.bin",1964922],["p124.bin",1488782],["p125.bin",1927236],["p126.bin",1820813],["p127.bin",1913646],["p128.bin",1861250],["p129.bin",1395636],["p130.bin",2022896],["p131.bin",1457367],["p132.bin",1581057],["p133.bin",1685855],["p134.bin",1759385],["p135.bin",1827098],["p136.bin",1852476],["p137.bin",1505144],["p138.bin",1825222],["p139.bin",2018135],["p140.bin",1693892],["p141.bin",1901264],["p142.bin",840198],["p143.bin",2713366],["p144.bin",1675190],["p145.bin",1696786],["p146.bin",2019932],["p147.bin",1762336],["p148.bin",1846995],["p149.bin",1890504],["p150.bin",1974528],["p151.bin",1729743],["p152.bin",2039711],["p153.bin",1676588],["p154.bin",1772121],["p155.bin",1923147],["p156.bin",1715366],["p157.bin",1572462],["p158.bin",1713542],["p159.bin",1833625],["p160.bin",1986877],["p161.bin",1897666],["p162.bin",1830085],["p163.bin",1968626],["p164.bin",1097949],["p165.bin",1882180],["p166.bin",1587632],["p167.bin",1419927],["p168.bin",3228287],["p169.bin",1668372],["p170.bin",1953918],["p171.bin",416754],["p172.bin",1917652],["p173.bin",1919570],["p174.bin",1916060],["p175.bin",1919050],["p176.bin",1773928]],root=self.registration.scope
const abs=name=>new URL(name,root).href
const cacheKey=name=>abs(name)
const valid=new Set(files.map(row=>row[0]))
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if(k!==release&&k.startsWith('collection-poke-league-'))await caches.delete(k)
})()))
const open=()=>caches.open(release)
function gameURL(url){
 if(!url.startsWith(root))return ''
 const path=new URL(url).pathname.slice(new URL(root).pathname.length)||'index.html'
 return valid.has(path)?path:''
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||e.request.headers.has('range'))return
 const file=gameURL(e.request.url)
 if(!file)return
 e.respondWith((async()=>{
  let c=await open(),saved=await c.match(cacheKey(file))
  if(saved&&file!=='index.html'&&!e.request.url.includes('?'))return saved
  try{
   let response=await fetch(e.request)
   if(!response.ok)return saved||response
   const clone=response.clone()
   try{await c.put(cacheKey(file),clone)}catch{}
   return response
  }catch(ex){if(saved)return saved;throw ex}
 })())
})
let current=null
const listeners=new Set()
function notify(obj){for(let port of listeners)try{port.postMessage(obj)}catch{}}
async function offline(){
 let c=await open(),count=0,done=0,total=files.reduce((n,r)=>n+r[1],0),next=0,errors=[]
 async function take(){
  while(next<files.length){
    const [name,size]=files[next++],url=cacheKey(name)
    try{
     let r=await c.match(url)
     if(!r||!r.ok||Number(r.headers.get('content-length'))!==size&&(await r.clone().arrayBuffer()).byteLength!==size){
       r=await fetch(url,{cache:'reload'})
       if(!r.ok||(await r.clone().arrayBuffer()).byteLength!==size)throw Error(name)
       await c.put(url,r)
     }
     done+=size;count++;notify({count,done,total})
    }catch(err){errors.push(name)}
  }
 }
 await Promise.all([take(),take(),take(),take()])
 if(errors.length)throw Error(errors.length+' 个文件未完成，可重试续传')
 return {ok:true,total,count,done}
}
self.addEventListener('message',e=>{
 if(e.data?.action!=='offline'||!e.ports[0])return
 let port=e.ports[0];listeners.add(port)
 if(!current)current=offline().catch(error=>({ok:false,error:String(error.message||error)})).finally(()=>{current=null})
 e.waitUntil(current.then(status=>{port.postMessage(status);listeners.delete(port)}))
})