"use strict";
window.mountPractice = function mountPractice(lesson) {
  const form = document.querySelector("#practice");
  const wrapper = document.querySelector("#cards");
  const result = document.querySelector("#result");
  const fields = new Map();
  const groups = new Map();
  const node = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  function tokenRow(shape, n) {
    const row = node("div", "", "tokens " + shape);
    row.setAttribute("aria-hidden", "true");
    for(let i=0;i<n;i++) row.append(node("i", "", "token"));
    return row;
  }
  function renderTask(t, parent, choice) {
    const card = node("article", "", "task");
    card.append(node("h3", t.title));
    if(t.body) card.append(node("p", t.body, t.hint ? "hint" : ""));
    if(t.visual) card.append(tokenRow(...t.visual));
    if(t.model) {
      const model=node("ul","","visual-model");
      t.model.forEach(item=>model.append(node("li",item)));
      card.append(model);
    }
    for(const f of t.fields || []) {
      const box = node("div", "", "field");
      if(f.visual) box.append(tokenRow(...f.visual));
      const lbl=node("label", f.label); lbl.htmlFor=f.id;
      const input=node(f.options ? "select" : "input");input.id=f.id;
      if(f.options) {
        input.append(new Option("Выбери ответ", ""));
        f.options.forEach((label,i)=>input.append(new Option(label, String(i+1))));
      } else {
        input.type="text"; input.maxLength=f.mode==="number" ? 8 : 100;
        input.inputMode=f.mode==="number" ? "numeric" : "text";
        input.autocomplete="off"; input.spellcheck=false;
        if(f.placeholder) input.placeholder=f.placeholder;
      }
      const feedback=node("span","","feedback"); feedback.id=f.id+"-feedback";
      input.setAttribute("aria-describedby", feedback.id);
      box.append(lbl,input);
      if(f.mode==="roman") {
        const pad=node("div","","roman-pad");
        pad.setAttribute("role","group");pad.setAttribute("aria-label","Римские цифры");
        for(const icon of ["I","V","X","⌫"]) {
          const key=node("button",icon);key.type="button";
          key.setAttribute("aria-label", icon==="⌫" ? "Стереть последний знак" : "Добавить "+icon);
          key.addEventListener("click",()=>{
            if(input.disabled)return;
            input.value=icon==="⌫" ? input.value.slice(0,-1) : (input.value+icon).slice(0,12);
            input.focus({preventScroll:true});
            input.dispatchEvent(new Event("input",{bubbles:true}));
          });
          pad.append(key);
        }
        box.append(pad);
      }
      box.append(feedback);card.append(box);
      fields.set(f.id,{...f,input,feedback,choice});
    }
    parent.append(card);
  }
  let choiceName="";
  function clear(f) {
    f.feedback.textContent="";delete f.feedback.dataset.state;f.input.removeAttribute("aria-invalid");
  }
  function markStale() {
    if (result.dataset.checked === "yes") {
      result.textContent="Ответы изменились. Нажми «Проверить ответы» ещё раз.";
      result.dataset.checked="no";
    }
  }
  for(const section of lesson.sections) {
    const panel=node("section","", "panel"+(section.scored?" graded":""));
    const heading=node("div","","heading");
    heading.append(node("h2",section.title),node("span",section.badge,"chip"));panel.append(heading);
    if(section.body) panel.append(node("p",section.body));
    if(section.tasks) section.tasks.forEach(t=>renderTask(t,panel));
    if(section.variants) {
      const set=node("fieldset","","choices");set.append(node("legend","Выбери одну карточку"));
      for(const v of section.variants) {
        const label=node("label","","choice"), radio=node("input");
        radio.type="radio"; radio.name="variant";radio.value=v.id;radio.setAttribute("aria-controls","variant-"+v.id);
        label.append(radio,document.createTextNode(v.name));set.append(label);
        const group=node("div");group.hidden=true;group.id="variant-"+v.id;
        renderTask(v.task,group,v.id);groups.set(v.id,group);
      }
      panel.append(set,...groups.values());
      set.addEventListener("change", e=>{
        choiceName=e.target.value;
        for(const [id,group] of groups) {
          group.hidden=id!==choiceName;
          for(const ctl of group.querySelectorAll("input,select")) {
            ctl.disabled=group.hidden;clear(fields.get(ctl.id));
          }
        }
        markStale();
      });
      for(const group of groups.values()) for(const ctl of group.querySelectorAll("input,select")) ctl.disabled=true;
    }
    wrapper.append(panel);
  }
  function normalize(value) {
    return value.toLowerCase().replace(/ё/g,"е").replace(/[.,;!?]+$/u,"").trim().replace(/\s+/g," ");
  }
  function matches(f) {
    const v=normalize(f.input.value.trim());
    if(f.mode==="roman") return v.replace(/х/g,"x")===normalize(f.answer);
    return f.mode==="number" ? /^\d+$/.test(v) && Number(v)===Number(f.answer) :
      [].concat(f.answer).some(a=>normalize(a)===v);
  }
  form.addEventListener("input",e=>{if(fields.has(e.target.id)) clear(fields.get(e.target.id));markStale();});
  form.addEventListener("submit",e=>{
    e.preventDefault();
    let count=0, skipped=0;
    for(const f of fields.values()) {
      if(f.choice && f.choice!==choiceName) continue;
      if(f.answer===undefined) continue;
      const blank=!f.input.value.trim(), ok=!blank&&matches(f);
      if(!blank) count++;
      if(blank&&f.points) skipped++;
      f.feedback.dataset.state=blank?"blank":ok?"correct":"wrong";
      f.feedback.textContent=blank?"Ответ не заполнен.":ok?"Верно.":f.hint||"Пока не совпало. Попробуй ещё раз.";
      f.input.setAttribute("aria-invalid", String(!ok&&!blank));
    }
    const criteria=lesson.points.concat(choiceName ? lesson.variants[choiceName] : []);
    const score=criteria.filter(ids=>ids.every(id=>matches(fields.get(id)))).length;
    result.textContent=count ? `Результат тренировки: ${score} из ${lesson.max} баллов.` : "Пока нет ответов для проверки.";
    if (count && !choiceName) result.textContent+=" Выбери одну карточку A, B или C, чтобы выполнить эту часть.";
    if (count && skipped) result.textContent+=" Можно заполнить пропуски и проверить ещё раз.";
    result.dataset.checked="yes";
  });
};
