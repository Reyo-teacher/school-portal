(() => {
'use strict';
const topics=JSON.parse(document.getElementById('mp-teacher-topics').textContent), input=document.getElementById('mp-reports'), view=document.getElementById('mp-summary'), status=document.getElementById('mp-load-result');
const header='schema;nick;date;topic;entry_ok;entry_n;exit_ok;exit_n;lecture;practice;errors;stage;mock_best';
function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
function natural(v,max,min=0){return /^(?:0|[1-9]\d{0,5})$/.test(v)&&Number(v)>=min&&Number(v)<=max}
function pair(a,b,n){return a===''&&b===''||Number(b)===n&&natural(b,n,n)&&natural(a,n)}
function parse(str){
  const data=str.replace(/^\ufeff/,'').trimEnd().split(/\r?\n/);
  if(data.length!==19||data.shift()!==header)return null;
  const rows=new Map(), max=[5,6,10,12,13,17];
  let id='',stamp='',best;
  for(const line of data){
    const r=line.split(';'),[tag,nick,date,t,e,et,x,xt,l,p,er,s,m]=r;
    if(r.length!==13||tag!=='mp-report-v1'||! /^[A-Za-zА-Яа-яЁё0-9_-]{2,24}$/.test(nick)
      || !/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||!natural(t,18,1)||rows.has(+t))return null;
    const count=max.includes(+t)?2:1;
    if(!pair(e,et,count)||!pair(x,xt,count)||!natural(l,1)||!natural(p,1)||!natural(er,100000)||!natural(s,3)||m!==''&&!natural(m,50))return null;
    if(id&&(id!==nick||stamp!==date||m!==best))return null;
    id=nick;stamp=date;best=m;
    rows.set(+t,{e,et,x,xt,l:+l,p:+p,er:+er,s:+s});
  }
  for(const k of ['et','xt'])if(new Set([...rows.values()].map(r=>!!r[k])).size!==1)return null;
  if([...rows.values()][0].xt&&![...rows.values()][0].et)return null;
  return {id,rows,stamp,best}
}
function table(headers,rows){
  const wrap=el('div',null,'mp-table-wrap');wrap.tabIndex=0;wrap.setAttribute('aria-label','Прокручиваемая таблица');
  const t=el('table',null,'mp-data-table'),head=el('thead'),tr=el('tr'),body=el('tbody');
  headers.forEach(x=>{const h=el('th',x);h.scope='col';tr.append(h)});head.append(tr);t.append(head,body);
  rows.forEach(r=>{const n=el('tr');r.forEach(x=>n.append(el('td',x)));body.append(n)});wrap.append(t);return wrap;
}
function render(reports){
  view.replaceChildren();if(!reports.length)return;
  const students=[], sums={e:0,x:0,n:0};
  for(const p of reports){
    const r=[...p.rows.values()],total=(k,n)=>r[0][n]?r.reduce((a,b)=>a+Number(b[k]),0):null;
    const e=total('e','et'),x=total('x','xt');
    if(e!==null&&x!==null){sums.e+=e;sums.x+=x;sums.n++}
    students.push([p.id,e===null?'—':e+'/24',x===null?'—':x+'/24',r.filter(t=>t.l).length+'/18',r.filter(t=>t.p).length+'/18',p.best===''?'—':p.best+'/50']);
  }
  const items=topics.map((title,i)=>{
    let mistakes=0,total=0,practice=0;
    for(const p of reports){
      const t=p.rows.get(i+1);
      const n=Number(t.xt||t.et),good=Number(t.xt?t.x:t.e);
      if(n){total+=n;mistakes+=n-good}practice+=t.p;
    }
    return {title,total,diagnostic:total?mistakes/total:-1,mistakes,practice}
  }).sort((a,b)=>b.diagnostic-a.diagnostic||b.total-a.total);
  view.append(el('h3','Результаты учеников'),table(['Псевдоним','Вход','После курса','Лекции по темам','Практика по темам','Лучший пробник'],students));
  if(sums.n)view.append(el('p','Среднее среди '+sums.n+' учеников, сдавших оба набора: '+(sums.e/sums.n).toFixed(1)+' → '+(sums.x/sums.n).toFixed(1)+' из 24. Это сравнение наборов, не доказательство эффекта обучения.'));
  view.append(el('h3','Где повторить с классом'),el('p','Темы отсортированы по доле ошибочных ответов. Для ученика берётся его последняя завершённая диагностика. При малом числе ответов ищите подтверждение на практике.'),table(['Тема','Ошибки / ответы','Ученики, завершившие практику'],items.map(x=>[x.title,x.total?x.mistakes+' / '+x.total+' ('+Math.round(100*x.diagnostic)+'%)':'Нет данных',x.practice])));
}
let version=0;
input.addEventListener('change',async ()=>{
  const v=++version, reports=new Map();let bad=0,duplicates=0;
  const files=[...input.files];
  for(const f of files.slice(0,100)){
    let r=null;try{if(f.size<30000)r=parse(await f.text())}catch{}
    if(!r){bad++;continue}
    const previous=reports.get(r.id.toLowerCase());
    if(previous){duplicates++;if(previous.stamp>r.stamp)continue}
    reports.set(r.id.toLowerCase(),r);
  }
  if(v!==version)return;
  status.textContent='Учеников: '+reports.size+'. Отклонено файлов: '+bad+'. Дубли: '+duplicates+'.'+(files.length>100?' За раз читаются первые 100 файлов.':'');
  render([...reports.values()]);
});
})();
