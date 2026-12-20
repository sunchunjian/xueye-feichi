(()=>{
'use strict';
const path=location.pathname;
const fifteen=path.includes('/games/wuyehuayuan/');
const dawang=path.includes('/games/dawang/')||/\/xueye-feichi\/(?:index\.html)?$/.test(path);
if(!fifteen&&!dawang)return;
const key='mist-garden-auto-save-v1';
function read(){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
let failed=false;
function write(kind,value){
 try{const all=read();all[kind]=value;all.updated=Date.now();localStorage.setItem(key,JSON.stringify(all));failed=false}
 catch(e){if(!failed){failed=true;console.warn('本地存档失败',e);if(dawang)message('存档失败，请检查浏览器存储空间');else tell('存档失败，请检查浏览器存储空间',true)}}
}
if(dawang){
 let active=false;
 try{
  const data=read().dawang;
  if(data?.run&&Number.isInteger(data.run.n)&&data.run.n>=0&&data.run.n<levels.length&&Number.isFinite(data.run.time)){
   run=data.run;run.L=levels[run.n];active=true;
   if(run.done){show('end');hud();message('已恢复上次挑战结果')}
   else{show('paused');hud();message('已恢复上次进度，点击继续')}
  }
 }catch(e){console.warn('读取存档失败',e)}
 function save(){try{if(mode==='play'||mode==='paused'||mode==='end'){active=true;write('dawang',{run,mode})}}catch(e){console.warn(e)}}
 setInterval(save,900);
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 $('#start').addEventListener('click',save);
 $('#retry').addEventListener('click',save);
 $('#next').addEventListener('click',save);
 if(!active)setTimeout(()=>message('自动存档已开启'),700);
}
if(fifteen){
 let active=false;
 try{
  const data=read().fifteen;
  if(data?.run&&data?.state&&!data.state.done&&Array.isArray(data.state.mobs)&&Array.isArray(data.state.hand)){
   run=data.run;state=data.state;uid=Math.max(Number(data.uid)||0,uid);selected=new Set();busy=false;mode=null;
   setScene();drawEnemies();showHand(true);active=true;tell('已恢复上次远征 · 自动保存开启');
  }
 }catch(e){console.warn('读取远征存档失败',e)}
 function save(){
  try{
   if(typeof state==='undefined'||!state||state.done||busy||mode||!$('modal').hidden||!ledger.hidden)return;
   active=true;write('fifteen',{run,state,uid});
  }catch(e){console.warn(e)}
 }
 setInterval(save,1100);
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 if(!active)setTimeout(()=>tell('自动存档已开启'),700);
}
})();