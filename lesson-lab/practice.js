'use strict';
(()=>{
 const pair=(n,d=1)=>[BigInt(n),BigInt(d)];
 const P=()=>globalThis.PortalFraction;
 const tidy=(n,d=1)=>P().parse(n+'/'+d);
 const txt=ab=>P().ratText(ab);
 function seeded(n){let s=n>>>0;return lim=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*lim/4294967296)}}
 function generate(topic,level,count,variant){
  if(!['fractions','formulas'].includes(topic)||![1,2,3].includes(level)||!Number.isInteger(count)||count<3||count>10||!Number.isInteger(variant)||variant<1||variant>999999)throw Error('Выбери уровень 1–3, от 3 до 10 заданий и номер 1–999999.');
  const used=new Set(), random=seeded(variant*7193+(topic==='fractions'?3:29)+level*1777), items={A:[],B:[]};
  const split=([n,d])=>n<d?txt([n,d]):n%d?String(n/d)+' '+txt([n%d,d]):String(n/d);
  function problem(shape){
   const k=random(8)+2,m=random(7)+2,d=random(10)+3,e=random(10)+3,h=random(9)+1,j=random(8)+1;
   let q,key;
   if(topic==='fractions'){
    const a=tidy(shape===1?k*d+m:k,d), b=tidy(shape===1?j*e+h:h,e);
    const x=shape===1?split(a):txt(a),y=shape===1?split(b):txt(b);
    if(shape<2){q=x+' : '+y+' = ?';key=P().div(a,b);}
    else {
     const t=P().div(a,b), full=t[0]/t[1];
     key=tidy(a[0]*b[1]-full*b[0]*a[1],a[1]*b[1]);
     q='Объём '+x+' л, порция '+y+' л. Найди остаток в литрах после выдачи всех полных порций.';
    }
   }else{
    const F=(k+d)*10, p=(m+e)*5, n=h+j, C=F+p*n;
    if(shape===0){q='C = '+F+' + '+p+'n. Найди C при n = '+n+'.';key=pair(C);}
    else if(shape===1){q='C = '+F+' + '+p+'n. Найди n при C = '+C+'.';key=pair(n);}
    else {const extra=1+random(p-1),budget=C+extra;q='Цена заказа C = '+F+' + '+p+'n ₸. Бюджет '+budget+' ₸. Сколько предметов можно купить максимум?';key=pair(n);}
   }
   return {q,key:txt(key),shape};
  }
  for(let i=0;i<count;i++){const shape=level-1;for(const id of ['A','B']){let x;do{x=problem(shape)}while(used.has(x.q));used.add(x.q);items[id].push(x)}}
  return items;
 }
 globalThis.LAB_GENERATOR={generate,mount(host,pack){
  const e=id=>host.querySelector('#'+id);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=s=>esc(s).replace(/(\d+)\/(\d+)/g,'<span class="frac"><span>$1</span><span>$2</span></span>');
  host.innerHTML='<p>Одинаковые настройки и номер всегда дают те же варианты А и Б. Проверка принимает дроби, смешанные числа и десятичную запись без округления.</p><div class="filters"><label>Тема<select id="gnTopic"><option value="fractions">Дроби</option><option value="formulas">Формулы</option></select></label><label>Уровень<select id="gnLevel"><option value="1">1 · База</option><option value="2">2 · Связь</option><option value="3">3 · Вызов</option></select></label><label>Количество<input type="number" id="gnCount" value="6" min="3" max="10"></label><label>Номер варианта<input type="number" id="gnNum" value="1" min="1" max="999999"></label></div><div class="row"><button type="button" id="gnMake" class="primary">Собрать варианты</button><label>На экране<select id="gnVariant"><option value="A">А</option><option value="B">Б</option></select></label><button type="button" id="gnPrint">А4: оба варианта</button></div><p id="gnStatus" class="status" role="status"></p><div id="gnList"></div>';
  let current,label,num,level;
  function refresh(){
   const list=e('gnList');list.replaceChildren();if(!current)return;
   const v=e('gnVariant').value;
   list.innerHTML=current[v].map((x,i)=>'<section class="task"><h3>№ '+(i+1)+'</h3><p>'+fmt(x.q)+'</p>'+('<div class="row"><label>Ответ<input maxlength="32"></label><button type="button">Проверить</button></div><p role="status" class="status"></p>')+'</section>').join('');
   list.querySelectorAll('section').forEach((t,i)=>{
    const input=t.querySelector('input'),out=t.querySelector('[role="status"]');
    const check=()=>{try{const ok=P().eq(P().parse(input.value),P().parse(current[v][i].key));out.dataset.ok=ok;out.textContent=ok?'Верно.':'Пока неверно. Проверь вычисления и единицы.'}catch(err){out.dataset.ok=false;out.textContent=err.message}};
    t.querySelector('button').onclick=check;input.oninput=()=>{if(out.textContent){delete out.dataset.ok;out.textContent='Ответ изменён. Проверь его снова.'}};input.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();check()}};
   });
  }
  function make(){
   pack.innerHTML='';current=null;
   try{
    const topic=e('gnTopic').value;num=Number(e('gnNum').value);level=Number(e('gnLevel').value);
    current=generate(topic,level,Number(e('gnCount').value),num);label=e('gnTopic').selectedOptions[0].textContent;
    e('gnStatus').textContent=label+' · уровень '+level+' · номер '+num;
    pack.innerHTML=['A','B'].map(v=>'<article class="sheet"><h1>'+esc(label)+' · '+(v==='A'?'А':'Б')+'</h1><p>Уровень '+level+' · набор № '+num+' · Имя ___________________'+'</p><ol>'+current[v].map(x=>'<li>'+fmt(x.q)+'<div class="answerlines smallline"></div>'+'</li>').join('')+'</ol></article>').join('');
   }catch(err){e('gnStatus').textContent=err.message}
   e('gnPrint').disabled=!current;refresh();
  }
  e('gnMake').onclick=make;e('gnVariant').onchange=refresh;e('gnPrint').onclick=()=>window.print();
  ['gnNum','gnCount','gnTopic','gnLevel'].forEach(id=>{e(id).oninput=()=>{current=null;pack.innerHTML='';e('gnPrint').disabled=true;e('gnStatus').textContent='Настройки изменились. Собери варианты.';refresh()};e(id).onkeydown=event=>{if(event.key==='Enter'&&event.target.matches('input')){event.preventDefault();make()}}});make();
 }};
})();
