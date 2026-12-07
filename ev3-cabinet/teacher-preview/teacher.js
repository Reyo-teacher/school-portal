'use strict';
const groupNames=['1-й год · База','2-й год · Механика','3-й год · Проекты'];
const sections={lecture:'Лекции',practice:'Практики',robot:'Сборки'};
const students=[
 {group:0,name:'Ученик А · пример',login:'ev3-demo-a',stats:{lecture:4,practice:3,robot:1}},
 {group:0,name:'Ученик Б · пример',login:'ev3-demo-b',stats:{lecture:2,practice:1,robot:0}},
 {group:1,name:'Ученик В · пример',login:'ev3-demo-c',stats:{lecture:7,practice:6,robot:2}},
 {group:2,name:'Ученик Г · пример',login:'ev3-demo-d',stats:{lecture:12,practice:10,robot:4}}
];
const by=id=>document.getElementById(id);
const el=(tag,t)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;return e};
let group=0;
function message(s){by('notice').textContent=s;by('notice').hidden=!s}
function tiles(entries){
 return entries.map(([name,count])=>{const d=el('div');d.append(el('dt',name),el('dd',count));return d});
}
function render(){
 const visible=students.filter(s=>s.group===group);
 by('groups').replaceChildren(...groupNames.map((name,i)=>{
  const b=el('button',name);b.type='button';b.setAttribute('aria-pressed',String(i===group));
  b.onclick=()=>{group=i;message('');render();by('groups').children[i].focus()};return b;
 }));
 by('group-title').textContent=groupNames[group];
 by('totals').replaceChildren(...tiles([['Учеников',visible.length],...Object.entries(sections).map(([k,s])=>[s,visible.reduce((n,p)=>n+p.stats[k],0)])]));
 by('students').replaceChildren(...visible.map(s=>{
  const a=el('article'),left=el('div'),stats=el('dl'),more=el('details');
  left.append(el('h3',s.name),el('p','Логин: '+s.login));
  stats.append(...tiles(Object.entries(sections).map(([k,name])=>[name,s.stats[k]])));
  more.append(el('summary','Проверить отметку задания'));
  const f=el('form'),lab=el('label','Что отметить в демо'),select=el('select'),submit=el('button','＋ Отметить');
  for(const [k,v] of Object.entries(sections)){const o=el('option',v);o.value=k;select.append(o)}
  lab.append(select);submit.type='submit';f.append(lab,submit);
  f.onsubmit=e=>{e.preventDefault();s.stats[select.value]++;message('Добавлена демонстрационная отметка. Реальный прогресс не изменён.');render();by('notice').scrollIntoView({block:'nearest'})};
  more.append(f);a.append(left,stats,more);return a;
 }));
}
by('new').onclick=()=>{
 const form=by('add-form');form.hidden=!form.hidden;
 by('new').setAttribute('aria-expanded',String(!form.hidden));
 if(!form.hidden)by('name').focus();
};
by('add-form').onsubmit=e=>{
 e.preventDefault();
 const name=by('name').value.trim(),login=by('login').value.trim().toLowerCase();
 if(!name){message('Введите вымышленное имя.');return}
 if(students.some(s=>s.login===login)){message('Такой учебный логин уже есть.');return}
 students.push({group,name,login,stats:{lecture:0,practice:0,robot:0}});
 e.target.reset();e.target.hidden=true;by('new').setAttribute('aria-expanded','false');
 render();message('Пример учётной записи создан. В демо действующий пароль не выдаётся.');by('new').focus();
};
by('group-form').onsubmit=e=>{
 e.preventDefault();
 const name=by('group-name').value.trim();
 if(!name||groupNames.some(g=>g.toLowerCase()===name.toLowerCase())){message('Введите новое название группы.');return;}
 groupNames.push(name);group=groupNames.length-1;e.target.reset();by('new-group').open=false;
 render();message('Демонстрационная группа добавлена.');by('groups').children[group].focus();
};
render();
