"use strict";
(()=>{
 const D=window.LESSON_DATA;if(!D)return;
 const q=(s,n=document)=>n.querySelector(s),qa=(s,n=document)=>Array.from(n.querySelectorAll(s)),by=id=>document.getElementById(id);
 document.documentElement.classList.add("js","stage-mode");
 const stages=["mini","warm","practice","exit","results"];
 const ord={warm:["t-warm"],practice:["t1","t2","t3","t4","t5"],exit:["t-exit"]};
 const rewards=["Фара","Колесо","Дверь","Вагон","Фонарь","Буфер","Кабина","Крыша","Окно","Колокол","Ключ","Флажок","Рессора","Крюк","Платформа","Ступенька"];
 const prizeMap=new Map(), checkpoints=new Map(), tilePrompts=new Map();
 const options={A:["A1","A2"],B:["B1","B2"],C:["C1","C2"]};
 let stage="mini",task=0,sub=0,level="",list=false,slide=0;
 const answers=new Map(),attempts=new Map(),notes=new Map(),hint=new Map();
 const slides=qa("[data-slide]"), machines=new Map();
 const norm=s=>String(s).trim().toLowerCase().replace(/ё/g,"е").replace(/\s+/g," ");
 function right(id){
  const a=answers.get(id);if(a===undefined)return false;
  const f=D.fields[id];
  if(f.numeric){const x=norm(a);if(!/^(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]0+)?$/.test(x))return false;const n=Number(x.replace(/ /g,"").replace(",","."));if(f.rule==="even-to-200")return Number.isInteger(n)&&n>140&&n<160&&n%2===0&&Math.round(n/100)*100===200;return [].concat(f.answer).includes(n);}
  return [].concat(f.answer).some(y=>norm(a)===norm(y));
 }
 function group(k){return (D.points[k]||[]).filter(ids=>ids.every(right)).length;}
 function total(){return ['t1','t2','t3','t5',...(level?['t'+level]:[])].reduce((sum,k)=>sum+group(k),0);}
 const completed=()=>[...prizeMap.values()];
 function paint(id,value){
  value=String(value).trim();if(!value){answers.delete(id);notes.delete(id);hint.delete(id);return;}
  answers.set(id,value);
  if(right(id)){notes.set(id,["✓ Верно! "+D.fields[id].explain,"ok"]);return;}
  const misses=(attempts.get(id)||0)+1;attempts.set(id,misses);
  const f=D.fields[id];
  if(misses>=2){notes.set(id,["Ответ: "+[].concat(f.answer).join(", ")+". "+f.explain,"again"]);return;}
  notes.set(id,["Попробуй ещё. "+f.hints[0],"again"]);
  hint.set(id,Math.max(hint.get(id)||0,1));
 }
 function activeField(){
  const active=ord[stage]?.[task];
  const node=active==='t4'?(level?by('t'+level):null):active?by(active):null;
  return node?qa("[data-field]",node)[sub]:null;
 }
 function nextAllowed(id){return !!id&&answers.has(id);}
 function top(){
  const h=by(stage)?.querySelector("h2");
  if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
  window.scrollTo(0,0);
 }
 function render(){
  for(const k of stages){by(k).hidden=k!==stage;}
  paintTrain();
  by("step-meter").value=stages.indexOf(stage)+1;
  for(const a of qa("#progress a")){a.hash==="#"+stage?a.setAttribute("aria-current","step"):a.removeAttribute("aria-current");}
  document.documentElement.classList.toggle("compact-head",stage!=="mini"||slide>0); if(stage==="mini"){drawSlide();return;}
  if(stage==="results"){
   const n=total(); by("score").textContent=n+" из 10 баллов";
   by("result-next").textContent=(D.resultAdvice||[])[n>=9?0:n>=6?1:2]||"";
   by("shelf").replaceChildren(...completed().map(sticker));return;
  }
  const showing=by(stage),key=ord[stage][task],isList=stage==="practice"&&list;
  const alt=key==='t4'&&level?by('t'+level):null;
  for(const k of ord[stage])by(k).hidden=k!==key||isList;
  by("choice-scene").hidden=level!=="";
  for(const k of "ABC")by('t'+k).hidden=key!=='t4'||level!==k||isList;
  if(stage==="practice"){
   by("list-toggle").textContent=list?"Вернуться к одному заданию":"Все задания списком";
   by("list-toggle").setAttribute("aria-expanded",String(list));
   by("all-tasks").hidden=!list;
   buildList();
   by("collection").replaceChildren(...completed().slice(-3).map(sticker));
  }
  const box=activeField(), id=box?.dataset.field;
  if(box){
   const container=alt||by(key);
   for(const b of qa("[data-field]",container))b.hidden=b!==box;
  }
  q(".round-heading",showing).hidden=isList;
  q(".round-controls",showing).hidden=isList;
  q("[data-counter]",showing).textContent=stage==="practice"?"Задание "+(task+1)+" из 5":stage==="warm"?"Разминка "+(sub+1)+" из 3":"Вопрос "+(sub+1)+" из 2";
  q("[data-substep]",showing).textContent=stage==="practice"&&box?"Шаг "+(sub+1)+" из "+qa("[data-field]",alt||by(key)).length:"";
  for(const prop of qa("[data-prop-for]",alt||by(key)))prop.hidden=prop.dataset.propFor!==id;
  const sceneSign=q(".scene-sign",alt||by(key)); if(sceneSign&&box?.dataset.sceneName)sceneSign.textContent=box.dataset.sceneName;
  const f=q("[data-feedback]",showing), msg=notes.get(id);
  const autoTile = box&&q(".tile-group input[type=radio]",box)&&!["sort","find","pair","slider","order","link","exchange"].some(k=>box.hasAttribute("data-"+k));
  if(autoTile&&!tilePrompts.has(key))tilePrompts.set(key,id);
  const tilePrompt=autoTile&&tilePrompts.get(key)===id&&!answers.has(id)?"Выбери ответ на плитке.":"";

  f.textContent=msg?msg[0]:key==='t4'&&!level?"Выбери карточку A, B или C.":box&&q("[data-number-pad]",box)?"Набери число и нажми «Готово».":box?.hasAttribute("data-sort")?"Сначала выбери карточку, потом корзину. Можно перетащить карточку.":box?.hasAttribute("data-find")?(box.dataset.instruction||"Выбери нужные предметы."):box?.dataset.pair?"Соедини батарейки по две: коснись первой и второй или перетащи одну к другой.":box?.dataset.slider?"Передвинь бегунок к краю шкалы или нажми на край.":tilePrompt;
  f.parentElement.hidden=!f.textContent;
  f.parentElement.dataset.state=msg?.[1]||"";
  q("[data-next]",showing).hidden=!nextAllowed(id);
  const last=box&&sub===qa("[data-field]",alt||by(key)).length-1;
  q("[data-next]",showing).textContent="Дальше →";
  q("[data-hint-task]",showing).hidden=!id;
  const earned=stage==="practice"&&right(id)&&prizeMap.has(id);
  const rew=q("[data-reward]",showing);
  rew.hidden=!earned;rew.textContent=earned?"Деталь поезда: "+prizeMap.get(id):"";
  // Reuse the shared sprite; reaction is tied to the active task, not a separate download.
  const avatar=q(".exercise-scene .panda",alt||by(key));
  if(avatar){
   if(!avatar.dataset.own)avatar.dataset.own=avatar.className;
   avatar.className=msg?.[1]==="ok"?"panda pose-6":msg?.[1]==="again"?"panda pose-3":avatar.dataset.own;
  }
 }
 function paintTrain(){
  const target=by("train-parts");if(!target||target.children.length===prizeMap.size)return;
  by("train-count").textContent=prizeMap.size;
  target.replaceChildren(...completed().map(label=>{
   const x=element("span","rail-part");x.role="listitem";x.title=label;x.setAttribute("aria-label",label);
   x.append(element("span","train-piece"));return x;
  }));target.scrollLeft=target.scrollWidth;
 }
 function sticker(label){
  const tag=document.createElement("span");tag.className="sticker";
  const i=document.createElement("span");i.className="train-piece";i.setAttribute("aria-hidden","true");
  tag.append(i,document.createTextNode(label));return tag;
 }
 function buildList(){
  if(!list)return;
  const host=q("#all-tasks ol");host.replaceChildren();
  for(const [i,k] of ord.practice.entries()){
   const li=document.createElement("li"),a=document.createElement("a"),what=q("h3",by(k)).textContent.trim(), subtotal=group(k==="t4"?"t"+level:k);
   a.href="#practice";a.textContent=what+" · "+subtotal+"/2";
   a.addEventListener("click",e=>{e.preventDefault();list=false;task=i;sub=0;render();top();});li.append(a);
   const para=q("p",by(k));if(para){const d=document.createElement("small");d.textContent=para.textContent;li.append(d);}
   host.append(li);
  }
 }
 function enter(name,resume=false){
  window.speechSynthesis?.cancel();
  if(ord[stage])checkpoints.set(stage,[task,sub]);
  stage=name; [task,sub]=resume&&checkpoints.has(name)?checkpoints.get(name):[0,0];list=false;render();top();
 }
 function advance(){
  const key=ord[stage][task],container=key==='t4'&&level?by('t'+level):by(key);
  const f=activeField();if(!nextAllowed(f?.dataset.field))return;
  if(sub<qa("[data-field]",container).length-1){sub++;render();}
  else if(task<ord[stage].length-1){task++;sub=0;render();top();}
  else enter({warm:"practice",practice:"exit",exit:"results"}[stage]);
 }
 qa("#progress a").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();enter(a.hash.slice(1));}));
 q(".skip").addEventListener("click",e=>{e.preventDefault();enter("mini");});
 by("list-toggle").addEventListener("click",()=>{list=!list;render();});
 qa("input[name=level]").forEach(r=>r.addEventListener("change",()=>{level=r.value;sub=0;render();}));
 for(const s of ["warm","practice","exit"]){
  q("[data-next]",by(s)).addEventListener("click",advance);
  q("[data-hint-task]",by(s)).addEventListener("click",()=>{
   const id=activeField()?.dataset.field;if(!id)return;
   const f=D.fields[id],i=Math.min(hint.get(id)||0,f.hints.length-1);
   notes.set(id,[f.hints[i],"again"]);hint.set(id,i+1);render();
  });
 }
 function radioSubmission(control,submit){
  control.addEventListener("change",e=>{e.stopPropagation();if(control.checked)submit();});
 }
 function decide(id,v){
  paint(id,v);
  if(stage==="practice"&&right(id)&&!prizeMap.has(id))prizeMap.set(id,rewards[prizeMap.size%rewards.length]);
  render();
 }
 function textSubmission(control,id){
  let dirty=false;
  control.addEventListener("input",()=>{
   dirty=true;
   if(!control.value.trim()){dirty=false;decide(id,"");}
  });
  control.addEventListener("change",()=>{
   if(!dirty)return;
   dirty=false;decide(id,control.value);
  });
  control.addEventListener("keydown",e=>{
   if(e.key!=="Enter"||e.isComposing||e.repeat)return;
   e.preventDefault();dirty=false;decide(id,control.value);
  });
 }
 for(const box of qa("[data-field]")){
  const id=box.dataset.field;
  for(const radio of qa(".tile-group input[type=radio]",box))radioSubmission(radio,()=>decide(id,radio.value));
  const control=q("input[type=text]",box);
  if(control&&!q("[data-number-pad]",box))textSubmission(control,id);
 }

 for(const box of qa("[data-slider]")){
  const id=box.dataset.field,[lo,hi]=box.dataset.slider.split(",");
  const art=qa("svg[data-start]").find(v=>v.parentElement.dataset.propFor===id);
  const move=art?pinMover(art,40,400):null;
  const origin=art?(Number(art.dataset.start)-Number(lo))/(Number(hi)-Number(lo)):0.5;
  move?.(origin);
  const machine=document.createElement("div");machine.className="slider-machine";
  const slider=document.createElement("input");slider.type="range";slider.min="0";slider.max="2";slider.value="1";slider.step="1";
  slider.setAttribute("aria-label","Двигай к меньшей или большей отметке");
  slider.setAttribute("aria-valuetext","Между отметками");
  const ends=document.createElement("fieldset");ends.className="tile-group endpoints";
  const legend=document.createElement("legend");legend.className="sr";legend.textContent="Или выбери край шкалы";ends.append(legend);
  for(const [i,value] of [lo,hi].entries()){
   const label=document.createElement("label");label.className="tile";
   const r=document.createElement("input");r.type="radio";r.name=id+"-end";r.value=value;
   const t=document.createElement("span");t.textContent=value;
   label.append(r,t);ends.append(label);
   radioSubmission(r,()=>{slider.value=String(i*2);slider.setAttribute("aria-valuetext",value);move?.(i);decide(id,value);});
  }
  slider.addEventListener("change",e=>{e.stopPropagation();let pos=Number(slider.value);if(pos===1){move?.(origin);slider.setAttribute("aria-valuetext","Между отметками");ends.querySelectorAll("input").forEach(r=>r.checked=false);decide(id,"");return;}const v=pos===0?lo:hi;move?.(pos/2);slider.setAttribute("aria-valuetext",v);ends.querySelectorAll("input")[pos/2].checked=true;decide(id,v);});
  const gg=q(".tile-group",box);gg.querySelectorAll("label").forEach(x=>x.classList.add("fallback"));
  machine.append(slider,ends);box.append(machine);
 }
 for(const box of qa("[data-pair]")){
  const id=box.dataset.field,n=Number(box.dataset.pair);
  const spot=qa("[data-prop-for]").find(x=>x.dataset.propFor===id);
  const prompt=document.createElement("p");prompt.className="pair-instruction";prompt.textContent="Собери батарейки по две";
  const grid=document.createElement("div");grid.className="battery-grid";grid.setAttribute("aria-label","Батарейки для соединения");
  const status=document.createElement("span");status.className="pair-status";status.setAttribute("aria-live","polite");
  let start=null, chosen=null, ignore=false, done=new Set();
  const cells=[];
  function sync(){
   cells.forEach((c,i)=>{c.input.checked=chosen===i||done.has(i);c.input.disabled=done.has(i);c.label.dataset.pair=done.has(i)?"done":chosen===i?"selected":"";});
   status.textContent="Собрано пар: "+done.size/2;
  }
  function choose(i){
   if(done.has(i))return;
   if(chosen===i){chosen=null;sync();return;}
   if(chosen===null){chosen=i;sync();return;}
   done.add(chosen);done.add(i);chosen=null;sync();
   if(n-done.size<2){const odd=n-done.size===1;if(odd){const oddCell=cells.find((_,j)=>!done.has(j));if(oddCell)oddCell.label.dataset.pair="left";}
    decide(id,odd?"Нечётное":"Чётное");
    const next=q("[data-next]",by(stage));next?.focus({preventScroll:true});
   }
  }
  for(let i=0;i<n;i++){
   const label=document.createElement("label");label.className="energy";label.dataset.index=i;
   const input=document.createElement("input");input.type="checkbox";input.name=id+"-battery";input.setAttribute("aria-label","Батарейка "+(i+1));
   const mark=document.createElement("span");mark.className="energy-cell";mark.setAttribute("aria-hidden","true");mark.textContent="+";
   label.append(input,mark);grid.append(label);cells.push({label,input});
   label.addEventListener("dragstart",e=>e.preventDefault());
   input.addEventListener("change",e=>{e.stopPropagation();if(ignore){ignore=false;sync();return;}choose(i);});
   label.addEventListener("pointerdown",e=>{if(done.has(i))return;ignore=false;start={i,x:e.clientX,y:e.clientY,id:e.pointerId};});
  }
  grid.addEventListener("pointerup",e=>{
   if(!start||start.id!==e.pointerId)return;const a=start;start=null;
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<16)return;
   const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest(".energy");
   if(!dest||!grid.contains(dest)||Number(dest.dataset.index)===a.i)return;
   if(done.has(Number(dest.dataset.index)))return;
   ignore=true;chosen=a.i;choose(Number(dest.dataset.index));
  });
  grid.addEventListener("pointercancel",()=>start=null);
  grid.addEventListener("click",e=>{if(!ignore)return;ignore=false;if(e.detail===0)return;e.preventDefault();e.stopPropagation();},true);
  const plate=q(".plate",spot);spot.replaceChildren(...(plate?[plate]:[]),prompt,grid,status);sync();
  q(".tile-group",box).querySelectorAll("label").forEach(x=>x.classList.add("fallback"));
 }
 const propFor=id=>qa("[data-prop-for]").find(x=>x.dataset.propFor===id);
 function engineFeedback(id,msg,state="again"){
  notes.set(id,[msg,state]);render();
 }
 function badAction(id, message){
  const n=(attempts.get(id)||0)+1;attempts.set(id,n);
  engineFeedback(id,message+(n>=2?" "+D.fields[id].explain:""));
 }
 function element(tag,cls,text){
  const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;
 }
 function tile(text,cls="station-tile"){
  const b=element("button",cls,text);b.type="button";return b;
 }
 for(const spec of qa("[data-sort]")){
  const id=spec.dataset.field, spot=propFor(id), labels=spec.dataset.labels.split("|"), codes=spec.dataset.key.split(",").map(Number);
  const board=element("div","sort-board"), cardRow=element("div","station-tiles"), baskets=element("div","baskets");
  board.append(element("b","plate",spec.dataset.prompt||"Разложи карточки"),cardRow,baskets);
  const collected=new Map(), numbers=spec.dataset.sort.split(",");
  let selected=null, drag=null, ignore=false;
  const cards=numbers.map((n,i)=>{
   const b=tile(n);b.dataset.item=i;b.setAttribute("aria-pressed","false");cardRow.append(b);
   b.addEventListener("click",()=>{
    if(collected.has(i))return;
    selected=selected===i?null:i;sync();
   });
   b.addEventListener("pointerdown",e=>{ignore=false;drag={i,x:e.clientX,y:e.clientY,id:e.pointerId};});
   return b;
  });
  const bins=labels.map((l,j)=>{
   const b=tile(l,"basket"); b.dataset.basket=j;
   const tray=element("span","basket-items");b.append(tray);baskets.append(b);
   b.addEventListener("click",()=>{if(selected===null){engineFeedback(id,"Выбери карточку, а потом корзину.","");return;}drop(selected,j);});
   return {b,tray};
  });
  function sync(){
   cards.forEach((b,i)=>{b.disabled=collected.has(i);b.setAttribute("aria-pressed",String(selected===i));});
   bins.forEach(({tray},j)=>{tray.textContent=[...collected].filter(([,v])=>v===j).map(([i])=>numbers[i]).join(" · ");});
  }
  function drop(i,j){
   if(collected.has(i))return;
   if(codes[i]!==j){badAction(id,"Попробуй другую корзину. "+(D.fields[id].hints[0]||"Вспомни правило."));return;}
   collected.set(i,j);selected=null;sync();
   if(collected.size===numbers.length){decide(id,spec.dataset.success);return;}
   engineFeedback(id,numbers[i]+" в нужной корзине. Осталось "+(numbers.length-collected.size)+".","ok");
  }
  board.addEventListener("pointerup",e=>{
   const a=drag;drag=null;if(!a||a.id!==e.pointerId||Math.hypot(e.clientX-a.x,e.clientY-a.y)<14)return;
   const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-basket]");
   if(!target||!board.contains(target))return;
   ignore=true;selected=a.i;drop(a.i,Number(target.dataset.basket));
  });
  board.addEventListener("pointercancel",()=>drag=null);
  board.addEventListener("click",e=>{if(!ignore)return;ignore=false;if(e.detail===0)return;e.preventDefault();e.stopPropagation();},true);
  spot.replaceChildren(board);sync();
 }
 for(const spec of qa("[data-find]")){
  const id=spec.dataset.field,spot=propFor(id), items=spec.dataset.find.split(",");
  const board=element("div","find-board"), tiles=element("div","station-tiles");
  const chosen=new Set(),targets=new Set(spec.dataset.targets.split(",").map(Number)),n=targets.size;
  board.append(element("b","plate",spec.dataset.prompt||"Найди все нужные плитки"),tiles);
  items.forEach((sym,i)=>{
   const b=tile(sym);b.setAttribute("aria-label",(spec.dataset.targetLabel||"Плитка")+" "+sym);b.setAttribute("aria-pressed","false");tiles.append(b);
   b.addEventListener("click",()=>{
    if(!targets.has(i)){badAction(id,spec.dataset.decoyText||"Здесь другая плитка. "+D.fields[id].hints[0]);return;}
    chosen.add(i);b.setAttribute("aria-pressed","true");b.disabled=true;
    if(chosen.size===n){decide(id,spec.dataset.success||n);return;}
    engineFeedback(id,"Отмечено: "+chosen.size+". Поищи ещё.","ok");
   });
  });
  spot.append(board);
 }
 for(const box of qa("[data-order]")){
  const id=box.dataset.field, pool=JSON.parse(box.dataset.order), want=JSON.parse(box.dataset.answerPieces);
  const tray=element("div","ordering-tray"), rows=element("div","station-tiles");
  const shown=element("p","assembled","Собрано: …");
  shown.setAttribute("aria-live","polite");
  const reset=tile("Сначала","reset-order");
  let indices=[];
  tray.append(shown,rows,reset);box.append(tray);
  const group=q("fieldset",box);if(group)group.classList.add("fallback-only");
  const buttons=pool.map((piece,i)=>{
   const b=tile(piece);rows.append(b);
   b.addEventListener("click",()=>{
    const expected=want[indices.length];
    if(expected!==piece){badAction(id,"Попробуй другой порядок. "+D.fields[id].hints[0]);return;}
    indices.push(i);b.disabled=true;
    shown.textContent="Собрано: "+indices.map(j=>pool[j]).join(box.dataset.joiner);
    if(indices.length===want.length)decide(id,want.join(box.dataset.joiner));
   });return b;
  });
  reset.addEventListener("click",()=>{
   indices=[];buttons.forEach(b=>b.disabled=false);shown.textContent="Собрано: …";
   paint(id,"");render();buttons[0].focus();
  });
 }
 for(const box of qa("[data-link]")){
  const id=box.dataset.field, prop=propFor(id),group=q("fieldset",box);
  if(!prop||!group)continue;
  const b=tile("Выбрать табличку","link-first");
  b.setAttribute("aria-pressed","false");prop.append(b);
  group.classList.add("link-options");group.disabled=true;
  b.addEventListener("click",()=>{
   const selected=b.getAttribute("aria-pressed")!=="true";
   b.setAttribute("aria-pressed",String(selected));group.disabled=!selected;
   if(selected){b.textContent="Табличка выбрана";engineFeedback(id,"Теперь выбери пару.","");}
   else{b.textContent="Выбрать табличку";engineFeedback(id,"Сначала выбери табличку.","");}
  });
 }
 for(const box of qa("[data-exchange]")){
  const id=box.dataset.field, target=Number(box.dataset.exchange), available=box.dataset.cashPool.split(",").map(Number);
  const tray=element("div","market-tray"), shelf=element("div","market-tokens");
  const total=element("output","market-total","Сумма: 0 тг");
  total.setAttribute("aria-live","polite");
  const reset=tile("Сначала","reset-order");
  const chosen=new Set(), fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g," ");
  const cards=available.map((n,i)=>{
   const btn=tile(fmt(n)+" тг","market-note");
   btn.setAttribute("aria-pressed","false");
   btn.setAttribute("aria-label",fmt(n)+" тг, учебная купюра "+(i+1));
   btn.addEventListener("click",()=>{
    if(chosen.has(i))chosen.delete(i);else chosen.add(i);
    btn.setAttribute("aria-pressed",String(chosen.has(i)));
    const amount=Array.from(chosen,j=>available[j]).reduce((a,b)=>a+b,0);
    total.textContent="Сумма: "+fmt(amount)+" из "+fmt(target)+" тг";
    if(answers.has(id)&&amount!==target){paint(id,"");render();}
    if(amount===target)decide(id,String(target));
    else if(amount>target)badAction(id,"Сумма больше нужной. Сними одну купюру и сосчитай снова.");
   });
   shelf.append(btn);return btn;
  });
  reset.addEventListener("click",()=>{chosen.clear();cards.forEach(b=>b.setAttribute("aria-pressed","false"));total.textContent="Сумма: 0 тг";paint(id,"");render();});
  tray.append(total,shelf,reset);box.append(tray);
 }
 for(const btn of qa("[data-exchange-toggle]")){
  let second=false;
  const slide=btn.closest("article"), host=q(".exchange-after",slide), desk=q(".change-desk",slide), out=q("output",btn.closest(".market-demo"));
  btn.addEventListener("click",()=>{
   second=!second;
   const notes=second?[200,200,200,200,200]:[500,500];
   const frag=element("div","bill-stack");
   for(const n of notes){
    const e=element("span","edu-cash");
    e.dataset.denom=n;e.append(element("small","","УЧЕБНАЯ"),element("b","",n),element("small","","тг"));frag.append(e);
   }
   host.replaceChildren(frag);desk.dataset.cashAfter=notes.join(",");
   btn.textContent=second?"Показать первый размен":"Показать второй размен";
   out.textContent=notes.length+(second?" купюр":" купюры")+" · 1 000 тг";
  });
 }

 function pinMover(svg,left,right){
  const track=q(".motion-trail",svg),pin=q(".motion-pin",svg);
  let frame=0,current=null;
  const draw=(x)=>{
   let l=0,r=track.getTotalLength();
   for(let i=0;i<16;i++){
    const at=(l+r)/2;track.getPointAtLength(at).x<x?l=at:r=at;
   }
   const p=track.getPointAtLength((l+r)/2);
   pin.setAttribute("cx",x);pin.setAttribute("cy",p.y);
  };
  return f=>{
   const dest=left+(right-left)*f;
   cancelAnimationFrame(frame);
   if(current===null||window.matchMedia("(prefers-reduced-motion: reduce)").matches){current=dest;draw(current);return;}
   const startX=current, started=performance.now();
   function tick(now){const p=Math.min(1,(now-started)/220);current=startX+(dest-startX)*p;draw(current);if(p<1)frame=requestAnimationFrame(tick);}
   frame=requestAnimationFrame(tick);
  };
 }
 const passed=new Set();
 const setFeedback=(host,msg,state="")=>{const p=q(".lecture-response",host);p.hidden=false;p.textContent=msg;p.dataset.state=state;};
 for(const host of qa("[data-probe]")){
  q(".clue",host).addEventListener("click",()=>setFeedback(host,host.dataset.clue));
  for(const b of qa("[data-choice]",host))b.addEventListener("click",()=>{
   for(const a of qa("[data-choice]",host))a.setAttribute("aria-pressed",String(a===b));
   const ok=b.dataset.choice===host.dataset.correct;
   if(ok)passed.add(host.dataset.probe);
   setFeedback(host,ok?"✓ "+host.dataset.explanation:"Попробуй ещё. "+host.dataset.clue,ok?"ok":"again");
  });
 }
 const pair=q("[data-parity]");
 for(const b of pair?qa("[data-count]",pair):[])b.addEventListener("click",()=>{
  for(const a of qa("[data-count]",pair))a.setAttribute("aria-pressed",String(a===b));
  const n=Number(b.dataset.count),u=n%10;
  const board=q(".pair-viz");board.replaceChildren();
  const tens=document.createElement("b");tens.textContent=Math.floor(n/10)+" × 10";board.append(tens);
  for(let i=0;i<Math.floor(u/2);i++){const e=document.createElement("i");e.textContent="⚡⚡";board.append(e);}
  if(u%2){const e=document.createElement("i");e.textContent="⚡";e.className="unpaired";board.append(e);}
  setFeedback(pair,n+": "+(u%2?"одна единица осталась без пары.":"все батарейки нашли пару."));
 });
 for(const box of qa("[data-line]")){
  const [a,b]=box.dataset.line.split(",").map(Number),values=box.dataset.values.split(",").map(Number);
  const input=q("input",box), art=q("svg",box.closest("article")),move=pinMover(art,38,472);
  function update(){
   const n=values[Number(input.value)], x=38+434*(n-a)/(b-a), m=(a+b)/2;
   move((n-a)/(b-a));q("text",art).setAttribute("x",Math.max(51,Math.min(459,x)));q("text",art).textContent=n;
   art.setAttribute("aria-label",a+", середина "+m+", "+b+". Отмечено "+n);
   input.setAttribute("aria-valuetext",String(n));
   setFeedback(box,n===m?n+" посередине: берём "+b+".":n+" ближе к "+(n<m?a:b)+".");
  }
  input.addEventListener("input",update);update();
 }
 for(const box of qa(".walkthrough")){
  const items=qa("li",box),button=q("button",box);let i=0;
  items.forEach(li=>li.hidden=true);
  button.addEventListener("click",()=>{items[i++].hidden=false;
   if(i===items.length){button.textContent="Шаги показаны";button.disabled=true;}
  });
 }
 const speech=window.speechSynthesis;
 for(const b of qa(".listen"))b.addEventListener("click",()=>{
  const host=b.closest("article"),voice=speech?.getVoices().find(v=>/^ru(?:-|$)/i.test(v.lang)&&v.localService);
  if(!voice){b.textContent="Нет русского голоса";b.setAttribute("aria-label","Русский голос устройства недоступен");return;}
  speech.cancel();
  const u=new SpeechSynthesisUtterance(qa(".slide-copy h3,.slide-copy p,.rule-corner,.walkthrough li:not([hidden]),.can-list li",host).map(x=>x.textContent).join(". "));
  u.voice=voice;u.lang="ru-RU";u.rate=.86;speech.speak(u);
 });
 function drawSlide(){
  document.documentElement.classList.toggle("compact-head",slide>0);
  slides.forEach((s,i)=>s.hidden=i!==slide);
  by("prev").disabled=slide===0;by("next").textContent="Дальше →";
  const p=by("lecture-range");p.value=slide+1;p.style.setProperty("--done",((slide+1)/slides.length*100)+"%");p.setAttribute("aria-valuetext",(slide+1)+" из "+slides.length);by("lecture-value").textContent=(slide+1)+" / "+slides.length;
  by("slide-status").textContent="Экран "+(slide+1)+" из "+slides.length+". "+q("h3",slides[slide]).textContent;
  by("lecture-progress").textContent="Мини-проверки: "+passed.size+" из "+qa("[data-probe]").length+". Без баллов.";
 }
 function setSlide(s){speech?.cancel();slide=Math.max(0,Math.min(s,slides.length-1));drawSlide();window.scrollTo(0,0);}
 by("lecture-range").max=slides.length;
 by("lecture-range").addEventListener("input",e=>setSlide(Number(e.target.value)-1));
 by("result-back").addEventListener("click",()=>enter("exit",true));
 for(const a of qa("[data-review]"))a.addEventListener("click",e=>{
  e.preventDefault();enter("mini");setSlide(Number(a.dataset.review)-1);
  const heading=q("h3",slides[slide]);heading.tabIndex=-1;heading.focus({preventScroll:true});
 });
 by("prev").addEventListener("click",()=>setSlide(slide-1));
 by("next").addEventListener("click",()=>slide===slides.length-1?enter("warm"):setSlide(slide+1));
 let touch=null;
 by("slides").addEventListener("touchstart",e=>{touch=e.target.closest("input,button,label,a")?null:[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});
 by("slides").addEventListener("touchend",e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)setSlide(slide+(dx<0?1:-1));},{passive:true});
 by("slides").addEventListener("touchcancel",()=>touch=null,{passive:true});
 const mobile=window.matchMedia("(max-width:600px)");
 for(const pad of qa("[data-number-pad]")){
  const numBox=pad.closest("[data-field]"),id=numBox.dataset.field,t=q("input",numBox);
  const taskBox=pad.closest(".task"),fields=q(".fields",taskBox),host=q(".props",taskBox);
  // Keep two independent panels in their original document order.
  t.inputMode="none";
  const finish=()=>{if(t.value.trim())decide(id,t.value);};
  const invalidate=()=>{if(answers.has(id)||!t.value)decide(id,"");};
  t.addEventListener("input",invalidate);
  t.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();finish();}});
  for(const b of qa("button",pad))b.addEventListener("click",()=>{
   const k=b.dataset.key;if(k==="done"){finish();return;}
   if(k==="+"||k==="−"){t.value=Math.max(0,Math.min(20,(Number(t.value)||0)+(k==="+"?1:-1)));invalidate();return;}
   t.value=k==="⌫"?t.value.slice(0,-1):(t.value+k).slice(0,6);invalidate();
  });
 }
 for(const b of qa("[data-rearrange]")){
  b.addEventListener("click",()=>{
   const slide=b.closest("article"),model=q(".invariant",slide),spread=model.classList.toggle("spread");
   b.textContent=spread?"Сдвинуть крышки":"Раздвинуть крышки";
   q(".invariant-note",slide).textContent="Крышек всё равно 5. Ни одну не добавили и не убрали.";
  });
 }
 function back(){
  if(sub>0)sub--;
  else if(stage==="practice"&&ord.practice[task]==="t4"&&level){
   by("t4").querySelector("fieldset input:checked").checked=false;level="";
  }else if(task>0){
   task--;
   const id=ord[stage][task], node=id==="t4"&&level?by("t"+level):by(id);
   sub=Math.max(0,qa("[data-field]",node).length-1);
  }else{enter({warm:"mini",practice:"warm",exit:"practice"}[stage],true);return;}
  render();top();
 }
 for(const b of qa("[data-back]"))b.addEventListener("click",back);
 const print=by("printroot"), modes={worksheet:"work",cards:"cards",self:"self",all:"all",memo:"memo"};
 function selectPrint(mode){print.dataset.printMode=mode;try{window.history.replaceState(null,"","#print-"+mode);}catch(_){}}
 qa("[data-print]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();selectPrint(a.hash.replace("#print-",""));window.print();}));
 const mode=new URLSearchParams(location.search).get("print");
 if(Object.hasOwn(modes,mode)){selectPrint(modes[mode]);window.addEventListener("load",()=>window.print(),{once:true});}
 render();
})();
