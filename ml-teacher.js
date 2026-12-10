(() => {
  'use strict';
  const schema='schema;nick;report_date;topic_id;entry_correct;entry_total;entry_seconds;exit_correct;exit_total;exit_seconds;practice_levels;lecture_done;review_errors;review_stage;mock_count;mock_last_score;mock_last_secs'.split(';');
  const labels=['Числа и числовая логика','Текстовые задачи и уравнения','Проценты и диаграммы','Среднее, медиана, мода, размах','Статистика и вероятность','Зависимости и моделирование','Последовательности и таблицы','Пространственная логика','Периметр и площадь','Площадь поверхности'];
  const pick=document.querySelector('#teacher-files'), status=document.querySelector('#teacher-status'), results=document.querySelector('#teacher-results'), print=document.querySelector('#teacher-print'), clear=document.querySelector('#teacher-clear');
  const reports=new Map();let token=0;
  const elem=(tag,value,clazz)=>{const e=document.createElement(tag);if(value!=null)e.textContent=value;if(clazz)e.className=clazz;return e};
  const fail=()=>{throw new Error('Неверный формат отчёта')};
  function parse(csv){
    const rows=[];let row=[],cell='',quoted=false,closed=false,atStart=true;
    for(const c of csv.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')){
      if(quoted){if(c==='"'){quoted=false;closed=true}else cell+=c;continue}
      if(c==='"'&&closed){cell+='"';quoted=true;closed=false;continue}
      if(c==='"'&&atStart){quoted=true;atStart=false;continue}
      if(c===';'||c==='\n'){row.push(cell);cell='';atStart=true;closed=false;if(c==='\n'){if(row.length>1||row[0]!=='')rows.push(row);row=[]}continue}
      if(closed||c==='"')fail();
      cell+=c;atStart=false;
    }
    if(quoted)fail();
    if(cell!==''||row.length>0)rows.push([...row,cell]);
    return rows;
  }
  const val=(s,max,optional=false)=>{if(optional&&s==='')return null;if(!/^\d+$/.test(s)||Number(s)>max)fail();return Number(s)};
  const strDate=s=>/^\d{4}-\d{2}-\d{2}(?:T[\d:.+-]+Z?)?$/.test(s)&&Number.isFinite(Date.parse(s));
  function read(csv){
    const [header,...rows]=parse(csv);
    if(!header||header.join(';')!==schema.join(';')||rows.length!==10)fail();
    const [{1:nick,2:date,14:mock,15:score,16:seconds}]=rows;
    if(!/^[\p{L}\d][\p{L}\d_-]{1,23}$/u.test(nick)||!strDate(date))fail();
    const topics={};
    for(const row of rows){
      if(row.length!==schema.length||row[0]!=='ml-report-v1'||row[1]!==nick||row[2]!==date||row[14]!==mock||row[15]!==score||row[16]!==seconds)fail();
      const id=val(row[3],10);if(!id||topics[id])fail();
      const count=(i)=>{const right=val(row[i],2,true),total=val(row[i+1],2,true),sec=val(row[i+2],86400,true);
        if(right==null&&total==null&&sec==null)return null;
        if(right==null||total==null||!total||right>total)fail();
        return {right,total,sec};};
      topics[id]={entry:count(4),exit:count(7),levels:val(row[10],3,true)||0,lectures:val(row[11],39,true)||0,errors:val(row[12],99999,true)||0,stage:val(row[13],3,true)};
    }
    return {nick,date,topics,mock:val(mock,99999,true)||0,latest:val(score,10,true),seconds:val(seconds,86400,true)};
  }
  function table(headers,rows,caption){
    const wrap=elem('div',null,'t-wrap'),table=elem('table',null,'t-table'),head=elem('thead'),tr=elem('tr'),body=elem('tbody');
    for(const name of headers){const th=elem('th',name);th.scope='col';tr.append(th)}
    head.append(tr);table.append(elem('caption',caption),head,body);
    for(const row of rows){const rr=elem('tr');row.forEach((v,i)=>{const cell=elem(i?'td':'th',v);if(!i)cell.scope='row';rr.append(cell)});body.append(rr)}
    wrap.append(table);return wrap;
  }
  function logStats(arr,stage){return arr.reduce(([right,total],row)=>[right+(row[stage]?.right||0),total+(row[stage]?.total||0)],[0,0]);}
  const frac=([n,d])=>d?n+'/'+d:'—';
  const percent=([n,d])=>d?100*n/d:null;
  const average=nums=>nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:null;
  function draw(){
    results.replaceChildren();
    clear.disabled=print.disabled=!reports.size;
    if(!reports.size)return;
    const people=[...reports.values()].map(r=>({...r,rows:Object.values(r.topics)}));
    const paired=people.map(p=>[percent(logStats(p.rows,'entry')),percent(logStats(p.rows,'exit'))]).filter(row=>row.every(v=>v!=null));
    const entries=average(paired.map(x=>x[0])), exits=average(paired.map(x=>x[1]));
    const progress=elem('section',null,'teacher-card');
    progress.append(elem('h2','Вход → выход'));
    progress.append(elem('p',paired.length?'Сопоставимые пары: '+paired.length+' из '+people.length+'. Средний результат: '+entries.toFixed(1).replace('.',',')+'% → '+exits.toFixed(1).replace('.',',')+'%.':'Пока нет ученика с двумя завершёнными диагностиками.'));
    progress.append(elem('p','В таблицах «—» означает, что результат отсутствует, а не равен нулю.'));
    const topicRows=labels.map((name,index)=>{
      const topic=people.map(p=>p.topics[index+1]), first=logStats(topic,'entry'), end=logStats(topic,'exit');
      const wrong=topic.reduce((sum,r)=>sum+r.errors,0), revisit=topic.filter(r=>r.stage!=null&&r.stage<3).length;
      const assess=end[1]?end:first;
      return {cells:[(index+1)+'. '+name,frac(first),frac(end),String(wrong),String(revisit)],miss:assess[1]?(assess[1]-assess[0])/assess[1]:-1,wrong};
    }).sort((a,b)=>b.miss-a.miss||b.wrong-a.wrong);
    const themes=elem('section',null,'teacher-card');themes.append(elem('h2','Темы для работы с классом'),table(['Тема','Вход','Выход','Ошибки в журнале','Нужен повтор'],topicRows.map(r=>r.cells),'Диагностика: верных ответов / всего ответов. Сначала темы с большей долей ошибок; учитывается выход, если он есть.'));
    const students=elem('section',null,'teacher-card');
    students.append(elem('h2','Отчёты по никам'),table(['Ник','Вход','Выход','Лекции','Уровни','Пробники'],people.map(p=>[p.nick,frac(logStats(p.rows,'entry')),frac(logStats(p.rows,'exit')),p.rows.reduce((sum,row)=>sum+row.lectures,0)+'/39',p.rows.reduce((sum,row)=>sum+row.levels,0)+'/30',p.mock?(p.latest==null?p.mock:p.mock+' · последний '+p.latest+'/10'):'—']),'Для каждого ника показан самый свежий импортированный отчёт.'));
    results.append(progress,themes,students);
  }
  pick.addEventListener('change',async()=>{
    const current=++token,files=[...pick.files];pick.value='';
    const fails=[];let accepted=0;
    if(files.length>60){status.textContent='Можно открыть не больше 60 файлов за один раз.';return}
    for(const file of files){
      if(current!==token)return;
      try{
        if(file.size>25000)fail();
        const r=read(await file.text());if(current!==token)return;
        const key=r.nick.toLocaleLowerCase('ru-KZ'),old=reports.get(key);
        if(!old||Date.parse(r.date)>=Date.parse(old.date))reports.set(key,r);
        accepted++;
      }catch{fails.push(file.name)}
    }
    if(current!==token)return;
    status.textContent='Прочитано файлов: '+accepted+'. Ников в сводке: '+reports.size+'.'+(fails.length?' Не подошёл формат: '+fails.join(', ')+'.':'');draw();
  });
  clear.addEventListener('click',()=>{++token;reports.clear();status.textContent='Отчёты удалены из сводки. Файлы не изменены.';draw()});
  print.addEventListener('click',()=>window.print());
})();
