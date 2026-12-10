(() => {
  'use strict';
  const KEY='school-portal:ml-lecture-progress:v1';
  let state={};
  try{
    const val=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(val&&typeof val==='object'&&!Array.isArray(val))state=val;
  }catch{}
  const write=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}};
  const get=key=>{
    const old=state[key];
    return old&&typeof old==='object'&&!Array.isArray(old)?old:{};
  };
  const labels={new:'Не начато',studied:'Изучено',secured:'Закреплено',review:'Повторить'};
  const count=o=>Array.isArray(o.solved)?new Set(o.solved.filter(x=>Number.isInteger(x)&&x>=1&&x<=5)).size:0;
  const wrong=o=>Array.isArray(o.wrong)?new Set(o.wrong.filter(x=>typeof x==='string'&&/^inp-[1-5]-[1-4]$/.test(x))):new Set();
  const label=o=>wrong(o).size?'review':count(o)===5?'secured':o.studied?'studied':'new';
  function markBadges(){
    document.querySelectorAll('[data-study-status]').forEach(el=>{
      const k=label(get(el.dataset.studyStatus));el.dataset.status=k;el.textContent=labels[k];el.hidden=false;
    });
  }
  const key=document.body.dataset.lesson;
  if(!key){
    function legacy(){
      const m=location.hash.match(/^#part-(\d{1,2}-\d{1,2})$/);
      if(!m)return;
      const link=document.getElementById('part-'+m[1]);
      if(link?.dataset.legacyPart===m[1]) location.replace(link.href);
    }
    const meter=document.querySelector('[data-course-summary]');
    if(meter){
      const values=[...document.querySelectorAll('[data-legacy-part]')].map(x=>get(x.dataset.legacyPart));
      const started=values.filter(o=>o.studied||count(o)===5).length;
      const secure=values.filter(o=>label(o)==='secured').length;
      meter.textContent='Изучено '+started+' / 39 · Закреплено '+secure+' / 39 · Сохраняется в этом браузере';meter.hidden=false;
    }
    markBadges();legacy();window.addEventListener('hashchange',legacy);return;
  }
  const topic=Number(document.body.dataset.topic);
  const current=get(key);
  const solved=new Set(Array.isArray(current.solved)?current.solved.filter(x=>Number.isInteger(x)&&x>=1&&x<=5):[]);
  const misses=wrong(current);
  const exercises=[...document.querySelectorAll('[data-ex]')];
  const mark=document.querySelector('[data-study-mark]'), print=document.querySelector('[data-print]');
  const summary=document.querySelector('[data-study-summary]');
  let persisted=true,credited=false;
  const checkedNow=new Set();
  function show(){
    markBadges();
    if(current.studied||solved.size===5){
      mark.textContent='✓ Лекция изучена';mark.disabled=true;
    }
    for(const badge of document.querySelectorAll('[data-done]')){
      const ix=Number(badge.dataset.done),x=misses.size&&[...misses].some(id=>id.startsWith('inp-'+ix+'-'));
      badge.textContent=x?'Повторить':solved.has(ix)?'✓ Решено ранее':'';
      badge.dataset.status=x?'review':'secured';badge.hidden=!badge.textContent;
    }
    summary.textContent='Выполнено '+solved.size+' из '+exercises.length+(misses.size?' · Вернись к отмеченным пропускам.':'.')+(persisted?'':' Прогресс сохранится только до закрытия страницы.');
  }
  function save(){
    current.solved=[...solved];current.wrong=[...misses];current.updated=Date.now();
    current.status=label(current);
    state[key]=current;persisted=write();show();
  }
  function asNumber(val){
    const s=val.trim().replace(/[\u0020\u00a0\u202f]/g,'').replace(/−/g,'-').replace(',','.');
    const fraction=s.match(/^([+-]?\d+)\/([+-]?\d+)$/);
    if(fraction)return Number(fraction[2])===0?NaN:Number(fraction[1])/Number(fraction[2]);
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;
  }
  mark.hidden=false; print.hidden=false;summary.hidden=false;
  mark.addEventListener('click',()=>{current.studied=true;save()});
  print.addEventListener('click',()=>window.print());
  for(const ex of exercises){
    const ix=Number(ex.dataset.ex), fields=[...ex.querySelectorAll('[data-answer]')];
    const correct=new Set();
    fields.forEach((inp,i)=>{
      const response=inp.closest('li').querySelector('.study-response');
      let timer=0;
      let lastRaw='';
      function validate(commit){
        clearTimeout(timer);
        const raw=inp.value.trim(), value=asNumber(raw), expected=asNumber(inp.dataset.answer);
        const good=raw!==''&&Number.isFinite(value)&&Math.abs(value-expected)<=1e-10;
        inp.classList.toggle('is-good',good);
        inp.classList.toggle('is-bad',commit&&raw!==''&&!good);
        response.textContent=good?'✓ Верно. '+inp.dataset.explain:commit&&raw!==''?(Number.isFinite(value)?'× Пока не так. '+inp.dataset.tip:'× Запиши число или дробь, например 3/4.'):'';
        if(commit&&raw&&!good) inp.setAttribute('aria-invalid','true');else inp.removeAttribute('aria-invalid');
        if(good){
          correct.add(inp.id);if(misses.delete(inp.id))save();
          if(correct.size===fields.length){
            checkedNow.add(ix);
            if(!solved.has(ix)){solved.add(ix);if(solved.size===5)current.studied=true;save()}
            if(!credited&&checkedNow.size===exercises.length){credited=true;window.MLReview?.credit?.(topic)}
          }
        }else{
          correct.delete(inp.id);checkedNow.delete(ix);
          if(commit&&raw!==''&&Number.isFinite(value)&&raw!==lastRaw){
            if(!misses.has(inp.id)){
              misses.add(inp.id);
              window.MLReview?.note?.(topic,'ml-lessons/'+key+'.html#zadacha-'+ix);
            }
            save();
          }
        }
        if(commit)lastRaw=raw;
      }
      inp.addEventListener('input',()=>{validate(false);timer=window.setTimeout(()=>validate(true),600)});
      inp.addEventListener('blur',()=>validate(true));
      inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();validate(true);if(correct.has(inp.id))fields[i+1]?.focus()}});
    });
  }
  show();
})();
