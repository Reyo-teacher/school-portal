(() => {
  const D=globalThis.EV3_DRIVE_GARAGE||[], S=globalThis.EV3_TURNTABLES||{};
  const $=id=>document.getElementById(id),q=$('find'),cat=$('category'),diff=$('difficulty'),year=$('year'),spin=$('spin-only'),out=$('items'),stats=$('results'),more=$('more');
  const labels=['','Начальный','Лёгкий','Средний','Сложный','Продвинутый'], normalize=s=>s.trim().toLowerCase().replaceAll('ё','е');
  const make=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
  const option=(parent,v,t)=>{const n=make('option','',t);n.value=v;parent.append(n)};
  const link=(u,t,c)=>{const a=make('a',c,t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a};
  const params=new URLSearchParams(location.search);
  spin.checked=params.get('spin')==='1';$('credits').hidden=!Object.keys(S).length;
  if(['1','2','3'].includes(params.get('year')))year.value=params.get('year');
  for(const c of [...new Set(D.map(x=>x.category))].sort((a,b)=>a.localeCompare(b,'ru')))option(cat,c,c);
  for(let v=1;v<=5;v++)option(diff,v,v+' из 5 · '+labels[v]);
  D.sort((a,b)=>Number(!!S[b.id])-Number(!!S[a.id]));
  let limit=24;
  function card(r,index){
    const node=make('article','pdf-card ev3-portrait');node.dataset.ev3Level=String(r.level);
    const cover=make('div','robot-cover ev3-cover-frame');
    const fallback=make('span','ev3-drive-no-photo','Фото в PDF');cover.append(fallback);
    if(r.tile){
      const [src,x,y]=r.tile, im=make('span','ev3-tile-photo');im.setAttribute('role','img');im.setAttribute('aria-label','Сборка «'+r.title+'»');im.style.backgroundImage='url('+JSON.stringify(src)+')';im.style.backgroundPosition=x+'% '+y+'%';cover.append(im);
    }else if(r.cover){
      const im=make('img');im.alt='Сборка «'+r.title+'»';im.loading=index<4?'eager':'lazy';im.referrerPolicy='no-referrer';im.decoding='async';
      im.addEventListener('error',()=>cover.classList.add('ev3-photo-failed'),{once:true});im.src=r.cover;cover.append(im);
    }else cover.classList.add('ev3-photo-failed');
    if(S[r.id]){cover.dataset.ev3Turntable=r.id;cover.tabIndex=0;cover.setAttribute('aria-label','Обзор 360°: '+r.title+'. Повернуть стрелками.');const b=make('button','','Крутить 360°');b.type='button';b.dataset.ev3Spin='';b.hidden=true;cover.append(b);}
    const body=make('div','card-body'), meta=make('dl','robot-metrics');
    for(const [label,value] of [['Сборка','≈ '+r.time],['Страниц в PDF',r.pages??'Не проверено']]){
      const p=make('div');p.append(make('dt','',label),make('dd','',String(value)));meta.append(p);
    }
    const rank=make('div','robot-rank'),stars=make('span','robot-stars');
    stars.setAttribute('role','img');stars.setAttribute('aria-label','Сложность: '+r.level+' из 5');
    for(const [c,t] of [['star-full','★'.repeat(r.level)],['star-empty','☆'.repeat(5-r.level)]]) {const x=make('span',c,t);x.setAttribute('aria-hidden','true');stars.append(x);}
    rank.append(stars,make('span','level-word',labels[r.level]));
    const footer=make('div','robot-actions');
    footer.append(link(r.pdf,'Инструкция PDF','open-pdf'));
    const a=make('a','source','В кабинет');a.href='index.html?garageYear='+r.year+'#garage/'+r.id;footer.append(a);
    body.append(make('p','robot-category','Год '+r.year+' · '+r.category),make('h3','',r.title),rank,meta,footer);
    if(S[r.id]?.note)body.insertBefore(make('p','quiet ev3-model-note',S[r.id].note),footer);
    const top=make('span','ev3-scene-tag',S[r.id]?.rebuilt?'360° · по PDF':S[r.id]?'360°':'LEGO EV3');
    node.append(cover,top,body);return node;
  }
  function render(append=false){
    const terms=normalize(q.value).split(/\s+/).filter(Boolean);
    const selected=D.filter(r=>(!spin.checked||S[r.id])&&(!year.value||String(r.year)===year.value)&&(!cat.value||cat.value===r.category)&&(!diff.value||String(r.level)===diff.value)&&terms.every(w=>normalize(r.title+' '+r.category).includes(w)));
    const start=append?out.childElementCount:0;
    if(!append)out.replaceChildren();
    out.append(...selected.slice(start,limit).map((r,i)=>card(r,start+i)));
    stats.textContent=selected.length?'Найдено: '+selected.length+' из '+D.length+'. Показано: '+Math.min(limit,selected.length)+'.':'Ничего не найдено. Попробуй изменить поиск или фильтр.';
    more.hidden=limit>=selected.length;
  }
  function clear(){out.querySelectorAll('[data-active]').forEach(n=>n.removeAttribute('data-active'));}
  out.addEventListener('click',e=>{if(!matchMedia('(pointer:coarse)').matches||e.target.closest('a,button,[data-ev3-turntable]'))return;const c=e.target.closest('.pdf-card');if(!c)return;const had=c.hasAttribute('data-active');clear();if(!had)c.setAttribute('data-active','');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
  const reset=()=>{limit=24;render()};
  q.addEventListener('input',reset);for(const n of [year,cat,diff,spin])n.addEventListener('change',reset);
  more.addEventListener('click',()=>{limit+=24;render(true)});
  render();
})();
