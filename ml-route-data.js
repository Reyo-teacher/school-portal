/* Author-written parallel diagnostics; core is comparable, targeted questions are supplemental. */
(() => {
  'use strict';
  const topic = [
    'Числа и числовая логика','Текстовые задачи и уравнения','Проценты и диаграммы',
    'Среднее, медиана, мода, размах','Статистика, множества, комбинаторика и вероятность',
    'Зависимости и моделирование','Последовательности и выбор по таблице',
    'Пространственная и геометрическая логика','Периметр и площадь фигур','Площадь поверхности тел'
  ];
  const title = [
    'Делимость, остаток и округление','Два условия: количество и сумма','Столбчатые и круговые диаграммы',
    'Медиана, мода и размах','Множества и диаграмма Венна','Тарифы и точка равенства',
    'Последовательности: постоянный шаг и множитель','Виды объёмной фигуры и скрытые кубики',
    'Периметр, ограда и незакрытый проём','Развёртки, открытые коробки и призмы',
    'Степени и числовые ограничения','Порядок, перестановки и сочетания'
  ];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=s=>String(s).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
  const sub=(s,x)=>s.replaceAll('{}',x);
  const sup=x=>String(x).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  const svg=(label,desc,w,h,content)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}. ${esc(desc)}" xmlns="http://www.w3.org/2000/svg"><title>${esc(label)}</title><desc>${esc(desc)}</desc>${content}</svg>`;
  const table=(caption,cols,rows)=>`<table><caption>${esc(caption)}</caption><thead><tr>${cols.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${esc(row[0])}</th>${row.slice(1).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const plus=(a,b)=>a+b;
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const fraction=(a,b)=>{const d=gcd(a,b);return a/d+'/'+b/d;};
  const rect=(x,y,w,h,fill='#e1d7f4')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#523775" stroke-width="2"/>`;
  const label=(x,y,str,size=15,anchor='middle')=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" text-anchor="${anchor}" fill="#30243e">${esc(str)}</text>`;
  function bars(series,scale) {
    const plot=series.map(([n,v],i)=>rect(72+69*i,121-80*v/scale,37,80*v/scale,['#e1d7f4','#d5c2ef','#ffd88b'][i])+label(90+69*i,142,n,13)).join('');
    const grid=Array.from({length:5},(_,i)=>i).map(i=>`<path d="M48 ${121-20*i}h227" stroke="#c7b7d9"/>`+label(43,126-20*i,i*scale/4,13,'end')).join('');
    return svg('Сбор сырья по дням','Вертикальная шкала в кг. '+series.map(([s,n])=>s+': '+n+' кг').join('; '),300,151,label(53,30,'кг',13)+grid+plot+`<path d="M48 41v80h227" stroke="#523775" stroke-width="2" fill="none"/>`);
  }
  function graph(step,a,b) {
    const top=Math.max(a[2],b[2])+step, y=n=>128-92*n/top;
    const lines=[a,b].map((s,i)=>`<polyline points="${s.map((v,j)=>`${64+93*j},${y(v)}`).join(' ')}" fill="none" stroke="${i?'#9b3c03':'#583484'}" stroke-width="3" ${i?'stroke-dasharray="6 4"':''}/>`+s.map((v,j)=>`<circle cx="${64+93*j}" cy="${y(v)}" r="3.5" fill="${i?'#9b3c03':'#583484'}"/>`).join('')).join('');
    const grid=Array.from({length:Math.floor(top/step)+1},(_,i)=>i*step).map(v=>`<path d="M63 ${y(v)}h210" stroke="#d4c6e3"/>`+label(57,y(v)+4,v,12,'end')).join('');
    return svg('График стоимости от времени','При 0, 2 и 4 часах цена тарифа А (сплошная линия): '+a.join(', ')+' ₸; цена тарифа Б (пунктир): '+b.join(', ')+' ₸',310,179,label(67,19,'₸',13)+grid+`<path d="M63 34v94h210" stroke="#523775" stroke-width="2" fill="none"/>`+lines+
      label(64,146,0,13)+label(157,146,2,13)+label(250,146,4,13)+label(282,146,'ч',13)+`<path d="M23 165h24" stroke="#583484" stroke-width="3"/><path d="M157 165h24" stroke="#9b3c03" stroke-width="3" stroke-dasharray="6 4"/>`+label(52,169,'Тариф А',12,'start')+label(186,169,'Тариф Б',12,'start'));
  }
  function cubePlan(vals){
    return svg('План башен сверху','Два ряда по три клетки, прочерк означает пустую клетку. '+[vals.slice(0,3),vals.slice(3)].map(row=>row.map(n=>n===0?'пусто':n).join(', ')).join('; '),246,145,
      vals.map((n,i)=>{const x=25+i%3*66,y=15+Math.floor(i/3)*57;return rect(x,y,65,56,n?'#e1d7f4':'#fff')+label(x+32,y+36,n||'—',23)}).join(''));
  }
  function plan(a,b){
    return svg('План прямоугольного загона','Верхняя сторона '+a+' м; правая сторона '+b+' м. Горизонтальные и вертикальные отметки показывают равенство противоположных сторон.',
      240,134,rect(30,23,150,82)+label(105,17,a+' м')+label(209,70,b+' м')+`<path d="M105 18v10m0 73v10m-80 -50h10m-10 5h10m140 -5h10m-10 5h10" stroke="#523775" stroke-width="2"/>`);
  }
  function net(a,b,h){
    return svg('Развёртка открытой коробки','Дно '+a+' на '+b+' см. Две стенки '+a+' на '+h+' см и две стенки '+b+' на '+h+' см. Крышки нет.',245,160,
      rect(76,49,96,62)+rect(76,23,96,26,'#ffdda6')+rect(76,111,96,26,'#ffdda6')+rect(50,49,26,62,'#ffdda6')+rect(172,49,26,62,'#ffdda6')+
      label(124,85,'дно',14)+label(124,18,a+' см',14)+label(30,84,b+' см',14)+label(213,129,h+' см',14)+`<path d="M185 112v24m-5 -24h10m-10 24h10" stroke="#523775" stroke-width="1.5"/>`);
  }
  // Each task has three deliberately wrong values. Packing moves the true answer to a planned slot.
  const problem=[
    (n,k,place,item)=>{const q=Math.floor(n/k),r=n%k;
      return [`В ${place} надо упаковать ${n} ${item}. В одну коробку помещается не более ${k}. Какое наименьшее число коробок нужно?`,q+1,[q,q+2,q+3],`${q} × ${k} = ${q*k}, останется ${r}. На остаток нужна ещё одна коробка: всего ${q+1}.`];},
    (n,a,d,x,kinds)=>[`Для ${kinds[2]} купили ${n} билетов на ${num(n*a+d*x)} ₸. Цены указаны в таблице. Сколько билетов «${kinds[1]}» купили?`,x,[n-x,x-2,x+1],
      `Если бы все билеты стоили ${a} ₸, заплатили бы ${num(n*a)} ₸. Остаток ${num(d*x)} ₸ делим на ${d} ₸ доплаты за билет: ${x}.`,
      table('Цены на билеты',['Тариф','Цена, ₸'],[[kinds[0],a],[kinds[1],a+d]])],
    (arr,scale,young,old,day)=>{
      const total=arr.reduce(plus,0),x=100*arr[day]/total;
      return [`На диаграмме показано, сколько килограммов ${young} собрали за три дня. Какой процент всего сбора приходится на ${old[day]}?`,x+'%',[x+10+'%',100-x+'%',x-5+'%'],
        `По шкале читаем ${arr.join(', ')} кг. Всего ${total} кг. На ${old[day]} приходится ${arr[day]} ÷ ${total} × 100% = ${x}%.`,bars(arr.map((v,i)=>[['Пн','Вт','Ср'][i],v]),scale)];},
    (values,context)=>{const settled=[...values].sort((a,b)=>a-b),x=settled[2];
      return [`${context} ${values.join(', ')}. Чему равна медиана?`,x,[settled[1],settled[3],settled[4]],`Упорядочим: ${settled.join(', ')}. В середине третье число, ${x}.`];},
    (a,b,both,groups)=>[`В кружок «${groups[0]}» ходят ${a} человек, в «${groups[1]}» — ${b}, в оба — ${both}. Сколько всего разных ребят посещают хотя бы один из двух кружков?`,
      a+b-both,[a+b,a+b-2*both,a+b+both],`В сумме ${a} + ${b} участники обоих кружков посчитаны дважды. Вычитаем их один раз: ${a} + ${b} − ${both} = ${a+b-both}.`],
    (a,b,step,context)=>{const da=(a[1]-a[0])/2,db=(b[1]-b[0])/2,x=(b[0]-a[0])/(da-db);
      return [`На графике — стоимость ${context} по тарифам А и Б. На сколько тенге больше заплатят по тарифу А, если пользоваться услугой 6 часов? Зависимости продолжаются с тем же темпом.`,
        a[0]+6*da-b[0]-6*db,[a[2]-b[2],da-db,6*(da-db)],
        `Читаем из графика цену в начале и через 2 ч. Час стоит ${da} ₸ на А и ${db} ₸ на Б. Через 6 ч цены ${num(a[0]+6*da)} и ${num(b[0]+6*db)} ₸. Разность ${a[0]+6*da-b[0]-6*db} ₸. Равенство было при ${x} ч.`,graph(step,a,b)];},
    (a,d,n,context,unit,place)=>{const x=a+(n-1)*d;
      return [`${sub(context,a)} На каждом следующем месте на ${d} больше. Сколько ${unit} будет ${place} № ${n}?`,x,[x-d,x+d,n*d],
        `От первого места до места № ${n} ровно ${n-1} шагов. ${a} + ${n-1} × ${d} = ${x}.`];},
    (values)=>{const x=values.reduce(plus,0),used=values.filter(Boolean).length;
      return ['На плане сверху указано число кубиков в каждой башне. Прочерк — пустая клетка. Сколько кубиков во всей фигуре?',x,[used,x+1,x-1],
        `Складываем высоты занятых клеток: ${values.filter(Boolean).join(' + ')} = ${x}.`,cubePlan(values)];},
    (a,b)=>[`По всему контуру загона с плана нужно поставить ограждение. Сколько метров ограждения понадобится, если проёмов нет?`,2*(a+b),[a+b,a*b,2*a+b],`Нужно две стороны по ${a} м и две по ${b} м. Периметр 2 × (${a} + ${b}) = ${2*(a+b)} м.`,plan(a,b)],
    (a,b,h,context)=>{const x=a*b+2*h*(a+b);
      return [`По развёртке делают открытую коробку для ${context}. Сколько квадратных сантиметров материала нужно без припусков, если сделать две такие коробки?`,
        2*x+' см²',[x+' см²',2*(x+a*b)+' см²',4*h*(a+b)+' см²'],
        `На одну коробку: дно ${a} × ${b} и две пары стенок, 2 × ${a} × ${h} и 2 × ${b} × ${h}. Итого ${x} см². На две: ${2*x} см².`,net(a,b,h)];},
    (hours,at,all,keep,context)=>{const b=2**at, x=2**hours;
      return [`В журнале ${context} была 1 запись. Каждый час число записей удваивается. Перед отправкой убирают все записи, уже имевшиеся к концу ${at}-го часа. Из оставшихся отправляют каждую ${({2:"вторую",3:"третью",4:"четвёртую"})[keep]} запись. После какого часа впервые можно отправить не меньше ${all} записей?`,
        hours,[hours-2,hours-1,hours+1],`Через n часов есть 2ⁿ записей, исключат 2${sup(at)} = ${b}. Чтобы отправить ${all}, нужно 2ⁿ ≥ ${b} + ${keep} × ${all} = ${b+keep*all}. Через ${hours-1} ч записей ${x/2}, этого мало; через ${hours} ч их ${x}, хватает.`];},
    (a,b,what)=>{const n=a+b,total=n*(n-1)/2,skip=b*(b-1)/2,x=total-skip-1;
      return [`Для ${what[0]} в списке ${a} ${what[1]} и ${b} ${what[2]}. Два разных пункта выбирают случайно, все пары равновозможны. Подходит пара хотя бы с одним пунктом из первой группы, кроме одной заранее запрещённой пары из первой группы. Какова вероятность получить подходящую пару?`,
        fraction(x,total),[fraction(total-1,total),fraction(x+1,total),fraction(skip+1,total)],`Всего пар ${n} × ${n-1} ÷ 2 = ${total}. Вычитаем пары из второй группы (${skip}) и одну запрещённую. Подходят ${x} из ${total} пар. Вероятность ${fraction(x,total)}.`];}
  ];
  const spec=[
    [1,'A','Округление по смыслу','1-3',[
       [79,12,'библиотеке','книг'],[65,9,'канцелярии','пачек бумаги'],[103,11,'кладовой','банок'],[116,13,'мастерской','комплектов']]],
    [2,'B','Количество и стоимость','2-3',[
       [14,300,200,6,['Детский','Взрослый','экскурсии']],[16,300,300,6,['Утренний','Вечерний','школьного показа']],[17,250,400,7,['Обычный','Расширенный','выставки']],[19,400,300,8,['Ранний','Поздний','фестиваля']]]],
    [3,'B','Доля по столбчатой диаграмме','3-4',[
       [[8,20,12],20,'макулатуры',['понедельник','вторник','среду'],2],[[16,8,16],16,'пластика',['понедельник','вторник','среду'],1],
       [[12,16,12],16,'картона',['понедельник','вторник','среду'],1],[[24,8,8],24,'макулатуры',['понедельник','вторник','среду'],0]]],
    [4,'A','Медиана нечётного ряда','4-2',[
       [[12,6,8,16,13],'Число проданных билетов за пять дней:'],[[14,7,11,19,18],'Длительность пяти выступлений в минутах:'],
       [[9,4,15,7,13],'Расход бумаги в пачках за пять дней:'],[[21,8,13,27,15],'Пять записей о времени доставки в минутах:']]],
    [5,'A','Объединение множеств','5-3',[
       [14,12,5,['Роботы','Шахматы']],[15,11,4,['Дебаты','Рисование']],[18,10,7,['Футбол','Настольный теннис']],[12,16,6,['Туризм','Ориентирование']]]],
    [6,'B','Чтение графика и сравнение тарифов','6-3',[
       [[0,400,800],[200,400,600],200,'проката самоката'],[[200,600,1000],[600,800,1000],200,'доступа в мастерскую'],
       [[0,600,1200],[400,600,800],200,'аренды тренажёра'],[[200,800,1400],[1000,1200,1400],200,'проката инструментов']]],
    [7,'A','Постоянный шаг','7-1',[
       [11,3,6,'В первом ряду зала {} кресел.','кресел','в ряду'],[12,4,5,'На первом поддоне {} ящиков.','ящиков','на поддоне'],
       [7,3,6,'На первом стеллаже {} коробок.','коробок','на стеллаже'],[9,4,7,'На первой полке {} книг.','книг','на полке']]],
    [8,'A','Вид сверху и скрытые кубики','8-2',[
       [[2,3,0,1,0,4]],[[0,1,4,3,3,0]],[[0,5,2,4,0,1]],[[3,0,4,0,2,4]]]],
    [9,'A','Периметр прямоугольника по плану','9-1',[
       [12,7],[14,8],[17,6],[15,9]]],
    [10,'B','Площадь поверхности по развёртке','10-1',[
       [7,5,3,'рассады'],[8,4,3,'деталей'],[9,5,4,'наклеек'],[6,4,2,'пуговиц']]],
    [1,'C','Степени и ограничение','1-4',[
       [6,3,20,2,'сбора данных'],[7,4,32,3,'наблюдений'],[8,5,46,4,'метеостанции'],[7,3,30,3,'проверок']]],
    [5,'C','Вероятность через подсчёт пар','5-6',[
       [4,5,['программы','лекций','экскурсий']],[5,4,['расписания','теоретических занятий','практикумов']],
       [5,6,['программы','викторин','выставок']],[6,5,['плана недели','лабораторных работ','экскурсий']]]]
  ];
  const positions={
    entry:[2,0,3,1,0,2,3,0,1,3,2,1],
    exit:[1,3,2,0,1,3,0,2,3,0,1,2]
  };
  function packed(specIndex,name,follower=false) {
    const [topic,level,skill,lecture,params]=spec[specIndex], j=(name==='entry'?0:1)+(follower?2:0);
    const [question,good,wrong,why,visual]=problem[specIndex](...params[j]);
    const answer=follower?(2*specIndex+j+Math.floor(specIndex/3))%4:positions[name][specIndex];
    const options=wrong.map(String);
    options.splice(answer,0,String(good));
    return {id:name+(follower?'-follow-':'-')+(specIndex+1),topic,level,skill,lecture,title:title[specIndex],question,options,answer,why,visual,secondary:specIndex===11?{lecture:'5-7',title:'Вероятность: выбор без возврата'}:null};
  }
  const forms={}, follow={};
  for(const f of ['entry','exit']){
    forms[f]=spec.map((_,i)=>packed(i,f));
    follow[f]=spec.map((_,i)=>packed(i,f,true));
  }
  // Prioritize breadth among misses, then a second skill on a missed topic.
  // Fill unused follow-up places with challenging or unseen skills on the weakest topics.
  function select(name,picks){
    const base=forms[name], bad=base.map((_,i)=>i).filter(i=>picks[i]!==base[i].answer);
    const chosen=[], used=new Set();
    for(const i of bad)if(chosen.length<3&&!used.has(base[i].topic)){chosen.push(i);used.add(base[i].topic);}
    for(const i of bad)if(chosen.length<3&&!chosen.includes(i)) chosen.push(i);
    // Even a perfect core uses three extension checks, not bonus points on the common score.
    for(const i of [10,11,5,2,9,1,7,4,8,3,6,0])if(chosen.length<3&&!chosen.includes(i))chosen.push(i);
    return chosen;
  }
  window.MLRouteData={topic,forms,follow,select};
})();
