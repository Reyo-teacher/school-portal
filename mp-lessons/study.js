(function(){
"use strict";
const body=document.body;
const id=body.dataset.lesson;
const topic=body.dataset.topic;
const saved="school-portal:mp-study:v1";
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function set(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
function states(){const value=read(saved,{});return value&&typeof value==="object"&&!Array.isArray(value)?value:{};}
function status(x){return x?.practice?"Закреплено":x?.lecture?"Изучено":"Не начато";}
function refresh(){
 const all=states();
 for(const el of document.querySelectorAll("[data-status]")){
   const row=all[el.dataset.status];
   el.textContent=status(row);
   el.hidden=false;
   el.classList.toggle("is-done",!!row?.practice);
 }
 return all;
}
function mark(type){
 const current=states();
 const ok=set(saved,{...current,[id]:{...current[id],[type]:true}});
 const all=refresh();
 if(ok&&body.dataset.peer.split(",").every(n=>all[n]?.[type]))window.MPRoute?.record(topic,type);
 return ok;
}
if(body.dataset.catalog){
 const catalogIds=body.dataset.catalog.split(",");
 const go=()=>{
   const m=location.hash.match(/^#\/t\/(\d+)(?:\/(lecture|practice))?$/);
   if(!m)return;
   const n=String(Number(m[1]));
   if(catalogIds.includes(n))location.replace("mp-lessons/"+n.padStart(2,"0")+".html"+(m[2]==="practice"?"#practice":""));
   else if(n==="1")location.replace("mp-route.html");
   else if(n==="33")location.replace("mp-route.html#journal");
   else if(n==="32"||n==="34")location.replace("mp-mock.html#variant-"+(n==="32"?"1":"2"));
 };
 go();window.addEventListener("hashchange",go);
 const all=refresh(), list=catalogIds.map(x=>all[x]);
 const report=document.querySelector("[data-course-report]");
 report.textContent=`Лекций изучено: ${list.filter(s=>s?.lecture).length} из ${list.length} · практик закреплено: ${list.filter(s=>s?.practice).length} из ${list.length}.`;
 report.hidden=false;
 const old=read("ent-math-done-v2",null)??read("ent-math-done",[]);
 if(Array.isArray(old)&&old.length){
   const legacy=document.querySelector("[data-legacy-report]");
   legacy.textContent="Отметки в прежней версии курса: "+new Set(old.filter(n=>Number.isInteger(n)&&n>=1&&n<=34)).size+". Они сохранены отдельно: не переносим их как проверенные задания.";
   legacy.hidden=false;
 }
 return;
}
if(!id)return;
function norm(v){
 const s=String(v).trim().replace(/[−–—]/g,"-").replaceAll(",",".").replace(/\s/g,"").replace(/\u2044/g,"/").toLowerCase();
 return ({"<=":"≤",">=":"≥","=>":"≥","=<":"≤","!=":"≠","＋":"+","＜":"<","＞":">"})[s]??s;
}
function ratio(s){
 const p=s.match(/^([+-]?\d+(?:\.\d+)?)(?:\/([+-]?\d+(?:\.\d+)?))?$/);
 const number=x=>{
  const decimals=(x.split(".")[1]||"").length;
  return [BigInt(x.replace(".","")),10n**BigInt(decimals)];
 };
 if(!p)return null;
 try{
  const [a,b]=number(p[1]);
  if(!p[2])return [a,b];
  const [c,d]=number(p[2]);return c===0n?null:[a*d,b*c];
 }catch{return null;}
}
function equal(a,b){
 const A=norm(a), B=norm(b);if(A===B)return A!=="";
 const x=ratio(A),y=ratio(B);
 return !!x&&!!y&&x[0]*y[1]===y[0]*x[1];
}
const root=document.querySelector("[data-practice]"), report=document.querySelector("[data-result]"),
 lecture=document.querySelector("[data-lecture-mark]"), fresh=document.querySelector("[data-fresh]"), print=document.querySelector("[data-print]");
const KEYP="school-portal:mp-practice-variant:v1:";
const cap=window.MPSteps?.count||1;
let variant=read(KEYP+id,0);if(!Number.isInteger(variant)||variant<0||variant>=cap)variant=0;
let granted=false,sentError=false;
const share=document.querySelector("[data-share]"), shareBox=document.querySelector("[data-share-box]");
if(window.PortalResultShare)share.addEventListener("click",()=>{
 const tasks=[...root.querySelectorAll(".profile-task")];
 const good=tasks.filter(t=>[...t.querySelectorAll("input")].every(f=>f.dataset.right==="1")).length;
 const blank=tasks.filter(t=>![...t.querySelectorAll("input")].some(f=>norm(f.value))).length;
 const title=document.querySelector("main h1").textContent;
 shareBox.replaceChildren();
 window.PortalResultShare.mount(shareBox,{subject:"Профильная математика",title:title+" · набор "+(variant+1),score:good,max:5,topics:good<5?[title]:[],blank});
 const details=shareBox.querySelector("details");details.open=true;details.querySelector("summary").focus();
});
const levels=["A · База","A · База","B · Применение","B · Применение","C · Несколько шагов"];
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function render(items){
 root.innerHTML=items.map((t,index)=>{
  const i=index+1;
  const fields=t.rows.map((r,j)=>{
   const key=`p-${i}-${j+1}`, mode=/^\d+(\.\d+)?$/.test(r.answer)?"decimal":"text";
   return `<li><label for="${key}"><span>${esc(r.label)}</span><input id="${key}" type="text" data-key="${esc(r.answer)}" data-tip="${esc(r.hint)}" inputmode="${mode}" maxlength="25" autocomplete="off" spellcheck="false" aria-describedby="${key}-msg"></label><span id="${key}-msg" class="profile-response" aria-live="polite"></span></li>`;
  }).join("");
  const key=t.rows.map(r=>`<li><b>${esc(r.label)}: ${esc(r.answer)}.</b> ${esc(r.why)}</li>`).join("");
  return `<article class="profile-task" id="task-${i}"><p class="profile-kicker">${levels[index]}</p><h3>Задача ${i}</h3><p class="profile-question">${esc(t.title)}</p><ol class="profile-fields">${fields}</ol><details class="profile-hints"><summary>Подсказка</summary><p>${esc(t.rows[0].hint)}</p></details><details class="profile-key"><summary>Решение и ответы</summary><ol>${key}</ol></details></article>`;
 }).join("");
}
function showMark(){
 const on=!!states()[id]?.lecture;
 lecture.textContent=on?"✓ Лекция изучена":"Отметить изученной";
 lecture.disabled=on;
}
function update(){
 const solved=[...root.querySelectorAll(".profile-task")].filter(t=>[...t.querySelectorAll("input")].every(f=>f.dataset.right==="1")).length;
 share.hidden=!window.PortalResultShare||![...root.querySelectorAll("input")].some(x=>norm(x.value));
 report.textContent=`Набор ${variant+1} из ${cap} · верно решено: ${solved} из 5.`;
 if(solved===5&&!granted){
   granted=true;
   const ok=mark("practice");
   if(ok){window.MPRoute?.review(topic);report.textContent+=" Практика закреплена.";}
   else report.textContent+=" В этом браузере не удалось сохранить отметку.";
 }
}
function check(input){
 const isEmpty=norm(input.value)==="";
 const right=!isEmpty&&equal(input.value,input.dataset.key);
 input.dataset.right=right?"1":"0";
 input.classList.toggle("good",right);
 input.classList.toggle("bad",!isEmpty&&!right);
 if(!isEmpty&&!right)input.setAttribute("aria-invalid","true");else input.removeAttribute("aria-invalid");
 const reply=document.getElementById(input.id+"-msg");
 reply.textContent=isEmpty?"":right?"✓ Верно":"Попробуй ещё. "+input.dataset.tip;
 if(!isEmpty&&!right&&!sentError){
   const num=input.closest(".profile-task").id;
   window.MPRoute?.error(topic,`mp-lessons/${id.padStart(2,"0")}.html#${num}`);
   sentError=true;
 }
 update();
}
const timers=new WeakMap();
root.addEventListener("input",({target})=>{
 if(!target.matches("input[data-key]"))return;
 clearTimeout(timers.get(target));
 if(equal(target.value,target.dataset.key)||!norm(target.value))check(target);
 else {
   target.dataset.right="0";target.classList.remove("good","bad");target.removeAttribute("aria-invalid");
   document.getElementById(target.id+"-msg").textContent="";update();
   timers.set(target,setTimeout(()=>{if(target.isConnected)check(target);},500));
 }
});
root.addEventListener("change",({target})=>{if(target.matches("input[data-key]")){clearTimeout(timers.get(target));check(target);}});
fresh?.addEventListener("click",()=>{
 if(!granted&&[...root.querySelectorAll("input")].some(x=>norm(x.value))&&!window.confirm("Начать новый набор? Введённые ответы будут очищены."))return;
 variant=(variant+1)%cap;set(KEYP+id,variant);
 render(window.MPSteps.make(Number(id),variant));shareBox.replaceChildren();granted=false;sentError=false;update();
 report.setAttribute("tabindex","-1");report.focus();
});
if(variant&&window.MPSteps)render(window.MPSteps.make(Number(id),variant));
if(window.MPSteps)fresh.hidden=false;
lecture.addEventListener("click",()=>{if(mark("lecture"))showMark();else lecture.textContent="Не удалось сохранить отметку";});
print.addEventListener("click",()=>{document.body.classList.add("profile-print-tasks");window.print();});
window.addEventListener("afterprint",()=>document.body.classList.remove("profile-print-tasks"));
print.hidden=false;report.hidden=false;lecture.hidden=false;refresh();showMark();update();
})();
