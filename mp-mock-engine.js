(function(){
'use strict';
const B=window.MPMock, S='school-portal:mp-mock-v1:';
const host=document.getElementById('root'), hero=document.getElementById('hero'), format=document.getElementById('format');
const fmtTime=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;};
const KEY='ABCDEF', modeLabel={exam:'С таймером',free:'Без лимита'};
const topics=t=>`mp-format.html#topic-${t}`;
const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(S+name))??fallback;}catch{return fallback;}};
const write=(name,value)=>{try{localStorage.setItem(S+name,JSON.stringify(value));}catch{}};
const getInt=(v,a,b,def=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:def;
const safeSeed=v=>getInt(Number(v),1,999999999,1);
let active=null, rendered=null, since=0, tick=null;
function make(tag,str,parent,klass){
 const el=document.createElement(tag);if(str!==null&&str!==undefined)el.textContent=str;if(klass)el.className=klass;if(parent)parent.append(el);return el;
}
function btn(parent,text,fn,klass='',attrs={}){
 const x=make('button',text,parent,klass);x.type='button';
 Object.entries(attrs).forEach(([key,val])=>x.setAttribute(key,val));x.addEventListener('click',fn);return x;
}
function link(parent,text,url,klass='button'){
 const x=make('a',text,parent,klass);x.href=url;return x;
}
function focus(x){x.setAttribute('tabindex','-1');x.focus({preventScroll:true});}
function go(v){if(location.hash===v)route();else location.hash=v;}
function title(e,str){return make('h2',str,e);}
function card(klass=''){return make('section',null,host,`card ${klass}`.trim());}
function boardLabel(i,filled,flag){return `Задание ${i+1}${filled?', ответ дан':''}${flag?', отмечено':''}`;}
function mode(){return /^#variant-(\d{1,9})$/.test(location.hash)?Number(location.hash.slice(9)):0;}
function readHistory(){const a=read('history',[]);return Array.isArray(a)?a.filter(x=>x&&Number.isInteger(x.score)&&x.score>=0&&x.score<=50&&Number.isFinite(x.ended)):[];}
function readDraft(){
 const a=read('draft',null);
 if(!a||!Number.isInteger(a.seed)||a.seed<1||a.seed>999999999||!['exam','free'].includes(a.mode)||!Number.isFinite(a.started)||!Array.isArray(a.answers)||a.answers.length!==40)return null;
 const f=B.form(a.seed);
 a.index=getInt(a.index,0,39);a.marks=Array.from({length:40},(_,i)=>Boolean(a.marks?.[i]));a.times=Array.from({length:40},(_,i)=>Math.max(0,Math.min(24*3600*1000,Number(a.times?.[i])||0)));
 a.answers=f.tasks.map((t,i)=>{const x=Array.isArray(a.answers[i])?a.answers[i]:[];
  if(t.kind==='match')return Array.from({length:2},(_,j)=>getInt(x[j],0,3,-1));
  const ok=[...new Set(x.filter(n=>Number.isInteger(n)&&n>=0&&n<t.options.length))];return t.max===1?ok.slice(0,1):ok;
 });return a;
}
function shown(i){const t=rendered.tasks[i], a=active.answers[i];return t.kind==='match'?a.every(v=>v>=0):a.length>0;}
function setVisible(mode){ hero.hidden=mode==='exam';format.hidden=mode==='exam';document.body.classList.toggle('is-exam',mode==='exam');}
function save(){if(active)write('draft',active);}
function settle(){
 if(!active||!since)return;
 const end=active.mode==='exam'?Math.min(Date.now(),active.started+4800000):Date.now();
 active.times[active.index]+=Math.max(0,end-since);since=0;
}
function watch(){if(active&&!document.hidden)since=Date.now();}
function currentTime(){return active.mode==='exam'?Math.max(0,active.started+4800000-Date.now()):null;}
function outOfTime(){
 if(active?.mode==='exam'&&currentTime()===0){finish(true);return true;}return false;
}
function halt(){if(tick!==null){clearInterval(tick);tick=null;}}
function nextSeed(){let latest=getInt(read('seed',B.fixedCount),B.fixedCount,999999999,B.fixedCount);return latest<999999999?latest+1:B.fixedCount+1;}
function setup(seed){
 const f=B.form(seed),old=readDraft(), sec=card(), h=title(sec,f.name);
 make('p',`Контекст: «${f.context.title}». Задания авторские. Правильные ответы и разбор откроются только по завершении.`,sec);
 if(old&&old.seed!==seed)make('p','У вас есть незавершённая попытка. Начало другого варианта заменит её.',sec,'note');
 const actions=make('div',null,sec,'actions');
 btn(actions,'Начать с таймером · 80 минут',()=>begin(seed,'exam'),'primary');
 btn(actions,'Без ограничения времени',()=>begin(seed,'free'));
 link(actions,'← К вариантам','#');
 if(seed<=B.fixedCount)link(actions,'Печатная версия',`mp-mock-print.html#variant-${seed}`);
 focus(h);
}
function home(){
 const old=readDraft();
 if(old){const sec=card('feature');title(sec,'Незавершённая попытка');make('p',B.form(old.seed).name+' · '+modeLabel[old.mode]+'.',sec);
 btn(sec,'Продолжить попытку',()=>go(`#variant-${old.seed}`),'primary');}
 const sec=card();title(sec,'Выберите готовый вариант');
 make('p','Шесть наборов с разными данными. После них соберите новый вариант из банка.',sec,'note');
 const list=make('div',null,sec,'sets');
 for(let i=1;i<=B.fixedCount;i++)link(list,`Вариант ${i}`,`#variant-${i}`);
 const actions=make('div',null,sec,'actions');
 link(actions,'Собрать новый вариант','#new','button primary');link(actions,'Распечатать','mp-mock-print.html');link(actions,'Скачать PDF','mp-mock-booklet.pdf');
 const h=readHistory();if(h.length){const t=card();title(t,'Недавние результаты');const ul=make('ul',null,t);
 h.slice(0,6).forEach(x=>make('li',`${B.form(safeSeed(x.seed)).name}: ${x.score} из 50 · ${new Date(x.ended).toLocaleDateString('ru-KZ')}`,ul));}
}
function route(){
 halt();settle();save();active=null;rendered=null;host.replaceChildren();setVisible('home');
 if(location.hash==='#new'){history.replaceState(null,'',`#variant-${nextSeed()}`);}
 const seed=mode();if(!seed){home();return;}
 const d=readDraft();
 if(d&&d.seed===seed){active=d;rendered=B.form(seed);if(!outOfTime()){watch();exam();}return;}
 setup(seed);
}
function begin(seed,choice){
 const f=B.form(seed); active={seed,mode:choice,started:Date.now(),index:0,answers:f.tasks.map(t=>t.kind==='match'?[-1,-1]:[]),marks:Array(40).fill(false),times:Array(40).fill(0)};
 rendered=f;if(seed>B.fixedCount)write('seed',Math.max(seed,getInt(read('seed',0),0,999999999)));
 save();watch();exam();
}
function diagram(data,parent){
 if(!data)return;
 const [kind,a,b,c]=data;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 234 120');svg.setAttribute('aria-hidden','true');
 const draw=(type,attrs,text)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',type);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(text)el.textContent=text;svg.append(el);};
 if(kind==='box'){
  draw('path',{d:'M32 35h127v65H32z M32 35l37-22h127v65l-37 22 M159 35l37-22'});
  draw('text',{x:70,y:116},a+' м');draw('text',{x:177,y:103},b+' м');draw('text',{x:201,y:61},c+' м');
 }else if(kind==='arc'){
  draw('path',{d:'M28 102H214 M33 103V18 M33 101Q118-54 204 101'});
  draw('text',{x:14,y:18},'h');draw('text',{x:214,y:113},'x');
 }else{
  draw('path',{d:'M23 94h50v-20h59V54h68V34'});
  draw('text',{x:39,y:88},a);draw('text',{x:91,y:68},b);draw('text',{x:152,y:48},c);
 }
 parent.append(svg);
}
function exam(moveFocus=true){
 if(outOfTime())return;
 halt();host.replaceChildren();setVisible('exam');
 const status=make('div',null,host,'exam-status');
 const statusText=make('span','',status), timer=make('span','',status);
 if(active.mode==='exam')timer.setAttribute('role','timer');else timer.textContent='Без лимита времени';
 const grid=make('details',null,host,'card');grid.open=window.innerWidth>660;
 make('summary','Номера заданий',grid);
 const numbers=make('div',null,grid,'board');
 const now=currentTime();
 function showStatus(){
  if(!active)return;
  const count=rendered.tasks.reduce((n,t,i)=>n+Number(shown(i)),0);
  statusText.textContent=`Ответов ${count} / 40`;
  if(now!==null){const left=currentTime();timer.textContent=`Осталось ${fmtTime(left)}`;timer.classList.toggle('warning',left<=300000);}
 }
 function syncNav(i){
  const x=numbers.children[i];if(!x)return;
  x.dataset.filled=shown(i);x.dataset.flag=active.marks[i];x.setAttribute('aria-label',boardLabel(i,shown(i),active.marks[i]));
 }
 for(let i=0;i<40;i++){
  const x=btn(numbers,String(i+1),()=>seek(i),'');
  if(i===active.index)x.setAttribute('aria-current','step');
  syncNav(i);
 }
 const i=active.index,t=rendered.tasks[i], sec=card();
 const meta=make('p',null,sec,'task-kicker');
 make('span',`${rendered.name} · ${t.kind==='context'?'Контекст':t.kind==='match'?'Соответствие':t.kind==='multi'?'Множественный выбор':'Один ответ'}`,meta);make('span',t.max===1?'1 балл':'до 2 баллов',meta);
 const heading=make('h2',`Задание ${i+1} из 40`,sec,'task-title');
 if(t.kind==='context'){
  const box=make('aside',null,sec,'context'), copy=make('div',null,box);
  make('h3',rendered.context.title,copy);make('p',rendered.context.body,copy);diagram(rendered.context.diagram,box);
 }
 make('p',t.stem,sec,'stem');
 const rows=t.rows||[t.kind==='multi'?'Выберите все подходящие ответы':'Выберите один ответ'];
 for(let j=0;j<rows.length;j++){
  const set=make('fieldset',null,sec,'options');make('legend',t.rows?`${KEY[j]}. ${rows[j]}`:rows[j],set);
  const list=make('div',null,set,'tiles');
  t.options.forEach((option,k)=>{
   const label=make('label',null,list);
   const inp=make('input',null,label);inp.type=t.kind==='multi'?'checkbox':'radio';inp.name=`option-${j}`;inp.value=String(k);
   inp.checked=t.kind==='match'?active.answers[i][j]===k:active.answers[i].includes(k);
   const letter=make('span',KEY[k]+'.',label,'letter');letter.setAttribute('aria-hidden','true');
   make('span',option,label);
   inp.addEventListener('change',()=>{
    if(outOfTime())return;
    if(t.kind==='multi'){active.answers[i]=Array.from(list.querySelectorAll('input:checked'),x=>Number(x.value));}
    else if(t.kind==='match'){active.answers[i][j]=k;}
    else active.answers[i]=[k];
    save();syncNav(i);showStatus();
   });
  });
 }
 const metaActions=make('div',null,sec,'actions');
 const bookmark=btn(metaActions,active.marks[i]?'★ Убрать отметку':'☆ Вернуться позже',()=>{
  if(outOfTime())return;
  active.marks[i]=!active.marks[i];save();syncNav(i);bookmark.textContent=active.marks[i]?'★ Убрать отметку':'☆ Вернуться позже';bookmark.setAttribute('aria-pressed',String(active.marks[i]));
 },'',{'aria-pressed':String(active.marks[i])});
 btn(metaActions,'Очистить ответ',()=>{
  if(outOfTime())return;
  active.answers[i]=t.kind==='match'?[-1,-1]:[];sec.querySelectorAll('input').forEach(x=>x.checked=false);save();syncNav(i);showStatus();
 });
 const steps=make('div',null,sec,'manage');const controls=make('div',null,steps,'actions');
 const prev=btn(controls,'← Назад',()=>seek(i-1));prev.disabled=i===0;
 const next=btn(controls,'Дальше →',()=>seek(i+1));next.disabled=i===39;
 btn(steps,'Завершить и проверить',()=>{if(outOfTime())return;confirm.hidden=false;const remaining=rendered.tasks.reduce((n,x,k)=>n+Number(!shown(k)),0);confirmCopy.textContent=remaining?`Не полностью отвечено: ${remaining}. Пустые ответы дают 0, частичные соответствия оцениваются по правилам. Завершить?`:'Ответы больше нельзя будет изменить. Завершить попытку?';finishButton.focus();},'primary');
 const confirm=make('div',null,sec,'confirm');confirm.hidden=true;
 const confirmCopy=make('p','',confirm);
 const confirmActions=make('div',null,confirm,'actions');
 const finishButton=btn(confirmActions,'Завершить попытку',()=>finish(false),'primary');
 btn(confirmActions,'Вернуться к заданиям',()=>{confirm.hidden=true;steps.lastElementChild.focus();});
 link(sec,'Сохранить и выйти','#','skip-link');
 showStatus();
 if(moveFocus){window.scrollTo(0,0);focus(heading);}
 tick=setInterval(()=>{if(!active||outOfTime())return;showStatus();},1000);
}
function seek(i){
 if(!active||i<0||i>=40||outOfTime())return;
 settle();active.index=i;watch();save();exam();
}
function answer(t,arr){
 if(t.kind==='match')return t.rows.map((s,i)=>`${KEY[i]}. ${s} → ${t.options[arr[i]]||'нет ответа'}`).join('; ');
 return (arr.map(i=>t.options[i]).filter(Boolean).join('; '))||'нет ответа';
}
function finish(expired){
 if(!active)return;
 halt();settle();
 const state=active, f=rendered, max=50, points=f.tasks.map((t,i)=>B.score(t,state.answers[i])), score=points.reduce((a,b)=>a+b,0);
 const elapsed=Math.min(expired?4800:7*86400,Math.max(0,Math.round((Date.now()-state.started)/1000)));
 const misses=Object.fromEntries(f.tasks.filter((t,i)=>points[i]<t.max).map(t=>[t.topic,topics(t.topic)]));
 write('draft',null);active=null;rendered=null;
 const record={seed:state.seed,mode:state.mode,score,ended:Date.now(),seconds:state.times.map(ms=>Math.floor(ms/1000)),elapsed,missed:Object.keys(misses)};
 write('history',[record,...readHistory()].slice(0,30));
 Object.entries(misses).forEach(([topic,ref])=>window.MPRoute?.error?.(topic,ref));
 window.MPRoute?.mock?.({score,seconds:elapsed});
 host.replaceChildren();setVisible('home');window.scrollTo(0,0);
 const sec=card('feature'), h=title(sec,`Результат: ${score} из 50`);focus(h);
 make('p',`${f.name} · ${expired?'время истекло':modeLabel[state.mode]} · всего ${fmtTime(elapsed*1000)}`,sec);
 const stats=make('ul',null,sec,'summary-list');
 [['Решено полностью',points.filter((p,i)=>p===f.tasks[i].max).length],['Частичный балл',points.filter((p,i)=>p>0&&p<f.tasks[i].max).length],['Без ответа',f.tasks.filter((t,i)=>!state.answers[i].some(n=>n>=0)).length]].forEach(([label,n])=>{const item=make('li',label,stats);make('strong',String(n),item);});
 const acts=make('div',null,sec,'actions');
 link(acts,'Новый вариант →','#new','button primary');link(acts,'К вариантам','#');link(acts,'Мой маршрут','mp-route.html');
 const weak=Object.keys(misses);if(weak.length){const recap=card();title(recap,'Повторите эти темы');
 const all=make('div',null,recap,'actions');weak.forEach(t=>link(all,B.names[t],misses[t]));link(all,'Журнал ошибок','mp-route.html#journal','button primary');}
 const shareHost=make('div',null,sec);
 window.PortalResultShare?.mount(shareHost,{subject:'Профильная математика',title:f.name,score,max,topics:weak.map(t=>B.names[t]),blank:f.tasks.filter((t,i)=>!state.answers[i].some(n=>n>=0)).length});
 const report=card();title(report,'Ответы и разбор');
 if(f.context){const box=make('aside',null,report,'context'), copy=make('div',null,box);make('h3',f.context.title,copy);make('p',f.context.body,copy);diagram(f.context.diagram,box);}
 f.tasks.forEach((t,i)=>{
  const n=points[i], exp=make('details',null,report,`record ${n===t.max?'':n?'partial':'miss'}`.trim());
  make('summary',`№ ${i+1} · ${n}/${t.max} · ${B.names[t.topic]} · ${fmtTime(state.times[i])}`,exp);
  make('p',t.stem,exp,'stem');
  make('p','Ваш ответ: '+answer(t,state.answers[i]),exp);
  make('p','Верный ответ: '+answer(t,t.correct),exp);
  make('p',t.why,exp);
  link(exp,'Повторить тему →',topics(t.topic),'topic-link');
 });
}
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{settle();save();});
window.addEventListener('pageshow',e=>{if(e.persisted){route();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){settle();save();}else if(active&&!outOfTime())watch();});
route();
})();
