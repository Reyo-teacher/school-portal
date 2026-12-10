(() => {
  const $ = id => document.getElementById(id);
  const el=(tag,text)=>Object.assign(document.createElement(tag),text==null?{}:{textContent:text});
  const tasks=[
    ['Скидка и наценка','Рюкзак стоил 10 000 ₸. Сначала цену снизили на 20%, затем новую цену подняли на 20%. Сколько он стоит теперь?',['9 600 ₸','10 000 ₸','10 400 ₸'],0,'После скидки: 10 000 × 0,8 = 8 000 ₸. После повышения: 8 000 × 1,2 = 9 600 ₸. Вторые 20% считаются уже от 8 000 ₸.'],
    ['Вместимость','На экскурсию едут 74 ученика. В автобусе 24 места для учеников. Сколько автобусов нужно?',['3','4','5'],1,'Три автобуса дают 72 места. Для оставшихся двух учеников нужен четвёртый автобус.'],
    ['Скорость','Велосипедист проехал 15 км за 45 минут. Какова его средняя скорость?',['15 км/ч','18 км/ч','20 км/ч'],2,'45 минут = 0,75 часа. Делим путь на время: 15 ÷ 0,75 = 20 км/ч.'],
    ['Медиана','Время пяти поездок: 18, 25, 16, 22 и 39 минут. Чему равна медиана?',['22 мин','24 мин','25 мин'],0,'Записываем по порядку: 16, 18, 22, 25, 39. Медиана — третье число, 22.'],
    ['Площадь','Прямоугольная площадка 12 × 8 м. Из неё исключили участок 3 × 4 м. Какова оставшаяся площадь?',['80 м²','84 м²','96 м²'],1,'Площадь площадки 12 × 8 = 96 м². Вычитаем 3 × 4 = 12 м². Остаётся 84 м².'],
    ['Степени','Какое число x удовлетворяет 4ˣ = 8?',['1','2','1,5'],2,'Записываем обе части как степени двойки: 2²ˣ = 2³. Значит, 2x = 3 и x = 1,5.'],
    ['Вероятность','В коробке 3 белых, 2 синих и 5 красных шаров. Какова вероятность вытащить не красный шар?',['1/2','1/3','3/10'],0,'Не красных шаров 3 + 2 = 5 из 10. Вероятность 5/10 = 1/2.']
  ];
  const d=new Date(), i=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%tasks.length;
  const [title,q,options,right,why]=tasks[i], host=$('ent-daily');
  $('ent-daily-title').textContent=title;
  const group=el('div'),feedback=el('p');
  group.className='desk-options';feedback.id='ent-daily-feedback';feedback.setAttribute('aria-live','polite');
  options.forEach((name,k)=>{
    const b=el('button',name);b.type='button';b.className='ent-btn';b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{
      for(const other of group.children){other.classList.remove('is-correct','is-wrong');other.setAttribute('aria-pressed','false')}
      b.classList.add(k===right?'is-correct':'is-wrong');b.setAttribute('aria-pressed','true');
      feedback.textContent=(k===right?'Верно. ':'Не совсем. ')+why;
    });
    group.append(b);
  });
  host.append(el('p',q),group,feedback);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key) || localStorage.getItem(fallback) || 'null')}catch{return null}};
  const raw=read('school-portal:ml-guided-progress:v1','');
  const ml=[...new Set((Array.isArray(raw)?raw:[]).filter(i=>typeof i==='string'&&/^(?:10|[1-9])-[ABC]$/.test(i)))];
  const savedProfile=read('ent-math-done-v2','');
  const oldProfile=read('ent-math-done','');
  const profile=savedProfile ?? (Array.isArray(oldProfile)?oldProfile.filter(i=>i===4):[]);
  const mp=[...new Set((Array.isArray(profile)?profile:[]).filter(i=>Number.isInteger(i)&&i>=1&&i<=34))];
  const route=read('school-portal:mp-route:v1','');
  const mpPractice=Object.keys(route?.progress||{}).filter(k=>/^(?:[1-9]|1[0-8])$/.test(k)&&route.progress[k]?.practice);
  for(const [name,done,max,url] of [['Уровни по матграмотности',ml,30,'ml-practice.html'],['Темы профильной математики: практика',mpPractice,18,'mp-route.html'],...(!mp.length?[]:[['Предыдущий маршрут профиля',mp,34,'mp-format.html']])]){
    const row=el('div'),a=el('a',name),p=el('progress'); row.className='desk-course';a.href=url;p.max=max;p.value=done.length;p.setAttribute('aria-label','Прогресс: '+name);row.append(a,el('span',done.length+'/'+max),p);$('ent-my-progress').append(row)
  }
})();
