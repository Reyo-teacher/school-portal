(() => {
'use strict';
const bank=window.MLMockBank;
const home=document.getElementById('mock-home'), view=document.getElementById('mock-view'), cards=document.getElementById('mock-cards'), startNew=document.getElementById('mock-new');
if (!bank || !home || !view || !cards || !startNew) return;
const HISTORY='school-portal:ml-mock-history:v1', SESSION='school-portal:ml-mock-draft:v2:', PREVIOUS='school-portal:ml-mock-last-form:v1', LIMIT=20*60*1000;
const LETTERS=['А','Б','В','Г','Д'];
const LEVELS={A:'A · базовый',B:'B · средний',C:'C · сложный'};
const elem=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==null&&txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el};
const anchor=(txt,dest,cls='ent-btn')=>{const a=elem('a',txt,cls);a.href=dest;return a};
const btn=(txt,fn,cls='ent-btn')=>{const b=elem('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b};
function get(area,key,fallback) {try{return JSON.parse(window[area].getItem(key))??fallback}catch{return fallback}}
function set(area,key,value) {try{window[area].setItem(key,JSON.stringify(value));return true}catch{return false}}
function remove(area,key) {try{window[area].removeItem(key)}catch{}}
function history(){const h=get('localStorage',HISTORY,[]);return Array.isArray(h)?h:[]}
const attempts=Object.create(null), completed=Object.create(null);
let seed=null, items=null, state=null, timer=null, since=null, expiryLabel=null, countLabel=null, awaiting=false;
function label(seed){return seed<=9?'Вариант '+seed:'Новый набор · '+seed}
function mmss(sec){return String(Math.floor(Math.max(0,sec)/60)).padStart(2,'0')+':'+String(Math.max(0,sec)%60).padStart(2,'0')}
function titleFocus(node){node.tabIndex=-1;requestAnimationFrame(()=>{if(!node.isConnected)return;node.focus({preventScroll:true});node.scrollIntoView({block:'start'})})}
function snapClock(){
 if(!state || since===null) return;
 const now=Date.now(), stop=state.mode==='exam'?Math.min(now,state.ends):now;
 state.ms[state.pos]+=Math.max(0,stop-since);
 since=document.hidden?null:now;
}
function save(){if(state){attempts[seed]=state;set('sessionStorage',SESSION+seed,state)}}
function suspend(){if(timer!==null)clearInterval(timer);timer=null;snapClock();save();since=null}
function loadState(s){
 const candidate=attempts[s]??get('sessionStorage',SESSION+s,null);
 if(!candidate||!['exam','practice'].includes(candidate.mode)||!Number.isFinite(candidate.started)||!Number.isInteger(candidate.pos)||candidate.pos<0||candidate.pos>9)return null;
 if(candidate.mode==='exam'&&!Number.isFinite(candidate.ends))return null;
 if(!Array.isArray(candidate.picks)||candidate.picks.length!==10||candidate.picks.some(x=>x!==null&&(!Number.isInteger(x)||x<0||x>=LETTERS.length)))return null;
 if(!Array.isArray(candidate.ms)||candidate.ms.length!==10||candidate.ms.some(x=>!Number.isFinite(x)||x<0))return null;
 if(!Array.isArray(candidate.flags)||candidate.flags.length!==10||candidate.flags.some(x=>typeof x!=='boolean'))return null;
 return candidate;
}
function recommendNew(){
 const hs=history();
 const seen=new Set(hs.map(e=>e?.form));
 const previous=get('localStorage',PREVIOUS,hs.at(-1)?.form);
 if(previous)seen.add(previous);
 const prev=new Set((bank.form(previous)||[]).map(x=>x.id));
 let selected=10,best=11;
 for(let i=0;i<64;i++){
  const s=10+Math.floor(Math.random()*999999989);
  if(seen.has(s))continue;
  const overlap=bank.form(s).filter(x=>prev.has(x.id)).length;
  if(overlap<best){selected=s;best=overlap}
  if(!overlap)break;
 }
 return selected;
}
function populateCards(){
 cards.replaceChildren();
 const store=history();
 for(let i=1;i<=9;i++){
  const record=store.slice().reverse().find(x=>x?.form===i);
  const a=anchor(label(i),'#variant-'+i,'mock-card');
  const caption=record?'Последний результат: '+record.score+'/10':i===1?'Можно начать с него':'10 заданий · все темы';
  a.append(elem('small',caption));cards.append(a);
 }
 cards.hidden=false;startNew.hidden=false;
}
function route(){
 suspend();
 expiryLabel=null;countLabel=null;awaiting=false;state=null;
 if(location.hash==='#new'){location.replace('#variant-'+recommendNew());return;}
 const parsed=location.hash.match(/^#variant-(\d{1,9})$/);
 const num=parsed?Number(parsed[1]):0;
 const form=bank.form(num);
 if(!form){seed=null;items=null;home.hidden=false;view.hidden=true;document.title='Пробники ЕНТ · Математическая грамотность';populateCards();window.scrollTo(0,0);return;}
 seed=num;items=form;home.hidden=true;view.hidden=false;
 document.title=label(seed)+' · Пробники ЕНТ';
 if(completed[seed]){renderResult(completed[seed]);return}
 state=loadState(seed);
 if(state){resume();return;}
 renderIntro();
}
function renderIntro(){
 const panel=elem('div',null,'mock-panel');
 const h=elem('h1',label(seed));panel.append(elem('p','Математическая грамотность · все 10 тем','ent-kicker'),h);
 panel.append(elem('p','В каждом задании один верный ответ из пяти. Переходи между заданиями в любом порядке. Ответы и разбор откроются после завершения.'));
 const buttons=elem('div',null,'ent-actions');
 buttons.append(btn('Начать с таймером · 20 минут',()=>start('exam'),'ent-btn primary'),btn('Без ограничения времени',()=>start('practice')),anchor('К списку пробников','#vybor'));
 panel.append(buttons,elem('p','В режиме с таймером ответы автоматически проверятся по истечении 20 минут. Это тренировочный лимит.','mock-sub'));
 if(seed<=9)panel.append(anchor('Печатный вариант','ml-mock-print.html#pechat-'+seed));
 view.replaceChildren(panel);titleFocus(h);
}
function start(mode){
 const now=Date.now();
 state={mode,started:now,ends:mode==='exam'?now+LIMIT:null,picks:Array(10).fill(null),flags:Array(10).fill(false),ms:Array(10).fill(0),pos:0};
 set('localStorage',PREVIOUS,seed);
 save();resume();
}
function resume(){
 since=document.hidden?null:Date.now();
 if(state.mode==='exam'&&Date.now()>=state.ends){finish(true);return;}
 renderQuestion(true);update();
 timer=setInterval(update,500);
}
function update(){
 if(!state)return;
 if(state.mode==='exam'&&Date.now()>=state.ends){finish(true);return;}
 if(expiryLabel){
  const s=Math.max(0,Math.ceil((state.ends-Date.now())/1000));
  expiryLabel.textContent='Осталось '+mmss(s);
  expiryLabel.classList.toggle('is-low',s<=180);
 }
}
function move(pos){
 if(!state||pos<0||pos>9)return;
 snapClock();state.pos=pos;awaiting=false;save();renderQuestion(true);update();
}
const ns='http://www.w3.org/2000/svg';
function visual(data){
 if(!data)return null;
 const figure=elem('figure',null,'mock-figure');
 if(data.kind==='table'){
  const table=elem('table',null,'mock-table'), thead=elem('thead'), head=elem('tr'), tbody=elem('tbody');
  table.append(elem('caption',data.caption),thead,tbody);
  for(const x of data.headers){const th=elem('th',x);th.scope='col';head.append(th)}thead.append(head);
  for(const row of data.rows){const tr=elem('tr');row.forEach((x,i)=>{
   const c=elem(i===0?'th':'td',x);if(i===0)c.scope='row';tr.append(c)
  });tbody.append(tr);}
  figure.append(table);
 }else if(data.kind==='sector'){
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 260 145');svg.setAttribute('role','img');svg.setAttribute('aria-label',data.label+': '+data.angle+' градусов');
  const add=(name,attrs,txt=null)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;svg.append(e)};
  const cx=65,cy=72,r=42,a=(data.angle-90)*Math.PI/180;
  add('circle',{cx,cy,r,fill:'#f0e4f9',stroke:'#5e3a85','stroke-width':2});
  add('path',{d:`M${cx} ${cy}L${cx} ${cy-r} A${r} ${r} 0 ${data.angle>180?1:0} 1 ${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)} Z`,fill:'#fac96e',stroke:'#795016','stroke-width':2});
  add('text',{x:124,y:70,fill:'#291b3b','font-size':16,'font-weight':750},data.label+':');
  add('text',{x:124,y:94,fill:'#291b3b','font-size':16},data.angle+'°');
  figure.append(svg);
 }else return null;
 return figure;
}
function board(){
 const nav=elem('nav',null,'mock-board');nav.setAttribute('aria-label','Номера заданий');
 for(let i=0;i<10;i++){
  const number=btn(String(i+1),()=>move(i),'');
  number.dataset.number=String(i);
  if(i===state.pos)number.setAttribute('aria-current','step');
  nav.append(number);
 }
 refreshBoard(nav);return nav;
}
function refreshBoard(nav){
 for(const n of nav.children){
  const i=Number(n.dataset.number), ok=state.picks[i]!==null, marked=state.flags[i];
  n.classList.toggle('mock-answered',ok);n.classList.toggle('mock-flag',marked);
  n.setAttribute('aria-label','Задание '+(i+1)+(ok?', ответ есть':', без ответа')+(marked?', на повтор':''));
 }
 if(countLabel)countLabel.textContent='Отвечено: '+state.picks.filter(a=>a!==null).length+'/10. ★ — вернуться позже.';
}
function renderQuestion(focus=false){
 if(!state)return;
 const {pos}=state, t=items[pos], panel=elem('div',null,'mock-panel');
 const top=elem('div',null,'mock-topline');top.append(anchor('← К вариантам','#vybor'));
 expiryLabel=null;
 if(state.mode==='exam'){expiryLabel=elem('span','', 'mock-clock');expiryLabel.setAttribute('role','timer');expiryLabel.setAttribute('aria-live','off');top.append(expiryLabel)}
 else top.append(elem('span','Без ограничения времени','mock-sub'));
 panel.append(top);
 countLabel=elem('p','','mock-sub');countLabel.setAttribute('aria-live','polite');
 const nav=board();panel.append(nav,countLabel);
 const field=elem('fieldset',null,'mock-question'), questionTitle=elem('legend','Задание '+(pos+1)+' из 10');
 field.append(questionTitle,elem('p',t.question,'mock-statement'));
 const f=visual(t.visual);if(f)field.append(f);
 const choices=elem('div',null,'mock-choices');
 for(const [i,s] of t.choices.entries()){
  const label=elem('label',null,'mock-option'),radio=elem('input');radio.type='radio';radio.name='mock-choice';radio.value=String(i);
  const answer=elem('span',LETTERS[i]+'. '+s);
  radio.checked=state.picks[pos]===i;
  radio.addEventListener('change',()=>{if(!state)return;state.picks[pos]=i;snapClock();save();refreshBoard(nav);});
  label.append(radio,answer);choices.append(label);
 }
 field.append(choices);panel.append(field);
 const controls=elem('div',null,'mock-controls');
 const back=btn('← Назад',()=>move(pos-1));back.disabled=pos===0;
 const mark=btn(state.flags[pos]?'Снять отметку':'★ Вернуться позже',()=>{
  state.flags[pos]=!state.flags[pos];mark.setAttribute('aria-pressed',String(state.flags[pos]));mark.textContent=state.flags[pos]?'Снять отметку':'★ Вернуться позже';save();refreshBoard(nav);
 });mark.setAttribute('aria-pressed',String(state.flags[pos]));
 const next=btn(pos===9?'К первому заданию':'Дальше →',()=>move(pos===9?0:pos+1),'ent-btn primary');
 controls.append(back,mark,next);panel.append(controls);
 const end=elem('div',null,'ent-actions');
 const finishButton=btn('Завершить и проверить',()=>warnBlank());
 end.append(finishButton);panel.append(end);
 const confirmArea=elem('div',null,'mock-alert');confirmArea.setAttribute('role','region');confirmArea.hidden=true;
 panel.append(confirmArea);view.replaceChildren(panel);
 function warnBlank(){
  const blanks=state.picks.filter(x=>x===null).length;
  if(!blanks){finish(false);return;}
  if(awaiting)return;awaiting=true;
  const p=elem('p','Без ответа: '+blanks+'. Они будут засчитаны как неверные.');
  const actions=elem('div',null,'ent-actions');
  const skip=btn('Завершить всё равно',()=>finish(false),'ent-btn primary');
  const keep=btn('К первому пропуску',()=>move(state.picks.indexOf(null)));
  const hide=btn('Продолжить',()=>{awaiting=false;confirmArea.hidden=true;finishButton.focus()});
  actions.append(skip,keep,hide);confirmArea.replaceChildren(p,actions);confirmArea.hidden=false;skip.focus();
 }
 if(focus){questionTitle.tabIndex=-1;requestAnimationFrame(()=>{if(!panel.isConnected)return;questionTitle.focus({preventScroll:true});panel.scrollIntoView({block:"start"});});}
}
function finish(expired){
 if(!state)return;
 if(timer!==null)clearInterval(timer);timer=null;
 snapClock();since=null;
 const picked=state.picks.slice(), seconds=state.ms.map(n=>Math.round(n/1000)), analysis=items.map((t,i)=>t.correct===picked[i]);
 const missed=[...new Set(items.flatMap((t,i)=>analysis[i]?[]:[t.topic]))];
 const now=Date.now(), row={date:new Date(now).toISOString(),form:seed,score:analysis.filter(Boolean).length,
  mode:state.mode,seconds,topics:items.map(t=>t.topic),results:analysis,missed};
 const blank=picked.filter(x=>x===null).length;
 const result={row, picked, total:Math.max(0,Math.round(((expired?state.ends:now)-state.started)/1000)), expired,blank};
 result.stored=set('localStorage',HISTORY,[...history(),row].slice(-60));
 for(const topic of missed){try{window.MLReview?.note(topic,'ml-format.html#tema-'+topic)}catch{}}
 delete attempts[seed];remove('sessionStorage',SESSION+seed);
 state=null;awaiting=false;
 completed[seed]=result;renderResult(result);
}
function renderResult(result){
 const {row,picked,total,expired,blank,stored}=result, panel=elem('div',null,'mock-panel'), head=elem('header',null,'mock-result-head');
 const h=elem('h1','Результат: '+row.score+' из 10');
 head.append(elem('p',label(seed)+(expired?' · время истекло':''),'ent-kicker'),h,elem('p','Время: '+mmss(total)+' · '+(blank?'без ответа: '+blank:'на все задания есть ответ')),elem('p',stored?'Результат сохранён в этом браузере.':'Не удалось сохранить результат в этом браузере.','mock-sub'));
 panel.append(head);
 if(row.missed.length){
  panel.append(elem('h2','Что повторить'));
  const topics=elem('div',null,'mock-badge-list');
  for(const topic of row.missed)topics.append(anchor(bank.topics[topic],'ml-format.html#tema-'+topic,''));
  panel.append(topics);
 }else panel.append(elem('p','Все ответы верные. Попробуй другой набор, чтобы проверить навык на новых условиях.'));
 const actions=elem('div',null,'ent-actions');
 actions.append(anchor('Новый набор →','#new','ent-btn primary'),anchor('Все пробники','#vybor'));
 panel.append(actions);
 let share=null;
 if(window.PortalResultShare?.mount){
  share=elem('div');panel.append(share);
 }
 panel.append(elem('h2','Разбор по заданиям'));
 for(const [i,t] of items.entries()){
  const correct=row.results[i], answer=picked[i], review=elem('article',null,'mock-review-row'+(correct?'':' is-wrong'));
  const stateLabel=correct?'Верно':answer===null?'Без ответа':'Ошибка';
  review.append(elem('h3',(i+1)+'. '+stateLabel),elem('p',bank.topics[t.topic]+' · '+LEVELS[t.level]+' · '+mmss(row.seconds[i]),'mock-sub'));
  if(!correct||t.visual){const details=elem('details');details.append(elem('summary','Условие'),elem('p',t.question));
    const fig=visual(t.visual);if(fig)details.append(fig);review.append(details);}
  if(!correct&&answer!==null)review.append(elem('p','Твой ответ: '+t.choices[answer]));
  review.append(elem('p','Верный ответ: '+t.answer+'. '+t.reason));panel.append(review);
 }
 view.replaceChildren(panel);
 if(share)window.PortalResultShare.mount(share,{subject:'Математическая грамотность',title:label(seed),score:row.score,max:10,topics:row.missed.map(t=>bank.topics[t]),blank});
 titleFocus(h);
}
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>suspend());
window.addEventListener('pageshow',e=>{if(e.persisted)route()});
document.addEventListener('visibilitychange',()=>{
 if(!state)return;
 snapClock();save();
 since=document.hidden?null:Date.now();
 update();
});
route();
})();
