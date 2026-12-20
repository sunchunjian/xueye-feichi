(()=>{
'use strict';
const key='mist-garden-auto-save-v1';
const path=location.pathname;
const isFifteen=path.includes('/games/wuyehuayuan/');
const isDawang=path.includes('/games/dawang/');
if(!isFifteen&&!isDawang)return;
const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}};
const write=(kind,data)=>{try{const all=read();all[kind]=data;all.updated=Date.now();localStorage.setItem(key,JSON.stringify(all))}catch(e){console.warn('自动存档失败',e)}};
if(isDawang){
 let restored=false;
 try{
  const data=read().dawang;
  if(data&&data.run&&Number.isInteger(data.run.n)&&data.run.n>=0&&data.run.n<levels.length){
   run=data.run;run.L=levels[run.n];restored=true;
   setTimeout(()=>{try{if(run.done){mode='end';show('end');hud();message('已恢复上次挑战结果')}else start(run);message('已恢复上次进度 · 自动保存开启')}catch(e){console.warn('恢复大胃王存档失败',e)}},350);
  }
 }catch(e){console.warn('读取大胃王存档失败',e)}
 const save=()=>{try{if(typeof run!=='undefined'&&run)write('dawang',{run,mode})}catch(e){console.warn('大胃王保存失败',e)}};
 setInterval(save,900);
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 if(!restored)setTimeout(()=>message('自动存档已开启'),700);
}
if(isFifteen){
 const save=()=>{
  try{
   if(typeof state==='undefined'||!state||state.done||busy||mode||!$('modal').hidden)return;
   const payload={run,state,uid};
   const json=JSON.stringify(payload);
   if(json.length<4_500_000)write('fifteen',payload);
  }catch(e){console.warn('十五关自动保存失败',e)}
 };
 let restored=false;
 try{
  const data=read().fifteen;
  if(data&&data.run&&data.state&&!data.state.done){
   run=data.run;state=data.state;uid=data.uid||uid;selected=new Set();busy=false;mode=null;
   attachChapter();setScene();drawEnemies();showHand();tell('已恢复上次远征 · 自动保存开启');restored=true;
  }
 }catch(e){console.warn('读取十五关存档失败',e)}
 setInterval(save,1100);
 addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 if(!restored)setTimeout(()=>tell('自动存档已开启'),700);
}
})();