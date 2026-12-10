(() => {
  'use strict';
  const data=window.MLRouteData;
  if (!data) return;
  const STORAGE='school-portal:ml-route:v2', PREVIOUS='school-portal:ml-route:v1', PRACTICE='school-portal:ml-guided-progress:v1', LECTURES='school-portal:ml-lecture-progress:v1', MOCKS='school-portal:ml-mock-history:v1';
  const byId=id=>document.getElementById(id);
  const view=byId('route-view'), tabs=byId('route-tabs'), fallback=byId('route-fallback'), warning=byId('route-storage');
  if (!view || !tabs || !fallback || !warning) return;
  const make=(tag,text='',cls='')=>{
    const x=document.createElement(tag);
    if(text) x.textContent=text;
    if(cls) x.className=cls;
    return x;
  };
  function link(label,href,primary=false){
    const x=make('a',label,primary?'ent-btn primary':'ent-btn');x.href=href;return x;
  }
  function btn(label,action,primary=false){
    const x=make('button',label,primary?'ent-btn primary':'ent-btn');x.type='button';x.addEventListener('click',action);return x;
  }
  function row(...children){const x=make('div','','ent-actions');x.append(...children);return x;}
  function panel(title,intro=''){
    const x=make('section','','ent-panel route-card');
    const h=make('h2',title);h.tabIndex=-1;x.append(h);
    if(intro)x.append(make('p',intro));return x;
  }
  const keys=['entry','exit'];
  const read=(key,def)=>{
    try {const val=localStorage.getItem(key); return val==null?def:JSON.parse(val);}
    catch{return def;}
  };
  const legacy=read(PREVIOUS,{})||{};
  const raw=read(STORAGE,null)||{weeks:legacy.weeks,deadline:legacy.deadline,planStart:legacy.planStart,nick:legacy.nick};
  const renorm=(m,name)=>{
    const base=data.forms[name], len=base.length;
    const index=Number.isInteger(m?.index)&&m.index>=0&&m.index<len+3?m.index:0;
    const option=v=>Number.isInteger(v)&&v>=-1&&v<4?v:null;
    const picks=Array.from({length:len+3},(_,i)=>option(m?.picks?.[i]));
    const stage2=Boolean(m?.stage2)&&picks.slice(0,len).every(v=>v!==null);
    if(!stage2)picks.fill(null,len);
    const millis=Array.from({length:len+3},(_,i)=> Math.max(0,Math.min(86400000,Number(m?.millis?.[i])||0)));
    return {picks,millis,index,stage2,date:stage2&&typeof m?.date==='string'&&Number.isFinite(Date.parse(m.date))&&picks.every(v=>v!==null)?m.date:''};
  };
  const state={
    entry:renorm(raw?.entry,'entry'),exit:renorm(raw?.exit,'exit'),
    weeks:Number.isInteger(raw?.weeks)&&raw.weeks>=1&&raw.weeks<=34?raw.weeks:6,
    deadline:typeof raw?.deadline==='string'&&/^\d{4}-\d\d-\d\d$/.test(raw.deadline)?raw.deadline:'',
    planStart:typeof raw?.planStart==='string'&&/^\d{4}-\d\d-\d\d$/.test(raw.planStart)?raw.planStart:'',
    nick:typeof raw?.nick==='string'?raw.nick.slice(0,24):''
  };
  const coreCount=data.forms.entry.length;
  const formItems=name=>{
    const m=state[name], base=data.forms[name];
    return m.stage2?data.select(name,m.picks).map(i=>data.follow[name][i]).reduce((a,b)=>[...a,b],base):base;
  };
  const lessonUrl=id=>'ml-lessons/'+id+'.html';
  const markerName={confirmed:'Две или больше ошибок',mixed:'Смешанные ответы',miss:'Нужна перепроверка',sample:'Верно в одной задаче',stable:'Верно в нескольких задачах'};
  function evidence(items){
    const errors=items.filter(x=>!x.correct);
    if(errors.length>=2)return 'confirmed';
    if(errors.length)return items.length>1?'mixed':'miss';
    return items.length>1?'stable':'sample';
  }
  function save(){
    try { localStorage.setItem(STORAGE,JSON.stringify(state)); }
    catch { warning.hidden=false; }
  }
  let active=null;
  function stamp(){
    if(!active || active.since===null)return;
    const m=state[active.form];
    m.millis[active.index]=Math.min(86400000,m.millis[active.index]+Math.max(0,Math.round(performance.now()-active.since)));
    active.since=null;save();
  }
  function runClock(){if(active && active.since===null && !document.hidden)active.since=performance.now();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stamp();else runClock();});
  window.addEventListener('pagehide',stamp);
  function result(form){
    const m=state[form]; if(!m.date)return null;
    const items=formItems(form).map((x,i)=>({...x,pick:m.picks[i],correct:x.answer===m.picks[i],seconds:Math.round(m.millis[i]/1000),isFollow:i>=coreCount}));
    const core=items.slice(0,coreCount), follow=items.slice(coreCount);
    const sums=(rows,i)=>{
      const relevant=rows.filter(x=>x.topic===i+1);
      return {correct:relevant.filter(x=>x.correct).length,total:relevant.length,seconds:relevant.reduce((s,x)=>s+x.seconds,0)};
    };
    const summaries=data.topic.map((_,i)=>sums(core,i));
    const score=core.filter(v=>v.correct).length, followScore=follow.filter(v=>v.correct).length;
    return {date:m.date,items,core,follow,summaries,score,followScore,total:coreCount,seconds:items.reduce((s,v)=>s+v.seconds,0)};
  }
  function time(seconds){
    if(!Number.isFinite(seconds))return '—';
    return seconds<60?seconds+' с':Math.floor(seconds/60)+' мин '+seconds%60+' с';
  }
  function currentScope(){
    const raw=location.hash.slice(1);return ['start','plan','review','entry','exit'].includes(raw)?raw:'start';
  }
  function navigate(next){if(next===currentScope())render(true);else location.hash=next;}
  function focusHeading(el){ const h=el.querySelector('h2');if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'start'});} }
  function render(focus=false){
    stamp();active=null;
    const scope=currentScope();
    for(const x of tabs.querySelectorAll('a')){
      const hash=x.getAttribute('href').slice(1);
      if (hash===scope || (hash==='start'&&keys.includes(scope)))x.setAttribute('aria-current','page');
      else x.removeAttribute('aria-current');
    }
    view.replaceChildren();
    if(keys.includes(scope)&&!state[scope].date&&(scope!=='exit'||state.entry.date)) quiz(scope);
    else if(scope==='plan')plan();
    else if(scope==='review')comparison();
    else start();
    if(focus)focusHeading(view);
  }
  function start(){
    const entry=result('entry'), exit=result('exit');
    const x=panel('С чего начать','12 общих задач по 10 темам, затем 3 уточняющие. Это авторская диагностика, не официальный вариант ЕНТ.');
    x.append(make('p','Задания без таймера. Если не знаешь, выбери «Пока не знаю». После первой части получишь задачи на те же умения, где были ошибки. Если ошибок меньше трёх, оставшиеся задачи проверят сложные умения. Ответы и разбор появятся только после обеих частей.'));
    const p=make('div','','route-result-grid');
    p.append(metric('Входная проверка',entry?entry.score+' / 12':state.entry.picks.some(x=>x!==null)?'Начата':'Не начата'),metric('План',state.weeks+' нед.'),metric('Повторная проверка',exit?exit.score+' / 12':state.exit.picks.some(x=>x!==null)?'Начата':'Не пройдена'));
    x.append(p,row(entry?link('Открыть личный план','#plan',true):link(state.entry.picks.some(x=>x!==null)?'Продолжить диагностику':'Начать диагностику','#entry',true),
      link('Открыть список тем','ml-format.html'),link('Задания для печати','ml-route-print.html'),link('Ключ для учителя','ml-route-key.html')));
    if(entry)x.append(row(exit?link('Посмотреть сравнение','#review'):link('Повторная проверка после подготовки','#exit')));
    const archived=legacySummary();
    if(archived)x.append(archived);
    view.append(x);
  }
  function metric(label,value){const x=make('div','','route-metric');x.append(make('small',label),make('b',value));return x;}
  function legacySummary(){
    const oldKeys={entry:[1,1,1,2,2,1,2,3,0,2,1,2],exit:[1,0,2,1,0,2,1,3,1,2,2,1]};
    const labels=['Входной лист','Повторный лист'];
    const items=keys.map((k,i)=>{
      const m=legacy[k];
      if(!Array.isArray(m?.picks)||m.picks.length!==12||m.picks.every(v=>v===null))return '';
      if(m.date&&m.picks.every(v=>Number.isInteger(v)&&v>=-1&&v<=3))
        return labels[i]+': '+oldKeys[k].filter((v,j)=>v===m.picks[j]).length+' / 12.';
      const n=m.picks.filter(v=>Number.isInteger(v)&&v>=-1&&v<=3).length;
      return labels[i]+': в черновике '+n+' / 12 ответов.';
    }).filter(Boolean);
    if(!items.length)return null;
    const x=make('details','','route-miss');
    x.append(make('summary','Архив: предыдущая версия диагностики'),
      ...items.map(i=>make('p',i)),make('p','Старые ответы остались в браузере. В новой версии задания другие, поэтому старые результаты не смешиваются с новыми и черновик не переносится.'));
    return x;
  }
  function appendVisual(host,item){
    if(!item.visual)return;
    const figure=make('figure','','route-visual');
    // The markup is generated from fixed, authored task data, never from student input.
    figure.innerHTML=item.visual;host.append(figure);
  }
  function quiz(form){
    const m=state[form], all=formItems(form), offset=m.stage2?coreCount:0;
    const limit=m.stage2?coreCount+3:coreCount, k=Math.max(offset,Math.min(limit-1,m.index)), item=all[k];
    const x=panel(form==='entry'?'Входная диагностика':'Повторная диагностика');
    const count=make('span'), progress=make('progress');progress.max=limit-offset;progress.setAttribute('aria-label','Число вопросов с ответом');
    const headline=make('div','','route-quiz-head');
    headline.append(make('b',(m.stage2?'Часть 2 · уточнение ':'Часть 1 · задача ')+(k-offset+1)+' из '+(limit-offset)+' · уровень '+item.level),progress,count);
    x.append(headline);
    if(m.stage2)x.append(make('p','Общая часть сохранена. Здесь проверяем отдельные умения ещё раз. Эти ответы не меняют балл за 12 основных задач.','route-help'));
    const formEl=make('fieldset'), legend=make('legend',item.question), choices=make('div','','route-choices');
    formEl.append(legend);appendVisual(formEl,item);formEl.append(choices);
    let finishButton;
    const jump=make('div','','route-jump');jump.setAttribute('aria-label','Номера задач текущей части');
    const jumpButtons=all.slice(offset,limit).map((_,i)=>{
      const j=i+offset,b=btn(String(i+1),()=>move(j));if(j===k)b.setAttribute('aria-current','step');jump.append(b);return b;
    });
    const goNext=btn('Дальше →',()=>move(k+1),true);goNext.disabled=k===limit-1;
    function move(i){if(i<offset||i>=limit||i===k)return; m.index=i;save();render(true);}
    function update(){
      const picks=m.picks.slice(offset,limit),done=picks.filter(x=>x!==null).length;
      count.textContent='Отмечено '+done+' из '+picks.length;progress.value=done;
      for(const [i,b] of jumpButtons.entries()){
        const yes=picks[i]!==null;b.classList.toggle('is-answered',yes);
        b.setAttribute('aria-label','Задача '+(i+1)+(yes?', есть ответ':', без ответа'));
      }
      finishButton.disabled=done<picks.length;
    }
    [...item.options,'Пока не знаю'].forEach((label,i)=>{
      const l=make('label','','route-choice'), r=make('input');
      r.type='radio';r.name='route-answer';const value=i===4?-1:i;
      r.value=String(value);r.checked=m.picks[k]===value;
      r.addEventListener('change',()=>{m.picks[k]=value;save();update();});
      l.append(r,make('span',i<4?'АБВГ'[i]+'. '+label:label));choices.append(l);
    });
    const back=btn('← Назад',()=>move(k-1));back.disabled=k===offset;
    finishButton=btn(m.stage2?'Сдать диагностику':'К трём уточняющим задачам',()=>{
      if(m.picks.slice(offset,limit).some(v=>v===null)||m.date)return;
      stamp();active=null;
      if(!m.stage2){
        m.stage2=true;m.index=coreCount;save();render(true);return;
      }
      m.date=new Date().toISOString();save();
      const rows=result(form).items;
      for(const id of new Set(rows.map(v=>v.topic))){
        const t=rows.filter(v=>v.topic===id), target=t.find(v=>!v.correct);
        if(evidence(t)==='confirmed')window.MLReview?.note?.(id,lessonUrl(target.lecture));
      }
      navigate('review');
    },true);
    x.append(formEl,row(back,goNext),jump,
      make('p','Можно вернуться к заданиям этой части. Для перехода ответь на все или отметь «Пока не знаю».','route-help'),
      row(finishButton,link('Пауза и выход','#start')));
    view.append(x);update();active={form,index:k,since:null};runClock();
  }
  const iso=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const today=()=>{const x=new Date();x.setHours(12,0,0,0);return x;};
  function addDays(d,days){const x=new Date(d);x.setDate(x.getDate()+days);return x;}
  function dayCount(a,b){return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000);}
  function dateFromISO(s){const x=new Date(s+'T12:00:00');return Number.isFinite(x.valueOf())&&iso(x)===s?x:null;}
  function planDates(weekCount){
    const start=dateFromISO(state.planStart)||today(), stop=dateFromISO(state.deadline);
    const fmt=new Intl.DateTimeFormat('ru-KZ',{day:'numeric',month:'short'});
    return Array.from({length:weekCount},(_,i)=>{
      const first=addDays(start,7*i), last=addDays(first,6);
      const end=stop&&stop>=start&&stop<last&&stop>=first?stop:last;
      return fmt.format(first)+' – '+fmt.format(end);
    });
  }
  function priority(entry){
    const rank={confirmed:5,mixed:4,miss:3,sample:2,stable:1};
    const targets=data.forms.entry;
    return data.topic.map((title,i)=>{
      const observed=entry?.items.filter(q=>q.topic===i+1)||[];
      const missed=observed.filter(q=>!q.correct);
      const status=observed.length?evidence(observed):null;
      const fallback=targets.filter(t=>t.topic===i+1).sort((a,b)=>b.level.localeCompare(a.level)).slice(0,1);
      const relevant=missed.length?missed:fallback;
      const lessonTargets=[...new Map(relevant.flatMap(t=>[t,...(t.secondary?[t.secondary]:[])]).map(t=>[t.lecture,t])).values()];
      return {id:i+1,title,observed,missed,status,lessonTargets,rank:rank[status]||0,limit:status==='confirmed'?8:missed.length||status==='sample'?5:3,weak:missed.length>0};
    }).sort((a,b)=>b.rank-a.rank||b.missed.length-a.missed.length||a.id-b.id);
  }
  function progressData(){
    const p0=read(PRACTICE,[]),l0=read(LECTURES,{});
    const p=new Set((Array.isArray(p0)?p0:[]).filter(i=>typeof i==='string'&&/^(?:10|[1-9])-[ABC]$/.test(i)));
    const done=Object.entries(l0&&typeof l0==='object'?l0:{}).filter(([id,v])=>
      /^(?:10|[1-9])-\d+$/.test(id)&&(v==='studied'||v==='secured'||v==='review'||v==='done'|| v?.studied===true||v?.status==='studied'||v?.status==='secured'||v?.status==='done'));
    const byTopic=data.topic.map((_,i)=>({practice:['A','B','C'].filter(level=>p.has(i+1+'-'+level)).length,lectures:done.filter(([key])=>key.startsWith(i+1+'-')).length}));
    return {practice:p.size,lectures:done.length,byTopic};
  }
  function plan(){
    const entry=result('entry'), exit=result('exit'), ordered=priority(exit||entry);
    const x=panel('План по темам',entry?'Сначала темы с повторной ошибкой. Затем темы со смешанными ответами и задачи, где ошибка пока встретилась один раз. Ниже видно, какую лекцию открыть и сколько задач решить. Даты и объём можно подстроить под свой темп.':'Пока темы стоят в порядке курса. После диагностики порядок изменится по результатам проверенных умений.');
    const switcher=make('form','','route-form');
    const weeks=make('input'),deadline=make('input');weeks.id='route-weeks-input';deadline.id='route-date';
    weeks.type='number';weeks.min='1';weeks.max='34';weeks.step='1';weeks.value=String(state.weeks);
    deadline.type='date';deadline.min=iso(today());deadline.max=iso(addDays(today(),34*7-1));deadline.value=state.deadline;
    const field=(label,input)=>{const x=make('div','','route-field'),l=make('label',label);l.htmlFor=input.id;x.append(l,input);return x;};
    const err=make('p','','route-alert');err.setAttribute('role','alert');
    const dLabel=field('Дата ЕНТ (если известна)',deadline), wLabel=field('Недели подготовки',weeks);
    const saveButton=btn('Обновить план',()=>{},true);saveButton.type='submit';
    switcher.append(wLabel,dLabel,saveButton);
    weeks.addEventListener('input',()=>{deadline.value='';});
    deadline.addEventListener('change',()=>{
      const d=dateFromISO(deadline.value);if(d&&d>=today()&&d<=addDays(today(),34*7-1))weeks.value=String(Math.ceil((dayCount(today(),d)+1)/7));
    });
    switcher.addEventListener('submit',e=>{
      e.preventDefault();
      let d=deadline.value?dateFromISO(deadline.value):null, w=Number(weeks.value);
      if(d){const span=dayCount(today(),d); if(span<0||span>=34*7){err.textContent='Укажи дату в ближайшие 34 недели или сотри её.';return;}w=Math.ceil((span+1)/7);}
      if(!Number.isInteger(w)||w<1||w>34){err.textContent='Укажи от 1 до 34 недель.';return;}
      state.weeks=w;state.deadline=d?iso(d):'';state.planStart=iso(today());save();render(true);
    });
    if(!entry)x.append(row(link('Пройти диагностику','#entry',true)));
    else {
      x.append(make('p',exit?'Порядок рассчитан по повторной диагностике.':'Порядок рассчитан по входной диагностике.','route-help'));
      const top=ordered.filter(v=>v.weak).slice(0,3);
      if(top.length)x.append(make('p','Начни с тем: '+top.map(t=>t.title.toLocaleLowerCase('ru')).join('; ')+'.','route-notice'));
      else x.append(make('p','В последней диагностике нет ошибок в этих задачах. Для проверки устойчивости реши задачи уровня C и новый пробник.','route-notice'));
    }
    x.append(switcher,err);
    const now=progressData();
    const metrics=make('div','','route-result-grid');
    metrics.append(metric('Лекции отмечены',now.lectures+' / 39'),metric('Уровни тем закрыты',now.practice+' / 30'),metric('До цели',state.weeks+' нед.'));
    x.append(metrics);
    if(state.deadline && state.deadline<iso(today())) x.append(make('p','Выбранная дата ЕНТ прошла. Укажи новую дату или число недель.','route-notice'));
    const weekCount=state.weeks, core=Math.min(weekCount,10), dates=planDates(weekCount), weeksList=make('ol','','route-weeks');
    const assignments=Array.from({length:weekCount},()=>[]);
    ordered.forEach((t,i)=>assignments[Math.min(core-1,Math.floor(i*core/ordered.length))].push(t));
    for(let i=0;i<weekCount;i++){
      const li=make('li'),head=make('h3','Неделя '+(i+1)+' · '+dates[i]),ul=make('ul');
      li.append(head);
      const names=assignments[i];
      if(names.length)for(const n of names){
        const item=make('li'),a=make('strong',n.title);
        item.append(a,make('p',(n.status?markerName[n.status]+'. ':'')+(n.observed.length?n.observed.filter(q=>q.correct).length+' / '+n.observed.length+' в этой проверке. ':''),'route-help'));
        const steps=make('ul');
        for(const target of n.lessonTargets){
          const f=make('li');f.append(link(target.title,lessonUrl(target.lecture)));steps.append(f);
        }
        const training=make('li');
        training.append(link('Практика: '+n.limit+' '+(n.limit===3?'задачи':'задач'),'ml-practice.html#tema-'+n.id),make('small',n.limit===8?'3 базовые, 3 средние и 2 сложные':n.limit===5?'2 базовые, 2 средние и 1 сложная':'по одной задаче A, B и C','route-help'));
        steps.append(training);item.append(steps);
        if(now.byTopic[n.id-1].practice===3)item.append(make('small','Ранее отмечены все три уровня','route-help'));
        ul.append(item);
      }
      if(!names.length){
        const mixed=i===weekCount-1||(i+1)%4===0;
        if(mixed) {const a=make('a','Решить новый смешанный пробник');a.href='ml-mocks.html#new';const item=make('li');item.append(a);ul.append(item);}
        else {
          const set=ordered.slice(0,Math.max(3,ordered.filter(x=>x.weak).length)),p=set[(i-core)%set.length];
          const a=make('a','Повторить: '+p.title.toLocaleLowerCase('ru')+' · 3 задачи');a.href='ml-practice.html#tema-'+p.id;
          const item=make('li');item.append(a);ul.append(item);
        }
      }
      if(i===weekCount-1){const a=make('a',exit?'Сравнить результаты':'Пройти повторную проверку');a.href=exit?'#review':'#exit';
        const item=make('li');item.append(a);ul.append(item);}
      li.append(ul);weeksList.append(li);
    }
    x.append(weeksList,row(link('Журнал ошибок','ml-review.html'),link('Сравнение результатов','#review')));
    view.append(x);
  }
  function resultsTable(entry,exit){
    const host=make('div','','route-scroll'),table=make('table','','route-table'),thead=make('thead'),tr=make('tr');
    for(const label of ['Тема','До: общая часть','После: общая часть','Рекомендация']){const th=make('th',label);th.scope='col';tr.append(th);}
    thead.append(tr);table.append(thead);
    const tb=make('tbody'), byId=new Map(priority(exit||entry).map(t=>[t.id,t]));
    for(const [i,title] of data.topic.entries()){
      const row=make('tr'),th=make('th',title);th.scope='row';row.append(th);
      for(const [j,r] of [entry,exit].entries()){
        const x=r?.summaries[i],cell=make('td',x?x.correct+' / '+x.total:'—'); cell.dataset.when=j?'После':'До';row.append(cell);
      }
      const t=byId.get(i+1), desc=make('td');
      desc.append(make('b',t.status?markerName[t.status]:'Нет данных'));
      if(t.observed.length){
        desc.append(make('small',t.observed.filter(q=>q.correct).length+' / '+t.observed.length+' с уточнением'));
        for(const l of t.lessonTargets)desc.append(link(l.title,lessonUrl(l.lecture)));
      }
      row.append(desc);tb.append(row);
    }
    table.append(tb);host.append(table);return host;
  }
  function showPhase(phase,heading){
    const x=make('section','','route-phase'), h=make('h3',heading);x.append(h,make('p',phase.score+' из '+phase.total+' в общей части, '+phase.followScore+' из 3 в уточнении · время: '+time(phase.seconds),'route-help'));
    const order=[...phase.items].sort((a,b)=>Number(a.correct)-Number(b.correct));
    for (const item of order) {
      const box=make('details','','route-miss');
      box.append(make('summary',(item.correct?'✓ ':'✗ ')+item.skill+' · уровень '+item.level+(item.isFollow?' · уточнение':''),item.correct?'route-right':'route-wrong'),
        make('p',item.question));
      appendVisual(box,item);
      box.append(make('p','Твой ответ: '+(item.pick<0?'«Пока не знаю»':item.options[item.pick])+'.'),
        make('p','Верно: '+item.options[item.answer]+'. '+item.why),
        row(link('Разобрать в лекции',lessonUrl(item.lecture)),link('Потренироваться','ml-practice.html#tema-'+item.topic)));
      x.append(box);
    }
    return x;
  }
  function mockData(){
    const m=read(MOCKS,[]),valid=(Array.isArray(m)?m:[]).filter(x=>x&&Number.isInteger(x.score)&&x.score>=0&&x.score<=10&&Number.isFinite(Date.parse(x.date)));
    valid.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
    if(!valid.length)return {count:0,score:'',seconds:''};
    const last=valid[0], seconds=Array.isArray(last.seconds)&&last.seconds.length===10&&last.seconds.every(n=>Number.isInteger(n)&&n>=0)?last.seconds.reduce((s,n)=>s+n,0):'';
    return {count:valid.length,score:last.score,seconds};
  }
  function teacher(entry,exit){
    const x=panel('Отчёт для учителя','По желанию скачай файл под учебным ником и передай учителю сам. ФИО не нужны. Данные не отправляются на сервер и видны только в этом браузере.');
    x.classList.add('route-teacher');
    const form=make('form','','route-form'),fld=make('div','','route-field'), label=make('label','Учебный ник'),input=make('input');
    input.id='route-nick';label.htmlFor=input.id;input.autocomplete='off';input.maxLength=24;input.placeholder='Например, Ornek_12';input.value=state.nick;
    fld.append(label,input); const message=make('p','','route-alert');message.setAttribute('role','alert');
    const exportBtn=btn('Скачать CSV',()=>{},true);exportBtn.type='submit';
    const okNick=()=>{const nick=input.value.trim(); if(!/^[\p{Script=Latin}\p{Script=Cyrillic}0-9][\p{Script=Latin}\p{Script=Cyrillic}0-9_-]{1,23}$/u.test(nick)){message.textContent='Укажи учебный ник: 2–24 буквы или цифры; внутри допустимы дефис и подчёркивание.';return '';}state.nick=nick;save();message.textContent='';return nick;};
    form.append(fld,exportBtn,btn('Распечатать отчёт',()=>{
      const nick=okNick();if(!nick)return;
      document.querySelector('.route-print-summary')?.remove();
      const p=make('section','','route-print-summary'),mock=mockData(),progress=progressData();
      p.append(make('h1','Матграмотность · Отчёт об обучении'),make('p','Ник: '+nick+' · '+new Date().toLocaleDateString('ru-KZ')),
        make('p','Вход: '+(entry?entry.score+' из 12 ('+time(entry.seconds)+')':'не пройдена')+'. Повтор: '+(exit?exit.score+' из 12 ('+time(exit.seconds)+')':'не пройдена')+'.'),
        make('p','Лекции: '+progress.lectures+' из 39. Уровни тем: '+progress.practice+' из 30. Пробники в истории: '+mock.count+(mock.score!==''?' (последний: '+mock.score+' из 10)':'')+'.'),resultsTable(entry,exit));
      byId('route-main').append(p);window.print();
    }));
    form.addEventListener('submit',e=>{
      e.preventDefault();const nick=okNick();if(!nick)return;
      const headers=['schema','nick','report_date','topic_id','entry_correct','entry_total','entry_seconds','exit_correct','exit_total','exit_seconds','practice_levels','lecture_done','review_errors','review_stage','mock_count','mock_last_score','mock_last_secs'];
      const prog=progressData().byTopic,mock=mockData(),now=new Date().toISOString();
      const reviews=new Map((window.MLReview?.entries?.()||[]).map(x=>[x.topic,x]));
      const tuple=x=>x?[x.correct,x.total,x.seconds]:['','',''];
      const rows=data.topic.map((_,i)=>['ml-report-v1',nick,now,i+1,...tuple(entry?.summaries[i]),...tuple(exit?.summaries[i]),
        prog[i].practice,prog[i].lectures,reviews.get(i+1)?.errors??'',reviews.get(i+1)?.stage??'',mock.count,mock.score,mock.seconds]);
      const csv=[headers,...rows].map(r=>r.map(s=>'"'+String(s).replace(/"/g,'""')+'"').join(';')).join('\n')+'\n';
      const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
      const a=make('a');a.href=url;a.download='matgramotnost-'+nick+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    });
    x.append(form,message,make('p','Для сравнимости CSV содержит только 12 общих заданий каждого листа. Уточнения и рекомендации видны здесь и в печатном отчёте.','route-help'),row(link('Сводка для учителя','ml-teacher.html'),link('Ключ к диагностике','ml-route-key.html')));
    return x;
  }
  function comparison(){
    const entry=result('entry'),exit=result('exit');
    const x=panel('Сравнение и ошибки','Общие части сравнивают те же навыки на других задачах. Уточняющие вопросы подбираются по ответам и учитываются только в рекомендациях.');
    const m=make('div','','route-result-grid');
    m.append(metric('До · основа',entry?entry.score+' / 12':'—'),metric('После · основа',exit?exit.score+' / 12':'—'),
      metric('Последнее уточнение',(exit||entry)?(exit||entry).followScore+' / 3':'—'));
    x.append(m,make('p','Разница в 1–2 ответа легко возникает из-за случайности. Одна задача не определяет уровень темы: ориентируйся на повторные ошибки и на умения, проверенные несколькими задачами. Это не прогноз балла ЕНТ.','route-notice'));
    if(entry){
      const rows=priority(exit||entry), good=rows.filter(t=>t.status==='stable'), again=rows.filter(t=>t.weak);
      if(good.length)x.append(make('p','Верно в нескольких задачах: '+good.map(t=>t.title).join('; ')+'.','route-good'));
      if(again.length)x.append(make('p','Проверь в первую очередь: '+again.slice(0,3).map(t=>t.title).join('; ')+'.','route-notice'));
    }
    x.append(resultsTable(entry,exit));
    if(!entry)x.append(row(link('Пройти входную диагностику','#entry',true)));
    else if(!exit)x.append(row(link('Открыть план','#plan',true),link('Перейти к повторной проверке','#exit')));
    x.append(row(link('Журнал ошибок','ml-review.html'),link('Варианты для печати','ml-route-print.html'),link('Ключ для учителя','ml-route-key.html')));
    if(entry||exit)x.append(make('h3','Разбор задач'),...(exit?[showPhase(exit,'Повторная проверка')]:[]),...(entry?[showPhase(entry,'Входная проверка')]:[]));
    view.append(x,teacher(entry,exit));
  }
  fallback.hidden=true;view.hidden=false;tabs.hidden=false;
  window.addEventListener('hashchange',()=>render(true));
  render(['plan','review','entry','exit'].includes(currentScope()));
})();
