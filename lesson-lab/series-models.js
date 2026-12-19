'use strict';
globalThis.SERIES_MODELS={formula(host){
 const el=id=>host.querySelector('#'+id);
 host.innerHTML=`<form id="costform"><div class="frac-form"><label>Взнос F, ₸<input id="f" type="number" min="0" max="900" value="120" required></label><label>Цена p, ₸<input id="p" type="number" min="1" max="500" value="80" required></label><label>Количество n<input id="n" type="number" min="0" max="10" value="3" required></label><label>Прогноз C, ₸<input id="forecast" type="number" min="0" step="1" placeholder="Введи итог"></label></div><p class="row"><button id="costdraw" class="primary" type="button">Построить полоску</button><button id="costcheck" type="button">Проверить прогноз</button></p></form><div class="svgframe"><svg id="costsvg" viewBox="0 0 540 98" role="img" aria-label="Полоска стоимости"></svg></div><p id="costout" class="clue">Запиши прогноз, прежде чем показать итог.</p><p id="costfeedback" class="status" role="status"></p>`;
 function render(check){
  const fields=['f','p','n'].map(el), o=el('costfeedback');
  if(fields.some(x=>!x.value||!x.checkValidity())){o.textContent='Введи целые числа в допустимых пределах. Цена за штуку не может быть нулём.';o.dataset.ok=false;return}
  const [a,b,n]=fields.map(x=>Number(x.value)),total=a+b*n,svg=el('costsvg');
  let x=14;const parts=[...(a?[['Взнос',a,'var(--amber)']]:[]),...Array.from({length:n},(_,i)=>[i+1,b,'var(--mint)'])];
  svg.innerHTML=parts.map(([label,v,color])=>{const w=512*v/total, start=x;x+=w;return '<rect x="'+start+'" y="27" width="'+w+'" height="43" fill="'+color+'" stroke="#132238"/>'+(w>38?'<text x="'+(start+w/2)+'" y="54" font-size="16" text-anchor="middle">'+v+'</text>':'')}).join('');
  svg.setAttribute('aria-label','Фиксированная часть '+a+' тенге, '+n+' долей по '+b+' тенге.');
  el('costout').textContent='C = '+a+' + '+b+' × '+n+' = '+total+' ₸. Обратная проверка: ('+total+' − '+a+') : '+b+' = '+n+'.';
  if(!check){o.textContent='Полоска построена.';delete o.dataset.ok;return}
  const g=el('forecast'),ok=g.value!==''&&g.checkValidity()&&Number(g.value)===total;
  o.textContent=ok?'Прогноз верен.':g.value===''?'Сначала введи прогноз.':'Не совпало: проверь, что взнос прибавляется только один раз.';o.dataset.ok=ok;
 }
 el('costform').onsubmit=e=>e.preventDefault();el('costdraw').onclick=()=>render(false);el('costform').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();render(e.target.id==='forecast')}};el('costcheck').onclick=()=>render(true);
}};
globalThis.SERIES_MODELS.python=function(host){
 const cases=globalThis.PY_LESSON_CASES, el=id=>host.querySelector('#'+id);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 host.innerHTML=`<p class="note">Это пошаговое воспроизведение проверенных примеров Python, не редактор и не полноценный интерпретатор. Свой код сюда вводить нельзя.</p>
 <label>Программа<select id="pycase">${Object.entries(cases).filter(([k])=>k!=='fixed').map(([k,c])=>'<option value="'+k+'">'+esc(c.name)+'</option>').join('')}</select></label>
 <div class="cards"><section class="card"><h3>Код</h3><ol id="pycode" class="codeLines"></ol></section><section class="card"><h3>Таблица переменных</h3><table class="traceTable"><thead><tr><th>Имя</th><th>Тип</th><th>Значение</th></tr></thead><tbody id="pyvars"></tbody></table><h3>Вывод</h3><pre id="pyout" aria-live="polite"></pre></section></div>
 <p id="pystep" role="status"></p><div class="row"><button id="pyprev" type="button">Назад по строкам</button><button id="pynext" class="primary" type="button">Следующая строка</button><button id="pyreset" type="button">Сброс трассы</button><button id="pyfix" type="button" hidden>Исправить имя и начать снова</button></div>
 <p><label for="pyguess">Прогноз вывода (или NameError)</label><textarea id="pyguess" rows="2" maxlength="150"></textarea></p><button id="pycheck" type="button">Сверить прогноз</button><p id="pystatus" class="status" role="status"></p>`;
 let key='assign',step=-1;
 function draw(){
  const c=cases[key],f=c.frames[step],prev=c.frames[step-1];
  el('pycode').innerHTML=c.code.split('\n').map((l,i)=>'<li '+(f?.line===i+1?'aria-current="step"':'')+'><code>'+esc(l)+'</code></li>').join('');
  const changes=Object.entries(f?.variables||{});
  el('pyvars').innerHTML=changes.length?changes.map(([n,v])=>'<tr><td>'+esc(n)+'</td><td>'+esc(v.type)+'</td><td><code>'+esc(v.value)+'</code>'+(!prev?.variables[n]||prev.variables[n].value!==v.value?' <small>изменилось</small>':'')+'</td></tr>').join(''):'<tr><td colspan="3">Пока нет переменных</td></tr>';
  el('pyout').textContent=(f?.output||'')+(f?.error||'')||'Пока нет вывода';
  el('pystep').textContent=f?'После строки '+f.line+' · шаг '+(step+1)+' из '+c.frames.length:'Перед запуском';
  el('pyfix').hidden=key!=='bug'||!f?.error;
  el('pyprev').disabled=step<0;el('pynext').disabled=step>=c.frames.length-1;
 }
 function reset(){step=-1;el('pyguess').value='';el('pystatus').textContent='';delete el('pystatus').dataset.ok;draw()}
 el('pycase').onchange=e=>{key=e.target.value;reset()};
 el('pynext').onclick=()=>{if(step<cases[key].frames.length-1){step++;draw();if(el('pynext').disabled)el(el('pyfix').hidden?'pyreset':'pyfix').focus()}};
 el('pyprev').onclick=()=>{if(step>=0){step--;draw();if(el('pyprev').disabled)el('pynext').focus()}};
 el('pyreset').onclick=reset;el('pyfix').onclick=()=>{key='fixed';reset();el('pynext').focus()};
 el('pycheck').onclick=()=>{const c=cases[key],v=el('pyguess').value.trim(),ok=v===(c.error||c.expected.trim());el('pystatus').dataset.ok=ok;el('pystatus').textContent=!v?'Введи прогноз.':ok?'Прогноз верен.':'Пока не совпало. Пройди строки и проверь, на какой строке меняется вывод.'};
 draw();
};
function miniModel(host,fields,build){
 const g=id=>host.querySelector('#'+id);
 host.innerHTML='<div id="modelControls" role="group" aria-label="Исходные данные"><div class="frac-form">'+fields.map(([id,t,value,min,max])=>'<label>'+t+'<input id="'+id+'" type="number" required step="1" min="'+min+'" max="'+max+'" value="'+value+'"></label>').join('')+'</div><p><button class="primary" id="modelRun" type="button">Обновить модель</button></p></div><div class="svgframe"><svg id="modelSvg" viewBox="0 0 540 245" role="img"></svg></div><p id="modelOut" class="clue status" role="status"></p>';
 const svg=g('modelSvg'),out=g('modelOut');
 function clear(){
  svg.replaceChildren();svg.removeAttribute('aria-label');svg.parentElement.hidden=true;
  delete out.dataset.ok;out.textContent='Условия изменились. Нажми «Обновить модель».';
 }
 function update(){
  const values=fields.map(([id,title,,min,max])=>({input:g(id),title,min,max}));
  values.forEach(({input})=>input.removeAttribute('aria-invalid'));
  const bad=values.find(({input,min,max})=>input.value===''||!Number.isInteger(input.valueAsNumber)||input.valueAsNumber<min||input.valueAsNumber>max);
  if(bad){clear();bad.input.setAttribute('aria-invalid','true');out.dataset.ok=false;out.textContent=bad.title+': введи целое число от '+bad.min+' до '+bad.max+'.';return}
  const [visual,info]=build(...values.map(({input})=>input.valueAsNumber));
  svg.innerHTML=visual;svg.parentElement.hidden=!visual;
  if(visual)svg.setAttribute('aria-label',info);else svg.removeAttribute('aria-label');
  out.dataset.ok=Boolean(visual);out.textContent=info;
 }
 g('modelRun').addEventListener('click',update);
 fields.forEach(([id])=>{
  const input=g(id);
  input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');clear()});
  input.addEventListener('keydown',event=>{
   if(event.key==='Enter'&&!event.isComposing){event.preventDefault();update()}
  });
 });
 update();
}
globalThis.SERIES_MODELS.poly=host=>miniModel(host,[['freq1','Частота 1',2,0,10],['freq2','Частота 2',1,0,10],['freq3','Частота 3',3,0,10],['freq4','Частота 4',1,0,10]],(...y)=>{
 const top=Math.max(1,...y),step=Math.min(1,top),ys=v=>205-164*v/top,xs=i=>95+i*118,total=y.reduce((a,b)=>a+b,0);
 const grid=Array.from({length:top+1},(_,i)=>'<path d="M58 '+ys(i)+'H480" stroke="#a2b4c9"/><text x="46" y="'+(ys(i)+4)+'" text-anchor="end" font-size="14">'+i+'</text>').join('');
 const plot=y.map((v,i)=>xs(i)+','+ys(v)).join(' ');
 const pts=y.map((v,i)=>'<circle cx="'+xs(i)+'" cy="'+ys(v)+'" r="6" fill="#00685f"/><text x="'+xs(i)+'" y="231" text-anchor="middle" font-size="18">'+(i+1)+'</text>').join('');
 const max=y.flatMap((v,i)=>v===top?[i+1]:[]);
 return ['<text x="58" y="24" font-size="17">Частота</text>'+grid+'<path d="M58 34V205H480" fill="none" stroke="#122d4d" stroke-width="2"/><polyline points="'+plot+'" fill="none" stroke="#00685f" stroke-width="4"/>'+pts+'<text x="468" y="231" font-size="15">Значение</text>',total+' наблюдений. '+(total?'Наибольшая частота '+top+' при x = '+max.join(', ')+'.':'Выборка пуста: нет самого частого значения.')];
});
globalThis.SERIES_MODELS.triangle=host=>miniModel(host,[['side','Боковая сторона, см',9,1,30],['base','Основание, см',8,1,50]],(s,b)=>{
 if(b>=2*s)return ['', 'Треугольника нет: основание должно быть меньше '+(2*s)+' см.'];
 const h=Math.sqrt(s*s-b*b/4),scale=Math.min(330/b,144/h),l=270-b*scale/2,r=270+b*scale/2,y=199-h*scale;
 return ['<path d="M'+l+' 199L270 '+y+'L'+r+' 199Z" fill="#def7ee" stroke="#122d4d" stroke-width="3"/><path d="M270 '+y+'V199" stroke="#00685f" stroke-width="2" stroke-dasharray="7 4"/><path d="M270 187H282V199" fill="none" stroke="#122d4d" stroke-width="2"/><text x="270" y="'+(y-12)+'" text-anchor="middle" font-size="19">A</text><text x="'+(l-12)+'" y="221" font-size="19">B</text><text x="265" y="227" font-size="19">M</text><text x="'+(r+6)+'" y="221" font-size="19">C</text><text x="380" y="37" font-size="16">AB = AC = '+s+' см</text><text x="380" y="57" font-size="16">BC = '+b+' см</text>','Периметр: '+(2*s+b)+' см. BM = MC = '+String(b/2).replace('.',',')+' см; AM ⟂ BC.'];
});
globalThis.SERIES_MODELS.radical=host=>miniModel(host,[['rA','Коэффициент a (a > 0)',2,1,8],['rB','Свободный член b',1,-12,12],['rC','Правая часть c',3,-8,8],['rS','Знак: 0 — ≤, 1 — ≥',0,0,1]],(a,b,c,mode)=>{
 const exact=x=>{let n=x,d=a;for(let t=Math.min(Math.abs(n),d);t>1;t--)if(n%t===0&&d%t===0){n/=t;d/=t;break}return d===1||n===0?String(n/d):n+'/'+d};
 const left=-b/a, bound=(c*c-b)/a, l=exact(-b),r=exact(c*c-b),kind=mode?(c<=0?'domain':'ray'):(c<0?'empty':'segment');
 const min=left-2,max=Math.max(left+2,c>=0?bound+2:left+2),x=v=>45+450*(v-min)/(max-min);
 const xlabel=(pos,t,y)=>'<text x="'+pos+'" y="'+y+'" text-anchor="middle" font-size="17">'+t+'</text>';
 const line=(lft,rgt,yy,col)=>'<path d="M'+lft+' '+yy+'H'+rgt+'" stroke="'+col+'" stroke-width="5"/>';
 const point=(xx,yy)=>'<circle cx="'+xx+'" cy="'+yy+'" r="6" fill="#00685f"/>';
 const ray=(xx,yy)=>line(xx,496,yy,'#00685f')+point(xx,yy)+'<path d="M486 '+(yy-6)+'L496 '+yy+'L486 '+(yy+6)+'" fill="none" stroke="#00685f" stroke-width="3"/>';
 const od='<text x="45" y="32" font-size="18">ОДЗ</text>'+line(42,500,63,'#a2b4c9')+ray(x(left),63)+xlabel(x(left),l,92);
 let sol='<text x="45" y="129" font-size="18">Решение</text>'+line(42,500,158,'#a2b4c9'), ans;
 if(kind==='empty'){sol+=xlabel(275,'Нет решений',198);ans='∅: квадратный корень неотрицателен.'}
 if(kind==='domain'){sol+=ray(x(left),158)+xlabel(x(left),l,196);ans='['+l+'; +∞): подходит вся ОДЗ.'}
 if(kind==='ray'){sol+=ray(x(bound),158)+xlabel(x(bound),r,196);ans='['+r+'; +∞).'}
 if(kind==='segment'){sol+=line(x(left),x(bound),158,'#00685f')+point(x(left),158)+point(x(bound),158)+xlabel(x(left),l,196)+(bound!==left?xlabel(x(bound),r,220):'');ans=bound===left?'{'+l+'} (одна точка).':'['+l+'; '+r+'].'}
 return [od+sol,'√('+a+'x '+(b<0?'− '+Math.abs(b):'+ '+b)+') '+(mode?'≥':'≤')+' '+c+'. ОДЗ: x ≥ '+l+'. Ответ: '+ans];
});
globalThis.SERIES_MODELS.distance=host=>miniModel(host,[['plA','Коэффициент A',3,-20,20],['plB','Коэффициент B',4,-20,20],['plC','Коэффициент C',0,-20,20],['plD','Коэффициент D',0,-50,50],['ptX','Координата x₀',3,-20,20],['ptY','Координата y₀',4,-20,20],['ptZ','Координата z₀',1,-20,20]],(a,b,c,d,x,y,z)=>{
 const n2=a*a+b*b+c*c;if(!n2)return ['', 'Это не плоскость: хотя бы один из A, B, C должен быть ненулевым.'];
 const dot=a*x+b*y+c*z+d,n=Math.sqrt(n2),dist=Math.abs(dot)/n;
 const hNumerators=[x*n2-dot*a,y*n2-dot*b,z*n2-dot*c], h=hNumerators.map(v=>v/n2);
 const f=v=>String(+v.toFixed(3)).replace('.',',');
 const distanceExact=dot===0||(Number.isInteger(n)&&Math.abs(dot)*1000%n===0);
 const footExact=hNumerators.every(v=>v*1000%n2===0);
 const label='Подстановка: |'+dot+'| / √'+n2+'. Расстояние: '+(distanceExact?'':'≈ ')+f(dist)+'. H '+(footExact?'=':'≈')+' ('+h.map(f).join('; ')+').';
 const same=dot===0, yy=same?154:45;
 return ['<path d="M104 124H425L359 208H45Z" fill="#def7ee" stroke="#00685f" stroke-width="3"/><text x="63" y="226" font-size="17">Плоскость (схема, не в масштабе)</text><path d="M245 '+yy+'V154" stroke="#122d4d" stroke-width="4"/><path d="M245 141H258V154" fill="none" stroke="#122d4d" stroke-width="2"/><circle cx="245" cy="154" r="5" fill="#00685f"/><circle cx="245" cy="'+yy+'" r="7" fill="#62328f"/><text x="262" y="'+(yy-5)+'" font-size="18">'+(same?'M = H':'M')+'</text>'+(same?'':'<text x="262" y="175" font-size="18">H</text><text x="264" y="100" font-size="18">d '+(distanceExact?'=':'≈')+' '+f(dist)+'</text>'),label];
});

// Models are usable in a sandbox without form submissions.
globalThis.SERIES_MODELS.portions=function(host){
 host.innerHTML='<div class="frac-form"><label>Объём, л<input id="revV" value="1 1/4"></label><label>Порция, л<input id="revP" value="3/8"></label><label>Полных порций<input id="revQ" inputmode="numeric"></label><label>Остаток, л<input id="revR"></label></div><p class="row"><button type="button" id="revCheck" class="primary">Проверить прогноз</button><button type="button" id="revDraw">Показать модель</button></p><div id="revModel"></div><p id="revOut" class="status" role="status"></p>';
 const el=id=>host.querySelector('#'+id), ids=['revV','revP','revQ','revR'], {parse,div,eq,ratText}=globalThis.PortalFraction;
 const clear=()=>{el('revModel').replaceChildren();el('revOut').textContent='';delete el('revOut').dataset.ok};
 function update(check){
  clear();
  try{
   const v=parse(el('revV').value),p=parse(el('revP').value);
   if(v[0]<0n||p[0]<=0n)throw Error('Объём не может быть отрицательным, а размер порции должен быть больше нуля.');
   const t=div(v,p),q=t[0]/t[1], r=parse(ratText([v[0]*p[1]-q*p[0]*v[1],v[1]*p[1]]));
   if(q>24n)throw Error('Для наглядности введите значения не более чем на 24 полные порции.');
   const ok=check&&eq(parse(el('revQ').value),[q,1n])&&eq(parse(el('revR').value),r);
   const count=Number(q),w=count?440/(count+(r[0]!==0n?1:0)):440;
   const tail=div(r,p), frac=Number(tail[0])/Number(tail[1]);
   el('revModel').innerHTML='<svg viewBox="0 0 480 75" role="img" aria-label="Полоска количества порций">'+Array.from({length:count},(_,i)=>'<rect x="'+(20+i*w)+'" y="12" width="'+w+'" height="30" fill="#84d5c0" stroke="#143a45"/>'+(count<=12?'<text x="'+(20+i*w+w/2)+'" y="33" text-anchor="middle" font-size="15">'+(i+1)+'</text>':'')).join('')+(r[0]!==0n?'<rect x="'+(20+count*w)+'" y="12" width="'+w+'" height="30" fill="none" stroke="#735315" stroke-dasharray="4 3"/><rect x="'+(20+count*w)+'" y="12" width="'+w*frac+'" height="30" fill="#ffc568" stroke="#735315"/>':'')+'<text x="20" y="65" font-size="17">Зелёный: целая порция; жёлтый: остаток.</text></svg>';
   el('revOut').textContent=(check?(ok?'Верно. ':'Сверь прогноз с моделью. '):'')+'Полных порций: '+q+'; остаток: '+ratText(r)+' л. Проверка: '+q+' × '+ratText(p)+' + '+ratText(r)+' = '+ratText(v)+' л.';
   if(check)el('revOut').dataset.ok=ok;
  }catch(e){el('revOut').textContent=e.message;el('revOut').dataset.ok=false}
 }
 el('revCheck').onclick=()=>update(true);el('revDraw').onclick=()=>update(false);
 ids.forEach(id=>{el(id).oninput=clear;el(id).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();update(true)}}});
};
globalThis.SERIES_MODELS.emblem=function(host){
 host.innerHTML='<div class="row"><label>Фигура<select id="emKind"><option value="circle">Круг</option><option value="box">Прямоугольник</option><option value="tri">Треугольник</option><option value="diamond">Ромб</option></select></label><label>Цвет<select id="emColor"><option value="#007c83">Бирюзовый</option><option value="#e9a128">Золотой</option><option value="#8950a1">Фиолетовый</option><option value="#245895">Синий</option></select></label><button type="button" id="emAdd">Добавить фигуру</button></div><svg id="emCanvas" viewBox="0 0 360 185" role="img" aria-label="Эмблема на холсте"></svg><div id="emLayers" aria-label="Слои снизу вверх"></div><p class="row">'+[['emUp','Выше'],['emDown','Ниже'],['emAll','Выделить все'],['emGroup','Сгруппировать'],['emLeft','← Сдвинуть'],['emRight','Сдвинуть →'],['emUndo','Отменить'],['emCheck','Проверить критерии']].map(([id,l])=>'<button type="button" id="'+id+'">'+l+'</button>').join('')+'</p><p id="emStatus" class="status" role="status"></p>';
 const el=id=>host.querySelector('#'+id), names={circle:'Круг',box:'Прямоугольник',tri:'Треугольник',diamond:'Ромб'};
 let state={objects:[],sel:[],group:false,reordered:false,moved:false}, hist=[];
 const say=s=>el('emStatus').textContent=s;
 function draw(){
  el('emCanvas').innerHTML='<rect x="1" y="1" width="358" height="183" rx="12" fill="#f3f8fc" stroke="#436784"/>'+state.objects.map(o=>{
   const s='fill="'+o.c+'" stroke="'+(state.sel.includes(o.id)?'#111c33':'#40566c')+'" stroke-width="'+(state.sel.includes(o.id)?'4':'1.5')+'"';
   const a={circle:'<circle cx="0" cy="0" r="36" '+s+'/>',box:'<rect x="-50" y="-38" width="100" height="76" rx="5" '+s+'/>',tri:'<polygon points="0,-40 46,38 -46,38" '+s+'/>',diamond:'<polygon points="0,-42 40,0 0,42 -40,0" '+s+'/>'}[o.k];
   return '<g transform="translate('+o.x+' '+o.y+')">'+a+'</g>';
  }).join('');
  const box=el('emLayers');box.innerHTML='<strong>Снизу вверх</strong> '+state.objects.map(o=>'<label><input type="checkbox" data-em="'+o.id+'" '+(state.sel.includes(o.id)?'checked':'')+' '+(state.group?'disabled':'')+'> '+names[o.k]+' '+o.id+'</label>').join(' ');
  box.querySelectorAll('input').forEach(f=>f.onchange=()=>{const id=+f.dataset.em;state.sel=f.checked?[...state.sel,id]:state.sel.filter(a=>a!==id);draw();box.querySelector('[data-em="'+id+'"]')?.focus()});
  el('emGroup').textContent=state.group?'Разгруппировать':'Сгруппировать';
 }
 function commit(fn,msg){hist.push(JSON.stringify(state));fn();draw();say(msg)}
 el('emAdd').onclick=()=>{if(state.group||state.objects.length>=6)return say('Разгруппируй или работай с уже добавленными фигурами (не более шести).');const i=state.objects.length+1;commit(()=>{state.objects.push({id:i,k:el('emKind').value,c:el('emColor').value,x:95+22*i,y:75+(i%3)*10});state.sel=[i]},'Фигура добавлена.')};
 function order(d){if(state.group||state.sel.length!==1)return say('Выбери одну фигуру вне группы.');const a=state.objects.findIndex(o=>o.id===state.sel[0]),b=a+d;if(b<0||b>=state.objects.length)return say('Фигура уже с этой стороны стопки.');commit(()=>{[state.objects[a],state.objects[b]]=[state.objects[b],state.objects[a]];state.reordered=true},'Порядок изменён; координаты прежние.')}
 el('emUp').onclick=()=>order(1);el('emDown').onclick=()=>order(-1);
 el('emAll').onclick=()=>{state.sel=state.objects.map(o=>o.id);draw();say('Все фигуры выделены.')};
 el('emGroup').onclick=()=>{if(state.group)return commit(()=>{state.group=false;state.sel=[]},'Фигуры разгруппированы.');if(state.objects.length<2||state.sel.length!==state.objects.length)return say('В этой модели выдели все фигуры (минимум две).');commit(()=>{state.group=true},'Создана одна группа.')};
 function move(d){const chosen=state.objects.filter(o=>state.sel.includes(o.id));if(!chosen.length)return say('Выбери элементы.');if(chosen.some(o=>o.x+d<52||o.x+d>308))return say('Следующий шаг вышел бы за пределы холста.');commit(()=>{chosen.forEach(o=>o.x+=d);if(state.group)state.moved=true},'Выбранные фигуры сдвинуты на '+Math.abs(d)+' единиц.')};
 el('emLeft').onclick=()=>move(-12);el('emRight').onclick=()=>move(12);
 el('emUndo').onclick=()=>{if(hist.length){state=JSON.parse(hist.pop());draw();say('Последнее изменение отменено.')}else say('Нет изменений для отмены.')};
 el('emCheck').onclick=()=>{const a=[['не менее трёх фигур',state.objects.length>=3],['два вида фигур',new Set(state.objects.map(o=>o.k)).size>=2],['изменён порядок',state.reordered],['сдвинута текущая группа',state.moved&&state.group]];say(a.map(([l,k])=>(k?'Да: ':'Ещё нет: ')+l).join('. ')+'. Попроси соседа оценить узнаваемость и контраст.')};
 draw();
};
