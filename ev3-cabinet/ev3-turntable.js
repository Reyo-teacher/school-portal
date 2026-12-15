(() => {
  const specs = globalThis.EV3_TURNTABLES || Object.create(null);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = new Map(), visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if(e.isIntersecting) {visible.add(e.target); load(e.target);}
      else visible.delete(e.target);
    }
  }, {rootMargin:'0px',threshold:0.08});
  let last = 0;
  function render(state) {
    const i=Math.floor((state.frame % state.spec.frames + state.spec.frames) % state.spec.frames);
    if (i===state.drawn) return;
    state.drawn=i;
    state.el.style.backgroundPosition=
       (state.spec.cols>1 ? 100*(i%state.spec.cols)/(state.spec.cols-1) : 0)+'% '+
       (state.spec.rows>1 ? 100*Math.floor(i/state.spec.cols)/(state.spec.rows-1) : 0)+'%';
  }
  function load(el){
    const state=nodes.get(el);if(!state || state.loading) return;
    state.loading=true;
    const preview=new Image();
    preview.onload=()=>{
      state.ready=true;el.style.backgroundImage='url('+JSON.stringify(state.spec.src)+')';
      el.dataset.ready='true';state.button.hidden=false;render(state);
    };
    preview.onerror=()=>{observer.unobserve(el);visible.delete(el);};
    preview.src=state.spec.src;
  }
  // The cabinet can serve older markup from its cache. Upgrade only robot cards.
  function dressLegacyCards(){
    for(const card of document.querySelectorAll('.garage-tile.ev3-rated:not(.ev3-portrait),.robot-hero.ev3-rated:not(.ev3-portrait)')){
      const hero=card.classList.contains('robot-hero'), media=card.querySelector('.ev3-cover-frame');
      const title=card.querySelector(hero?'h2':'h3');
      if(!media||!title)continue;
      card.classList.add('ev3-portrait');
      const note=[...card.querySelectorAll(':scope > p.quiet')];
      const category=hero?null:note[0], label=category?.textContent||'';
      if(category){category.classList.add('robot-category');category.textContent=label.replace(/ · 360°(?: по PDF)?$/,'');}
      for(const p of note.slice(1))p.classList.add('ev3-model-note');
      const tag=document.createElement('span');tag.className='ev3-scene-tag';
      tag.textContent=hero?'EV3 · ВЫБРАННАЯ СБОРКА':label.includes('по PDF')?'360° · по PDF':media.dataset.ev3Turntable?'360°':'LEGO EV3';
      const body=document.createElement('div');body.className='card-body';
      const metrics=card.querySelector(':scope > .ev3-meta');
      const actions=document.createElement('div');actions.className='robot-actions';
      const action=card.querySelector('a.btn');
      const status=[...card.querySelectorAll(':scope > p:not([class])')].at(-1);
      if(action){const route=action.getAttribute('href')?.match(/^#garage\/(drive-\d+)$/);if(route)card.dataset.model=route[1];actions.append(action);}
      if(!hero&&status){status.classList.add('ev3-status');actions.append(status);}
      if(category)body.append(category);
      body.append(title);
      if(metrics)body.append(metrics);
      for(const p of note.slice(1))body.append(p);
      body.append(actions);card.replaceChildren(media,tag,body);
    }
  }
  function refresh(){
    dressLegacyCards();
    const introLink=document.querySelector('#workspace .panel > a.btn[href^="garage-library.html?year="]');
    if(introLink&&!introLink.parentElement.dataset.compactCatalogue){
      const panel=introLink.parentElement;panel.dataset.compactCatalogue='true';
      for(const paragraph of panel.querySelectorAll(':scope > p'))paragraph.remove();
      introLink.textContent='Открыть все';
    }

    for(const el of nodes.keys())if(!el.isConnected){nodes.delete(el);visible.delete(el);observer.unobserve(el);}
    for(const el of document.querySelectorAll('[data-ev3-turntable]')){
      if(nodes.has(el))continue;
      const spec=specs[el.dataset.ev3Turntable],button=el.querySelector('[data-ev3-spin]');
      if(!spec || !button || spec.frames<2)continue;
      const state={el,button,spec,frame:0,drawn:-1,play:!reduce.matches,drag:null};
      nodes.set(el,state);
      el.style.backgroundSize=(100*spec.cols)+'% '+(100*spec.rows)+'%';
      function sync(){
        button.textContent=state.play?'Пауза 360°':'Крутить 360°';
        button.setAttribute('aria-pressed',String(state.play));
      }
      button.addEventListener('click',e=>{e.stopPropagation();state.play=!state.play;sync();});
      el.addEventListener('pointerdown',e=>{if(!state.ready||e.target.closest('button'))return;state.drag=[e.clientX,state.frame];state.play=false;sync();el.setPointerCapture(e.pointerId);});
      el.addEventListener('pointermove',e=>{if(!state.drag)return;state.frame=state.drag[1]+(e.clientX-state.drag[0])/9;render(state);});
      for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,()=>state.drag=null);
      el.addEventListener('keydown',e=>{if(!state.ready||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();state.play=false;state.frame+=e.key==='ArrowRight'?1:-1;sync();render(state);});
      sync();observer.observe(el);
    }
  }
  function tick(now) {
    if(!document.hidden && now-last>=91){
      const step=Math.min(now-last,250)*.009; last=now;
      for(const el of visible) {
        const s=nodes.get(el);if(!s || !s.ready || !s.play)continue;
        s.frame=(s.frame+step)%s.spec.frames;render(s);
      }
    }
    requestAnimationFrame(tick);
  }
  reduce.addEventListener?.('change',e=>{if(e.matches)for(const s of nodes.values()){s.play=false;s.button.textContent='Крутить 360°';s.button.setAttribute('aria-pressed','false');}});
  new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
  refresh();requestAnimationFrame(tick);
})();

/* Shared display preferences for standalone EV3 pages. */
(() => {
 if (window.top !== window || !document.currentScript || document.getElementById('ev3-view-loader')) return;
 const script=document.createElement('script');
 script.id='ev3-view-loader';
 script.src=new URL('ev3-layout.js?v=1',document.currentScript.src).href;
 document.head.append(script);
})();

/* Do not collect real roster data in the publicly available prototype. */
(() => {
 if (document.documentElement.dataset.ev3Theme!=='cabinet') return;
 const href='https://ev3-cabinet-entry-v2.pages.dev/?login=1';
 const nav=document.querySelector('.sidebar nav');
 if(nav&&!nav.querySelector('[data-ev3-teacher-preview]')){
  const a=document.createElement('a');a.href=href+'#cabinet';a.dataset.ev3TeacherPreview='';
  const no=document.createElement('span');no.textContent='05';no.setAttribute('aria-hidden','true');no.style.background='#d9c9ff';
  a.append(no,' Кабинет');nav.append(a);
 }
 const badge=document.querySelector('#mode-badge');if(badge)badge.hidden=true;
 const entry=document.querySelector('#gate'),heading=entry?.querySelector('.eyebrow');
 if(heading)heading.textContent='Робототехника';
 entry?.querySelector('#gate-title + p')?.remove();
 const form=entry?.querySelector('#test-login');
 if(form){
  const guest=form.querySelector('[data-action="guest"]');
  const footnote=form.nextElementSibling;
  if(footnote?.matches('p.quiet'))footnote.remove();
  const box=document.createElement('section');
  box.className='login';box.setAttribute('aria-labelledby','ev3-entry-title');
  const title=document.createElement('h2');title.id='ev3-entry-title';title.textContent='Вход в кабинет EV3';
  const note=document.createElement('p');note.id='ev3-entry-status';note.className='quiet';note.textContent='Для вымышленных учётных записей. Гость может открыть курс без сохранения прогресса.';
  box.append(title,note);
  const row=document.createElement('div');row.className='actions';
  const login=document.createElement('a');login.href=href;login.className='btn outline';login.textContent='Войти по логину и паролю';login.setAttribute('aria-describedby',note.id);row.append(login);
  if(guest){guest.classList.remove('outline');guest.classList.add('primary');guest.textContent='Войти без логина и пароля';row.append(guest);}
  box.append(row);form.before(box);form.replaceChildren();form.hidden=true;
  form.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();});
 }
 document.querySelector('.shell > footer > span')?.remove();
 const oldMode=document.querySelector('.sidebar [data-action="mode"]');if(oldMode)oldMode.hidden=true;
})();
