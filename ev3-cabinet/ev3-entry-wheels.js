(() => {
  'use strict';
  const gate=document.querySelector('html[data-ev3-theme="cabinet"] #gate');
  if(!gate)return;
  const stage=gate.querySelector('figure');if(!stage)return;
  const oldImage=stage.querySelector('img');if(!oldImage)return;
  stage.classList.add('liquid-robot-stage');
  const ns='http://www.w3.org/2000/svg';
  const svg=(name,attrs)=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e;};
  const robot=svg('svg',{viewBox:'124 67 358 265',width:'358',height:'265','aria-hidden':'true',focusable:'false',class:'liquid-robot-ride'});
  const clip=svg('clipPath',{id:'ev3-original-silhouette'}), outline=svg('path',{'clip-rule':'evenodd',d:
    'M136 287L151 278L162 269L179 258L185 248L171 246L162 241L159 217L166 212L193 207L210 200L229 201L239 194L242 182L218 184Q210 178 213 171Q216 160 254 146L252 118Q253 110 263 109L305 103L348 105L380 108L380 79Q380 74 390 74L425 74Q431 75 431 83L432 85Q447 76 457 96Q469 117 472 147L470 170Q462 194 436 206L430 220L429 237L416 245Q420 267 410 286Q402 307 384 312L338 308L321 295L298 295L291 287L269 285L240 315L220 331L209 332L191 326L164 319L134 310L128 298Z M218 174Q236 162 251 156L252 168L249 176Z M433 92Q448 80 459 124L464 146L455 148L450 133L433 107Z M428 110Q444 127 450 148L426 153L426 126Z M460 166Q466 158 465 155L454 156L449 173L434 192Q446 187 460 166Z M154 299L205 317L222 319L249 293L236 285L216 281L201 279L186 280L163 289Z'});
  clip.append(outline);
  const asset=svg('image',{href:oldImage.getAttribute('src'),x:'0',y:'0',width:'518',height:'384','clip-path':'url(#ev3-original-silhouette)'});
  robot.append(clip,asset);
  // Normalize each visible wheel face to a circle, rotate its original texture,
  // then restore the photographed ellipse. The chassis image is never moved.
  const wheel=(id,x,y,r,sx,tilt,duration)=>{
    const window=svg('clipPath',{id});window.append(svg('circle',{cx:'0',cy:'0',r}));robot.append(window);
    const rim=svg('g',{transform:`translate(${x} ${y}) rotate(${tilt}) scale(${sx} 1)`});
    const opening=svg('g',{'clip-path':`url(#${id})`});
    const shaft=svg('g',{class:'ev3-wheel-rotor'});
    const disc=svg('image',{href:oldImage.getAttribute('src'),width:'518',height:'384',
      transform:`scale(${1/sx} 1) rotate(${-tilt}) translate(${-x} ${-y})`});
    shaft.append(disc,svg('animateTransform',{attributeName:'transform',type:'rotate',
      from:'0 0 0',to:'-360 0 0',dur:duration,repeatCount:'indefinite'}));
    opening.append(shaft);rim.append(opening);robot.append(rim);
  };
  wheel('ev3-wheel-main',394,268,26,.68,15,'1.55s');
  wheel('ev3-wheel-small',235,262,9.4,.75,-8,'0.96s');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false;
  const syncSpin=()=>{
    if(stopped||motion.matches||document.hidden||gate.hidden)robot.pauseAnimations();
    else robot.unpauseAnimations();
  };

  const tag=document.createElement('figcaption');tag.textContent='LEGO MINDSTORMS EV3 · ПОЛИГОН';
  const pause=document.createElement('button');pause.type='button';pause.className='liquid-robot-pause';
  pause.textContent='Пауза';pause.setAttribute('aria-pressed','false');pause.setAttribute('aria-label','Приостановить движение робота');
  pause.onclick=()=>{
    stopped=!stopped;syncSpin();
    pause.textContent=stopped?'Продолжить':'Пауза';
    pause.setAttribute('aria-pressed',String(stopped));
    pause.setAttribute('aria-label',stopped?'Возобновить вращение колёс':'Приостановить вращение колёс');
  };
  pause.setAttribute('aria-label','Приостановить вращение колёс');
  oldImage.hidden=true;stage.replaceChildren(robot,tag,pause);
  if(motion.matches)robot.setCurrentTime(0);
  motion.addEventListener('change',()=>{if(motion.matches)robot.setCurrentTime(0);syncSpin();});
  document.addEventListener('visibilitychange',syncSpin);
  syncSpin();
  new MutationObserver(syncSpin).observe(gate,{attributes:true,attributeFilter:['hidden']});
})();
