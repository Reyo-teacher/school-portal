(() => {
  'use strict';
  const KEY='school-portal:ml-guided-progress:v1';
  const tasks=window.MLPracticeTasks || [];
  const titles=['Числа и числовая логика','Текстовые задачи и уравнения','Проценты и диаграммы','Среднее, медиана, мода, размах','Статистика, множества, комбинаторика и вероятность','Зависимости и моделирование','Последовательности и выбор по таблице','Пространственная и геометрическая логика','Периметр и площадь фигур','Площадь поверхности тел'];
  const groups=[['Количественные рассуждения',[1,2,3]],['Данные и случайность',[4,5]],['Изменения и зависимости',[6,7]],['Пространство и форма',[8,9,10]]];
  const desc={A:'Базовый',B:'Средний',C:'Повышенный'};
  const $=id=>document.getElementById(id), catalog=$('pr-catalog'), view=$('pr-view');
  const make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el};
  const link=(label,href,cls='ent-btn')=>{const a=make('a',cls,label);a.href=href;return a};
  function saved(k,fallback){try{return JSON.parse(localStorage.getItem(k) || 'null') ?? fallback}catch{return fallback}}
  const ids=new Set(tasks.map(t=>t.topic+'-'+t.level));
  const old=saved(KEY,[]);
  const solved=new Set((Array.isArray(old)?old:[]).filter(x=>ids.has(x)));
  const drafts=new Map();
  const sign=s=>['<','>','=','≤','≥','≠'].includes(s);
  const shape=v=>String(v).trim().replace(/[−–]/g,'-').replace(/[\s\u00a0\u202f]/g,'').replace(/,/g,'.').replace(/≤|≥/g,s=>s==='≤'?'<=':'>=');
  function number(v){
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)) return Number(v);
    const f=v.match(/^([+-]?\d+)\/([+-]?\d+)$/);
    return f&&Number(f[2])!==0 ? Number(f[1])/Number(f[2]):NaN;
  }
  function correct(actual,key){
    const v=shape(actual), k=shape(key);
    if(sign(key)) return v===k;
    const a=number(v), b=number(k);
    return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-10;
  }
  function renderCatalog(){
    const host=$('pr-groups');host.replaceChildren();
    $('pr-progress').textContent='Решено '+solved.size+' из '+tasks.length+' задач · в этом браузере';
    groups.forEach(([name,numbers],i)=>{
      const section=make('section','pr-section');section.id='razdel-'+(i+1);
      const header=make('header');header.append(make('h2','',name));section.append(header);
      for(const n of numbers){
        const a=link('','#tema-'+n,'pr-topic-link');
        const count=tasks.filter(t=>t.topic===n&&solved.has(n+'-'+t.level)).length;
        a.append(make('span','',String(n).padStart(2,'0')),make('strong','',titles[n-1]),make('small','',count+'/3 →'));
        section.append(a);
      }
      host.append(section);
    });
    const prev=saved('school-portal:ml-year-progress:v1',{});
    const prevRows=Object.entries(prev&&typeof prev==='object'?prev:{}).filter(([k,v])=>/^\d{1,2}$/.test(k)&&Number(k)>=1&&Number(k)<=34&&Number.isInteger(v)&&v>=0&&v<=10).sort((a,b)=>Number(a[0])-Number(b[0]));
    $('pr-history')?.remove();
    if(prevRows.length){
      const history=make('details','pr-archive');history.id='pr-history';
      history.append(make('summary','', 'Сохранённые результаты прежних тестов ('+prevRows.length+')'));
      const ul=make('ul','pr-archive-list');
      for(const [week,score] of prevRows)ul.append(make('li','','№ '+week+': '+score+'/10'));
      history.append(ul);catalog.append(history);
    }
  }
  function tableFor(key){
    const tables={
      '4-A':['Исходный ряд',[['Числа','10','7','13','4','7']]],
      '4-B':['Оценки и частоты',[['Оценка','2','3','4','5'],['Число учеников','1','2','5','2']]],
      '4-C':['Исходный ряд',[['Места','2','5','5','8','13','x']]],
      '5-C':['Данные гистограммы',[['Интервал','[0;4)','[4;10)','[10;20)'],['Плотность','3','4','2']]],
      '8-C':['Вид сверху и высоты спереди',[['Сторона','Ст. 1','Ст. 2','Ст. 3'],['На плане: задний ряд','■','■','■'],['На плане: передний ряд','■','■','■'],['Спереди: высота','2','4','3']]],
    };
    const values=tables[key];if(!values)return null;
    const t=make('table','pr-data-grid'), body=make('tbody');
    t.append(make('caption','',values[0]),body);
    for(const row of values[1]){const tr=make('tr'),th=make('th','',row[0]);th.scope='row';tr.append(th);for(const v of row.slice(1))tr.append(make('td','',v));body.append(tr)}
    return t;
  }
  function renderTask(task){
    const n=task.topic,key=n+'-'+task.level;
    const section=make('header','pr-topic-head');
    const title=make('h1','',titles[n-1]);title.tabIndex=-1;
    section.append(make('p','ent-kicker','Тема '+String(n).padStart(2,'0')+' · практика'),title);
    const nav=make('nav','ent-actions');nav.setAttribute('aria-label','Выйти из задания');
    nav.append(link('← Все темы','#'),link('Разобрать в лекции','ml-format.html#part-'+task.lecture),link('Памятка','ml-formulas.html'));section.append(nav);
    const article=make('article','pr-task');
    article.append(make('p','pr-task-level','Уровень '+task.level+' · '+desc[task.level]),make('h2','',task.title),make('p','pr-task-statement',task.q));
    const tbl=tableFor(key);if(tbl)article.append(tbl);
    const list=make('ol','pr-step-list'), fields=[];
    const indicator=make('p','pr-result');indicator.setAttribute('aria-live','polite');
    const selected=drafts.get(key) || [];
    const isChecked=[];
    function updateTotal(){
      const count=isChecked.filter(Boolean).length;
      indicator.textContent=count+' из '+task.slots.length+' шагов верно';
      if(count===task.slots.length){
        const isNew=!solved.has(key);
        solved.add(key);
        let stored=true;
        if(isNew){
          try{localStorage.setItem(KEY,JSON.stringify([...solved]))}catch{stored=false}
          const current=article.querySelector('[aria-current=step]');if(current&&!current.textContent.endsWith('✓'))current.textContent+=' ✓';
        }
        indicator.textContent='✓ Решение верное. '+(stored?'Задача засчитана.':'Задача засчитана до закрытия страницы.');
      } else if(solved.has(key)) indicator.textContent+=' · задача уже засчитана ранее';
    }
    task.slots.forEach(([prompt,answer,reason],i)=>{
      const [before,after='']=prompt.split('□');
      const hasSlot=prompt.includes('□');
      const row=make('li','pr-step'), lbl=make('label'), input=make('input'), status=make('span','pr-step-status');
      input.id='pr-'+key+'-'+i; input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=23;
      input.inputMode=sign(answer)?'text':answer.includes('/')||answer.startsWith('-')?'text':'decimal';
      input.setAttribute('aria-label','Шаг '+(i+1)+': '+prompt.replace('□','пропуск'));
      status.id=input.id+'-status';status.setAttribute('aria-live','polite');
      input.setAttribute('aria-describedby',status.id);
      lbl.append(document.createTextNode(hasSlot?before:prompt+' '),input);
      if(hasSlot&&after)lbl.append(document.createTextNode(after));
      lbl.append(status);row.append(lbl);list.append(row);fields.push(input);
      const negative=answer.startsWith('-');
      if(sign(answer)||answer.includes('/')||negative){
        const symbols=sign(answer)?['<','=','>']:answer.includes('/')?['/']:['−'];
        const picks=make('div','pr-signs');
        symbols.forEach(sym=>{
          const b=make('button','ent-btn',sym);b.type='button';
          b.setAttribute('aria-label','Вставить '+sym+' в шаг '+(i+1));
          b.addEventListener('click',()=>{
            if(sign(answer))input.value=sym;
            else if(sym==='−')input.value=input.value.startsWith('−')?input.value.slice(1):'−'+input.value;
            else{const start=input.selectionStart??input.value.length;const end=input.selectionEnd??start;input.setRangeText(sym,start,end,'end')}
            input.dispatchEvent(new Event('input'));input.focus();
          });
          picks.append(b);
        });
        row.append(picks);
      }
      let timer=0;
      function apply(wrong=true){
        const value=input.value.trim(), good=Boolean(value)&&correct(value,answer), bad=Boolean(value)&&!good&&wrong;
        isChecked[i]=good;
        input.classList.toggle('is-good',good);input.classList.toggle('is-bad',bad);
        if(bad)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');
        status.textContent=good?'✓ Верно. '+reason:bad?'× Пока неверно. Проверь этот шаг; разбор есть ниже.':'';
        if(fields.length===task.slots.length)updateTotal();
      }
      input.addEventListener('input',()=>{
        selected[i]=input.value;drafts.set(key,selected);
        clearTimeout(timer);apply(false);timer=window.setTimeout(()=>apply(),500);
      });
      input.addEventListener('blur',()=>{clearTimeout(timer);apply()});
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(timer);apply();if(isChecked[i])fields[i+1]?.focus()}});
      input.value=selected[i]||'';apply(false);
    });
    const help=make('details','pr-help'), steps=make('ol');
    for(const [,,why] of task.slots) steps.append(make('li','',why));
    help.append(make('summary','','Показать полный разбор'),steps);
    const levels=make('nav','ent-actions');levels.setAttribute('aria-label','Сложность задания');
    for(const t of tasks.filter(t=>t.topic===n)){
      const a=link(t.level+' · '+desc[t.level]+(solved.has(n+'-'+t.level)?' ✓':''),'#zadacha-'+n+'-'+t.level);
      if(t.level===task.level)a.setAttribute('aria-current','step');levels.append(a);
    }
    article.append(list,indicator,help,levels);
    const after=make('nav','ent-actions');after.setAttribute('aria-label','Следующая задача');
    const next=task.level==='A'?'B':task.level==='B'?'C':null;
    if(next)after.append(link('К уровню '+next+' →','#zadacha-'+n+'-'+next,'ent-btn primary'));
    else if(n<10)after.append(link('Следующая тема →','#tema-'+(n+1),'ent-btn primary'));
    else after.append(link('К пробникам ЕНТ →','ml-mocks.html','ent-btn primary'));
    article.append(after);
    view.replaceChildren(section,article);catalog.hidden=true;view.hidden=false;
    updateTotal();title.scrollIntoView({block:'start'});title.focus({preventScroll:true});
  }
  function render(){
    const h=location.hash.slice(1), hit=h.match(/^zadacha-(\d{1,2})-([ABC])$/i), topic=h.match(/^tema-(\d{1,2})$/);
    const choice=hit?tasks.find(t=>t.topic===Number(hit[1])&&t.level===hit[2].toUpperCase()):
      topic?tasks.find(t=>t.topic===Number(topic[1])&&!solved.has(t.topic+'-'+t.level))||tasks.find(t=>t.topic===Number(topic[1])):null;
    if(choice){renderTask(choice);return}
    view.hidden=true;catalog.hidden=false;renderCatalog();
    const target=/^razdel-[1-4]$/.test(h)?$(h):null;
    if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',render);render();
})();
