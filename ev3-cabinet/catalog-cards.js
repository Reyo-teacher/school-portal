(()=>{
 const D=globalThis.EV3_PDFS||[];
 const $=id=>document.getElementById(id), q=$('find'), cat=$('category'), diff=$('difficulty');
 const out=$('items'), stats=$('results'), more=$('more');
 const levels=['','Начальный','Лёгкий','Средний','Сложный','Продвинутый'];
 const palette={'Транспорт':'blue','Игры и спорт':'blue','Ходовые базы':'sage','Животные':'sage','Захваты':'sand','Манипуляторы':'sand','Роботы':'lavender','Механизмы':'sand','Датчики':'lavender','Шагающие':'sage','Динозавры':'sage','Спецтехника':'sand','Художники':'blue'};
 const option=(o,v,t)=>{const n=document.createElement('option');n.value=v;n.textContent=t;o.append(n);};
 for(const c of [...new Set(D.flatMap(x=>x[1]))].sort((a,b)=>a.localeCompare(b,'ru')))option(cat,c,c);
 for(let i=1;i<=5;i++)option(diff,String(i),i+' из 5 · '+levels[i]);
 const make=(tag,cls,t)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(t!==undefined)el.textContent=t;return el;};
 const link=(u,t,cls)=>{const a=make('a',cls,t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const normalize=s=>s.trim().toLowerCase().replaceAll('ё','е');let limit=24;
 function card(row,index){
  const [title,categories,pdf,src,img,pages,level,time]=row;
  const a=make('article','pdf-card card-'+(palette[categories[0]]||'sage'));
  const cover=make('div','robot-cover');
  const noImage=()=>{cover.replaceChildren(link(src,'Открыть фото на сайте источника','cover-fallback'));};
  if(img){
   const ph=make('img');ph.alt='Сборка «'+title+'»';ph.width=200;ph.height=200;ph.loading=index<4?'eager':'lazy';ph.decoding='async';ph.referrerPolicy='no-referrer';ph.addEventListener('error',noImage,{once:true});ph.src=img;cover.append(ph);
  }else noImage();
  const body=make('div','card-body'), meta=make('dl','robot-metrics');
  function pair(term,value){const d=make('div');d.append(make('dt','',term),make('dd','',value));meta.append(d);}
  pair('Сборка',time?'≈ '+time:'Нет оценки');
  pair('Страниц в PDF',pages?String(pages):'Не проверено');
  const rank=make('div','robot-rank');
  if(level){
   const stars=make('span','robot-stars');
   stars.setAttribute('role','img');stars.setAttribute('aria-label','Сложность: '+level+' из 5');
   const full=make('span','star-full','★'.repeat(level)),empty=make('span','star-empty','☆'.repeat(5-level));
   full.setAttribute('aria-hidden','true');empty.setAttribute('aria-hidden','true');stars.append(full,empty);
   rank.append(stars,make('span','level-word',levels[level]));
  }else rank.append(make('span','level-word','Сложность не оценена'));
  const footer=make('div','robot-actions');
  footer.append(link(pdf,'Инструкция PDF','open-pdf'),link(src,'Источник ↗','source'));
  body.append(make('p','robot-category',categories.join(' · ')),make('h3','',title),meta,rank,footer);
  a.append(cover,body);return a;
 }
 function render(){
  const terms=normalize(q.value).split(/\s+/).filter(Boolean);
  const selected=D.filter(([t,cs,,,,,level])=>(!cat.value||cs.includes(cat.value))&&(!diff.value||String(level)===diff.value)&&terms.every(w=>normalize(t+' '+cs.join(' ')).includes(w)));
  out.replaceChildren(...selected.slice(0,limit).map(card));
  stats.textContent=selected.length?'Найдено: '+selected.length+' из '+D.length+'. Показано: '+Math.min(limit,selected.length)+'.':'Ничего не найдено. Попробуй изменить поиск или фильтр.';
  more.hidden=limit>=selected.length;
 }
 function clearSelection(except){for(const el of out.querySelectorAll('[data-active]'))if(el!==except)el.removeAttribute('data-active')}
 out.addEventListener('click',event=>{
  if(!matchMedia('(hover: none), (pointer: coarse)').matches && event.pointerType!=='touch')return;
  if(event.target.closest('a,button'))return;
  const current=event.target.closest('.pdf-card');if(!current)return;
  const was=current.hasAttribute('data-active');clearSelection();
  if(!was)current.setAttribute('data-active','');
 });
 document.addEventListener('click',event=>{if(!out.contains(event.target))clearSelection();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')clearSelection();});
 const reset=()=>{limit=24;render()};
 q.addEventListener('input',reset);cat.addEventListener('change',reset);diff.addEventListener('change',reset);
 more.addEventListener('click',()=>{limit+=24;render()});
 $('total').textContent=D.length+' PDF · открыть каталог';render();
})();
