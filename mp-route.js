(() => {
'use strict';
const KEY='school-portal:mp-route:v1';
const old=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}};
const put=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{document.getElementById('mp-storage')?.removeAttribute('hidden');return false}};
const valid=t=>/^(?:[1-9]|1[0-8])$/.test(String(t));
const topicRef=t=>'mp-format.html#topic-'+t;
const today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const safeRef=(t,ref)=>typeof ref==='string'&&/^mp-(?:lessons\/\d{2}\.html(?:#(?:practice|task-[1-5]))?|format\.html#topic-\d{1,2}|mock\.html(?:#[\w-]+)?|route\.html#review)$/.test(ref)?ref:topicRef(t);
const signal=()=>window.dispatchEvent(new Event('mp:progress'));
const update=(fn)=>{const s=old();fn(s);const ok=put(s);signal();return ok};
window.MPRoute={
  record(t,kind){
    if(!valid(t)||!['lecture','practice'].includes(kind))return false;
    return update(s=>{const p=(s.progress??={})[t]??={};p[kind]=true;if(kind==='practice')credit(s,t)});
  },
  error(t,ref){
    if(!valid(t))return false;
    return update(s=>note(s,t,ref));
  },
  review(t){if(!valid(t))return false;return update(s=>credit(s,t));},
  mock({score,seconds}={}){
    if(!Number.isInteger(score)||score<0||score>50)return false;
    return update(s=>{const a=s.mocks??=[];a.push({score,seconds:Math.max(0,Math.round(Number(seconds)||0)),date:today()});if(a.length>60)a.shift()});
  },
  snapshot:old
};
const day=86400000, dateShift=(date,n)=>new Date(Date.parse(date)+n*day).toISOString().slice(0,10);
function note(s,t,ref){
  const prev=(s.errors??={})[t]??{count:0};
  s.errors[t]={count:(Number(prev.count)||0)+1,stage:0,due:dateShift(today(),1),ref:safeRef(t,ref)};
}
function credit(s,t){
  const e=s.errors?.[t];
  if(!e||e.stage>=3||e.due>today())return;
  e.stage++;
  e.due=e.stage===3?'':dateShift(today(),[0,2,4][e.stage]);
}
const view=document.getElementById('mp-route');
const payload=document.getElementById('mp-data');
if(!view||!payload)return;
let data;
try{data=JSON.parse(payload.textContent)}catch{return}
document.getElementById('mp-fallback').hidden=true;
function el(tag,txt,cls){const x=document.createElement(tag);if(txt!=null)x.textContent=txt;if(cls)x.className=cls;return x}
function a(txt,href,p=false){const x=el('a',txt,'mp-btn'+(p?' mp-primary':''));x.href=href;return x}
function b(txt,fn,p=false){const x=el('button',txt,'mp-btn'+(p?' mp-primary':''));x.type='button';x.onclick=fn;return x}
function row(...c){const x=el('div',null,'mp-actions');x.append(...c);return x}
function card(title,desc){const x=el('section',null,'mp-card');const h=el('h2',title);h.tabIndex=-1;x.append(h);if(desc)x.append(el('p',desc));return x}
const unknown=-1;
const session={};
for(const f of ['entry','exit']){
  const m=old().quiz?.[f];
  session[f]={picks:data.forms[f].map((_,i)=>Number.isInteger(m?.picks?.[i])&&m.picks[i]>=-1&&m.picks[i]<4?m.picks[i]:null),index:Math.max(0,Math.min(data.forms[f].length-1,Math.floor(Number(m?.index)||0))),stamp:typeof m?.stamp==='string'?m.stamp:''};
  if(session[f].picks.some(e=>e===null))session[f].stamp='';
}
function saveQuiz(f){return update(s=>{(s.quiz??={})[f]=session[f]})}
function result(f){
  if(!session[f].stamp)return null;
  const items=data.forms[f].map((q,i)=>({...q,pick:session[f].picks[i],ok:q.answer===session[f].picks[i]}));
  const total=items.filter(x=>x.ok).length;
  const by=Object.fromEntries(data.topics.map((_,i)=>[i+1,{correct:items.filter(x=>x.topic===i+1&&x.ok).length,total:items.filter(x=>x.topic===i+1).length}]));
  return {items,total,by}
}
function navigate(h){if(location.hash==='#'+h)render(true);else location.hash=h}
function state(){
  if(!result('entry')&&['plan','exit','review'].includes(location.hash.slice(1)))return 'start';
  return location.hash.slice(1)||'start';
}
function start(){
  const entry=result('entry'),ex=result('exit');
  const x=card('С чего начать','24 авторские задачи: по одной на каждую из 18 тем и 6 дополнительных проверок. Это не пробник ЕНТ и не прогноз балла.');
  x.append(el('p','Не знаешь ответ? Так и отметь. Одна удача или ошибка — только сигнал, а не вывод о теме.'));
  const met=el('div',null,'mp-metrics');
  for(const [title,value] of [['На входе',entry?entry.total+' / 24':'Не пройдена'],['После курса',ex?ex.total+' / 24':'Не пройдена'],['В журнале',String(Object.values(old().errors||{}).filter(x=>x.stage<3).length)]]){const d=el('div');d.append(el('small',title),el('strong',value));met.append(d)}
  x.append(row(entry?a('Открыть личный план','#plan',true):a(session.entry.picks.some(e=>e!==null)?'Продолжить диагностику':'Начать диагностику','#entry',true),a('Распечатать диагностику','mp-route-print.html')),met);
  if(entry)x.append(row(ex?a('Сравнить результаты','#review'):a('Повторная диагностика','#exit')));
  view.append(x);
}
function quiz(f){
  const m=session[f], items=data.forms[f], k=m.index, q=items[k];
  const x=card(f==='entry'?'Входная диагностика':'Повторная диагностика');
  const fields=el('fieldset'), options=el('div',null,'mp-options');
  const count=el('p');
  const prog=el('progress');prog.max=items.length;prog.setAttribute('aria-label','Сколько задач отмечено');
  x.append(el('b','Задание '+(k+1)+' из '+items.length+' · уровень '+q.level,'mp-eyebrow'),prog,count);
  fields.append(el('legend',q.question));
  const art=q.topic===17&&k<18?null:document.getElementById('mp-art-'+q.topic);
  if(art)fields.append(art.content.cloneNode(true));
  function opt(n, label){const r=el('label',null,'mp-option');const input=el('input');input.type='radio';input.name='pick';input.value=n;input.checked=m.picks[k]===n;input.onchange=()=>{m.picks[k]=n;saveQuiz(f);refresh()};r.append(input,el('span',label));options.append(r)}
  q.options.forEach((o,i)=>opt(i,'АБВГ'[i]+'. '+o));opt(unknown,'Пока не знаю');
  fields.append(options);x.append(fields);
  const go=n=>{if(n<0||n>=items.length)return;m.index=n;saveQuiz(f);render(true)};
  const jumps=el('details');jumps.append(el('summary','Перейти к заданию'));const jump=el('div',null,'mp-jump');
  const buttons=items.map((_,i)=>{const y=b(String(i+1),()=>go(i));if(i===k)y.setAttribute('aria-current','step');jump.append(y);return y});jumps.append(jump);
  const prev=b('Назад',()=>go(k-1));prev.disabled=k===0;
  const next=b('Дальше →',()=>go(k+1),true);next.disabled=k===items.length-1;
  const finish=b('Завершить и увидеть разбор',()=>{
    if(m.picks.some(v=>v===null))return;
    m.stamp=today();
    update(s=>{(s.quiz??={})[f]=m;const misses=new Set(items.filter((q,i)=>q.answer!==m.picks[i]).map(q=>q.topic));misses.forEach(t=>note(s,t,'mp-route.html#review'));});
    navigate(f==='entry'?'plan':'review');
  },k===items.length-1);
  function refresh(){const n=m.picks.filter(v=>v!==null).length;count.textContent='Отмечено: '+n+' из '+items.length;prog.value=n;finish.disabled=n!==items.length;buttons.forEach((u,i)=>u.classList.toggle('done',m.picks[i]!==null));}
  refresh();x.append(row(prev,next,finish),jumps);view.append(x)
}
const topicTitle=t=>data.topics[t-1][0];
function band(r){
  if(!r)return 'Нет данных';
  if(r.total===1)return r.correct?'Верно в одной задаче':'Есть сигнал: проверить тему';
  if(r.correct===r.total)return 'Уверенно на этой паре';
  if(r.correct===0)return 'Рекомендуем начать с темы';
  return 'Часть задач верна';
}
function lesson(t){return 'mp-lessons/'+String(data.topics[t-1][1]).padStart(2,'0')+'.html'}
function plan(){
  const r=result('entry'),x=card('Твой план по темам','Сначала идут темы с повторяющимися ошибками, затем с одиночными или смешанными результатами, потом успешные. При равном результате первым идёт более базовый по порядку разделов НЦТ. Тема с одной задачей требует перепроверки.');
  const weeks=el('input');weeks.type='number';weeks.min=1;weeks.max=34;weeks.value=Math.max(1,Math.min(34,Number(old().weeks)||6));weeks.id='mp-weeks';
  const deadline=el('input');deadline.type='date';deadline.id='mp-date';deadline.min=today();deadline.value=old().deadline||'';
  const wl=el('label','Недель на подготовку '),dl=el('label','Или дата ЕНТ ');wl.append(weeks);dl.append(deadline);
  const list=el('div'),daily=el('p'),seen=old().progress||{};
  const sorted=Object.keys(r.by).map(Number).sort((a,b)=>{
    const score=t=>r.by[t].correct===0?(r.by[t].total>1?0:1):r.by[t].correct<r.by[t].total?1:2;
    return score(a)-score(b)||a-b});
  function renderWeeks(){
    const n0=Number(weeks.value), dt=Date.parse(deadline.value);
    const d=Number.isFinite(dt)?Math.ceil((dt-Date.parse(today()))/(7*day)):null;
    const w=Math.max(1,Math.min(34,d===null?Math.round(n0)||6:d));
    update(s=>{s.weeks=w;s.deadline=deadline.value});if(d!==null)weeks.value=w;
    daily.textContent=(d!==null&&d<1?'Дата уже наступила. ':d!==null&&d>34?'Показаны ближайшие 34 недели. ':'')+'Входной результат: '+r.total+' из 24. План на '+w+' нед.';
    list.replaceChildren();
    const slots=Math.min(w,sorted.length);
    for(let week=1;week<=slots;week++){
      const group=el('details',null,'mp-week');group.open=week===1;let n=week;
      group.append(el('summary','Неделя '+n));
      sorted.slice(Math.floor((week-1)*sorted.length/slots),Math.floor(week*sorted.length/slots)).forEach(t=>{
        const q=r.by[t],d=el('div',null,'mp-topic');
        const n=q.correct===q.total?5:8, p=seen[t];
        d.append(el('h3',topicTitle(t)),el('p',q.correct+' / '+q.total+' · '+band(q)+(p?.practice?' · практика отмечена':p?.lecture?' · лекция отмечена':'')),
          el('p','Начни с '+n+' задач: '+(n===8?'5 заданий тренировки и 3 новых варианта.':'5 пошаговых задач.')),
          row(a('Первая лекция',lesson(t)),a('Практика',lesson(t)+'#practice'),a('Все части темы',topicRef(t))));
        group.append(d);
      });list.append(group);
    }
    if(w>slots)list.append(el('p','Недели '+(slots+1)+'–'+w+': задания из журнала ошибок и полные пробники.'));
  }
  weeks.onchange=()=>{deadline.value='';renderWeeks()};deadline.onchange=renderWeeks;renderWeeks();
  x.append(row(wl,dl),daily,list,row(a('Разбор ответов','#review'),result('exit')?a('Повторная проверка','#review'):a('Повторная диагностика','#exit'),a('Пробник','mp-mock.html#new')));
  view.append(x)
}
function review(){
  const en=result('entry'),ex=result('exit'),x=card('Что получилось','Результаты двух близких по структуре наборов. Разница в несколько баллов может быть случайной; смотри на устойчивые ответы по теме.');
  x.append(el('p','Вход: '+en.total+' / 24. '+(ex?'После подготовки: '+ex.total+' / 24.':'Второй набор пока не пройден.')));
  for(let t=1;t<=data.topics.length;t++){
    const e=en.by[t],q=ex?.by[t],d=el('details',null,'mp-week');
    d.append(el('summary',topicTitle(t)+' · '+e.correct+'/'+e.total+(q?' → '+q.correct+'/'+q.total:'')));
    d.append(el('p',band(q||e)+(q&&e.correct===e.total&&q.correct===q.total?' · верно в обоих наборах':'')));
    for(const [label,z] of [['Вход',en],['После',ex]])for(const item of z?.items.filter(k=>k.topic===t)||[]){
      d.append(el('h3',label+': '+item.question),el('p','Твой ответ: '+(item.pick===unknown?'Пока не знаю':item.options[item.pick])+' · верный: '+item.options[item.answer]),el('p',item.explain))
    }
    d.append(row(a('К теме',topicRef(t)),a('Потренироваться',lesson(t)+'#practice')));x.append(d)
  }
  x.append(row(a('К плану','#plan'),ex?a('К журналу','#journal'):a('Пройти повторную диагностику','#exit')));view.append(x)
}
function journal(){
  const s=old(),errors=Object.entries(s.errors||{}).filter(([t,e])=>valid(t)&&e&&Number.isInteger(e.stage));
  const x=card('Журнал ошибок','Ошибки из диагностики, тренировок и пробников сохраняются только здесь. Интервалы повторения от ошибки: 1, 3 и 7 дней при выполнении каждого шага вовремя.');
  if(!errors.length)x.append(el('p','Пока нет записей.'));
  const sorted=errors.sort((a,b)=>(a[1].stage===3)-(b[1].stage===3)||String(a[1].due).localeCompare(String(b[1].due)));
  for(const [t,e] of sorted){const y=el('div',null,'mp-topic');y.append(el('h3',topicTitle(Number(t))),el('p',e.stage>=3?'Повторено 3 из 3':(e.due<=today()?'Пора повторить':'Следующее повторение: '+e.due)+' · шаг '+(e.stage+1)+' из 3 · ошибок: '+e.count),row(a('Практика темы',lesson(t)+'#practice'),a('Источник ошибки',safeRef(t,e.ref))));x.append(y)}
  x.append(el('p','Когда придёт день повторения, реши пошаговую практику темы. Следующий срок появится автоматически.'));view.append(x)
}
const schema='mp-report-v1';
const header=['schema','nick','date','topic','entry_ok','entry_n','exit_ok','exit_n','lecture','practice','errors','stage','mock_best'];
function download(csv,name){
  const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  const l=el('a');l.href=url;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function report(){
  const s=old(), en=result('entry'),ex=result('exit'),best=Math.max(-1,...(s.mocks||[]).map(m=>m.score));
  const x=card('Отчёт для учителя','CSV передаётся учителю только по твоему выбору. Используй псевдоним, не ФИО. Сайт ничего не отправляет в сеть.');
  const f=el('form'), l=el('label','Псевдоним (2–24 знака) '), inp=el('input');inp.required=true;inp.minLength=2;inp.maxLength=24;inp.pattern='[A-Za-zА-Яа-яЁё0-9_\\-]{2,24}';inp.autocomplete='off';l.append(inp);f.append(l);
  const submit=el('button','Скачать CSV','mp-btn mp-primary');submit.type='submit';f.append(submit);
  f.onsubmit=e=>{e.preventDefault();const nick=inp.value;if(!/^[A-Za-zА-Яа-яЁё0-9_-]{2,24}$/.test(nick))return;const lines=[header.join(';')];data.topics.forEach((_,i)=>{
    const t=i+1,p=s.progress?.[t],r=s.errors?.[t];
    const v=[schema,nick,today(),t,en?.by[t]?.correct??'',en?.by[t]?.total??'',ex?.by[t]?.correct??'',ex?.by[t]?.total??'',p?.lecture?1:0,p?.practice?1:0,r?.count||0,r?.stage||0,best<0?'':best];
    lines.push(v.join(';'))
  });download(lines.join('\r\n'),'profile-math-progress.csv')};
  x.append(f,row(a('Сводка учителя','mp-teacher.html')));view.append(x);
}
function render(focus=false){
  const h=state();view.replaceChildren();document.querySelectorAll('.mp-nav a[href^="#"]').forEach(l=>{if(l.hash==='#'+h)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current')});
  if(h==='entry'||h==='exit'){if(result(h)){if(h==='entry')plan();else review()}else quiz(h)}
  else if(h==='plan')plan();else if(h==='review')review();else if(h==='journal')journal();else if(h==='report')report();else start();
  if(focus){const head=view.querySelector('h2');head?.focus({preventScroll:true});head?.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',()=>render(true));render();
})();
