/* Original inline illustrations, no images, tracking or remote dependencies. */
(()=>{
const classes={
 '0':{name:'Школьная мастерская',tag:'КАТАЛОГ УРОКОВ',desc:'Выбери класс и раздел или найди урок по номеру.'},
 '5':{name:'Мир долей',tag:'5 КЛАСС · МАТЕМАТИКА',desc:'Разрезаем целое, сравниваем доли и собираем фигуры.'},
 '6':{name:'Лаборатория 6',tag:'6 КЛАСС · ИЗМЕРЕНИЯ И КОД',desc:'Измеряем, проверяем шаги и наблюдаем, как меняются данные.'},
 '7':{name:'Графики в движении',tag:'7 КЛАСС · ФОРМУЛЫ И ЧЕРТЕЖИ',desc:'Строим графики, двигаем точки и обосновываем выводы.'},
 '11':{name:'Научная мастерская',tag:'11 КЛАСС · АНАЛИЗ И ПРОСТРАНСТВО',desc:'Исследуем функции и сечения пространственных фигур.'}
};
const colors={0:['#4139b6','#51d3cf','#ffce67','#e1dbff'],5:['#933e0c','#ff9661','#ffd260','#fff2b3'],6:['#0a5269','#50d8bf','#5fb4fe','#d9fff4'],7:['#45278e','#b1a0ff','#f28ac9','#f1e8ff'],11:['#202b70','#808cf7','#fa9c86','#dfecff']};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function art(raw,sid=''){
 const g=classes[raw]?String(raw):'0';
 const [ink,c1,c2,shine]=colors[g];
 const common=`<ellipse cx="101" cy="89" rx="74" ry="13" fill="${ink}" opacity=".11"/><circle cx="165" cy="26" r="5" fill="${c2}"/><circle cx="37" cy="25" r="3" fill="${c1}"/><path d="M153 49h12m-6-6v12M40 74h10m-5-5v10" stroke="${ink}" stroke-width="2" opacity=".42"/>`;
 let scene;
 if(g==='5')scene=`<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M95 27a30 30 0 1 0 30 30H95z" fill="${c1}"/><path d="M95 57v30m0-30H65" opacity=".55"/><path d="M101 20a30 30 0 0 1 30 30h-30z" fill="${c2}"/><path d="M122 69h33v13c0 7-7 10-17 10s-16-3-16-10z" fill="${shine}"/><path d="M126 80h25" stroke="${c1}"/></g>`;
 else if(g==='6'&&sid==='inf')scene=`<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><rect x="48" y="24" width="103" height="60" rx="9" fill="${shine}"/><path d="M49 38h101M83 84l-6 9h46l-6-9" fill="${c2}"/><path d="m80 49-11 9 11 9m39-18 11 9-11 9m-13-19-11 22" stroke-linecap="round"/><circle cx="59" cy="31" r="1.4" fill="${ink}"/></g>`;
 else if(g==='6')scene=`<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><path d="M72 23h33m-28 0v48a12 12 0 0 0 24 0V23" fill="${shine}"/><path d="M78 49c8-6 15 6 23 0v22a12 12 0 0 1-24 0z" fill="${c1}"/><path d="M89 38h11m-8 23h7m-9 10h9M113 34h34v44h-34z" fill="${c2}"/><path d="M116 42h10m-10 9h6m-6 9h10m-10 9h6" stroke-linecap="round"/></g>`;
 else if(g==='7')scene=`<g stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M49 83V24m0 59h111" fill="none"/><path d="M66 69l37-44 46 44z" fill="${shine}"/><path d="m68 81 25-24 19 8 34-29" fill="none" stroke="${ink}"/><circle cx="93" cy="57" r="5" fill="${c2}"/><circle cx="146" cy="36" r="6" fill="${c1}"/></g>`;
 else if(g==='11')scene=`<g stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"><circle cx="99" cy="55" r="32" fill="${shine}"/><ellipse cx="99" cy="55" rx="14" ry="32" fill="none"/><ellipse cx="99" cy="55" rx="32" ry="12" fill="none"/><path d="m58 67 37 13 53-28-36-10z" fill="${c1}" opacity=".74"/><ellipse cx="100" cy="59" rx="25" ry="8" transform="rotate(-21 100 59)" fill="${c2}"/><circle cx="100" cy="59" r="3" fill="${ink}"/></g>`;
 else scene=`<g stroke="${ink}" stroke-width="3" stroke-linejoin="round"><rect x="55" y="28" width="58" height="57" rx="11" fill="${shine}"/><path d="M68 44h32m-32 12h21m-21 12h16" stroke-linecap="round"/><circle cx="121" cy="62" r="19" fill="${c1}"/><path d="m135 76 16 15m-36-29h12m-6-6v12" stroke-linecap="round"/></g>`;
 return `<svg class="lv-art" aria-hidden="true" focusable="false" viewBox="0 0 190 108" width="190" height="108">${common}${scene}</svg>`;
}
function scene(g,sid){return classes[g]||classes[0]}
const lab=Object.freeze({art,scene});
globalThis.LessonVisual=lab;
if(typeof document==='undefined')return;
const p=location.pathname;
const legacy=p.match(/\/(grade-5\.html|lesson-5-\d{3}\.html)$/), inf=p.match(/\/informatics-6\/(?:index\.html|lesson-\d{2}\.html)?$/);
if(!legacy&&!inf)return;
const g=legacy?'5':'6',sid=legacy?'math':'inf';
const title=legacy?(p.endsWith('/grade-5.html')?document.querySelector('main h2'):document.querySelector('main h2')):document.querySelector('header h1,main h1,h1');
if(!title||title.parentElement.classList.contains('lv-legacy-title'))return;
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL((inf?'../':'')+'lesson-lab/visual.css?v=114',location.href);
document.head.append(css);document.body.classList.add('lv-legacy');document.body.dataset.lvGrade=g;
const box=document.createElement('div');box.className='lv-legacy-title';box.dataset.lvGrade=g;
const words=document.createElement('div');const badge=document.createElement('p');badge.className='lv-label';badge.textContent=legacy?'Мир долей · 5 класс':'Лаборатория 6 · Информатика';
const top=document.createElement('a');top.className='lv-legacy-map';top.href=new URL((inf?'../':'')+'lesson-lab/?subject='+sid+'&grade='+g+'#find',location.href);top.textContent='Все темы в каталоге →';
title.before(box);box.append(words);words.append(badge,title,top);box.insertAdjacentHTML('beforeend',art(g,sid));
})();
