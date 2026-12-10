(() => {
  'use strict';
  const KEY='school-portal:ml-review:v1', DAY=86400000, gaps=[1,2,4];
  const base=new URL(/\/ml-lessons\/[^/]*$/.test(location.pathname)?'../':'./',location.href);
  const topics=['Числа и числовая логика','Текстовые задачи и уравнения','Проценты и диаграммы','Среднее, медиана, мода, размах','Статистика, множества, комбинаторика и вероятность','Зависимости и моделирование','Последовательности и выбор по таблице','Пространственная и геометрическая логика','Периметр и площадь фигур','Площадь поверхности тел'];
  const isTopic=t=>Number.isInteger(t)&&t>=1&&t<=10;
  let state={};
  try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'&&!Array.isArray(x))state=x}catch{}
  function valid(r){return r&&Number.isInteger(r.stage)&&r.stage>=0&&r.stage<=3&&Number.isFinite(r.due)&&Number.isInteger(r.errors)&&r.errors>0}
  function safe(ref,topic){
    if(typeof ref==='string')try{
      // Callers use paths relative to the portal root.
      const u=new URL(ref,base);
      if(u.origin===location.origin&&u.pathname.startsWith(base.pathname)&&/^(?:ml-format\.html|ml-practice\.html|ml-lessons\/\d{1,2}-\d\.html)$/.test(u.pathname.slice(base.pathname.length)))return u.pathname+u.hash;
    }catch{}
    return new URL('ml-format.html#tema-'+topic,base).pathname+'#tema-'+topic;
  }
  function persist(){
    try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}
    window.dispatchEvent(new Event('ml-review-change'));
  }
  function note(topic,ref){
    if(!isTopic(topic))return;
    const old=valid(state[topic])?state[topic]:null;
    const item=old&&old.stage<3?old:{stage:0,due:Date.now()+DAY,errors:old?.errors||0};
    item.errors=Math.min(99999,item.errors+1);
    item.ref=safe(ref,topic);
    state[topic]=item;persist();
  }
  function credit(topic){
    if(!isTopic(topic))return false;
    const item=state[topic],now=Date.now();
    if(!valid(item)||item.stage>=3||now<item.due)return false;
    item.stage++;
    item.due=item.stage<3?now+gaps[item.stage]*DAY:0;
    persist();return true;
  }
  function entries(){
    return Object.entries(state).filter(([k,v])=>isTopic(Number(k))&&valid(v)).map(([k,v])=>{
      const topic=Number(k);return {topic,title:topics[topic-1],stage:v.stage,errors:v.errors,due:v.due,ref:safe(v.ref,topic),ready:v.stage<3&&v.due<=Date.now()};
    }).sort((a,b)=>(a.stage===3)-(b.stage===3)||a.due-b.due);
  }
  window.MLReview=Object.freeze({note,credit,entries});
  const host=document.getElementById('review-list');
  if(!host)return;
  const m=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e};
  const a=(txt,url)=>{const link=m('a',txt);link.href=url;link.className='ent-btn';return link};
  function render(){
    host.replaceChildren();
    const items=entries();
    if(!items.length){host.append(m('p','Здесь пока нет тем для повторения. Начни с практики, диагностики или пробника.'));return}
    const fmt=new Intl.DateTimeFormat('ru-KZ',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
    for(const item of items){
      const card=m('section'), nav=m('div');card.className='pr-summary review-card';nav.className='ent-actions';
      const status=item.stage===3?'Все три повторения завершены':item.ready?'Пора повторить':'Следующее повторение: '+fmt.format(item.due);
      nav.append(a('К месту ошибки',item.ref));
      if(item.stage<3)nav.append(a('Потренироваться','ml-practice.html#zadacha-'+item.topic+'-'+['A','B','C'][item.stage]));
      card.append(m('p',status),m('h2',item.topic+'. '+item.title),m('p','Попыток с ошибкой: '+item.errors+' · повторено '+item.stage+'/3'),nav);host.append(card);
    }
  }
  window.addEventListener('ml-review-change',render);render();
})();
