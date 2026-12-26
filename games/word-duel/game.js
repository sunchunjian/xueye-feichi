'use strict';
const $=id=>document.getElementById(id), $$=q=>Array.from(document.querySelectorAll(q));
const icon=(id,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,f)=>a+(b-a)*f;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('word-magic3.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('word-magic3.'+k,JSON.stringify(v))}catch{}};
const names=['冰霜法师','烈焰法师'],keys=[['A','S','Z','X'],['J','K','N','M']];
const modes=['英选中','中选英','混合出题','长句填空'],grades=['1–2 年级','3–4 年级','5–6 年级','新概念第一册'];
const lockTime=1200,travel=700,hearts=10,maxTurns=30;
let bank=clamp(+read('gradeBank',read('bank',0)===1?2:0),0,3)|0,mode=clamp(+read('mode',0),0,3)|0,sound=read('sound',true),lesson=clamp(+read('lesson',0),0,12)|0;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const indices=new Map(),allWords=WORDS.flat(),gaps=new Map(),byEn=WORDS.map(a=>new Map(a.map(w=>[w[0],w])));
WORDS.forEach((list,j)=>list.forEach(w=>indices.set(w,j)));
CLOZE.forEach((list,j)=>list.forEach(([en,text,cn,d])=>{
 const w=byEn[j].get(en);if(w)gaps.set(w,{text,cn,others:d.split('|').map(k=>byEn[j].get(k))})
}));
const byBank=w=>indices.get(w);
const emptyBook=()=>WORDS.map(()=>({}));
function personalBooks(){
 const existing=read('playersV1',null);
 if(existing&&existing.length===3)return existing;
 const prev=read('gradeMisses',null);
 const archive=emptyBook();
 if(prev){prev.forEach((dict,i)=>{if(archive[i])for(let [en,n] of Object.entries(dict))archive[i][en]={n,s:0}})}
 else{
  const old=read('misses',[{},{}]);
  for(const [en,n] of Object.entries(old[0]||{}))archive[byEn[1].has(en)?1:0][en]={n,s:0};
  for(const [en,n] of Object.entries(old[1]||{}))archive[2][en]={n,s:0}
 }
 const init=[emptyBook(),emptyBook(),archive];save('playersV1',init);return init
}
const books=personalBooks();
const logFor=(p,w)=>books[p][byBank(w)][w[0]];
const hasMiss=(owner,w)=>owner===-1?!!(logFor(0,w)||logFor(1,w)):!!logFor(owner,w);
const missedWords=(owner,scope=-1)=>(scope<0?allWords:WORDS[scope]).filter(w=>hasMiss(owner,w));
const wordFrom=w=>byBank(w)===3?'新概念 '+w[3]+'–'+(w[3]+1)+' 课':grades[byBank(w)];
const ownerName=p=>['1P','2P','旧版'][p]||'双方';
function remember(p,w){
 const map=books[p][byBank(w)];map[w[0]]={n:(map[w[0]]?.n||0)+1,s:0};save('playersV1',books)
}
function master(p,w){
 const entry=logFor(p,w);if(!entry)return 0;
 const count=++entry.s;if(count>=3)delete books[p][byBank(w)][w[0]];
 save('playersV1',books);return count
}
const progressText=n=>n===3?'已掌握，移出错题本':n?'连续答对 '+n+'/3':'答对了！';
const scopeLabel=n=>n?((n-1)*12+1)+'–'+(n*12)+' 课':'全册';
const firstGrade=new Set('hello|please|thank you|sorry|goodbye|good morning|good night|I|you|we|he|she|what|head|foot|mouth|ear|hand|eye|arm|nose|leg|face|happy|sad|moon|star|sun|sky|circle|heart|jump|clap|sit|stand|run|walk|wave|stop|apple|pear|banana|orange|one|two|three|four|five|six|seven|eight|nine|ten|red|blue|yellow|black|white|green|pink|book|pencil|pen|ruler|bag|listen|look|say|mum|dad|baby|friend|girl|boy|teacher|cat|dog|rabbit|bird|duck|fish|ball|doll|kite|bread|egg|milk|water|sing|dance'.split('|'));
const gradeIndex=w=>byBank(w)===0?(firstGrade.has(w[0])?1:2):'一二三四五六'.indexOf(w[3][0])+1;
const sources=[];
for(let i=1;i<=6;i++){
 const b=Math.floor((i-1)/2);
 sources.push({id:'g'+i,label:'一二三四五六'[i-1]+'年级'+(i<3?'·启蒙':''),items:WORDS[b].filter(w=>gradeIndex(w)===i)})
}
for(let i=0;i<3;i++)sources.push({id:'b'+i,label:grades[i],items:WORDS[i]});
for(let n=0;n<=12;n++)sources.push({id:'n'+n,label:n?'新概念 '+scopeLabel(n):'新概念第一册 · 全册',items:WORDS[3].filter(w=>!n||Math.ceil(w[3]/12)===n)});
const getSource=id=>sources.find(s=>s.id===id);
const chosenSource=()=>getSource(bank===3?'n'+lesson:'b'+bank);
const allowed=(a,m)=>m===3?a.filter(w=>gaps.has(w)):a;
const reviewSource=(owner=-1,scope=-1,only=null)=>({owner,scope,only,label:ownerName(owner)+'错题',items:missedWords(owner,scope).filter(w=>!only||only.includes(w))});
const loadSource=s=>s.owner==null?s:reviewSource(s.owner,s.scope,s.only);
let page='home',phase='idle',modal='',frozen=false,now=0,last=performance.now(),since=0;
let turn,hp,errors,firstHits,choices,wrong,lockUntil,side,direction,dirDeck,turnLimit;
let inputTime=12000,showTime=1930,roundWords=[],decks=[],config,streakMsg='',removed=[0,0],practiceMode=0;
const prompts=[$('prompt'),$('prompt2')],hints=[$('hint'),$('hint2')];
const splitMatch=()=>config?.sources.length===2;
const cardCount=()=>splitMatch()?2:1;
const activeMode=()=>config?.mode??mode;
const isGap=()=>activeMode()===3;
const isReview=()=>config.sources.some(s=>s.owner!=null);
const inQuest=()=>!!config?.solo&&page!=='home';
const boardInfo=$$('.boardHead b');
function startLabel(){
 $('lessonTitle').textContent=lesson?scopeLabel(lesson):'第一册 · 全册'
}
function setBank(j){
 bank=j;save('gradeBank',bank);
 $$('#banks button,#newEnglish').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===bank)));startLabel()
}
function setMode(j){
 mode=j;save('mode',mode);$$('#modes button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===mode)))
}
function chooseLessons(){
 const markup=Array.from({length:13},(_,j)=>'<button data-lesson="'+j+'" aria-pressed="'+(j===lesson)+'">'+(j?scopeLabel(j):'全册 · '+WORDS[3].length+' 个单词和短语')+'</button>').join('');
 popup('lessons','新概念英语第一册','<p class="center minor">选择练习范围，长句填空使用本段配套练习。</p><div class="lessonGrid">'+markup+'</div>',[['返回',clearModal]]);
 $$('.lessonGrid button').forEach((b,j)=>b.onclick=()=>{lesson=j;save('lesson',j);setBank(3);clearModal();fx('tap')})
}

let voice=null,ac,noise,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const scene=$('field'),g=scene.getContext('2d'),sheet=new Image();sheet.src="mages.webp";
let W,H,stage,tall,dpi,fontsDirty=false;
const buttons=[[],[]], boardLabels=$$('.boardHead em');
function enableAudio(){
 if(!sound)return;
 try{
  if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();noise=ac.createBuffer(1,ac.sampleRate*.7,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
function fx(tag,s=0){
 if(!sound||!ac||ac.state!=='running')return;
 const t=ac.currentTime;
 function sweep(f0,f1,len,vol,kind='sine',delay=0){
  let node,filter,freq;const amp=ac.createGain(),at=t+delay;
  if(kind==='noise'){node=ac.createBufferSource();node.buffer=noise;filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.25;node.connect(filter);filter.connect(amp);freq=filter.frequency}
  else{node=ac.createOscillator();node.type=kind;node.connect(amp);freq=node.frequency}
  freq.setValueAtTime(f0,at);freq.exponentialRampToValueAtTime(f1,at+len);
  amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(vol,at+Math.min(.026,len/5));amp.gain.exponentialRampToValueAtTime(.0001,at+len);amp.connect(ac.destination);
  node.start(at);node.stop(at+len+.015)
 }
 if(tag==='tap')sweep(660,910,.09,.052);
 if(tag==='miss'){sweep(215,97,.24,.08,'triangle');sweep(1700,500,.09,.035,'noise')}
 if(tag==='go'){sweep(410,1180,.28,.072);sweep(1200,2500,.2,.035,'noise')}
 if(tag==='cast'){sweep(s?400:640,s?1800:4300,.55,.14,'noise');sweep(s?240:590,s?90:1650,.34,.067,'triangle');sweep(3000,300,.37,.11,'noise',.22)}
 if(tag==='hit'){sweep(144,35,.33,.18);sweep(s?1260:3100,80,.47,.28,'noise');sweep(s?580:2200,s?66:480,.26,.06,'triangle',.05)}
 if(tag==='finish'){sweep(420,1900,.4,.08,'triangle');sweep(300,3500,.64,.13,'noise')}
}
function speak(w){
 if(!('speechSynthesis'in window))return;
 speechSynthesis.cancel();voice=new SpeechSynthesisUtterance(w);voice.lang='en-US';voice.rate=.8;
 const voices=speechSynthesis.getVoices(),v=voices.find(v=>v.localService&&/^en[-_]US/i.test(v.lang))||voices.find(v=>v.localService&&/^en/i.test(v.lang));
 if(v)voice.voice=v;
 voice.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted'&&$('speakingHint'))$('speakingHint').textContent='当前设备没有可用的英语朗读声音。'};
 speechSynthesis.speak(voice)
}
function syncSound(){
 $$('.soundSwitch').forEach(el=>{el.innerHTML=icon(sound?'sound':'mute')+(el.id==='audio'?'':(sound?'音效已开':'音效已关'));el.setAttribute('aria-pressed',String(sound));el.title=sound?'关闭音效':'开启音效'})
}
function toggleSound(){sound=!sound;save('sound',sound);syncSound();enableAudio();fx('tap')}
$('audio').onclick=toggleSound;syncSound();
const root=document.documentElement;
const fsEnabled=document.fullscreenEnabled||document.webkitFullscreenEnabled;
$('fullscreen').hidden=!fsEnabled;
$('fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)}catch{$('fullscreen').hidden=true}
};
function syncFS(){$('fullscreen').innerHTML=icon(document.fullscreenElement||document.webkitFullscreenElement?'contract':'expand')}
document.addEventListener('fullscreenchange',syncFS);document.addEventListener('webkitfullscreenchange',syncFS);
$$('#banks button').forEach((b,i)=>b.onclick=()=>{enableAudio();fx('tap');setBank(i)});
$('newEnglish').onclick=()=>{enableAudio();fx('tap');chooseLessons()};
$$('#modes button').forEach((b,i)=>b.onclick=()=>{enableAudio();fx('tap');setMode(i)});
setMode(mode);setBank(bank);
function refreshClock(){last=performance.now()}
function tick(){
 const t=performance.now(),dt=Math.max(0,t-last);last=t;
 if(frozen)return;
 now+=dt;
 if(page!=='fight')return;
 if(inQuest()){questTick();return}
 const age=now-since;
 if(phase==='ready'&&age>=1580){question();fx('go')}
 else if(phase==='ask'){
  if(age>=inputTime){settle(-1);return}
  $('bar').style.transform='scaleX('+(1-age/inputTime)+')';$('bar').classList.toggle('low',age>=9000);
  for(let i=0;i<2;i++){
   if(lockUntil[i]>0&&now>=lockUntil[i]){lockUntil[i]=0;refreshBoard(i)}
   if(lockUntil[i]>now)boardLabels[i].textContent='再等 '+(Math.ceil((lockUntil[i]-now)/100)/10).toFixed(1)+' 秒'
  }
 }else if(phase==='fly'&&age>=travel){hit()}
 else if(phase==='shown'&&age>=showTime){
  if(!hp[0]||!hp[1]||turn>=turnLimit)finish();else question()
 }
}
function switchPage(p){
 page=p;$('game').className=p==='home'?'home':'play';$('lobby').hidden=p!=='home';$('duel').hidden=p==='home';
 resize()
}
function clearModal(){
 if('speechSynthesis'in window&&voice){speechSynthesis.cancel();voice=null}
 $('dialog').hidden=true;modal='';frozen=false;refreshClock();$('duel').inert=$('lobby').inert=false
}
function home(){
 clearModal();phase='idle';switchPage('home');resetQuestUI();$('floatText').hidden=true;fx('tap')
}
function playable(s){return s.owner==null||s.items.some(w=>hasMiss(s.owner,w))}
function start(opts={sources:[chosenSource()],mode}){
 resetQuestUI();
 const selected=opts.sources.map(s=>{const current=loadSource(s);return {...current,items:allowed(current.items,opts.mode)}});
 if(selected.some(s=>!s.items.length)){
  popup('empty','暂无可练习的题目','<p class="center">这里的错题已掌握，或本范围没有对应的长句。可以回首页换一种答题方式。</p>',[['返回首页',home,'gold']],false);return
 }
 config={sources:selected,mode:opts.mode};clearModal();enableAudio();fx('go');turn=0;hp=[hearts,hearts];firstHits=[0,0];removed=[0,0];errors=new Map();side=-1;
 decks=selected.map(()=>[]);dirDeck=[];roundWords=[];turnLimit=maxTurns;
 inputTime=isGap()?25000:12000;showTime=isGap()?3650:1930;
 phase='ready';since=now;switchPage('fight');life();$('floatText').hidden=true;
 $('duel').classList.toggle('two',splitMatch());$('duel').classList.toggle('long',isGap());
 prompts[1].parentElement.hidden=!splitMatch();
 $('roundCount').textContent=isReview()?'错题 PK':splitMatch()?'分库对战':bank===3?'新概念Ⅰ':grades[bank];
 $('track').hidden=true;fontsDirty=true;
 for(let i=0;i<2;i++){
  const s=selected[i]||selected[0];hints[i].textContent=modes[activeMode()];prompts[i].textContent=s.label;
  boardInfo[i].textContent=(i+1)+'P · '+(splitMatch()?s.label.replace('·启蒙','').replace('第一册 · 全册','Ⅰ'):names[i]);
  boardLabels[i].textContent=i===0?'左边答题':'右边答题';
  buttons[i].forEach((b,k)=>{b.disabled=true;b.className='';b.querySelector('kbd').textContent=keys[i][k];b.querySelector('span').textContent=String(k+1);b.removeAttribute('aria-label')})
 }
}
$('start').onclick=()=>start();
function life(){
 hp.forEach((v,i)=>{
  $('points'+i).textContent=v+'/'+hearts;
  let el=$('life'+i);el.setAttribute('aria-label','剩余 '+v+' 点血量');
  el.innerHTML=Array.from({length:hearts},(_,k)=>icon('heart','heart'+(k>=v?' empty':''))).join('')
 })
}
function nextTarget(s,i){
 const available=w=>s.owner==null||hasMiss(s.owner,w);
 decks[i]=decks[i].filter(available);
 if(!decks[i].length){
  const pool=s.items.filter(available);decks[i]=shuffle(pool);
  if(s.owner===-1){
   const a=decks[i].filter(w=>logFor(0,w)&&!logFor(1,w)),b=decks[i].filter(w=>logFor(1,w)&&!logFor(0,w)),both=decks[i].filter(w=>logFor(0,w)&&logFor(1,w));
   const row=[];while(a.length||b.length||both.length)row.push(...shuffle([a.pop(),b.pop(),both.pop()].filter(Boolean)));
   decks[i]=row.reverse()
  }
  if(decks[i].length>1&&decks[i].at(-1)===roundWords[i])decks[i].unshift(decks[i].pop())
 }
 return decks[i].pop()
}
function optionsFor(w,s,gap){
 if(gap)return shuffle([w,...gaps.get(w).others]);
 const base=WORDS[byBank(w)],pool=s&&s.owner==null?s.items:base;
 const words=[w];
 function append(a){for(const v of shuffle(a)){if(words.length===4)break;if(words.every(x=>x[0].toLowerCase()!==v[0].toLowerCase()&&x[1]!==v[1]))words.push(v)}}
 append(pool.filter(v=>v[2]===w[2]));
 if(words.length<4)append(pool);
 if(words.length<4)append(base);
 return shuffle(words)
}
function question(){
 if(config.sources.some(s=>!playable(s))){finish();return}
 turn++;side=-1;phase='ask';since=now;streakMsg='';
 if(!dirDeck.length)dirDeck=shuffle([0,1]);
 direction=isGap()?1:activeMode()===2?dirDeck.pop():activeMode();
 roundWords=config.sources.map(nextTarget);if(!splitMatch())roundWords.push(roundWords[0]);
 choices=[optionsFor(roundWords[0],config.sources[0],isGap())];
 choices.push(splitMatch()?optionsFor(roundWords[1],config.sources[1],isGap()):shuffle(choices[0]));
 if(choices[0].indexOf(roundWords[0])===choices[1].indexOf(roundWords[1]))choices[1].push(choices[1].shift());
 wrong=[new Set(),new Set()];lockUntil=[0,0];
 $('roundCount').textContent='第 '+turn+' / '+turnLimit+' 题';
 for(let i=0;i<cardCount();i++){
  const w=roundWords[i],tag=splitMatch()?(i+1)+'P · ':'';
  const lessonNote=byBank(w)===3?' · '+w[3]+'–'+(w[3]+1)+' 课':'';
  hints[i].textContent=tag+(isGap()?'选词填空':direction?'选出英文':'选出中文')+lessonNote;
  prompts[i].innerHTML=isGap()?esc(gaps.get(w).text).replace('___','<mark>____</mark>'):esc(w[direction]);
 }
 $('floatText').hidden=true;$('track').hidden=false;$('bar').style.transform='scaleX(1)';$('bar').classList.remove('low');
 buttons.forEach((arr,i)=>{
  arr.forEach((b,k)=>{const label=choices[i][k][1-direction];b.querySelector('span').textContent=label;b.setAttribute('aria-label',(i+1)+'P '+keys[i][k]+' '+label)});
  refreshBoard(i)
 });fontsDirty=true
}
function refreshBoard(i){
 const w=roundWords[i],locked=lockUntil[i]>now,asking=phase==='ask',entry=logFor(i,w);
 boardLabels[i].textContent=asking?(locked?'稍等一下':wrong[i].size?'再试一次':entry?'连对 '+entry.s+'/3':'抢答！'):side<0?'时间到':side===i?(streakMsg||'答对了！'):'下题加油';
 buttons[i].forEach((b,k)=>{
  const right=choices[i][k]===w,bad=wrong[i].has(k);
  b.disabled=!asking||locked||bad;
  b.className=!asking&&right?'good':bad?'bad':!asking?'dim':locked?'locked':'';
  b.querySelector('kbd').textContent=bad?'×':keys[i][k]
 })
}
function record(i){
 const w=roundWords[i];errors.set(w,(errors.get(w)||0)|(1<<i));remember(i,w)
}
function answer(i,k){
 if(inQuest()){if(i===0&&!config.form)questInput(k);return}
 if(frozen||page!=='fight'||phase!=='ask')return;
 tick();if(phase!=='ask'||lockUntil[i]>now||wrong[i].has(k))return;
 if(choices[i][k]===roundWords[i]){settle(i);return}
 record(i);wrong[i].add(k);lockUntil[i]=now+lockTime;refreshBoard(i);fx('miss')
}
function settle(winner){
 side=winner;since=now;
 if(winner<0){
  phase='shown';for(let i=0;i<2;i++)if(!wrong[i].size)record(i);fx('miss')
 }else{
  phase='fly';firstHits[side]++;fx('cast',side);
  if(!wrong[side].size){
   const n=master(side,roundWords[side]);if(n===3)removed[side]++;
   if(n)streakMsg=n===3?'已掌握！':'连对 '+n+'/3'
  }else streakMsg='改对了！'
 }
 $('track').hidden=true;
 for(let i=0;i<cardCount();i++){
  const w=roundWords[i];hints[i].textContent=splitMatch()?(i+1)+'P · '+(isGap()?w[0]+' · '+w[1]:'正确答案'):side<0?'时间到 · 双方不扣血':names[side]+'抢答成功';
  prompts[i].innerHTML=isGap()?esc(gaps.get(w).text).replace('___','<mark>'+esc(w[0])+'</mark>')+'<small>'+esc(gaps.get(w).cn)+'</small>':esc(w[0]+' · '+w[1])
 }
 fontsDirty=true;refreshBoard(0);refreshBoard(1)
}
function hit(){
 hp[1-side]--;life();phase='shown';since=now;fx('hit',side);
 $('floatText').textContent='−1 ♥';$('floatText').hidden=false;
 if(!splitMatch())hints[0].textContent=isGap()?roundWords[0][0]+' · '+roundWords[0][1]:side===0?'冰晶命中！':'火焰命中！';
 fontsDirty=true
}

for(let i=0;i<2;i++){
 for(let k=0;k<4;k++){
  let b=document.createElement('button');b.innerHTML='<kbd>'+keys[i][k]+'</kbd><span></span>';
  b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();enableAudio();answer(i,k)});
  b.onclick=e=>{if(e.detail===0)answer(i,k)};
  $('answers'+i).append(b);buttons[i].push(b)
 }
}
function popup(type,title,content,actions,canClose=true){
 $('dialog').dataset.type=type;frozen=true;modal=type;$('dialog').hidden=false;$('duel').inert=$('lobby').inert=true;
 $('dialogTitle').textContent=title;$('body').innerHTML=content;$('body').scrollTop=0;
 $('dismiss').hidden=!canClose;$('actions').replaceChildren();
 actions.forEach(([text,action,style])=>{
  let b=document.createElement('button');b.textContent=text;b.className=style||'alt';b.onclick=()=>{enableAudio();fx('tap');action()};$('actions').append(b)
 });
 $('body').querySelectorAll('.soundSwitch').forEach(b=>b.onclick=toggleSound);syncSound();
 $('body').querySelectorAll('button.read').forEach(b=>b.onclick=()=>speak(b.dataset.say));
}
$('dismiss').onclick=clearModal;
$('guide').onclick=()=>popup('rules','游戏玩法',
 '<p><b>单人闯关</b>　选五条路线中的一条，依次挑战 12 关。点击选项或按数字 1 到 4 答题。答对扣老巫婆 1 点血，答错或超时自己扣 1 点血。双方各 10 点血。过关时剩 9 点血以上得三星，剩 6 至 8 点得两星。进度存在本机。</p>'+
 '<p><b>单词变形</b>　看句子和原形，用屏幕或实体键盘拼写，按提交或回车。变形错题在这条路线里单独重练，连续答对 3 次移除。其他单人错题进入 1P 错题本。</p>'+
 '<p><b>一起抢答</b>　每题 12 秒，长句填空 25 秒。先答对的法师直接命中，对手扣 1 点血。答错后 1.2 秒可以再选。</p>'+
 '<p><b>谁能获胜</b>　每人 10 点血，先耗尽的一方落败。最多 30 题，超时双方都不扣血。结算时剩余血量相同则平局。</p>'+
 '<p><b>各选题库</b>　可以分开选年级、新概念课段或各自的错题。看自己颜色的题目。左右同时出题，答题方式相同。</p>'+
 '<p><b>独立错题本</b>　选错立刻记录，重复选错会累加。超时没答对也记录。没抢到不算错。每人每词连续 3 次首次选对就移出，错一次重新计数。</p>'+
 '<p><b>错题词库 PK</b>　可从双方或单方的错题里出题，也能各答各的错题。选定错题已全部掌握时提前结算。记录仅保存在本机浏览器。</p>'+
 '<p><b>电脑双人键位</b>　左边上排 A、S，下排 Z、X。右边上排 J、K，下排 N、M。空格暂停。</p>'+
 '<p class="minor">一二年级为启蒙练习，三至六年级按人教 PEP 新版主题精选。新概念英语第一册选取 '+WORDS[3].length+' 个词和短语，按双课分组。长句填空共 '+gaps.size+' 道原创题。</p>',
 [['知道了',clearModal,'gold']]);
function pause(){
 if(page!=='fight'||modal)return;
 tick();if(page!=='fight')return;
 if(inQuest()){pauseQuest();return}
 popup('pause','对战暂停','<p class="center">'+config.sources.map(s=>esc(s.label)).join(' ／ ')+'　·　'+modes[config.mode]+'</p><button class="soundSwitch"></button>',
 [['返回首页',home],['重新开始',()=>start(config)],['继续对战',clearModal,'gold']])
}
$('halt').onclick=pause;
const selectHTML=(id,opts,val,label)=>'<select id="'+id+'" aria-label="'+label+'">'+opts.map(([key,title])=>'<option value="'+key+'" '+(String(key)===String(val)?'selected':'')+'>'+esc(title)+'</option>').join('')+'</select>';
const modeHTML=m=>selectHTML('localMode',modes.map((v,i)=>[i,v]),m,'答题方式');
const scopeHTML=s=>selectHTML('scope',[[-1,'全部题库'],...grades.map((t,j)=>[j,t])],s,'选择题库范围');
function setAction(enabled){$('actions').lastElementChild.disabled=!enabled}
function separate(){
 let ids=read('separate',['g5','g4']);
 const options=sources.map(s=>[s.id,s.label]);
 const pickers=names.map((n,p)=>'<div class="filters playerPicker '+(p===0?'ice':'fire')+'"><b>'+icon(p?'fire':'ice')+' '+(p+1)+'P</b>'+selectHTML('player'+p,[...options,['own','我的错题']],ids[p],(p+1)+'P 的题库')+'</div>').join('');
 const choicesNow=()=>[0,1].map(p=>{let id=$('player'+p).value;return id==='own'?reviewSource(p):getSource(id)});
 popup('separate','各选题库',pickers+'<div class="filters"><b>答题方式</b>'+modeHTML(mode)+'</div><p id="status" class="legend"></p>',
 [['返回',clearModal],['开始对战',()=>{save('separate',[$('player0').value,$('player1').value]);start({sources:choicesNow(),mode:+$('localMode').value})},'gold']]);
 function sync(){
  const n=choicesNow().map(s=>allowed(s.items,+$('localMode').value).length);
  $('status').textContent=n.includes(0)?'有一方没有可用的题，请换题库或答题方式。':'1P 有 '+n[0]+' 题，2P 有 '+n[1]+' 题。各答各题，先答对就命中。';
  setAction(!n.includes(0))
 }
 $$('#body select').forEach(el=>el.onchange=sync);sync()
}
$('separate').onclick=separate;
function wordList(list,owner=-1){
 return list.map(w=>{
  const e=owner<0?null:logFor(owner,w);
  const record=e?'错 '+e.n+' 次<small>连对 '+e.s+'/3</small>':['','1P','2P','双方'][errors.get(w)];
  return '<div class="wordRow"><div class="term"><b>'+esc(w[0])+'</b><span>'+esc(w[1])+'</span><small>'+wordFrom(w)+'</small></div><div class="run">'+record+'</div>'+('speechSynthesis'in window?'<button class="read" data-say="'+esc(w[0])+'" aria-label="朗读 '+esc(w[0])+'">'+icon('sound')+'</button>':'<span></span>')+'</div>'
 }).join('')+'<p class="minor center" id="speakingHint"></p>'
}
function ownerTabs(list,p,scope,pk=false){
 return '<div class="rowOpts">'+list.map(i=>'<button data-user="'+i+'" class="'+(i===1?'p2':'')+'" aria-pressed="'+(p===i)+'">'+(i===-2?'各自':ownerName(i))+(pk?'':' · '+missedWords(i,scope).length)+'</button>').join('')+'</div>'
}
function notes(owner=0,scope=-1){
 const list=missedWords(owner,scope).sort((a,b)=>logFor(owner,b).n-logFor(owner,a).n);
 const archive=missedWords(2).length>0;
 const tabs=ownerTabs(archive?[0,1,2]:[0,1],owner,scope);
 const tip=owner===2?'旧版合计未区分玩家，保留在这里。':'每次答错都记录。同一个词连续 3 次一遍答对，就会自动移出。';
 const content=tabs+'<div class="filters">'+scopeHTML(scope)+(list.length?'<button class="tinyBtn" id="clearNotes">清空所选</button>':'')+'</div><p class="legend">'+tip+'</p>'+
  (list.length?wordList(list,owner):'<p class="empty">这个范围还没有错题。</p>');
 const actions=[['返回',clearModal]];
 if(list.length){
  if(owner<2)actions.push(['自己练习',()=>solo(owner,scope)],['错题 PK',()=>pkMenu(owner,scope),'gold']);
  else actions.push(['归入 1P',()=>assignArchive(0,scope)],['归入 2P',()=>assignArchive(1,scope)])
 }else actions.push(['错题词库 PK',()=>pkMenu(-1,scope),'gold']);
 popup('notes','我的错题本',content,actions);
 $$('#body [data-user]').forEach(el=>el.onclick=()=>notes(+el.dataset.user,scope));$('scope').onchange=()=>notes(owner,+$('scope').value);
 if($('clearNotes'))$('clearNotes').onclick=()=>confirmClear(owner,scope)
}
function assignArchive(p,scope){
 const list=missedWords(2,scope);
 popup('confirm','归入 '+ownerName(p)+'？','<p>将所选的 '+list.length+' 条旧记录移入 '+ownerName(p)+' 错题本，已有错题的次数将合并。</p>',[['取消',()=>notes(2,scope)],['确认归入',()=>{
  list.forEach(w=>{const b=byBank(w);books[p][b][w[0]]={n:(logFor(p,w)?.n||0)+logFor(2,w).n,s:logFor(p,w)?.s||0};delete books[2][b][w[0]]});
  save('playersV1',books);notes(p,scope)
 },'gold']],false)
}
function confirmClear(owner,scope){
 popup('confirm','清空错题？','<p class="center">仅删除 '+ownerName(owner)+' 在「'+(scope===-1?'全部题库':grades[scope])+'」的 '+missedWords(owner,scope).length+' 条错题记录。</p>',
 [['确认清空',()=>{if(scope<0)books[owner]=emptyBook();else books[owner][scope]={};save('playersV1',books);notes(owner===2&&!missedWords(2).length?0:owner,scope)}],['保留记录',()=>notes(owner,scope),'gold']],false)
}
$('notes').onclick=()=>notes();
function pkMenu(owner=-1,scope=-1,m=mode){
 const selected=()=>owner===-2?[reviewSource(0,scope),reviewSource(1,scope)]:[reviewSource(owner,scope)];
 const html=ownerTabs([-1,0,1,-2],owner,scope,true)+'<div class="filters">'+scopeHTML(scope)+modeHTML(m)+'</div>'+
 '<div class="stats"><b>1P　'+missedWords(0,scope).length+' 个词</b><b>2P　'+missedWords(1,scope).length+' 个词</b></div>'+
 '<div class="infoStrip" id="status"></div><p class="legend">只给自己累计连对进度。答错重新计数，连续 3 次一遍答对自动移出。</p>';
 popup('pk','错题词库 PK',html,[['返回',clearModal],['开始 PK',()=>start({sources:selected(),mode:m}),'gold']]);
 $$('#body [data-user]').forEach(el=>el.onclick=()=>pkMenu(+el.dataset.user,scope,m));
 $('scope').onchange=()=>pkMenu(owner,+$('scope').value,m);
 $('localMode').onchange=()=>pkMenu(owner,scope,+$('localMode').value);
 const counts=selected().map(s=>allowed(s.items,m).length),ok=counts.every(Boolean);
 $('status').textContent=ok?(owner===-2?'各自答自己的错题。1P 有 '+counts[0]+' 题，2P 有 '+counts[1]+' 题。':'两人抢答同一题，从'+ownerName(owner)+'的 '+counts[0]+' 道错题中抽取。'):
 (m===3&&selected().some(s=>s.items.length)?'没有足够的配套长句，请切换答题方式。':owner===-2?'双方都要有错题才能各自练习。可以选“双方”一起抢答。':'所选范围没有错题。先去对战，答错的词会自动加入。');
 setAction(ok)
}
$('wrongPK').onclick=()=>pkMenu();
function solo(owner,scope){
 let bag=[],previous=null,completed=0;
 function step(){
  const all=missedWords(owner,scope);
  if(!all.length){
   popup('practice','复习完成','<p class="center">'+ownerName(owner)+' 已掌握这个范围内的全部错题！</p>',[['回到错题本',()=>notes(owner,scope),'gold']]);return
  }
  if(!bag.length){bag=shuffle(all);if(bag.length>1&&bag.at(-1)===previous)bag.unshift(bag.pop())}
  const w=bag.pop(),e=logFor(owner,w);previous=w;
  const d=mode===2?completed%2:mode===0?0:1,gap=mode===3&&gaps.has(w),options=optionsFor(w,null,gap);
  const text=gap?esc(gaps.get(w).text).replace('___','<mark>____</mark>'):esc(w[d]);
  const content='<div class="quizHead">'+wordFrom(w)+' · 待练 '+all.length+' 词 · 连对 '+e.s+'/3</div><div class="quizWord">'+text+'</div><div class="quizGrid">'+options.map(v=>'<button>'+esc(v[1-d])+'</button>').join('')+'</div><p id="quizStatus" aria-live="polite">选出正确的'+(gap?'填空词':d?'英文':'中文')+'</p>';
  popup('practice',ownerName(owner)+' 错题练习',content,[['退出练习',()=>notes(owner,scope)],['下一题',step,'gold']]);
  setAction(false);let done=false;
  $$('.quizGrid button').forEach((b,k)=>b.onclick=()=>{
   if(done)return;done=true;completed++;
   const ok=options[k]===w;
   if(!ok){remember(owner,w);b.classList.add('incorrect');fx('miss')}
   else fx('go');
   $$('.quizGrid button').forEach((btn,j)=>{btn.disabled=true;if(options[j]===w)btn.classList.add('correct')});
   $('quizStatus').textContent=(ok?progressText(master(owner,w)):'答错了，连对归零')+' · '+w[0]+' · '+w[1];
   if(gap){document.querySelector('.quizWord').innerHTML=esc(gaps.get(w).text).replace('___','<mark>'+esc(w[0])+'</mark>');$('quizStatus').textContent+='。'+gaps.get(w).cn}
   if(!missedWords(owner,scope).length)$('actions').lastElementChild.textContent='完成';
   setAction(true)
  })
 }
 step()
}
function finish(){
 page='done';phase='done';fx('finish');
 const winner=hp[0]>hp[1]?0:hp[0]<hp[1]?1:-1;
 const missed=Array.from(errors.keys()),left=missed.filter(w=>hasMiss(-1,w));
 const content=names.map((n,i)=>'<div class="resultRow '+(i===0?'ice':'fire')+'"><span>'+icon(i===0?'ice':'fire')+' '+(i+1)+'P '+n+'</span><span>命中 '+firstHits[i]+' 次</span><span>♥ '+hp[i]+'</span></div>').join('')+
 (removed.some(Boolean)?'<p class="center">本局移出错题　1P '+removed[0]+' 个 · 2P '+removed[1]+' 个</p>':'')+
 (missed.length?'<h3>本局错题 · '+missed.length+' 个</h3>'+wordList(missed):'<p class="center">本局没有错题！</p>');
 const actions=[['回到首页',home]];
 if(left.length)actions.push(['重练错题',()=>start({sources:[reviewSource(-1,-1,left)],mode:config.mode})]);
 if(config.sources.every(playable))actions.push(['再来一局',()=>start(config),'gold']);
 else actions.push(['完成复习',home,'gold']);
 popup('end',winner<0?'势均力敌 · 平局':names[winner]+'获胜！',content,actions,false)
}

window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(e.code==='Escape'||e.code==='Space'){
  if(page==='fight'){e.preventDefault();if(modal==='pause')clearModal();else pause();return}
  if(e.code==='Escape'&&modal&&!$('dismiss').hidden){clearModal();return}
 }
 if(page!=='fight'||modal)return;
 if(inQuest()){
  if(config.form){if(/^[a-z]$/i.test(e.key)||['Enter','Backspace'].includes(e.key)){e.preventDefault();formKey(e.key)}return}
  if(/^[1-4]$/.test(e.key)){e.preventDefault();questInput(+e.key-1);return}
 }
 const key=e.code.replace('Key','');
 for(let i=0;i<2;i++){let k=keys[i].indexOf(key);if(k>=0){e.preventDefault();enableAudio();answer(i,k);return}}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();refreshClock()});
window.addEventListener('blur',()=>{if(page==='fight'&&!modal)pause()});
function resize(){
 W=scene.clientWidth;H=scene.clientHeight;dpi=Math.min(2,window.devicePixelRatio||1,2500/Math.max(1,W));
 scene.width=Math.round(W*dpi);scene.height=Math.round(H*dpi);g.setTransform(dpi,0,0,dpi,0,0);
 stage=$('sky').clientHeight;tall=W/H<.999;fontsDirty=true
}
window.addEventListener('resize',resize);new ResizeObserver(resize).observe($('game'));
function fitText(){
 fontsDirty=false;if(page==='home')return;
 function fit(el,limit,h){
  el.style.fontSize='';
  let cs=getComputedStyle(el);let size=parseFloat(cs.fontSize);
  g.font=cs.fontWeight+' '+size+'px '+cs.fontFamily;
  const w=g.measureText(el.textContent).width;
  el.style.fontSize=Math.floor(size*Math.min(1,limit/(w+2),h/size))+'px'
 }
 for(let i=0;i<cardCount();i++){
  const el=prompts[i],box=el.parentElement,hint=hints[i];
  el.style.fontSize='';hint.style.fontSize='';
  const w=box.clientWidth-2*parseFloat(getComputedStyle(box).paddingLeft);
  let hsize=parseFloat(getComputedStyle(hint).fontSize);
  while(hint.scrollWidth>w&&hsize>9)hint.style.fontSize=(--hsize)+'px';
  let size=Math.min(parseFloat(getComputedStyle(el).fontSize),box.clientHeight*.69);
  const height=box.clientHeight-hint.offsetHeight-4;
  el.style.fontSize=size+'px';
  while((el.scrollWidth>w+1||el.offsetHeight>height)&&size>9)el.style.fontSize=(size-=.5)+'px';
 }
 for(const b of buttons.flat()){
  if(!b.clientWidth)continue;
  let key=b.querySelector('kbd'),span=b.querySelector('span');
  const kw=key.offsetWidth?key.offsetWidth+parseFloat(getComputedStyle(key).left)+5:0;
  b.style.paddingLeft=kw+'px';b.style.paddingRight=(kw?5:0)+'px';
  fit(span,b.clientWidth-kw-10,b.clientHeight*.61)
 }
}
// 游戏世界的角色情况与法术位置由同一时钟驱动。
const particles=Array.from({length:44},()=>[Math.random(),Math.random(),Math.random()*6.28,Math.random()]);
function drawSky(t){
 g.save();
 for(const [u,v,a,r] of particles){
  const x=(u*W+Math.sin(t*.4+a)*W*.02),y=((v+.98-t*(.02+.012*r))%1+1)%1*stage;
  let s=(1+r*2.8)*clamp(W/1050,.64,1.5),b=.5+.5*Math.cos(a+t*1.8);
  g.globalAlpha=.22+.75*b;g.fillStyle=r>.45?'#fff8b8':'#fff';g.translate(x,y);
  g.beginPath();g.moveTo(0,-1.8*s);g.quadraticCurveTo(.15*s,-.1*s,1.3*s,0);g.quadraticCurveTo(.1*s,.2*s,0,1.8*s);g.quadraticCurveTo(-.1*s,.15*s,-1.3*s,0);g.quadraticCurveTo(-.2*s,-.1*s,0,-1.8*s);g.fill();g.translate(-x,-y)
 }
 g.restore()
}
function pad(x,y,r,side,t){
 g.save();g.translate(x,y);g.scale(1,.202);
 const c=side?(inQuest()?'94,255,104':'255,105,38'):'15,169,255';
 const f=g.createRadialGradient(0,0,0,0,0,r*1.12);f.addColorStop(0,'rgba(38,18,59,.62)');f.addColorStop(.6,'rgba(67,33,77,.34)');f.addColorStop(.88,'rgba('+c+',.28)');f.addColorStop(1,'rgba('+c+',0)');
 g.fillStyle=f;g.fillRect(-r*1.15,-r*1.15,r*2.3,r*2.3);
 g.rotate((side?1:-1)*t*.18);
 g.strokeStyle='rgb('+c+')';g.lineWidth=r*.05;g.globalAlpha=.85;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
 g.strokeStyle=side?'#ffeb91':'#aeffff';g.lineWidth=r*.022;
 for(const q of [1,.84]){g.beginPath();g.arc(0,0,r*q,0,Math.PI*2);g.stroke()}
 g.fillStyle=side?'#fff8c1':'#eaffff';
 for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(.8*r,0);g.lineTo(.93*r,-.057*r);g.lineTo(1.09*r,0);g.lineTo(.93*r,.057*r);g.closePath();g.fill()}
 g.restore()
}
function mage(i,t,elapsed){
 const lobby=page==='home',mirror=i? -1:1;
 const anchor=tall?(lobby?.24:.196):(lobby?.17:.165);
 let x=(i?1-anchor:anchor)*W;
 const compact=!lobby&&(splitMatch()||isGap());
 const size=lobby?(tall?Math.min(.49*W,.254*H):Math.min(.33*W,.602*H)):(tall?Math.min(.395*W,(compact?.172:.265)*H):Math.min(.281*W,(compact?(H<510?.202:.228):.386)*H));
 const y=stage*(lobby?(tall?.815:.836):compact?(tall?.915:.929):(tall?.902:.894));
 const attack=phase==='fly'&&i===side,hit=phase==='shown'&&side===1-i&&elapsed<620;
 const p=attack?clamp(elapsed/travel):0,damage=hit?elapsed/620:0;
 const lunge=attack?Math.sin(Math.pow(p,.55)*Math.PI):0, recoil=hit?Math.sin(Math.sqrt(damage)*Math.PI):0;
 const drift=reduce?0:Math.sin(t*2.25+i*1.55)*.006;
 const tipx=attack?(i?.094:.902):(i?.18:.83),tipy=attack?.467:.465;
 const stride=reduce?0:size*mirror*(lunge*.055-recoil*.13);
 const lift=reduce?0:size*recoil*.083;
 const px=x+stride,py=y-lift+drift*size;
 if(inQuest()&&i===1)return witchSprite(px,py,size,t,attack,hit,damage,p);
 const top=py-size,left=px-size*.5;
 const tx=left+size*tipx,ty=top+size*tipy;
 pad(x-mirror*size*.068,y-size*.007,size*(lobby?.419:.44),i,t);
 if(sheet.complete&&sheet.naturalWidth){
  const col=sheet.naturalWidth/2,row=sheet.naturalHeight/2;
  g.save();
  if(hit&&damage<.54)g.filter='brightness('+(1+.88*Math.sin(damage/.54*Math.PI))+')';
  g.drawImage(sheet,i*col,attack?row:0,col,row,left,top,size,size);
  g.restore()
 }
 paintSigil(g,tx,ty,i,t,size*.081,attack?clamp(1-p*1.55):0);
 return{x:px-mirror*.06*size,y:py-.49*size,tx,ty,size}
}
function draw(){
 if(!W||!H)return;
 g.clearRect(0,0,W,H);
 const t=now/1000,elapsed=now-since;
 drawSky(reduce?0:t);
 const points=[mage(0,t,elapsed),mage(1,t,elapsed)];
 if(phase==='fly'){
  let a=points[side],b=points[1-side],p=clamp((elapsed/travel-.07)/.93);
  const x=mix(a.tx,b.x,p),y=mix(a.ty,b.y,p)+Math.sin(p*Math.PI)*a.size*.065;
  paintSpell(g,x,y,side===1&&inQuest()?2:side,t,a.size*.105,p)
 }else if(phase==='shown'&&side>=0){
  const b=points[1-side],p=clamp(elapsed/780);
  if(elapsed<680)paintBurst(g,b.x,b.y,side===1&&inQuest()?2:side,elapsed/680,b.size*.112);
  const text=$('floatText');
  if(!text.hidden){
   text.style.top=(b.y-b.size*(.12+p*.32))+'px';text.style.left=b.x+'px';
   text.style.opacity=clamp(1-(p-.65)*3.2);
   if(p>=1)text.hidden=true
  }
 }
}
function loop(){
 tick();if(fontsDirty)fitText();
 if(!frozen)draw();
 requestAnimationFrame(loop)
}
// 单人闯关
const witch=new Image();witch.src="witch.webp";root.style.setProperty('--witch-image','url("'+witch.src+'")');
const questRoutes=['1–3 年级','4–6 年级','新概念','句子填词','单词变形'];
const grammarNames=['名词复数','动词第三人称单数','现在分词','一般过去时','形容词比较级','形容词最高级'];
const grammarPools=[[0,50],[50,100],[100,150],[150,200],[200,240],[240,280]].map(([lo,hi])=>FORM_TASKS.slice(lo,hi));
const routeProgress=read('questStars1',questRoutes.map(()=>Array(12).fill(0)));
const formBook=read('formMisses1',{});
let route=clamp(+read('questRoute1',0),0,4)|0,level=0,questDeck=[],currentForm=null,typed='',stageErrors=[],nextForm=false;
const enemyHead=document.querySelector('.hp.fire b'),oldEnemyHead=enemyHead.innerHTML;
const sortedStage=(pool,i,n)=>pool.slice(Math.floor(pool.length*i/n),Math.floor(pool.length*(i+1)/n));
const formId=q=>String(FORM_TASKS.indexOf(q));
const formList=()=>FORM_TASKS.filter(q=>formBook[formId(q)]);
function stageData(r,l){
 const level=l+1;
 if(r<2){
  const grade=1+r*3+Math.floor(l/4),s=getSource('g'+grade),p=l%4;
  return {label:s.label+' · '+['起步','进阶','挑战','决战'][p],items:sortedStage(s.items,p,4)}
 }
 if(r===2)return getSource('n'+level);
 if(r===3){
  const which=Math.floor(l/2)+1,s=getSource('g'+which);
  return {label:s.label+' · 句子填词 '+(l%2+1),items:sortedStage(allowed(s.items,3),l%2,2)}
 }
 return {label:grammarNames[l>>1]+' '+(l%2+1),items:sortedStage(grammarPools[l>>1],l%2,2)}
}
const highestOpen=r=>{const next=routeProgress[r].findIndex(v=>!v);return next<0?11:next};
function resetQuestUI(){
 $('duel').classList.remove('quest','morph');$('spellKeyboard').hidden=true;enemyHead.innerHTML=oldEnemyHead;
 $('duel').setAttribute('aria-label','双人答题区')
}
function questSelect(r=route,chosen=highestOpen(r)){
 if(page!=='home')home();
 route=r;save('questRoute1',r);level=clamp(chosen,0,highestOpen(r));
 const stars=routeProgress[r],frontier=highestOpen(r),s=stageData(r,level);
 const labels=questRoutes.map((n,k)=>'<button data-route="'+k+'" aria-pressed="'+(k===r)+'">'+n+'</button>').join('');
 const levels=stars.map((v,k)=>'<button data-level="'+k+'" '+(k>frontier?'disabled':'')+' aria-pressed="'+(k===level)+'"><b>'+(k+1)+'</b><small>'+(k>frontier?'未解锁':v?'★'.repeat(v):'待挑战')+'</small></button>').join('');
 const summary='<div class="witchLine"><i></i><div><b>击败老巫婆</b>　'+stars.filter(Boolean).length+' / 12 关<br><span>答对发射冰晶，答错或超时被击中。双方各 10 点血。</span></div></div>';
 const info='<div class="questInfo"><b>第 '+(level+1)+' 关 · '+esc(s.label)+'</b><span>'+(r===4?'根据原形拼写，按回车或提交':r===3?'根据句意选择正确的英文词':r===2?'第一册 · 中英文双向抢答':'中英文双向抢答')+'</span></div>';
 const actions=[['返回',clearModal]];
 if(r===4&&formList().length)actions.push(['错题重练 '+formList().length,()=>beginQuest(true)]);
 actions.push([stars[level]?'再次挑战':'开始闯关',()=>beginQuest(false),'gold']);
 popup('questSelect','单人闯关',summary+'<div class="questTabs">'+labels+'</div><div class="levels">'+levels+'</div>'+info,actions);
 $$('.questTabs button').forEach((b,i)=>b.onclick=()=>{fx('tap');questSelect(i)});
 $$('.levels button').forEach((b,i)=>b.onclick=()=>{fx('tap');questSelect(route,i)})
}
$('adventure').onclick=()=>{enableAudio();fx('tap');questSelect()};
function witchSprite(px,py,size,t,cast,hit,damage,p){
 const sw=cast?1039:735,sh=887,dx=px-size*(cast?.64:.409),dy=py-size*.997;
 pad(px+size*.042,py-size*.007,size*.406,1,t);
 if(witch.complete&&witch.naturalWidth){
  g.save();
  if(hit&&damage<.54)g.filter='brightness('+(1+.88*Math.sin(damage/.54*Math.PI))+')';
  g.drawImage(witch,cast?735:0,0,sw,sh,dx,dy,sw/sh*size,size);g.restore()
 }
 const tx=dx+size*(cast?.09:.077),ty=dy+size*(cast?.506:.484);
 paintSigil(g,tx,ty,2,t,size*.1,cast?clamp(1-p*1.55):0);
 return {x:px,y:py-.49*size,tx,ty,size}
}
function beginQuest(review=false){
 const s=review?{label:'变形错题重练',items:formList()}:stageData(route,level);
 if(!s.items.length)return questSelect(route,level);
 clearModal();enableAudio();fx('go');
 config={solo:true,form:route===4,review,sources:[s],mode:route>=3?3:2};
 turn=0;hp=[hearts,hearts];firstHits=[0,0];stageErrors=[];side=-1;questDeck=[];currentForm=null;roundWords=[];dirDeck=[];nextForm=false;
 inputTime=review?45000:route===4?42000-level*1200:route===3?32000-level*1000:((route===0?19000:17000)-level*650);
 showTime=route===4?5800:route===3?3800:2100;
 phase='ready';since=now;switchPage('fight');
 $('duel').classList.remove('two');$('duel').classList.add('quest');
 $('duel').classList.toggle('long',isGap());$('duel').classList.toggle('morph',config.form);
 $('duel').setAttribute('aria-label','单人闯关答题区');
 $('spellKeyboard').hidden=!config.form;$('formFeedback').hidden=true;$('keyRows').hidden=false;
 $('typedWord').textContent='';$('rootWord').textContent='单词变形';$('sendForm').disabled=true;
 enemyHead.innerHTML=icon('star')+'老巫婆<strong id="points1"></strong>';
 life();$('floatText').hidden=true;prompts[1].parentElement.hidden=true;
 $('roundCount').textContent=review?'错题重练':'第 '+(level+1)+' 关';
 hints[0].textContent=s.label;prompts[0].textContent='准备挑战';$('track').hidden=true;fontsDirty=true;
 boardInfo[0].textContent=questRoutes[route]+' · '+(level+1)+' / 12';boardLabels[0].textContent='准备答题';
 buttons[0].forEach((b,k)=>{b.disabled=true;b.className='';b.querySelector('kbd').textContent=String(k+1);b.querySelector('span').textContent=String(k+1)})
}
function pauseQuest(){
 popup('pause','闯关暂停','<p class="center">'+esc(config.sources[0].label)+'</p><button class="soundSwitch"></button>',[['选关',()=>questSelect(route,level)],['重新挑战',()=>beginQuest(config.review)],['继续闯关',clearModal,'gold']])
}
function questQuestion(){
 const s=config.sources[0];
 if(config.review&&!formList().length){endQuest();return}
 if(config.review)questDeck=questDeck.filter(q=>formBook[formId(q)]);
 if(!questDeck.length){
  questDeck=shuffle(config.review?formList():s.items);
  if(questDeck.length>1&&questDeck.at(-1)===(config.form?currentForm:roundWords[0]))questDeck.unshift(questDeck.pop())
 }
 turn++;side=-1;phase='ask';since=now;nextForm=false;
 const target=questDeck.pop();
 $('floatText').hidden=true;$('track').hidden=false;$('bar').style.transform='scaleX(1)';$('bar').classList.remove('low');
 if(config.form){
  currentForm=target;typed='';$('typedWord').textContent='';$('rootWord').textContent='原形　'+target[0];$('sendForm').disabled=true;
  $('keyRows').hidden=false;$('formFeedback').hidden=true;
  hints[0].textContent=(config.review?'错题重练':grammarNames[level>>1])+' · 用 '+target[0]+' 的正确形式填空';
  prompts[0].innerHTML=esc(target[2]).replace('___','<mark>____</mark>')
 }else{
  if(!dirDeck.length)dirDeck=shuffle([0,1]);
  direction=isGap()?1:dirDeck.pop();roundWords=[target];
  choices=[optionsFor(target,s,isGap())];
  hints[0].textContent=isGap()?'根据句意选词填空':direction?'选出对应的英文':'选出对应的中文';
  prompts[0].innerHTML=isGap()?esc(gaps.get(target).text).replace('___','<mark>____</mark>'):esc(target[direction]);
  buttons[0].forEach((b,k)=>{
   b.disabled=false;b.className='';const label=choices[0][k][1-direction];
   b.querySelector('span').textContent=label;b.setAttribute('aria-label','选项 '+(k+1)+' '+label)
  })
 }
 fontsDirty=true;questClock()
}
function questClock(){
 const age=now-since,p=clamp(age/inputTime),sec=Math.max(0,Math.ceil((inputTime-age)/1000));
 $('bar').style.transform='scaleX('+(1-p)+')';$('bar').classList.toggle('low',p>.73);
 if(config.form)$('roundCount').textContent=(config.review?'重练':'第 '+(level+1)+' 关')+' · '+sec+' 秒';
 else boardLabels[0].textContent='老巫婆施法倒计时　'+sec+' 秒'
}
function questTick(){
 const elapsed=now-since;
 if(phase==='ready'&&elapsed>=1450){questQuestion();fx('go')}
 else if(phase==='ask'){
  if(elapsed>=inputTime)resolveQuest(false,-1,true);
  else questClock()
 }else if(phase==='fly'&&elapsed>=travel){
  hp[1-side]--;life();phase='shown';since=now;fx('hit',side);$('floatText').textContent='−1 ♥';$('floatText').hidden=false;
  if(config.form){$('formNext').disabled=false;nextForm=true}
 }else if(phase==='shown'&&elapsed>=showTime)advanceQuest()
}
function advanceQuest(){
 nextForm=false;
 if(hp.includes(0)||(config.review&&!formList().length))endQuest();
 else questQuestion()
}
function questInput(k){
 if(frozen||page!=='fight'||phase!=='ask'||config.form)return;tick();
 if(phase==='ask')resolveQuest(choices[0][k]===roundWords[0],k,false)
}
function formKey(key){
 if(!inQuest()||!config.form||frozen||phase!=='ask')return;
 tick();if(phase!=='ask')return;
 if(key==='Enter'){if(typed.length)resolveQuest(typed===currentForm[1].toLowerCase(),-1,false);return}
 if(key==='Backspace')typed=typed.slice(0,-1);
 else if(/^[a-z]$/i.test(key)&&typed.length<18)typed+=key.toLowerCase();
 $('typedWord').textContent=typed;$('sendForm').disabled=!typed.length;fx('tap')
}
for(const keys of ['qwertyuiop','asdfghjkl','zxcvbnm<']){
 const row=document.createElement('div');
 for(const key of keys){
  const b=document.createElement('button');b.type='button';b.textContent=key==='<'?'⌫':key;b.setAttribute('aria-label',key==='<'?'退格':key);
  b.onclick=()=>formKey(key==='<'?'Backspace':key);row.append(b)
 }
 $('keyRows').append(row)
}
$('sendForm').onclick=()=>formKey('Enter');
$('formNext').onclick=()=>{if(nextForm&&phase==='shown'&&!frozen)advanceQuest()};
function resolveQuest(ok,k,timeout){
 side=ok?0:1;phase='fly';since=now;firstHits[side]++;fx('cast',side);
 $('track').hidden=true;
 let verdict=ok?'答对了！':timeout?'时间到，老巫婆施法！':'答错了，老巫婆施法！';
 if(config.form){
  const q=currentForm,id=formId(q);
  if(!ok){formBook[id]={n:(formBook[id]?.n||0)+1,s:0};stageErrors.push(q)}
  else if(formBook[id]){
   const n=++formBook[id].s;if(n===3)delete formBook[id];verdict=progressText(n)
  }
  save('formMisses1',formBook);
  hints[0].textContent=verdict;
  prompts[0].innerHTML=esc(q[2]).replace('___','<mark>'+esc(q[1])+'</mark>')+'<small>'+esc(q[3])+'</small>';
  $('roundCount').textContent=config.review?'错题重练':'第 '+(level+1)+' 关';
  $('sendForm').disabled=true;$('keyRows').hidden=true;$('formFeedback').hidden=false;
  $('formAnswer').textContent=q[0]+' → '+q[1]+(!ok&&typed?'　你填了 '+typed:'');$('formRule').textContent=q[4];
  $('formNext').disabled=true;$('formNext').textContent=hp[1-side]===1||config.review&&!formList().length?'查看结果':'下一题'
 }else{
  const w=roundWords[0];
  if(ok){const n=master(0,w);if(n)verdict=progressText(n)}
  else{remember(0,w);stageErrors.push(w)}
  hints[0].textContent=verdict;
  prompts[0].innerHTML=isGap()?esc(gaps.get(w).text).replace('___','<mark>'+esc(w[0])+'</mark>')+'<small>'+esc(gaps.get(w).cn)+'</small>':esc(w[0]+' · '+w[1]);
  boardLabels[0].textContent=ok?'冰晶命中！':'看一看正确答案';
  buttons[0].forEach((b,j)=>{b.disabled=true;b.className=choices[0][j]===w?'good':j===k?'bad':'dim'})
 }
 fontsDirty=true
}
function endQuest(){
 page='done';phase='done';fx('finish');
 const review=config.review,won=hp[0]>0&&(hp[1]===0||review&&!formList().length);
 const score=won?hp[0]>=9?3:hp[0]>=6?2:1:0;
 if(won&&!review){routeProgress[route][level]=Math.max(score,routeProgress[route][level]);save('questStars1',routeProgress)}
 const misses=Array.from(new Set(stageErrors));
 let details='<div class="questScore">'+(won&&!review?'★'.repeat(score)+'☆'.repeat(3-score):'')+'</div><p class="center">'+esc(config.sources[0].label)+'　答对 '+firstHits[0]+' 题　失误 '+firstHits[1]+' 题</p>';
 if(misses.length){
  details+='<h3>'+(config.form?'变形错题 · 可在单词变形中重练':'已记入 1P 错题本')+'</h3>';
  details+=misses.map(w=>'<div class="missLine"><b>'+esc(config.form?w[0]+' → '+w[1]:w[0])+'</b><span>'+esc(config.form?w[4]:w[1])+'</span></div>').join('')
 }else details+='<p class="center">全部答对！</p>';
 const actions=[['选关',()=>questSelect(route,level)],['回首页',home]];
 if(review){if(formList().length)actions.push(['继续重练',()=>beginQuest(true),'gold'])}
 else if(won&&level<11)actions.push(['下一关',()=>{level++;beginQuest()},'gold']);
 else actions.push(['再试一次',()=>beginQuest(),'gold']);
 popup('questEnd',review?'错题重练结束':won?(level===11?'全线通关！':'闯关成功！'):'再挑战一次吧',details,actions,false)
}

resize();sheet.onload=()=>draw();loop();
