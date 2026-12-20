/* Seven original, offline-friendly mini investigations. No external code, media
   autoplay, telemetry, or changes to the existing exercise/answer storage. */
(()=>{
'use strict';
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(x,y,s,{size=18,anchor='middle',fill='#142b44'}={})=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}">${html(s)}</text>`;
const svg=(alt,body)=>`<svg viewBox="0 0 440 156" role="img" aria-label="${html(alt)}" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="438" height="154" rx="16" fill="#f8fbff" stroke="#c8d6e6"/>${body}</svg>`;
const badge=(x,y,w,h,s,fill='#dff7ed')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="#829db7"/>`+t(x+w/2,y+h/2+6,s,{size:16});
const f=x=>String(x).replaceAll('.',',').replaceAll('-','−');
const rational=s=>{const z=s.trim().replace('−','-').replace(',','.');if(!z)return NaN;const a=z.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);if(a)return Number(a[2])?Number(a[1])/Number(a[2]):NaN;return /^[+-]?\d+(?:\.\d+)?$/.test(z)?Number(z):NaN};
const number=(s,n)=>rational(s)===n;
const norm=s=>s.trim().replace(/\s+/g,' ').replace(/[−–]/g,'-').replace(/\s*([;:\[\]()])\s*/g,'$1');
const versions={
 interval6:{
  heading:'Попадёт ли бегунок в промежуток?',lead:'Выбери дорожку. Предскажи, входит ли точка x, даже если бегунок остановится ровно на границе.',
  select:'Промежуток и точка',options:[['[−2; 3), x = 3',-2,3,true,false,3],['[−2; 3], x = 3',-2,3,true,true,3],['(−2; 3], x = −2',-2,3,false,true,-2],['[−2; 3), x = 1',-2,3,true,false,1]],
  prompt:'Входит ли точка x?',choices:['Входит','Не входит'],key:o=>(o[5]>o[1]&&o[5]<o[2]||o[5]===o[1]&&o[3]||o[5]===o[2]&&o[4])?'Входит':'Не входит',check:(s,n)=>s===n,
  hint:(o)=>o[5]===o[1]||o[5]===o[2]?'Бегунок ровно на конце. Посмотри на скобку именно с этой стороны: квадратная включает конец, круглая исключает.':'Сравни x с обеими границами. Скобки влияют только на сами концы.',
  labels:['Читаем границы','Бегунок движется к x','Проверяем попадание'],
  draw:(o,p)=>{
   const X=x=>218+38*x,L=X(o[1]),R=X(o[2]),at=X(o[5]),q=Math.max(0,Math.min(1,p));
   let s='<path d="M29 83H409m0 0-10-6m10 6-10 6" fill="none" stroke="#425e77" stroke-width="2.5"/>';
   for(let i=-4;i<=4;i++)s+=`<path d="M${X(i)} 77v12" stroke="#425e77"/>`+t(X(i),109,f(i),{size:15});
   s+=`<path d="M${L} 83H${R}" stroke="#7254c4" stroke-width="7"/>`;
   for(const [x,closed] of [[L,o[3]],[R,o[4]]])s+=`<circle cx="${x}" cy="83" r="7" fill="${closed?'#7254c4':'white'}" stroke="#593fa4" stroke-width="3"/>`;
   if(p>0){const x=X(0)+(at-X(0))*q;s+=`<path d="M${x} 59v14" stroke="#aa5030" stroke-width="2"/><circle cx="${x}" cy="52" r="9" fill="#ffac58" stroke="#9a4e26" stroke-width="2"/>`;}
   s+=t(at,27,'x = '+f(o[5]),{size:17})+t(218,140,p>=2?(o[5]===o[1]||o[5]===o[2]?'Смотрим на скобку на этом конце':'Точка между концами'):'Пустой кружок — конец не входит',{size:16});
   return svg('Числовая прямая, границы и бегунок',s);
  },
  report:(o,p)=>p>=2?(versions.interval6.key(o)==='Входит'?'Точка входит.':'Точка не входит.'):(p?'Остановись ровно в точке x.':'Квадратная скобка соответствует закрашенному концу.')
 },
 exterior7:{
  heading:'Собери внешний угол из двух дальних',lead:'Сторону BC продолжаем за C. Сначала предскажи внешний угол при C, затем передвинь два цветных угла.',
  select:'Внутренние углы вдали от C',options:[['A = 45°, B = 55°',45,55],['A = 60°, B = 45°',60,45],['A = 30°, B = 65°',30,65],['A = 70°, B = 40°',70,40]],
  prompt:'Внешний угол при C, в градусах',key:o=>o[1]+o[2],check:(s,n)=>number(s.replace(/\s*°$/,''),n),
  hint:(o,s)=>rational(s.trim().replace(/°$/,''))===180-o[1]-o[2]?'Это внутренний угол при C. Искомый угол с ним смежный: вместе они образуют разворот 180°.':'Не прибавляй внутренний угол при C. Сложи только углы A и B, которые не прилегают к внешнему.',
  labels:['Продлеваем сторону BC','Совмещаем два дальних сектора','Сравниваем с внешним углом'],
  draw:(o,p)=>{
   const B=[111,125],rad=x=>x*Math.PI/180,A=o[1],b=o[2],c=180-A-b;
   const len=137*Math.sin(rad(c))/Math.sin(rad(A)),scale=Math.min(1,87/(len*Math.sin(rad(b)))), D=[111+(137*scale),125], V=[111+len*scale*Math.cos(rad(b)),125-len*scale*Math.sin(rad(b))];
   const point=(x,y,r,a)=>[x+r*Math.cos(rad(a)),y-r*Math.sin(rad(a))];
   const wedge=(x,y,r,i,j,col)=>`<path d="M${x} ${y}L${point(x,y,r,i).join(' ')}A${r} ${r} 0 0 0 ${point(x,y,r,j).join(' ')}Z" fill="${col}" stroke="#405b85" stroke-width="1"/>`;
   let s=`<path d="M${B.join(' ')}L${V.join(' ')}L${D.join(' ')}ZM${D.join(' ')}H389" fill="none" stroke="#345478" stroke-width="2.5"/>`;
   s+=t(B[0]-12,142,'B',{size:15})+t(D[0]+2,146,'C',{size:15})+t(V[0],V[1]-9,'A',{size:15})+t(387,145,'D',{size:15});
   const vi=180+b,vj=360-c;
   s+=wedge(...V,15,vi,vj,'#ffc66d')+wedge(...B,17,0,b,'#8de4d2');
   if(p===0)s+=wedge(...D,30,0,A+b,'#e7dcfb')+t(D[0]+53,98,'?',{size:25,fill:'#6335a3'});
   if(p>0){
    const q=Math.min(1,p),R=34;
    s+=wedge(B[0]+(D[0]-B[0])*q,B[1],17+(R-17)*q,0,b,'#8de4d2');
    s+=wedge(V[0]+(D[0]-V[0])*q,V[1]+(D[1]-V[1])*q,15+(R-15)*q,vi+(b-vi)*q,vj+(b+A-vj)*q,'#ffc66d');
   }
   s+=t(368,36,'A = '+A+'°',{size:16})+t(368,60,'B = '+b+'°',{size:16});
   if(p>=2)s+=t(365,97,'Внешний '+(A+b)+'°',{size:17,fill:'#6335a3'});
   return svg('Треугольник ABC, сторона BC продолжена за C, два сектора',s);
  },report:(o,p)=>p>=2?'Внешний угол: '+o[1]+'° + '+o[2]+'° = '+(o[1]+o[2])+'°.':p?'Сектора углов A и B вместе заполняют внешний угол.':'Внешний угол образуют CA и продолжение BC.'
 },
 lineGraph57:{
  heading:'Наклони прямую, затем подними её',lead:'Прогноз для x = 3. Посмотри, что меняют k и b по отдельности.',
  select:'Параметры y = kx + b',options:[['k = 1; b = 0',1,0],['k = 2; b = 0',2,0],['k = −2; b = 0',-2,0],['k = −2; b = 3',-2,3]],
  prompt:'Чему равно y при x = 3?',key:o=>3*o[1]+o[2],check:number,
  hint:()=> 'Сначала умножь k на 3, затем прибавь b. При отрицательном k проверь знак произведения.',
  labels:['Фиксируем x = 3','Меняем наклон при b = 0','Сдвигаем параллельно на b'],
  draw:(o,p)=>{
   const X=x=>220+36*x,Y=y=>79-6*y,k=o[1],b=o[2],s=b*Math.max(0,p-1),tgt=3*k+b;
   let a=`<path d="M49 79H393m-173 61V14" stroke="#547092" stroke-width="2" fill="none"/>`;
   for(let i=-4;i<=4;i++)if(i)a+=`<path d="M${X(i)} 75v8" stroke="#abc0d6"/>`;
   a+=t(X(3),101,'3',{size:15})+t(400,73,'x',{size:13})+t(231,20,'y',{size:13});
   if(p>0){const q=p<1?1+(k-1)*p:k;a+=`<path d="M${X(-4)} ${Y(-4*q+s)}L${X(4)} ${Y(4*q+s)}" stroke="#7652c3" stroke-width="4" stroke-linecap="round"/>`;}
   if(p>=2){a+=`<path d="M${X(3)} 79V${Y(tgt)}" stroke="#794881" stroke-dasharray="4 4" stroke-width="2"/><circle cx="${X(3)}" cy="${Y(tgt)}" r="6" fill="#f7894b" stroke="#915223"/>`+t(X(3)-10,Y(tgt)-11,'(3; '+f(tgt)+')',{size:14});}
   return svg('Координатная плоскость и прямая y = kx + b',a);
  },report:(o,p)=>p>=2?'При x = 3 получаем y = '+f(3*o[1]+o[2])+'. '+(o[2]?'Сдвиг вверх на '+o[2]+' сохраняет наклон.':'Прямая проходит через начало координат.'):p?'При b = 0 значение k меняет наклон.':'Метка 3 показывает выбранную абсциссу.'
 },
 pydiv6:{
  heading:'Найди соседние кратные для // и %',lead:'При положительном делителе Python округляет частное вниз, в том числе для отрицательных чисел.',
  select:'Пример Python',options:[['17 // 5 и 17 % 5',17,5],['−17 // 5 и −17 % 5',-17,5],['20 // 5 и 20 % 5',20,5]],
  prompt:'Что возвращает //?',key:o=>Math.floor(o[1]/o[2]),check:number,
  hint:()=> 'Найди самое большое кратное делителя, которое не превышает делимое. // даёт его номер, а % — расстояние до делимого.',
  labels:['Отмечаем делимое','Находим кратное слева или в самой точке','Проверяем частное и остаток'],
  draw:(o,p)=>{
   const q=Math.floor(o[1]/o[2]),l=q*o[2],r=l+o[2],where=67+285*(o[1]-l)/(r-l);
   let s=`<path d="M45 88H385m0 0-10-5m10 5-10 5" stroke="#416380" stroke-width="2.5" fill="none"/><path d="M67 81v14M352 81v14" stroke="#557898" stroke-width="2"/>`+t(67,120,f(l))+t(352,120,f(r))+t(where,43,'a = '+f(o[1]),{size:17});
   s+=`<circle cx="${where}" cy="88" r="6" fill="#f1864e" stroke="#974923"/>`;
   if(p>0)s+=`<path d="M67 104H${67+(where-67)*Math.min(1,p)}" stroke="#188675" stroke-width="4"/><circle cx="67" cy="88" r="5" fill="#47b6a4"/>`;
   if(p>=2)s+=t(220,145,'q = '+f(q)+';  r = '+(o[1]-l),{size:16});
   return svg('Числовая прямая и ближайшие кратные положительного делителя',s);
  },report:(o,p)=>{const q=Math.floor(o[1]/o[2]);return p>=2?'Проверка: '+f(o[1])+' = '+o[2]+' × ('+f(q)+') + '+(o[1]-q*o[2])+'.':p?'Берём наибольшее кратное, которое не больше делимого.':'Соседние отметки — кратные делителя.';}
 },
 complex11:{
  heading:'Измерь длину от начала до z',lead:'Сначала предскажи модуль. Затем построй прямоугольный треугольник.',
  select:'Комплексное число',options:[['3 + 4i',3,4],['−4 + 3i',-4,3],['−2i',0,-2],['0',0,0]],
  prompt:'Чему равен |z|?',key:o=>Math.hypot(o[1],o[2]),check:number,
  hint:()=> 'Сложи квадраты действительной и мнимой частей. Из результата извлеки квадратный корень.',
  labels:['Оси действительной и мнимой частей','Отмечаем точку и катеты','Соединяем z с началом координат'],
  draw:(o,p)=>{
   const X=x=>220+13*x,Y=y=>82-13*y,a=o[1],b=o[2];
   let s='<path d="M62 82H382M220 144V14" stroke="#486682" stroke-width="2.5"/>'+t(386,77,'Re',{size:14})+t(236,21,'Im',{size:14});
   if(p>0){const k=Math.min(1,p);s+=`<path d="M220 82H${X(a*k)}V${Y(b*k)}" stroke="#287f91" stroke-width="2.5" stroke-dasharray="4 3"/><circle cx="${X(a*k)}" cy="${Y(b*k)}" r="6" fill="#eb875a"/>`;}
   if(p>=2)s+=`<path d="M220 82L${X(a)} ${Y(b)}" stroke="#7859cb" stroke-width="3.5"/>`+t(X(a)+12,Y(b)-12,'z',{size:15});
   return svg('Комплексная плоскость с катетами и модулем числа',s);
  },report:(o,p)=>p>=2?'|z| = √('+f(o[1]**2)+' + '+f(o[2]**2)+') = '+f(Math.hypot(o[1],o[2]))+'.':p?'Горизонталь и вертикаль соответствуют действительной и мнимой частям.':'Начало координат неподвижно.'
 },
 cylinder11:{
  heading:'Разверни боковую поверхность цилиндра',lead:'У его боковой развёртки одна сторона равна высоте цилиндра. Найди вторую.',
  select:'Радиус и высота',options:[['r = 3 см; h = 5 см',3,5],['r = 2 см; h = 8 см',2,8],['r = 5 см; h = 3 см',5,3]],
  prompt:'Длина второй стороны, в единицах π (введи коэффициент)',key:o=>2*o[1],check:number,
  hint:()=> 'Развёртка повторяет длину всей окружности основания. Используй 2πr, а не диаметр 2r и не площадь πr².',
  labels:['Видим бок цилиндра','Разворачиваем боковую поверхность','Читаем стороны прямоугольника'],
  draw:(o,p)=>{
   const c=Math.min(1,p),w=54+125*c;
   let a=`<path d="M56 43v64c0 13 59 13 59 0V43" fill="#cee7ff" stroke="#4e789b" stroke-width="2.5"/><ellipse cx="85" cy="43" rx="30" ry="13" fill="#eaf5ff" stroke="#4e789b" stroke-width="2.5"/>`+t(84,51,'r='+o[1],{size:13});
   if(p>0)a+=`<rect x="187" y="42" width="${w}" height="67" fill="#b6e7dd" stroke="#347d76" stroke-width="2.5"/>`+t(191,128,'h = '+o[2]+' см',{size:15,anchor:'start'});
   if(p>=2)a+=t(278,29,2*o[1]+'π см',{size:17});
   return svg('Цилиндр и прямоугольная развёртка его боковой поверхности',a);
  },report:(o,p)=>p>=2?'Стороны развёртки: '+o[2]+' см и '+2*o[1]+'π см. Два круга оснований сюда не входят.':p?'Боковая поверхность разворачивается в прямоугольник.':'Во время развёртки основания остаются кругами.'
 },

 fractionAddSub66:{
  heading:'Сложи одинаковые доли',lead:'Предскажи результат, а потом совмести кусочки на полоске.',
  select:'Две дроби',options:[['1/2 + 1/3',1,2,1,3,6],['1/4 + 1/6',1,4,1,6,12],['1/3 + 1/6',1,3,1,6,6]],
  prompt:'Чему равна сумма?',key:o=>o[1]/o[2]+o[3]/o[4],check:(s,_,o)=>{try{const {eq,parse}=globalThis.PortalFraction;return eq(parse(s),[BigInt(o[1]*o[4]+o[3]*o[2]),BigInt(o[2]*o[4])])}catch{return false}},
  hint:()=> 'Нарежь обе полоски на доли одного размера. Сложи число долей, общий знаменатель сохрани.',
  labels:['Обе полоски одинаковой длины','Переходим к общим долям','Собираем сумму на третьей полоске'],
  draw:(o,p)=>{
   const D=o[5],A=o[1]*D/o[2],B=o[3]*D/o[4],s=276/D;
   let markup=t(57,41,o[1]+'/'+o[2],{size:18})+t(57,79,o[3]+'/'+o[4],{size:18});
   for(const [n,base,y,color,num] of [[A,o[2],22,'#61c8ef',o[1]],[B,o[4],60,'#eba4e8',o[3]]]){
    const div=p>=1?D:base,step=276/div,filled=p>=1?n:num;
    for(let i=0;i<div;i++)markup+=`<rect x="${105+i*step}" y="${y}" width="${step}" height="26" rx="1.4" fill="${i<filled?color:'#eff5fc'}" stroke="#7795ac"/>`;
   }
   if(p>0&&p<1)for(let i=1;i<D;i++){const x=105+i*s;markup+=`<path d="M${x} 22v26m0 12v26" stroke="#1b678b" opacity="${p}" stroke-dasharray="3 2"/>`;}
   if(p>1){const n=Math.floor((A+B)*Math.min(1,p-1));for(let i=0;i<D;i++)markup+=`<rect x="${105+i*s}" y="102" width="${s}" height="25" rx="1.4" fill="${i<n?i<A?'#61c8ef':'#eba4e8':'#eff5fc'}" stroke="#7795ac"/>`;}
   if(p>=2)markup+=t(57,121,(A+B)+'/'+D,{size:18});
   return svg('Две полоски с дробями и полоска суммы',markup);
  },report:(o,p)=>p>=2?'Сумма в общих долях: '+(o[1]*o[5]/o[2]+o[3]*o[5]/o[4])+'/'+o[5]+'. При возможности сократи.':p?'У обеих долей теперь одинаковая длина.':'Каждая полная полоска обозначает одно и то же целое.'
 },
 portion97:{
  heading:'Разложи общий запас по долям',lead:'Предскажи меньшую часть. На модели каждая плитка обозначает одинаковое количество.',
  select:'Общий запас и отношение',options:[['420 г, отношение 2 : 5',420,2,5],['240 г, отношение 1 : 3',240,1,3],['360 г, отношение 4 : 5',360,4,5]],
  prompt:'Сколько граммов составляет меньшая часть?',key:o=>o[1]*o[2]/(o[2]+o[3]),check:number,
  hint:()=> 'Сложи обе доли отношения. Раздели запас на это число, затем возьми столько единичных долей, сколько в меньшей части.',
  labels:['Видим общий запас','Делим на равные части','Отделяем меньшую группу'],
  draw:(o,p)=>{
   const n=o[2]+o[3],step=315/n,unit=o[1]/n;
   let s=t(220,34,'Весь запас: '+o[1]+' г',{size:22});
   for(let i=0;i<n;i++){
    const x=62+step*i,sep=p>1&&i>=o[2]?16*Math.min(1,p-1):0;
    s+=`<rect x="${x+sep}" y="58" width="${step-3}" height="47" rx="5" fill="${p<1?'#dcebf8':i<o[2]?'#75d8b8':'#9ec8fc'}" stroke="#587da2"/>`;
    if(p>=1)s+=t(x+sep+(step-3)/2,87,String(unit),{size:13});
   }
   if(p>0&&p<1)s+=`<path d="M62 110h${315*p}" stroke="#15765b" stroke-width="3" stroke-linecap="round"/>`;
   if(p>=2)s+=t(125,135,'Меньшая часть',{size:14,fill:'#16684f'})+t(292,135,'Большая часть',{size:14});
   return svg('Плитки запаса, распределённого в отношении '+o[2]+' к '+o[3],s);
  },report:(o,p)=>p>=2?'Меньшая часть: '+o[1]*o[2]/(o[2]+o[3])+' г. Обе группы вместе дают '+o[1]+' г.':p?'Одна доля: '+o[1]+' : '+(o[2]+o[3])+' = '+o[1]/(o[2]+o[3])+' г.':'Весь запас нужно разделить на равные единичные доли.'
 },
 polyGrid60:{
  heading:'Сверни два линейных слагаемых',lead:'Четыре клетки хранят отдельные произведения. Найди сумму двух клеток с x.',
  select:'Выражение',options:[['(2x + 8)(x − 4)',2,8,1,-4],['(x + 3)(x − 2)',1,3,1,-2],['(2x − 1)(x + 4)',2,-1,1,4]],
  prompt:'Чему равен коэффициент при x?',key:o=>o[1]*o[4]+o[2]*o[3],check:number,
  hint:()=> 'Найди два произведения, в которых x встречается ровно один раз. Сложи коэффициенты с учётом знаков.',
  labels:['Раскладываем скобки по краям','Заполняем четыре клетки','Складываем клетки с x'],
  draw:(o,p)=>{
   const term=(n,x)=>!x?f(n):n===0?'0':n===1?x:n===-1?'−'+x:f(n)+x;
   const vals=[term(o[1]*o[3],'x²'),term(o[1]*o[4],'x'),term(o[2]*o[3],'x'),term(o[2]*o[4],'')];
   let s=t(163,23,term(o[3],'x'))+t(283,23,f(o[4]))+t(57,67,term(o[1],'x'))+t(57,121,f(o[2]));
   for(let i=0;i<4;i++)s+=badge(106+(i%2)*120,35+Math.floor(i/2)*55,111,47,p>i*.23?vals[i]:'—',p>=2&&(i===1||i===2)?'#f7d6ef':'#e6e9ff');
   return svg('Таблица произведений двух двучленов',s);
  },report:(o,p)=>p>=2?'Коэффициент при x: '+f(o[1]*o[4])+' + ('+f(o[2]*o[3])+') = '+f(o[1]*o[4]+o[2]*o[3])+'.':p?'Каждая клетка — произведение её строки и столбца.':'Слагаемые обеих скобок стоят на краях таблицы.'
 },
 parallel7:{
  heading:'Сравни соответственные углы',lead:'Оба угла отмечены по одну сторону секущей и в одинаковом положении.',
  select:'Два угла',options:[['55° и 55°',55,55],['55° и 70°',55,70],['68° и 68°',68,68]],
  prompt:'Следует ли, что линии параллельны?',choices:['Да','Нет'],key:o=>o[1]===o[2]?'Да':'Нет',check:(s,n)=>s===n,
  hint:()=> 'Сравни именно эти два соответственных угла. Для признака параллельности они должны быть равны.',
  labels:['Две прямые и секущая','Отмечаем одинаковое положение','Сравниваем числовые меры'],
  draw:(o,p)=>{
   let s='<path d="M35 80H405" stroke="#4a5e78" stroke-width="2.4"/>';
   for(const [id,x,c] of [[1,132,'#654bc7'],[2,310,'#b83f74']]){
    const a=o[id]*Math.PI/180,dx=65*Math.cos(a),dy=65*Math.sin(a);
    s+=`<path d="M${x-dx} ${80+dy}L${x+dx} ${80-dy}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    if(p>0){const theta=a*Math.min(1,p);
     s+=`<path d="M${x+28} 80A28 28 0 0 0 ${x+28*Math.cos(theta)} ${80-28*Math.sin(theta)}" stroke="${c}" stroke-width="4" fill="none"/>`;}
    if(p>=2)s+=t(x+47,58,o[id]+'°',{size:18,fill:c});
   }
   return svg('Две линии, одна секущая и пара соответственных углов',s);
  },report:(o,p)=>p>=2?(o[1]===o[2]?'Соответственные углы равны: прямые параллельны.':'Соответственные углы не равны: эти прямые не параллельны.'):'Отмеченные углы занимают одно и то же положение в двух пересечениях.'
 },
 powerDerivative11:{
  heading:'Свяжи знак наклона с точкой на параболе',lead:'Для y = x² выбери точку. Предскажи наклон касательной до построения.',
  select:'Координата x в точке касания',options:[['x = −2',-2],['x = 0',0],['x = 2',2]],
  prompt:'Чему равен угловой коэффициент касательной?',key:o=>2*o[1],check:number,
  hint:()=> 'У параболы y = x² производная равна 2x. Подставь выбранную абсциссу, сохрани знак.',
  labels:['Парабола y = x²','Ставим точку касания','Рисуем касательную'],
  draw:(o,p)=>{
   const a=o[1],X=z=>220+49*z,Y=z=>117-12*z;
   const curve=Array.from({length:61},(_,i)=>{const z=(i-30)/10;return X(z)+','+Y(z*z)}).join(' ');
   let s=`<path d="M45 117H398M220 144V15" stroke="#68819b" stroke-width="2"/><polyline points="${curve}" stroke="#6842ca" stroke-width="3.5" fill="none"/>`;
   if(p>0&&p<1){const b=a*p;s+=`<circle cx="${X(b)}" cy="${Y(b*b)}" r="6" fill="#ff955e" opacity="${p}"/>`;}
   if(p>=1){s+=`<circle cx="${X(a)}" cy="${Y(a*a)}" r="6" fill="#ff955e" stroke="#883b24"/>`+t(X(a),138,'x='+f(a),{size:14});}
   if(p>1){const span=.95*(p-1);s+=`<path d="M${X(a-span)} ${Y(a*a-2*a*span)}L${X(a+span)} ${Y(a*a+2*a*span)}" stroke="#13866f" stroke-width="4"/>`;}
   if(p>=2)s+=t(335,28,'k = '+f(2*a),{size:17,fill:'#135a4d'});
   return svg('Парабола, точка касания и касательная с наклоном',s);
  },report:(o,p)=>p>=2?'Наклон касательной: 2x = '+f(2*o[1])+'.':p?'Точка лежит на графике при выбранной абсциссе.':'Кривая показывает значения x².'
 },
 planeSphere11:{
  heading:'Пересеки сферу плоскостью',lead:'Предскажи радиус сечения. Попробуй предельный случай касания.',
  select:'Радиус сферы 5, расстояние до плоскости',options:[['d = 3',3],['d = 4',4],['d = 5',5],['d = 6',6]],
  prompt:'Радиус окружности или особый случай?',choices:['4','3','Касание: точка','Нет общих точек'],key:o=>o[1]===3?'4':o[1]===4?'3':o[1]===5?'Касание: точка':'Нет общих точек',check:(s,n)=>s===n,
  hint:()=> 'Сравни d и R. При d < R используй прямоугольный треугольник: r² = R² − d².',
  labels:['Показываем осевой вид сферы','Подводим плоскость','Определяем сечение в пространстве'],
  draw:(o,p)=>{
   const d=o[1],Y=84-10*d*Math.min(1,p),q=d<=5?Math.sqrt(25-d*d)*10:0;
   let s=`<circle cx="130" cy="84" r="50" fill="#e2edff" stroke="#526cbd" stroke-width="3"/><circle cx="130" cy="84" r="3.5" fill="#526cbd"/>`;
   if(p>0)s+=`<path d="M57 ${Y}H222" stroke="#d37041" stroke-width="2.7"/><path d="M130 84V${Y}" stroke="#526cbd" stroke-width="2" stroke-dasharray="4 3"/>`;
   if(p>=2&&d<5)s+=`<path d="M${130-q} ${Y}H${130+q}" stroke="#7351c4" stroke-width="6"/><ellipse cx="331" cy="86" rx="${q*.95}" ry="${q*.54}" fill="none" stroke="#7351c4" stroke-width="4"/>`+t(331,134,'Окружность',{size:15});
   else if(p>=2&&d===5)s+=`<circle cx="130" cy="${Y}" r="5" fill="#7251c4"/><circle cx="331" cy="86" r="6" fill="#7251c4"/>`+t(331,134,'Одна точка',{size:15});
   else if(p>=2)s+=t(331,91,'Нет пересечения',{size:17});
   return svg('Осевой вид сферы и плоскости, справа результат сечения',s);
  },report:(o,p)=>p>=2?o[1]<5?'Окружность радиуса '+Math.sqrt(25-o[1]**2)+'. Для шара получился бы круг.':o[1]===5?'Плоскость касается сферы в одной точке.':'Нет ни одной общей точки.':p?'Расстояние от центра до плоскости: '+o[1]+'.':'Радиус сферы на модели равен 5.'
 },
 emblem6:{
  heading:'Передвинь группу, не меняя слои',lead:'Сверху виден треугольник. Предскажи, сколько объектов сдвинутся вместе.',
  select:'Фигуры в группе',options:[['В группе круг и треугольник',2],['В группе все три фигуры',3]],
  prompt:'Сколько фигур сдвинется?',key:o=>o[1],check:number,
  hint:()=> 'Перемещение группы двигает все входящие в неё фигуры. Отдельная фигура вне группы остаётся на месте.',
  labels:['Три фигуры на отдельных слоях','Показываем рамку группы','Сдвигаем группу вправо'],
  draw:(o,p)=>{
   const n=o[1],dx=124*Math.max(0,p-1),square=n===3?dx:0;
   let s=`<rect x="${37+square}" y="49" width="53" height="51" rx="5" fill="#8cc8fc" stroke="#497fae" stroke-width="3"/><circle cx="${127+dx}" cy="80" r="35" fill="#75d7b7" stroke="#267e66" stroke-width="3"/><path d="M${126+dx} 37L${166+dx} 98H${91+dx}z" fill="#cfabff" stroke="#6145a2" stroke-width="3"/>`;
   if(p>0)s+=`<rect opacity="${Math.min(1,p)}" x="${(n===3?27:83)+dx}" y="28" width="${n===3?152:95}" height="98" rx="9" fill="none" stroke="#4e3d9e" stroke-width="2" stroke-dasharray="5 4"/>`;
   if(p>=2)s+=t(279,144,'Группа сдвинулась вправо',{size:14});
   return svg('Три перекрывающиеся фигуры; рамка показывает состав группы',s);
  },report:(o,p)=>p>=2?'Сдвинулось фигур: '+o[1]+'. То, что сверху внутри группы, осталось сверху.':p?'Пунктир показывает, какие фигуры входят в группу.':'Слои определяют, какая фигура закрывает другую.'
 },

 pctGrid77:{
  heading:'Сколько клеток закрасим?',lead:'Выбери дробь. Предскажи процент, затем закрась часть сотни по шагам.',
  select:'Доля от целого',options:[['1/4 квадрата',25],['3/10 квадрата',30],['1/2 квадрата',50],['3/4 квадрата',75]],
  prompt:'Сколько это процентов?',key:o=>o[1],check:(s,k)=>number(s.replace(/%\s*$/,''),k),
  hint:()=> 'В квадрате 100 клеток. Раздели 100 на знаменатель и возьми столько частей, сколько показывает числитель.',
  labels:['Пустая сетка из 100 клеток','Закрашиваем нужную часть','Считаем долю от сотни'],
  draw:(o,p)=>{
   const count=Math.min(o[1],Math.floor(o[1]*p)),cell=12;
   let s=t(101,43,o[0],{size:21})+t(335,104,p>=2?o[1]+'%':'100 клеток',{size:20});
   for(let i=0;i<100;i++)s+=`<rect x="${165+(i%10)*cell}" y="${18+Math.floor(i/10)*cell}" width="${cell}" height="${cell}" rx="1" fill="${i<count?'#6dd3ad':'#edf3fc'}" stroke="#6685a6" stroke-width=".6"/>`;
   return svg('Сетка из 100 клеток; зелёных '+count,s);
  },report:(o,p)=>p>=2?'Закрашено '+o[1]+' из 100, то есть '+o[1]+'%.':p?'Закрашиваем клетки, а не меняем целое.':'Одна клетка из ста — один процент.'
 },

 math5review:{
  heading:'Разлей воду по стаканам',lead:'Сначала угадай, сколько стаканов заполнятся целиком. Затем проверь наливом.',
  select:'Объём и порция',options:[['5/4 л, стакан 3/8 л',10,3],['3/4 л, стакан 1/4 л',6,2],['7/8 л, стакан 1/4 л',7,2],['1/8 л, стакан 1/4 л',1,2]],
  prompt:'Сколько будет полных стаканов?',ready:o=>'Сравни объём в кувшине и вместимость одного стакана.',
  key:o=>Math.floor(o[1]/o[2]),check:number,
  hint:()=> 'Считай только стаканы, наполненные до линии. Недолитый стакан в число полных не входит.',
  labels:['Исходный объём','Переливаем по порциям','Полные стаканы и остаток'],
  draw:(o,p)=>{
   const amount=o[1],capacity=o[2],full=Math.floor(amount/capacity),rem=amount%capacity,total=full+(rem?1:0);
   const moved=p<=1?p*amount:amount;
   const remain=(amount-moved)/amount;
   const water='#128fd1',liquid='#67d3fa';
   let s=`<path d="M37 35h55l7 15v70H37z" fill="#e1f4ff" stroke="#244566" stroke-width="3"/><rect x="41" y="${114-64*remain}" width="54" height="${64*remain}" rx="2" fill="${liquid}"/><path d="M98 60q26-18 27 12q-3 24-27 32" fill="none" stroke="#244566" stroke-width="3"/>`;
   if(p>0&&p<1){const cx=166+Math.min(total-1,Math.floor(moved/capacity))*61+22;s+=`<path d="M101 48Q${(101+cx)/2} 15 ${cx} 68" stroke="${water}" stroke-width="6" stroke-linecap="round" fill="none"/>`;}
   for(let i=0;i<total;i++){
    const x=166+i*61,lv=Math.max(0,Math.min(capacity,moved-i*capacity))/capacity;
    s+=`<rect x="${x+3}" y="${119-lv*45}" width="38" height="${lv*45}" rx="2" fill="${liquid}"/><path d="M${x} 69v51q0 5 5 5h34q5 0 5-5V69M${x} 74h44" fill="none" stroke="#244566" stroke-width="2.5"/>`;
    if(p>=1)s+=t(x+22,144,i<full?'полный':'остаток',{size:11});
   }
   s+=t(68,143,'Кувшин',{size:12})+t(252,29,'Порция '+(capacity===2?'1/4':'3/8')+' л',{size:16});
   return svg('Кувшин и '+total+' стакан(а); '+(p>=1?'полных: '+full:'шаг переливания'),s);
  },
  report:(o,p)=>p>=2?`Полных стаканов: ${Math.floor(o[1]/o[2])}. Осталось ${o[1]%o[2]?o[1]%o[2]+'/8':'0'} л.`:p?'В каждый стакан наливаем не больше его вместимости.':'Объём в кувшине ещё не разделён.'
 },
 solveSystem86:{
  heading:'Погаси противоположные слагаемые',lead:'Сложи две строки и найди обе неизвестные. Сначала предскажи только y.',
  select:'Система',options:[['x + y = 11; x − y = 3',11,3],['x + y = 9; x − y = 1',9,1],['x + y = 8; x − y = 4',8,4]],
  prompt:'Чему равен y?',key:o=>(o[1]-o[2])/2,check:number,
  hint:()=> 'После сложения строк получается уравнение только для x. Подставь найденный x в первую строку и найди y.',
  labels:['Две исходные строки','Сворачиваем +y и −y','Подставляем x обратно'],
  draw:(o,p)=>{
   const k=Math.min(1,p),m=(o[1]+o[2])/2,n=(o[1]-o[2])/2;
   let s=badge(46,23,54,39,'x')+badge(46,86,54,39,'x')+badge(110,23+25*k,54,39,'+y','#e9dffe')+badge(110,86-29*k,54,39,'−y','#ffe2d6')+badge(180,23,70,39,'= '+o[1],'#eef4fa')+badge(180,86,70,39,'= '+o[2],'#eef4fa');
   if(p>=1)s+=badge(285,31,110,34,'2x = '+(o[1]+o[2]))+badge(285,85,110,34,p>=2?'y = '+n:'x = '+m,'#fff0c2');
   return svg('Две строки системы. '+(p>=1?'Слагаемые с y сократились.':''),s);
  },report:(o,p)=>p>=2?'Подстановка даёт y = '+((o[1]-o[2])/2)+'. Проверь обе исходные строки.':p?'Слагаемые +y и −y дают ноль. Правые части тоже складываем.':'Сложи первое уравнение со вторым.'
 },
 compareGraphs7:{
  heading:'На какую ветвь попадёт точка?',lead:'Сначала вычисли y. Затем проследи до точки на графике.',
  select:'Параметр и x',options:[['k = −6, x = −2',-6,-2],['k = 8, x = −2',8,-2],['k = −8, x = 4',-8,4],['k = 6, x = 2',6,2]],
  prompt:'Чему равен y?',key:o=>o[1]/o[2],check:number,
  hint:()=> 'Вычисли k : x. Проверь знак частного: знаки у k и x совпадают или различаются?',
  labels:['Оси и выбранный x','Строим обе ветви y = k/x','Находим точку (x; y)'],
  draw:(o,p)=>{
   const k=o[1],u=o[2],y=k/u,X=a=>220+32*a,Y=b=>82-12*b;
   let s=`<path d="M50 82H400M220 140V12" fill="none" stroke="#31516d" stroke-width="2"/>`+t(404,76,'x',{size:13})+t(232,19,'y',{size:13});
   for(const n of [-4,-2,2,4])s+=`<path d="M${X(n)} 79v6M217 ${Y(n)}h6" stroke="#5f7892"/>`+t(X(n),99,f(n),{size:12});
   const max=Math.min(1,p);
   for(const sign of [-1,1]){
    const series=Array.from({length:40},(_,i)=>{const a=sign*(Math.abs(k)/5+(5-Math.abs(k)/5)*i/39);return X(a)+','+Y(k/a);});
    const x=series.slice(0,Math.floor(series.length*max));
    if(x.length>1)s+=`<polyline points="${x.join(' ')}" fill="none" stroke="#6745cd" stroke-width="3.5"/>`;
   }
   s+=`<path d="M${X(u)} 82V${p>=2?Y(y):75}" stroke="#95244f" stroke-width="2.5" stroke-dasharray="4 3"/>`;
   if(p>=2)s+=`<circle cx="${X(u)}" cy="${Y(y)}" r="6" fill="#f06b42" stroke="#79274b"/>`+t(X(u)+8,Y(y)-10,'('+f(u)+'; '+f(y)+')',{size:13});
   return svg('Оси, гипербола y=k/x и выбранный x '+f(u),s);
  },report:(o,p)=>p>=2?'y = '+f(o[1]/o[2])+'. В этой точке xy = '+f(o[1])+'.':p?'Ветви строятся отдельно: при x=0 значений нет.':'Выбран x = '+f(o[2])+'.'
 },
 triangleIneq7:{
  heading:'Замкнутся ли три стержня?',lead:'Выбери длину x, предскажи результат и проверь, сходятся ли концы.',
  select:'Две стороны 5 и 9, третья x',options:[['x = 9',9],['x = 4',4],['x = 5',5],['x = 14',14],['x = 15',15]],
  prompt:'Получится настоящий треугольник?',choices:['Да','Нет'],key:o=>o[1]>4&&o[1]<14?'Да':'Нет',check:(s,n)=>s===n,
  hint:()=> 'Проверь обе строгие границы: x больше разности 9−5 и меньше суммы 9+5. Равенство даёт прямую, не треугольник.',
  labels:['Кладём сторону длиной 9','Поворачиваем два подвижных стержня','Сверяем концы и границы'],
  draw:(o,p)=>{
   const x=o[1],B=236,A=137,O=112,L=11;const legal=x>=4&&x<=14;
   const cs=Math.max(-1,Math.min(1,(25+81-x*x)/90)),phi=Math.acos(cs);
   const bx=legal?A+5*L*Math.cos(phi):A-5*L,by=legal?O-5*L*Math.sin(phi):O;
   const theta=Math.atan2(Math.max(0,O-by),B-bx),k=Math.min(1,p);
   const e1=[A+5*L*Math.cos(k*(legal?phi:Math.PI)),O-5*L*Math.sin(k*(legal?phi:Math.PI))];
   const e2=[B-x*L*Math.cos(k*theta),O-x*L*Math.sin(k*theta)];
   return svg('Отрезки длиной 5, 9 и '+x+(p>=2?'; '+(x>4&&x<14?'треугольник замкнут':'треугольника нет'):''),`<path d="M${A} ${O}H${B}" stroke="#25445e" stroke-width="6"/><path d="M${A} ${O}L${e1.join(' ')}" stroke="#0b8e72" stroke-width="6" stroke-linecap="round"/><path d="M${B} ${O}L${e2.join(' ')}" stroke="#dc663e" stroke-width="6" stroke-linecap="round"/>`+t(A-37,31,'5',{size:19,fill:'#075f51'})+t(B+37,31,String(x),{size:19,fill:'#8f3017'})+t((A+B)/2,143,'9',{size:17}));
  },report:(o,p)=>p>=2?(o[1]>4&&o[1]<14?'Концы сомкнулись не на одной прямой.':'Треугольник не получился: границы 4 и 14 строгие.'):'Длины стержней не меняются при повороте.'
 },
 logInequalities76:{
  heading:'Какие точки останутся после фильтра?',lead:'Прочитай знак и проверь, попадает ли точка x = −1 в ответ.',
  select:'Неравенство',options:[['log₀,₅(x+2) > 0',false],['log₀,₅(x+2) ≥ 0',true]],
  prompt:'Входит ли x = −1?',choices:['Да','Нет'],key:o=>o[1]?'Да':'Нет',check:(s,n)=>s===n,
  hint:()=> 'Подставь x = −1 в аргумент. Сравни логарифм единицы с нулём и посмотри, допускает ли знак равенство.',
  labels:['Проверяем допустимость аргумента','Учитываем убывание логарифма','Пересекаем ограничения'],
  draw:(o,p)=>{
   let s=`<path d="M34 99h365m0 0-10-5m10 5-10 5" fill="none" stroke="#31516d" stroke-width="2.5"/>`;
   for(let i=0;i<6;i++)s+=`<path d="M${70+i*60} 95v8" stroke="#31516d"/>`+t(70+i*60,126,f(i-3),{size:14});
   if(p>0)s+=`<path d="M130 53H${130+265*Math.min(1,p)}" stroke="#4da9d8" stroke-width="6"/><circle cx="130" cy="53" r="5" fill="white" stroke="#1b6590" stroke-width="2"/>`+t(122,35,'x > −2',{size:15});
   if(p>=1)s+=`<path d="M${190-158*Math.min(1,p-1)} 76H190" stroke="#ff8e68" stroke-width="6"/><circle cx="190" cy="76" r="5" fill="${o[1]?'#ff8e68':'white'}" stroke="#934122" stroke-width="2"/>`+t(267,77,o[1]?'x ≤ −1':'x < −1',{size:15});
   if(p>=2)s+=`<path d="M130 99H190" stroke="#7141bf" stroke-width="7"/><circle cx="130" cy="99" r="6" fill="white" stroke="#533193" stroke-width="3"/><circle cx="190" cy="99" r="6" fill="${o[1]?'#7141bf':'white'}" stroke="#533193" stroke-width="3"/>`;
   return svg('Числовая прямая. '+(p>=2?'Пересечение между минус двумя и минус единицей.':''),s);
  },report:(o,p)=>p>=2?'Пересечение: '+(o[1]?'(−2; −1]':'(−2; −1)')+'.':p?'Основание 0,5 меньше единицы, поэтому сравнение аргументов идёт в обратную сторону.':'Аргумент обязательно положительный.'
 },
 pyramidFoot106:{
  heading:'Опусти точку на основание',lead:'Проверь, куда попадёт вертикальная проекция. Важны обе координаты.',
  select:'Координаты вершины',options:[['S = (−1; 2; 4)',-1,2],['S = (0; 0; 4)',0,0],['S = (1; 0; 4)',1,0],['S = (1; 1; 4)',1,1]],
  prompt:'Где находится H?',choices:['Внутри','На стороне','В вершине','Вне основания'],key:o=>Math.abs(o[1])>1||Math.abs(o[2])>1?'Вне основания':Math.abs(o[1])===1&&Math.abs(o[2])===1?'В вершине':Math.abs(o[1])===1||Math.abs(o[2])===1?'На стороне':'Внутри',check:(s,n)=>s===n,
  hint:()=> 'Сравни и x, и y с промежутком от −1 до 1. Одной координаты на границе недостаточно.',
  labels:['Смотрим на вершину и квадрат','Двигаемся вертикально вниз','Проверяем координаты H'],
  draw:(o,p)=>{
   const P=(x,y,z=0)=>[222+48*x+34*y,105+19*x-14*y-16*z];
   const base=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],S=P(o[1],o[2],4),H=P(o[1],o[2]),a=P(o[1],o[2],4*(1-Math.min(1,p)));
   let s=`<polygon points="${base.join(' ')}" fill="#cfe7ff" stroke="#426b99" stroke-width="2.5"/>`;
   for(const v of base)s+=`<path d="M${S.join(' ')}L${v.join(' ')}" stroke="#809cb6" stroke-width="1.6" />`;
   if(p>0)s+=`<path d="M${S.join(' ')}V${a[1]}" stroke="#ab3e24" stroke-width="3" stroke-dasharray="5 4"/><circle cx="${a[0]}" cy="${a[1]}" r="6" fill="#ef865f"/>`;
   s+=`<circle cx="${S[0]}" cy="${S[1]}" r="5" fill="#293e89"/>`+t(S[0]+13,S[1]-5,'S',{size:14});
   if(p>=1)s+=t(H[0]+14,H[1]+7,'H',{size:15,fill:'#842a1a'});
   return svg('Квадрат в плоскости z=0, вершина S'+(p>=1?' и её вертикальная проекция H':''),s);
  },report:(o,p)=>p>=2?'H = ('+f(o[1])+'; '+f(o[2])+'; 0). Сравни обе координаты с диапазоном [−1; 1].':p?'Меняется только высота z.':'Основание: x и y от −1 до 1.'
 },
 inputOutput25:{
  heading:'Проведи данные через мини-программу',lead:'Предскажи строку вывода. Затем пошагово проведи код заказа от ввода до экрана.',
  select:'Код заказа (цена 12 ₸ за единицу)',options:[['03', '03'],['07','07'],['12','12']],
  prompt:'Какая строка появится?',key:o=>'Заказ '+o[1]+': '+Number(o[1])*12+' ₸',check:(s,n)=>norm(s)===norm(n),
  hint:()=> 'Для текста оставь исходную строку code. Преобразование int(code) нужно только для умножения.',
  labels:['Ввод: строка code','Вычисление: int(code) × 12','Вывод: исходный код и итог'],
  draw:(o,p)=>{
   let s=badge(19,29,123,44,'code = "'+o[1]+'"','#ddf5ff')+badge(160,29,117,44,p>=1?'total = '+Number(o[1])*12:'int(code) × 12','#e9e0ff')+badge(291,29,129,44,p>=2?'На экране':'print(…)','#d5f6ea');
   const x=72+134*Math.min(2,p);
   s+=`<path d="M72 98h310" stroke="#849bb0" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${x}" cy="98" r="9" fill="#ff9860" stroke="#9a411d" stroke-width="2"/>`;
   if(p>=2)s+=t(220,132,'Заказ '+o[1]+': '+Number(o[1])*12+' ₸',{size:22});
   return svg('Три шага: ввод, вычисление, вывод.',s);
  },report:(o,p)=>p>=2?'Вывод: Заказ '+o[1]+': '+Number(o[1])*12+' ₸.':p?'int(code) для вычисления: '+Number(o[1])+'. Исходная строка code не меняется.':'input() сохраняет строку, включая ведущий ноль.'
 }
};
function mount(k,hero){
 const m=versions[k];if(!m||!hero)return;
 const host=document.createElement('section');host.className='lm-panel';host.setAttribute('aria-label',m.heading);
 host.innerHTML=`<div class="lm-top"><div><p class="lv-label">Интерактивная анимация</p><h2>${html(m.heading)}</h2><p>${html(m.lead)}</p></div><label class="lm-case">${html(m.select)}<select data-lm="case">${m.options.map((o,i)=>`<option value="${i}">${html(o[0])}</option>`).join('')}</select></label></div><div class="lm-grid"><div class="lm-picture" data-lm="figure"></div><form class="lm-guess"><label>${html(m.prompt)}${m.choices?`<select data-lm="answer"><option value="">Выбери ответ</option>${m.choices.map(o=>`<option>${html(o)}</option>`).join('')}</select>`:`<input data-lm="answer" type="text" autocomplete="off" ${k==='inputOutput25'?'':'inputmode="decimal"'} maxlength="50">`}</label><button class="primary" type="submit">Проверить прогноз</button><p data-lm="feedback" role="status"></p></form></div><div class="lm-tools"><button type="button" data-lm="back" aria-label="Предыдущий шаг">← Шаг</button><button type="button" data-lm="next" aria-label="Следующий шаг">Шаг →</button><button type="button" data-lm="play">Воспроизвести</button><button type="button" data-lm="pause" disabled>Пауза</button><button type="button" data-lm="reset">Сначала</button><label class="lm-reduce"><input type="checkbox" data-lm="reduce"> Без плавного движения</label></div><p class="lm-step" data-lm="step" role="status"></p>`;
 hero.after(host);
 const el=id=>host.querySelector('[data-lm="'+id+'"]'), media=matchMedia('(prefers-reduced-motion: reduce)');
 let opt=m.options[0],phase=0,p=0,run=0,raf=0,last=null;
 el('reduce').checked=media.matches;
 function ticks(){
  el('step').textContent=(phase+1)+' из 3 · '+m.labels[phase]+'. '+m.report(opt,phase);
  el('back').disabled=phase===0;el('next').disabled=phase===2;el('pause').disabled=!run;
  el('play').disabled=!!run;
 }
 function repaint(){el('figure').innerHTML=m.draw(opt,p);}
 function pause(){if(raf)cancelAnimationFrame(raf);raf=0;run=0;last=null;el('pause').disabled=true;el('play').disabled=false;}
 function set(n){phase=n;p=n;ticks();repaint();}
 function clear(){pause();el('feedback').textContent='';delete el('feedback').dataset.ok;el('answer').value='';set(0);}
 function frame(now){
  if(!host.isConnected||host.hidden){pause();return}
  if(last!==null)p=Math.min(2,p+(now-last)/890);
  last=now;
  if(Math.floor(p)!==phase){phase=Math.floor(p);ticks()}
  repaint();
  if(p<2)raf=requestAnimationFrame(frame);else pause();
 }
 el('back').onclick=()=>{pause();set(Math.max(0,phase-1))};
 el('next').onclick=()=>{pause();set(Math.min(2,phase+1))};
 el('play').onclick=()=>{
  if(el('reduce').checked||media.matches){pause();set(phase===2?0:phase+1);return}
  if(p>=2)set(0);
  run=1;el('pause').disabled=false;el('play').disabled=true;last=null;raf=requestAnimationFrame(frame);
 };
 el('pause').onclick=pause;el('reset').onclick=clear;
 el('reduce').onchange=()=>{pause();set(phase);el('play').textContent=el('reduce').checked?'Следующий кадр':'Воспроизвести'};
 el('case').onchange=()=>{opt=m.options[Number(el('case').value)];clear()};
 el('answer').oninput=()=>{el('feedback').textContent='';delete el('feedback').dataset.ok};
 host.querySelector('form').onsubmit=e=>{
  e.preventDefault();pause();
  const val=el('answer').value;
  if(!val.trim()){el('feedback').textContent='Сначала введи или выбери прогноз.';return}
  const ok=m.check(val,m.key(opt),opt);
  el('feedback').dataset.ok=String(ok);
  el('feedback').textContent=ok?'Верно. Проверь по шагам или воспроизведи исследование.':m.hint(opt,val);
 };
 if(media.matches)el('play').textContent='Следующий кадр';
 set(0);
 return host;
}
globalThis.LessonMotion={mount,versions};
})();
