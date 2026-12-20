(()=>{
'use strict';
const KEY='mist.full.cards.autosave.v1';
const encode=(k,v)=>v instanceof Set?{$set:[...v]}:v instanceof Map?{$map:[...v]}:v;
const decode=(k,v)=>v&&typeof v==='object'&&Array.isArray(v.$set)?new Set(v.$set):v&&typeof v==='object'&&Array.isArray(v.$map)?new Map(v.$map):v;
function read(){try{return JSON.parse(localStorage.getItem(KEY)||'null',decode)}catch{return null}}
let label;
function status(msg,bad=false){
 if(!label){label=document.createElement('small');label.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:9999;pointer-events:none;padding:4px 9px;border-radius:12px;background:#183b30;font:12px system-ui';document.body.appendChild(label)}
 label.textContent=msg;label.style.color=bad?'#ffac92':'#c3efbd';
}
function save(){
 try{
  if(!entered||rehearsal||!run||!state||endless()||busy||mode||state.done||marketOpen||!ledger.hidden||!$('modal').hidden)return;
  const data=JSON.stringify({v:1,run,state,uid,at:Date.now()},encode);
  localStorage.setItem(KEY,data);status('自动保存已开启');
 }catch(e){status('存档失败，请检查浏览器存储空间',true);console.warn(e)}
}
function clear(){try{localStorage.removeItem(KEY)}catch{}if(label){label.remove();label=null}}
function resume(){
 const d=read();if(!d||d.v!==1||!d.run||!d.state||!Array.isArray(d.state.mobs)||d.state.done)return;
 try{
  run=d.run;state=d.state;uid=Math.max(d.uid||0,uid);entered=true;busy=false;mode=null;selected.clear();
  epoch++;bits=[];marketOpen=false;draft=null;rehearsal=null;
  ledger.hidden=true;ledger.replaceChildren();$('modal').hidden=true;
  emptyBeds();$('summon').replaceChildren();$('cherryNearEnemy').replaceChildren();
  styleKeeper();setScene();drawEnemies();syncCoins();showHand(true);tell('已恢复上次战斗进度');status('自动保存已开启');
 }catch(e){console.warn('恢复失败',e);status('存档恢复失败',true)}
}
function offer(){
 const d=read();if(!d||d.v!==1||!d.state||d.state.done||!$('overture'))return;
 const b=document.createElement('button');b.textContent='继续上次冒险 · 第 '+(d.state.level%20+1)+' 关';
 b.style.cssText='position:fixed;top:12px;left:12px;z-index:9998;background:#244d3b;color:#fff2bf;border:1px solid #b9d18a;border-radius:18px;padding:9px 14px;font-weight:bold';
 b.onclick=resume;ledger.appendChild(b);
}
const oldTitle=titleScene;titleScene=function(){oldTitle();offer()};
const oldMenu=toMenu;toMenu=function(){clear();oldMenu()};
const oldFinish=finish;finish=function(win){if(!win&&!rehearsal)clear();return oldFinish(win)};
document.addEventListener('click',()=>setTimeout(save,0),true);
document.addEventListener('keydown',()=>setTimeout(save,0),true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
addEventListener('pagehide',save);
setInterval(save,1000);
offer();
})();