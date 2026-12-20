'use strict';
const OFFLINE=Boolean(globalThis.LAB_OFFLINE), LIVE='https://reyo-teacher.github.io/school-portal/';
const urlFor=p=>(OFFLINE?LIVE:'../')+p;
const $=(id)=>document.getElementById(id);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).toLowerCase().replaceAll('ё','е');
const mathText=s=>safe(s).replace(/(\d+)\/(\d+)/g,'<span class="frac" aria-label="$1 дробь $2"><span>$1</span><span>$2</span></span>');
function get(k,d){try{return JSON.parse(localStorage.getItem('school-lab-v1:'+k))??d}catch{return d}}
function put(k,v){try{localStorage.setItem('school-lab-v1:'+k,JSON.stringify(v));return true}catch{return false}}
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n}
function rat(n,d){if(d===0n)throw Error('Знаменатель не может быть нулём.');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]}
function parse(v){
 const s=String(v).trim().replace(/[−–]/g,'-').replace(/\s*\/\s*/g,'/');if(s.length>32)throw Error('Слишком длинная запись.');
 let m=s.match(/^([+-]?)(\d+)\s+(\d+)\/(\d+)$/);
 if(m){const [,sg,w,n,d]=m;return rat((sg==='-'?-1n:1n)*(BigInt(w)*BigInt(d)+BigInt(n)),BigInt(d))}
 m=s.match(/^([+-]?\d+)\/(\d+)$/);if(m)return rat(BigInt(m[1]),BigInt(m[2]));
 m=s.match(/^([+-]?)(\d+)[.,](\d+)$/);if(m)return rat((m[1]==='-'?-1n:1n)*BigInt(m[2]+m[3]),10n**BigInt(m[3].length));
 if(/^[+-]?\d+$/.test(s))return [BigInt(s),1n];
 throw Error('Введи число: например 2, 3/2 или 1 1/2.');
}
function eq(a,b){return a[0]*b[1]===a[1]*b[0]}
function div(a,b){if(b[0]===0n)throw Error('На ноль делить нельзя: размер порции должен быть больше нуля.');return rat(a[0]*b[1],a[1]*b[0])}
const ratText=([n,d])=>d===1n?String(n):n+'/'+d;
globalThis.PortalFraction={parse,div,eq,ratText};
// Stable legacy keys are retained for the v1 localStorage namespace.
const legacyKey=r=>r.g+'-'+r.n;
const labMeta={
 math:['Математика',5,2,[]], inf:['Информатика',6,2,[]],
 math5review:['Математика',5,2,[66,67,68,69,70,71,72,73]], emblem6:['Информатика',6,2,[16]],
 absolute6:['Математика',6,3,[]], pydiv6:['Информатика',6,3,[]],
 balance6:['Математика',6,3,[]], square7:['Алгебра',7,3,[]], secant7:['Геометрия',7,3,[]], complex11:['Алгебра',11,3,[]], cylinder11:['Геометрия',11,3,[]], primm6:['Информатика',6,3,[]],
 math6:['Математика',6,2,[]], py6:['Информатика',6,3,[]],
 alg7:['Алгебра',7,2,[]], geo7:['Геометрия',7,2,[]],
 alg11:['Алгебра',11,2,[]], geo11:['Геометрия',11,2,[]]
};
const topicLabels={
 review5:['Вспоминаем и повторяем','↺'],natural5:['Натуральные числа','123'],divisible5:['Делимость','÷'],introFractions5:['Устройство дроби','½'],fractions5:['Действия с дробями','×'],word5:['Текстовые задачи','?'],decimal5:['Десятичные дроби','0,1'],sets5:['Множества','∪'],pct5:['Проценты','%'],geo5:['Углы и многоугольники','∠'],charts5:['Диаграммы','▥'],solids5:['Развёртки и фигуры','◇'],assessment5:['Материалы к проверочным и разбору','✓'],
 it6:['Компьютерные системы','▤'],vector6:['Векторная графика','◈'],python6:['Python и алгоритмы','{ }'],present6:['Презентации и инфографика','▣'],
 ratio6:['Отношения, пропорции и величины','∶'],number6:['Рациональные числа','±'],equation6:['Выражения и уравнения','x'],ineq6:['Неравенства и промежутки','<'],point6:['Координаты и геометрия','⊕'],data6:['Статистика и вероятность','▥'],
 exp7:['Выражения и многочлены','x²'],identity7:['Формулы и разложение','±'],graph7:['Функции, графики и системы','↗'],data7:['Частоты и статистика','▥'],tri7:['Треугольники','△'],line7:['Прямые, отрезки и углы','∠'],circle7:['Окружности и построения','◯'],
 real11:['Степени и иррациональные выражения','√'],complex11:['Комплексные числа','i'],log11:['Показательные функции и логарифмы','log'],calc11:['Производная и интеграл','∫'],prob11:['Вероятность и статистика','▥'],space11:['Прямые, плоскости и сечения','∠'],poly11:['Многогранники и объёмы','◇'],rotation11:['Тела вращения','◯'],
 scale7:['Масштаб и измерения','↔'],measure7:['Приближения и погрешность','≈'],trig11:['Тригонометрия','∿'],
 other5:['Другие темы математики 5','·'],other6:['Другие темы математики 6','·'],other7:['Другие темы 7 класса','·'],other11:['Другие темы 11 класса','·']
};
const oldTopics={"math5":{"1":"review5","2":"review5","3":"review5","4":"natural5","5":"natural5","6":"natural5","7":"natural5","8":"natural5","9":"natural5","10":"natural5","11":"natural5","12":"natural5","13":"natural5","14":"natural5","15":"divisible5","16":"divisible5","17":"divisible5","18":"divisible5","19":"divisible5","20":"divisible5","21":"divisible5","22":"divisible5","23":"divisible5","24":"divisible5","25":"divisible5","26":"divisible5","27":"divisible5","28":"divisible5","29":"introFractions5","30":"introFractions5","31":"introFractions5","32":"introFractions5","33":"introFractions5","34":"introFractions5","35":"introFractions5","36":"introFractions5","37":"introFractions5","38":"assessment5","39":"introFractions5","40":"fractions5","41":"fractions5","42":"fractions5","43":"fractions5","44":"fractions5","45":"fractions5","46":"fractions5","47":"fractions5","48":"fractions5","49":"fractions5","50":"fractions5","51":"fractions5","52":"fractions5","53":"fractions5","54":"fractions5","55":"fractions5","56":"fractions5","57":"fractions5","58":"fractions5","59":"fractions5","60":"fractions5","61":"fractions5","62":"fractions5","63":"fractions5","64":"fractions5","65":"fractions5","66":"fractions5","67":"fractions5","68":"fractions5","69":"fractions5","70":"fractions5","71":"fractions5","72":"fractions5","73":"fractions5","74":"fractions5","75":"fractions5","76":"assessment5","77":"assessment5","78":"fractions5","79":"fractions5","80":"word5","81":"word5","82":"word5","83":"word5","84":"word5","85":"word5","86":"word5","87":"decimal5","88":"decimal5","89":"decimal5","90":"decimal5","91":"decimal5","92":"decimal5","93":"decimal5","94":"decimal5","95":"decimal5","96":"decimal5","97":"decimal5","98":"decimal5","99":"decimal5","100":"decimal5","101":"decimal5","102":"decimal5","103":"decimal5","104":"decimal5","105":"decimal5","106":"decimal5","107":"decimal5","108":"decimal5","109":"decimal5","110":"decimal5","111":"decimal5","112":"decimal5","113":"decimal5","114":"decimal5","115":"decimal5","116":"sets5","117":"sets5","118":"sets5","119":"sets5","120":"sets5","121":"sets5","122":"sets5","123":"sets5","124":"sets5","125":"sets5","126":"assessment5","127":"assessment5","128":"decimal5","129":"decimal5","130":"pct5","131":"pct5","132":"pct5","133":"pct5","134":"pct5","135":"pct5","136":"pct5","137":"pct5","138":"pct5","139":"pct5","140":"pct5","141":"pct5","142":"pct5","143":"geo5","144":"geo5","145":"geo5","146":"geo5","147":"geo5","148":"charts5","149":"charts5","150":"charts5","151":"charts5","152":"charts5","153":"charts5","154":"charts5","155":"charts5","156":"charts5","157":"solids5","158":"solids5","159":"solids5","160":"solids5","161":"solids5","162":"solids5","163":"charts5","164":"charts5","165":"assessment5","166":"assessment5","167":"review5","168":"review5","169":"review5","170":"review5"},"inf6":{"1":"it6","2":"it6","3":"it6","4":"it6","5":"it6","6":"it6","7":"it6","8":"it6","9":"vector6","10":"vector6","11":"vector6","12":"vector6","13":"vector6","14":"vector6","15":"vector6","16":"vector6","17":"python6","18":"python6","19":"python6","20":"python6","21":"python6","22":"python6","23":"python6","24":"python6","25":"python6","26":"python6","27":"present6","28":"present6","29":"present6","30":"present6","31":"present6","32":"present6","33":"present6"}};
const editorialTopics={
 naturalOrder95:'natural5',scale7:'scale7',parallel7:'line7',mentalForm7:'identity7',budgetIneq7:'exp7',
 fixRadical11:'real11',mixedOperations66:'fractions5',coordinatePoint70:'point6',
 wireBody72:'point6',vectorStep72:'point6',cubeVector73:'point6',statsValues78:'data6',
 averageSpeed78:'ratio6',enumeration78:'data6',circCompass81:'geo5',circleSector81:'geo5',
 chartRead82:'charts5',cutFold83:'solids5',realGraphs84:'point6',locus85:'circle7',
 solveSystem86:'equation6',combineSolids88:'poly11',harmonic89:'calc11',trigSlope91:'trig11',
 boundArea91:'calc11',sphereShell98:'point6',powerScale102:'scale7',sciNumbers103:'measure7',
 errorCalc103:'measure7',intParts108:'calc11',infoChart6:'present6',infoAnim6:'vector6'
};
const rules={
 math5:[
  ['sets5',/множеств|эйлер|венн|подмнож/],['pct5',/процент|скидк|из сотни/],['decimal5',/десятич|округл|запят|разряд|сотых/],['solids5',/разв[её]ртк|пространств|куб|параллелепипед/],['charts5',/диаграмм/],['geo5',/угол|углы|многоугольник|периметр|площадь/],['divisible5',/делимост|н[оо]д|нок|простые и состав|делител.*кратн/],['word5',/совместная работа|обратные задач|запас воды|текстов.*задач/],['fractions5',/(?:действ|слож|вычит|умнож|делен|размен|смешан).*дроб|дроб.*(?:действ|слож|вычит|умнож|делен)|взаимно обрат|дробь от числа|занимаем единицу/],['introFractions5',/дроб|координатный луч/],['natural5',/натуральн|нуль|числовое выражение/],['review5',/повторен|мониторинг/]
 ],
 inf6:[['vector6',/вектор|слои|группиров|эмблем|контур|анимаци|трансформац|растров/],['python6',/python|оператор|интерпретатор|строк[аиу]|код|алгоритм|цикл|перемен|программ|ввод|вывод|тестирован/],['present6',/слайд|диаграмм|инфографик|презентац|проект/],['it6',/.+/]],
 math6:[['ineq6',/неравенств|промежут/],['ratio6',/отношен|пропорц|масштаб|процент|величин|прямо.*обрат/],['point6',/координатн.*плоск|симметри|параллел|перпендикуляр|прямых|отрезк/],['data6',/данн|медиан|размах|частот|диаграмм|вероятност/],['equation6',/уравнен|выражен|формул|подобн|скоб|равенств|смета/],['number6',/рациональ|прямой|модул|чисел|числа|дроб|числов/]],
 alg7:[['data7',/частот|выборк|статист|наблюден|данн|медиан/],['graph7',/функц|график|систем|зависимост|обратная|модел.*задач/],['identity7',/тождеств|разлож|формул|квадрат.*(?:сумм|разност)|куб.*(?:сумм|разност)|быстрый счёт/],['exp7',/выражен|одночлен|многочлен|степен|дроб|уравнен/]],
 geo7:[['tri7',/треугольн|катет|гипотен|медиан|биссектрис|внешний угол|высот|стержня/],['circle7',/окружн|касательн|геометрические построен/],['line7',/прям|секущ|отрез|наклон|смежн|вертикальн|угол|углы|масштаб/]],
 alg11:[['complex11',/комплекс|сопряж|корн.*кратн|дискриминант|степен.*\bi\b|основная теорем/],['prob11',/вероят|выборк|данн|частот|случайн|статист|размещен|сочетани/],['calc11',/производн|интеграл|первообраз|дифференц/],['log11',/логариф|показательн|aˣ|экспонент/],['real11',/иррац|рациональн|степен|корн|радикал|област.*определ/]],
 geo11:[['rotation11',/цилиндр|конус|сфер|\bшар|тел.*вращен/],['poly11',/пирамид|призм|многогран|объ[её]м|разв[её]ртк|параллелепипед/],['space11',/прям|плоскост|сечен|вектор|угл|нормал|расстоян|прямоугольн.*координат/]]
};
function assignTopics(records){
 for(const x of records){
  const family=x.sid+x.g;
  const key=x.offline?null:oldTopics[family]?.[x.n];
  const hay=norm([x.t,...x.schoolTitles||[]].join(' '));
  x.topic=key||editorialTopics[x.lab]||(rules[family]||[]).find(([,r])=>r.test(hay))?.[0]||'other'+x.g;
 }
 const byId=new Map(records.map(x=>[x.id,x]));
 for(const x of records)if(x.pair&&byId.has(x.pair))x.topic=byId.get(x.pair).topic;
}

const subjectIds={'Математика':'math','Информатика':'inf','Алгебра':'alg','Геометрия':'geo'};
function phraseText(s){return norm(s).replace(/[^а-яa-z0-9]+/g,' ').trim()}
const isMath=s=>s==='math'||s==='alg'||s==='geo';
function searchIndex(rows,lessons){
 const originals=rows.map(r=>({...r,id:legacyKey(r),sid:subjectIds[r.s],nums:[r.n],offline:false,lab:''}));
 const extra=Object.fromEntries(Object.entries(lessons).flatMap(([id,d])=>{
  if(labMeta[id])return [];
  const m=(d.label||'').match(/^(Математика|Информатика|Алгебра(?: и начала анализа)?|Геометрия) · (\d+) класс · ([1-4]) четверть$/);
  return m?[[id,[m[1]==='Алгебра и начала анализа'?'Алгебра':m[1],+m[2],+m[3],[]]]]:[];
 }));
 const labs=Object.entries({...labMeta,...extra}).filter(([k])=>Object.hasOwn(lessons,k)).map(([k,[s,g,q,refs]])=>{
  const d=lessons[k],pair=d.legacy?originals.find(r=>r.u===d.legacy):null;
  return {id:'lab-'+k,s,sid:subjectIds[s],g,q,t:d.title,o:d.goal,schoolTitles:d.schoolTitles||[],aliases:d.aliases||[],nums:pair?[pair.n]:refs,ktpNums:(d.ktpNumbers||[]).filter(n=>Number.isSafeInteger(n)&&n>0),refs,n:pair?.n,offline:true,lab:k,pair:pair?.id};
 });
 assignTopics([...labs,...originals]);
 return {all:[...labs,...originals],byId:new Map([...labs,...originals].map(r=>[r.id,r]))};
}
function lessonTokens(s){return norm(s).match(/[а-яa-z]+|\d+(?:\.\d+)*/giu)||[]}
function lessonStem(w){
 // Light Russian inflection handling; it is deliberately not a fuzzy similarity score.
 if(!/^[а-я]{4,}$/.test(w))return w;
 const first=w.match(/[аеиоуыэюя]/);if(!first)return w;
 const cut=first.index+1,base=w.slice(0,cut);
 const tail=w.slice(cut).replace(/(?:иями|ями|ами|ого|его|ому|ему|ыми|ими|ое|ее|ая|яя|ые|ие|ый|ий|ой|ую|юю|ых|их|ым|им|ам|ям|ах|ях|ом|ем|ев|ов|ию|ий|ия|ья|а|я|ы|и|е|о|у|ю)$/u,'');
 const stem=base+tail;return stem.length>=3?stem:w;
}
const searchLexicon=new WeakMap();
function lessonLexicon(r){
 let x=searchLexicon.get(r);if(x)return x;
 const title=[r.t,...(r.schoolTitles||[]),...(r.aliases||[])].join(' ');
 const raw=norm([title,r.o,r.s,isMath(r.sid)?'математика':'',r.sid==='inf'?'информатика и ИИ':''].join(' '));
 x={tokens:lessonTokens(raw),words:new Set(lessonTokens(raw).map(lessonStem)),titles:lessonTokens(title),titleStems:new Set(lessonTokens(title).map(lessonStem)),slopes:/(?:^|[^а-я])сло(?:и|ев|ями|ям|е|я)(?:$|[^а-я])/u.test(norm(title))};
 searchLexicon.set(r,x);return x;
}
function findLessons(all,{input='',sub='',gr='',qu='',topic='',only=false,favorites=new Set()}={}){
 input=norm(input).replace(/[\u2010-\u2015\u2212]/gu,'-').trim();
 const typedGrade=input.match(/(?:^|\s)(\d{1,2})\s*(?:-й\s*)?класс(?:а|е)?(?=\s|$)/);
 const typedQuarter=input.match(/(?:^|\s)([1-4])\s*(?:-я\s*)?четверт[ьи](?=\s|$)/);
 for(const m of [typedGrade,typedQuarter])if(m)input=input.replace(m[0],' ');
 const words=lessonTokens(input), onlyNumbers=words.filter(w=>/^\d/u.test(w));
 const scope=all.filter(r=>(!topic||r.topic===topic)&&(!only||favorites.has(r.id))&&(!sub||sub===r.sid||(sub==='math'&&isMath(r.sid)))&&(!gr||+gr===r.g)&&(!qu||+qu===r.q)&&(!typedGrade||+typedGrade[1]===r.g)&&(!typedQuarter||+typedQuarter[1]===r.q));
 const eligible=new Map(scope.map(r=>[r.id,r])),partners=new Map();
 // Only the explicit, confirmed legacy URL links the title sets in both directions.
 for(const r of scope)if(r.pair&&eligible.has(r.pair)){
   const other=eligible.get(r.pair);
   if(r.sid===other.sid&&r.g===other.g){
     if(!partners.has(r.id))partners.set(r.id,[]);
     if(!partners.has(other.id))partners.set(other.id,[]);
     partners.get(r.id).push(other);partners.get(other.id).push(r);
   }
 }
 const hasWord=(r,w)=>{
  if(/^\d+$/u.test(w))return r.nums.includes(+w)||(r.ktpNums||[]).includes(+w);
  if(/^\d+(?:\.\d+)+$/u.test(w))return (r.o?.match(/\d+(?:\.\d+)+/gu)||[]).includes(w);
  const x=lessonLexicon(r);
  if(/^сло(?:и|ев|ями|ям|е|я)$/u.test(w))return x.slopes;
  return x.words.has(lessonStem(w))||x.tokens.some(t=>t.startsWith(w));
 };
 const peerWords=words.filter(w=>!/^\d/u.test(w));
 const compatible=scope.filter(r=>onlyNumbers.every(w=>hasWord(r,w)));
 const anyVersion=(r,match)=>[r,...(partners.get(r.id)||[])].some(v=>peerWords.every(w=>match(v,w)));
 const byTitle=peerWords.length>1?compatible.filter(r=>anyVersion(r,(v,w)=>{
   const x=lessonLexicon(v);
   if(/^сло(?:и|ев|ями|ям|е|я)$/u.test(w))return x.slopes;
   return x.titleStems.has(lessonStem(w))||x.titles.some(t=>t.startsWith(w));
 })):null;
 const found=byTitle?.length?byTitle:compatible.filter(r=>anyVersion(r,hasWord));
 const foundById=new Map(found.map(r=>[r.id,r])),paired=new Set(found.filter(r=>r.pair&&foundById.has(r.pair)).map(r=>r.pair));
 return {offline:found.filter(r=>r.offline).length,legacy:found.filter(r=>!r.offline).length,groups:found.filter(r=>!paired.has(r.id)).map(r=>r.pair&&foundById.has(r.pair)?[r,foundById.get(r.pair)]:[r])};
}
// Editorial thematic links are deliberately separate from the lesson index and from number matching.
const CATALOG_PRACTICE={
 'math:5:112':['fractionSteps5'],
 'math:5:113':['fractionSteps5']
};
function relatedPractice(group,byId,exactLabIds){
 const keys=new Set(group.filter(r=>!r.offline).flatMap(r=>CATALOG_PRACTICE[r.sid+':'+r.g+':'+r.n]||[]));
 return [...keys].map(k=>byId.get('lab-'+k)).filter(r=>r&&!exactLabIds.has(r.id));
}
globalThis.PortalSearch={searchIndex,findLessons,relatedPractice};
if(typeof document!=='undefined'){
 const catalog=$('catalog'),lesson=$('lesson'),pack=$('printpack'), rows=globalThis.LAB_INDEX, lessons=globalThis.LAB_LESSONS;
 const series=globalThis.SERIES_LESSONS||{}; Object.assign(lessons,series);
 const {all,byId}=searchIndex(rows,lessons);
 let liveSearch=new URLSearchParams(location.search);
 const paramsNow=()=>new URLSearchParams(liveSearch);
 const navURL=(sp,hash='')=>'?'+sp.toString()+hash;
 const catalogURL=()=>{const sp=paramsNow();sp.delete('lesson');sp.delete('stage');return navURL(sp,'#find')};
 const lessonURL=(k,stage)=>{const sp=paramsNow();sp.set('lesson',k);if(stage)sp.set('stage',stage);else sp.delete('stage');return navURL(sp)};
 $('catalogSize').textContent=rows.length+' материалов прежнего каталога и '+(all.length-rows.length)+' автономных занятий.';
 const quickOpen=()=>{const k=$('quickPick').value;if(Object.hasOwn(lessons,k))route(k,'quickGo');else $('quickPick').focus()};
 $('quickGo').onclick=quickOpen;
 $('quickLesson').onsubmit=e=>{e.preventDefault();quickOpen()};
 const plan=[['Разминка',5],['Исследование',11],['Разбор',8],['Практика',15],['Выходной билет',5],['Домашнее задание',1]];
 const shareStages=new Map([[0,'warmup'],[1,'explore'],[3,'practice'],[4,'exit'],[5,'homework']]);
 const incomingStage=()=>{
  const stage=paramsNow().get('stage');
  if(stage)return [...shareStages].find(([,key])=>key===stage)?.[0]??0;
  return lesson.dataset.lvOpenModel==='true'?1:0;
 };
 const cleanStageURL=()=>LIVE+'lesson-lab/?'+new URLSearchParams({lesson:current,stage:shareStages.get(step)});
 function mountStageSharing(){
  const wrap=document.createElement('div');
  wrap.className='stage-share';
  wrap.innerHTML='<button id="stageLink" type="button" aria-expanded="false" aria-controls="stageSharePanel">Ссылка на этап</button><div id="stageSharePanel" hidden><p id="stageShareStatus" role="status"></p><label for="stageShareURL">Публичная ссылка на этот этап</label><input id="stageShareURL" type="url" readonly autocomplete="off" spellcheck="false"><button id="stageShareCopy" type="button">Скопировать</button></div>';
  $('stepChoice').after(wrap);
  const link=$('stageLink'),panel=$('stageSharePanel'),field=$('stageShareURL');
  link.onclick=()=>{
   const open=panel.hidden;panel.hidden=!open;link.setAttribute('aria-expanded',String(open));
   if(open){field.value=cleanStageURL();$('stageShareStatus').textContent='Откроет этот этап на сайте. Ссылку можно отправить вручную.';field.focus();field.select();}
  };
  $('stageShareCopy').onclick=async()=>{
   const value=field.value,status=$('stageShareStatus');
   try{await navigator.clipboard.writeText(value);if(!panel.hidden&&field.value===value)status.textContent='Ссылка скопирована.'}
   catch{if(!panel.hidden&&field.value===value){field.focus();field.select();status.textContent='Автокопирование недоступно. Скопируйте выделенную ссылку вручную (Ctrl/Cmd+C или меню телефона).'}}
  };
 }
 let sphereLayout=null;
 let favorites=new Set(get('favorites',[])), only=false, limit=20, current='', step=0, board=false, interval, seconds=0, timerEnd=0;
 document.querySelectorAll('[data-portal]').forEach(a=>a.href=urlFor('index.html'));
 function report(el,text,ok){el.textContent=text;if(ok===undefined)delete el.dataset.ok;else el.dataset.ok=ok}
 document.querySelectorAll('[data-subject-home]').forEach(a=>a.href=urlFor(a.dataset.subjectHome+'.html'));
 function selection(r){return r.offline?{t:r.t,lab:r.lab}:{t:r.t,u:r.u}}
 function showPrefs(){
  const sp=paramsNow();
  for(const [id,param] of [['subject','subject'],['grade','grade'],['quarter','quarter']])$(id).value=Array.from($(id).options).some(o=>o.value===sp.get(param))?sp.get(param):'';
  $('query').value=sp.get('q')||'';
  for(const key of ['video','motion'])$('media-'+key).setAttribute('aria-pressed',String(sp.get(key)==='1'));
  only=sp.get('fav')==='1';$('onlyfav').setAttribute('aria-pressed',only);
 }
 function savePrefs(){
  const sp=paramsNow();
  for(const [id,param] of [['query','q'],['subject','subject'],['grade','grade'],['quarter','quarter']]){
   const value=$(id).value.trim();if(value)sp.set(param,value);else sp.delete(param);
  }
  for(const key of ['video','motion']){if($('media-'+key).getAttribute('aria-pressed')==='true')sp.set(key,'1');else sp.delete(key)}
  if(only)sp.set('fav','1');else sp.delete('fav');
  liveSearch=sp;try{history.replaceState({...history.state,labScroll:0,labLimit:limit},'',navURL(sp,location.hash))}catch{}
 }
 function recents(){
  const last=get('last',null),today=get('today',null);
  const matching=new Set(filtered().groups.flat().map(r=>r.id));
  const byURL=new Map(all.filter(r=>r.u).map(r=>[r.u,r.id]));
  for(const [id,x,title] of [['recent',last,'Последний урок'],['today',today,'Выбран на сегодня']]){
   const p=$(id),z=x?.lab&&Object.hasOwn(lessons,x.lab);
   if(!x||!matching.has(z?'lab-'+x.lab:byURL.get(x.u))){p.hidden=true;continue}
   const href=z?lessonURL(x.lab):urlFor(x.u);
   p.hidden=false;p.innerHTML=safe(title)+': <a href="'+safe(href)+'" '+(z?'data-open="'+x.lab+'"':'')+'>'+safe(x.t)+'</a>';
   if(id==='today')p.innerHTML+=' <button type="button" id="clearToday">Убрать выбор</button>';
  }
 }
 const activeTopic=()=>Object.hasOwn(topicLabels,liveSearch.get('topic'))?liveSearch.get('topic'):'';
 function filtered(){return matchingMedia(findLessons(all,{input:$('query').value,sub:$('subject').value,gr:$('grade').value,qu:$('quarter').value,topic:activeTopic(),only,favorites}));}
 function stampCatalog(){
  const g=$('grade').value,sub=$('subject').value,q=$('quarter').value,topic=activeTopic();
  const v=globalThis.LessonVisual;
  const theme=v.scene(g,sub),marker=g&&['5','6','7','11'].includes(g)?g:'0';
  $('find').dataset.lvGrade=marker;
  $('lvKicker').textContent=theme.tag;
  $('findTitle').textContent=g&&marker!=='0'?theme.name:'Поиск по урокам';
  $('lvDesc').textContent=theme.desc;$('lvArt').innerHTML=v.art(marker,sub);
  const scope=all.filter(x=>(!sub||sub===x.sid||(sub==='math'&&isMath(x.sid)))&&(!q||q===String(x.q)));
  const gradeOptions=[...new Set(scope.map(x=>x.g))].sort((a,b)=>a-b);
  $('lvGrades').innerHTML=gradeOptions.map(n=>'<button type="button" data-lv-class="'+n+'" aria-pressed="'+(String(n)===g)+'">'+n+' класс</button>').join('');
  const groupBy={};
  if(g)for(const x of scope){if(String(x.g)!==g)continue;const a=groupBy[x.topic]||=( [0,0] );a[x.offline?1:0]++}
  const classes=$('lvTopics');classes.hidden=!g||!Object.keys(groupBy).length;
  $('lvTopicTitle').textContent='Разделы класса · '+Object.keys(groupBy).length;
  $('lvTopicGrid').innerHTML=Object.entries(topicLabels).filter(([k])=>groupBy[k]).map(([k,[title,icon]])=>{
   const [old,local]=groupBy[k];
   return '<button type="button" data-lv-topic="'+k+'" aria-pressed="'+(topic===k)+'"><span class="lv-topicicon" aria-hidden="true">'+safe(icon)+'</span><span class="lv-topicname">'+safe(title)+'<small class="lv-count">'+(old?'Каталог '+old:'')+(old&&local?' · ':'')+(local?'Без сети '+local:'')+'</small></span></button>';
  }).join('');
  $('lvTopicReset').hidden=!topic;
  const subname=$('subject').selectedOptions[0]?.textContent||'';
  $('lvPath').textContent=[sub?subname:'Все предметы',g?g+' класс':'Все классы',topic?topicLabels[topic][0]:null,q?q+' четверть':null].filter(Boolean).join(' → ');
  classes.open=!(topic||$('query').value.trim());
  if(topic)$('lvTopicTitle').textContent='Раздел: '+topicLabels[topic][0]+' · сменить';
  if(activeMedia().length)$('lvTopicTitle').textContent+=' · числа до фильтра';
 }
 function pickTopic(key){
  if(key&&(!Object.hasOwn(topicLabels,key)||!$('grade').value))return;
  if(key)liveSearch.set('topic',key);else liveSearch.delete('topic');
  refreshSearch();
 }
 const publicVideos={
  secant7:{slug:'secant-turn-7',len:'23 с',pause:6,title:'Углы у секущей: наклон и положение',steps:['У двух горизонтальных прямых секущая вертикальна. Отметь верхний правый угол в каждом пересечении: оба по 90°.','Поверни нижнюю прямую на 20° по часовой стрелке. Предскажи величину нижнего отмеченного угла и название пары.','Нижний отмеченный угол становится 110°. Углы остались соответственными, но теперь прямые не параллельны и углы не равны.']},
  complexMul11:{slug:'complex-i-turn-11',len:'23 с',pause:6,title:'Умножаем на i: поворот на четверть оборота',steps:['Отметь z = 3 + 2i, то есть точку (3; 2). Предскажи, в какую точку она перейдёт при умножении на i.','Раскрой произведение: (3 + 2i)i = 3i + 2i² = −2 + 3i. Новая точка: (−2; 3).','Проверь направление: (+3; +2) повернулось на 90° против часовой стрелки, длина вектора не изменилась.']},
  flowScheme6:{slug:'library-branch-6',len:'23 с',pause:6,title:'Ветвление: есть ли книга на полке?',steps:['На полке 0 книг. В ромбе схемы проверяем условие «Экземпляров ≥ 1?». Предскажи, к какому действию приведёт стрелка.','Ноль не проходит условие: идём по стрелке «нет» и ставим заявку в очередь. Вторая ветка не выполняется.','Измени число экземпляров на 1. Это граница условия: 1 ≥ 1 верно, поэтому выполняется только «Выдать книгу».']},
  rationalMoves99:{slug:'subtract-numberline-6',len:'23 с',pause:6,title:'Робот на оси: вычитаем отрицательное',steps:['Поставь робота на 0 и первым шагом передвинь его к −2. Предскажи направление второго шага для −2 − (−3).','Вычесть −3 — то же, что прибавить +3. Робот идёт на 3 деления вправо, а не влево.','От −2 пройди через −1 и 0 до 1. Проверь обратным действием: 1 + (−3) = −2.']},
  radSub11:{slug:'radical-substitution-11',len:'23 с',pause:6,title:'Почему отрицательный t надо отбросить',steps:['В уравнении x − √x − 6 = 0 положи t = √x. Получаем t² − t − 6 = 0, откуда t = −2 или t = 3. Какое значение проходит?','По определению √x ≥ 0. Отбрось −2, сохрани 3 и вычисли x = 3² = 9.','Проверь исходное уравнение: 9 − √9 − 6 = 0. Если вместо этого взять x = 4 из t = −2, то 4 − √4 − 6 = −4, не ноль.']},
  interval6:{slug:'interval-runner-6',len:'23 с',pause:6,title:'Бегунок и открытая граница',steps:['Поставь бегунок в x = 3 для [−2; 3). Спрогнозируй, входит ли точка, прежде чем идти дальше.','Круглая скобка справа и пустой кружок исключают x = 3. Точка x = 1 между концами входит.','Выбери [−2; 3] с той же точкой x = 3. Теперь правая скобка квадратная, кружок закрашен: точка входит.']},
  exterior7:{slug:'exterior-angle-7',len:'23 с',pause:6,title:'Два дальних угла в одном внешнем',steps:['Возьми A = 45°, B = 55°. Продли BC за C. Предскажи внешний угол между CA и продолжением BC.','Перенеси сектора A и B к вершине C. Вместе они дают 45° + 55° = 100°.','Проверь другим способом: внутренний угол C = 80°. Смежные углы дают 180°, поэтому внешний угол равен 100°.']},
  planeSphere11:{slug:'plane-sphere-11',len:'24 с',title:'Сечение сферы: окружность, касание, нет пересечения',steps:['Возьми R = 5 и d = 3. Радиус сечения: r² = 25 − 9 = 16, то есть r = 4.','Выбери d = 4 и сначала предскажи радиус. Затем проверь: r² = 25 − 16 = 9, значит r = 3. В подробной модели сравни высоты z = 4 и z = −4: расстояние d = |z| одинаковое.','Сравни два случая. При d = 5 плоскость касается сферы в одной точке. При d = 6 общих точек нет.']},
  lineGraph57:{slug:'line-graph-57',len:'24 с',title:'Как k и b меняют прямую',steps:['При b = 0 измените k: сначала 1, затем 2, затем −2. Меняется наклон; все три прямые проходят через начало координат.','При k = −2, b = 0 и x = 3 получаем y = (−2) × 3 = −6.','Поднимите b от 0 до 3, не меняя k. Прямая параллельно сдвинется вверх; при том же x = 3 получим y = −3.']},
  math5review:{slug:'math5review',len:'25 с',title:'Порции и остаток: 7/8 л по 1/4 л',steps:['Перепиши размер порции в тех же долях: 1/4 л = 2/8 л.','В 7/8 л выдели по две восьмых подряд, пока хватает на полный стакан.','Три стакана полны, осталась 1/8 л. Проверь: 3 × 1/4 + 1/8 = 7/8.']},
  inputOutput25:{slug:'input-output-25',len:'23 с',title:'Как Python сохраняет ведущий ноль',steps:['Введите 07. input() сохраняет строку code = "07".','Для расчёта преобразуйте копию: int(code) × 12 = 7 × 12 = 84.','В f-строку подставьте исходный code для подписи и число total для цены: «Заказ 07: 84 ₸».']}
 };
 const percentVideo={slug:'pct-grid-77',steps:['Возьми сетку из 100 клеток и закрась 25. Спрогнозируй, какая это часть целого.','Раздели сетку на четыре равных квадрата по 25 клеток. Закрашен один из четырёх: 25% = 25/100 = 0,25 = 1/4.','Проверь себя: закрась 30 клеток и объясни, почему 30% = 30/100 = 3/10.']};
 const videoIn=k=>k==='pctGrid77'||k==='percent5'?percentVideo:publicVideos[k];
 const motionIn=k=>Object.hasOwn(globalThis.LessonMotion?.versions||{},k);
 const uniqueVideoCounts=new Map();
 for(const r of all){const clip=videoIn(r.lab);if(clip)uniqueVideoCounts.set(clip.slug,(uniqueVideoCounts.get(clip.slug)||0)+1)}
 const activeMedia=()=>['video','motion'].filter(key=>$('media-'+key).getAttribute('aria-pressed')==='true');
 function matchingMedia(result){
  const filter=activeMedia();if(!filter.length)return result;
  const groups=result.groups.filter(group=>group.some(r=>filter.every(f=>f==='video'?!!videoIn(r.lab):motionIn(r.lab))));
  const records=groups.flat();
  return {groups,offline:records.filter(r=>r.offline).length,legacy:records.filter(r=>!r.offline).length};
 }
 function lessonMediaBadges(k){
  const clip=videoIn(k), animated=motionIn(k);
  if(!clip&&!animated)return '';
  const shared=clip&&uniqueVideoCounts.get(clip.slug)>1;
  return '<p class="media-badges">'+(clip?'<span>'+(OFFLINE?'Шаги вместо видео':'Видео')+(shared?' · общее':'')+'</span>':'')+(animated?'<span>Мини-исследование</span>':'')+'</p>';
 }
 function attachStudyVideo(k,near){
  const v=publicVideos[k];if(!v||!near)return;
  const box=document.createElement('details');box.className='lm-video';
  const summary=document.createElement('summary');summary.textContent=(OFFLINE?'Шаги без сети · ':'Видео · '+v.len+' · ')+v.title;box.append(summary);
  near.after(box);
  const note=document.createElement('p');note.textContent=OFFLINE?'Видео требует сеть. Ниже тот же пример по шагам; интерактив работает без сети.':'Оригинальный немой ролик. В плеере можно включить русские субтитры.';box.append(note);
  const list=document.createElement('details');const heading=document.createElement('summary');heading.textContent='Тот же пример текстом, по шагам';list.append(heading);
  const ol=document.createElement('ol');for(const s of v.steps){const li=document.createElement('li');li.textContent=s;ol.append(li)}list.append(ol);box.append(list);
  if(OFFLINE){list.open=true;return box}
  function init(){
   if(!box.open)return;
   box.removeEventListener('toggle',init);
   const player=document.createElement('video');
   player.controls=true;player.preload='metadata';player.playsInline=true;player.width=640;player.height=360;
   player.setAttribute('aria-label','Видео: '+v.title);
   const video=document.createElement('source');video.src='visual-media/'+v.slug+'.mp4';video.type='video/mp4';player.append(video);
   const track=document.createElement('track');track.src='visual-media/'+v.slug+'.vtt';track.kind='captions';track.srclang='ru';track.label='Русские субтитры';track.default=true;player.append(track);
   note.after(player);
   if(v.pause){
    let stopped=false;
    const resume=document.createElement('button');resume.type='button';resume.className='button';resume.hidden=true;resume.textContent='Продолжить после прогноза';
    const prompt=document.createElement('p');prompt.setAttribute('role','status');resume.after(prompt);player.after(resume,prompt);
    resume.onclick=()=>{resume.hidden=true;prompt.textContent='';player.play().catch(()=>{prompt.textContent='Нажми кнопку воспроизведения в плеере.'})};
    player.addEventListener('timeupdate',()=>{
     if(player.currentTime<v.pause-1){stopped=false;resume.hidden=true;prompt.textContent=''}
     if(!stopped&&!player.paused&&player.currentTime>=v.pause&&player.currentTime<v.pause+1.2){stopped=true;player.pause();resume.hidden=false;prompt.textContent='Пауза для прогноза. Обсуди ответ и продолжи ролик.'}
    });
    player.addEventListener('play',()=>{resume.hidden=true;prompt.textContent=''});
   }
   box.addEventListener('toggle',()=>{if(!box.open)player.pause()});
  }
  box.addEventListener('toggle',init);
  return box;
 }

 function compactControls(){
  const nav=lesson.querySelector('nav[aria-label="Режим урока"]');
  if(!nav)return;
  nav.classList.add('lv-compact-nav');
  const menu=document.createElement('details');menu.className='lv-menu';
  const summary=document.createElement('summary');summary.textContent='Инструменты';
  const wrap=document.createElement('div');wrap.className='lv-menu-items';
  for(const el of Array.from(nav.children)){
   if(el.id!=='board'&&!el.hasAttribute('data-catalog'))wrap.append(el);
  }
  const timer=$('clock')?.closest('.row');if(timer){timer.setAttribute('aria-label','Таймер этапа');wrap.append(timer);}
  menu.append(summary,wrap);nav.append(menu);
 }
 function pctLink(model){
  const slot=document.createElement('div');slot.className='pct-media';
  if(OFFLINE){
   const b=document.createElement('button');b.type='button';b.className='button';b.textContent='Тренировка процентов без сети →';
   b.onclick=()=>showStep(1);slot.append(b);
   const guide=document.createElement('details');const title=document.createElement('summary');title.textContent='Шаги вместо видео';guide.append(title);
   const list=document.createElement('ol');for(const step of percentVideo.steps){const li=document.createElement('li');li.textContent=step;list.append(li)}guide.append(list);slot.append(guide);
  }else{
   const a=document.createElement('a');a.className='button lv-action-link';a.href='./visual-media/pct-grid-77.html';
   a.target='_blank';a.rel='noopener';a.textContent='Видео и тренировка · 24 с';slot.append(a);
  }
  const top=model.querySelector('.lm-top>div');
  if(top)top.append(slot);else{slot.classList.add('pct-media-standalone');model.after(slot)}
  return slot;
 }
 function decorateLesson(k){
  const record=byId.get('lab-'+k),ill=globalThis.LessonVisual;
  if(!record||!ill)return;
  const hero=lesson.querySelector('header.hero'),g=String(record.g),desc=hero.querySelector('.kicker');
  lesson.dataset.lvGrade=g;hero.dataset.lvGrade=g;
  const copy=document.createElement('div');copy.className='lv-hero-copy';
  const goal=hero.querySelector('p:not(.kicker)');
  if(goal){
   const more=document.createElement('details');more.className='lv-goal';const cap=document.createElement('summary');cap.textContent='Цель урока';
   goal.before(more);more.append(cap,goal);
  }
  if(desc&&topicLabels[record.topic])desc.textContent=record.g+' класс · '+topicLabels[record.topic][0];
  while(hero.firstChild)copy.append(hero.firstChild);
  hero.append(copy);hero.insertAdjacentHTML('beforeend',ill.art(g,record.sid));
  const button=document.createElement('button');button.className='lv-first primary';button.type='button';button.textContent='К исследованию →';
  button.onclick=()=>showStep(1);copy.append(button);
  compactControls();
  const n=lesson.querySelector('nav[aria-label="Режим урока"]')||hero;
  const model=globalThis.LessonMotion?.mount(k,n);
  if(model){model.hidden=step>1;if(k==='pctGrid77')pctLink(model);button.remove();}
  else{
   const explore=$('stage1'); if(explore){
    // The lesson's own model stays inside its original stage; its DOM, listeners
    // and form state are not cloned or reinitialized. Only its position changes.
    n.after(explore);lesson.dataset.lvOpenModel='true';explore.classList.add('lv-front-study');
    if(k==='percent5')pctLink(n).hidden=step>1;
    const context=explore.querySelector(':scope > p:not(.kicker):not(.muted)');
    if(context){
     context.classList.add('lv-intro');
     const text=context.textContent.trim(),short=text.match(/^(.{24,152}?[.!?])(?:\s|$)/u)?.[1];
     if(text.length>135){
      const details=document.createElement('details');details.className='lv-context';
      const sum=document.createElement('summary');sum.textContent='Условие целиком';
      if(short){const bite=document.createElement('p');bite.className='lv-intro';bite.textContent=short;context.before(bite);}
      context.before(details);details.append(sum,context);
     }
    }
   }
  }
  const clip=attachStudyVideo(k,model);if(clip)clip.hidden=step>1;
  if(k==='planeSphere11'){
   lesson.setAttribute('data-sphere-board','');
   const scene=$('stage1'), steps=lesson.querySelector('.steps');
   const sceneHome=document.createComment('sphere-scene'), stepsHome=document.createComment('sphere-steps');
   scene.before(sceneHome);steps.before(stepsHome);
   const sync=()=>{
    if(board&&step===1){
     if(scene.previousElementSibling!==n)n.after(scene,steps);
    }else{
     if(stepsHome.nextSibling!==steps)stepsHome.after(steps);
     if(sceneHome.nextSibling!==scene)sceneHome.after(scene);
    }
   };
   sphereLayout=sync;
  }
 }
 function renderSearch(){
  stampCatalog();
  const {legacy,offline,groups}=filtered(), previous=$('quickPick').value;
  const exactLabIds=new Set(groups.flat().filter(r=>r.offline).map(r=>r.id));
  $('quickPick').innerHTML='<option value="">Выберите урок</option>'+groups.flat().filter(r=>r.offline).map(r=>'<option value="'+r.lab+'">'+safe(lessons[r.lab].label+' · '+r.t)+'</option>').join('');
  if(Array.from($('quickPick').options).some(o=>o.value===previous))$('quickPick').value=previous;
  $('quickGo').disabled=!offline;
  $('count').textContent='Каталог: '+legacy+' из '+rows.length+' · Без сети: '+offline+' из '+(all.length-rows.length)+' · Карточек: '+groups.length+(groups.length>limit?' (видно '+limit+')':'');
  const mediaRecords=groups.flat(),clips=new Set(mediaRecords.map(r=>videoIn(r.lab)?.slug).filter(Boolean));
  const videoLessons=mediaRecords.filter(r=>videoIn(r.lab)).length, minis=mediaRecords.filter(r=>motionIn(r.lab)).length;
  $('mediaCount').textContent=(OFFLINE?'Роликов в этой выдаче (доступны шаги): ':'Уникальных роликов: ')+clips.size+' · Уроков с '+(OFFLINE?'шагами вместо видео':'видео')+': '+videoLessons+' · Авторских мини-исследований: '+minis+'.';
  const pairs=groups.filter(gr=>gr.length>1).length;
  $('countHelp').textContent=pairs?'Один и тот же урок в двух версиях — одна карточка. Прежняя версия считается в «Каталоге», автономная — в «Без сети». Пар в этой выдаче: '+pairs+'.':'';
  $('countHelp').hidden=!pairs;

  const wantedSubject=$('subject').value,wantedGrade=$('grade').value;
  const hasGrade=all.some(r=>(!wantedGrade||+wantedGrade===r.g)&&(!wantedSubject||wantedSubject===r.sid||(wantedSubject==='math'&&isMath(r.sid))));
  const noResults=hasGrade&&activeMedia().length?'Нет уроков с выбранным видом демонстрации при этих условиях. Отключите «'+activeMedia().map(k=>k==='video'?(OFFLINE?'Шаги вместо видео':'С видео'):'С анимацией').join('» или «')+'» или сбросьте фильтры.':hasGrade?'Нет совпадений. Попробуйте другой запрос или сбросьте фильтры.':'В этом классе для выбранного предмета материалы пока не опубликованы. Выберите другой класс или сбросьте фильтры.';
  $('results').innerHTML=groups.length?groups.slice(0,limit).map(group=>{
   const r=group[0], refs=[...new Set([...(r.ktpNums||[]),...(r.refs||[]),...(r.n?[r.n]:[])])].sort((a,b)=>a-b);
   const input=$('query').value.trim(), exact=input.match(/(?:^|\s)№\s*(\d+)(?![\d.])/u)||input.match(/^(\d+)$/);
   const picked=exact&&refs.includes(+exact[1])?+exact[1]:null;
   const label=r.s+' · '+r.g+' класс · '+r.q+' четверть'+(refs.length?' · № '+(picked??refs.join(', ')):'');
   const shared= r.offline&&refs.length>1?' <p class="muted">Общий модуль для номеров: '+safe(refs.map(n=>'№ '+n).join(', '))+'</p>':'';
   return '<article class="result"><div class="result-main"><h3>'+safe(r.t)+'</h3>'+lessonMediaBadges(r.lab)+(r.schoolTitles?.[0]&&norm(r.schoolTitles[0])!==norm(r.t)?'<p class="muted">Тема КТП: '+safe(r.schoolTitles[0])+'</p>':'')+'<p class="muted">'+safe(label)+'</p>'+shared+'<p class="muted result-goal">'+safe(r.o||'Код цели не указан')+'</p>'+group.map(v=>{
    const name=v.offline?'Открыть автономный урок'+(refs.length===1?' № '+refs[0]:''):group.length===2?'Открыть прежний урок № '+v.n:'Открыть урок № '+v.n;
    const nav=v.offline?'data-open="'+v.lab+'"':'data-legacy="'+v.id+'"';
    const desc=v.t+' · '+v.g+' класс · '+(v.offline?'автономная версия':'прежний каталог, № '+v.n);
    const star=favorites.has(v.id);
    return '<div class="result-actions"><span class="availability '+(v.offline?'available':'')+'">'+(v.offline?'Без сети · в скачанном HTML':'Прежний каталог · нужен сайт')+'</span>'+(!v.offline&&group.length>1?'<p class="muted">'+safe(v.t)+'</p>':'')+'<div class="row"><a class="button '+(v.offline?'primary':'')+'" href="'+safe(v.offline?lessonURL(v.lab):urlFor(v.u))+'" '+nav+'>'+safe(name)+'</a><button type="button" data-today="'+v.id+'" aria-label="На сегодня: '+safe(desc)+'">На сегодня</button><button type="button" data-fav="'+v.id+'" aria-label="Избранное: '+safe(desc)+'" aria-pressed="'+star+'">'+(star?'★':'☆')+'</button></div></div>';
   }).join('')+relatedPractice(group,byId,exactLabIds).map(v=>'<aside class="result-actions" aria-label="Тематическая рекомендация"><span class="availability available">Дополнительная практика · без номера КТП</span><p class="muted">'+safe(v.t)+'</p><a class="button" data-open="'+safe(v.lab)+'" data-open-stage="practice" id="related-'+safe(r.id)+'-'+safe(v.lab)+'" href="'+safe(lessonURL(v.lab,'practice'))+'">Ещё практика по этой теме</a> <a class="button" data-open="'+safe(v.lab)+'" href="'+safe(lessonURL(v.lab))+'">Начать урок с начала</a><p class="muted">Не входит в точные результаты поиска.</p></aside>').join('')+'</div></article>';
  }).join(''):'<p class="muted">'+safe(noResults)+'</p>';
  $('more').hidden=groups.length<=limit;
  document.querySelectorAll('#catalog a[data-open]').forEach(a=>a.href=lessonURL(a.dataset.open,a.dataset.openStage));
 }
 function refreshSearch(){limit=20;savePrefs();report($('searchNotice'),'');renderSearch();recents()}
 ['query','subject','grade','quarter'].forEach(id=>$(id).addEventListener(id==='query'?'input':'change',()=>{if(id==='subject'||id==='grade')liveSearch.delete('topic');refreshSearch()}));
 $('lvTopicReset').onclick=()=>{pickTopic('');$('lvTopicTitle').focus()};
 $('lvGrades').onclick=e=>{const b=e.target.closest('[data-lv-class]');if(!b)return;$('grade').value=b.dataset.lvClass;liveSearch.delete('topic');refreshSearch();$('lvGrades').querySelector('[aria-pressed=true]')?.focus();};
 $('lvTopicGrid').onclick=e=>{const b=e.target.closest('[data-lv-topic]');if(!b)return;pickTopic(activeTopic()===b.dataset.lvTopic?'':b.dataset.lvTopic);$('lvTopicTitle').focus();};
 $('more').onclick=()=>{limit+=20;renderSearch()};
 $('onlyfav').onclick=()=>{only=!only;$('onlyfav').setAttribute('aria-pressed',only);refreshSearch()};
 for(const key of ['video','motion'])$('media-'+key).onclick=e=>{
  const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));refreshSearch();
 };
 if(OFFLINE)$('media-video').textContent='Шаги вместо видео';
 $('clearFilters').onclick=()=>{
  for(const key of ['video','motion'])$('media-'+key).setAttribute('aria-pressed','false');liveSearch.delete('topic');['query','subject','grade','quarter'].forEach(id=>$(id).value='');$('onlyfav').setAttribute('aria-pressed','false');only=false;refreshSearch();$('query').focus()};
 function sensor(el){const m=Math.floor(seconds/60),s=seconds%60;el.textContent=m+':'+String(s).padStart(2,'0')}
 function stopTimer(){clearInterval(interval);interval=0}
 function pauseTimer(){seconds=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));stopTimer();sensor($('clock'))}
 function resetTimer(){stopTimer();seconds=plan[step][1]*60;sensor($('clock'));$('timeToggle').textContent='Старт';$('clockchange').textContent=''}
 function showStep(n,focus=true){
  const brief=lesson.querySelector('.lm-panel');
  if(brief)brief.hidden=n>1;
  const bridge=lesson.querySelector('.pct-media-standalone');if(bridge)bridge.hidden=n>1;
  const clip=lesson.querySelector('.lm-video');
  if(clip){clip.hidden=n>1;if(clip.hidden){clip.open=false;clip.querySelector('video')?.pause()}}
  step=Math.min(Math.max(n,0),5);lesson.querySelectorAll('.stage').forEach(x=>x.hidden!==undefined&&(x.hidden=x.id!=='stage'+step));
  $('stepChoice').value=step;$('stepPosition').textContent='Этап '+(step+1)+' из 6';$('prevStep').disabled=step===0;$('nextStep').disabled=step===5;
  const link=$('stageLink');link.hidden=!shareStages.has(step);link.setAttribute('aria-expanded','false');$('stageSharePanel').hidden=true;$('stageShareURL').value='';
  resetTimer();sphereLayout?.();if(focus){const h=$('stage'+step);h.focus();h.scrollIntoView({block:'start'})}
 }
 function initTimer(){
  $('timeToggle').onclick=()=>{
   if(interval){pauseTimer();$('timeToggle').textContent='Продолжить';return}
   if(seconds===0)resetTimer();
   timerEnd=Date.now()+seconds*1000;$('timeToggle').textContent='Пауза';
   interval=setInterval(()=>{seconds=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));sensor($('clock'));if(!seconds){stopTimer();$('timeToggle').textContent='Старт';$('clockchange').textContent='Время этапа вышло.'}},180);
  };
  $('resetTimer').onclick=resetTimer;
 }
 function boardView(on){
  board=on;document.body.classList.toggle('board',board);$('board').setAttribute('aria-pressed',board);$('board').textContent=board?'Выйти с доски':'На доску';sphereLayout?.();if(board)window.scrollTo(0,0);
 }
 function wireCheck(form,check){
  form.onsubmit=e=>e.preventDefault();
  const input=form.querySelector('input,select'),status=$(form.dataset.task+'-status');
  const invalidate=()=>{if(status.textContent)report(status,'Ответ изменён. Проверь его снова.');};
  input.addEventListener('input',invalidate);input.addEventListener('change',invalidate);
  form.querySelector('button').onclick=check;
  form.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')){e.preventDefault();check(e)}};
 }
 function choicesFor(id,a){
  const shift=id.charCodeAt(id.length-1)%a.length;
  return [...a.slice(shift),...a.slice(0,shift)];
 }
 function printChoices(id,a){
  if(!Array.isArray(a))return '';
  return '<ul aria-label="Варианты ответа">'+choicesFor(id,a).map(x=>'<li>□ '+mathText(x)+'</li>').join('')+'</ul>';
 }
 function task(id,p,h,answer,level=''){
  const named=safe(p);let display=Array.isArray(answer)?named:mathText(p);
  const order=Array.isArray(answer)?choicesFor(id,answer):null;
  const field=order?'<select id="'+id+'-input" required><option value="">Выбери ответ</option>'+order.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select>':'<input id="'+id+'-input" class="shortinput" type="text" maxlength="32" required>';
  return '<section class="task"><h3>'+safe(level||'Проверь себя')+'</h3><p>'+display+'</p><details><summary>Подсказка</summary><p>'+mathText(h)+'</p></details><form data-task="'+id+'"><label for="'+id+'-input">Твой ответ'+field+'</label><button type="button">Проверить</button></form><p id="'+id+'-status" class="status" role="status"></p></section>';
 }
 const fracHTML=`<section><h3>Полоска с порциями</h3><p class="muted">Измени объём и порцию, затем сравни прогноз с моделью. Объём до 4 л, знаменатели от 1 до 16, на полоске до 48 порций.</p>
 <form id="fractionForm"><div class="frac-form"><label>Объём: числитель<input id="vn" type="number" min="0" max="64" step="1" value="3" required></label><label>Объём: знаменатель<input id="vd" type="number" min="1" max="16" step="1" value="4" required></label><label>Порция: числитель<input id="pn" type="number" min="1" max="64" step="1" value="1" required></label><label>Порция: знаменатель<input id="pd" type="number" min="1" max="16" step="1" value="4" required></label></div><p><label>Прогноз: сколько порций по объёму? <input id="prediction" class="shortinput" maxlength="32" placeholder="3 или 3/2"></label></p><div class="row"><button id="showFrac" class="primary" type="button">Показать полоску</button><button type="button" id="checkFrac">Проверить прогноз</button></div></form>
 <div class="svgframe"><svg id="bars" viewBox="0 0 560 154" role="img" aria-label="Полоска объёма"></svg></div><p id="fraccaption" class="clue"></p><p id="fracstatus" class="status" role="status"></p></section>`;
 function initFraction(){
  function parameters(){
   const vals=['vn','vd','pn','pd'].map(id=>$(id).value);if(vals.some(x=>!/^\d{1,2}$/.test(x)))throw Error('Заполни четыре поля целыми числами в допустимых пределах.');
   const [vn,vd,pn,pd]=vals.map(BigInt);
   if(vd===0n||pd===0n)throw Error('Знаменатель не может быть нулём.');
   if(pn===0n)throw Error('На ноль делить нельзя: размер порции должен быть больше нуля.');
   if(vn>64n||pn>64n||vd>16n||pd>16n||vn>4n*vd||pn>4n*pd)throw Error('Объём и порция — не больше 4 л; знаменатели — от 1 до 16.');
   const vol=rat(vn,vd),portion=rat(pn,pd),ratio=div(vol,portion);if(ratio[0]>48n*ratio[1])throw Error('На этой полоске можно показать до 48 порций. Увеличь порцию.');
   return {vol,portion,ratio};
  }
  const f=([n,d])=>Number(n)/Number(d);
  function clearModel(){
   const bars=$('bars'), cap=$('fraccaption');
   bars.replaceChildren();bars.removeAttribute('aria-label');bars.parentElement.hidden=true;
   cap.textContent='';cap.hidden=true;
  }
  function render(check){
   try{
    const {vol,portion,ratio}=parameters(),full=Number(ratio[0]/ratio[1]),rem=ratio[0]%ratio[1];
    const max=Math.max(1,Math.ceil(f(vol)),f(portion)),scale=480/max,v=f(vol)*scale,p=f(portion)*scale;
    const units=Array.from({length:Math.floor(max)+1},(_,i)=>'<line x1="'+(40+i*scale)+'" x2="'+(40+i*scale)+'" y1="103" y2="112" stroke="currentColor"/><text x="'+(40+i*scale)+'" y="134" font-size="18" text-anchor="middle">'+i+' л</text>').join('');
    const blocks=Array.from({length:full},(_,i)=>'<rect x="'+(40+i*p)+'" y="53" width="'+p+'" height="42" fill="'+(i%2?'var(--mint)':'var(--amber)')+'" stroke="currentColor"/>'+(p>23?'<text x="'+(40+i*p+p/2)+'" y="80" text-anchor="middle" font-size="18">'+(i+1)+'</text>':'')).join('');
    $('bars').innerHTML='<text x="40" y="31" font-size="18">Объём '+safe(ratText(vol))+' л · порция '+safe(ratText(portion))+' л</text><rect x="40" y="53" width="480" height="42" rx="3" fill="white" stroke="currentColor"/>'+blocks+(rem?'<rect x="'+(40+full*p)+'" y="53" width="'+(v-full*p)+'" height="42" fill="var(--wash)" stroke="currentColor" stroke-dasharray="4 3"/>':'')+units;
    $('bars').parentElement.hidden=false;$('fraccaption').hidden=false;
    $('bars').setAttribute('aria-label',ratText(vol)+' л; размер порции '+ratText(portion)+' л; полных порций '+full+(rem?', есть остаток':''));
    $('fraccaption').innerHTML='Полных порций: <strong>'+full+'</strong>. '+(rem?'Пунктир: часть следующей порции. ':'')+'Частное: '+mathText(ratText(ratio))+'.';
    if(check){const ok=eq(parse($('prediction').value),ratio);report($('fracstatus'),ok?'Прогноз совпал с моделью.':'Прогноз не совпал. Сосчитай полные порции и учти остаток.',ok)}
    else report($('fracstatus'),'Модель обновлена.');
   }catch(e){clearModel();report($('fracstatus'),e.message,false)}
  }
  $('fractionForm').onsubmit=e=>e.preventDefault();$('showFrac').onclick=()=>render(false);$('fractionForm').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();render(e.target.id==='prediction')}};$('checkFrac').onclick=()=>render(true);clearModel();
  $('prediction').addEventListener('input',()=>report($('fracstatus'),'Прогноз изменён. Нажми «Проверить прогноз».'));
  ['vn','vd','pn','pd'].forEach(id=>$(id).addEventListener('input',()=>{clearModel();report($('fracstatus'),'Условия изменились. Проверь новый прогноз или построй полоску.')}));
 }
 const robotHTML=`<p class="muted">Список читается сверху вниз, от переднего плана к заднему. Для управления подходят кнопки и клавиша Tab.</p>
 <div class="robot-work"><div class="svgframe"><svg id="robotSvg" viewBox="0 0 320 205" role="img" aria-label="Холст робота"></svg></div>
 <section><h3>Порядок и видимость</h3><ul class="layers" id="layers"></ul><p><button id="hideGuide" type="button" aria-pressed="false">Спрятать слой «Разметка»</button></p></section></div>
 <p class="row robot-tools"><button id="upLayer" type="button">Выше</button><button id="downLayer" type="button">Ниже</button><button id="group" type="button">Сгруппировать выбранное</button><button id="ungroup" type="button">Разгруппировать</button><button id="left" type="button">← На клетку</button><button id="right" type="button">На клетку →</button><button id="undo" type="button">Отменить</button><button id="robotReset" type="button">Сбросить сборку</button><button id="robotCheck" class="primary" type="button">Проверить</button></p>
 <p id="robotstatus" class="status" role="status"></p><p class="clue">Цель: панель над корпусом; разметка скрыта; три детали сгруппированы и сдвинуты на две клетки вправо.</p>`;
 const parts={body:{t:'Корпус',c:'#46a9ee'},plate:{t:'Панель',c:'#ffe08b'},head:{t:'Голова',c:'#80e1bf'}};
 function figure(id){
  if(id==='body')return '<rect x="22" y="85" width="86" height="70" rx="17" fill="#46a9ee" stroke="#122d4d" stroke-width="3"/>';
  if(id==='plate')return '<rect x="40" y="106" width="50" height="29" rx="5" fill="#ffe08b" stroke="#122d4d" stroke-width="3"/><circle cx="51" cy="120" r="3" fill="#122d4d"/><circle cx="64" cy="120" r="3" fill="#122d4d"/><circle cx="77" cy="120" r="3" fill="#122d4d"/>';
  return '<rect x="32" y="42" width="66" height="42" rx="12" fill="#80e1bf" stroke="#122d4d" stroke-width="3"/><path d="M65 42V28" stroke="#122d4d" stroke-width="3"/><circle cx="65" cy="26" r="4" fill="#ffe08b" stroke="#122d4d" stroke-width="2"/><circle cx="51" cy="61" r="3" fill="#122d4d"/><circle cx="79" cy="61" r="3" fill="#122d4d"/><path d="M56 71Q65 78 74 71" fill="none" stroke="#122d4d" stroke-width="2"/>';
 }
 function initRobot(){
  let state,sel=new Set(),history=[];
  const initial=()=>({order:['body','plate','head'],x:{body:0,plate:0,head:0},group:[],guide:true});
  state=initial();
  const say=(s,ok)=>report($('robotstatus'),s,ok);
  function draw(){
   const x=i=>state.x[i]*38+18;
   const grid=state.guide?'<g stroke="#a2b4c9" stroke-width="1">'+Array.from({length:7},(_,i)=>'<path d="M'+(38*i+18)+' 18V180"/>').join('')+'<path d="M16 96H304 M16 155H304"/></g><text x="220" y="173" font-size="15">Разметка</text>':'';
   const target='<rect x="112" y="19" width="106" height="146" rx="12" fill="none" stroke="#00685f" stroke-dasharray="5 4" stroke-width="2"/><text x="114" y="190" font-size="17">Место робота</text>';
   $('robotSvg').innerHTML=grid+target+[...state.order].reverse().map(i=>'<g transform="translate('+x(i)+' 0)">'+figure(i)+'</g>').join('');
   $('robotSvg').setAttribute('aria-label','Холст: '+state.order.map(id=>parts[id].t+', клетка '+(state.x[id]+1)).join('; ')+(state.guide?'; разметка видна':'; разметка скрыта'));
   const old=document.activeElement?.dataset?.part;
   $('layers').innerHTML=state.order.map(i=>'<li><button type="button" data-part="'+i+'" aria-pressed="'+sel.has(i)+'"><span class="swatch" style="background:'+parts[i].c+'"></span>'+parts[i].t+(state.group.includes(i)?' · группа':'')+'</button></li>').join('');
   if(old)$('layers').querySelector('[data-part="'+old+'"]')?.focus();
   $('hideGuide').setAttribute('aria-pressed',!state.guide);$('hideGuide').textContent=state.guide?'Спрятать слой «Разметка»':'Показать слой «Разметка»';
   $('undo').disabled=!history.length;$('ungroup').disabled=!state.group.length;
  }
  function commit(change,s){history.push(JSON.stringify(state));change();draw();say(s)}
  $('layers').onclick=e=>{const b=e.target.closest('[data-part]');if(!b)return;const i=b.dataset.part;sel.has(i)?sel.delete(i):sel.add(i);draw();$('layers').querySelector('[data-part="'+i+'"]')?.focus();say('Выбрано: '+sel.size+'.')};
  $('hideGuide').onclick=()=>commit(()=>state.guide=!state.guide,state.guide?'Разметка скрыта.':'Разметка возвращена.');
  function order(d){if(sel.size!==1){say('Для изменения порядка выбери одну фигуру.',false);return}const i=[...sel][0],at=state.order.indexOf(i),to=at+d;if(to<0||to>2){say('Фигура уже с краю списка.');return}commit(()=>[state.order[at],state.order[to]]=[state.order[to],state.order[at]],'Порядок фигур изменён.')}
  $('upLayer').onclick=()=>order(-1);$('downLayer').onclick=()=>order(1);
  $('group').onclick=()=>{if(sel.size<2){say('Выбери не меньше двух фигур.',false);return}commit(()=>state.group=[...sel],'Фигуры сгруппированы. Выбери одну деталь группы, чтобы двигать её целиком.')};
  $('ungroup').onclick=()=>commit(()=>state.group=[],'Группа разобрана.');
  function move(d){
   if(!sel.size){say('Выбери фигуру или одну из деталей группы.',false);return}
   const moveSet=new Set(sel);if(state.group.some(x=>sel.has(x)))state.group.forEach(x=>moveSet.add(x));
   if([...moveSet].some(x=>state.x[x]+d<0||state.x[x]+d>4)){say('Край холста. Дальше двигать нельзя.',false);return}
   commit(()=>moveSet.forEach(x=>state.x[x]+=d),'Сдвинуто фигур: '+moveSet.size+'.');
  }
  $('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
  $('undo').onclick=()=>{if(!history.length)return;state=JSON.parse(history.pop());draw();say('Последнее действие отменено.');if($('undo').disabled)$('robotReset').focus()};
  $('robotReset').onclick=()=>{state=initial();sel.clear();history=[];draw();say('Исходная сборка возвращена.')};
  $('robotCheck').onclick=()=>{
   const issues=[];if(state.order.indexOf('plate')>state.order.indexOf('body'))issues.push('подними панель над корпусом');
   if(state.guide)issues.push('спрячь разметку');
   if(state.group.length!==3)issues.push('сгруппируй три детали');
   if(Object.values(state.x).some(x=>x!==2))issues.push('перемести все детали к контуру на две клетки вправо');
   say(issues.length?'Ещё нужно: '+issues.join('; ')+'.':'Готово! Порядок, видимость, группа и положение совпадают с заданием.',!issues.length)
  };draw();
 }
 function paper(k,d){
  const space='<div class="answerlines smallline"></div>', long='<div class="answerlines"></div>';
  const title='<p class="kicker">'+safe(d.label)+'</p><h1>'+safe(d.title)+'</h1><p>Имя _____________________________________   Дата _____________</p>';
  const lists=d.tasks.map(([a,b,p])=>'<li><b>'+safe(b)+'</b> '+mathText(k==='inf'?p.replace('в редакторе','в бумажном редакторе').replace('В редакторе','В бумажном редакторе'):p)+(k==='math'?' &nbsp; Ответ: __________':' '+space)+'</li>').join('');
  if(k==='math')return '<article class="sheet">'+title+'<h2>Разминка и исследование</h2><p>'+mathText(d.warm)+'</p><p>'+mathText(d.inquiry)+'</p><svg class="cut" viewBox="0 0 560 72" role="img" aria-label="Пустые полоски на четверти и восьмые"><g fill="white" stroke="#122d4d" stroke-width="2">'+[4,8].map((n,j)=>Array.from({length:n},(_,i)=>'<rect x="'+(20+i*480/n)+'" y="'+(3+33*j)+'" width="'+480/n+'" height="23"/>').join('')).join('')+'</g></svg>'+space+'<h2>Разбор</h2><p>'+mathText(d.example)+'</p>'+long+'<p>'+mathText(d.mistake)+'</p>'+long+'</article><article class="sheet"><h2>Практика · База → Связь → Вызов</h2><ol>'+lists+'</ol><p><b>Место для решения</b></p>'+long+long+'<section><h2>Выходной билет</h2><p>'+mathText(d.ticket[0])+'</p>'+long+'<h2>Домашнее задание</h2><p>'+mathText(d.home)+'</p></section></article>';
  return '<article class="sheet">'+title+'<h2>Бумажный редактор</h2><ol><li>Вырежи три детали и отдельно полоску «Разметка»; рамки деталей не вырезай.</li><li>Сложи корпус, панель и голову. Покажи порядок, когда панель сначала скрыта корпусом, а потом видна.</li><li>Убери полоску разметки, верни её и убери снова. Чем это отличается от удаления?</li><li>Скрепи три детали кусочком скотча. Перенеси группу из поля «Старт» в поле «Цель» за два равных сдвига вправо. Отмени один сдвиг: верни группу на полпути. Затем восстанови положение в цели.</li></ol><h3 class="cutheadline">Детали: режь по внешнему контуру</h3><svg class="cut" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 260" role="img" aria-label="Фигуры и рабочее поле"><g transform="translate(3 -78)">'+figure('body')+'</g><g transform="translate(130 -98)">'+figure('plate')+'</g><g transform="translate(228 -17)">'+figure('head')+'</g><rect x="375" y="10" width="155" height="35" fill="#fff" stroke="#122d4d"/><text x="388" y="33" font-size="16">Разметка · · · · · ·</text><g fill="none" stroke="#122d4d" stroke-dasharray="5 4"><rect x="25" y="108" width="157" height="139"/><rect x="263" y="108" width="157" height="139"/></g><g font-size="17" fill="#122d4d"><text x="29" y="102">Старт</text><text x="269" y="102">Цель</text></g></svg>'+space+'<p>'+safe(d.mistake)+'</p>'+space+'</article><article class="sheet"><h2>Практика и выходной билет</h2><ol>'+lists+'</ol><section><p><b>Выходной билет.</b> '+safe(d.ticket[0].split(' Затем')[0])+'</p>'+space+'<p><b>Домашнее задание.</b> '+safe(d.home)+'</p></section></article>';
 }
 function displayLesson(k){
  $('practiceTool').hidden=true;
  current=k;stopTimer();const d=Object.hasOwn(lessons,k)?lessons[k]:null; catalog.hidden=!!d;lesson.hidden=!d;pack.hidden=!d;document.body.classList.toggle('lv-reading',!!d);
  delete lesson.dataset.lvOpenModel;lesson.removeAttribute('data-sphere-board');sphereLayout=null;
  if(!d){lesson.innerHTML='';pack.innerHTML='';document.body.classList.remove('board');document.title='Найти урок · Школьный портал';recents();return}
  if(Object.hasOwn(series,k)){displaySeries(k,d);decorateLesson(k);return}
  const math=k==='math';
  document.title=d.title+' · Школьный портал';put('last',{t:d.title,lab:k});
  const chunks=[
   '<p>'+mathText(d.warm)+'</p><details><summary>Обсудить перед переходом</summary><p>'+(math?'Что обозначают числитель и знаменатель?':'Назови, какая фигура лежит сверху. Объясни по перекрытию.')+'</p></details>',
   '<p>'+mathText(d.inquiry)+'</p>'+(math?fracHTML:robotHTML),
   '<p>'+mathText(d.example)+'</p><details><summary>Показать пошаговый разбор</summary>'+(math?'<ol><li>Смешанное число: '+mathText('1 1/2 = 3/2')+'.</li><li>Оставляем первую дробь: '+mathText('3/2 : 3/4 = 3/2 × 4/3')+'.</li><li>После сокращения получаем <b>2</b>. Проверка: '+mathText('2 × 3/4 = 3/2')+'.</li><li>На модели: '+mathText('1 1/2 = 6/4')+'. В шести четвертях две группы по три четверти.</li></ol>':'<ol><li>Выбери только панель и подними её выше корпуса.</li><li>Спрячь разметку, затем верни и снова скрой её.</li><li>Выбери голову, корпус и панель. Сгруппируй. Перемести любую деталь группы дважды вправо. Отмена отменяет один шаг.</li></ol>')+'</details><h3>Найди ошибку</h3><p>'+mathText(d.mistake)+'</p><details><summary>Разобрать ошибку</summary><p>'+(math?mathText('Первая дробь 3/4 не меняется. Делитель 1/4 заменяем на 4/1: 3/4 × 4/1 = 3. Проверка: 3 × 1/4 = 3/4.'):'Отмени отдельный сдвиг. Сгруппируй голову, корпус и панель, выбери одну деталь и перемести группу. Разметку оставь вне группы.')+'</p></details><p class="clue">'+mathText(d.discussion)+'</p>',
   '<p>Начни с базы, затем переходи к следующему уровню. Учитель выбирает задания по темпу класса.</p><label>Уровень <select id="taskLevel"><option>База</option><option>Связь</option><option>Вызов ★</option></select></label><div class="tasks" id="taskList">'+d.tasks.map(([a,b,p,h,key])=>'<div data-level="'+a+'" '+(a==='База'?'':'hidden')+'>'+task(b,p,h,key,a+' · '+b)+'</div>').join('')+'</div>',
   task('ticket',...d.ticket,'Самостоятельно'),
   '<p>'+mathText(d.home)+'</p><details><summary>Резервное задание</summary><p>'+mathText(d.reserve)+'</p></details>'
  ];
  lesson.innerHTML='<header class="hero"><p class="kicker">'+safe(d.label)+'</p><h1>'+safe(d.title)+'</h1><p>'+safe(d.goal)+'</p></header><nav class="row" aria-label="Режим урока"><button id="board" type="button" aria-pressed="false">На доску</button><button id="print" type="button">Печать А4</button><button id="resetLesson" type="button">Сбросить урок</button><button id="pickToday" type="button">Выбрать на сегодня</button><a class="button" href="'+safe(urlFor(d.legacy))+'">Прежний урок</a><a class="button" href="?" data-catalog>К поиску</a></nav><p id="chosen" class="status" role="status"></p><div class="steps"><div class="stepper row"><div class="row" aria-label="Управление этапом"><button id="prevStep" type="button">← Назад</button><button id="nextStep" type="button">Дальше →</button><span id="stepPosition" role="status"></span></div><div class="row" aria-label="Таймер этапа"><span class="time" id="clock"></span><button id="timeToggle" type="button">Старт</button><button id="resetTimer" type="button">Сброс таймера</button><span id="clockchange" role="status"></span></div></div><label for="stepChoice">Этап занятия</label><select id="stepChoice">'+plan.map(([x,m],i)=>'<option value="'+i+'">'+(i+1)+'. '+x+' · '+m+' мин</option>').join('')+'</select></div>'+chunks.map((h,i)=>'<section class="stage" id="stage'+i+'" tabindex="-1" '+(i?'hidden':'')+'><p class="kicker">'+safe(d.label)+'</p><h2>'+plan[i][0]+'</h2>'+h+'</section>').join('');
  addLessonShortcuts(d);pack.innerHTML=paper(k,d);lesson.querySelector('[data-catalog]').href=catalogURL();boardView(false);
  $('prevStep').onclick=()=>showStep(step-1);$('nextStep').onclick=()=>showStep(step+1);$('stepChoice').onchange=e=>showStep(Number(e.target.value));
  $('board').onclick=()=>boardView(!board);$('print').onclick=()=>window.print();$('resetLesson').onclick=()=>{const wasBoard=board;displayLesson(k);boardView(wasBoard);showStep(0);};
  $('pickToday').onclick=()=>report($('chosen'),put('today',{t:d.title,lab:k})?'Выбран на сегодня в этом браузере.':'Браузер запретил локальное сохранение.');
  $('taskLevel').onchange=e=>lesson.querySelectorAll('[data-level]').forEach(x=>x.hidden=x.dataset.level!==e.target.value);
  const answers=Object.fromEntries(d.tasks.map(([a,b,p,h,answer])=>[b,answer]));answers.ticket=d.ticket[2];
  lesson.querySelectorAll('form[data-task]').forEach(f=>wireCheck(f,e=>{
   e.preventDefault();const id=f.dataset.task,v=$(id+'-input').value,answer=answers[id],s=$(id+'-status');
   try{const ok=Array.isArray(answer)?v===answer[0]:eq(parse(v),parse(answer));report(s,ok?'Верно.':'Пока неверно. Сверь шаги или открой подсказку.',ok)}
   catch(e){report(s,e.message,false)}
  }));
  (math?initFraction:initRobot)();mountStageSharing();initTimer();showStep(0,false);
  decorateLesson(k);
 }
 function displaySeries(k,d){
  document.title=d.title+' · Школьный портал';put('last',{t:d.title,lab:k});
  const p=(v)=>'<p>'+mathText(v)+'</p>';
  let taskset=d.tasks;
  const studentTask=([l,id,prompt,h,a])=>'<div data-level="'+l+'" '+(l==='База'?'':'hidden')+'>'+task(id,prompt,h,a,l+' · '+id)+'</div>';
  const chunks=[p(d.warm),
    p(d.inquiry)+'<div id="seriesModel"></div>',
    p(d.example)+'<details><summary>Показать решение</summary>'+p(d.explain)+'</details><h3>Найди ошибку</h3>'+p(d.mistake)+'<details><summary>Разбор ошибки</summary>'+p(d.repair)+'</details>',
    '<p>Выбери уровень. Начни с базы, затем переходи к следующим задачам.</p><label>Уровень<select id="taskLevel"><option>База</option><option>Связь</option><option>Вызов ★</option></select></label>'+(d.alt?'<label>Вариант<select id="taskVariant"><option value="base">А</option><option value="alt">Б</option></select></label>':'')+'<div class="tasks" id="seriesTaskList">'+d.tasks.map(studentTask).join('')+'</div>',
    task('ticket',d.ticket[0],d.ticket[1],d.ticket[2],'Самостоятельно'),
    p(d.home)+'<details><summary>Резерв</summary>'+p(d.reserve)+'</details>'
  ];
  lesson.innerHTML='<header class="hero"><p class="kicker">'+safe(d.label)+'</p><h1>'+safe(d.title)+'</h1>'+p(d.goal)+'</header><nav class="row" aria-label="Режим урока"><button id="board" aria-pressed="false" type="button">На доску</button><button id="print" type="button">Печать А4</button><button id="resetLesson" type="button">Сбросить урок</button><button id="pickToday" type="button">Выбрать на сегодня</button><a class="button" href="?" data-catalog>К поиску</a></nav><p id="chosen" class="status" role="status"></p><div class="steps"><div class="stepper row"><div class="row"><button id="prevStep" type="button">← Назад</button><button id="nextStep" type="button">Дальше →</button><span id="stepPosition" role="status"></span></div><div class="row"><span id="clock" class="time"></span><button id="timeToggle" type="button">Старт</button><button id="resetTimer" type="button">Сброс таймера</button><span id="clockchange" role="status"></span></div></div><label for="stepChoice">Этап занятия</label><select id="stepChoice">'+plan.map(([x,m],i)=>'<option value="'+i+'">'+(i+1)+'. '+x+' · '+m+' мин</option>').join('')+'</select></div>'+chunks.map((h,i)=>'<section class="stage" id="stage'+i+'" tabindex="-1" '+(i?'hidden':'')+'><p class="kicker">'+safe(d.label)+'</p><h2>'+plan[i][0]+'</h2>'+h+'</section>').join('');
  const line='<div class="answerlines"></div>', short='<div class="answerlines smallline"></div>';
  function printPack(){const cut=d.cut==='emblem'?'<article class="sheet"><h2>Детали для вырезания</h2><p>Вырежи по внешним контурам. Можешь использовать не все детали, добавить свои и раскрасить.</p><svg viewBox="0 0 600 325" role="img" aria-label="Шесть простых вырезных фигур"><g fill="white" stroke="#20354a" stroke-width="3"><circle cx="87" cy="76" r="48"/><rect x="175" y="30" width="152" height="95" rx="8"/><polygon points="433,26 501,126 365,126"/><polygon points="87,173 149,233 87,293 25,233"/><circle cx="254" cy="235" r="42"/><rect x="365" y="183" width="143" height="98" rx="20"/></g></svg><h2>Моя эмблема</h2><div style="height:80mm;border:1px dashed"></div><p>Порядок снизу вверх: __________________________________</p></article>':'';pack.innerHTML='<article class="sheet"><p class="kicker">'+safe(d.label)+'</p><h1>'+safe(d.title)+'</h1><p>Имя _______________________   Дата ___________</p><h2>Разминка</h2>'+p(d.warm)+short+'<h2>Исследование на бумаге</h2>'+p(d.paper||d.inquiry)+(k==='compareGraphs7'?"<figure style=\"margin:0;text-align:center;break-inside:avoid\"><svg viewBox=\"0 0 360 270\" width=\"360\" height=\"270\" role=\"img\" aria-label=\"Координатная сетка: x от −2 до 2, y от −16 до 16\" style=\"max-width:100%;width:87mm;height:65mm;font:10px sans-serif;background:white\"><line x1=\"36\" y1=\"18\" x2=\"36\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"84\" y1=\"18\" x2=\"84\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"132\" y1=\"18\" x2=\"132\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"180\" y1=\"18\" x2=\"180\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"228\" y1=\"18\" x2=\"228\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"276\" y1=\"18\" x2=\"276\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"324\" y1=\"18\" x2=\"324\" y2=\"256\" stroke=\"#c5c5c5\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"256\" x2=\"324\" y2=\"256\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"249\" x2=\"324\" y2=\"249\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"242\" x2=\"324\" y2=\"242\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"235\" x2=\"324\" y2=\"235\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"228\" x2=\"324\" y2=\"228\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"221\" x2=\"324\" y2=\"221\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"214\" x2=\"324\" y2=\"214\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"207\" x2=\"324\" y2=\"207\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"200\" x2=\"324\" y2=\"200\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"193\" x2=\"324\" y2=\"193\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"186\" x2=\"324\" y2=\"186\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"179\" x2=\"324\" y2=\"179\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"172\" x2=\"324\" y2=\"172\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"165\" x2=\"324\" y2=\"165\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"158\" x2=\"324\" y2=\"158\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"151\" x2=\"324\" y2=\"151\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"144\" x2=\"324\" y2=\"144\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"137\" x2=\"324\" y2=\"137\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"130\" x2=\"324\" y2=\"130\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"123\" x2=\"324\" y2=\"123\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"116\" x2=\"324\" y2=\"116\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"109\" x2=\"324\" y2=\"109\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"102\" x2=\"324\" y2=\"102\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"95\" x2=\"324\" y2=\"95\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"88\" x2=\"324\" y2=\"88\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"81\" x2=\"324\" y2=\"81\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"74\" x2=\"324\" y2=\"74\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"67\" x2=\"324\" y2=\"67\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"60\" x2=\"324\" y2=\"60\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"53\" x2=\"324\" y2=\"53\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"46\" x2=\"324\" y2=\"46\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"39\" x2=\"324\" y2=\"39\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"32\" x2=\"324\" y2=\"32\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"25\" x2=\"324\" y2=\"25\" stroke=\"#b4b4b4\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"18\" x2=\"324\" y2=\"18\" stroke=\"#dfdfdf\" stroke-width=\"0.8\"/><line x1=\"36\" y1=\"137\" x2=\"333\" y2=\"137\" stroke=\"#151515\" stroke-width=\"1.4\"/><line x1=\"180\" y1=\"256\" x2=\"180\" y2=\"9\" stroke=\"#151515\" stroke-width=\"1.4\"/><text x=\"84\" y=\"151\" text-anchor=\"middle\">-2</text><text x=\"132\" y=\"151\" text-anchor=\"middle\">-1</text><text x=\"228\" y=\"151\" text-anchor=\"middle\">1</text><text x=\"276\" y=\"151\" text-anchor=\"middle\">2</text><text x=\"175\" y=\"252\" text-anchor=\"end\">-16</text><text x=\"175\" y=\"238\" text-anchor=\"end\">-14</text><text x=\"175\" y=\"224\" text-anchor=\"end\">-12</text><text x=\"175\" y=\"210\" text-anchor=\"end\">-10</text><text x=\"175\" y=\"196\" text-anchor=\"end\">-8</text><text x=\"175\" y=\"182\" text-anchor=\"end\">-6</text><text x=\"175\" y=\"168\" text-anchor=\"end\">-4</text><text x=\"175\" y=\"154\" text-anchor=\"end\">-2</text><text x=\"175\" y=\"126\" text-anchor=\"end\">2</text><text x=\"175\" y=\"112\" text-anchor=\"end\">4</text><text x=\"175\" y=\"98\" text-anchor=\"end\">6</text><text x=\"175\" y=\"84\" text-anchor=\"end\">8</text><text x=\"175\" y=\"70\" text-anchor=\"end\">10</text><text x=\"175\" y=\"56\" text-anchor=\"end\">12</text><text x=\"175\" y=\"42\" text-anchor=\"end\">14</text><text x=\"175\" y=\"28\" text-anchor=\"end\">16</text><text x=\"340\" y=\"133\">x</text><text x=\"186\" y=\"12\">y</text><text x=\"169\" y=\"150\">0</text></svg></figure>":line)+'<h2>Разбор</h2>'+p(d.example)+line+'<h2>Найди ошибку</h2>'+p(d.mistake)+line+'</article><article class="sheet"><h2>Практика · База → Связь → Вызов</h2><ol>'+taskset.map(([l,id,prompt,,a])=>'<li><b>'+safe(id)+'</b> '+mathText(prompt)+(Array.isArray(a)?printChoices(id,a):' ____')+'</li>').join('')+'</ol>'+line+'<h2>Выходной билет</h2>'+p(d.ticket[0])+printChoices('ticket',d.ticket[2])+line+'<h2>Домашнее задание</h2>'+p(d.home)+'</article>'+cut}printPack();addLessonShortcuts(d);
  lesson.querySelector('[data-catalog]').href=catalogURL();boardView(false);$('prevStep').onclick=()=>showStep(step-1);$('nextStep').onclick=()=>showStep(step+1);$('stepChoice').onchange=e=>showStep(Number(e.target.value));
  $('board').onclick=()=>boardView(!board);$('print').onclick=()=>window.print();
  $('resetLesson').onclick=()=>{const b=board;displayLesson(k);boardView(b);showStep(0)};
  $('pickToday').onclick=()=>report($('chosen'),put('today',{t:d.title,lab:k})?'Выбран на сегодня в этом браузере.':'Браузер запретил локальное сохранение.');
  $('taskLevel').onchange=e=>lesson.querySelectorAll('[data-level]').forEach(x=>x.hidden=x.dataset.level!==e.target.value);
  function wireAnswers(){const answers=Object.fromEntries(taskset.map(x=>[x[1],x[4]]));answers.ticket=d.ticket[2];
  lesson.querySelectorAll('form[data-task]').forEach(f=>wireCheck(f,e=>{
   e.preventDefault();const id=f.dataset.task,v=$(id+'-input').value,a=answers[id],s=$(id+'-status');
   try{const ok=Array.isArray(a)?v===a[0]:eq(parse(v),parse(a));report(s,ok?'Верно.':k==='compareGraphs7'&&id==='A3'&&eq(parse(v),parse('6'))?'Модуль совпал, но проверь знак: xy = k, а координаты (−2; 3) имеют разные знаки.':k==='pctMoney77'&&id==='A1'&&eq(parse(v),parse('1200'))?'1200 ₸ — это сумма скидки, а не цена после скидки. Вычти 1200 ₸ из исходных 4800 ₸.':k==='solveSystem86'&&id==='A3'&&eq(parse(v),parse('7'))?'Проверь, какую переменную ты нашёл. В ответе нужен y: подставь найденный x в одно из исходных уравнений и найди вторую координату.':k==='pyramidFoot106'&&id==='A3'&&v===a[1]?'Одной координаты на границе недостаточно. Сравни и x, и y точки H с промежутком от −1 до 1. Если одна координата за пределами, точка не может лежать на стороне.':'Пока неверно. Сверь шаги или открой подсказку.',ok)}catch(e){report(s,e.message,false)}
  }));}wireAnswers();
  if(d.alt)$('taskVariant').onchange=e=>{taskset=e.target.value==='alt'?d.alt:d.tasks;$('seriesTaskList').innerHTML=taskset.map(studentTask).join('');$('taskLevel').onchange({target:$('taskLevel')});wireAnswers();printPack()};
  globalThis.SERIES_MODELS[d.model]($('seriesModel'),d);mountStageSharing();initTimer();showStep(0,false);
 }
 function addLessonShortcuts(d){
  const nav=lesson.querySelector('nav[aria-label="Режим урока"]');
  const jump=document.createElement('button'); jump.type='button'; jump.textContent='К практике';
  jump.onclick=()=>showStep(3);nav.insertBefore(jump,nav.firstChild);
  if (/ · 5 класс · /.test(d.label)){
   const a=document.createElement('a');a.className='button';a.href=urlFor('grade-5-luo/');
   a.textContent='Адаптированный курс (онлайн)';nav.appendChild(a);
  }
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 function rememberCatalog(opener){
  if(catalog.hidden)return;
  try{history.replaceState({...history.state,labScroll:window.scrollY,labLimit:limit,labFocus:opener||history.state?.labFocus},'')}catch{}
 }
 function restoreCatalog(state){
  if(!Number.isFinite(state?.labScroll))return;
  requestAnimationFrame(()=>{
   if(catalog.hidden)return;
   const target=state.labFocus;
   if(target)(document.getElementById(target)||Array.from(catalog.querySelectorAll('[data-open],[data-legacy]')).find(el=>el.dataset.open===target||el.dataset.legacy===target))?.focus({preventScroll:true});
   window.scrollTo(0,state.labScroll);
  });
 }
 window.addEventListener('pagehide',()=>rememberCatalog());
 function route(k,opener,stage){
  if(!k&&history.state?.labFromCatalog){history.back();return}
  const target=k?lessonURL(k,stage):catalogURL();
  const fromCatalog=!catalog.hidden;
  if(fromCatalog)rememberCatalog(opener);
  if(k)liveSearch.set('lesson',k);else liveSearch.delete('lesson');
  if(k&&stage)liveSearch.set('stage',stage);else liveSearch.delete('stage');
  try{if(new URL(target,location.href).href!==location.href)history.pushState({labFromCatalog:fromCatalog},'',target)}catch{}
  displayLesson(k);
  if(k){const n=incomingStage();if(n&&stage)showStep(n);else{showStep(n,false);window.scrollTo(0,0);$('stage'+n).focus({preventScroll:true})}}else{$('query').focus({preventScroll:true});$('find').scrollIntoView({block:'start'})}
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a,button');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(a.dataset.open){e.preventDefault();route(a.dataset.open,a.id||a.dataset.open,a.dataset.openStage)}
  if(a.hasAttribute('data-catalog')){e.preventDefault();route('')}
  if(a.dataset.legacy){rememberCatalog(a.dataset.legacy);const r=byId.get(a.dataset.legacy);if(r)put('last',selection(r))}
  if(a.dataset.today){const r=byId.get(a.dataset.today);if(r){if(put('today',selection(r))){recents();report($('searchNotice'),'Выбран на сегодня: '+r.t+(r.offline?' (автономный урок).':' (прежний каталог).'));}else report($('searchNotice'),'Локальное сохранение недоступно.');}}
  if(a.id==='clearToday'){put('today',null);recents();report($('searchNotice'),'Выбор на сегодня снят.')}
  if(a.dataset.fav){const id=a.dataset.fav;if(favorites.has(id))favorites.delete(id);else favorites.add(id);const persisted=put('favorites',[...favorites]);renderSearch();recents();(document.querySelector('[data-fav="'+id+'"]')||$('onlyfav')).focus();if(!persisted)report($('searchNotice'),'Избранное доступно до закрытия страницы.')}
 });
 document.addEventListener('keydown',e=>{
  if(current&&board&&e.key==='Escape'){
   const goal=e.target.closest('.lv-goal[open]');
   if(goal){goal.open=false;goal.querySelector('summary').focus();return}
   boardView(false);$('board').focus();return
  }
  if(!current||!board||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea,button,summary,a'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showStep(step+(e.key==='ArrowRight'?1:-1))}
 });
 function showGenerator(){
  displayLesson('');catalog.hidden=true;pack.hidden=false;$('practiceTool').hidden=false;
  globalThis.LAB_GENERATOR.mount($('practiceHost'),pack);
 }
 function restoreView(state){
  liveSearch=new URLSearchParams(location.search);
  if(state?.labGenerator){showGenerator();return}
  limit=Number.isSafeInteger(state?.labLimit)?state.labLimit:20;
  showPrefs();renderSearch();displayLesson(paramsNow().get('lesson')||'');
  if(catalog.hidden){const n=incomingStage();showStep(n,!!paramsNow().get('stage')&&n!==0);if(!paramsNow().get('stage')||n===0)window.scrollTo(0,0);}else restoreCatalog(state);
 }
 window.addEventListener('popstate',e=>restoreView(e.state));
 window.addEventListener('pageshow',e=>{if(e.persisted&&!catalog.hidden)restoreView(history.state)});
 $('practiceLaunch').onclick=()=>{
  rememberCatalog('practiceLaunch');
  try{history.pushState({labFromCatalog:true,labGenerator:true},'')}catch{}
  showGenerator();window.scrollTo(0,0);$('practiceBack').focus();
 };
 $('practiceBack').onclick=()=>route('');
 restoreView(history.state);
}
