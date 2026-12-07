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
  function refresh(){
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
