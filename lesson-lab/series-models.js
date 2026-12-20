function labPolyNotation(terms) {
 const out=[];
 for(const [n,v] of terms){
  if(!n)continue;
  const body=(v&&Math.abs(n)===1?'':String(Math.abs(n)))+v;
  out.push(out.length?(n<0?' − ':' + ')+body:(n<0?'−':'')+body);
 }
 return out.join('')||'0';
}
const labLinearNotation=(k,b)=>labPolyNotation([[k,'x'],[b,'']]);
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
function miniModel(host,fields,build,prediction=null){
 const g=id=>host.querySelector('#'+id);
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const controls=([id,t,value,min,max,options])=>options?
  '<fieldset class="model-choices" id="'+id+'"><legend>'+esc(t)+'</legend><div>'+options.map((name,i)=>'<label><input type="radio" name="'+id+'" value="'+(min+i)+'" '+(min+i===value?'checked':'')+'><span>'+esc(name)+'</span></label>').join('')+'</div></fieldset>':
  '<label>'+esc(t)+'<input id="'+id+'" type="number" required step="1" min="'+min+'" max="'+max+'" value="'+value+'"></label>';
 host.innerHTML='<div id="modelControls" role="group" aria-label="Исходные данные"><div class="frac-form">'+fields.map(controls).join('')+'</div><p><button class="primary" id="modelRun" type="button">Обновить модель</button></p></div><div class="svgframe"><svg id="modelSvg" viewBox="0 0 540 245" role="img"></svg></div><p id="modelOut" class="clue status" role="status"></p>';
 const svg=g('modelSvg'),out=g('modelOut');
 function clear(){
  svg.replaceChildren();svg.removeAttribute('aria-label');svg.parentElement.hidden=true;
  delete out.dataset.ok;out.textContent='Условия изменились. Нажми «Обновить модель».';
 }
 function update(reveal=true){
  const values=fields.map(([id,title,,min,max,options])=>{
   const input=g(id), n=options?Number(input.querySelector('input:checked')?.value):input.valueAsNumber;
   return {input,title,min,max,n};
  });
  values.forEach(({input})=>input.removeAttribute('aria-invalid'));
  const bad=values.find(({input,n,min,max})=>(input.id!==prediction||reveal)&&(!Number.isInteger(n)||n<min||n>max));
  if(bad){clear();bad.input.setAttribute('aria-invalid','true');out.dataset.ok=false;out.textContent=bad.input.tagName==='FIELDSET'?'Сначала выбери один вариант прогноза.':bad.title+': введи целое число от '+bad.min+' до '+bad.max+'.';return}
  try {
   const result=build(...values.map(({input,n})=>input.id===prediction&&!reveal?null:n));
   const [visual,info]=Array.isArray(result)?result:[result.svg,result.text];
   svg.setAttribute('viewBox',result.view||'0 0 540 245');
   svg.innerHTML=visual;svg.parentElement.hidden=!visual;
   if(visual)svg.setAttribute('aria-label',result.label||info);else svg.removeAttribute('aria-label');
   if(prediction&&!reveal)delete out.dataset.ok;
   else out.dataset.ok=result.ok??Boolean(visual);
   out.textContent=info;
  }catch(err){clear();out.dataset.ok=false;out.textContent=err.message}
 }
 if(prediction)g('modelRun').textContent='Проверить прогноз';
 g('modelRun').addEventListener('click',()=>update());
 fields.forEach(([id,,,,,options])=>{
  const input=g(id);
  const pending=()=>{
   if(id!==prediction&&prediction){const target=g(prediction);if(target.tagName==='FIELDSET')target.querySelectorAll('input').forEach(r=>r.checked=false);else target.value='';}
   input.removeAttribute('aria-invalid');
   if(prediction)update(false);else clear();
  };
  if(options){input.addEventListener('change',prediction?pending:()=>update());if(id===prediction)input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();update()}});return}
  input.addEventListener('input',pending);
  input.addEventListener('keydown',event=>{
   if(event.key==='Enter'&&!event.isComposing){event.preventDefault();update()}
  });
 });
 update(!prediction);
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
globalThis.SERIES_MODELS.radical=host=>miniModel(host,[['rA','Коэффициент a (a > 0)',2,1,8],['rB','Свободный член b',1,-12,12],['rC','Правая часть c',3,-8,8],['rS',"Знак неравенства",0,0,1,["≤ — меньше или равно", "≥ — больше или равно"]]],(a,b,c,mode)=>{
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
 el('emGroup').onclick=()=>{if(state.group)return commit(()=>{state.group=false;state.sel=[]},'Фигуры разгруппированы.');if(state.objects.length<2||state.sel.length!==state.objects.length)return say('В этой модели выдели все фигуры (минимум две).');commit(()=>{state.group=true;state.moved=false},'Создана одна группа.')};
 function move(d){const chosen=state.objects.filter(o=>state.sel.includes(o.id));if(!chosen.length)return say('Выбери элементы.');if(chosen.some(o=>o.x+d<52||o.x+d>308))return say('Следующий шаг вышел бы за пределы холста.');commit(()=>{chosen.forEach(o=>o.x+=d);if(state.group)state.moved=true},'Выбранные фигуры сдвинуты на '+Math.abs(d)+' единиц.')};
 el('emLeft').onclick=()=>move(-12);el('emRight').onclick=()=>move(12);
 el('emUndo').onclick=()=>{if(hist.length){state=JSON.parse(hist.pop());draw();say('Последнее изменение отменено.')}else say('Нет изменений для отмены.')};
 el('emCheck').onclick=()=>{const a=[['не менее трёх фигур',state.objects.length>=3],['два вида фигур',new Set(state.objects.map(o=>o.k)).size>=2],['изменён порядок',state.reordered],['сдвинута текущая группа',state.moved&&state.group]];say(a.map(([l,k])=>(k?'Да: ':'Ещё нет: ')+l).join('. ')+'. Попроси соседа оценить узнаваемость и контраст.')};
 draw();
};

globalThis.SERIES_MODELS.balance6=function(host){
 host.innerHTML='<div class="frac-form"><label>Пакетов слева<input id="balA" type="number" min="1" max="6" value="3"></label><label>Фишек рядом<input id="balB" type="number" min="0" max="12" value="2"></label><label>Фишек справа<input id="balC" type="number" min="0" max="30" value="14"></label></div><p class="row"><button type="button" id="balReset">Построить</button><button type="button" id="balTake">Убрать равное</button><button type="button" id="balDivide">Разделить обе части</button></p><div id="balSvg"></div><p id="balOut" role="status"></p>';
 const e=id=>host.querySelector('#'+id);let a,b,c,step;
 function draw(){
  e('balSvg').innerHTML='<svg viewBox="0 0 480 142" role="img" aria-label="Схема равных чаш"><path d="M50 96H194M286 96H430M122 96V112H358V96M240 112V132" fill="none" stroke="#315a78" stroke-width="4"/><g fill="#315a78" text-anchor="middle" font-size="26"><text x="122" y="75">'+(step===2?'x':a+'x'+(step===0?' + '+b:''))+'</text><text x="358" y="75">'+(step===2?PortalFraction.ratText(PortalFraction.parse((c-b)+'/'+a)):c-(step===1?b:0))+'</text></g></svg>';
  e('balOut').textContent=step===0?a+'x + '+b+' = '+c:step===1?'Убрали по '+b+': '+a+'x = '+(c-b):'Разделили обе части на '+a+'. x = '+PortalFraction.ratText(PortalFraction.parse((c-b)+'/'+a))+'.';
  e('balTake').disabled=step!==0;e('balDivide').disabled=step!==1;
 }
 function init(){
  const inputs=['balA','balB','balC'].map(e);e('balSvg').replaceChildren();e('balTake').disabled=e('balDivide').disabled=true;
  if(inputs.some(f=>!f.value||!f.checkValidity())){e('balOut').textContent='Заполни целые числа в обозначенных пределах.';return}
  [a,b,c]=inputs.map(f=>Number(f.value));
  if(c<b){e('balOut').textContent='На физических весах этой модели справа должно быть не меньше фишек, чем рядом с пакетами. В обычном уравнении отрицательный корень возможен.';return}
  step=0;draw()
 }
 e('balReset').onclick=init;e('balTake').onclick=()=>{step=1;draw()};e('balDivide').onclick=()=>{step=2;draw()};
 ['balA','balB','balC'].forEach(id=>{e(id).oninput=()=>{e('balSvg').replaceChildren();e('balOut').textContent='Параметры изменились. Построй заново.';e('balTake').disabled=e('balDivide').disabled=true};e(id).onkeydown=h=>{if(h.key==='Enter')init()}});
 init();
};
globalThis.SERIES_MODELS.square7=function(host){
 miniModel(host,[['squareA','Большая сторона a',8,2,18],['squareB','Меньшая сторона b',3,1,17]],(a,b)=>{
  if(b>=a)throw Error('В модели вырезаем квадрат меньшего размера: b < a.');
  const w=140/a, A=a*w,B=b*w,d=A-B, x=30,y=20;
  return {svg:'<rect x="'+x+'" y="'+y+'" width="'+A+'" height="'+d+'" fill="#79d5b9" stroke="#174d53"/><rect x="'+x+'" y="'+(y+d)+'" width="'+d+'" height="'+B+'" fill="#ffd170" stroke="#174d53"/><rect x="'+(x+d)+'" y="'+(y+d)+'" width="'+B+'" height="'+B+'" fill="white" stroke="#174d53" stroke-dasharray="4 4"/><path d="M198 86h28m-8-7 8 7-8 7" fill="none" stroke="#174d53" stroke-width="3"/><rect x="238" y="36" width="'+A+'" height="'+d+'" fill="#79d5b9" stroke="#174d53"/><rect x="'+(238+A)+'" y="36" width="'+B+'" height="'+d+'" fill="#ffd170" stroke="#174d53"/><text x="30" y="187" font-size="15">Вырезали b²</text><text x="240" y="187" font-size="15">Собрали (a + b) × (a − b)</text>',view:'0 0 530 204',label:'Из квадрата вырезан b²; две оставшиеся части образуют прямоугольник.',text:a+'² − '+b+'² = '+(a+b)+' × '+(a-b)+' = '+(a*a-b*b)+'.'};
 });
};
globalThis.SERIES_MODELS.secant7=function(host){
 host.innerHTML='<div class="frac-form"><label>Наклон нижней прямой, °<input id="angleSl" type="range" min="-24" max="24" value="0"></label><label>Отметить пару<select id="angleType"><option value="alt">Накрест лежащие</option><option value="same">Односторонние</option><option value="cor">Соответственные</option></select></label></div><div id="angleDraw"></div><p id="angleOut" class="status" role="status"></p>';
 const e=id=>host.querySelector('#'+id);
 function draw(){
  const deg=Number(e('angleSl').value),m=Math.tan(deg*Math.PI/180),typ=e('angleType').value;
  const bot={alt:[31,-13],same:[-48,-18],cor:[-14,23]}[typ], top=[-14,23];
  e('angleDraw').innerHTML='<svg viewBox="0 0 460 235" role="img" aria-label="Две прямые и секущая, выделена выбранная пара"><g stroke="#204764" stroke-width="3"><path d="M40 65H420M135 18L304 220"/><path d="M85 '+(156-165*m)+'L415 '+(156+165*m)+'"/></g><g fill="#f7bd55" stroke="#782e00" stroke-width="2"><circle cx="'+(174+top[0])+'" cy="'+(65+top[1])+'" r="8"/><circle cx="'+(250+bot[0])+'" cy="'+(156+bot[1]+m*bot[0])+'" r="8"/></g></svg>';
  e('angleOut').textContent='Наклон: '+deg+'°. '+{alt:'Оба внутри, по разные стороны секущей.',same:'Оба внутри, на одной стороне секущей.',cor:'Та же относительная позиция у двух вершин (один внутри, другой снаружи).'}[typ];
 }
 e('angleSl').oninput=draw;e('angleType').onchange=draw;draw();
};
globalThis.SERIES_MODELS.complex11=host=>miniModel(host,[['reZ','Действительная часть a',3,-16,16],['imZ','Мнимая часть b',4,-16,16]],(a,b)=>{
 const x=241+9*a,y=184-9*b,m=Math.hypot(a,b),rounded=Number.isInteger(m)?' = '+m:' ≈ '+m.toFixed(3).replace('.',',');
 return {view:'0 0 480 368',svg:'<defs><pattern id="zzgrid" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M9 0H0V9" fill="none" stroke="#dae7ee" stroke-width="1"/></pattern></defs><rect x="43" y="22" width="396" height="324" fill="url(#zzgrid)"/><path d="M44 184H439M241 346V22" stroke="#203c55" stroke-width="2"/><path d="M241 184L'+x+' '+y+'" stroke="#007d74" stroke-width="4"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="#b73b14"/><g fill="#203c55" font-size="18"><text x="402" y="177">Re</text><text x="248" y="35">Im</text></g>',label:'Комплексная плоскость, z имеет координаты '+a+' и '+b,text:'z = '+a+(b<0?' − ':' + ')+Math.abs(b)+'i; |z| = √'+(a*a+b*b)+(Number.isInteger(m)&&m===a*a+b*b?'':rounded)+'.'};
});
globalThis.SERIES_MODELS.cylinder11=function(host){
 miniModel(host,[['cylR','Радиус r, см',3,1,15],['cylH','Высота h, см',5,1,25],['cylView',"Что показать?",0,0,1,["Цилиндр", "Развёртка"]]],(r,h,mode)=>{
  const side=2*r*h,base=2*r*r;
  const svg=mode===1?'<g fill="#b7e8dc" stroke="#1b5863" stroke-width="2"><rect x="107" y="53" width="300" height="113"/><circle cx="150" cy="29" r="23"/><circle cx="350" cy="190" r="23"/></g><g fill="#172e4e" font-size="19"><text x="210" y="121">2πr = '+2*r+'π см</text><text x="414" y="110">h = '+h+'</text></g>':'<g stroke="#1b5863" stroke-width="2"><path d="M154 52 v114 a86 25 0 0 0 172 0 V52" fill="#b7e8dc"/><ellipse cx="240" cy="52" rx="86" ry="25" fill="#d9f4ea"/><path d="M240 52H326M340 52V166"/></g><g fill="#172e4e" font-size="19"><text x="264" y="47">r='+r+'</text><text x="348" y="114">h='+h+'</text></g>';
  return {svg,view:'0 0 520 224',label:mode?'Развёртка: прямоугольник и два круга, схематично':'Цилиндр, схематично',text:'Боковая: '+side+'π см²; два основания: '+base+'π см²; полная: '+(side+base)+'π см². Рисунок схематический.'};
 });
};
globalThis.SERIES_MODELS.primm6=function(host){
 host.innerHTML='<p>Модель трёх фиксированных строк, не произвольный интерпретатор. Начальное n: 0–99, шаг: 1–9.</p><div class="frac-form"><label>Начальное n<input id="pmN" type="number" min="0" max="99" value="0"></label><label>Шаг<input id="pmStep" type="number" min="1" max="9" value="1"></label><label>Заголовок<input id="pmTitle" maxlength="18" value="Шаг"></label><label>Прогноз второй строки<input id="pmGuess" type="text" inputmode="numeric"></label></div><p class="row"><button type="button" id="pmReset">Начать заново</button><button type="button" id="pmRun">Следующая строка</button></p><ol id="pmCode" class="codeLines"></ol><p id="pmVars"></p><pre id="pmOutput"></pre><p id="pmStatus" role="status"></p>';
 const e=id=>host.querySelector('#'+id);let step=-1;
 function draw(){
  const n=Number(e('pmN').value), k=Number(e('pmStep').value), t=e('pmTitle').value;
  const code=['n = '+n,'n = n + '+k,'print('+JSON.stringify(t+'\n')+' + str(n))'];
  e('pmCode').replaceChildren(...code.map((x,i)=>{const li=document.createElement('li');li.textContent=x;if(i===step)li.setAttribute('aria-current','step');return li}));
  e('pmVars').textContent=step<0?'Переменных ещё нет.':'n (int) = '+(step===0?n:n+k);
  e('pmOutput').textContent=step===2?t+'\n'+(n+k):'';
  e('pmRun').disabled=step===2;
  if(step===2){let same=false;try{same=PortalFraction.eq(PortalFraction.parse(e('pmGuess').value),[BigInt(n+k),1n])}catch{}e('pmStatus').textContent=same?'Прогноз совпал.':'Сравни прогноз со второй строкой.'}
 }
 function reset(){step=-1;e('pmStatus').textContent='';draw()}
 function next(){
  if(['pmN','pmStep'].some(id=>!e(id).value||!e(id).checkValidity())||!e('pmTitle').value.trim()){e('pmStatus').textContent='Заполни поля: n 0–99, шаг 1–9, заголовок не пустой.';return}
  if(step<2){step++;draw()}
 }
 e('pmRun').onclick=next;e('pmReset').onclick=reset;
 ['pmN','pmStep','pmTitle'].forEach(id=>e(id).oninput=reset);e('pmGuess').onkeydown=ev=>{if(ev.key==='Enter')next()};reset();
};

globalThis.SERIES_MODELS.absolute6=host=>miniModel(host,[['absCenter','Центр c',3,-9,9],['absRadius','Расстояние r',2,-5,6]],(c,r)=>{
 const pos=n=>254+n*14;
 const center=pos(c),l=pos(c-r),h=pos(c+r);
 const pts=r<0?'':r===0?'<circle cx="'+center+'" cy="76" r="8" fill="#00826a"/>':'<path d="M'+l+' 59H'+h+'" stroke="#006c58" stroke-width="3"/>'+[l,h].map(x=>'<circle cx="'+x+'" cy="76" r="7" fill="#00826a"/>').join('');
 const ticks=Array.from({length:31},(_,i)=>i-15).map(n=>'<path d="M'+pos(n)+' 72v10" stroke="#59736f"/>'+(n%2===0?'<text x="'+pos(n)+'" y="101" text-anchor="middle" font-size="13">'+n+'</text>':'')).join('');
 return {view:'0 0 510 115',svg:'<path d="M31 76h451" stroke="#304d60" stroke-width="2"/>'+ticks+'<path d="M'+center+' 22v48" stroke="#ae4619" stroke-width="3"/><text x="'+center+'" y="18" text-anchor="middle" font-size="14">центр '+c+'</text>'+pts,label:'Числовая прямая для уравнения с модулем.',text:r<0?'Решений нет: расстояние не бывает отрицательным.':r===0?'Один корень: '+c+'.':'Два корня: '+(c-r)+' и '+(c+r)+'.'};
});
globalThis.SERIES_MODELS.pydiv6=host=>miniModel(host,[['intN','Делимое n',17,-99,99],['intB','Делитель b (неотрицательный)',5,0,20]],(n,b)=>{
 if(b===0)throw Error('ZeroDivisionError: делитель равен нулю. Ни /, ни //, ни % не выполняются.');
 const q=Math.floor(n/b),r=n-b*q, normal=n/b;
 const visible=Number.isInteger(normal)?normal.toFixed(1):String(normal);
 const label=['/  '+visible,'//  '+q,'%  '+r];
 return {view:'0 0 510 105',svg:label.map((t,i)=>'<rect x="'+(12+164*i)+'" y="14" width="152" height="72" rx="8" fill="'+['#dbeefa','#b5e4db','#ffe4a8'][i]+'" stroke="#356272"/><text x="'+(88+164*i)+'" y="55" text-anchor="middle" font-size="'+(t.length>11?12:22)+'">'+t+'</text>').join(''),label:'Слева направо /, //, %. Десятичный результат / — как число с плавающей точкой.',text:n+' / '+b+' = '+visible+'; '+n+' // '+b+' = '+q+'; '+n+' % '+b+' = '+r+'. Проверка: '+n+' = '+b+' × ('+q+') + '+r+'.'};
});

globalThis.SERIES_MODELS.ratio6=host=>miniModel(host,[['ratiA','Жёлтые плитки',6,1,18],['ratiB','Синие плитки',9,1,18]],(a,b)=>{
 const scale=(x,y)=>PortalFraction.parse(x+'/'+y).join(':');
 const draw=(n,y,c)=>Array.from({length:n},(_,i)=>'<rect x="'+(18+i*25)+'" y="'+y+'" width="20" height="24" rx="4" fill="'+c+'"/>').join('');
 return {view:'0 0 480 110',svg:draw(a,18,'#e4a314')+draw(b,61,'#2877ab'),label:'Жёлтые и синие плитки двумя рядами.',text:'Жёлтые к синим: '+a+':'+b+' = '+scale(a,b)+'. Синие к жёлтым: '+scale(b,a)+'. Жёлтые ко всем: '+scale(a,a+b)+'.'};
});
globalThis.SERIES_MODELS.median6=function(host){
 host.innerHTML='<label>Числа через запятую (от 3 до 9 целых)<input id="medSet" value="8, 2, 8, 4, 3"></label><button type="button" id="medSort">Разложить по порядку</button><div id="medDraw"></div><p id="medOut" role="status"></p>';
 const e=id=>host.querySelector('#'+id);
 function update(){
  const v=e('medSet').value.split(',').map(x=>x.trim());e('medDraw').replaceChildren();
  if(v.length<3||v.length>9||v.some(x=>!/^[-+]?\d{1,2}$/.test(x))){e('medOut').textContent='Введи от 3 до 9 целых чисел от −99 до 99 через запятую.';return}
  const a=v.map(Number).sort((a,b)=>a-b),i=Math.floor((a.length-1)/2),j=Math.ceil((a.length-1)/2);
  e('medDraw').innerHTML='<div class="row">'+a.map((x,k)=>'<span class="'+(k===i||k===j?'availability available':'availability')+'">'+x+'</span>').join('')+'</div>';
  e('medOut').textContent='Упорядочено: '+a.join(', ')+'. Медиана: '+((a[i]+a[j])/2)+'. Размах: '+(a.at(-1)-a[0])+'.';
 }
 e('medSet').oninput=()=>{e('medDraw').replaceChildren();e('medOut').textContent='Данные изменились.'};
 e('medSet').onkeydown=x=>{if(x.key==='Enter')update()};e('medSort').onclick=update;update();
};
globalThis.SERIES_MODELS.folders6=function(host){
 const files=['plakat.png','plan.txt','tablitsa.csv'],groups=['Рисунки','Тексты','Таблицы'];
 host.innerHTML='<p><b>Проект →</b> Рисунки · Тексты · Таблицы</p>'+files.map((f,i)=>'<label>'+f+'<select id="file'+i+'"><option value="">Выбери папку</option>'+groups.map(g=>'<option>'+g+'</option>').join('')+'</select></label>').join('')+'<button type="button" id="fileCheck">Сверить дерево</button><p id="fileOut" role="status"></p>';
 const e=id=>host.querySelector('#'+id);
 e('fileCheck').onclick=()=>{const bad=files.map((f,i)=>e('file'+i).value===groups[i]?'':f).filter(Boolean);e('fileOut').textContent=bad.length?'Проверь назначение и расширение: '+bad.join(', ')+'.':'Верно: '+files.map((f,i)=>'Проект/'+groups[i]+'/'+f).join('; ')+'.'};
 files.forEach((_,i)=>e('file'+i).onchange=()=>e('fileOut').textContent='Дерево изменилось.');
};
globalThis.SERIES_MODELS.charts6=function(host){
 host.innerHTML='<label>Заголовок<input id="chTitle" maxlength="28" value="Книги за три дня"></label>';
 const title=host.querySelector('input'),slot=document.createElement('div');host.append(slot);
 miniModel(slot,[['chMon','Понедельник',6,1,20],['chTue','Вторник',8,1,20],['chWed','Среда',10,1,20],['chCut','Нижняя отметка шкалы',0,0,19]],(a,b,c,cut)=>{
  const data=[a,b,c],max=Math.max(...data),clean=title.value.trim().replace(/[&<>"']/g,'');
  if(!clean)throw Error('Впиши понятный заголовок.');
  if(cut>=Math.min(...data))throw Error('Нижняя отметка должна быть ниже всех столбцов.');
  const marks=data.map((x,i)=>{const left=60+i*140,h=(x-cut)*108/(max-cut);return '<rect x="'+left+'" y="'+(149-h)+'" width="76" height="'+h+'" fill="#258395"/><text x="'+(left+38)+'" y="'+(144-h)+'" text-anchor="middle" font-size="14">'+x+'</text><text x="'+(left+38)+'" y="171" text-anchor="middle" font-size="15">'+['Пн','Вт','Ср'][i]+'</text>'}).join('');
  return {view:'0 0 480 184',svg:'<text x="237" y="20" text-anchor="middle" font-size="17">'+clean+'</text>'+marks+'<path d="M38 149H461" stroke="#193853"/><text x="14" y="154" font-size="14">'+cut+'</text>',label:'Столбцы '+data.join(', ')+', основание шкалы '+cut,text:'Данные: '+data.join(', ')+'. Видимые высоты: '+data.map(x=>x-cut).join(', ')+'. '+(cut?'Шкала обрезана. Высоты нельзя сравнивать как исходные числа.':'Шкала от нуля; высоты соответствуют числам.')};
 });
 title.oninput=()=>slot.querySelector('#modelRun').click();
};
globalThis.SERIES_MODELS.scale7=host=>miniModel(host,[['scaleK','Целый масштаб k',3,1,6]],k=>{
 const grid=Array.from({length:k*k},(_,i)=>'<rect x="'+(23+i%k*24)+'" y="'+(25+Math.floor(i/k)*24)+'" width="23" height="23" fill="#9cdbcc" stroke="#294956"/>').join('');
 const layers=Array.from({length:k},(_,i)=>'<path d="M230 '+(153-i*18)+'h152l37 -15h-152Z" fill="#eed27e" stroke="#294956"/>').join('');
 return {view:'0 0 465 190',svg:grid+layers+'<text x="26" y="185" font-size="14">Клетки квадрата</text><text x="240" y="185" font-size="14">Слои куба</text>',label:'Квадрат из '+k*k+' клеток и '+k+' слоёв куба.',text:'Масштаб '+k+': площадь ×'+k*k+', объём ×'+k*k*k+'.'};
});
globalThis.SERIES_MODELS.domain7=host=>miniModel(host,[['holeC','Вычитаемое c в (x−c)',2,-4,4],['holeX','Пробное x',1,-6,6]],(c,x)=>{
 const coord=(x,y)=>[240+22*x,110-11*y],at=coord(c,c+3),point=coord(x,x+3);
 const svg='<path d="M40 110H430M240 205V15" stroke="#445f78"/><path d="M108 143L372 11" stroke="#218178" stroke-width="3"/><circle cx="'+at[0]+'" cy="'+at[1]+'" r="6" fill="white" stroke="#a23d13" stroke-width="3"/>'+(x===c?'':'<circle cx="'+point[0]+'" cy="'+point[1]+'" r="4" fill="#125b85"/>');
 return {view:'0 0 470 212',svg,label:'Прямая y=x+3 с выколотой точкой.',text:x===c?'При x = '+x+' исходный знаменатель равен 0. Точка выколота.':'При x = '+x+' значение '+(x+3)+'. Запрет: x ≠ '+c+'.'};
});
globalThis.SERIES_MODELS.segments7=host=>miniModel(host,[['segB','Координата B',3,-3,11]],b=>{
 const x=n=>160+27*n;
 const svg='<path d="M60 90H468" stroke="#425e7d" stroke-width="2"/>'+[[0,'A',40],[b,'B',70],[8,'C',122]].map(([n,t,y])=>'<circle cx="'+x(n)+'" cy="90" r="5" fill="#008271"/><text x="'+x(n)+'" y="'+y+'" text-anchor="middle" font-size="17">'+t+'='+n+'</text>').join('');
 return {view:'0 0 480 135',svg,label:'Три точки на координатной прямой.',text:'AB = '+Math.abs(b)+', BC = '+Math.abs(8-b)+', AC = 8. AB + BC = '+(Math.abs(b)+Math.abs(8-b))+'.'};
});
globalThis.SERIES_MODELS.circle7=host=>miniModel(host,[['cirR','Радиус r',5,1,10],['cirD','Расстояние d',3,0,12]],(r,d)=>{
 const y=125-d*9, rr=r*9, delta=Math.sqrt(Math.max(0,r*r-d*d))*9;
 const xs=d<r?[220-delta,220+delta]:d===r?[220]:[];
 const svg='<circle cx="220" cy="125" r="'+rr+'" fill="#def6f3" stroke="#15575d" stroke-width="3"/><path d="M60 '+y+'H380" stroke="#9a5010" stroke-width="3"/><path d="M220 125V'+y+'" stroke="#15575d" stroke-dasharray="4 4"/><circle cx="220" cy="125" r="3" fill="#172d42"/>'+xs.map(x=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ac3822"/>').join('');
 return {view:'0 0 440 226',svg,label:'Окружность и прямая на заданном расстоянии.',text:'Общих точек: '+xs.length+'. '+(xs.length===1?'Касательная.':xs.length===2?'Секущая.':'Прямая не пересекает окружность.')};
});
globalThis.SERIES_MODELS.anti11=host=>miniModel(host,[['antiA','Коэффициент a',2,-4,4],['antiC','Постоянная C',3,-6,6]],(a,c)=>{
 const xy=(x,y)=>[240+52*x,126-5*y];
 const poly=Array.from({length:53},(_,i)=>{const x=-2+i/13;return xy(x,a*x*x+c).join(',')}).join(' ');
 const svg='<path d="M98 126H397M240 9V231" stroke="#466784"/><polyline points="'+poly+'" fill="none" stroke="#19887f" stroke-width="4"/><circle cx="240" cy="'+xy(0,c)[1]+'" r="5" fill="#c24a21"/><text x="250" y="'+(xy(0,c)[1]-8)+'" font-size="17">F(0)</text>';
 return {view:'0 0 480 240',svg,label:'График первообразной и значение в нуле.',text:'F(0) = '+c+'; F′(x) = '+(2*a)+'x; F′(1) = '+(2*a)+'.'};
});
globalThis.SERIES_MODELS.ode11=host=>miniModel(host,[['odeK','Коэффициент k',-1,-2,2],['odeC','Начальное значение C',3,-4,4]],(k,c)=>{
 const norm=Math.max(1,Math.abs(c)*Math.exp(Math.abs(k)*2));
 const poly=Array.from({length:61},(_,i)=>{const x=-2+i/15;return [230+81*x,122-(c*Math.exp(k*x))*95/norm].join(',')}).join(' ');
 const svg='<path d="M35 122H438M230 10V235" stroke="#4d6685"/><polyline points="'+poly+'" fill="none" stroke="#188e80" stroke-width="4"/><circle cx="230" cy="'+(122-c*95/norm)+'" r="6" fill="#b44510"/>';
 return {view:'0 0 470 245',svg,label:'График решения; вертикальный масштаб автоматически подобран.',text:'y(0) = '+c+'. '+(k*c>0?'Решение возрастает.':k*c<0?'Решение убывает.':'Решение постоянно.')+(c===0?' Нулевое решение подходит.':'')+' Вертикальный масштаб подобран автоматически.'};
});
globalThis.SERIES_MODELS.prism11=host=>miniModel(host,[['prismN','Сторон основания',5,3,9]],n=>{
 const polygons=[0,58].map(d=>Array.from({length:n},(_,i)=>[206+d+89*Math.cos(Math.PI/2+2*Math.PI*i/n),84+0.48*d+48*Math.sin(Math.PI/2+2*Math.PI*i/n)]));
 const svg='<g fill="none" stroke="#1c746b" stroke-width="2.5">'+polygons.map(a=>'<polygon points="'+a.map(z=>z.join(',')).join(' ')+'"/>').join('')+polygons[0].map((a,i)=>'<path d="M'+a.join(' ')+'L'+polygons[1][i].join(' ')+'"/>').join('')+'</g>';
 return {view:'0 0 470 186',svg,label:'Каркас призмы с '+n+'-угольными основаниями.',text:'Вершин: '+2*n+'; рёбер: '+3*n+'; граней: '+(n+2)+'.'};
});
globalThis.SERIES_MODELS.pyramid11=host=>miniModel(host,[['pyrS','Площадь основания, см²',12,1,36],['pyrH','Перпендикулярная высота, см',5,1,18]],(s,h)=>{
 const vol=PortalFraction.ratText(PortalFraction.parse((s*h)+'/3'));
 const svg='<g font-size="16" fill="#183951"><text x="40" y="35">Призма: '+s*h+' см³</text><text x="40" y="103">Пирамида: '+vol+' см³</text></g><rect x="40" y="43" width="375" height="27" fill="#5ba7bc"/><rect x="40" y="111" width="125" height="27" fill="#71caac"/><path d="M165 42v98M290 42v32" stroke="#193846" stroke-dasharray="5 4"/>';
 return {view:'0 0 460 157',svg,label:'Полоска объёма пирамиды составляет треть призмы.',text:'Призма '+s*h+' см³; пирамида '+vol+' см³ при той же площади основания и высоте.'};
});
globalThis.SERIES_MODELS.ray5=host=>miniModel(host,[['rayA','Координата A',4,0,20],['rayB','Координата B',11,0,20]],(a,b)=>{
 const x=n=>18+n*21;
 const ticks=Array.from({length:21},(_,i)=>'<path d="M'+x(i)+' 57v10" stroke="#42596e"/>'+(i%2===0?'<text x="'+x(i)+'" y="84" text-anchor="middle" font-size="12">'+i+'</text>':'')).join('');
 const svg='<path d="M18 57H454l-8 -5m8 5-8 5" stroke="#42596e" fill="none"/>'+ticks+[[a,'A','#046b65',20],[b,'B','#864023',39]].map(([n,l,c,y])=>'<path d="M'+x(n)+' '+(y+4)+'V56" stroke="'+c+'"/><text x="'+x(n)+'" y="'+y+'" text-anchor="middle" fill="'+c+'">'+l+'</text>').join('');
 return {view:'0 0 475 97',svg,label:'Координатный луч от нуля с точками A и B.',text:a+(a<b?' < ':a>b?' > ':' = ')+b+'. '+(a===b?'Точки совпадают.':(a>b?'A':'B')+' правее.')};
});
globalThis.SERIES_MODELS.part5=host=>miniModel(host,[['partD','Равных долей всего',5,2,12],['partN','Выделенных долей',3,1,12],['partV','Известное число',20,0,100],['partMode',"Какое число известно?",0,0,1,["Целое", "Выделенная часть"]]],(d,n,v,mode)=>{
 if(n>d)throw Error('В этой полоске выделенная часть не превышает целое.');
 const f=PortalFraction;
 const one=f.ratText(f.parse(v+'/'+(mode?n:d))),out=f.ratText(f.parse((v*(mode?d:n))+'/'+(mode?n:d)));
 const svg=Array.from({length:d},(_,i)=>'<rect x="'+(18+i*420/d)+'" y="30" width="'+420/d+'" height="53" fill="'+(i<n?'#91d8c8':'#eff6fa')+'" stroke="#23465e"/>').join('');
 return {view:'0 0 460 105',svg,label:'Выделено '+n+' из '+d+' равных долей.',text:'Одна доля: '+one+'. '+(mode?'Всё число: ':'Выделенная часть: ')+out+'.'};
});
globalThis.SERIES_MODELS.percent5=host=>miniModel(host,[['pct','Проценты от 0 до 100',25,0,100]],n=>{
 const svg=Array.from({length:100},(_,i)=>'<rect x="'+(110+i%10*27)+'" y="'+(12+Math.floor(i/10)*19)+'" width="24" height="16" rx="2" fill="'+(i<n?'#2b9b89':'#edf3f6')+'" stroke="#5a7886"/>').join('');
 return {view:'0 0 480 210',svg,label:n+' клеток из 100 выделены.',text:n+'% = '+n+'/100 = '+PortalFraction.ratText(PortalFraction.parse(n+'/100'))+'.'};
});
globalThis.SERIES_MODELS.inequ6=host=>miniModel(host,[['ineqA','Первое число',-2,-5,5],['ineqB','Второе число',3,-5,5],['ineqK','Множитель или делитель',-2,-3,3],['ineqMode','Действие',0,0,1,['Умножить','Разделить']]],(a,b,k,m)=>{
 const cmp=(x,y)=>x<y?'<':x>y?'>':'=';
 if(m&&!k)throw Error('На ноль делить нельзя.');
 const u=m?a/k:a*k,v=m?b/k:b*k,x=m?ratText(rat(BigInt(a),BigInt(k))):String(a*k),y=m?ratText(rat(BigInt(b),BigInt(k))):String(b*k),sx=n=>238+n*12;
 const svg='<path d="M35 75H440" stroke="#27475c" stroke-width="2"/><path d="M238 62V88" stroke="#27475c"/><text x="238" y="107" text-anchor="middle">0</text>'+[[u,'A','#087b71',33],[v,'B','#a7531b',57]].map(([n,t,c,r])=>`<circle cx="${sx(n)}" cy="75" r="5" fill="${c}"/><text x="${sx(n)}" y="${r}" text-anchor="middle" fill="${c}">${t}</text>`).join('');
 const help=!k?'Обе части стали нулём.':k<0?'Отрицательное число меняет направление строгого неравенства.':'Положительное число сохраняет направление.';
 return {view:'0 0 475 120',svg,label:'Образы чисел на прямой.',text:`${a} ${cmp(a,b)} ${b}; после ${m?':':'×'}(${k}): ${x} ${cmp(u,v)} ${y}. ${a===b&&k?'Равенство сохраняется.':help}`};
});
globalThis.SERIES_MODELS.input6=function(host){
 host.innerHTML='<p>Модель ограничена учебными примерами: обычные десятичные целые без подчёркиваний, до 12 знаков.</p><label>Строка ввода<input id="inRaw" maxlength="12" value="7"></label><button type="button" id="inRun">Сравнить действия</button><p id="inText" role="status"></p><p id="inNum" role="status"></p>';
 const e=id=>host.querySelector('#'+id);
 function update(){const s=e('inRaw').value;e('inText').textContent='text + text: '+JSON.stringify(s+s);e('inNum').textContent=/^[+-]?[0-9]+$/.test(s.trim())?'int(text) + 1: '+(BigInt(s.trim())+1n):'ValueError: в учебной модели нужна целочисленная запись.'}
 e('inRun').onclick=update;e('inRaw').onkeydown=h=>{if(h.key==='Enter')update()};e('inRaw').oninput=()=>{e('inText').textContent='Ввод изменился.';e('inNum').textContent=''};update();
};

globalThis.SERIES_MODELS.work5=host=>miniModel(host,[['workA','Первый, часов на весь стенд',4,2,12],['workB','Второй, часов на весь стенд',6,2,12],['workT','Работали вместе, часов',2,0,8]],(a,b,t)=>{
 const g=(a,b)=>b?g(b,a%b):a, frac=(n,d)=>d/g(n,d)===1?String(n/d):n/g(n,d)+'/'+(d/g(n,d));
 const elapsed=Math.min(t,a*b/(a+b)),qa=elapsed/a,qb=elapsed/b,w1=420*Math.min(1,qa),w2=420*Math.max(0,Math.min(1-qa,qb));
 const svg='<text x="20" y="28">Один целый стенд</text><rect x="20" y="44" width="420" height="52" rx="7" fill="#e8eff4" stroke="#334c5d"/><rect x="20" y="45" width="'+w1+'" height="50" fill="#87c9ea"/><rect x="'+(20+w1)+'" y="45" width="'+w2+'" height="50" fill="#f7ba6d"/><text x="20" y="122">Синий — первый; оранжевый — второй.</text>';
 return {view:'0 0 468 145',svg,label:'Полоска выполненной работы, не больше одного стенда.',text:'За час: '+frac(a+b,a*b)+' стенда. Вместе закончат за '+frac(a*b,a+b)+' ч. '+(t*(a+b)>=a*b?'К указанному сроку стенд готов.':'Выполнено '+frac(t*(a+b),a*b)+' стенда; осталось '+frac(a*b-t*(a+b),a*b)+'.')};
});
globalThis.SERIES_MODELS.expand6=host=>miniModel(host,[['expK','Внешний множитель k',-3,-5,5],['expB','Число b в x + b',-4,-5,5],['expX','Значение x',2,-8,8]],(k,b,x)=>{
 const svg='<rect x="160" y="6" width="134" height="50" rx="7" fill="#c6e8f1"/><text x="227" y="37" text-anchor="middle">'+k+'(x + ('+b+'))</text><path d="M215 56L105 90 M240 56L350 90" stroke="#36566a" stroke-width="2"/><rect x="20" y="90" width="175" height="40" rx="8" fill="#ace5d5"/><rect x="262" y="90" width="175" height="40" rx="8" fill="#ffe0a8"/><text x="105" y="116" text-anchor="middle">'+k+' × x</text><text x="349" y="116" text-anchor="middle">'+k+' × ('+b+')</text>';
 return {view:'0 0 460 145',svg,label:'Множитель действует на два слагаемых.',text:'Коэффициент при x: '+k+'; свободный член: '+k*b+'. При x='+x+' обе записи равны '+k*(x+b)+'.'};
});
globalThis.SERIES_MODELS.escapes6=host=>{
 const samples=[
  {code:String.raw`print("Кот\nДом")`,value:'Кот\nДом',why:'\\n — один перевод строки, а не две видимые буквы.'},
  {code:String.raw`print("A\\nB")`,value:'A\\nB',why:'\\\\ записывает одну видимую обратную косую черту; следующее n — обычная буква.'},
  {code:String.raw`print("Он сказал: \"Да\"")`,value:'Он сказал: "Да"',why:'Обратная косая перед кавычкой делает её частью строки, а не её концом.'},
 ];
 host.innerHTML='<p>Пошаговый показ трёх готовых строк. Это не среда запуска произвольного Python.</p><label>Сценарий <select id="escapeExample"><option value="0">Перенос строки</option><option value="1">Видимая косая черта</option><option value="2">Кавычки в тексте</option></select></label><pre id="escapeCode"></pre><p><button type="button" id="escapeRun">Показать вывод</button></p><pre id="escapeOutput" aria-live="polite"></pre><p id="escapeWhy" class="clue"></p>';
 const $=s=>host.querySelector('#'+s);
 const choose=()=>{const c=samples[+$('escapeExample').value];$('escapeCode').textContent=c.code;$('escapeOutput').textContent='';$('escapeWhy').textContent='Сначала предскажи, что появится на экране.';};
 $('escapeExample').onchange=choose;$('escapeRun').onclick=()=>{const c=samples[+$('escapeExample').value];$('escapeOutput').textContent=c.value;$('escapeWhy').textContent=c.why;};choose();
};
globalThis.SERIES_MODELS.sumSquare7=host=>miniModel(host,[['sqA','Сторона a',4,1,9],['sqB','Сторона b',2,1,9]],(a,b)=>{
 const u=170/(a+b),x=a*u,y=b*u;
 const boxes=[[12,10,x,x,'#a4dcf1',a*a],[12+x,10,y,x,'#f8cd80',a*b],[12,10+x,x,y,'#f8cd80',a*b],[12+x,10+x,y,y,'#9ddbc4',b*b]];
 const svg=boxes.map(([x,y,w,h,c,t])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="#33505e"/><text x="'+(x+w/2)+'" y="'+(y+h/2+5)+'" text-anchor="middle" font-size="13">'+t+'</text>').join('')+'<text x="205" y="56">Два прямоугольника</text><text x="205" y="82">площади a·b</text>';
 return {view:'0 0 380 195',svg,label:'Квадрат разделён на два квадрата и два прямоугольника.',text:'('+a+'+'+b+')² = '+a*a+' + '+(2*a*b)+' + '+b*b+' = '+(a+b)**2+'.'};
});
globalThis.SERIES_MODELS.parallel7=host=>miniModel(host,[['parA','Первый соответствующий угол, °',65,35,145],['parB','Второй соответствующий угол, °',75,35,145]],(a,b)=>{
 const at=(ang,y,c)=>{const r=ang*Math.PI/180,dx=Math.sin(r)*120,dy=Math.cos(r)*120;return '<path d="M'+(180-dx)+' '+(y+dy)+' L'+(180+dx)+' '+(y-dy)+'" stroke="'+c+'" stroke-width="4"/><circle cx="180" cy="'+y+'" r="5" fill="'+c+'"/><text x="205" y="'+(y-13)+'">'+ang+'°</text>'};
 return {view:'0 0 360 330',svg:'<line x1="180" x2="180" y1="16" y2="314" stroke="#465e6e" stroke-width="3"/>'+at(a,93,'#08746c')+at(b,230,'#986021'),label:'Две прямые пересечены вертикальной секущей.',text:a===b?'Углы равны: по признаку прямые параллельны.':'Углы различаются на '+Math.abs(a-b)+'°: прямые не параллельны.'};
});
globalThis.SERIES_MODELS.conj11=host=>miniModel(host,[['cjR','Re z',-3,-8,8],['cjI','Im z',4,-8,8]],(x,y)=>{
 const px=230+21*x, py=202-21*y, qy=202+21*y;
 const dot=(p,c)=>'<circle cx="'+px+'" cy="'+p+'" r="6" fill="'+c+'"/>';
 const svg='<path d="M30 202H430 M230 20V384" fill="none" stroke="#415e73" stroke-width="2"/><text x="431" y="207">Re</text><text x="235" y="24">Im</text><path d="M'+px+' '+py+'V'+qy+'" stroke="#557a92" stroke-dasharray="4 4"/>'+dot(py,'#126b8f')+dot(qy,y?'#a94712':'#126b8f');
 return {view:'0 0 465 399',svg,label:'Точки сопряжены симметрично относительно действительной оси.',text:'z: ('+x+'; '+y+'), сопряжённое: ('+x+'; '+(-y)+'). Произведение: '+(x*x+y*y)+'.'+(!y?' Точки совпали.':'')};
});
globalThis.SERIES_MODELS.cylSection11=host=>miniModel(host,[['csR','Радиус r',3,1,10],['csH','Высота h',8,1,20]],(r,h)=>{
 const k=Math.min(250/(2*r),145/h),w=2*r*k,b=h*k,d2=4*r*r+h*h,d=Math.sqrt(d2);
 const svg='<g transform="translate(28,28)"><rect width="'+w+'" height="'+b+'" fill="#cceaf5" stroke="#2a4e65" stroke-width="2"/><path d="M0 '+b+'L'+w+' 0" stroke="#9b4427" stroke-width="3"/><text x="'+(w/2)+'" y="'+(b+23)+'" text-anchor="middle">2r = '+2*r+'</text><text x="'+(w+12)+'" y="'+(b/2+4)+'">h = '+h+'</text></g>';
 return {view:'0 0 360 215',svg,label:'Осевое сечение цилиндра с диагональю.',text:'Катеты: '+2*r+' и '+h+'. Диагональ = '+(Number.isInteger(d)?d:'√'+d2+' ≈ '+new Intl.NumberFormat('ru',{maximumFractionDigits:2}).format(d))+'.'};
});

(()=>{
const M=globalThis.SERIES_MODELS,
 rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#31475b" stroke-width="1"/>`,
 txt=(x,y,s)=>`<text x="${x}" y="${y}">${s}</text>`,
 line=(x,y,a,b,c='#365a76',width=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${width}"/>`,
 dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
M.decimalPlace5=h=>miniModel(h,[['deW','Целые',1,0,3],['deT','Десятые',2,0,9],['deH','Сотые',0,0,9]],(w,t,e)=>{
 const n=t*10+e;
 return {view:'0 0 360 230',label:'Сотенная сетка дробной части, столбец равен одной десятой.',
 svg:Array.from({length:100},(_,i)=>rect(12+20*Math.floor(i/10),22+20*(i%10),20,20,i<n?'#78d9bb':'#f8fafc')).join('')+txt(225,44,'Целых: '+w)+txt(225,78,'Десятых: '+t)+txt(225,112,'Сотых: '+e),
 text:w+','+t+e+' = '+(w*100+n)+'/100. Закрашено '+n+' сотых на сетке.'+(e===0?' Значение то же, что у '+w+','+t+'.':'')};
});
M.equivalence6=h=>miniModel(h,[['eqStart','Исходное число',-2,-8,8],['eqLeft','Сдвиг слева',7,-8,8],['eqRight','Сдвиг справа',7,-8,8]],(n,l,r)=>{
 const at=v=>217+12*v, track=(y,z,c)=>line(18,y,416,y)+[-16,-8,0,8,16].map(x=>line(at(x),y-5,at(x),y+5)+txt(at(x)-8,y+22,x)).join('')+line(at(n),y-12,at(n+z),y-12,c,5)+dot(at(n),y-12,'#385975')+dot(at(n+z),y-12,c)+txt(20,y-24,'Конечное число: '+(n+z));
 return {view:'0 0 435 174',label:'Два указателя на числовых прямых.',svg:track(52,l,'#137451')+track(134,r,'#a34417'),text:(n+l)+(l===r?' = ':' ≠ ')+(n+r)+(l===r?'. Одинаковые сдвиги сохраняют равенство.':'. Сдвиги различаются: равенство нарушилось.')};
});
M.ops6=h=>miniModel(h,[['opA','Число a',2,0,9],['opB','Число b',3,0,9],['opC','Число c',4,0,6],['opCase',"Шаблон выражения",1,1,3,["Без скобок: a + b * c", "Со скобками: (a + b) * c", "Со степенью: a + b ** c"]]],(a,b,c,k)=>{
 const steps=k===1?[`${a} + ${b} * ${c}`,`${b} * ${c} = ${b*c}`,`${a} + ${b*c} = ${a+b*c}`,a+b*c]:k===2?[`(${a} + ${b}) * ${c}`,`${a} + ${b} = ${a+b}`,`${a+b} * ${c} = ${(a+b)*c}`,(a+b)*c]:[`${a} + ${b} ** ${c}`,`${b} ** ${c} = ${b**c}`,`${a} + ${b**c} = ${a+b**c}`,a+b**c];
 return {view:'0 0 390 167',label:'Последовательность вычисления шаблона Python.',svg:steps.slice(0,3).map((s,i)=>rect(14,10+i*52,360,40,['#daebfc','#bbf1d8','#ffe2aa'][i])+txt(24,36+i*52,['Код: ','Шаг 1: ','Шаг 2: '][i]+s)).join(''),text:'print → '+steps[3]+'. Трассировка трёх шаблонов, не интерпретатор произвольного кода.'+(k===3&&b===0&&c===0?' В Python 0 ** 0 даёт 1.':'')};
});
M.cubeSum7=h=>miniModel(h,[['cuA','Длина a',3,1,8],['cuB','Длина b',2,1,8]],(a,b)=>{
 const w=112*a/(a+b),q=112-w, colors=['#b0dcf3','#f5cc7c','#a7dec3','#e3bfdc'];
 const slab=(x,s)=>{const k=s?b:a,cells=[[0,0,w,w,a*a*k,s],[w,0,q,w,a*b*k,s+1],[0,w,w,q,a*b*k,s+1],[w,w,q,q,b*b*k,s+2]];return txt(x,19,'Толщина '+k)+cells.map(([dx,dy,u,v,z,col])=>rect(x+dx,33+dy,u,v,colors[col])+txt(x+dx+u/2-4*String(z).length,38+dy+v/2,z)).join('')};
 return {view:'0 0 380 178',label:'Два слоя куба: четыре объёма в каждом.',svg:slab(22,0)+slab(207,1)+txt(22,169,'Числа внутри — объёмы деталей.'),text:`${a**3} + ${3*a*a*b} + ${3*a*b*b} + ${b**3} = ${(a+b)**3}. Смешанные объёмы: ${3*a*a*b+3*a*b*b}.`};
});
M.triAngles7=h=>miniModel(h,[['taA','Угол A, °',58,1,179],['taB','Угол B, °',71,1,179]],(a,b)=>{
 const c=180-a-b;if(c<=0)throw Error('Треугольник не получается: сумма первых двух углов должна быть меньше 180°.');
 const R=Math.PI/180,at=n=>[185-115*Math.cos(n*R),138-115*Math.sin(n*R)],cl=['#135d87','#136c4d','#a84317'];
 const divs=[0,a,a+b,180],vals=[a,b,c];
 const svg=divs.slice(0,-1).map((n,i)=>{const [x,y]=at(n),[u,v]=at(divs[i+1]);return `<path d="M185 138 L${x} ${y} A115 115 0 0 1 ${u} ${v} Z" fill="${cl[i]}" fill-opacity=".27" stroke="${cl[i]}" stroke-width="2"/>`}).join('')+vals.map((v,i)=>txt(30+i*114,166,['A: ','B: ','C: '][i]+v+'°')).join('');
 return {view:'0 0 370 185',svg,label:'Три угла сложены в развёрнутый угол без наложения.',text:`${a}° + ${b}° + ${c}° = 180°. Третий угол: ${c}°.`};
});
M.complexMul11=h=>miniModel(h,[['cmA','Re z',3,-5,5],['cmB','Im z',1,-5,5],['cmC','Re w',0,-4,4],['cmD','Im w',1,-4,4]],(a,b,c,d)=>{
 const x=a*c-b*d,y=a*d+b*c,m=Math.max(Math.abs(x),Math.abs(y),Math.abs(a),Math.abs(b),2),s=95/m,at=(u,v)=>[165+u*s,120-v*s];
 const trace=(u,v,col)=>line(165,120,...at(u,v),col,3)+dot(...at(u,v),col);
 const f=(u,v)=>'('+u+'; '+v+')';
 return {view:'0 0 370 245',svg:line(48,120,296,120)+line(165,12,165,224)+txt(303,125,'Re')+txt(172,21,'Im')+trace(a,b,'#107599')+trace(x,y,'#a64618')+txt(40,240,'Синий: z. Оранжевый: zw.'),label:'Точки z и zw на комплексной плоскости, одинаковый масштаб по осям.',text:'z='+f(a,b)+', zw='+f(x,y)+'. '+(c||d?'Масштаб = √'+(c*c+d*d)+'.':'Нулевой множитель переводит любую точку в начало; угол поворота не определён.')};
});
M.coneNet11=h=>miniModel(h,[['cnR','Радиус основания r',3,1,12],['cnL','Образующая l',6,2,20]],(r,l)=>{
 if(r>=l)throw Error('Для невырожденного конуса образующая l должна быть строго больше r.');
 const theta=2*Math.PI*r/l,deg=360*r/l,cx=130,cy=115,R=87,x=cx+R*Math.cos(theta),y=cy+R*Math.sin(theta);
 const svg=`<path d="M${cx} ${cy} L${cx+R} ${cy} A${R} ${R} 0 ${theta>Math.PI?1:0} 1 ${x} ${y} Z" fill="#bfe8f5" stroke="#235975" stroke-width="3"/><circle cx="310" cy="115" r="${R*r/l}" fill="#f9d594" stroke="#75401a" stroke-width="2"/>`+txt(64,225,'Сектор: радиус l')+txt(244,225,'Круг: радиус r');
 return {view:'0 0 420 240',svg,label:'Развёртка: сектор и основание конуса в одном масштабе.',text:'Угол сектора '+(Number.isInteger(deg)?deg:'≈ '+deg.toFixed(2).replace('.',','))+'°. Дуга '+2*r+'π; боковая площадь '+r*l+'π; полная площадь '+r*(l+r)+'π.'};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const line=(x,y,a,b,c='#466074',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`,
 tx=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="13">${s}</text>`,
 dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
M.decimalRay5=h=>miniModel(h,[['drA','Точка A: сколько сотых',69,0,100],['drB','Точка B: сколько сотых',70,0,100]],(a,b)=>{
 const start=Math.min(90,10*Math.floor(a/10)),as=n=>27+3.8*n,z=n=>27+38*(n-start),dec=v=>v===100?'1,00':'0,'+String(v).padStart(2,'0');
 const ticks=(bottom,y)=>Array.from({length:11},(_,i)=>{const v=(bottom?start+i:10*i),x=bottom?z(v):as(v);return line(x,y-6,x,y+7)+((!bottom||[0,5,10].includes(i))?tx(x,y+24,dec(v)):'');}).join('');
 const draw=(p,v)=>p(v);
 const svg=line(27,47,407,47)+ticks(false,47)+line(as(a),30,as(a),47,'#166d9a')+line(as(b),47,as(b),68,'#9b450c')+dot(as(a),30,'#166d9a')+dot(as(b),68,'#9b450c')+tx(as(a),20,'A')+tx(as(b),91,'B')+line(27,141,407,141)+ticks(true,141)+dot(draw(z,a),141,'#166d9a')+tx(z(a),121,dec(a));
 return {view:'0 0 435 174',label:'Сверху единичный отрезок, снизу увеличенная десятая возле A.',svg,text:dec(a)+(a<b?' < ':a>b?' > ':' = ')+dec(b)+'. '+(a===b?'Точки совпадают.':'Между ними '+Math.abs(a-b)+' сотых.')};
});
M.exterior7=h=>miniModel(h,[['extA','Несмежный угол A, °',48,1,179],['extB','Несмежный угол B, °',62,1,179]],(a,b)=>{
 const ext=a+b,c=180-ext;if(c<=0)throw Error('Сумма A и B должна быть меньше 180°: иначе треугольника нет.');
 const k=Math.PI/180,at=t=>[184+100*Math.cos(t*k),126-100*Math.sin(t*k)];
 const sector=(from,to,color)=>{const [x,y]=at(from),[u,v]=at(to);return `<path d="M184 126L${x} ${y}A100 100 0 0 0 ${u} ${v}Z" fill="${color}" stroke="#28475b"/>`};
 const view=sector(0,ext,'#ffca7b')+sector(ext,180,'#91d8ef')+line(60,126,318,126)+tx(105,149,'внутренний C: '+c+'°')+tx(267,149,'внешний: '+ext+'°');
 return {view:'0 0 365 170',label:'Смежные внутренний и внешний углы при вершине C.',svg:view,text:`C = 180° − (${a}° + ${b}°) = ${c}°. Внешний: 180° − ${c}° = ${ext}° = ${a}° + ${b}°.`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,font=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${font}" fill="#122d4d">${s}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="#39576e"/>`;
const L=(x,y,z,w,c='#39576e',dash='')=>`<line x1="${x}" y1="${y}" x2="${z}" y2="${w}" stroke="${c}" stroke-width="2" ${dash?'stroke-dasharray="6 4"':''}/>`;
const C=(x,y,c='#00685f')=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
const m=(host,fields,fn)=>miniModel(host,fields,fn);
const fmt=v=>v.toLocaleString('ru',{maximumFractionDigits:4,useGrouping:false});
const decimal=x=>(x<0?'−':'')+Math.floor(Math.abs(x)/100)+','+String(Math.abs(x)%100).padStart(2,'0');
M.decimalSum5=h=>m(h,[['dsA','Первая лента: сотые метра',75,0,299],['dsB','Вторая лента: сотые метра',40,0,299],['dsOp',"Действие",1,1,2,["Сложить", "Вычесть"]]],(a,b,op)=>{
 if(op===2&&b>a)throw Error('Вторая лента длиннее первой. От первой нельзя отрезать такой кусок.');
 const v=op===1?a+b:a-b,scale=355/Math.max(100,a,b,v),colors=['#8dd9ff','#ffcc87','#a1ebca'];
 const bars=[a,b,v].map((n,i)=>{const y=23+35*i;return (n?R(77,y,n*scale,23,colors[i]):L(77,y,77,y+23))+T(44,y+17,['A','B','Итог'][i],14)+T(478,y+17,decimal(n));}).join('');
 const cols=[357,425,493],g=['Целые','Десятые','Сотые'];
 const digits=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10];
 const svg=bars+cols.map((x,i)=>T(x,147,g[i],13)+[a,b,v].map((n,j)=>T(x,174+24*j,digits(n)[i],17)).join('')).join('')+L(326,207,522,207)+T(318,198,op===1?'+':'−',20);
 return {view:'0 0 540 240',svg,label:'Длины трёх полосок и запись по разрядам.',text:`${decimal(a)} ${op===1?'+':'−'} ${decimal(b)} = ${decimal(v)} м. ${v} сотых метра.`};
});
M.wordEquation6=h=>m(h,[['weFee','Доставка, ₸',120,0,2000],['weUnit','Цена комплекта, ₸',80,1,2000],['weTotal','Бюджет, ₸',600,0,4000]],(f,u,t)=>{
 if(f>t)throw Error('Бюджета не хватает даже на доставку. Смета невозможна.');
 const money=t-f,n=Math.floor(money/u),rest=money%u,z=440/Math.max(1,t),base=44;
 let visual=t?L(base,71,base+440,71):C(base,93);
 if(f)visual+=R(base,86,f*z,35,'#ffce85');
 if(n)visual+=R(base+f*z,86,n*u*z,35,'#8cd7f4');
 if(rest)visual+=R(base+(f+n*u)*z,86,rest*z,35,'#beead4');
 if(n<=18)for(let i=1;i<n;i++){const x=base+(f+i*u)*z;visual+=L(x,86,x,121);}
 return {view:'0 0 540 213',svg:T(264,43,`Бюджет: ${t} ₸`)+visual+T(263,152,`Доставка ${f} · комплекты ${n*u} · остаток ${rest} ₸`,14)+T(265,187,`${f} + ${u} × ${n} + ${rest} = ${t}`),text:rest?`Уравнение ${f} + ${u}x = ${t} не даёт целого числа комплектов. Максимум ${n}, остаток ${rest} ₸.`:`${f} + ${u}x = ${t}: ${n} комплектов, остаток 0 ₸.`};
});
M.testPython6=h=>m(h,[['tpN','Наклеек n',13,0,1000],['tpK','Вместимость k',3,0,100]],(n,k)=>{
 if(!k)throw Error('k = 0: операция // не определена. До деления нужна проверка k > 0.');
 const q=Math.floor(n/k),bad=Math.floor((n+k-1)/k),rest=n%k;
 return {view:'0 0 530 192',svg:R(12,14,506,47,'#e5eff9')+T(267,43,`Вход: n = ${n}, k = ${k}`)+R(12,75,243,65,'#b7f0d8')+R(275,75,243,65,q===bad?'#e5eff9':'#ffd3a2')+T(134,101,'n // k',17)+T(397,101,'(n + k − 1) // k',16)+T(134,126,q,20)+T(397,126,bad,20)+T(265,171,`Остаток: n % k = ${rest}`),text:q===bad?`Обе формулы дали ${q}. Этот тест не различает их; попробуй n с ненулевым остатком.`:`Эталон: ${q}; ошибочная формула: ${bad}; остаток: ${rest}. Тест выявил лишний неполный пакет.`};
});
M.cubeDiff7=h=>m(h,[['cdA','Число a',4,-12,12],['cdB','Число b',1,-12,12]],(a,b)=>{
 const terms=[a**3,-a*a*b,a*b*b,-(b**3)],groups=[['a³','aaa'],['−a²b','aab','aba','baa'],['+ab²','abb','bab','bba'],['−b³','bbb']];
 let svg='';groups.forEach(([name,...ways],i)=>{const y=13+i*50;svg+=T(46,y+26,name,19);for(const [j,w] of ways.entries())svg+=R(92+91*j,y,84,35,['#c7e8ff','#ffd9ad','#beead4','#e8d8fa'][i])+T(134+91*j,y+23,w.split('').map(x=>x==='b'?'(−b)':'a').join('·'),12);svg+=T(462,y+25,ways.length+' × '+terms[i]);});
 const val=(a-b)**3, values=terms.map((t,i)=>t*(groups[i].length-1)), formatted=values.map((n,i)=>i===0?(n<0?'−'+(-n):String(n)):(n<0?' − '+(-n):' + '+n)).join('');
 return {view:'0 0 520 220',svg,label:'Восемь способов выбора члена, сгруппированных по количеству множителей −b.',text:`a³ − 3a²b + 3ab² − b³ = ${formatted} = ${val}. Проверка: (${a} − (${b}))³ = ${val}.`};
});
M.sideAngle7=h=>m(h,[['saA','Угол A, °',40,1,179],['saB','Угол B, °',70,1,179]],(a,b)=>{
 const c=180-a-b;if(c<=0)throw Error('A + B должно быть меньше 180°. Иначе третьего угла нет.');
 const d=Math.PI/180,sv=x=>Math.sin(d*x), ratio=sv(b)/sv(c),X=ratio*Math.cos(a*d),Y=ratio*sv(a);
 const lo=Math.min(0,1,X),hi=Math.max(0,1,X),s=Math.min(360/(hi-lo),140/Y),sx=x=>65+(x-lo)*s,sy=y=>180-y*s;
 const ax=sx(0),bx=sx(1),cx=sx(X),cy=sy(Y),stroke=['#b15219','#16708e','#624d9a'];
 const seg=[[bx,180,cx,cy],[ax,180,cx,cy],[ax,180,bx,180]];
 const max=Math.max(a,b,c),name=['BC','AC','AB'].filter((_,i)=>[a,b,c][i]===max).join(' и ');
 let svg=seg.map(([x,y,z,w],i)=>L(x,y,z,w,stroke[i])).join('')+T(ax-9,205,'A '+a+'°',13)+T(bx+13,205,'B '+b+'°',13)+T(cx,cy-10,'C '+c+'°',13);
 return {view:'0 0 500 265',svg:svg+T(250,245,'Напротив A: BC · напротив B: AC · напротив C: AB',15),text:`C = ${c}°. Наибольший угол: ${max}°. ${name.includes(' и ')?'Наибольшие стороны':'Наибольшая сторона'}: ${name}${name.includes(' и ')?' (равны)':''}.`};
});
M.complexRoots11=h=>m(h,[['crA','Коэффициент a',1,-10,10],['crB','Коэффициент b',-6,-25,25],['crC','Коэффициент c',13,-25,25]],(a,b,c)=>{
 if(!a)throw Error('a = 0: это не квадратное уравнение. Выбери ненулевой коэффициент при x².');
 const d=b*b-4*a*c,u=-b/(2*a),v=Math.sqrt(Math.abs(d))/(2*Math.abs(a)),r=d<0?[[u,v],[u,-v]]:d>0?[[u-v,0],[u+v,0]]:[[u,0]];
 const sc=83/Math.max(1,...r.flat().map(Math.abs)),x=z=>260+z*sc,y=z=>117-z*sc;
 const expr=d<0?`${fmt(u)} ± ${fmt(v)}i`:r.map(([re])=>fmt(re)).join(' и ');
 const exact=[...r.flat()].every(z=>Math.abs(z-Math.round(z*1e4)/1e4)<1e-12);
 const svg=L(55,117,477,117)+L(260,13,260,221)+T(493,122,'Re')+T(280,22,'Im')+T(246,135,'0',13)+r.map(([re,im],i)=>C(x(re),y(im),i?'#a44b17':'#00685f')).join('');
 return {view:'0 0 520 233',svg,label:'Комплексная плоскость: точки соответствуют корням с подписанными осями.',text:`D = ${d}. ${d<0?'Сопряжённые корни':d===0?'Один двукратный корень':'Два действительных корня'}: ${expr}${exact?'.':' (координаты округлены до 4 знаков).'}`};
});
M.frustum11=h=>m(h,[['frR','Нижний радиус R',7,1,100],['frr','Верхний радиус r',3,1,100],['frh','Высота h',3,1,100]],(R0,r,h0)=>{
 if(r>=R0)throw Error(r===R0?'Радиусы равны. Это цилиндр, а не усечённый конус.':'Верхний радиус должен быть меньше нижнего.');
 const dif=R0-r,s=Math.min(169/R0,132/h0),cx=270,yt=28,yb=yt+h0*s;
 const B=cx+R0*s,A=cx+r*s;
 const svg=`<polygon points="${cx-R0*s},${yb} ${cx-r*s},${yt} ${A},${yt} ${B},${yb}" fill="#cbeffb" stroke="#244760" stroke-width="2"/><polygon points="${A},${yt} ${A},${yb} ${B},${yb}" fill="#ffd197" stroke="#954708" stroke-width="2"/>`+L(cx,yt,cx,yb,'#39576e',true)+T(cx,18,'верх 2r')+T(cx,yb+27,'низ 2R')+T(Math.min(480,B+43),(yt+yb)/2,'l')+T(273,218,`Катеты: h = ${h0}, R − r = ${dif}`);
 const square=h0*h0+dif*dif,l=Math.sqrt(square);
 return {view:'0 0 530 237',svg,label:'Осевое сечение и выделенный прямоугольный треугольник.',text:`Основания осевого сечения: ${2*R0} и ${2*r}. Образующая l = √(${h0}² + ${dif}²) = √${square}${Number.isInteger(l)?' = ':' ≈ '}${fmt(l)}.`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,f=16)=>`<text x="${x}" y="${y}" font-size="${f}" text-anchor="middle" fill="#132238">${s}</text>`;
const L=(x,y,u,v,c='#244760')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="2"/>`;
const B=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#244760"/>`;
const O=(x,y,r,c='#00685f',f='white')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
M.decimalProduct5=h=>miniModel(h,[['dpX','Первая сторона в десятых метра',12,0,20],['dpY','Вторая сторона в десятых метра',3,0,20]],(a,b)=>{
 const scale=9, ox=67,oy=17,w=Math.max(10,Math.ceil(a/10)*10),ht=Math.max(10,Math.ceil(b/10)*10);
 let svg=B(ox,oy,w*scale,ht*scale,'#f4faff');if(a&&b)svg+=B(ox,oy,a*scale,b*scale,'#8bddc2');
 for(let i=0;i<=w;i++)svg+=L(ox+i*scale,oy,ox+i*scale,oy+ht*scale,i%10===0?'#16344f':'#7697af');
 for(let i=0;i<=ht;i++)svg+=L(ox,oy+i*scale,ox+w*scale,oy+i*scale,i%10===0?'#16344f':'#7697af');
 const dec=z=>(z/10).toLocaleString('ru'),v=(a*b/100).toLocaleString('ru');
 return {view:'0 0 465 225',svg:svg+T(ox+w*scale/2,oy+ht*scale+18,`Ширина: ${dec(a)} м`)+T(343,60,`Высота: ${dec(b)} м`)+T(343,94,`${a} × ${b} клеток`)+T(343,126,'1 клетка = 0,01 м²',14),text:`${dec(a)} × ${dec(b)} = ${v} м². Площадь: ${a*b} сотых квадратного метра.`};
});
M.sumIneq6=h=>miniModel(h,[['siA','Первая левая часть a',1,-20,20],['siB','Первая правая часть b',4,-20,20],['siC','Вторая левая часть c',2,-20,20],['siD','Вторая правая часть d',8,-20,20],['siOp',"Действие",1,1,2,["Сложить", "Вычесть"]]],(a,b,c,d,op)=>{
 if(a>=b||c>=d)throw Error('Укажи два строгих неравенства a < b и c < d.');
 const sub=op===2,l=sub?a-c:a+c,r=sub?b-d:b+d,q=(x,y)=>x<y?'&lt;':x>y?'&gt;':'=';
 const s=sub?'−':'+', cv=Math.max(3,Math.abs(l),Math.abs(r)),X=v=>250+v*170/cv;
 return {view:'0 0 500 203',svg:T(148,29,`${a} &lt; ${b}`)+T(352,29,`${c} &lt; ${d}`)+T(250,62,`(${a}) ${s} (${c}) ${q(l,r)} (${b}) ${s} (${d})`)+L(63,113,437,113)+L(250,106,250,120)+O(X(l),99,5,'#00685f','#9be2c9')+O(X(r),127,5,'#b34d14','#ffd293')+T(X(l),89,'слева: '+l,13)+T(X(r),149,'справа: '+r,13)+T(250,181,'0',14),text:`Левая часть ${l}, правая ${r}: ${l} ${l<r?'<':l>r?'>':'='} ${r}. ${sub?'Для разностей знак нужно определить по данным.':'Два строгих неравенства одного направления при сложении сохраняют знак.'}`};
});
M.slideLayout6=h=>{
 h.innerHTML='<fieldset><legend>Настрой слайд для сравнения двух показателей</legend><label>Макет <select id="slLayout"><option value="one">Один столбец</option><option value="two">Две равные колонки</option></select></label> <label>Тема <select id="slTheme"><option value="low">Бледный текст</option><option value="high">Контрастная</option></select></label> <label><input id="slTitle" type="checkbox"> Общий заголовок</label> <button type="button" id="modelRun">Проверить слайд</button></fieldset><div class="svgframe"><svg id="modelSvg" viewBox="0 0 500 240" role="img" aria-label="Предпросмотр условного слайда с двумя показателями"></svg></div><p id="modelOut" role="status" class="clue status"></p>';
 const g=id=>h.querySelector('#'+id);
 function draw(){
  const two=g('slLayout').value==='two',strong=g('slTheme').value==='high',title=g('slTitle').checked;
  const box=(x,y,w,z)=>B(x,y,w,54,strong?'#d5ecff':'#ebecf0')+`<text x="${x+w/2}" y="${y+33}" text-anchor="middle" fill="${strong?'#122d4d':'#aab4c0'}">${z}</text>`;
  g('modelSvg').innerHTML=B(53,10,394,217,'#fff')+(title?T(250,45,'Урожай двух групп',18):'')+(two?box(78,83,166,'Группа А: 8 кг')+box(256,83,166,'Группа Б: 11 кг'):box(89,70,322,'Группа А: 8 кг')+box(89,141,322,'Группа Б: 11 кг'));
  return [two,strong,title];
 }
 g('modelRun').onclick=()=>{
  const [two,strong,title]=draw(),missing=[!two?'выбери две равные колонки':'',!strong?'выбери контрастную тему':'',!title?'добавь общий заголовок':''].filter(Boolean);
  g('modelOut').dataset.ok=!missing.length;
  g('modelOut').textContent=missing.length?'Что изменить: '+missing.join('; ')+'.':'Готово: две равные колонки, контрастный текст и общий заголовок.';
 };
 for(const id of ['slLayout','slTheme','slTitle'])g(id).onchange=()=>{draw();delete g('modelOut').dataset.ok;g('modelOut').textContent='Слайд изменён. Нажми «Проверить слайд».'};
 draw();
};
M.mentalForm7=h=>miniModel(h,[['mfC','Середина a',100,1,200],['mfD','Отступ b',2,0,50]],(a,b)=>{
 const y=93,shift=b?Math.max(45,Math.min(154,b*8)):0,x=250;
 return {view:'0 0 500 181',svg:L(60,y,440,y)+O(x,y,5)+O(x-shift,y,5,'#116f93','#a2dffd')+O(x+shift,y,5,'#b44823','#fbc597')+T(x,119,a)+(b?T(x-shift,72,a-b)+T(x+shift,72,a+b)+T(x-shift/2,48,'−'+b)+T(x+shift/2,48,'+'+b):T(x,69,'Множители совпали'))+T(250,154,`${a}² − ${b}² = ${a*a} − ${b*b}`),text:`(${a-b}) · (${a+b}) = ${a}² − ${b}² = ${a*a-b*b}.`};
});
M.triangleIneq7=h=>miniModel(h,[['tiA','Длина первого стержня',3,1,30],['tiB','Длина второго стержня',5,1,30],['tiC','Длина основания',8,1,30]],(a,b,c)=>{
 const s=402/(a+b+c),x1=49+a*s,x2=x1+c*s,y=119;
 let svg=O(x1,y,a*s,'#9c481c','none')+O(x2,y,b*s,'#12728a','none')+L(x1,y,x2,y)+O(x1,y,4)+O(x2,y,4);
 const [short,mid,long]=[a,b,c].sort((p,q)=>p-q),sum=short+mid;
 if(sum>=long){
   const dx=(a*a+c*c-b*b)/(2*c),dy=Math.sqrt(Math.max(0,a*a-dx*dx)),px=x1+dx*s,py=y-dy*s;
   svg+=L(x1,y,px,py,'#a45823')+L(x2,y,px,py,'#006a90')+O(px,py,5,'#673592','#b494e2');
 }
 return {view:'0 -95 500 432',svg:svg+T(250,317,`Две короткие: ${short} + ${mid} = ${sum}; длинная: ${long}`),text:sum>long?`${sum} > ${long}: треугольник существует.`:sum===long?`${sum} = ${long}: стержни совпадут на одной прямой, треугольника нет.`:`${sum} < ${long}: стержни не замыкаются, треугольника нет.`};
});
M.fundAlg11=h=>miniModel(h,[['faA','Первый действительный корень',2,-5,5],['faM','Первая кратность',2,1,4],['faB','Второй действительный корень',-1,-5,5],['faN','Вторая кратность',1,1,4],['faI','Кратность каждого из ±i (0 — нет пары)',1,0,4]],(a,m,b,n,k)=>{
 const roots=new Map([[a,m]]);roots.set(b,(roots.get(b)||0)+n);
 const deg=m+n+2*k,X=x=>250+34*x,Y=y=>116-54*y;
 let svg=L(40,116,460,116)+L(250,23,250,202)+T(478,121,'Re')+T(273,25,'Im');
 for(const [r,count] of roots)svg+=O(X(r),Y(0),5,'#005c53','#85dbbb')+T(X(r),145,r+' ×'+count,13);
 if(k)for(const y of [-1,1])svg+=O(250,Y(y),5,'#9e5217','#ffc489')+T(281,Y(y)+5,(y<0?'−i':'i')+' ×'+k,13);
 return {view:'0 0 500 227',svg,text:`Степень ${deg}; различных корней ${roots.size+2*Number(k>0)}; сумма кратностей ${deg}. ${a===b?'Два одинаковых линейных множителя дают одну точку с суммарной кратностью.':''}`};
});
M.frustumArea11=h=>miniModel(h,[['fsR','Нижний радиус R',6,1,50],['fsr','Верхний радиус r',2,1,50],['fsL','Образующая l',5,1,99]],(a,b,l)=>{
 if(b>=a)throw Error('Для усечённого конуса R > r > 0.');
 if(l<=a-b)throw Error('Образующая должна быть строго больше R−r, иначе нет положительной высоты.');
 const theta=2*Math.PI*(a-b)/l, ro=91,ri=ro*b/a,cx=134,cy=119, x=(r,t)=>cx+r*Math.cos(t),y=(r,t)=>cy+r*Math.sin(t),start=-Math.PI/2-theta/2,end=start+theta,F=theta>Math.PI?1:0;
 const P=(r,t)=>x(r,t)+' '+y(r,t),shape=`<path d="M ${P(ro,start)} A ${ro} ${ro} 0 ${F} 1 ${P(ro,end)} L ${P(ri,end)} A ${ri} ${ri} 0 ${F} 0 ${P(ri,start)} Z" fill="#8dddc4" stroke="#17465b" stroke-width="2"/>`;
 const side=(a+b)*l,base=a*a+b*b;
 return {view:'0 0 500 239',svg:shape+T(354,60,`Дуги: ${2*a}π и ${2*b}π`)+T(354,100,`Боковая площадь: ${side}π`)+T(354,140,`Два основания: ${base}π`)+T(354,180,`Полная площадь: ${side+base}π`),text:`Sбок = π · (${a}+${b}) · ${l} = ${side}π. Sполн = ${side}π + ${base}π = ${side+base}π.`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const t=(x,y,s,f=16)=>`<text x="${x}" y="${y}" font-size="${f}" text-anchor="middle" fill="#132238">${s}</text>`;
const line=(x,y,u,v,c='#3a5a71',w=2)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}"/>`;
const dot=(x,y,r,f,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const dec=n=>(n/100).toLocaleString('ru',{maximumFractionDigits:4,useGrouping:false});
M.decDivide5=h=>miniModel(h,[['ddA','Длина ленты: сотые метра',120,0,500],['ddB','Длина отрезка: сотые метра',20,0,500],['ddS',"Единица длины",0,0,2,["Метры", "Десятые доли метра", "Сотые доли метра"]]],(a,b,p)=>{
 if(!b)throw Error('Делитель равен нулю. Укажи отрезок положительной длины.');
 const scale=350/Math.max(1,a,b),dx=82,w=a*scale,n=Math.floor(a/b),r=a%b;
 const slice=(x,y,w,f)=>`<rect x="${x}" y="${y}" width="${w}" height="29" rx="3" fill="${f}" stroke="#23465c"/>`;
 let svg=(w?slice(dx,44,w,'#b8e6ff'):line(dx,44,dx,73))+slice(dx,93,b*scale,'#95dfc8');
 if(n<=20){for(let j=1;j<=n&&j*b<a;j++)svg+=line(dx+j*b*scale,44,dx+j*b*scale,73);if(r)svg+=slice(dx+n*b*scale,44,r*scale,'#ffcd85');}
 const divisor=10**(2-p),u=['м','десятых м','сотых м'][p],f=x=>String(x/divisor).replace('.',',');
 const [num,den]=div([BigInt(a),1n],[BigInt(b),1n]),exact=ratText([num,den]);
 const finite=Math.abs(Number((a/b).toFixed(4))-a/b)<1e-12,ans=den===1n?exact:(finite?dec((a/b)*100):exact);
 return {view:'0 0 510 184',svg:svg+t(43,64,'Лента',14)+t(43,113,'Отрезок',14)+t(255,29,`${f(a)} ${u} : ${f(b)} ${u}`)+t(255,153,`Целых отрезков: ${n}; остаток ${dec(r)} м`),text:`${f(a)} : ${f(b)} = ${ans}. Шкала ${u}; частное не меняется.`};
});
M.interval6=h=>miniModel(h,[['itA','Левая граница',-2,-12,12],['itB','Правая граница',4,-12,12],['itL',"Левая граница",0,0,1,["Открытая", "Закрытая"]],['itR',"Правая граница",1,0,1,["Открытая", "Закрытая"]],['itX','Проверочное число',4,-12,12]],(a,b,l,r,x)=>{
 if(a>b)throw Error('Левая граница должна быть меньше правой или совпадать с ней.');
 const sx=z=>256+17*z,show=a!==b||Boolean(l&&r),is=(x>a||x===a&&l)&&(x<b||x===b&&r);
 let svg=line(39,90,473,90);
 for(let z=-12;z<=12;z++){svg+=line(sx(z),85,sx(z),95);if(z%3===0)svg+=t(sx(z),117,z,13);}
 if(show)svg+=line(sx(a),90,sx(b),90,'#00685f',5)+dot(sx(a),90,6,l?'#00685f':'white','#00685f')+dot(sx(b),90,6,r?'#00685f':'white','#00685f');
 svg+=line(sx(x),47,sx(x),75,'#a45217')+t(sx(x),40,'x = '+x,14);
 const notation=a===b?(show?`{${a}}`:'∅'):`${l?'[':'('}${a}; ${b}${r?']':')'}`;
 return {view:'0 0 512 146',svg,text:`${notation}: число ${x} ${is?'входит':'не входит'}. ${a===b?(show?'Оба конца включены: остаётся одна точка.':'Совпавший конец исключён: промежуток пуст.') :''}`};
});
M.sphere11=h=>miniModel(h,[['spR','Радиус R',5,1,15],['spX','Координата x',3,-15,15],['spY','Координата y',4,-15,15],['spZ','Координата z',0,-15,15]],(r,x,y,z)=>{
 const a=x*x+y*y+z*z,v=Math.sqrt(a),yz=Math.hypot(y,z),s=90/Math.max(r,v,1),cx=260,cy=122,px=cx+x*s,py=cy-yz*s;
 const status=a<r*r?'внутри шара, не на сфере':a===r*r?'на сфере и принадлежит замкнутому шару':'вне шара и сферы';
 const svg=dot(cx,cy,r*s,'#ccede9','#0c756a')+line(cx,cy,cx+r*s,cy)+t(cx+r*s/2,cy+20,'R = '+r,13)+line(cx,cy,px,py,'#a34c16',3)+dot(cx,cy,4,'#1d374d','#1d374d')+dot(px,py,5,'#eea66e','#8b421b')+t(px,py-10,'P',15)+t(cx,cy+38,'O',13);
 return {view:'0 0 520 245',svg, label:'Сечение через центр O и точку P: граница круга соответствует сфере.',text:`OP² = ${a}; R² = ${r*r}. P ${status}.`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const t=(x,y,s,f=15)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f}" fill="#12334c">${s}</text>`;
const ln=(x,y,u,v,c='#36536a',w=2)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}"/>`;
const dot=(x,y,r,c,f=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" stroke="#466580"/>`;
const dec=(d,e)=>{if(!d)return "0";const w=String(d);if(e>=0)return w+'0'.repeat(e);const p=w.padStart(1-e,'0');return (p.slice(0,e)+','+p.slice(e)).replace(/0+$/,'').replace(/,$/,'')};
M.powerTen5=h=>miniModel(h,[['ptv','Число в тысячных',420,0,9999],['pto','Действие',0,0,1,['Умножить','Разделить']],['pte','Множитель или делитель',2,-3,3,['0,001','0,01','0,1','1','10','100','1000']]],(d,op,e)=>{
 const move=op?-e:e, digits=String(d).split(''),x=k=>55+(4-k)*42, slots=Array.from({length:11},(_,i)=>4-i);
 const draw=(shift,y,c)=>digits.map((v,i)=>{const k=digits.length-1-i-3+shift;return rect(x(k)-17,y,34,28,c)+t(x(k),y+20,v)}).join('');
 return {view:'0 0 530 179',svg:slots.map(k=>t(x(k),28,k===0?'ед.':'10^'+k,12)).join('')+ln(x(0)+21,33,x(0)+21,149)+t(17,67,'до',12)+t(17,130,'после',12)+draw(0,47,'#c8e7ff')+draw(move,109,'#a9ebd3')+t(265,171,move===0?'Разряды не изменились':`Сдвиг: ${Math.abs(move)} к ${move>0?'старшим':'младшим'} разрядам`),text:`${dec(d,-3)} ${op?':':'×'} ${dec(1,e)} = ${dec(d,-3+move)}.`};
});
M.intervalSet6=h=>miniModel(h,[
 ['isa','Левый конец A',-2,-9,9],['isb','Правый конец A',2,-9,9],['isc','Левый конец B',2,-9,9],['isd','Правый конец B',5,-9,9],
 ...['A слева','A справа','B слева','B справа'].map((label,i)=>['is'+i,label,i===3?0:1,0,1,['Не входит','Входит']])
],(a,b,c,d,al,ar,bl,br)=>{
 if(a>b||c>d)throw Error('Левый конец не может быть правее правого.');
 const A=[a,b,!!al,!!ar],B=[c,d,!!bl,!!br];
 const has=([x,y,l,r],v)=>(v>x||v===x&&l)&&(v<y||v===y&&r);
 const pts=[...new Set([a,b,c,d])].sort((x,y)=>x-y);
 function pieces(fn){
  const res=[];for(let i=0;i<pts.length;i++){const x=pts[i],y=pts[i+1];
   if(fn(x))res.push([x,x,true,true]);if(y!==undefined&&fn((x+y)/2))res.push([x,y,false,false]);
  }
  const merged=[];
  for(const z of res){const p=merged.at(-1);if(p&&p[1]===z[0]&&(p[3]||z[2])){p[1]=z[1];p[3]=z[3]}else merged.push(z.slice())}
  return merged;
 }
 const F=pieces(v=>has(A,v)&&has(B,v)),U=pieces(v=>has(A,v)||has(B,v)),fmt=z=>z.length?z.map(([x,y,l,r])=>x===y?`{${x}}`:`${l?'[':'('}${x}; ${y}${r?']':')'}`).join(' ∪ '):'∅';
 const X=n=>278+20*n,draw=(ys,S,color)=>S.map(([x,y,l,r])=>x===y?dot(X(x),ys,6,color):ln(X(x),ys,X(y),ys,color,4)+dot(X(x),ys,5,color,l?color:'white')+dot(X(y),ys,5,color,r?color:'white')).join('');
 const rows=[['A',pieces(v=>has(A,v)),'#136281'],['B',pieces(v=>has(B,v)),'#884016'],['Оба',F,'#6c3292'],['Хотя бы один',U,'#006851']];
 return {view:'0 0 505 195',svg:rows.map(([name,z,color],i)=>{const y=30+i*42;return t(65,y+5,name,14)+ln(93,y,478,y,'#ced8df',1)+draw(y,z,color)}).join('')+pts.map(x=>t(X(x),182,x,13)).join(''),text:`Пересечение: ${fmt(F)}. Объединение: ${fmt(U)}.`};
});
M.factorCubes7=h=>miniModel(h,[['fca','Значение a',4,-12,12],['fcb','Значение b',2,-12,12],['fcs','Формула',1,0,1,['Разность кубов','Сумма кубов']]],(a,b,sg)=>{
 const s=sg===1?1:-1,sign=s>0?'+':'−',anti=s>0?'−':'+';
 const symbols=['a³',anti+'a²b','+ab²',sign+'a²b','−ab²',sign+'b³'];
 const vals=[a**3,-s*a*a*b,a*b*b,s*a*a*b,-a*b*b,s*(b**3)];
 const sum=a**3+s*(b**3);
 return {view:'0 0 510 213',svg:t(255,27,`(a ${sign} b)(a² ${anti} ab + b²)`,22)+symbols.map((z,i)=>{const x=76+179*(i%3),y=47+55*Math.floor(i/3);return rect(x-61,y,122,42,['#d8eafe','#ffd49e','#bcead8','#ffd49e','#bcead8','#d8eafe'][i])+t(x,y+18,z)+t(x,y+34,vals[i],12)}).join('')+t(255,184,'Две оранжевые и две зелёные части попарно дают 0',16),text:`(${a} ${sign} ${b}) × (${a*a} ${anti} (${a*b}) + ${b*b}) = ${sum}. Проверка: a³ ${sign} b³ = ${sum}.`};
});
M.rightCongruence7=h=>miniModel(h,[['rtH','Гипотенуза A',5,1,40],['rtL','Катет A',3,1,40],['rtJ','Гипотенуза B',5,1,40],['rtK','Катет B',3,1,40]],(a,x,b,y)=>{
 if(x>=a||y>=b)throw Error('Катет должен быть строго короче гипотенузы.');
 const u=Math.sqrt(a*a-x*x),v=Math.sqrt(b*b-y*y),s=125/Math.max(a,b);
 const shape=(k,z,c)=>`<polygon points="80,158 ${80+k*s},158 80,${158-z*s}" fill="none" stroke="${c}" stroke-width="4"/>`;
 const equally=a===b&&(x===y||x*x+y*y===a*a);
 return {view:'0 0 440 201',svg:shape(x,u,'#146d90')+shape(y,v,'#a6531d')+rect(80,148,10,10,'white')+t(313,72,`A: c=${a}, катет=${x}`)+t(313,112,`B: c=${b}, катет=${y}`)+t(219,190,'Начала и выбранные катеты совмещены',14),text:`Вторые катеты: √${a*a-x*x} и √${b*b-y*y}. `+(equally?'Треугольники равны по гипотенузе и катету.' : 'В этой паре наборы сторон различаются.')+(equally&&x!==y?' Катеты поменялись ролями — поверни и отрази один рисунок для полного наложения.':'')};
});
M.exponent11=h=>miniModel(h,[['epA','Числитель основания',2,1,6],['epB','Знаменатель основания',1,1,6],['epX','Точка x',2,-4,4]],(p,q,x)=>{
 if(p===q)throw Error('Для показательной функции берём a > 0 и a ≠ 1. При a = 1 получается постоянная функция.');
 const a=p/q,scale=29,X=z=>231+z*47,Y=z=>167-z*scale;
 const poly=b=>Array.from({length:121},(_,i)=>{const z=i/15-4;return X(z)+','+Y(b**z);}).join(' ');
 const main=`<defs><clipPath id="epClip"><rect x="22" y="10" width="425" height="157"/></clipPath></defs><g clip-path="url(#epClip)"><polyline points="${poly(a)}" fill="none" stroke="#006851" stroke-width="3"/><polyline points="${poly(1/a)}" fill="none" stroke="#ad4a18" stroke-width="2" stroke-dasharray="6 4"/></g>`;
 const n=BigInt(x>=0?p:q)**BigInt(Math.abs(x)),d=BigInt(x>=0?q:p)**BigInt(Math.abs(x));
 return {view:'0 0 480 206',svg:ln(22,167,444,167)+ln(X(0),10,X(0),179)+main+dot(231,Y(1),4,'#162f42')+(Y(a**x)>12?dot(X(x),Y(a**x),5,'#006851'):'')+t(251,Y(1)-6,'(0;1)',11)+t(452,174,'x')+t(215,15,'y')+t(111,192,'y = aˣ',14)+t(360,192,'Пунктир: y = (1/a)ˣ',14),text:`При x = ${x}: (${p}/${q})^${x} = ${ratText(rat(n,d))}. Функция ${a>1?'возрастает':'убывает'}. Верх графика показан только в пределах окна.`};
});
M.sphereArea11=h=>miniModel(h,[['saInput','Дано',0,0,1,['Радиус','Диаметр']],['saLength','Длина, см',5,1,50],['saScale','Масштаб радиуса',2,1,5]],(kind,n,k)=>{
 const r=kind?n/2:n,v=4*r*r,u=v*k*k;
 return {view:'0 0 510 212',svg:[67,149,231,313].map(x=>dot(x,88,29,'#215f80','#9cdfcc')).join('')+t(195,37,'Четыре круга такого радиуса по площади',16)+t(195,143,`4π·${r}² = ${v}π`)+t(405,86,`Масштаб: ×${k}`)+t(405,117,`Площадь: ×${k*k}`)+t(255,177,'Это сравнение площадей, не развёртка сферы.'),text:`r = ${String(r).replace('.',',')} см, S = ${v}π см². При масштабе ${k}: r = ${String(r*k).replace('.',',')} см, S = ${u}π см².`};
});
})();
globalThis.SERIES_MODELS.infographic6=host=>{
 const W=24,H=14, start=()=>[{x:2,y:2,w:6,h:5,kind:'rect'},{x:6,y:4,w:5,h:5,kind:'circle'},{x:15,y:6,w:4,h:4,kind:'rect'}];
 let shapes=start(),active=0,drag=null;
 host.innerHTML=`<p>Фигуры A и B участвуют в операциях. Выбери фигуру в списке и двигай кнопками или стрелками на холсте.</p>
 <div class="row"><label>Активная фигура <select id="igPick"></select></label><button type="button" id="igRect">Добавить прямоугольник</button><button type="button" id="igCircle">Добавить круг</button></div>
 <div class="row" aria-label="Переместить выбранное"><button type="button" data-ig="-1,0" aria-label="Влево">←</button><button type="button" data-ig="1,0" aria-label="Вправо">→</button><button type="button" data-ig="0,-1" aria-label="Вверх">↑</button><button type="button" data-ig="0,1" aria-label="Вниз">↓</button></div>
 <div class="row"><button type="button" id="igTop">Выровнять по верху</button><button type="button" id="igGap">Равные интервалы</button><button type="button" id="igReset">Сбросить конструктор</button></div>
 <div class="svgframe"><svg id="igCanvas" viewBox="0 0 480 280" role="img" tabindex="0" aria-label="Рабочая сетка. Стрелки перемещают выбранную фигуру." style="touch-action:none;user-select:none"></svg></div>
 <label>Операция с фигурами A и B <select id="igOp"><option value="0">Без операции</option><option value="u">Объединение A ∪ B</option><option value="i">Пересечение A ∩ B</option><option value="d">Вычитание A − B</option><option value="r">Вычитание B − A</option></select></label>
 <p id="modelOut" class="clue status" role="status"></p>`;
 const g=id=>host.querySelector('#'+id),svg=g('igCanvas'),status=g('modelOut'),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const name=i=>String.fromCharCode(65+i);
 function selectOptions(){g('igPick').innerHTML=shapes.map((s,i)=>`<option value="${i}">${name(i)}: ${s.kind==='rect'?'прямоугольник':'круг'}</option>`).join('');g('igPick').value=active;}
 function at(s,x,y){const u=x+.5-s.x,v=y+.5-s.y;if(s.kind==='rect')return u>=0&&v>=0&&u<s.w&&v<s.h;return (u-s.w/2)**2+(v-s.h/2)**2<=(s.w/2)**2;}
 function render(note=''){
  const shapeSVG=shapes.map((s,i)=>{
   const col=['#83d6c1','#ffd380','#b4ceff','#e5bbf4','#f8adb4'][i],stroke=i===active?'#10283d':'#456579',lw=i===active?4:2;
   const s0=s.kind==='rect'?`<rect x="${20*s.x}" y="${20*s.y}" width="${20*s.w}" height="${20*s.h}"`:`<circle cx="${20*s.x+10*s.w}" cy="${20*s.y+10*s.h}" r="${10*s.w}"`;
   return `<g data-ig-pick="${i}">${s0} fill="${col}" fill-opacity=".75" stroke="${stroke}" stroke-width="${lw}"/><text x="${20*s.x+10*s.w}" y="${20*s.y+10*s.h+6}" text-anchor="middle" font-size="20" pointer-events="none">${name(i)}</text></g>`;
  }).join('');
  const op=g('igOp').value;let cells='',n=0;
  if(op!=='0'){for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const a=at(shapes[0],x,y),b=at(shapes[1],x,y), hit=op==='u'?a||b:op==='i'?a&&b:op==='d'?a&&!b:b&&!a;
   if(hit){n++;cells+=`<rect x="${x*20}" y="${y*20}" width="20" height="20" fill="#376ad6" fill-opacity=".5"/>`}
  }}
  svg.innerHTML='<defs><pattern id="igGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#becbd4" fill="none"/></pattern></defs><rect width="480" height="280" fill="url(#igGrid)"/>'+shapeSVG+'<g pointer-events="none">'+cells+'</g>';
  const s=shapes[active], ordered=[...shapes].sort((a,b)=>a.x-b.x),gaps=ordered.slice(1).map((z,i)=>z.x-ordered[i].x-ordered[i].w);
  const aligned=shapes.every(z=>z.y===shapes[0].y),equal=gaps.every(z=>z>=0&&z===gaps[0]);
  status.textContent=(note?note+' ':'')+`Фигура ${name(active)}: столбец ${s.x+1}, строка ${s.y+1}. `+
   (aligned?'Верхние края выровнены. ':'Верхние края не выровнены. ')+(equal?'Интервалы равны ('+gaps[0]+'). ':'Интервалы не равны. ')+(op==='0'?'':`Клеток, чьи центры попали в результат: ${n}.${op==='i'&&n===0?' Небольшое перекрытие может не захватить ни одного центра.':''}`);
 }
 function move(x,y){const s=shapes[active];s.x=clamp(Math.round(x),0,W-s.w);s.y=clamp(Math.round(y),0,H-s.h);render();}
 function add(kind){if(shapes.length>=5){render('На поле помещается максимум пять фигур.');return;}shapes.push({x:18,y:8,w:4,h:4,kind});active=shapes.length-1;selectOptions();render();}
 g('igPick').onchange=()=>{active=+g('igPick').value;render();};
 g('igOp').onchange=()=>render();
 g('igRect').onclick=()=>add('rect');g('igCircle').onclick=()=>add('circle');
 g('igTop').onclick=()=>{const y=Math.min(...shapes.map(s=>s.y));shapes.forEach(s=>s.y=y);render('Готово.');};
 g('igGap').onclick=()=>{const sorted=[...shapes].sort((a,b)=>a.x-b.x),total=sorted.reduce((sum,s)=>sum+s.w,0),gap=Math.floor((W-total)/(sorted.length-1));if(gap<0){render('Не хватает места для ряда без перекрытия. Сбрось лишние фигуры.');return;}let x=0;for(const s of sorted){s.x=x;x+=s.w+gap;}render('Интервалы рассчитаны между краями.');};
 g('igReset').onclick=()=>{shapes=start();active=0;g('igOp').value='0';selectOptions();render('Исходные фигуры восстановлены.');};
 host.querySelectorAll('[data-ig]').forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.ig.split(',').map(Number);move(shapes[active].x+x,shapes[active].y+y);});
 svg.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();e.stopPropagation();move(shapes[active].x+m[0],shapes[active].y+m[1]);}});
 function xy(e){const m=svg.getScreenCTM();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());}
 svg.addEventListener('pointerdown',e=>{const hit=e.target.closest('[data-ig-pick]');if(!hit)return;active=+hit.dataset.igPick;const p=xy(e),s=shapes[active];drag={x:p.x/20-s.x,y:p.y/20-s.y};svg.setPointerCapture(e.pointerId);selectOptions();render();});
 svg.addEventListener('pointermove',e=>{if(!drag)return;const p=xy(e);move(p.x/20-drag.x,p.y/20-drag.y);});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(ev,()=>{drag=null});
 selectOptions();render();
};

(()=>{
const M=globalThis.SERIES_MODELS;
const t=(x,y,s,f=15)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f}" fill="#173650">${s}</text>`;
const ln=(x,y,u,v,c='#415e79',w=2)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}"/>`;
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" stroke="#41607b"/>`;
const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
const norm=(a,b)=>ratText(rat(BigInt(a),BigInt(b)));
M.reciprocal5=h=>miniModel(h,[['rca','Числитель ширины',3,0,12],['rcb','Знаменатель ширины',2,1,12],['rcm','Высота',0,0,1,['Обратная ширине','Пробная дробь']],['rcc','Числитель пробной высоты',1,0,12],['rcd','Знаменатель пробной высоты',2,1,12]],(a,b,m,c,d)=>{
 if(!a&&!m)throw Error('У нуля нет обратного: никакая высота не даст площадь 1.');
 const [n,k]=m?[c,d]:[b,a],x=a/b,y=n/k,scale=110/Math.max(x,y,1),area=norm(a*n,b*k);
 return {view:'0 0 485 191',svg:box(27,31,scale,scale,'#e7f2fb')+t(27+scale/2,21,'Эталон: 1×1',14)+(x&&y?box(235,31,x*scale,y*scale,'#b2e9d5'):ln(235,31,235+Math.max(1,x*scale),31))+t(288,175,`Ширина ${norm(a,b)}, высота ${norm(n,k)}`),text:`${norm(a,b)} × ${norm(n,k)} = ${area}. ${area==='1'?'Ровно единица: числа взаимно обратны.':'Не единица: эта пара не взаимно обратна.'}`};
});
M.vectorNodes6=h=>miniModel(h,[['vnNode','Активный узел',2,0,2,['A','B','C']],['vnX','Новая координата x',3,0,8],['vnY','Новая координата y',6,0,8]],(n,x,y)=>{
 const base=[[1,1],[6,1],[3,4]],newP=base.map((p,i)=>i===n?[x,y]:p),pos=([a,b])=>[38+24*a,218-24*b];
 const draw=(ps,c)=>`<polygon points="${ps.map(p=>pos(p).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>`;
 const [a,b,c]=newP,area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
 let grid='';for(let z=0;z<=8;z++){grid+=ln(38+z*24,26,38+z*24,220,'#ccdce7',1)+ln(38,218-z*24,231,218-z*24,'#ccdce7',1);}
 return {view:'0 0 445 245',svg:grid+draw(base,'#a6b7c1')+draw(newP,'#147467')+newP.map((p,i)=>{let [u,v]=pos(p);return dot(u,v,i===n?'#b04c05':'#006b5f')+t(u+9,v-8,'ABC'[i]);}).join('')+t(330,68,'Серый: исходный',14)+t(330,103,'Зелёный: новый',14),text:`Узел ${'ABC'[n]}: (${x}; ${y}). Неизменное ребро — ${['BC','AC','AB'][n]}. Площадь ${String(area).replace('.',',')}. ${area===0?'Три точки на одной прямой или совпали: заливка исчезает.':''}`};
});
M.likeTerms6=h=>miniModel(h,[['ltA','Первый коэффициент при x',4,-20,20],['ltB','Второй коэффициент при x',-6,-20,20],['ltC','Коэффициент при y',3,-20,20],['ltD','Свободное число',7,-20,20]],(a,b,c,d)=>{
 const signed=(k,s)=>k===0?'':(k<0?' − ':' + ')+(s&&Math.abs(k)===1?'':Math.abs(k))+s;
 const expr=(signed(a+b,'x')+signed(c,'y')+signed(d,'')).trim().replace(/^\+ /,'')||'0';
 const visual=[[a,b],[c],[d]].map((lst,i)=>{const x=12+i*163,lab=['Группа x','Группа y','Числа'][i],co=['#b4eaf2','#c7ead0','#ffda9e'][i];return box(x,21,148,115,co)+t(x+74,49,lab)+t(x+74,83,lst.join(' и '))+t(x+74,115,lst.reduce((p,q)=>p+q,0))}).join('');
 return {view:'0 0 510 189',svg:visual+t(255,165,expr,22),text:`После приведения: ${expr}. ${a+b===0?'Слагаемое с x исчезло: коэффициент 0.':''}`};
});
M.freqTable7=h=>miniModel(h,[['ftA','Частота A',3,0,30],['ftB','Частота B',5,0,30],['ftC','Частота C',2,0,30]],(a,b,c)=>{
 const ns=[a,b,c],sum=a+b+c;if(!sum)throw Error('Выборка пуста: делить на её объём нельзя.');
 let x=22;const colors=['#9dd9fa','#b6e9d1','#ffd588'];
 const bands=ns.map((v,i)=>{const width=458*v/sum,s=v?box(x,47,width,36,colors[i]):'';x+=width;return s;}).join('');
 const table=ns.map((v,i)=>t(106+i*145,116,`${'ABC'[i]}: ${v} из ${sum}`)+t(106+i*145,145,norm(v,sum))).join('');
 return {view:'0 0 510 200',svg:t(252,29,`Всего: ${sum}`)+bands+table+t(251,182,'Сумма долей = 1'),text:`A: ${norm(a,sum)}, B: ${norm(b,sum)}, C: ${norm(c,sum)}. Сумма долей равна 1.`};
});
M.equilateral7=h=>miniModel(h,[['eqSide','Сторона, см',6,1,30],['eqVertex','Показать медиану из вершины',0,0,2,['A','B','C']]],(s,i)=>{
 const v=[[135,22],[38,190],[232,190]],a=v[i],b=v[(i+1)%3],c=v[(i+2)%3],mid=b.map((x,k)=>(x+c[k])/2);
 return {view:'0 0 470 223',svg:`<polygon points="${v.map(p=>p.join(',')).join(' ')}" fill="#e8f6ff" stroke="#315475"/>`+ln(...a,...mid,'#07805f',3)+dot(...mid,'#07805f')+v.map(([x,y],j)=>t(x+(j===1?-10:j===2?10:0),y+(j===0?-7:21),'ABC'[j])).join('')+t(356,56,'Каждый угол: 60°')+t(356,95,`Сторона: ${s} см`)+t(356,133,`Половина стороны: ${String(s/2).replace('.',',')} см`)+t(356,171,'Вершинный угол: 30° + 30°'),text:`Периметр ${3*s} см. Медиана из ${'ABC'[i]} делит угол 60° пополам и образует 90° с противоположной стороной.`};
});
M.radSub11=h=>miniModel(h,[['rsA','Первый корень уравнения по t',-2,-6,6],['rsB','Второй корень уравнения по t',3,-6,6]],(a,b)=>{
 const roots=[...new Set([a,b])].sort((x,y)=>x-y),sol=roots.filter(v=>v>=0).map(v=>v*v),X=z=>250+32*z;
 const fmt=(n,s)=>n===0?'':(n<0?' − ':' + ')+Math.abs(n)+s;
 return {view:'0 0 510 205',svg:box(250,54,194,40,'#b5e7d4')+ln(52,74,455,74)+t(250,40,'t = √x, область t ≥ 0')+roots.map((r,i)=>dot(X(r),74,r<0?'#a44524':'#086c57')+t(X(r),109,r)).join('')+t(252,157,`t²${fmt(-a-b,'t')}${fmt(a*b,'')} = 0`,20)+t(252,184,'Оставляем только точки на зелёной части',14),text:`Допустимые x: ${sol.length?sol.join(', '):'нет решений'}. Сначала t ≥ 0, затем x=t².`};
});
M.linePlane11=h=>miniModel(h,[['lpX','Горизонтальная составляющая x',3,-30,30],['lpZ','Вертикальная составляющая z',4,-30,30]],(x,z)=>{
 if(!x&&!z)throw Error('Нулевой вектор не может задавать направление прямой.');
 const u=Math.abs(x),v=Math.abs(z),len=Math.hypot(u,v),s=112/Math.max(1,u,v),a=125,b=151,X=a+u*s,Y=b-v*s;
 const trig=Number.isInteger(len)?norm(v,len):`${v}/√${x*x+z*z}`;
 const alpha=Math.atan2(v,u)*180/Math.PI,angle=Number.isInteger(alpha)?alpha+'°':'≈ '+alpha.toLocaleString('ru',{maximumFractionDigits:2})+'°';
 return {view:'0 0 485 205',svg:ln(48,b,321,b)+ln(a,b,a,26,'#91631b')+ln(a,b,X,Y,'#006b62',4)+ln(X,Y,X,b,'#196088')+dot(a,b,'#365a60')+t(90,25,'Нормаль')+t(317,179,'Плоскость z = 0')+t(378,53,'Угол с плоскостью')+t(378,98,angle,25)+t(378,131,`sin α = ${trig}`),text:`sin α = ${trig}. Угол ${angle}. Схема показывает острый или предельный угол, независимо от знаков координат.`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const t=(x,y,s,f=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f}" fill="#183c56">${s}</text>`;
const line=(x,y,u,v,c='#40647e',w=2)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}"/>`;
const dot=(x,y,r,c='#087358',fill=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="2"/>`;
M.roundDecimal5=h=>miniModel(h,[['rdn','Число в тысячных',9995,0,99999],['rdp','Округлить',2,0,2,['До целых','До десятых','До сотых']]],(n,p)=>{
 const step=10**(3-p),low=Math.floor(n/step)*step,high=low+step,mid=(high+low)/2,v=(n-low)*2>=step?high:low;
 const f=(x,digits)=>(x/1000).toFixed(digits).replace('.',',');
 const x=55+380*(n-low)/step,svg=line(55,100,435,100)+dot(55,100,5)+dot(435,100,5)+line(245,66,245,115,'#79708a')+dot(x,75,5,'#9c4517')+line(x,76,x,98,'#9c4517')+t(x,56,f(n,3))+t(55,133,f(low,p))+t(435,133,f(high,p))+t(245,162,'Середина: '+f(mid,3));
 return {view:'0 0 490 187',svg,text:`${f(n,3)} ${n===low?'=':'≈'} ${f(v,p)}. `+(n===low?'Число уже стоит на нужной отметке.':n===mid?'Ровно середина: округляем вверх.':v===low?'Ближе левая отметка.':'Ближе правая отметка.')};
});
M.solveIneq6=h=>miniModel(h,[['lik','Коэффициент k',-3,-12,12],['lib','Правая часть b',6,-24,24],['lis','Знак',3,0,3,['<','≤','>','≥']]],(k,b,op)=>{
 const ops=['<','≤','>','≥'],included=op%2===1,axis=line(25,70,445,70);
 if(!k){const yes=[0<b,0<=b,0>b,0>=b][op];return {view:'0 0 470 132',svg:axis+(yes?line(25,70,445,70,'#087358',6):t(235,110,'Пустое множество')),text:`0 ${ops[op]} ${b}: условие ${yes?'верно для любого x.':'ложно; решений нет.'}`};}
 const sign=k>0?op:(op+2)%4,toRight=sign>=2,z=ratText(rat(BigInt(b),BigInt(k))),end=toRight?435:35;
 const svg=axis+line(235,70,end,70,'#087358',6)+line(end,70,end+(toRight?-12:12),60,'#087358',3)+line(end,70,end+(toRight?-12:12),80,'#087358',3)+dot(235,70,7,'#087358',included?'#087358':'white')+t(235,108,z);
 return {view:'0 0 470 132',svg,text:`x ${ops[sign]} ${z}. ${k<0?'Делим на отрицательное число и меняем знак.':'Делим на положительное число, знак сохраняется.'}`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,z,n=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#173651">${z}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="#456783"/>`;
const L=(x,y,a,b,c='#476783',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,c,f=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const q=(a,b)=>ratText(rat(BigInt(a),BigInt(b)));
const dec=x=>x.toLocaleString('ru',{maximumFractionDigits:4,useGrouping:false});
M.fractionStory5=h=>miniModel(h,[['fst','Исходный объём, л',12,1,60],['fsn','Числитель первой доли',1,0,12],['fsd','Знаменатель первой доли',3,1,12],['ssn','Числитель второй доли',1,0,12],['ssd','Знаменатель второй доли',2,1,12],['fsm','Вторая доля от',0,0,1,['Остатка','Исходного объёма']]],(t,n,d,a,b,m)=>{
 if(n>d||a>b)throw Error('В этой задаче каждая доля должна быть не больше целого.');
 const D=d*b,f=t*n*b,s=t*a*(m?d:d-n),r=t*D-f-s;
 if(r<0)throw Error('Для второй порции не хватает остатка. Перепроверь, от какого объёма берёшь долю.');
 const seg=[f,s,r],cols=['#ffce8e','#a7ddfa','#a8e7cd'];let x=26;
 const bar=seg.map((m,i)=>{let w=450*m/(t*D),z=w?R(x,52,w,37,cols[i]):'';x+=w;return z;}).join('');
 return {view:'0 0 505 176',svg:T(251,27,`Было ${t} л`)+bar+seg.map((m,i)=>T(91+159*i,122,['Первая порция','Вторая порция','Остаток'][i],14)+T(91+159*i,153,q(m,D)+' л')).join(''),text:`Сначала ${q(f,D)} л, затем ${q(s,D)} л. Осталось ${q(r,D)} л.`};
});
M.reduceIneq6=h=>miniModel(h,[['ria','Коэффициент a слева',5,-9,9],['rib','Число b слева',-4,-20,20],['ric','Коэффициент c справа',2,-9,9],['rid','Число d справа',8,-20,20],['ris','Знак',1,0,3,['<','≤','>','≥']],['rix','Пробное значение x',4,-10,10]],(a,b,c,d,s,x)=>{
 const k=a-c,r=d-b,raw=['<','≤','>','≥'][s],op=raw==='<'?'&lt;':raw==='>'?'&gt;':raw;
 const yes=(u,v)=>[u<v,u<=v,u>v,u>=v][s];
 const lin=(j,z)=>j+'x '+(z<0?'− '+(-z):'+ '+z);
 const svg=[`${lin(a,b)} ${op} ${lin(c,d)}`,`После вычитания cx: ${lin(k,b)} ${op} ${d}`,`После вычитания b: ${k}x ${op} ${r}`,`Проверка x=${x}: ${yes(a*x+b,c*x+d)?'верно':'неверно'} в обеих строках`].map((v,i)=>R(16,10+47*i,472,39,['#e6f3ff','#d6f2e7','#fff0cf','#edf4fa'][i])+T(252,35+47*i,v,i===0?18:15)).join('');
 return {view:'0 0 504 209',svg,text:`${k}x ${raw} ${r}. `+(k===0?(yes(0,r)?'Условие верно для всех x.':'Решений нет.'):`Знак сохранился при вычитании. Для x=${x} обе формы ${yes(k*x,r)?'верны':'неверны'}.`)};
});
M.factorCombo7=h=>miniModel(h,[['fcg','Общий множитель g',3,1,12],['fcb1','Основа второго квадрата b',3,1,12],['fcx','Пробное x',4,-16,16],['fct','Посмотреть форму',0,0,2,['Исходная','Общий множитель','Оба шага']]],(g,b,x,k)=>{
 const v=g*(x*x-b*b),forms=[`${g}x² − ${g*b*b}`,`${g}(x² − ${b*b})`,`${g}(x − ${b})(x + ${b})`];
 return {view:'0 0 505 160',svg:R(20,17,465,71,['#d0edfc','#d2f3e2','#ffedbd'][k])+T(252,62,forms[k],26)+T(252,117,`Подстановка x = ${x}: ${g} · (${x-b}) · (${x+b}) = ${v}`,16),text:`${forms[k]}. При x = ${x} получаем ${v}.`};
});
M.rightProperties7=h=>miniModel(h,[['rph','Гипотенуза, см',10,1,30],['rpa','Угол при конце гипотенузы',0,0,2,['30°','45°','60°']]],(c,i)=>{
 const a=[30,45,60][i],u=Math.round(Math.sin(a*Math.PI/180)*100000)/100000;
 const X=50,Y=170,leg=140*Math.cos(a*Math.PI/180),ver=140*Math.sin(a*Math.PI/180);
 const A=[X+leg,Y],B=[X,Y-ver],mid=[X+leg/2,Y-ver/2];
 const cat=a===30?dec(c/2):a===45?`${c}√2/2`:`${c}√3/2`;
 return {view:'0 0 505 211',svg:`<polygon points="${X},${Y} ${A.join(',')} ${B.join(',')}" fill="#e4f4ff" stroke="#294c68"/>`+L(X,Y,...mid,'#05795d',4)+C(...mid,5,'#05795d')+R(X,Y-10,10,10,'white')+T(A[0],193,a+'°')+T(345,65,`Медиана: ${dec(c/2)} см`,19)+T(345,111,`Катет напротив ${a}°: ${cat} см`,15),text:`Медиана к гипотенузе: ${dec(c/2)} см. Противолежащий катет: ${cat} см. `+(u===.5?'При 30° они равны.':'Медиана остаётся половиной гипотенузы, а катет меняется.')};
});
M.logs11=h=>miniModel(h,[['lgb','Числитель основания',2,0,12],['lgd','Знаменатель основания',1,1,12],['lgx','Аргумент x',4,-20,50],['lgy','Аргумент y',8,-20,50]],(p,d,x,y)=>{
 if(p===0||p===d)throw Error('Основание должно быть больше нуля и не равно 1.');
 if(x<=0||y<=0)throw Error(x*y>0?'Произведение положительное, но logₐ x и logₐ y не определены: каждый аргумент должен быть положительным.':'Аргументы x и y должны быть строго положительными.');
 const a=p/d,f=z=>Math.log(z)/Math.log(a),s=f(x*y),X=n=>245+n*(205/Math.max(1,Math.abs(f(x)),Math.abs(f(y)),Math.abs(s)));
 const rows=[[f(x),'logₐ x'],[f(y),'logₐ y'],[s,'logₐ(xy)']], approx=rows.some(([v])=>Math.abs(v-Number(v.toFixed(4)))>1e-10);
 return {view:'0 0 510 186',svg:rows.map(([v,label],i)=>{const yy=35+i*48;return L(35,yy,455,yy,'#c5dae5')+L(245,yy,X(v),yy,['#4779c2','#ad631e','#00856c'][i],5)+C(X(v),yy,5,'#135b7e')+T(256,yy+22,label+': '+dec(v),14)}).join('')+T(256,179,'Шкала условная: длина отражает значение',13),text:`Основание: ${q(p,d)}. logₐ(xy) = logₐ x + logₐ y: ${dec(s)} ${approx?'≈':'='} ${dec(f(x))} + (${dec(f(y))})${approx?' (числа округлены).':'.'}`};
});
M.planeSphere11=h=>miniModel(h,[['psR','Радиус R, см',5,1,30],['psZ','Высота плоскости z, см',-3,-40,40]],(r,z)=>{
 const scale=80/Math.max(r,Math.abs(z),1),x=153,y=105,h0=Math.abs(z),ly=y-z*scale;
 const k=r*r-z*z,rad=k>=0?Math.sqrt(k)*scale:0;
 const svg=C(x,y,r*scale,'#226180','#ceeefa')+C(x,y,4,'#21536c')+L(42,ly,278,ly,'#924318',3)+(k>0?L(x-rad,ly,x+rad,ly,'#007554',5)+C(x+rad,ly,4,'#007554'):k===0?C(x,ly,6,'#007554'):'')+T(376,65,`z = ${String(z).replace('-', '−')} см`,22)+T(376,105,`d = |z| = ${h0} см`,22)+T(376,146,`R = ${r} см`,22)+T(376,178,'Осевое сечение',17);
 return {view:'0 0 500 215',svg,text:k>0?`Пересечение — окружность. Радиус ${Number.isInteger(Math.sqrt(k))?Math.sqrt(k):'√'+k} см.`:k===0?'Касание. Пересечение — одна точка.':'Общих точек нет.'};
});
})();
globalThis.SERIES_MODELS.animateObjects6=host=>{
 const colours=['#008373','#ef9e43','#527dcf','#a452a6'];
 const start=()=>[{type:'Круг',a:{x:20,y:54,size:32,angle:0},b:{x:80,y:54,size:54,angle:90}},{type:'Треугольник',a:{x:77,y:25,size:31,angle:0},b:{x:40,y:29,size:36,angle:65}}];
 let shapes=start(),pick=0,end=false,position=0,raf=0,last=0,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 host.innerHTML=`<div class="row"><button type="button" id="anCircle">Добавить круг</button><button type="button" id="anRect">Добавить квадрат</button><button type="button" id="anTri">Добавить треугольник</button><button type="button" id="anErase">Удалить выбранную</button></div>
 <div class="row"><label>Фигура <select id="anPick"></select></label><fieldset class="model-choices"><legend>Редактировать кадр</legend><div><label><input type="radio" name="anFrame" value="start" checked> Начальный</label><label><input type="radio" name="anFrame" value="end"> Конечный</label></div></fieldset></div>
 <div class="frac-form" id="anFields"></div>
 <div class="svgframe"><svg viewBox="0 0 480 255" id="anCanvas" role="img" aria-label="Предпросмотр плавного перехода между двумя положениями фигур"></svg></div>
 <label style="display:block">Временная шкала: <output id="anTime"></output><input id="anScrub" type="range" min="0" max="1000" step="1" value="0" style="display:block;width:100%;min-height:48px"></label>
 <div class="row"><label>Длительность, с <input id="anDuration" type="number" min="1" max="20" value="4" step="1"></label><button type="button" id="anPlay">Воспроизвести</button><button type="button" id="anPause" disabled>Пауза</button><button type="button" id="anRewind">К началу</button><button type="button" id="anReset">Сбросить редактор</button></div>
 <p id="modelOut" class="clue status" role="status"></p>`;
 const g=id=>host.querySelector('#'+id);
 const cfg=[['x','Горизонталь, %',10,90],['y','Высота от верха, %',20,80],['size','Размер',12,70],['angle','Поворот, °',-360,360]];
 g('anFields').innerHTML=cfg.map(([k,label,min,max])=>`<label>${label}<input id="an-${k}" type="number" min="${min}" max="${max}" step="1"></label>`).join('');
 const seconds=()=>{const n=g('anDuration').valueAsNumber;return Number.isInteger(n)&&n>=1&&n<=20?n:null};
 const pos=s=>Object.fromEntries(cfg.map(([k])=>[k,s.a[k]+(s.b[k]-s.a[k])*position]));
 function fill(){g('anPick').innerHTML=shapes.map((s,i)=>`<option value="${i}">${i+1}. ${s.type}</option>`).join('');g('anPick').value=pick;for(const [k] of cfg){const f=g('an-'+k);f.value=shapes[pick][end?'b':'a'][k];f.removeAttribute('aria-invalid');}}
 function motion(){
  g('anScrub').value=Math.round(position*1000);g('anTime').textContent=(position*(seconds()||4)).toLocaleString('ru',{maximumFractionDigits:2})+' с';
  g('anCanvas').innerHTML='<rect x="0" y="0" width="480" height="255" fill="#eef7fd"/>'+shapes.map((s,i)=>{
   const a=pos(s),x=a.x*4.8,y=a.y*2.55,n=a.size/2,co=colours[i],stroke=i===pick?'#142f48':'#526c81';
   const o=s.type==='Круг'?`<circle cx="0" cy="0" r="${n}"/>`:s.type==='Квадрат'?`<rect x="${-n}" y="${-n}" width="${2*n}" height="${2*n}"/>`:`<polygon points="0,${-n} ${n},${n} ${-n},${n}"/>`;
   return `<g transform="translate(${x} ${y}) rotate(${a.angle})" fill="${co}" stroke="${stroke}" stroke-width="${i===pick?3:1.5}">${o}<line x1="0" y1="0" x2="${n-4}" y2="0" stroke="#fff" stroke-width="2"/></g>`;
  }).join('');
 }
 function status(t){g('modelOut').textContent=t;}
 function snapshot(){const a=pos(shapes[pick]);status(`Фигура ${pick+1}: x=${Number(a.x.toFixed(1))}%, y=${Number(a.y.toFixed(1))}%, размер ${Number(a.size.toFixed(1))}, угол ${Number(a.angle.toFixed(1))}°.`);}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;g('anPlay').disabled=false;g('anPause').disabled=true;}
 function set(v){position=v;motion();snapshot();}
 function step(ts){
  if(!host.isConnected || !g('anScrub'))return;
  if(host.closest('.stage')?.hidden){stop();return;}
  if(!last)last=ts;
  position=Math.min(1,position+(ts-last)/(1000*seconds()));last=ts;motion();
  if(position<1){raf=requestAnimationFrame(step);}else{stop();snapshot();}
 }
 g('anPlay').onclick=()=>{if(!seconds()){status('Длительность должна быть целым числом от 1 до 20 секунд.');return;}if(position>=1)position=0;last=0;g('anPlay').disabled=true;g('anPause').disabled=false;status('Воспроизведение. Нажми паузу, чтобы остановиться на текущем кадре.');raf=requestAnimationFrame(step);};
 g('anPause').onclick=()=>{stop();snapshot();};g('anRewind').onclick=()=>{stop();set(0);};
 g('anReset').onclick=()=>{stop();shapes=start();pick=0;end=false;host.querySelector('[name=anFrame][value=start]').checked=true;g('anDuration').value=4;fill();set(0);};
 g('anScrub').oninput=()=>{stop();set(Number(g('anScrub').value)/1000);};
 g('anPick').onchange=()=>{pick=Number(g('anPick').value);fill();motion();snapshot();};
 g('anDuration').oninput=()=>{stop();motion();if(!seconds())status('Укажи от 1 до 20 секунд.');else snapshot();};
 host.querySelectorAll('[name=anFrame]').forEach(a=>a.onchange=()=>{stop();end=a.value==='end';fill();set(end?1:0);});
 for(const [k,label,min,max] of cfg)g('an-'+k).oninput=e=>{
  const n=e.target.valueAsNumber;stop();if(!Number.isInteger(n)||n<min||n>max){e.target.setAttribute('aria-invalid','true');status(label+': введи целое число от '+min+' до '+max+'.');return;}
  e.target.removeAttribute('aria-invalid');shapes[pick][end?'b':'a'][k]=n;set(end?1:0);
 };
 function add(type){stop();if(shapes.length===4){status('Не больше четырёх фигур одновременно.');return;}shapes.push({type,a:{x:25,y:35,size:30,angle:0},b:{x:72,y:60,size:45,angle:45}});pick=shapes.length-1;fill();set(end?1:0);}
 g('anCircle').onclick=()=>add('Круг');g('anRect').onclick=()=>add('Квадрат');g('anTri').onclick=()=>add('Треугольник');
 g('anErase').onclick=()=>{stop();if(shapes.length===1){status('Оставь хотя бы одну фигуру.');return;}shapes.splice(pick,1);pick=Math.max(0,pick-1);fill();motion();snapshot();};
 fill();set(0);if(reduced)status('Автозапуска нет. Для просмотра без движения используй бегунок.');
};

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,z,f=15)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${f}" fill="#173651">${z}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="#456783"/>`;
const L=(x,y,a,b,c='#476783',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,c,f=c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="2"/>`;
const f=(n,d)=>ratText(rat(BigInt(n),BigInt(d)));
M.fractionSequence5=h=>miniModel(h,[['fqN','Числитель первого члена',1,-20,20],['fqD','Знаменатель первого члена',6,1,12],['fqA','Числитель шага',1,-12,12],['fqB','Знаменатель шага',6,1,12],['fqH','Пропуск',2,0,3,['Второй','Третий','Четвёртый','Пятый']],['fqS','Проверка',0,0,1,['Скрыть ответ','Показать ответ']]],(n,d,a,b,u,s)=>{
 const v=Array.from({length:5},(_,i)=>f(n*b+i*a*d,d*b)),idx=u+1;
 return {view:'0 0 515 145',svg:v.map((x,i)=>R(9+102*i,41,86,50,i===idx?'#ffdc99':'#d6f3e7')+T(52+102*i,73,i===idx&&!s?'?':x,18)+(i<4?T(102+102*i,113,'→'):'' )).join('')+T(252,22,'Шаг: '+f(a,b)),text:s?`В пропуске ${v[idx]}. Шаг ${f(a,b)}.`:`Шаг ${f(a,b)}. Найди член №${idx+1}, затем покажи ответ.`};
});
M.sourceCheck6=h=>{
 h.innerHTML=`<p>Учебные карточки вымышленные. Ничего не отправляется в интернет.</p>
 <div class="frac-form"><label>Что считаем? <select id="scMetric"><option value="m">Выбери</option><option value="ideas">Предложенные идеи</option><option value="done">Сданные проекты</option></select></label>
 <label>На какую дату? <select id="scDate"><option value="m">Выбери</option><option value="15">15 мая</option><option value="16">16 мая</option></select></label>
 <label>Что запросить для проверки? <select id="scProof"><option value="m">Выбери</option><option value="source">Первичный источник и дату</option><option value="popular">Самый популярный ответ</option></select></label></div>
 <div class="row"><button type="button" id="scBuild">Собрать запрос</button><button type="button" id="scReset">Сброс</button></div><p id="scQuery"></p>
 <fieldset class="model-choices"><legend>Выбери источник для этого запроса</legend><div><label><input name="sc" value="a" type="radio"> A. Таблица сдачи: 12 проектов, 16 мая</label><label><input name="sc" value="b" type="radio"> B. Пост о мозговом штурме: 18 идей, 15 мая</label><label><input name="sc" value="none" type="radio"> Нет подходящего источника</label></div></fieldset>
 <button type="button" id="scCheck">Сверить выбор</button><p id="modelOut" class="clue status" role="status"></p>`;
 const g=s=>h.querySelector('#'+s);
 function read(){return ['scMetric','scDate','scProof'].map(k=>g(k).value);}
 const note=(x,y,z)=>x==='done'?y==='16'?'a':'none': y==='15'?'b':'none';
 function build(){const [metric,date,proof]=read();if([metric,date,proof].includes('m')){g('scQuery').textContent='';g('modelOut').textContent='Укажи показатель, дату и способ проверки.';return false;}
  g('scQuery').textContent=`Запрос: сколько ${metric==='done'?'проектов сдали':'идей предложили'} ${date} мая? ${proof==='source'?'Укажи первичный источник и дату.':'Возьми самый популярный ответ.'}`;return true;
 }
 g('scBuild').onclick=()=>{if(build())g('modelOut').textContent='Теперь сравни строки обоих источников.'};
 g('scCheck').onclick=()=>{if(!build())return;const [m,d,z]=read(),x=h.querySelector('[name=sc]:checked')?.value;if(!x){g('modelOut').textContent='Выбери карточку или «нет подходящего источника».';return;}const k=note(m,d,z);
  g('modelOut').textContent=x===k?(k==='a'?'Подходит A: 12 сданных проектов 16 мая.':k==='b'?'Подходит B: 18 идей 15 мая.':'Подтверждения нет: даты или показатели не совпадают.')+(z==='source'?' Дату и источник можно перепроверить.':' Популярность не подтверждает ответ. Укажи первичный источник.'):'Не совпадает дата или показатель. Сверь обе строки с запросом.';
 };
 for(const i of ['scMetric','scDate','scProof'])g(i).onchange=()=>{g('scQuery').textContent='';g('modelOut').textContent='Условие изменилось — собери запрос заново.';};
 g('scReset').onclick=()=>{for(const i of ['scMetric','scDate','scProof'])g(i).value='m';h.querySelectorAll('[name=sc]').forEach(a=>a.checked=false);g('scQuery').textContent='';g('modelOut').textContent='';};
};
M.ineqSystem6=h=>miniModel(h,[['isl','Первая граница',-2,-10,10],['isr','Вторая граница',3,-10,10],['islc','Первое условие',0,0,1,['x больше первой границы','x не меньше первой границы']],['isrc','Второе условие',1,0,1,['x меньше второй границы','x не больше второй границы']]],(a,b,l,r)=>{
 const X=x=>256+18*x,p=X(a),q=X(b),both=a<b||a===b&&l&&r,axis=y=>L(45,y,470,y,'#c6d9e7');
 return {view:'0 0 510 200',svg:axis(40)+axis(90)+axis(145)+L(p,40,470,40,'#1978a0',5)+C(p,40,5,'#1978a0',l?'#1978a0':'white')+L(45,90,q,90,'#ae591e',5)+C(q,90,5,'#ae591e',r?'#ae591e':'white')+(both?L(p,145,q,145,'#007953',5)+C(p,145,5,'#007953',l?'#007953':'white')+C(q,145,5,'#007953',r?'#007953':'white'):T(254,169,'Нет общего участка'))+T(p,23,a)+T(q,73,b),text:`Решение системы: ${both?a===b?`{${a}}`:`${l?'[':'('}${a}; ${b}${r?']':')'}`:'∅'}.`};
});
M.identities7=h=>miniModel(h,[['ida','Число a',3,-8,8],['idb','Коэффициент b',0,-16,16],['idc','Число c',9,0,64],['idx','Пробное x',0,-12,12]],(a,b,c,x)=>{
 const first=(x+a)**2,second=x*x+b*x+c,ok=b===2*a&&c===a*a;
 return {view:'0 0 500 172',svg:R(16,15,224,97,'#d9f1fd')+R(258,15,224,97,'#d7f4e5')+T(129,49,`(x + (${a}))²`)+T(369,49,`x² + (${b})x + ${c}`)+T(129,82,`Коэффициенты: 1, ${2*a}, ${a*a}`,14)+T(369,82,`Коэффициенты: 1, ${b}, ${c}`,14)+T(250,148,`При x=${x}: ${first} ${first===second?'=':'≠'} ${second}`),text:ok?'Тождество: все соответствующие коэффициенты совпали.':(first===second?'Значения совпали в этой точке, но это не тождество: коэффициенты различаются.':'Контрпример: значения различаются. Это не тождество.')};
});
M.projection7=h=>miniModel(h,[['pah','Высота AH',4,1,20],['pab','Координата B относительно H',3,-20,20]],(h,b)=>{
 const s=115/Math.max(h,Math.abs(b),1),X=236,Y=155,a=X+b*s,yy=Y-h*s,u=h*h+b*b;
 return {view:'0 0 488 207',svg:L(23,Y,467,Y)+L(X,Y,X,yy,'#17659b',4)+L(X,yy,a,Y,'#a85316',4)+L(X,Y,a,Y,'#078357',5)+R(X,Y-10,10,10,'white')+T(X,yy-10,'A')+T(X,Y+24,'H')+(b?T(a,Y+24,'B'):T(X+34,Y+24,'= B'))+T(247,202,'Синяя высота · оранжевая наклонная · зелёная проекция',13),text:`AH = ${h}, HB = ${Math.abs(b)}, AB = ${Number.isInteger(Math.sqrt(u))?Math.sqrt(u):'√'+u}. `+(!b?'При B=H проекция нулевая, AB совпадает с перпендикуляром.':'HB лежит на данной прямой.')};
});
M.logGraph11=h=>miniModel(h,[['lgpn','Числитель основания',2,1,8],['lgpd','Знаменатель основания',1,1,8],['lgpx','Показатель k',2,-3,3],['lgpv','Что показать?',2,0,2,['Показательная','Логарифмическая','Обе кривые']]],(n,d,k,mode)=>{
 if(n===d)throw Error('Основание не может быть равно 1.');
 const a=n/d,P=(x,y)=>[243+x*34,120-y*24],v=a**k;
 const pts=Array.from({length:241},(_,i)=>{const x=i/24-5,y=a**x;return [P(x,y),P(y,x)]});
 const graph=(i,c)=>`<polyline points="${pts.map(p=>p[i].join(',')).join(' ')}" stroke="${c}" stroke-width="3" fill="none"/>`;
 const dot=(x,y,c)=>{const [u,v]=P(x,y);return u>=25&&u<=470&&v>=9&&v<=222?C(u,v,5,c):'';};
 return {view:'0 0 505 250',svg:'<defs><clipPath id="lpg"><rect x="26" y="9" width="444" height="213"/></clipPath></defs>'+L(26,120,471,120)+L(243,9,243,222)+L(110,216,380,23,'#c4c3d7',1)+'<g clip-path="url(#lpg)">'+(mode===1?'':graph(0,'#0e6d91')+dot(k,v,'#0e6d91'))+(mode===0?'':graph(1,'#a44d1d')+dot(v,k,'#a44d1d'))+'</g>'+T(125,240,'Синий: y=aˣ',14)+T(370,240,'Оранжевый: y=logₐx',14),text:`k = ${k}, a^k = ${f((k>=0?n:d)**Math.abs(k),(k>=0?d:n)**Math.abs(k))}. При отражении меняются координаты. Область логарифма: x > 0.`};
});
M.sphereTangent11=h=>miniModel(h,[['stP','Направление к точке касания',0,0,2,['(3; 4; 0)','(0; 0; 5)','(0; −7; 0)']],['stD','Сдвиг относительно касательной, см',0,-15,15]],(i,d)=>{
 const a=[[3,4,0],[0,0,5],[0,-7,0]][i],r=i===2?7:5,offset=r+d,s=76/Math.max(r,Math.abs(offset),1),x=148,y=112,X=x+offset*s, rhs=r*offset;
 const delta=Math.abs(offset)-r,typ=delta===0?'Касательная: одна общая точка.':delta<0?'Секущая: общие точки образуют окружность.':'Внешняя плоскость: нет общих точек.';
 const coeff=a.map((n,i)=>n?n+'xyz'[i]:null).filter(Boolean).join(' + ');
 return {view:'0 0 510 226',svg:C(x,y,r*s,'#355b80','#d4eafa')+C(x,y,4,'#355b80')+L(x,y,x+r*s,y,'#086d55',4)+L(X,22,X,203,'#a54a1c',3)+T(355,73,`${coeff} = ${rhs}`)+T(355,111,`Расстояние до центра: ${Math.abs(offset)} см`,14),text:`${coeff} = ${rhs}. ${typ}`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const t=(x,y,s,n=16)=>`<text x="${x}" y="${y}" font-size="${n}" fill="#15334d" text-anchor="middle">${s}</text>`;
const l=(a,b,c,d,s='#526e83',w=2)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}" />`;
const r=(x,y,w,h,c,s='#49738e')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${c}" stroke="${s}" stroke-width="2"/>`;
const c=(x,y,r,f,s='#346383')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const f=(x,k=3)=>x.toLocaleString('ru-RU',{maximumFractionDigits:k,useGrouping:false});
const sqrt=n=>Number.isInteger(Math.sqrt(n))?Math.sqrt(n):'√'+n;
const dot=(x,y,closed,color='#126850')=>c(x,y,5,closed?color:'white',color);
M.setMembers5=h=>miniModel(h,[['setN','Карточки от 1 до… (0 — нет карточек)',6,0,12],['setF','Условие корзины',1,0,3,['Все','Только чётные','Только нечётные','Больше 12']],['setTest','Проверяемое число',4,0,15]],(n,mode,p)=>{
 const all=Array.from({length:n},(_,i)=>i+1), yes=x=>mode===0||mode===1&&x%2===0||mode===2&&x%2===1||mode===3&&x>12, a=all.filter(yes), b=all.filter(x=>!yes(x));
 const chips=(row,y)=>row.map((v,i)=>{const x=40+i*39;return c(x,y,14,p===v?'#ffcf78':'white')+t(x,y+5,v,14)}).join('');
 return {view:'0 0 520 212',svg:r(14,14,490,82,'#dbf6ea')+r(14,114,490,82,'#e5edf6')+t(258,39,'Множество A')+t(258,139,'Карточки вне A')+(a.length?chips(a,67):t(260,72,'∅',25))+(b.length?chips(b,169):t(260,174,'Нет карточек',14)),text:`A = ${a.length?'{'+a.join(', ')+'}':'∅'}. ${p} ${a.includes(p)?'∈':'∉'} A. Число элементов: ${a.length}.`};
});
M.flowScheme6=h=>miniModel(h,[['fsOrder','Порядок действий',0,0,2,['Заявка → выдача → проверка','Заявка → проверка → выдача','Проверка → заявка → выдача']],['fsAlign','Выравнивание центров',0,0,1,['По черновику','По одной горизонтали']],['fsGap','Расстояния между блоками',0,0,1,['Разные','Одинаковые']],['fsArrows','Направление стрелок',0,0,1,['Слева направо','Справа налево']],['fsOp','Операция для значка «окно»',0,0,2,['Объединение','Пересечение','Вычитание']]],(o,a,g,ar,op)=>{
 const names=[['Заявка','Выдача','Проверка'],['Заявка','Проверка','Выдача'],['Проверка','Заявка','Выдача']][o],xs=g?[20,190,360]:[20,159,360],ys=a?[32,32,32]:[32,65,20];
 const connectors=xs.slice(0,2).map((x,i)=>{const from=[x+130,ys[i]+23],to=[xs[i+1]-4,ys[i+1]+23],s=ar?to:from,e=ar?from:to;return `<line x1="${s[0]}" y1="${s[1]}" x2="${e[0]}" y2="${e[1]}" stroke="#27536e" stroke-width="2" marker-end="url(#fsEnd)"/>`}).join('');
 const glyph=op===0?r(222,136,64,64,'#d89448'):op===1?r(240,154,28,28,'#d89448'):`<path d="M222 136H286V200H222Z M240 154H268V182H240Z" fill-rule="evenodd" fill="#d89448" stroke="#7a501f" stroke-width="2"/>`;
 const bad=[o!==1?'сначала заявка, затем проверка, потом выдача':'',!a?'выровняй центры':'',!g?'сделай равными промежутки':'',ar?'стрелки должны вести от заявки к выдаче':'',op!==2?'для окна вычти внутреннюю фигуру':''].filter(Boolean);
 return {view:'0 0 510 242',svg:'<defs><marker id="fsEnd" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#27536e"/></marker></defs>'+connectors+xs.map((x,i)=>r(x,ys[i],130,46,['#d9f3e6','#e2effa','#ffedcf'][i])+t(x+65,ys[i]+30,names[i])).join('')+glyph+t(254,226,'Значок «окно»'),text:bad.length?'Проверь проект: '+bad.join('; ')+'.':'Все пять критериев выполнены. Назови порядок действий и объясни, как получился вырез.'};
});
M.absInside6=h=>miniModel(h,[['abiA','Расстояние a',3,-10,10],['abiS','Знак',0,0,1,['Меньше','Меньше или равно']],['abiX','Пробная точка x',-3,-12,12]],(a,s,x)=>{
 const X=v=>267+17*v,ok=s?Math.abs(x)<=a:Math.abs(x)<a,non=a>0||a===0&&s,col='#126850';
 const interval=a>0?`${s?'[':'('}${-a}; ${a}${s?']':')'}`:a===0&&s?'{0}':'∅';
 return {view:'0 0 534 181',svg:l(35,87,499,87)+t(266,116,0)+(non?l(X(-a),87,X(a),87,col,5)+dot(X(-a),87,s,col)+dot(X(a),87,s,col)+(a?t(X(-a),116,-a)+t(X(a),116,a):''):t(267,142,'Нет подходящего участка'))+l(X(x),43,X(x),73,'#b25f20',3)+t(X(x),33,'x='+x,14),text:`Решение: ${interval}. |${x}| = ${Math.abs(x)}; пробная точка ${ok?'подходит':'не подходит'}.`};
});
M.wordModel7=h=>miniModel(h,[['wmN','Число одинаковых наборов',4,2,10],['wmFee','Доставка, ₸ (один раз)',200,1,2000],['wmTotal','Всего уплачено, ₸',1800,0,10000],['wmEq','Уравнение (n — число наборов, d — доставка, T — итог)',0,0,2,['n·x + d = T','n·(x + d) = T','x + n·d = T']]],(n,d,T,q)=>{
 const diff=T-d, valid=diff>=0&&diff%n===0;
 let bar='';
 if(T>=d){const W=450,w=T===0?0:W*d/T,b=(W-w)/n;
  bar=(w>0?r(37,49,w,45,'#ffdf9f'):'')+Array.from({length:n},(_,i)=>b>=1?r(37+w+i*b,49,b,45,'#d9f3e6')+(b>19?t(37+w+(i+.5)*b,78,'x',14):''):'').join('');}
 const status=q!==0?'Сначала исправь модель: доставку прибавляем один раз.':diff<0?'Условие невозможно: доставка дороже всей покупки.':!valid?`После доставки ${diff} ₸: сумма не делится на ${n} для точной целой цены.`:`x = ${diff/n} ₸. Проверка: ${n}·${diff/n}+${d}=${T}.`;
 return {view:'0 0 524 155',svg:t(262,29,`Всего ${T} ₸ · доставка ${d} ₸`)+bar+t(262,127,`Одинаковых наборов: ${n}`),text:`${n}x + ${d} = ${T}. ${status}`};
});
M.uniquePerp7=h=>miniModel(h,[['upH','Где точка P?',1,0,1,['На прямой l','Вне прямой l']],['upA','Первое направление, °',90,1,359],['upB','Второе направление, °',270,1,359]],(h,a,b)=>{
 const x=249,y=h?65:161,Y=161,is=a%180===90,js=b%180===90,same=a%180===b%180;
 const ray=(u,col,w)=>{
  const k=u*Math.PI/180,dx=Math.cos(k),dy=-Math.sin(k);
  return l(x-480*dx,y-480*dy,x+480*dx,y+480*dy,col,w);
 };
 const other=same?'Это одна прямая: выбранные направления совпадают с точностью до 180°.' : is||js?'Из этих двух прямых только одна образует угол 90° с l.':'Ни одна из этих двух прямых не перпендикулярна l.';
 const proof=h?'Два разных основания дали бы треугольник с двумя прямыми углами.':'Угол поворота 90° задаёт одну прямую; 270° даёт противоположный луч.';
 return {view:'0 0 500 212',svg:'<defs><clipPath id="upClip"><rect x="24" y="19" width="452" height="171"/></clipPath></defs>'+l(25,Y,477,Y)+t(470,Y+22,'l')+`<g clip-path="url(#upClip)">${ray(a,'#0e658f',5)}${ray(b,'#a15b24',same?2:4)}</g>`+c(x,y,5,'#152c43')+t(x+16,y-10,'P')+((is||js)?`<path d="M${x} ${Y-12}h12v12" fill="none" stroke="#143d67" stroke-width="2"/>`:'')+t(247,204,`Синяя: ${a}° · оранжевая: ${b}°`,14),text:other+' '+proof};
});
M.expCalc11=h=>miniModel(h,[['eca','Основание',1,0,3,['1/2','2','3','e']],['ecL','Начальная граница',0,-3,3],['ecR','Конечная граница / точка касания',2,-3,3]],(mode,a,b)=>{
 const base=[.5,2,3,Math.E][mode],label=['(1/2)','2','3','e'][mode],ln=Math.log(base),as=base**a,bs=base**b,low=Math.min(a,b),high=Math.max(a,b), slope=ln*bs, area=(bs-as)/ln;
 const max=Math.max(1,base**(-3.4),base**3.4),X=x=>255+x*62,Y=y=>193-160*y/max;
 const points=(a,b)=>Array.from({length:101},(_,i)=>{const z=a+(b-a)*i/100;return X(z)+','+Y(base**z)}).join(' ');
 return {view:'0 0 510 234',svg:l(30,193,480,193)+l(255,24,255,198)+t(487,196,'x')+`<polygon points="${X(low)},193 ${points(low,high)} ${X(high)},193" fill="${a>b?'#ffddad':'#c9eee0'}"/><polyline points="${points(-3.4,3.4)}" stroke="#155f8c" stroke-width="3" fill="none"/><defs><clipPath id="ecClip"><rect x="29" y="24" width="451" height="170"/></clipPath></defs><g clip-path="url(#ecClip)">${l(X(b-1.1),Y(bs-slope*1.1),X(b+1.1),Y(bs+slope*1.1),'#ad4d16',3)}</g>`+c(X(b),Y(bs),4,'#ad4d16')+t(255,222,'Синий график · оранжевая касательная',14),text:`f(x)=${label}ˣ; f′(${b}) ${mode===3&&b===0?'=':'≈'} ${f(slope)}. Интеграл от ${a} до ${b} ${a===b?'=':'≈'} ${f(area)}.`+(a>b?' При обратном порядке границ интеграл отрицателен.':'')};
});
M.ballSphereSection11=h=>miniModel(h,[['bsR','Радиус R, см',5,1,18],['bsZ','Сдвиг плоскости z, см',3,-22,22],['bsView','Сечение чего показать?',0,0,2,['Шара','Сферы','Сравнить оба']]],(R,z,v)=>{
 const D=Math.abs(z),q=R*R-z*z,k=Math.sqrt(Math.max(0,q)),s=61/Math.max(R,D),xc=121,yc=105,X=xc+z*s;
 const small=(x,isBall)=>q<0?t(x,111,'∅',30):q===0?c(x,105,4,'#a63e2a'):c(x,105,k*s,isBall?'#b8ead5':'white','#087755');
 const left=c(xc,yc,R*s,'#e2effa')+l(X,20,X,187,'#a7522e',3)+l(xc,yc,X,yc,'#476b85')+c(xc,yc,4,'#305d82')+(q>0?l(X,yc-k*s,X,yc+k*s,'#087755',5):q===0?c(X,yc,4,'#a63e2a'):'')+t(xc,211,'Вид сбоку',14);
 const both=v===2,right=both?small(305,true)+small(441,false)+t(305,211,'Шар',14)+t(441,211,'Сфера',14):small(372,v===0)+t(372,211,v===0?'Шар · вид в плоскости':'Сфера · вид в плоскости',14);
 let info=q<0?'Общих точек нет: ∅.':q===0?'Касание: одна общая точка.':`Радиус сечения: ${sqrt(q)} см. `+(v===1?'':`Шар: круг площадью ${q}π см². `)+(v===0?'':`Сфера: окружность длиной ${Number.isInteger(k)?2*k:'2'+sqrt(q)}π см, без внутренности.`);
 return {view:'0 0 524 224',svg:left+right,text:info};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const text=(x,y,v,n=16)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#16374e" font-size="${n}">${v}</text>`;
const line=(x,y,a,b,s='#57718a',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${s}" stroke-width="${w}"/>`;
const circle=(x,y,r,f,s='#2a6584')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const rect=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${f}" stroke="#476884" stroke-width="2"/>`;
const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:3,useGrouping:false});
const ratS=(n,d)=>ratText(rat(BigInt(n),BigInt(d)));
M.subset5=h=>{
 h.innerHTML='<p>Отметь, в какое множество входит каждое число.</p><table style="width:100%;text-align:center"><thead><tr><th>Число</th><th>A</th><th>B</th></tr></thead><tbody>'+[1,2,3,4,5].map(n=>`<tr><th scope="row">${n}</th>${['A','B'].map(k=>`<td><label style="min-height:44px;display:grid;place-items:center"><input type="checkbox" aria-label="${n} входит в ${k}" data-set="${k}" value="${n}"></label></td>`).join('')}</tr>`).join('')+'</tbody></table><div class="row"><button id="sbCheck" type="button">Проверить включение</button><button id="sbReset" type="button">Снять отметки</button></div><p id="modelOut" class="clue status" role="status"></p>';
 const get=s=>[...h.querySelectorAll('[data-set='+s+']:checked')].map(n=>+n.value);
 const out=h.querySelector('#modelOut'),setStr=a=>a.length?'{'+a.join(', ')+'}':'∅';
 function update(){const a=get('A'),b=get('B'),w=a.find(x=>!b.includes(x)),v=b.find(x=>!a.includes(x));out.textContent=`A=${setStr(a)}, B=${setStr(b)}. `+(w!==undefined?`A не подмножество B: число ${w} есть в A, но его нет в B.`:v===undefined?'Множества равны: каждое является подмножеством другого.':`A ⊆ B строго: число ${v} есть в B, но его нет в A.`);const shared=a.filter(x=>b.includes(x));out.textContent+=shared.length?' Общие элементы: '+shared.join(', ')+'.':' Общих элементов нет.';}
 h.querySelectorAll('[data-set]').forEach(x=>x.onchange=()=>{out.textContent='Отметки изменились. Сверь каждую строку, затем проверь включение.'});
 h.querySelector('#sbCheck').onclick=update;h.querySelector('#sbReset').onclick=()=>{h.querySelectorAll('[data-set]').forEach(x=>x.checked=false);update()};update();
};
M.projectDefense6=h=>miniModel(h,[['pdClaim','Тезис проекта',0,0,2,['12 мая проверили 18 карточек','Число карточек выросло','Два независимых замера дали 18']],['pdRecord','Журнал «12 мая: проверили 18»',1,0,1,['Не показывать','Приложить']],['pdCopy','Заметка, перепечатавшая журнал',1,0,1,['Не показывать','Приложить']],['pdSame','Независимый замер 12 мая: 18',0,0,1,['Не показывать','Приложить']],['pdLater','Сопоставимый замер 19 мая: 21',0,0,1,['Не показывать','Приложить']]],(cl,j,p,m,k)=>{
 const sources=[['Журнал: 18',j],['Пересказ: 18',p],['2-й замер: 18',m],['19 мая: 21',k]], count=(j||p?1:0)+m;
 const ok=cl===0?j||m:cl===1?(j||m)&&k:j&&m;
 return {view:'0 0 530 202',svg:sources.map(([label,on],i)=>rect(12+i*129,38,117,49,on?'#dcf6e7':'#edf0f3')+text(70+i*129,68,on?label:'Не приложено',13)).join('')+(j&&p?line(70,94,199,94,'#a75028',3)+text(136,117,'Один первичный источник',12):'')+text(267,155,`Независимых источников о 12 мая: ${count}`),text:(ok?'Тезис подкреплён приложенными материалами.':cl===1?'Для динамики нужны проверяемые сопоставимые замеры за две даты.':cl===2?'Пересказ не заменяет второй независимый измерительный протокол.':'Для этого вывода приложи первичное измерение за 12 мая.')+` Свидетельств с первичной основой за 12 мая: ${count}.`};
});
M.absOutside6=h=>miniModel(h,[['aboA','Радиус a',2,-8,8],['aboC','Условие',0,0,1,['Строго больше','Больше или равно']],['aboX','Пробная точка x',-2,-12,12]],(a,s,x)=>{
 const X=x=>262+17*x, left=35,right=490,y=87,clr='#125e4b',valid=s?Math.abs(x)>=a:Math.abs(x)>a;
 const full=a<0||a===0&&s,rr=full?'ℝ':a===0?'(−∞; 0) ∪ (0; +∞)':`(−∞; −${a}${s?']':')'} ∪ ${s?'[':'('}${a}; +∞)`;
 const dot=k=>circle(X(k),y,5,s?clr:'white',clr);
 return {view:'0 0 524 167',svg:line(left,y,right,y)+ (full?line(left,y,right,y,clr,5):line(left,y,X(-a),y,clr,5)+line(X(a),y,right,y,clr,5)+dot(-a)+dot(a))+text(X(0),114,0)+(a>0?text(X(-a),114,-a)+text(X(a),114,a):'')+line(X(x),41,X(x),74,'#9b511c',4)+text(X(x),30,`x=${x}`),text:`Решение: ${rr}. |${x}|=${Math.abs(x)}; точка ${valid?'подходит':'не подходит'}.`};
});
M.meetEquation7=h=>miniModel(h,[['meD','Длина маршрута, км',45,1,120],['meA','Скорость первого, км/ч',12,0,30],['meB','Скорость второго, км/ч',6,0,30],['meT','Время кадра в десятых часа',10,0,30]],(d,a,b,s)=>{
 const v=a+b, below=v===0||s*v<=10*d, t=v>0?Math.min(s/10,d/v):s/10, x=40+425*a*t/d, y=465-425*b*t/d;
 const txt=v?`t встречи = ${ratS(d,v)} ч, первый проедет ${ratS(a*d,v)} км.`:'Встречи нет: оба стоят в разных пунктах.';
 return {view:'0 0 505 180',svg:line(40,92,465,92)+line(40,92,x,92,'#126087',6)+line(y,92,465,92,'#a55523',6)+circle(x,83,7,'#126087')+circle(y,101,7,'#a55523')+text(46,129,'A')+text(459,129,'B')+text(251,45,`До встречи ещё ${fmt(Math.max(d-v*t,0))} км`)+text(251,162,`Уравнение встречи: ${a}t + ${b}t = ${d}`),text:(below?`Кадр: t=${fmt(t)} ч. `:'Кадр остановлен в точке встречи. ')+txt};
});
M.perpParallel7=h=>miniModel(h,[['ppA','Угол прямой a, °',90,20,159],['ppB','Угол прямой b, °',90,20,159],['ppD','Сдвиг основания b',4,-6,6]],(a,b,d)=>{
 const Y=116,x=220,X=x+28*d, same=a===b;
 const make=(u,x,s,w)=>{const k=Math.PI*u/180,dx=300*Math.cos(k),dy=300*Math.sin(k);return line(x-dx,Y+dy,x+dx,Y-dy,s,w)};
 return {view:'0 0 500 225',svg:'<defs><clipPath id="ppClip"><rect x="22" y="19" width="455" height="175"/></clipPath></defs>'+line(24,Y,475,Y)+text(469,Y+21,'l')+`<g clip-path="url(#ppClip)">${make(a,x,'#146184',5)}${make(b,X,'#a95119',same&&!d?2:4)}</g>`+text(250,211,`a: ${a}° · b: ${b}° · сдвиг ${d}`),text:same?(d?'Прямые параллельны: одинаковые направления, разные основания.':'Прямые совпадают: направление и точка одинаковы.'):'Прямые пересекаются: их направления различаются. Точка пересечения может быть за пределами рисунка.'};
});
M.expAntideriv11=h=>miniModel(h,[['eab','Основание',0,0,2,['2','3','e']],['eam','Множитель перед aˣ',0,0,2,['1','ln a','1 / ln a']],['eac','Вертикальный сдвиг C',0,-6,6]],(i,j,C)=>{
 const a=[2,3,Math.E][i],lbl=['2','3','e'][i], log=Math.log(a),k=[1,log,1/log][j],same=i===2||j===2;
 const X=x=>255+77*x, ymin=Math.min(-1,C-1), ymax=Math.max(3,k*a**2+C,log*k*a**2),Y=y=>191-(y-ymin)*159/(ymax-ymin);
 const graph=(f,col)=>`<polyline points="${Array.from({length:101},(_,i)=>{const x=-2+i/25;return X(x)+','+Y(f(x));}).join(' ')}" stroke="${col}" stroke-width="3" fill="none"/>`;
 return {view:'0 0 509 228',svg:line(58,Y(0),450,Y(0))+line(255,23,255,193)+graph(x=>k*a**x+C,'#176685')+graph(x=>k*log*a**x,'#a65221')+circle(255,Y(k+C),4,'#176685')+text(255,218,'Синий F(x) · оранжевый F′(x)',14),text:`Для a=${lbl}: F(0) ${Number.isInteger(k+C)?'=':'≈'} ${fmt(k+C)}. `+(same?'Производная F′(x) совпадает с aˣ.':'Производная F′(x) не совпадает с aˣ: множитель перед aˣ получился '+fmt(k*log)+'.')+' Сдвиг C меняет F(0), но не производную.'};
});
M.solidCross11=h=>miniModel(h,[['cxT','Тело',0,0,2,['Цилиндр','Конус','Шар']],['cxR','Радиус R, см',6,1,15],['cxH','Высота цилиндра или конуса H, см',12,2,30],['cxZ','Высота сечения z от нижней точки, см',6,-5,35]],(typ,R,H,z)=>{
 const hp=typ===2?2*R:H,inside=z>=0&&z<=hp,x=152,Y=178,s=Math.min(126/hp,80/R),top=Y-hp*s,rr=typ===2?R*R-(z-R)**2:null;
 const k=!inside?0:typ===0?R:typ===1?R*(H-z)/H:Math.sqrt(rr);
 const shape=typ===0?rect(x-R*s,top,2*R*s,hp*s,'#d9ecf9'):typ===1?`<polygon points="${x},${top} ${x-R*s},${Y} ${x+R*s},${Y}" fill="#d9ecf9" stroke="#276382" stroke-width="2"/>`:circle(x,Y-R*s,R*s,'#d9ecf9');
 const sideY=Math.max(16,Math.min(202,Y-z*s));
 const info=!inside?'Сечения нет: плоскость вне тела.':k===0?'Точка: плоскость касается тела на границе.':`Круг. Радиус: ${typ===1?ratS(R*(H-z),H):typ===2&&!Number.isInteger(k)?'√'+rr:k} см.`;
 return {view:'0 0 520 236',svg:shape+line(40,sideY,264,sideY,'#a85222',2)+(inside?line(x-k*s,sideY,x+k*s,sideY,'#075b46',5):'')+text(151,221,'Вид сбоку')+(!inside?text(377,117,'∅',29):circle(377,110,k?Math.max(k*s,1):3,k?'#c6e9d7':'#276382'))+text(377,221,'В плоскости сечения'),text:`Полная высота: ${hp} см. ${info}`};
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const t=(x,y,v,n=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#17374f">${v}</text>`;
const l=(x,y,a,b,s='#55738a',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${s}" stroke-width="${w}"/>`;
const c=(x,y,r,f,s='#346583')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const r=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${f}" stroke="#4a6c85" stroke-width="2"/>`;
const n=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:3,useGrouping:false});
const frac=(a,b)=>ratText(rat(BigInt(a),BigInt(b)));
M.vennOps5=h=>{
 h.innerHTML='<div class="row" aria-label="Режим диаграммы"><label>Действие <select id="veMode"><option value="u">Объединение ∪</option><option value="i">Пересечение ∩</option></select></label><button type="button" id="veReset">Исходные корзины</button></div><fieldset class="model-choices"><legend>Принадлежность каждой карточки</legend><div>'+[1,2,3,4,5,6].map(x=>`<label style="min-height:44px">${x}<select aria-label="Карточка ${x}" data-ve><option value="0">Нигде</option><option value="1">Только A</option><option value="2">Только B</option><option value="3">В A и B</option></select></label>`).join('')+'</div></fieldset><div class="svgframe"><svg viewBox="0 0 506 218" role="img" id="veSvg" aria-label="Диаграмма двух множеств"></svg></div><p id="modelOut" class="clue status" role="status"></p>';
 const controls=[...h.querySelectorAll('[data-ve]')], g=k=>h.querySelector('#'+k), initial=[1,3,2,3,0,0];
 function update(){
  const union=g('veMode').value==='u', sets=[[],[],[],[]];controls.forEach((e,i)=>sets[+e.value].push(i+1));
  const result=(union?[...sets[1],...sets[2],...sets[3]]:sets[3]).slice().sort((a,b)=>a-b);
  const chips=(a,x,on)=>a.map((e,i)=>c(x+(i%2)*26,69+Math.floor(i/2)*35,11,on?'#ffdd88':'white')+t(x+(i%2)*26,74+Math.floor(i/2)*35,e,13)).join('');
  g('veSvg').innerHTML=c(200,111,94,'#c5eaf9')+c(305,111,94,'#e7ddfa')+'<defs><clipPath id="veL"><circle cx="200" cy="111" r="94"/></clipPath></defs><circle cx="305" cy="111" r="94" clip-path="url(#veL)" fill="#b8e9d1"/>'+t(147,49,'A')+t(361,49,'B')+chips(sets[1],147,union)+chips(sets[2],331,union)+chips(sets[3],240,true)+t(251,214,sets[0].length?'Вне обоих: '+sets[0].join(', '):'Все карточки распределены',14);
  g('modelOut').textContent=(union?'A ∪ B':'A ∩ B')+' = '+(result.length?'{'+result.join(', ')+'}':'∅')+'. Элементов: '+result.length+'.';
 }
 controls.forEach(e=>e.onchange=update);g('veMode').onchange=update;g('veReset').onclick=()=>{controls.forEach((e,i)=>e.value=initial[i]);g('veMode').value='u';update()};g('veReset').click();
};
M.lineRelation6=h=>miniModel(h,[['lrt','Угол второй прямой, °',0,0,179],['lrd','Сдвиг второй прямой по вертикали',3,-6,6]],(a,d)=>{
 const X=249,Y=106,D=Y-11*d,ang=a*Math.PI/180,dx=500*Math.cos(ang),dy=500*Math.sin(ang);
 const s=a===0?(d?'Разные параллельные прямые.':'Прямые совпадают.'):(a===90?'Прямые перпендикулярны: угол 90°.':'Прямые пересекаются, но не под прямым углом.');
 return {view:'0 0 500 220',svg:'<defs><clipPath id="lrClip"><rect x="16" y="16" width="468" height="178"/></clipPath></defs>'+Array.from({length:9},(_,i)=>l(20,24+21*i,480,24+21*i,'#e0ecf1',1)).join('')+l(20,Y,480,Y,'#1b6c99',5)+`<g clip-path="url(#lrClip)">${l(X-dx,D+dy,X+dx,D-dy,'#a9521d',a===0&&!d?2:4)}</g>`+(a===90?`<path d="M249 94h12v12" stroke="#173d59" stroke-width="2" fill="none"/>`:'')+t(251,213,'Синяя: первая · Оранжевая: вторая',14),text:s+(a>0&&Math.abs(Math.tan(ang))<Math.abs(11*d)/230?' Точка пересечения за границами рисунка.':'')};
});
M.budgetIneq7=h=>miniModel(h,[['bib','Бюджет, ₸',1900,0,15000],['bif','Разовая настройка, ₸',250,0,5000],['bip','Цена комплекта, ₸',300,1,5000],['bix','Пробный тираж',5,0,30]],(B,F,P,x)=>{
 const sum=F+P*x,cap=B<F?-1:Math.floor((B-F)/P), X=q=>32+438*q/Math.max(B,sum,1),w=q=>Math.max(0,X(q)-32);
 return {view:'0 0 505 222',svg:t(251,27,`Бюджет: ${B} ₸`)+(B?r(32,42,w(B),31,'#e5edf7'):'')+(F?r(32,105,w(F),32,'#ffd897'):'')+(P*x?r(X(F),105,w(P*x),32,sum<=B?'#b9eed5':'#ffd4cc'):'')+l(X(B),37,X(B),163,'#286081',2)+t(251,190,`Настройка ${F} + ${x} × ${P} = ${sum} ₸`,16),text:`${F}+${P}x ≤ ${B}. Пробный тираж ${x} ${sum<=B?'подходит':'не подходит'}. `+(cap<0?'Нет решения: настройка дороже бюджета.':`Максимум ${cap}. ${F+cap*P} ≤ ${B}; ${F+(cap+1)*P} > ${B}.`)};
});
M.transversalProof7=h=>miniModel(h,[['trA','Исходный внутренний угол, °',68,12,168],['trM','Какую пару проверить?',0,0,2,['Соответственные','Внутренние односторонние','Обе пары']]],(a,m)=>{
 const rad=a*Math.PI/180, cot=Math.cos(rad)/Math.sin(rad), xa=250-42*cot,xb=250+42*cot, top=64,bot=148, pt=(x,f='white')=>c(x,bot,5,f);
 return {view:'0 0 500 235',svg:l(22,top,480,top,'#266e9a',4)+l(22,bot,480,bot,'#266e9a',4)+l(250-76*cot,30,250+76*cot,182,'#985222',3)+c(xa,top,5,'#96521a')+pt(xb,'#96521a')+t(xa+26,top+29,a+'°',15)+(m!==1?t(xb+28,bot+29,a+'° (С)',15):'')+(m!==0?t(xb+31,bot-12,(180-a)+'° (О)',15):'')+t(253,218,'С — соответственный · О — внутренний односторонний',13),text:(m===0?`Соответственный: ${a}°.`:m===1?`Внутренний односторонний: ${180-a}°.`:`Соответственный: ${a}°. Внутренний односторонний: ${180-a}°.`)+(a===90?' Секущая перпендикулярна обеим параллельным.':'')};
});
M.logDerivative11=h=>miniModel(h,[['lda','Основание',2,0,3,['1/2','1 (проверка)','2','e']],['ldm','Коэффициент m',2,-6,6],['ldb','Свободный член b',-4,-12,12],['ldx','Пробный x',3,-8,8]],(i,m,b,x)=>{
 const a=[.5,1,2,Math.E][i],btxt=['1/2','1','2','e'][i],g=m*x+b;
 if(i===1)throw Error('Основание 1 недопустимо: a>0 и a≠1.');
 const domain=m?(m>0?'x > ':'x < ')+frac(-b,m):b>0?'ℝ':'∅',valid=g>0,L=Math.log(a),v=valid?Math.log(g)/L:null,k=valid?m/(g*L):null;
 const X=z=>247+24*z,Y=y=>105-19*y;
 const coords=Array.from({length:361},(_,i)=>-9+i/20).filter(z=>m*z+b>0).map(z=>X(z)+','+Y(Math.log(m*z+b)/L)).join(' ');
 return {view:'0 0 504 226',svg:l(32,105,476,105)+l(247,14,247,194)+'<defs><clipPath id="ldclip"><rect x="28" y="10" width="448" height="187"/></clipPath></defs>'+ (m&&Math.abs(-b/m)<9?l(X(-b/m),15,X(-b/m),194,'#9a6161',2):'')+`<g clip-path="url(#ldclip)"><polyline fill="none" stroke="#16758d" stroke-width="3" points="${coords}"/>`+(valid?l(X(x-2),Y(v-2*k),X(x+2),Y(v+2*k),'#aa551a',3)+c(X(x),Y(v),4,'#aa551a'):'')+'</g>'+t(251,219,'Синий график · оранжевая касательная',14),text:`Основание ${btxt}. Область: ${domain}. При x=${x} аргумент ${g}. `+(valid?`f′(${x}) ${i===3||m===0?'= '+frac(m,g):'≈ '+n(k)}.`:'Функция и её производная здесь не определены.')};
});
M.volumeLaws11=h=>miniModel(h,[['vwa','Длина блока, см',5,1,10],['vwb','Ширина, см',3,1,10],['vwh','Высота, см',2,1,10],['vwc','Длина первой части (до масштабирования), см',2,0,10],['vws','Масштаб',1,0,3,['1/2','1','2','3']],['vwg','Положение частей',1,0,1,['Соединены','Раздвинуты']]],(a,b,h,d,k,sep)=>{
 if(d>a)throw Error('Разрез не может быть дальше длины блока.');
 const [p,q]=[[1,2],[1,1],[2,1],[3,1]][k],vol=x=>frac(x*b*h*p**3,q**3),s=Math.min(27,260/a,114/h),dy=4*b;
 function block(x,w,col){return w? `<path d="M${x} ${144-h*s}l${dy} ${-dy}h${w*s}l${-dy} ${dy}Z M${x+w*s} ${144-h*s}l${dy} ${-dy}v${h*s}l${-dy} ${dy}Z" fill="${col}" stroke="#49738a" stroke-width="2"/>`+r(x,144-h*s,w*s,h*s,col):''}
 const gap=sep&&d&&d<a?35:0;
 return {view:'0 -70 500 300',svg:block(54,d,'#c1f0dc')+block(54+d*s+gap,a-d,'#d0e8fa')+t(246,180,`Масштаб ×${frac(p,q)} · схема разреза, не в масштабе`,15)+t(246,209,`Объём частей: ${vol(d)} и ${vol(a-d)} см³`,16),text:`Сумма: ${vol(d)} + ${vol(a-d)} = ${vol(a)} см³. Множитель объёма ${frac(p**3,q**3)}.`+(gap?' Раздвинули части без изменения их объёмов.':'')};
});
M.penText6=h=>{
 const buttons='<div class="row">'+[['pAdd','Добавить узел'],['pUndo','Отменить узел'],['pClose','Замкнуть путь'],['pClear','Начать заново']].map(([i,v])=>`<button type="button" id="${i}">${v}</button>`).join('')+'</div>';
 h.innerHTML='<div class="frac-form"><label>Столбец (1–8)<input type="number" min="1" max="8" value="2" id="pX"></label><label>Строка (1–6)<input type="number" min="1" max="6" value="2" id="pY"></label></div>'+buttons+'<div class="frac-form"><label>Заливка<select id="pFill"><option value="#f8d992">Жёлтая</option><option value="#143b60">Тёмно-синяя</option><option value="none">Без заливки</option></select></label><label>Контур<select id="pStroke"><option value="#193853">Тёмный</option><option value="#f4a644">Оранжевый</option></select></label><label>Подпись (до 12 символов)<input id="pLabel" maxlength="12" autocomplete="off" placeholder="Например, Вход"></label><label>Цвет подписи<select id="pInk"><option value="#14293d">Тёмный</option><option value="#ffffff">Белый</option></select></label></div><div class="svgframe"><svg viewBox="0 0 490 286" id="pCanvas" role="img" aria-label="Знак на векторной сетке"></svg></div><button type="button" id="pCheck">Проверить знак</button><p id="modelOut" role="status" class="clue status"></p>';
 const g=k=>h.querySelector('#'+k);let p=[],closed=false;
 const X=x=>49+53*(x-1),Y=y=>31+41*(y-1), out=g('modelOut');
 const area=()=>p.length>2&&p.some(([x,y])=>(p[1][0]-p[0][0])*(y-p[0][1])!==(p[1][1]-p[0][1])*(x-p[0][0]));
 function draw(){
  const line=p.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join(' ')+(closed?' Z':'');
  g('pCanvas').innerHTML=Array.from({length:8},(_,i)=>l(X(i+1),Y(1),X(i+1),Y(6),'#dae5ee',1)).join('')+Array.from({length:6},(_,i)=>l(X(1),Y(i+1),X(8),Y(i+1),'#dae5ee',1)).join('')+`<path d="${line}" fill="${closed?g('pFill').value:'none'}" stroke="${g('pStroke').value}" stroke-width="4"/>`+p.map(([x,y])=>c(X(x),Y(y),5,'#f2ad62')).join('');
  const s=document.createElementNS('http://www.w3.org/2000/svg','text'),has=closed&&p.length;
  s.setAttribute('x',has?p.reduce((v,[x])=>v+X(x),0)/p.length:242);s.setAttribute('y',has?5+p.reduce((v,[,y])=>v+Y(y),0)/p.length:269);s.setAttribute('text-anchor','middle');s.setAttribute('fill',g('pInk').value);s.setAttribute('font-size','18');s.setAttribute('font-weight','bold');s.textContent=g('pLabel').value.trim();g('pCanvas').append(s);
 }
 const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const on=(a,b,c)=>orient(a,b,c)===0&&c.every((v,i)=>v>=Math.min(a[i],b[i])&&v<=Math.max(a[i],b[i]));
 const cross=(a,b,c,d)=>on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)||(Math.sign(orient(a,b,c))*Math.sign(orient(a,b,d))<0&&Math.sign(orient(c,d,a))*Math.sign(orient(c,d,b))<0);
 const simple=()=>!p.some((a,i)=>p.some((c,j)=>j>i+1&&!(i===0&&j===p.length-1)&&cross(a,p[i+1],c,p[(j+1)%p.length])));
 g('pAdd').onclick=()=>{const x=g('pX').valueAsNumber,y=g('pY').valueAsNumber;if(closed||!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>8||y<1||y>6||p.some(v=>v[0]===x&&v[1]===y)||p.length>=8){out.textContent='Выбери новую точку внутри сетки (до 8 узлов); чтобы изменить замкнутый путь, отмени последний узел.';return}p.push([x,y]);draw();out.textContent='Узлов: '+p.length+'.';};
 g('pUndo').onclick=()=>{closed=false;p.pop();draw();out.textContent='Узлов: '+p.length+'.';};
 g('pClose').onclick=()=>{if(!area()||!simple()){out.textContent='Нужно не меньше трёх узлов не на одной линии и без пересечения рёбер.';return}closed=true;draw();out.textContent='Контур замкнут.';};
 g('pClear').onclick=()=>{closed=false;p=[];g('pLabel').value='';g('pX').value=2;g('pY').value=2;g('pFill').selectedIndex=0;g('pStroke').selectedIndex=0;g('pInk').selectedIndex=0;draw();out.textContent='Редактор очищен.';};
 ['pFill','pStroke','pLabel','pInk'].forEach(k=>g(k).oninput=()=>{draw();out.textContent='Знак изменён. Проверь его снова.';});
 g('pCheck').onclick=()=>{const fill=g('pFill').value, ink=g('pInk').value;const fails=[!closed?'замкни контур':'',fill==='none'?'выбери заливку':'',!g('pLabel').value.trim()?'добавь подпись':'',(fill==='#143b60')!==(ink==='#ffffff')?'повысь контраст подписи':''].filter(Boolean);out.textContent=fails.length?'Пока не всё: '+fails.join('; ')+'.':'Знак готов: замкнутый контур, заливка, контрастная подпись. Проверь положение текста на рисунке.';};draw();
};
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,a,v=16)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${v}" fill="#17364e">${a}</text>`;
const L=(x,y,b,c,s='#4c6f85',w=2)=>`<line x1="${x}" y1="${y}" x2="${b}" y2="${c}" stroke="${s}" stroke-width="${w}"/>`;
const C=(x,y,r,f,s='#276985')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const fmt=x=>x.toLocaleString('ru-RU',{maximumFractionDigits:3,useGrouping:false});
const fr=(a,b)=>ratText(rat(BigInt(a),BigInt(b)));
M.vennStory5=h=>miniModel(h,[['vsN','Всего детей в группе',25,1,40],['vsA','Участников кружка A',12,0,40],['vsB','Участников кружка B',10,0,40],['vsI','Участников обоих кружков',4,0,40]],(n,a,b,i)=>{
 if(i>Math.min(a,b))throw Error('Общих участников не может быть больше, чем в меньшем кружке.');
 if(a+b-i>n)throw Error('Участников хотя бы одного кружка больше, чем детей в группе. Исправь исходные данные.');
 const d=a+b-i;
 return {view:'0 0 512 235',svg:C(201,111,93,'#c9eafa')+C(312,111,93,'#ece0fa')+'<defs><clipPath id="vsi"><circle cx="201" cy="111" r="93"/></clipPath></defs><circle cx="312" cy="111" r="93" fill="#bde9d4" clip-path="url(#vsi)"/>'+T(155,83,'Только A',14)+T(155,123,a-i,24)+T(257,83,'Оба',14)+T(257,123,i,24)+T(355,83,'Только B',14)+T(355,123,b-i,24)+T(254,226,`Ни одного: ${n-d}`),text:`Только A: ${a-i}; только B: ${b-i}; оба: ${i}; ни одного: ${n-d}. Хотя бы один: ${d}.`};
});
M.coordinatePoint6=h=>miniModel(h,[['cpx','Первая координата x',-3,-6,6],['cpy','Вторая координата y',2,-4,4],['cps','Сравнение',0,0,1,['Одна точка','Сравнить с (y; x)']]],(x,y,sw)=>{
 const X=q=>258+20*q,Y=q=>132-20*q;
 const axis=(x,y)=>x===0&&y===0?'Начало координат.':x===0?'Точка на оси y.':y===0?'Точка на оси x.':`Точка в четверти ${x>0?(y>0?'I':'IV'):(y>0?'II':'III')}.`;
 return {view:'0 0 516 284',svg:Array.from({length:13},(_,i)=>L(X(i-6),12,X(i-6),252,'#e2edf2',1)+L(138,Y(i-6),378,Y(i-6),'#e2edf2',1)).join('')+L(122,Y(0),398,Y(0))+L(X(0),6,X(0),263)+T(409,Y(0)+5,'x')+T(X(0)+12,16,'y')+L(X(0),Y(0),X(x),Y(0),'#16688a',4)+L(X(x),Y(0),X(x),Y(y),'#a45723',4)+C(X(x),Y(y),5,'#136c52')+(sw?C(X(y),Y(x),9,'none','#9e3f72'):'')+T(254,277,'Шаг сетки: 1 · зелёная (x; y), розовая (y; x)',14),text:`(${x}; ${y}). ${axis(x,y)}`+(sw?` После перестановки: (${y}; ${x}). ${x===y?'Это та же точка.':'Это другая точка.'}`:'')};
});
M.chooseModel7=h=>miniModel(h,[['cmS','Деталей с самого начала',3,0,20],['cmC','Деталей в коробке',5,1,12],['cmN','Цель по числу деталей',24,0,80],['cmQ','Условие',0,0,2,['Ровно','Не меньше','Не больше']],['cmX','Проверить коробок',4,0,30]],(s,c,n,q,x)=>{
 const v=s+c*x,k=(n-s)/c,ok=q===0?v===n:q===1?v>=n:v<=n, Lmax=Math.max(v,n,1),xp=24+450*n/Lmax;
 const desc=q===0?(Number.isInteger(k)&&k>=0?'Ровно при x = '+k:'Целого неотрицательного решения нет.'):q===1?'Наименьшее x = '+Math.max(0,Math.ceil(k)):(k<0?'Решений нет: уже запас превышает предел.':'Наибольшее x = '+Math.floor(k));
 return {view:'0 0 504 205',svg:T(252,35,`${s} + ${c}·x ${['=','≥','≤'][q]} ${n}`)+`<rect x="24" y="78" width="${450*v/Lmax}" height="33" rx="5" fill="${ok?'#aee6c7':'#ffcfc3'}"/>`+L(xp,67,xp,134,'#245f80',3)+T(252,164,`Цель: ${n} · пробное количество: ${v}`),text:`${s}+${c}·${x}=${v}. Проба ${ok?'подходит':'не подходит'}. ${desc}`};
});
M.circleChord7=h=>miniModel(h,[['ccr','Радиус R, см',5,1,12],['ccd','Сдвиг линии от центра, см',3,-15,15],['ccm','Изображение',0,0,1,['Окружность','Круг']]],(R,d,mode)=>{
 const s=64/Math.max(R,Math.abs(d),1),x=151,y=118,z=y-d*s,q=R*R-d*d,u=Math.sqrt(Math.max(0,q))*s;
 const radius=Number.isInteger(Math.sqrt(q))?String(2*Math.sqrt(q)):`2√${q}`;
 return {view:'0 0 508 223',svg:C(x,y,R*s,mode?'#c7ebdf':'white')+L(26,z,281,z,'#9a592c')+L(x,y,x,y-R*s,'#275a85',3)+C(x,y,4,'#18426a')+(q>0?L(x-u,z,x+u,z,'#148263',5):q===0?C(x,z,4,'#92542d'):'')+T(381,91,mode?'Круг':'Окружность')+T(381,128,`R = ${R} см`)+T(381,157,`Сдвиг: ${d} см`,14),text:q>0?(d?`Хорда: длина ${radius} см. Через центр не проходит.`:`Хорда проходит через центр: диаметр ${2*R} см.`):q===0?'Одна общая точка: касание, хорды нет.':'Нет общих точек: хорды нет.'};
});
M.exponentialEquation11=h=>miniModel(h,[['eea','Основание',1,0,2,['1/2','2','3']],['eeb','Правая часть',8,-6,64]],(i,b)=>{
 const a=[.5,2,3][i],tag=['1/2','2','3'][i],X=x=>263+31*x,K=Math.max(8,b,a**(-6),a**6),Y=y=>183-154*y/K;
 const z=b>0?Math.log(b)/Math.log(a):null,exact=z===null?false:Number.isInteger(Math.round(z))&&Math.abs(z-Math.round(z))<1e-12;
 const graph=Array.from({length:181},(_,k)=>{const x=-6+k/15;return X(x)+','+Y(a**x)}).join(' ');
 return {view:'0 0 510 214',svg:L(37,183,476,183)+L(263,21,263,200)+`<polyline points="${graph}" stroke="#246d90" fill="none" stroke-width="3"/>`+L(38,Y(b),474,Y(b),'#ac5523',3)+(z!==null&&Math.abs(z)<=6?C(X(z),Y(b),4,'#a35022'):'')+T(252,207,'Синий: aˣ · Оранжевый: правая часть',14),text:`a = ${tag}, правая часть ${b}. `+(z===null?'Нет решения: aˣ всегда положительно.':exact?`Одно решение: x = ${Math.round(z)}.`:`Одно решение: x = logₐ(${b}) ≈ ${fmt(z)}.`)};
});
M.prismAreaVolume11=h=>miniModel(h,[['pva','Первый размер основания',6,1,12],['pvb','Второй размер основания',8,1,12],['pvh','Перпендикулярная высота',10,1,15],['pvd','Сдвиг верхнего основания',4,-10,10],['pvt','Основание',1,0,1,['Прямоугольник','Прямоугольный треугольник']]],(a,b,h,d,typ)=>{
 const B=typ?[[0,0],[90,0],[27,-35]]:[[0,0],[90,0],[117,-35],[27,-35]], lift=h*7,shift=d*8;
 const low=B.map(([x,y])=>[176+x,190+y]), high=low.map(([x,y])=>[x+shift,y-lift]);
 const poly=(p,col)=>`<polygon points="${p.map(a=>a.join(',')).join(' ')}" stroke="#316686" stroke-width="2" fill="${col}"/>`;
 return {view:'0 0 490 240',svg:poly(low,'#e8f0f6')+low.map(([x,y],i)=>L(x,y,...high[i],'#976026',3)).join('')+poly(high,'#bde9d5')+L(414,190,414,190-lift,'#176e94',4)+T(436,195-lift/2,'h',18)+T(247,223,'Синяя линия — перпендикулярная высота',15),text:`Площадь S = ${fr(a*b,typ?2:1)} см², h = ${h} см; объём V = ${fr(a*b*h,typ?2:1)} см³. Ребро ${d===0?'совпадает с высотой по длине.':'имеет длину √'+(h*h+d*d)+' см и длиннее высоты.'}`};
});
M.fString6=h=>{
 h.innerHTML='<p>Модель фиксированной программы: числовой ввод ограничен целыми от −99 до 99 или десятичной записью для проверки ошибки. Произвольный код не запускается.</p><div class="frac-form"><label>Что ввели в первой строке <input id="fiQ" value="3" maxlength="8" autocomplete="off"></label><label>Название <input id="fiL" value="книги" maxlength="20" autocomplete="off"></label><label><input type="checkbox" id="fiInt" checked> Преобразовать ввод через int()</label><label><input type="checkbox" id="fiF" checked> Поставить f перед кавычками</label></div><pre id="fiCode" aria-label="Программа" style="white-space:pre-wrap"></pre><div class="row"><button id="fiRun" type="button">Выполнить показанную программу</button><button id="fiReset" type="button">Сброс</button></div><p id="modelOut" role="status" class="clue status"></p>';
 const g=k=>h.querySelector('#'+k), out=g('modelOut');
 const code=()=>{g('fiCode').textContent='q = input()\nitem = input()\n'+(g('fiInt').checked?'q = int(q)\n':'')+'total = q + 1\nprint('+(g('fiF').checked?'f':'')+'"Всего: {total}; товар: {item}")';};
 function run(){
  code();const v=g('fiQ').value.trim(), item=g('fiL').value;
  if(!/^[+-]?[0-9]{1,2}(?:[.,][0-9]{1,2})?$/.test(v)){out.textContent='Для модели введи число от −99 до 99; например 3 или 3.5 для проверки ошибки.';return}
  if(!g('fiInt').checked){out.textContent='TypeError: input() вернул строку, а q + 1 пытается сложить строку и целое число.';return}
  if(/[.,]/.test(v)){out.textContent='ValueError: int() не может напрямую преобразовать строку с десятичным разделителем.';return}
  out.textContent=g('fiF').checked?`Всего: ${Number(v)+1}; товар: ${item}`:'Всего: {total}; товар: {item}';
 }
 ['fiQ','fiL','fiInt','fiF'].forEach(k=>g(k).oninput=()=>{code();out.textContent='Условия изменились. Спрогнозируй вывод и нажми «Выполнить показанную программу».'});
 g('fiRun').onclick=run;for(const k of ['fiQ','fiL'])g(k).onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run();}};
 g('fiReset').onclick=()=>{g('fiQ').value='3';g('fiL').value='книги';g('fiInt').checked=g('fiF').checked=true;run();};run();
};
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=16)=>`<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" fill="#18384d">${safe(s)}</text>`;
const R=(x,y,w,h,f,s='#426780',q=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${f}" stroke="${s}" stroke-width="${q}"/>`;
const C=(x,y,r,f,s='#426780',q=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${q}"/>`;
const P=(a,f,s='#426780',q=2)=>`<polygon points="${a}" fill="${f}" stroke="${s}" stroke-width="${q}"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
const card=(a,b,c='')=>V(R(20,21,470,177,'#e9f5fb')+T(255,63,a,18)+T(255,111,b,16)+T(255,163,c,15),[a,b,c].filter(Boolean).join(' '));
M.rasterVector6=h=>miniModel(h,[['rvN','Сторона исходной сетки',8,4,16],['rvZ','Увеличение',1,1,4,['1×','2×','3×','4×']]],(n,z)=>{
 const size=45+35*(z-1),step=size/n,src=Array.from({length:n*n},(_,k)=>{const x=k%n,y=Math.floor(k/n),u=(x+.5)/n,v=(y+.5)/n;return u+v>0.84&&u+v<1.19&&v>.13&&u>.13&&v<.86&&u<.86?`<rect x="${133-size/2+x*step}" y="${108-size/2+y*step}" width="${step}" height="${step}" fill="#245e86"/>`:''}).join('');
 return V(R(32,19,202,177,'white')+R(274,19,202,177,'white')+src+P(`${375-size*.37},${108+size*.25} ${375+size*.25},${108-size*.37} ${375+size*.37},${108-size*.25} ${375-size*.25},${108+size*.37}`,'#245e86','none')+T(133,221,'Растр: сетка')+T(375,221,'Вектор: контур'),`Увеличение ${z}×. Исходных пикселей: ${n*n}. Растр показан ближайшим соседом; векторный контур пересчитан.`);
});
M.graphicChoice6=h=>miniModel(h,[['gcT','Задача',0,0,2,['Логотип разных размеров','Фото без прозрачности','Растровый стикер с прозрачностью']],['gcF','Формат',0,0,2,['SVG из контуров','JPEG','PNG']]],(t,f)=>{
 const goals=['Масштаб без пересчёта пикселей','Подробное фото · потери допустимы','Прозрачность · растровая текстура'],formats=['SVG с контурами','JPEG с потерями','PNG без потерь'];
 const feedback=t===f?'Подходит для заданного приоритета.':t===1&&f===2?'Подходит для фото без потерь, но JPEG чаще легче; сравни размер.':t===2&&f===0?'SVG может содержать растр, но чистые контуры не заменяют заданную текстуру.':t===2&&f===1?'JPEG не хранит прозрачность.':t===0?'Растр ограничен исходным разрешением: используй контуры.':'Чистый векторный контур не заменяет фотографию.';
 return card(goals[t],formats[f],feedback);
});
M.shapeComposer6=h=>miniModel(h,[['spX','Сдвиг треугольника, деления',0,-5,5],['spY','Высота круга, деления',1,0,5],['spS','Радиус круга, деления',2,1,4],['spO','Верхняя фигура',0,0,1,['Круг','Треугольник']]],(x,y,s,o)=>{
 const tri=P(`${230+18*x},103 ${277+18*x},176 ${183+18*x},176`,'#ffc872'),circ=C(248,125-10*y,10*s,'#92dfca');
 return V(R(88,46,330,149,'#e0effa')+(o?circ+tri:tri+circ)+T(251,219,'Прямоугольник — фон · круг и треугольник — символы'),`Три векторные фигуры. На верхнем слое ${o?'треугольник':'круг'}. Центр круга переместился на ${y} делений вверх от начальной линии.`);
});
M.strokeFill6=h=>miniModel(h,[['sfS','Фигура',0,0,1,['Круг','Треугольник']],['sfF','Заливка',1,0,2,['Выключена','Светлая','Тёмная']],['sfB','Фон',0,0,1,['Светлый','Тёмный']],['sfW','Толщина рамки',4,0,10],['sfC','Цвет обводки',0,0,1,['Тёмный','Светлый']]],(s,f,b,w,c)=>{
 const bg=b?'#174461':'#eef5f8',fill=['none','#ffe19b','#174461'][f],stroke=c?'#ffe19b':'#174461';
 return V(R(43,17,424,180,bg)+(s?P('255,46 199,164 311,164',fill,stroke,w):C(255,105,51,fill,stroke,w))+T(251,222,'Один объект · два независимых свойства'),!f&&!w?'Фигура невидима: нет заливки, обводка нулевой толщины.':`Заливка ${f?'включена':'выключена'}, обводка ${w?w+' ед.':'выключена'}. `+((fill===bg&&(!w||stroke===bg))||!f&&stroke===bg?'Цвет совпал с фоном: повысь контраст.':'Сравни видимость края и середины.'));
});
M.escapePoster6=h=>{
 h.innerHTML='<div class="frac-form"><label>Внутренние кавычки<select id="epQ"><option value="0">Экранированы</option><option value="1">Не экранированы</option></select></label><label>Между фрагментами<select id="epN"><option value="0">Перевод строки</option><option value="1">Буквальные косая черта и n</option></select></label></div><pre id="epCode" style="white-space:pre-wrap"></pre><button id="epRun" type="button">Проверить вывод</button><pre id="modelOut" role="status" style="white-space:pre-wrap"></pre>';
 const g=x=>h.querySelector('#'+x),slash=String.fromCharCode(92);
 function run(){const q=+g('epQ').value,n=+g('epN').value,gap=slash.repeat(n+1)+'n',sep=q?'"':slash+'"';g('epCode').textContent='print("'+sep+'Старт'+sep+gap+'10:00")';g('modelOut').textContent=q?'SyntaxError: внутренние кавычки завершили строку раньше времени.':'"Старт"'+(n?slash+'n':'\n')+'10:00';}
 g('epRun').onclick=run;for(const k of ['epQ','epN'])g(k).onchange=run;run();
};
M.typesTray6=h=>miniModel(h,[['ttA','Первая переменная',0,0,3,['7','7.0','"7"','True']],['ttB','Вторая переменная',0,0,3,['3','3.0','"3"','False']],['ttO','Действие',0,0,2,['Показать типы','Вычислить a + b','Сравнить a == b']]],(a,b,o)=>{
 const ts=['int','float','str','bool'],aa=[7,7,'7',true][a],bb=[3,3,'3',false][b],ast=['7','7.0','"7"','True'][a],bst=['3','3.0','"3"','False'][b];
 let result='У каждого литерала есть тип.';
 if(o===1)result=(a===2)!==(b===2)?'TypeError: нельзя сложить строку и число.':a===2?'Результат "73": str.':`Результат ${a===1||b===1?(Number(aa)+Number(bb)).toFixed(1):Number(aa)+Number(bb)}: ${a===1||b===1?'float':'int'}.`;
 if(o===2)result='Результат: False (bool).';
 return card(`a = ${ast} → ${ts[a]}`,`b = ${bst} → ${ts[b]}`,result);
});
M.assignTrace6=h=>miniModel(h,[['atX','Начальное x',2,-15,15],['atD','Прибавка',3,-15,15],['atO','Порядок',0,0,1,['Сначала сохранить y','Сначала увеличить x']],['atL','Выполнить до шага',0,0,3,['1: начальное x','2: первое действие','3: второе действие','4: увеличить y на 1']]],(x,d,o,k)=>{
 const lines=[`x = ${x}`,...(o?[`x = x + (${d})`,'y = x']:['y = x',`x = x + (${d})`]),'y = y + 1'];
 const w=k>=2||k===1&&o?x+d:x;
 const y=k===0||k===1&&o?'ещё не задано':(o?x+d:x)+(k===3?1:0);
 return V(lines.map((s,i)=>R(25,21+43*i,457,36,i===k?'#c2eed7':'#edf4f9')+T(246,45+43*i,s,15)).join('')+T(255,223,`x = ${w} · y = ${y}`),`Шаг ${k+1}: x=${w}; y=${y}.`);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=16)=>`<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" fill="#17374f">${safe(s)}</text>`;
const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${f}" stroke="#4b6c83" stroke-width="2"/>`;
const L=(x,y,a,b,s='#526b81',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${s}" stroke-width="${w}"/>`;
const V=(svg,text)=>({view:'0 0 512 233',svg,text});
M.safeDecision6=h=>miniModel(h,[['sds','Ситуация',0,0,2,['Незнакомый запрос пароля','Повторяющиеся оскорбления','Онлайн-игра поздно ночью']],['sda','Твоё действие',0,0,3,['Не сообщать, проверить независимо','Заблокировать, обратиться за поддержкой','Поставить таймер и закончить','Проигнорировать риск и продолжить']]],(q,a)=>{
 const title=['Запрос пароля','Оскорбления в чате','Игра поздно ночью'][q],goods=['Не отдаёшь секрет и проверяешь источник.','Прерываешь контакт и получаешь поддержку.','Уменьшаешь риск для сна.'],bad=['Не давай пароль даже знакомому на вид отправителю.','Не усиливай конфликт: заблокируй и расскажи взрослому.','Для режима помогает заранее выбранное время остановки.'];
 return V(R(80,24,352,53,'#dceafa')+T(255,56,title)+R(80,99,352,53,a===q?'#bdedd4':'#ffdfaf')+T(255,132,a===q?'Действие подходит':'Пересмотри действие'),`${a===q?'Подходит. ':'Пока не подходит. '}${a===q?goods[q]:bad[q]}`);
});
M.riskCards6=h=>miniModel(h,[['rcS','Учебная карточка',0,0,3,['Просят одноразовый код','Повторно оскорбляют в чате','Приглашают играть вместо сна','Напомнили о сроке без ссылок и просьб']],['rcT','Твой вывод',0,0,3,['Риск мошенничества','Онлайн-агрессия','Риск нарушения режима','Недостаточно признаков риска']]],(q,a)=>{
 const clues=['Секрет + давление','Повторные оскорбления','Время сна','Нет запроса секрета'], consequences=['Не отдавай код: иначе можно потерять доступ.','Прекрати контакт и поговори со взрослым.','Договорись о времени окончания.','Проверь контекст, но не объявляй сообщение мошенническим.'];
 return V(R(22,28,222,64,'#d6ecfa')+R(270,28,221,64,q===a?'#c3edd5':'#ffe3b9')+T(134,65,clues[q],15)+T(380,63,q===a?'Признак учтён':'Сверь вид риска',16)+T(255,155,'Вымышленная карточка · без адресов и ссылок',15),`${q===a?'Верно по наблюдаемому признаку. ':'Сверь признак: '+clues[q]+'. '}${consequences[q]}`);
});
M.dataKnowledge6=h=>miniModel(h,[['dkV','Набор',0,0,2,['18, 20, 22','10, 13, 15','3, 3, 3']],['dkC','Контекст',0,0,2,['Нет подписи','Температура в °C · один кабинет','Число книг · три доставки']],['dkS','Уровень',0,0,2,['Сырые данные','Информация с контекстом','Проверяемый вывод']]],(i,j,s)=>{
 const a=[[18,20,22],[10,13,15],[3,3,3]][i],topic=['Нет контекста','Температура в °C','Количество книг'][j],k=a[2]-a[0];
 const txt=s===0?`Данные: ${a.join(', ')}.`:!j?'Нужен контекст: сами числа не говорят, что измерено.':s===1?`Информация: ${topic}; ${a.join(', ')}.`:`В этом наборе последнее значение ${k?'выше первого на '+k:'равно первому'}. Для общего правила проверь новые наблюдения.`;
 return V(a.map((v,i)=>R(27+163*i,40,130,75,'#ccebf7')+T(92+163*i,84,v,26)).join('')+T(250,155,s===0?'Сырые данные':topic)+T(250,196,s===2&&j?'Общий вывод требует проверки':'Контекст связывает числа с измерением',14),txt);
});
M.datasetQuality6=h=>miniModel(h,[['dq1','Жёлтый круг в обучении',1,0,1,['Нет','Есть']],['dq2','Синий круг в обучении',1,0,1,['Нет','Есть']],['dq3','Жёлтый треугольник в обучении',1,0,1,['Нет','Есть']],['dq4','Синий треугольник в обучении',0,0,1,['Нет','Есть']],['dqT','Проверяемый тип',3,0,3,['Жёлтый круг','Синий круг','Жёлтый треугольник','Синий треугольник']]],(a,b,c,d,t)=>{
 const all=[a,b,c,d],names=['Жёлтый круг','Синий круг','Жёлтый треугольник','Синий треугольник'];
 return V(all.map((v,i)=>R(16+123*i,38,113,87,v?'#c5efd8':'#ffdec0')+T(72+123*i,70,names[i],12)+T(72+123*i,102,v?'видел':'пропуск',15)).join('')+T(255,185,'Учебное правило запоминает только виденные сочетания',14),`${all[t]?'Сочетание известно.':'Не знаю: отсутствует в обучении.'} Тип: ${names[t]}. Покрыто типов: ${a+b+c+d} из 4.`);
});
M.memoryRoute6=h=>miniModel(h,[['mra','Действие',0,0,3,['Открыть файл','Вычислить с рабочей копией','Сохранить','Выключить без сохранения']]],a=>{
 const active=[[0,1],[1,2,3],[1,0],[1,2]][a],txt=['Сохранённая копия остаётся на накопителе; открытая загружается в ОЗУ.','Процессор работает с данными в ОЗУ; кэш ускоряет доступ к некоторым копиям.','Изменения из рабочей памяти записываются на накопитель.','Несохранённые изменения пропадают; прежний сохранённый файл остаётся.'][a];
 return V(['Накопитель','ОЗУ','Процессор','Кэш','Прошивка'].map((z,i)=>R(5+101*i,44,94,68,active.includes(i)?'#bae9d1':'#e4edf3')+T(52+i*101,85,z,13)).join('')+T(252,156,['Накопитель → ОЗУ','ОЗУ ↔ процессор и кэш','ОЗУ → накопитель','ОЗУ очищается, накопитель сохраняет'][a])+T(252,201,'Прошивка энергонезависима; не служит местом для школьных файлов',12),txt);
});
M.cpuCompare6=h=>miniModel(h,[['cca','Ядер A',2,1,8],['ccf','Условная частота A',4,1,8],['ccb','Ядер B',4,1,8],['ccd','Условная частота B',3,1,8],['cct','Независимых задач',1,1,12]],(a,f,b,d,k)=>{
 const na=Math.min(a,k),nb=Math.min(b,k),L=na*f,H=nb*d;
 return V(R(40,45,Math.max(18,L*6),30,'#cceafa')+R(40,103,Math.max(18,H*6),30,'#cdeedb')+T(451,65,`A: ${L}`)+T(451,124,`B: ${H}`)+T(255,185,'Идеальная модель: активные ядра × условная частота',14),`A: ${na} × ${f} = ${L}. B: ${nb} × ${d} = ${H}. `+(L===H?'Ничья.':(L>H?'A':'B')+' выше по учебной оценке.')+' Не реальный бенчмарк.');
});
M.filePaths6=h=>miniModel(h,[['fpF','Исходный объект',0,0,2,['схема.png','отчёт.pdf','черновик.txt']],['fpD','Папка назначения',0,0,2,['Чертежи','Отчёты','Архив']],['fpA','Действие',0,0,2,['Обычный перенос','Смена расширения на .pdf','Экспорт изображения в PDF']]],(f,d,k)=>{
 const files=['схема.png','отчёт.pdf','черновик.txt'],ds=['Чертежи','Отчёты','Архив'],name=k===0?files[f]:files[f].split('.')[0]+'.pdf',dupe=d===0&&name==='схема.png'||d===1&&name==='отчёт.pdf';
 const txt=k===2&&f!==0?'В этом примере экспортируем только изображение из PNG.':dupe?`Проект/${ds[d]}/${name}: совпал полный путь. Выбери другое имя или папку.`:k===1?`Проект/${ds[d]}/${name}: меняется имя, не внутренний формат.`:k===2?`Проект/${ds[d]}/${name}: экспорт создаёт данные PDF.`:`Проект/${ds[d]}/${name}: этот путь свободен в модели.`;
 return V(R(181,19,150,42,'#dcebf6')+T(255,46,'Проект')+ds.map((x,i)=>L(255,61,86+i*170,94)+R(13+i*170,94,145,46,d===i?'#c3eed5':'#eef3f8')+T(85+i*170,123,x,14)).join('')+T(254,184,`Путь: Проект / ${ds[d]} / ${name}`,14),txt);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=16)=>`<text x="${x}" y="${y}" font-size="${n}" text-anchor="middle" fill="#173a54">${safe(s)}</text>`;
const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${f}" stroke="#486d86" stroke-width="1.6"/>`;
const L=(x,y,a,b,s='#456980',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${s}" stroke-width="${w}"/>`;
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#436574" stroke-width="1.5"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
const fmt=x=>x.toLocaleString('ru-RU',{maximumFractionDigits:3,useGrouping:false});
M.compareFraction5=h=>miniModel(h,[['cfi','Первая целая часть',0,0,3],['cfn','Первый числитель',2,0,12],['cfd','Первый знаменатель',3,1,12],['cfj','Вторая целая часть',0,0,3],['cfm','Второй числитель',3,0,12],['cfe','Второй знаменатель',5,1,12],['cfPred','Прогноз: как сравнить?',-1,0,2,['Первая меньше','Равны','Первая больше']]],(i,a,b,j,c,d,guess)=>{
 const p=i*b+a,q=j*d+c,common=b*d/Number(gcd(BigInt(b),BigInt(d))),an=p*common/b,bn=q*common/d,max=Math.max(1,Math.ceil(p/b),Math.ceil(q/d)),w=440/max,X=z=>35+z*w;
 if(a>=b||c>=d)throw Error('Для этой модели введи правильную дробную часть: числитель меньше знаменателя. Смешанные числа задаются отдельным полем.');
 const base=(y,n,col)=>R(35,y,440,30,'white')+(n>0?R(35,y,w*n/common,30,col):'')+Array.from({length:max+1},(_,j)=>L(X(j),y-2,X(j),y+31,'#315873',1.5)).join('')+(max*common<=60?Array.from({length:max*common-1},(_,j)=>L(X((j+1)/common),y+4,X((j+1)/common),y+25,'#9ab5c6',.6)).join(''):'');
 const order=an===bn?1:an>bn?2:0,known=guess!==null,ok=known&&guess===order;
 const ink=base(54,an,'#bfe9f9')+base(132,bn,'#bfe9d7')+T(250,35,known?`Первая: ${an}/${common}`:'Первая полоска')+T(250,116,known?`Вторая: ${bn}/${common}`:'Вторая полоска')+T(254,211,known?`Единый знаменатель: ${common}`:'Толстая черта отделяет целое');
 const text=!known?'Сделай прогноз по полоскам. После проверки появятся числители при общем знаменателе.':`${ok?'Верно.':'Проверь прогноз.'} ${an}/${common} ${['<','=','>'][order]} ${bn}/${common}. Числители сравниваем после приведения.`;
 return {...V(ink,text),ok};
},'cfPred');
M.trueEquality6=h=>miniModel(h,[['teA','Число слева',12,-20,20],['teB','Число справа',12,-20,20],['teOp','Преобразование',0,0,3,['Прибавить','Вычесть','Умножить','Разделить']],['teK','Одно и то же число',5,-10,10],['teOne','Применить',0,0,1,['К обеим сторонам','Только к левой']]],(a,b,op,k,one)=>{
 if(op===3&&k===0)throw Error('На ноль делить нельзя: результат не определён.');
 const make=[x=>x+k,x=>x-k,x=>x*k,x=>x/k][op],u=make(a),v=one?b:make(b),X=x=>255+192*x/Math.max(1,Math.abs(u),Math.abs(v));
 return V(L(40,118,470,118)+T(255,162,'0')+C(X(u),99,9,'#b9eafa')+C(X(v),133,9,'#d0eed9')+T(254,36,`Было: ${a} ${a===b?'=':'≠'} ${b}`)+T(255,215,`Стало: ${fmt(u)} ${u===v?'=':'≠'} ${fmt(v)}`),`Стало: ${fmt(u)} ${u===v?'=':'≠'} ${fmt(v)}.`+(op===2&&k===0&&!one?' Обратный вывод об исходных числах невозможен.':''));
});
M.formulaPrep6=h=>miniModel(h,[['fpt','Сколько в коробке',8,1,12],['fps','Отдельный запас',12,0,30],['fpn','Количество коробок n',5,0,8],['fpm','Твоя формула',0,0,2,['Вместимость × n + запас','Вместимость × (n + запас)','Запас × n + вместимость']]],(t,s,n,m)=>{
 const expected=t*n+s,val=[expected,t*(n+s),s*n+t][m];
 const boxes=Array.from({length:n},(_,j)=>R(19+59*j,46,54,40,'#c1ecd7')+T(46+59*j,72,t,16)).join('');
 return V(boxes+R(150,109,210,45,'#ffe3ae')+T(256,138,`Отдельный запас: ${s}`)+T(256,202,`Всего по рисунку: ${expected}`),`Модель: N = ${t}n + ${s}. ${m===0?'Формула подходит.':`Предложенная формула даёт ${val}; даже если числа совпадут, единицы или роли величин перепутаны.`} При n=${n}: ${expected}.`);
});
M.rawFrequency7=h=>{
 h.innerHTML='<p>Записывай только вымышленные значения 1, 2, 3.</p><div class="row">'+[1,2,3].map(x=>`<button type="button" data-rf="${x}">Добавить ${x}</button>`).join('')+'<button type="button" id="rfUndo">Отменить последнее</button><button type="button" id="rfClear">Очистить</button></div><p id="rfSeq"></p><table style="width:100%;text-align:center"><thead><tr><th>Значение</th><th>Частота</th><th aria-label="Относительная частота">Доля</th></tr></thead><tbody id="rfRows"></tbody></table><p id="modelOut" class="clue status" role="status"></p>';
 const g=x=>h.querySelector('#'+x);let vals=[];
 function update(){const n=vals.length,c=[1,2,3].map(x=>vals.filter(y=>y===x).length);g('rfSeq').textContent='Ряд: '+(n?vals.join(', '):'пуст');g('rfRows').innerHTML=c.map((x,i)=>`<tr><th scope="row">${i+1}</th><td>${x}</td><td>${n?ratText(rat(BigInt(x),BigInt(n))):'—'}</td></tr>`).join('');g('modelOut').textContent=n?`Всего ${n}; частоты: ${c.join(', ')}. Сумма относительных частот: 1.`:'Пустая выборка: относительные частоты не определены.';}
 h.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{if(vals.length===24){g('modelOut').textContent='Достигнут предел 24 наблюдений в учебной модели.';return}vals.push(+b.dataset.rf);update()});g('rfUndo').onclick=()=>{vals.pop();update()};g('rfClear').onclick=()=>{vals=[];update()};update();
};
M.powerDerivative11=h=>miniModel(h,[['pdN','Числитель показателя',1,-8,8],['pdD','Знаменатель показателя',2,1,6],['pdX','Точка x',4,0,10]],(a,b,x)=>{
 if(x<=0)throw Error('В модели общего вещественного показателя используется только x>0. Для отдельных показателей область проверяется отдельно.');
 const p=a/b,Rat=rat(BigInt(a),BigInt(b)),lower=rat(BigInt(a-b),BigInt(b)),f=x**p,d=p*x**(p-1);
 const yMax=Math.max(1,Math.min(40,Math.max(f*2,2))),X=z=>38+42*z,Y=y=>160-y*78/yMax;
 const graph=Array.from({length:401},(_,i)=>{const z=.05+10*i/400;return X(z)+','+Y(z**p)}).join(' ');
 const eq=Number.isInteger(d)||[.25,-.25].includes(d)?'=':'≈';
 return V('<defs><clipPath id="powerDclip"><rect x="32" y="14" width="450" height="184"/></clipPath></defs>'+L(32,160,480,160)+L(38,17,38,199)+`<g clip-path="url(#powerDclip)"><polyline points="${graph}" fill="none" stroke="#216e95" stroke-width="3"/>`+L(X(x-2),Y(f-d*2),X(x+2),Y(f+d*2),'#a75726',3)+C(X(x),Y(f),4,'#a75726')+'</g>'+T(255,221,'График и касательная на x>0'),`p=${ratText(Rat)}. f′(x) = ${ratText(Rat)}·x^(${ratText(lower)}). При x=${x}: f′ ${eq} ${fmt(d)}.`);
});
M.lineAnglePair11=h=>miniModel(h,[['laX','u: x',1,-6,6],['laY','u: y',1,-6,6],['laZ','u: z',0,-6,6],['lbX','v: x',1,-6,6],['lbY','v: y',0,-6,6],['lbZ','v: z',0,-6,6]],(a,b,c,d,e,f)=>{
 const U=a*a+b*b+c*c,W=d*d+e*e+f*f;if(!U||!W)throw Error('Нулевой вектор не задаёт направляющую прямой.');
 const prod=a*d+b*e+c*f,g=Math.abs(prod)/Math.sqrt(U*W);
 const angle=prod*prod===U*W?0:prod===0?90:Math.acos(Math.max(0,Math.min(1,g)))*180/Math.PI;
 const bars=[a,b,c,d,e,f].map((u,i)=>{const pt=45+82*i;return L(pt,108,pt,108-u*9,i<3?'#176b96':'#a6592b',8)+T(pt,200,['uₓ','uᵧ','u𝓏','vₓ','vᵧ','v𝓏'][i])});
 return V(L(20,108,490,108)+bars.join('')+T(255,225,'Знаковые компоненты векторов; угол вычислен в 3D'),`u·v = ${prod}; |u·v| = ${Math.abs(prod)}; нормы √${U} и √${W}. Угол между прямыми ${Math.abs(angle-Math.round(angle))<1e-10?'=':'≈'} ${fmt(angle)}°.`);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const text=(x,y,s,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#163a52">${safe(s)}</text>`;
const box=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${color}" stroke="#37657e"/>`;
const vis=(svg,s)=>({view:'0 0 510 220',svg,text:s});
M.inputOutput25=h=>{
 h.innerHTML='<div class="frac-form"><label>Первый ввод · количество<input id="ioN" value="03" maxlength="3" inputmode="numeric"></label><label>Второй ввод · цена<input id="ioP" value="12" maxlength="3" inputmode="numeric"></label><label>Строка print<select id="ioCode"><option value="good">f-строка с умножением</option><option value="noF">Без префикса f</option><option value="plus">f-строка со сложением</option></select></label><label>Мой прогноз · полная строка<input id="ioGuess" maxlength="80" placeholder="Итого: … ₸"></label></div><p><button type="button" class="primary" id="ioRun">Запустить модель</button></p><pre id="ioScript" style="white-space:pre-wrap"></pre><p class="status" id="modelOut" role="status"></p><ol id="ioTrace"></ol>';
 const g=id=>h.querySelector('#'+id),out=g('modelOut'),trace=g('ioTrace'),code=g('ioCode'), script=g('ioScript');
 const variants={good:'print(f"Итого: {n*p} ₸")',noF:'print("Итого: {n*p} ₸")',plus:'print(f"Итого: {n+p} ₸")'};
 function draw(){script.textContent='n = int(input())\np = int(input())\n'+variants[code.value];}
 function clear(){trace.replaceChildren();out.textContent='Исходные данные изменились. Запусти модель.';delete out.dataset.ok;draw()}
 function log(t){const li=document.createElement('li');li.textContent=t;trace.append(li)}
 function run(){trace.replaceChildren();const values=[g('ioN').value.trim(),g('ioP').value.trim()];const nums=[];
  for(const [i,s] of values.entries()){log('Ввод '+(i+1)+': '+JSON.stringify(s)+' (str).');if(!/^[+-]?\d+$/.test(s)){out.textContent='ValueError на вводе '+(i+1)+': int() не может преобразовать эту строку в целое число. Вывода print нет.';out.dataset.ok=false;return}
   const n=Number(s);if(n<0||n>99){out.textContent='Для этой задачи количество и цена должны быть от 0 до 99.';out.dataset.ok=false;return}nums.push(n);log('После int(): '+n+' (int).');}
  const [n,p]=nums,answer=code.value==='noF'?'Итого: {n*p} ₸':'Итого: '+(code.value==='good'?n*p:n+p)+' ₸',pred=g('ioGuess').value.trim();
  const feedback=code.value==='noF'?' Без f выражение внутри скобок не вычисляется.':code.value==='plus'?' Здесь сложение вместо умножения: сумма не описывает стоимость заказа.':'';
  out.textContent=answer+(pred?(pred===answer?' · Прогноз совпал.':' · Прогноз не совпал: сравни работу int() и строку print.'):'')+feedback;out.dataset.ok=!pred||pred===answer;
 }
 h.querySelectorAll('input,select').forEach(el=>{el.addEventListener(el.tagName==='SELECT'?'change':'input',clear);el.addEventListener('keydown',e=>{if(e.key==='Enter'&&el.tagName==='INPUT'){e.preventDefault();run()}})});g('ioRun').onclick=run;draw();out.textContent='Запиши прогноз, затем запусти модель.';
};
M.linearBalance6=h=>miniModel(h,[['eqA','a · коэффициент слева',5,-20,20],['eqB','b · число слева',-4,-20,20],['eqC','c · коэффициент справа',2,-20,20],['eqD','d · число справа',8,-20,20]],(a,b,c,d)=>{
 const A=a-c,B=d-b,xx=A?rat(BigInt(B),BigInt(A)):rat(0n,1n);
 const xt=ratText(xx),[x,y]=xx,ln=BigInt(a)*x+BigInt(b)*y,rn=BigInt(c)*x+BigInt(d)*y,lt=ratText(rat(ln,y)),rt=ratText(rat(rn,y));
 const output=A?`x = ${xt}. Подстановка: ${lt} = ${rt}.`:B?`0 = ${B} неверно. Нет корней.`:'0 = 0. Подходит любое число.';
 const pos=n=>170*Number(n)/Math.max(1,Math.abs(Number(ln)),Math.abs(Number(rn)));
 const bar=(n,Y,color)=>box(255+Math.min(0,pos(n)),Y,Math.max(2,Math.abs(pos(n))),20,color);
 return vis(text(255,27,`После вычитания cx и b: ${A}x = ${B}`,23)+text(255,61,`Подстановка x = ${xt}`)+`<line x1="255" y1="74" x2="255" y2="163" stroke="#163a52"/>`+bar(ln,88,'#bae8ff')+bar(rn,128,'#c6efcf')+text(255,190,`Слева: ${lt}  ·  Справа: ${rt}`,22),output);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=20)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#173a54">${safe(s)}</text>`;
const Q=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#41677c"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
M.decimalMeaning5=h=>miniModel(h,[['dmW','Целые квадраты',2,0,3],['dmT','Десятые',0,0,9],['dmH','Сотые',3,0,9],['dmS','Подпись',0,0,1,['Десятые и сотые','Только сотые']]],(a,b,c,s)=>{
 const part=10*b+c,full=100*a+part,grid=Array.from({length:a+1},(_,j)=>Array.from({length:100},(_,i)=>Q(24+120*j+9*Math.floor(i/10),48+9*(i%10),9,9,j<a?'#89d9b0':i<10*b?'#78c7ed':i<part?'#f7c36a':'#f7fbfd')).join('')).join('');
 return V(grid+T(255,173,`${a},${b}${c} = ${full}/100`,26)+T(255,213,s?`Всего ${full} сотых`:`${a} целых, ${b} десятых, ${c} сотых`),`${a},${b}${c}: целых ${a}, десятых ${b}, сотых ${c}; всего ${full} сотых.`);
});
M.decimalRead5=h=>miniModel(h,[['drW','Целая часть',2,0,9],['drR','Доли',1,0,2,['Десятые','Сотые','Тысячные']],['drP','Количество долей (меньше целого)',7,0,999]],(w,r,p)=>{
 if(p>=10**(r+1))throw Error('Здесь доля меньше целого. Выбери меньше '+10**(r+1)+' долей.');
 const chars=String(p).padStart(r+1,'0').split(''), name=['десятых','сотых','тысячных'][r],words=['ноль','одна','две','три','четыре','пять','шесть','семь','восемь','девять'];
 const answer=w+','+chars.join(''); const nPart=p<=9?words[p]:String(p);
 const tail=p%10===1&&p%100!==11?['десятая','сотая','тысячная'][r]:name;
 return V(T(112,52,'Целые')+T(254,52,'Десятые')+T(353,52,'Сотые')+T(455,52,'Тысячные')+Q(69,66,86,72,'#deeffd')+T(112,113,w,36)+T(181,114,',',40)+[0,1,2].map(i=>Q(211+100*i,66,86,72,i<=r?'#dff3e6':'#f8f8f8')+T(254+100*i,113,chars[i]||'—',36)).join('')+T(255,185,answer+' · '+words[w]+(w===1?' целая ':' целых ')+nPart+' '+tail,22),answer+' · '+words[w]+(w===1?' целая ':' целых ')+nPart+' '+tail+'.');
});
M.imagPowers11=h=>{
 h.innerHTML=`<p>Сначала предскажи, затем проверь. Точка 1 означает старт (показатель 0).</p>
 <div class="frac-form"><label>Целый показатель n<input id="ipN" type="number" min="-10000" max="10000" step="1" value="-7" required></label></div>
 <fieldset id="ipR" class="model-choices"><legend>Какой остаток r в n = 4q + r?</legend><div>${[0,1,2,3].map(r=>'<label><input type="radio" name="ip-r" value="'+r+'"><span>'+r+'</span></label>').join('')}</div></fieldset>
 <fieldset id="ipP" class="model-choices"><legend>В какой точке окажемся?</legend><div>${['1','i','−1','−i'].map((s,i)=>'<label><input type="radio" name="ip-p" value="'+i+'"><span>'+s+'</span></label>').join('')}</div></fieldset>
 <p><button type="button" id="ipRun" class="primary">Проверить прогноз</button> <button type="button" id="ipReset">Сбросить прогноз</button></p>
 <div class="svgframe"><svg id="modelSvg" viewBox="0 0 510 235" role="img"></svg></div><p id="modelOut" class="status clue" role="status"></p>`;
 const g=id=>h.querySelector('#'+id), out=g('modelOut'), svg=g('modelSvg'), n=g('ipN'), pts=[[359,114],[255,25],[151,114],[255,203]], vals=['1','i','−1','−i'];
 const choice=id=>g(id).querySelector('input:checked');
 const dirPath=(from,to,sweep)=>`M ${pts[from].join(' ')} A 104 89 0 0 ${sweep} ${pts[to].join(' ')}`;
 function picture(pred,correct=null,signedN=0){
  let track='';
  if(correct!==null&&signedN!==0){
   const sign=Math.sign(signedN), sweep=Number(sign<0), m=Math.abs(signedN)%4||4;
   track=Array.from({length:m},(_,j)=>{const a=(sign*j+4)%4,b=(sign*(j+1)+4)%4;return `<path d="${dirPath(a,b,sweep)}" fill="none" stroke="#086d9b" stroke-width="4" marker-end="url(#ipArrow)"/>`}).join('');
  }
  svg.innerHTML='<defs><marker id="ipArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#086d9b"/></marker></defs><path d="M 138 114 H 372 M 255 18 V 211" stroke="#9bb0bf"/><ellipse cx="255" cy="114" rx="104" ry="89" stroke="#527a91" fill="none"/>'+track+pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${correct===i?10:pred===i?10:6}" fill="${correct===i?'#12845a':pred===i?'#f8aa52':'white'}" stroke="#315f7c" stroke-width="2"/>`+T(x+[29,23,-31,23][i],y+6,vals[i],22)).join('');
  svg.setAttribute('aria-label','Круг степеней i: справа 1, сверху i, слева минус 1, снизу минус i.'+(pred!==null?' Прогноз: '+vals[pred]+'.':'')+(correct!==null?' Результат: '+vals[correct]+'.':''));
 }
 function clear(){delete out.dataset.ok;out.textContent='Выбери остаток и точку. Ответ появится только после проверки.';const p=choice('ipP');picture(p?Number(p.value):null)}
 function check(){const x=n.valueAsNumber,r0=choice('ipR'),p0=choice('ipP');delete out.dataset.ok;
  if(!Number.isInteger(x)||Math.abs(x)>10000){picture(p0?Number(p0.value):null);out.textContent='Введи целый показатель от −10000 до 10000.';return}
  if(!r0||!p0){out.textContent='Для прогноза отметь и остаток, и точку.';(r0?g('ipP'):g('ipR')).querySelector('input').focus();return}
  const r=((x%4)+4)%4,q=(x-r)/4,p=Number(p0.value), okR=Number(r0.value)===r,okP=p===r;
  const absSteps=Math.abs(x)%4, dir=x>0?'против часовой стрелки (умножение на i)':x<0?'по часовой стрелке (деление на i)':'без поворота';
  picture(p,r,x);out.dataset.ok=okR&&okP;
  out.textContent=(okR&&okP?'Оба прогноза верны.':!okR&&!okP?'Оба прогноза не совпали.':okR?'Остаток верен; точку проверь.':'Точка верна; проверь остаток.')+
   ' '+x+' = 4 × ('+q+') + '+r+'. Остаток '+r+', iⁿ = '+vals[r]+'. При n>0 идём против часовой стрелки, при n<0 — по часовой. Здесь: '+dir+'; после полных кругов остаётся '+absSteps+' четверть-оборота (число шагов).';
 }
 h.querySelectorAll('input[type=radio]').forEach(el=>el.addEventListener('change',clear));
 n.addEventListener('input',clear);n.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});
 g('ipRun').onclick=check;g('ipReset').onclick=()=>{n.value='-7';h.querySelectorAll('input[type=radio]').forEach(el=>el.checked=false);clear();n.focus()};clear();
};

M.fractionRecognize7=h=>miniModel(h,[['frE','Запись',0,0,4,['(x+1)/4','(x+1)/(x−3)','x+1','1/√x','(x+1)/0']],['frG','Прогноз',0,0,1,['Алгебраическая дробь','Не алгебраическая дробь']]],(i,j)=>{
 const data=[['x+1','4','Постоянный ненулевой многочлен в знаменателе.'],['x+1','x−3','Два многочлена, но x ≠ 3.'],['x+1','','В этой записи нет отношения; можно отдельно переписать как (x+1)/1.'],['1','√x','Знаменатель √x не многочлен.'],['x+1','0','Знаменатель — нулевой многочлен.']],[a,b,why]=data[i], yes=i<2;
 return V(T(255,65,a,30)+(b?'<path d="M 155 91 H 355" stroke="#396981" stroke-width="3"/>'+T(255,129,b,28):'')+T(255,196,yes?'Алгебраическая дробь':'Не алгебраическая дробь',25),(yes===(j===0)?'Прогноз верный. ':'Прогноз не совпал. ')+why);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#173a54">${safe(s)}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#50788e" rx="4"/>`;
const L=(x,y,a,b,c='#41677c',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#41677c"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
M.formulaReverse6=h=>miniModel(h,[['fvD','Доставка D',12,0,100],['fvP','Цена коробки p',8,1,50],['fvN','Количество n',5,0,12],['fvT','Итог T для обратной задачи',38,0,500],['fvM','Что найти',0,0,1,['Итог T','Количество n']]],(D,p,n,T0,m)=>{
 const total=m?T0:D+p*n, left=total-D, amount=rat(BigInt(left),BigInt(p)),st=ratText(amount),scale=400/Math.max(total,D,1);
 const res=!m?`T = ${D} + ${p} × ${n} = ${total}.`:`n = (${T0} − ${D}) / ${p} = ${st}.`+(left<0?' Бюджета не хватает даже на доставку.':left%p?' Это нецелое число, ровно потратить итог нельзя.':' Можно купить указанное число коробок.');
 return V(T(255,41,`Бюджет: ${total}`,24)+R(52,64,total*scale,30,'#f8fcff')+(Math.min(total,D)?R(52,64,Math.min(total,D)*scale,30,'#ffd99d'):'')+(left>0?R(52+D*scale,64,left*scale,30,'#aeead3'):'')+T(255,138,`Доставка ${D}  ·  После доставки ${left}`,21)+T(255,195,m?`n = ${st}`:`T = ${total}`,24),res);
});
M.chooseIdentity7=h=>miniModel(h,[['idA','a',10,-30,30],['idB','b',2,-30,30],['idCase','Исходное выражение',1,0,2,['(a+b)²','(a−b)²','(a+b)(a−b)']],['idGuess','Выбранная формула',0,0,2,['a²+2ab+b²','a²−2ab+b²','a²−b²']]],(a,b,k,j)=>{
 const triples=[[1,2,1],[1,-2,1],[1,0,-1]], vals=triples.map(([u,v,w])=>u*a*a+v*a*b+w*b*b);
 return V(T(255,28,'Коэффициенты раскрытого выражения',22)+['a²','ab','b²'].map((s,i)=>R(53+140*i,67,121,70,k===j?'#d4f1e1':'#ffebcf')+T(114+140*i,60,s)+T(114+140*i,99,triples[k][i]+' / '+triples[j][i],24)).join('')+T(255,159,'Нужный / выбранный',18)+T(255,204,`Исходное: ${vals[k]}  ·  Предложение: ${vals[j]}`,22),
 k===j?`Формула подходит. Значение ${vals[k]}.`:`Коэффициенты различаются. Исходное ${vals[k]}, выбранное ${vals[j]}.`+(vals[k]===vals[j]?' Совпадение на этих числах не доказывает тождество.':''));
});
M.parallelDetect7=h=>miniModel(h,[['paMode','Пара углов',2,0,2,['Соответственные','Накрест лежащие','Внутренние односторонние']],['paA','Первый угол, °',68,15,165],['paB','Второй угол, °',112,15,165]],(m,a,b)=>{
 const x=233,y1=68,y2=174,rad=Math.PI/180, s1=m===0?-1:1,s2=-1,sign=m===1?-1:1;
 const vx1=Math.sin(a*rad),vy1=s1*Math.cos(a*rad),vx2=sign*Math.sin(b*rad),vy2=s2*Math.cos(b*rad);
 const yes=m===2?a+b===180:a===b;
 const pair=(y,vx,vy,vertical,color)=>L(x-62*vx,y-62*vy,x+62*vx,y+62*vy,'#4a7288',2)+L(x,y,x+40*vx,y+40*vy,color,4)+L(x,y,x,y+24*vertical,color,4)+C(x,y,4,color);
 return V(L(x,10,x,226,'#4a7288',2)+pair(y1,vx1,vy1,s1,'#267ab0')+pair(y2,vx2,vy2,s2,'#a44b37')+T(353,y1+5,`α = ${a}°`)+T(353,y2+5,`β = ${b}°`)+T(90,117,yes?'Параллельны':'Не параллельны',16),
 (m===2?`Сумма ${a+b}°: `:`${a}° ${a===b?'=':'≠'} ${b}°: `)+(yes?'прямые параллельны.':'признак не выполнен, прямые не параллельны.'));
});
M.complexSquareRoot11=h=>miniModel(h,[['csA','Действительная часть a',3,-40,40],['csB','Мнимая часть b',4,-40,40]],(a,b)=>{
 const rho=Math.hypot(a,b),u=Math.sqrt((rho+a)/2),v=(b<0?-1:1)*Math.sqrt((rho-a)/2),scale=76/Math.max(1,Math.abs(u),Math.abs(v));
 const f=x=>+x.toFixed(4), exact=Number.isInteger(u)&&Number.isInteger(v), complex=(r,i)=>i===0?String(f(r)):r===0?`${String(f(i)).replace("-","−")}i`:`${f(r)} ${i<0?'−':'+'} ${f(Math.abs(i))}i`;
 const roots=rho===0?'0 — единственный корень':`${exact?'Корни:':'Корни ≈'} ${complex(u,v)} и ${complex(-u,-v)}`;
 return V(L(45,107,465,107)+L(255,9,255,200)+T(469,128,'Re')+T(273,18,'Im')+
 C(255+u*scale,107-v*scale,8,'#ffba74')+(rho?C(255-u*scale,107+v*scale,8,'#a9dff6'):'')+T(255,224,roots,22),
 `${roots}. Для неокруглённых координат: u²−v² = ${a}, 2uv = ${b}.`);
});
M.cylinderElements11=h=>miniModel(h,[['ceR','Радиус r',3,1,12],['ceH','Высота h',5,1,12],['ceP','Показать',0,0,2,['Ось','Радиус','Образующую']],['ceM','Вид',0,0,1,['Цилиндр','Прямоугольник вращения']]],(r,H,k,m)=>{
 const S=120/Math.max(r,H), w=r*S,h=H*S,x=246, y=40, color=i=>k===i?'#d15a25':'#597a8b', weight=i=>k===i?5:2;
 const body=m?R(x,y,w,h,'#d5eff9'):`<path d="M ${x-w} ${y} V ${y+h} A ${w} 13 0 0 0 ${x+w} ${y+h} V ${y} Z" fill="#d5eff9" stroke="#527b91"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="13" fill="#edf8fd" stroke="#527b91"/>`;
 return V(body+L(x,y-19,x,y+h+12,color(0),weight(0))+L(x,y,x+w,y,color(1),weight(1))+L(x+w,y,x+w,y+h,color(2),weight(2))+T(255,205,`r = ${r}  ·  h = ${H}  ·  2r = ${2*r}`,24),
 [`Ось проходит через центры оснований. Отрезок между центрами: ${H}.`,`Радиус от центра до края основания: ${r}. Диаметр: ${2*r}.`,`Образующая параллельна оси, её длина ${H}.`][k]);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#153a53">${safe(s)}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="#527989"/>`;
const L=(x,y,a,b,c='#426b80',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="#426b80" fill="${c}"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
const f=x=>Number.isInteger(x)?String(x):'≈ '+Number(x.toFixed(4)).toString().replace('.',',');
const q=(n,d)=>ratText(rat(BigInt(n),BigInt(d)));
M.bracketEquation6=h=>miniModel(h,[['beK','Множитель k',-2,-12,12],['beB','Число b в скобках',-3,-12,12],['beC','Коэффициент c',5,-12,12],['beD','Правая часть d',15,-50,50],['beS','Шаг',0,0,3,['Исходная запись','Раскрытие','Подобные члены','Решение и проверка']]],(k,b,c,d,s)=>{
 const j=(z,post='')=>(z<0?' − ':' + ')+Math.abs(z)+post, n=k+c,r=k*b, z=d-r;
 const lines=[`${k}(x${j(b)})${j(c,'x')} = ${d}`,`${k}x${j(r)}${j(c,'x')} = ${d}`,`${n}x${j(r)} = ${d}`,n?`${n}x = ${z}; x = ${q(z,n)}; подстановка: ${d} = ${d}`:z?`0 = ${z} · нет корней`:'0 = 0 · любое число'];
 const why=['Распредели k на оба слагаемых в скобках.',`Свободный член k·b = ${r}. Знак берём из произведения.`,'Собери только члены с одной и той же переменной.',n?'Перенеси свободный член, затем раздели на ненулевой коэффициент.':'Не дели на ноль: сравни свободные члены.'][s];
 return V(lines.slice(0,s+1).map((a,i)=>R(37,13+54*i,436,41,i===s?'#d7f0e5':'#eff8fc')+T(255,40+54*i,a,20)).join(''),lines[s]+'. '+why);
});
M.subtractWhole5=h=>miniModel(h,[['swW','Целое число плиток',2,1,4],['swN','Сколько долей убрать',3,0,11],['swD','Долей в одной плитке',4,2,12]],(w,n,d)=>{
 if(n>=d)throw Error('В этой модели убираем меньше одной последней плитки: числитель меньше знаменателя.');
 const size=444/(w*d),m=w*d-n;
 return V(Array.from({length:w*d},(_,i)=>R(32+i*size,80,size-1,49,i<m?'#9bdabb':'#ffe4d7')).join('')+Array.from({length:w},(_,i)=>T(32+(i+.5)*size*d,61,'Целая '+(i+1),16)).join('')+T(255,178,`Размен: ${w*d}/${d} − ${n}/${d} = ${m}/${d}`,25)+T(255,215,`Порций по 1/${d}: ${m}`),`Осталось ${q(m,d)} плитки; порций по 1/${d}: ${m}.`);
});
M.inverseStory5=h=>miniModel(h,[['isN','Известное число',20,0,120],['isP','Выделено долей',3,1,12],['isD','Долей в целом',5,1,12],['isM','Что известно',0,0,1,['Вся величина','Выделенная часть']]],(n,p,d,m)=>{
 if(p>d)throw Error('Выделенных долей не может быть больше, чем долей в целом.');
 const u=m?p:d, whole=q(n*d,u),part=q(n*p,u),unit=q(n,u),width=440/d;
 return V(Array.from({length:d},(_,i)=>R(34+i*width,92,width-1,45,i<p?'#7ed6bc':'#e8f4fc')).join('')+T(255,52,'Целое: '+whole,26)+T(255,178,'Выделенная часть: '+part,24)+T(255,213,'Одна доля: '+unit,21),`1 доля = ${n} / ${u} = ${unit}. Часть: ${part}. Целое: ${whole}.`);
});
M.cubeChoice7=h=>miniModel(h,[['ccA','a',3,-12,12],['ccB','b',2,-12,12],['ccS','Знак',0,0,1,['Плюс','Минус']],['ccM','Структура',0,0,1,['Сумма или разность кубов','Куб двучлена']]],(a,b,s,m)=>{
 const t=s?-1:1, bin=(a+t*b)**3, simple=a**3+t*b**3;const mixed1=3*t*a*a*b,mixed2=3*a*b*b;
 return V(T(255,28,m?'Куб двучлена':'Сумма / разность кубов',22)+['a³','a²b','ab²','b³'].map((name,i)=>R(32+114*i,68,104,65,(i===1||i===2)&&m?'#ffdf9a':'#d6edf7')+T(84+114*i,59,name)+T(84+114*i,107,(m?[a**3,mixed1,mixed2,t*b**3]:[a**3,0,0,t*b**3])[i],24)).join('')+T(255,180,`Значение: ${m?bin:simple}`,27)+T(255,216,`Разность с кубом двучлена: ${bin-simple}`,18),m?`Куб двучлена: ${bin}. Смешанные члены ${mixed1} и ${mixed2} входят в сумму.`:`Сумма/разность кубов: ${simple}; смешанные члены сокращаются. Куб двучлена: ${bin}.`);
});
M.parallelSteps7=h=>{
 h.innerHTML='<div class="frac-form"><label>Данный угол α, °<input id="psA" type="number" min="20" max="160" value="68"></label><label>Доказываем<select id="psTarget"><option value="adj">Сумма внутренних односторонних</option><option value="alt">Равенство накрест лежащих</option></select></label></div><p><label>Какой шаг следующий?<select id="psStep"><option value="">Выбери обоснование</option><option value="corr">Перенести угол в соответственную позицию</option><option value="vert">Взять вертикальный к перенесённому углу</option><option value="supp">Взять смежный к перенесённому углу</option></select></label> <button class="primary" id="psCheck" type="button">Добавить шаг</button> <button id="psReset" type="button">Сначала</button></p><div class="svgframe"><svg role="img" id="modelSvg" viewBox="0 0 510 235"></svg></div><p role="status" id="modelOut"></p>';
 const g=id=>h.querySelector('#'+id),svg=g('modelSvg'),out=g('modelOut');let j=0;
 function render(){const a=g('psA').valueAsNumber;if(!Number.isInteger(a)||a<20||a>160){svg.replaceChildren();out.textContent='Угол должен быть целым от 20° до 160°.';return false}
  const alt=g('psTarget').value==='alt',dx=61/Math.tan(a*Math.PI/180),x=255-dx,y=255+dx, lines=L(30,55,480,55)+L(30,177,480,177)+L(x-dx*.45,27,y+dx*.45,205,'#426b80',3);
  svg.innerHTML=lines+C(x,55,6,'#ffc678')+T(x+53,85,a+'°',20)+(j?C(y,177,6,'#89cced')+T(y+52,207,a+'°',20):'')+(j>1?T(y+(alt?-53:52),151,(alt?a:180-a)+'°',20):'');
  svg.setAttribute('aria-label','Две параллельные прямые и секущая. Данный внутренний угол '+a+' градусов.');return true;
 }
 function reset(){j=0;g('psStep').value='';g('psCheck').disabled=false;if(render())out.textContent='Выбери первый шаг доказательства.';}
 function check(){if(!render())return;const k=g('psStep').value,alt=g('psTarget').value==='alt',a=g('psA').valueAsNumber;
  if(!k){out.textContent='Сначала выбери обоснование.';return}
  if(k!== (j===0?'corr':alt?'vert':'supp')){out.textContent=j===0?'Сначала свяжи пересечения: нужен соответственный угол.':alt?'Нужен угол напротив соответственного, то есть вертикальный.':'Нужен угол на другой стороне общей стороны, то есть смежный.';return}
  j++;render();g('psStep').value='';
  out.textContent=j===1?'Шаг 1: соответственные равны, получено '+a+'°. Добавь второй шаг.':alt?'Шаг 2: вертикальные равны, поэтому накрест лежащий угол '+a+'°.':'Шаг 2: смежные дают 180°. Искомый угол '+(180-a)+'°, сумма внутренних односторонних 180°.';
  g('psCheck').disabled=j===2;
 }
 g('psCheck').onclick=check;g('psReset').onclick=reset;g('psA').oninput=reset;g('psTarget').onchange=reset;reset();
};
M.rootsMultiplicity11=h=>miniModel(h,[['rmX','Действительный корень u',2,-6,6],['rmM','Кратность действительного корня',3,1,6],['rmI','Мнимая часть сопряжённой пары',2,1,6],['rmC','Фактор с парой',1,0,1,['Без пары','Добавить пару ±bi']]],(u,m,b,c)=>{
 const x=z=>255+27*z,y=z=>102-12*z;
 return V(L(35,102,475,102)+L(255,20,255,188)+C(x(u),102,12,'#ffc678')+T(x(u)+4,133,u+', кратн. '+m,16)+(c?C(255,y(b),8,'#9edcf3')+C(255,y(-b),8,'#9edcf3')+T(292,y(b)+4,b+'i',15)+T(292,y(-b)+4,'−'+b+'i',15):'')+T(255,222,`Степень ${m+2*c} · различных ${1+2*c}`,24),`Степень: ${m+2*c}. Различных корней: ${1+2*c}. С кратностями: ${m+2*c}.`);
});
M.coneElements11=h=>miniModel(h,[['coR','Радиус r',3,1,12],['coH','Высота h',4,1,12],['coV','Вид',0,0,2,['Треугольник вращения','Конус','Осевое сечение']]],(r,H,m)=>{
 const s=145/Math.max(r,H),x=255,y=22,w=r*s,h=H*s,floor=y+h;
 const body=m===0?'':m===1?`<ellipse cx="${x}" cy="${floor}" rx="${w}" ry="12" fill="#daeff8" stroke="#527989"/>`:L(x-w,floor,x+w,floor,'#397a61',3);
 return V(body+L(x,y,x,floor,'#a04d27',3)+L(x,floor,x+w,floor,'#397a61',3)+L(x,y,x+w,floor,'#136f95',4)+(m?L(x,y,x-w,floor,'#136f95',4):'')+T(255,210,`r=${r} · h=${H} · образующая ${f(Math.hypot(r,H))}`,22),`Радиус ${r}; высота ${H}; образующая ${f(Math.hypot(r,H))}; диаметр ${2*r}.`);
});
M.spherePlaneCoord11=h=>miniModel(h,[['spx','Центр x₀',3,-12,12],['spy','Центр y₀',4,-12,12],['spz','Центр z₀',0,-12,12],['spr','Радиус',5,1,12],['spa','A',3,-12,12],['spb','B',4,-12,12],['spc','C',0,-12,12],['spd','D',0,-30,30]],(x,y,z,r,a,b,c,D)=>{
 const u=a*x+b*y+c*z+D,v=a*a+b*b+c*c;
 if(!v)throw Error('A, B и C не могут одновременно быть нулями: у плоскости нужна ненулевая нормаль.');
 const delta=v*r*r-u*u,dist=Math.abs(u)/Math.sqrt(v), px=255+Math.min(180,75*dist/r),ch=delta>0?75*Math.sqrt(delta/v)/r:0;
 const result=delta>0?'окружность радиуса '+f(Math.sqrt(delta/v)):delta===0?'касание, одна общая точка':'нет общих точек';
 return V(C(255,103,75,'#e4f5fc')+L(px,15,px,191,'#ab5325',3)+(ch?L(px,103-ch,px,103+ch,'#147250',6):delta===0?C(px,103,5,'#147250'):'')+C(255,103,5,'#103c59')+T(255,223,'d '+(Number.isInteger(dist)?'= ':'')+f(dist)+' · '+result,19),`d = |${u}|/√${v}`+(Number.isInteger(dist)?` = ${dist}`:` ${f(dist)}`)+`; ${result}.`);
});
})();
(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#153a53">${safe(s)}</text>`;
const L=(x,y,a,b,c='#426b80',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
M.fixPolygon7=h=>miniModel(h,[['fp1','Частота при x=1',3,0,10],['fp2','Частота при x=2',0,0,10],['fp3','Частота при x=3',1,0,10],['fp4','Частота при x=4',4,0,10]],(...a)=>{
 const mx=Math.max(...a,1), px=i=>75+112*i,py=v=>178-140*v/mx;
 const graph='<polyline points="'+a.map((v,i)=>px(i)+','+py(v)).join(' ')+'" fill="none" stroke="#168566" stroke-width="4"/>';
 const b=a.filter(Boolean), bad=b.some((v,i)=>v!==a[i]||a.indexOf(0)<i);
 return V(L(40,178,478,178)+graph+a.map((v,i)=>T(px(i),205,i+1)+`<circle cx="${px(i)}" cy="${py(v)}" r="7" fill="#136f95"/>`+T(px(i),py(v)-12,v)).join(''),
 'Верные точки: '+a.map((v,i)=>'('+(i+1)+';'+v+')').join(', ')+'. '+(a.includes(0)?'Удалять нулевые позиции и сдвигать x нельзя.':'Частоты не равны нулю.')+' Всего '+a.reduce((x,y)=>x+y,0)+'.');
});
M.fixTriangles7=h=>miniModel(h,[['ftA','Положение угла',1,0,1,['При A и D','При B и E']]],mode=>{
 const draw=(x,labels)=>`<path d="M ${x} 137 l 65 -85 l 80 85 Z" fill="#ecf7fb" stroke="#2d6a89" stroke-width="3"/>`+T(x-11,154,labels[0])+T(x+65,42,labels[1])+T(x+151,153,labels[2])+L(x+28,88,x+43,100,'#138468',4)+L(x+61,130,x+61,143,'#ab5325',4)+`<circle cx="${mode?x+65:x}" cy="${mode?52:137}" r="8" fill="#fbbb73"/>`;
 return V(draw(66,['A','B','C'])+draw(301,['D','E','F'])+T(255,203,mode?'Угол не между данными сторонами':'Угол между данными сторонами',22),mode?'∠B и ∠E не заключены между указанными сторонами. Первый признак не применяем.':'∠A и ∠D лежат между указанными сторонами. Первый признак выполняется.');
});
M.fixRadical11=h=>miniModel(h,[['fxA','a под корнем',2,-9,9],['fxB','Правая часть b',-1,-8,8]],(a,b)=>{
 const X=z=>70+350*(z+(a))/(Math.max(1,b*b));const same=b===0;
 return V(L(55,122,460,122)+(b>=0?L(70,122,X(b*b-a),122,'#147250',8):'')+(b>=0?`<circle cx="70" cy="122" r="7" fill="#147250"/>`+T(70,156,-a):'')+(b>0?`<circle cx="420" cy="122" r="7" fill="#147250"/>`+T(420,156,b*b-a):'')+T(255,51,`√(x + (${a})) ≤ ${b}`,23),
 b<0?'∅: слева корень неотрицателен, справа отрицательное число.':same?`{${-a}}: корень должен быть нулём.`:`[${-a}; ${b*b-a}]: учитываем ОДЗ и квадрат неотрицательного b.`);
});
M.fixPlane11=h=>miniModel(h,[['fzZ','Координата z точки',-3,-12,12],['fzX','Горизонтальная составляющая вектора',4,-12,12],['fzY','Вертикальная составляющая вектора',3,-12,12],['fzM','Режим',0,0,1,['Расстояние','Угол']]],(z,x,y,m)=>{
 if(m&&!x&&!y)throw Error('Нулевой вектор не задаёт направление прямой.');
 const p=z*6, u=Math.abs(x),v=Math.abs(y),nx=9*u,ny=9*v;
 return V(L(50,130,462,130)+(!m?L(255,130,255,130-p,'#08704d',3)+T(274,124-p,'M')+T(255,209,`|z| = ${Math.abs(z)}`,24):L(165,130,165+nx,130-ny,'#166b91',4)+L(165+nx,130,165+nx,130-ny,'#a65527',3)+T(255,211,`sin α = ${v}/√${u*u+v*v}`,22)),
 !m?`d=|${z}|=${Math.abs(z)}. Знак уравнения плоскости не влияет на расстояние.`:`sin α = ${v}/√${u*u+v*v}. Берём вертикальную составляющую: она напротив угла к плоскости.`);
});
})();

(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,n=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#153a53">${safe(s)}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#426b80" rx="5"/>`;
const L=(x,y,a,b,c='#426b80',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const C=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#426b80"/>`;
const V=(svg,text)=>({view:'0 0 510 235',svg,text});
const g=(n)=>Number.isInteger(n)?String(n):'≈ '+Number(n.toFixed(4)).toString().replace('.',',');
M.identityDetect6=h=>miniModel(h,[['itK','Общий множитель k',-2,-9,9],['itB','b в скобках',-3,-9,9],['itC','Коэффициент c снаружи',5,-9,9],['itA','Предложенный коэффициент a',4,-18,18],['itD','Предложенный свободный член d',6,-81,81],['itX','Пробное x',0,-12,12]],(k,b,c,a,d,x)=>{
 const A=k+c,D=k*b,l=A*x+D,r=a*x+d,same=A===a&&D===d;
 return V(R(37,38,208,127,'#dbf3fa')+R(265,38,208,127,'#faecd8')+T(141,70,'Раскрыли скобки',20)+T(369,70,'Предложенная запись',20)+T(141,113,`a = ${A}, d = ${D}`,24)+T(369,113,`a = ${a}, d = ${d}`,24)+T(255,207,`При x=${x}: ${l} ${l===r?'=':'≠'} ${r}`,25),same?'Тождество: оба коэффициента совпали.':l===r?`При x=${x} значения совпали, но коэффициенты отличаются. Это не тождество.`:`Контрпример: при x=${x} получаем ${l} и ${r}. Это не тождество.`);
});
M.mixedIdentities7=h=>miniModel(h,[['miA','a',3,-9,9],['miB','b',2,-9,9],['miN','Степень двух скобок',0,0,1,['Квадрат','Куб']],['miS','Операция между скобками',0,0,1,['Вычитание','Сложение']]],(a,b,n,s)=>{
 const x=n?[a**3,3*a*a*b,3*a*b*b,b**3]:[a*a,2*a*b,b*b],y=x.map((v,i)=>v*(i%2?-1:1)),f=s?1:-1;
 const c=x.map((v,i)=>v+f*y[i]);const labels=n?['a³','a²b','ab²','b³']:['a²','ab','b²'];
 let graph=T(255,28,`(a+b)^${n+2} ${s?'+':'−'} (a−b)^${n+2}`,22)+T(85,91,'Первая')+T(85,125,'Вторая')+T(85,163,'Итог');
 c.forEach((v,i)=>{const x0=174+i*91;graph+=T(x0,61,labels[i],20)+T(x0,91,x[i])+T(x0,125,(f>0?'+ ':'− ')+'('+y[i]+')')+R(x0-35,138,70,37,v?'#d3f3e6':'#f4eee3')+T(x0,163,v,23);});
 const total=c.reduce((a,b)=>a+b,0);
 return V(graph+T(255,214,`Значение: ${total}`,25),`Значение: ${total}. Сравни строки: при вычитании меняются знаки всех членов второй скобки.`);
});
M.triangleAngleCases7=h=>miniModel(h,[['tcA','Угол A, °',39,1,179],['tcB','Угол B, °',68,1,179],['tcM','Искомый угол при C',0,0,1,['Внутренний','Внешний']],['tcP','Прогноз, °','',0,180]],(a,b,m,p)=>{
 const c=180-a-b;if(c<=0)throw Error('Треугольник невозможен: A+B должно быть строго меньше 180°.');
 const k=Math.PI/180, r=Math.sin(b*k)/Math.sin(c*k),cx=r*Math.cos(a*k),cy=r*Math.sin(a*k);
 const min=Math.min(0,1,cx*1.21),max=Math.max(0,1,cx*1.21),s=Math.min(390/(max-min),132/(cy*1.21)),x=z=>64+(z-min)*s,y=z=>174-z*s;
 const ans=m?a+b:c;
 const shape=L(x(0),y(0),x(1),y(0))+L(x(1),y(0),x(cx),y(cy))+L(x(0),y(0),x(cx),y(cy))+(m?L(x(cx),y(cy),x(cx*1.21),y(cy*1.21),'#ae5430',3):'');
 const graph=shape+T(x(0),190,'A',17)+T(x(1),190,'B',17)+T(x(cx)+12,y(cy)+8,'C',17);
 if(p===null)return {svg:graph+T(255,222,`A = ${a}° · B = ${b}° · ${m?'Внешний':'Внутренний'} при C: ?`,21),text:'Введи свой прогноз и проверь его кнопкой или клавишей Enter.'};
 return {svg:graph+T(255,222,`Внутренний C: ${c}° · внешний: ${a+b}°`,23),ok:p===ans,text:(p===ans?'Прогноз верен. ':'Прогноз не совпал. ')+(m?`Внешний = A+B = ${ans}°.`:`C = 180°−(A+B) = ${ans}°.`)};
},'tcP');
M.lineDirections11=h=>miniModel(h,[['ldA','u₁',1,-6,6],['ldB','u₂',0,-6,6],['ldC','u₃',0,-6,6],['ldD','v₁',0,-6,6],['ldE','v₂',1,-6,6],['ldF','v₃',0,-6,6],['ldH','Смещение второй прямой по z',1,-6,6]],(a,b,c,d,e,f,z)=>{
 if(!(a||b||c)||!(d||e||f))throw Error('Оба направляющих вектора должны быть ненулевыми.');
 const X=b*f-c*e,Y=c*d-a*f,Z=a*e-b*d, dot=a*d+b*e+c*f,par=!(X||Y||Z),triple=z*Z;
 const pos=par?(z!==0&&(a!==0||b!==0)?'разные параллельные':'совпадают'):triple?'скрещиваются':'пересекаются';
 return V(R(48,36,182,61,'#d5f0fc')+R(280,36,182,61,'#d8f1e5')+T(139,72,`u = (${a}; ${b}; ${c})`,22)+T(371,72,`v = (${d}; ${e}; ${f})`,22)+T(255,143,`u·v = ${dot} · смешанное = ${triple}`,22)+T(255,202,pos,27),
 `u·v = ${dot}. ${dot===0?'Направления ортогональны. ':''}Прямые: ${pos}.`+(par?' Векторное произведение нулевое.':` Смешанное произведение z·(u₁v₂−u₂v₁) = ${triple}.`));
});
M.netAndSection11=h=>miniModel(h,[['nsR','Радиус основания или шара',3,1,10],['nsH','Высота цилиндра или конуса',4,1,12],['nsT','Тело',0,0,2,['Цилиндр','Конус','Шар / сфера']],['nsM','Операция',0,0,1,['Сечение внутри тела','Развёртка поверхности']]],(r,h,t,m)=>{
 const radius=t===1?r/2:r,l=Math.hypot(r,h);
 if(!m){return V(C(255,105,72,'#d7f4e6')+L(255,105,327,105)+T(287,93,radius)+T(255,211,t===2?'Шар: круг · у сферы только окружность':'Горизонтальное сечение тела: круг',21),`Радиус ${radius}.`+(t===2?' Сечение шара через центр — круг. Сечение сферы — окружность.':' Сечение на половине высоты — круг.'))}
 if(t===2)return V(C(255,99,68,'#e0f3fc')+T(255,203,'Точной плоской развёртки нет',24),'Сферу нельзя развернуть на плоскость без растяжения или разрывов.');
 if(t===0)return V(R(112,68,286,95,'#d8eef9')+C(65,115,34,'#ddf4e8')+C(445,115,34,'#ddf4e8')+T(255,55,`Длина 2πr = ${2*r}π`,21)+T(255,121,`Высота ${h}`,22)+T(255,210,'Прямоугольник и два основания',22),`Полная развёртка цилиндра: прямоугольник ${2*r}π × ${h} и два круга радиуса ${r}.`);
 const a=2*Math.PI*r/l, cx=214,cy=109, sr=85,x=cx+sr*Math.cos(a-Math.PI/2),y=cy+sr*Math.sin(a-Math.PI/2);
 const fan=`<path d="M ${cx} ${cy} L ${cx} ${cy-sr} A ${sr} ${sr} 0 ${a>Math.PI?1:0} 1 ${x} ${y} Z" fill="#d7edf8" stroke="#426b80"/>`;
 return V(fan+C(398,110,38,'#dff2e8')+T(397,116,'r='+r)+T(255,221,'Сектор и основание',22),`Полная развёртка конуса: сектор радиуса ${g(l)} и круг радиуса ${r}. Дуга сектора равна ${2*r}π.`);
});
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const E=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const T=(x,y,s,n=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" fill="#16374e">${E(s)}</text>`;
const L=(x,y,u,v,c='#245e7e',w=3)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" />`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${c}" />`;
const V=(svg,text)=>({svg,text,view:'0 0 510 235'});
M.angleErrorLab7=h=>miniModel(h,[['aeA','A, °',35,1,178],['aeB','B, °',55,1,178],['aeRule','Запись ученика',0,0,2,['Внешний = C','Внешний = 180° − A','Внешний = A + B']]],(a,b,i)=>{
 const e=a+b,c=180-e;
 if(c<=0)throw Error('Треугольник невозможен: сумма A и B должна быть меньше 180°.');
 const given=[c,180-a,e][i], desc=['C','180° − A','A + B'][i], valid=i===2;
 let text=valid?'Верный способ: внешний угол равен сумме двух несмежных.':given===e?(i===0?'Число совпало случайно: внешний равен внутреннему только при C = 90°.':'Число совпало случайно: в этой конфигурации A = C. Смежный с внешним угол — C, а не A.'):'Способ неверный. Поменяй B и пересчитай: внешний и прилежащий внутренний в сумме дают 180°.';
 const x=55+c*2.2, z=a*Math.PI/180, r=Math.sin(b*Math.PI/180)/Math.sin(c*Math.PI/180), cx=r*Math.cos(z),cy=r*Math.sin(z), lo=Math.min(0,cx*1.4),hi=Math.max(1,cx*1.4),s=Math.min(350/(hi-lo),79/(cy*1.4)), gx=u=>55+(u-lo)*s, gy=v=>139-v*s;
 const triangle=L(gx(0),gy(0),gx(1),gy(0))+L(gx(1),gy(0),gx(cx),gy(cy))+L(gx(0),gy(0),gx(cx),gy(cy))+L(gx(cx),gy(cy),gx(cx*1.34),gy(cy*1.34),'#a34221')+T(gx(0),158,'A',15)+T(gx(1),158,'B',15)+T(gx(cx)+10,gy(cy)+15,'C',15);
 return {...V(T(255,22,`Запись: ${desc} = ${given}° · верный угол: ${e}°`,18)+triangle+L(55,182,x,182,'#278294',15)+L(x,182,451,182,'#c46338',15)+T((55+x)/2,213,`C: ${c}°`,16)+T((x+451)/2,213,`Внешний: ${e}°`,16),text),ok:valid};
});
M.expCompare11=h=>miniModel(h,[['ecN','Числитель основания',1,1,4],['ecD','Знаменатель основания',2,1,4],['ecU','Левый показатель u',-2,-3,3],['ecV','Правый показатель v',1,-3,3],['ecS','Прогноз: сравни aᵘ и aᵛ',0,0,3,['Не выбран','Меньше','Равно','Больше']]],(n,d,u,v,choice)=>{
 if(n===d)throw Error('Основание 1 не подходит для показательной функции в школьном определении: график был бы постоянным. Выбери разные числитель и знаменатель.');
 const gt=(n>d), sign=Math.sign((u-v)*(n-d)), mark=['<','=','>'][sign+1], a=n/d, max=Math.max(a**3,a**-3),xp=x=>65+(x+3)*65,yp=y=>197-150*y/max;
 const pts=Array.from({length:81},(_,i)=>{let x=-3+i*6/80;return xp(x)+','+yp(a**x)}).join(' ');
 const f=(n)=>n.toLocaleString('ru-RU',{maximumFractionDigits:4});
 if(!choice)return V(T(255,99,`Сравни степени основания ${n}/${d}`,24)+T(255,146,`u = ${u}, v = ${v}`,24),'Выбери свой прогноз, чтобы открыть график.');
 const result=u===v?'Показатели равны, поэтому и значения равны.':gt?'Основание больше 1, функция возрастает: порядок сохраняется.':'Основание между 0 и 1, функция убывает: порядок меняется.';
 return {...V(T(255,23,`a = ${n}/${d} · aᵘ ${mark} aᵛ`,21)+L(46,197,471,197)+L(xp(0),203,xp(0),39)+T(474,186,'x',14)+T(xp(0)+13,45,'y',14)+`<polyline points="${pts}" fill="none" stroke="#167a6a" stroke-width="3" />`+[u,v].map((x,i)=>`<circle cx="${xp(x)}" cy="${yp(a**x)}" r="${i?5:8}" fill="${i?'#a34221':'#164f79'}"/>`).join('')+T(255,223,`u = ${u}: ${f(a**u)} · v = ${v}: ${f(a**v)}`,17),(choice===sign+2?'Прогноз верен. ':'Прогноз не совпал. ')+result),ok:choice===sign+2};
});
M.solidMeasures11=h=>miniModel(h,[['smBody','Тело',0,0,2,['Цилиндр','Конус','Шар']],['smR','Радиус r, см',3,1,9],['smH','Высота h, см (цилиндр и конус)',4,1,12],['smPart','Что измеряем?',0,0,2,['Поверхность целиком','Только боковая стенка','Объём']]],(body,r,h,part)=>{
 if(body===2&&part===1)throw Error('У шара нет выделенной боковой стенки. Выбери площадь всей поверхности или объём.');
 const l=Math.hypot(r,h), units=part===2?'см³':'см²';
 const area=body===0?(part===0?2*r*h+2*r*r:2*r*h):body===1?(part===0?r*l+r*r:r*l):4*r*r;
 const value=part!==2?area:body===0?r*r*h:body===1?r*r*h/3:4*r**3/3;
 const formula=part===2?['πr²h','πr²h/3','4πr³/3'][body]:body===0?(part===0?'2πrh + 2πr²':'2πrh'):body===1?(part===0?'πrℓ + πr²':'πrℓ'):'4πr²';
 const val=(v)=>Number(v.toFixed(2)).toString().replace('.',',');
 const image=body===2?'<circle cx="140" cy="112" r="62" fill="#e3f3f9" stroke="#245e7e" stroke-width="3"/>'+L(140,112,202,112,'#ac4a26')+T(174,102,'r'):
  body===1?`<ellipse cx="139" cy="167" rx="63" ry="17" fill="#e3f3f9" stroke="#245e7e" stroke-width="3"/>`+L(76,167,139,55)+L(139,55,202,167)+L(139,55,139,167,'#ac4a26')+T(126,119,'h')+T(189,119,'ℓ')+T(168,162,'r'):
  '<path d="M76 64 V164 A63 17 0 0 0 202 164 V64" fill="#e3f3f9" stroke="#245e7e" stroke-width="3"/><ellipse cx="139" cy="64" rx="63" ry="17" fill="#f2fafb" stroke="#245e7e" stroke-width="3"/>'+L(139,64,202,64,'#ac4a26')+T(173,55,'r')+T(219,113,'h');
 const label=part===2?'Кубические единицы':part===1?'Без оснований':'Закрытое тело';
 return V(image+R(247,46,220,133,'#e4f5eb')+T(357,74,label,18)+T(357,108,formula,25)+T(357,145,`${Number.isInteger(value)?'=':'≈'} ${val(value)}π ${units}`,21)+T(255,217,body===2?`r = ${r} см`:`r = ${r} см · h = ${h} см${body===1?' · ℓ '+(Number.isInteger(l)?'=':'≈')+' '+val(l)+' см':''}`,16),part===2?'Объём измеряем в см³; высота перпендикулярна основанию.':body===1?'Для боковой площади конуса нужна образующая ℓ, а не высота h.':'Площадь измеряем в см². Основания учитываем только по условию.');
});
})();

;(()=>{
const M=globalThis.SERIES_MODELS,E=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const T=(x,y,s,z=19)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#16334b">${E(s)}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${c}" />`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const gc=(a,b)=>b?gc(b,a%b):Math.abs(a);
const f=(a,b=1)=>{const d=gc(a,b);return b===d?String(a/d):`${a/d}/${b/d}`};
M.contextExpression6=h=>miniModel(h,[['cxType','Ситуация',0,0,2,['Целые бутылки','Объём в литрах','Изменение температуры']],['cxS','Запас или начальная температура',3,0,12],['cxN','Числитель x',1,-24,24],['cxD','Знаменатель x',2,1,12]],(mode,q,n,d)=>{
 const x=n/d, stock=mode!==2, valid=!stock||(x>=0&&x<=q&&(mode===1||n%d===0));
 const expression=stock?`${q} − (${f(n,d)})`:`${q} + (${f(n,d)})`;
 const v=f(q*d+(stock?-n:n),d),u=['бутылок','л','°C'][mode];
 const ii=mode===2?'Изменение бывает отрицательным, нулевым или положительным.':mode===1?`Отлить можно от 0 до ${q} л включительно.`:`Количество — только целое число от 0 до ${q}.`;
 const gauge=stock&&valid&&q>0?R(60,173,420,21,'#c5e8e5')+(x>0?R(60,173,420*x/q,21,'#dbac58'):''):'';
 const reason=valid?`Ответ в задаче: ${v} ${u}. ${ii}`:x<0?'Нельзя забрать отрицательное количество. '+ii:x>q?'Нельзя забрать больше запаса. '+ii:'Половина целой бутылки не считается целой бутылкой. '+ii;
 return V(T(270,38,expression+' = '+v,29)+R(33,67,474,64,valid?'#e1f4ef':'#fbe9e1')+T(270,107,valid?'Подходит условию':'Не подходит условию',23)+gauge+T(270,224,valid?`Результат: ${v} ${u}`:'Число не подходит задаче.',17),reason,valid);
});
M.storySteps6=h=>miniModel(h,[['stStory','Что считаем?',0,0,1,['Число наборов','Длину отрезка ленты']],['stF','Фиксированная часть: доставка (₸) или отдельный отрезок (м)',200,0,3000],['stP','Коэффициент: цена набора (₸) или число равных отрезков',100,1,2000],['stT','Общий чек (₸) или длина (м)',700,0,5000],['stX','Выбери смысл неизвестного x',0,0,3,['Не выбран','Количество наборов','Цена одного набора','Длина одного равного отрезка']],['stE','Выбери модель равенства',0,0,3,['Не выбрана','Фиксированная часть + коэффициент · x = итог','Коэффициент · x = итог','Фиксированная часть + x = коэффициент · итог']],['stN','Числитель твоего ответа',0,-10000,10000],['stD','Знаменатель твоего ответа',1,1,10000]],(type,fix,p,total,what,eq,n,d)=>{
 const unit=type?'м':'наборов', title=type?'Лента: постоянный отрезок и равные части':'Чек: доставка и наборы';
 const prompt=T(270,28,title,21)+R(40,57,138,55,'#f8e6bb')+R(183,57,317,55,'#d6edf2')+T(109,91,'Фикс. '+fix,19)+T(340,91,p+' · x',24)+T(270,142,'Итог: '+total+(type?' м':' ₸'),20);
 if(what!==(type?3:1))return V(prompt,'Сначала выбери неизвестное. '+(type?'Спрашивают длину одного равного отрезка, не число отрезков.':'Спрашивают количество наборов, а цена уже дана.'),false);
 if(eq!==1)return V(prompt,'В итог входят и постоянная часть, и произведение: коэффициент умножается на x.',false);
 const earned=total-fix, real=earned>=0&&(type?earned>0:earned%p===0), x=f(earned,p);
 const formula=`${fix} + ${p} · x = ${total}`;
 if(!real)return V(prompt+T(270,180,formula,22)+T(270,214,`Корень: ${x}. В условии не подходит.`,19),earned<0?'Итог меньше фиксированной части. Положительный результат невозможен.':type?'Нулевой отрезок здесь не подходит: у каждого отрезка положительная длина.':`Уравнение даёт ${x}, но количество наборов должно быть целым. Не округляй точный чек.`,false);
 const landed=fix*d+p*n, ok=landed===total*d;
 return V(prompt+T(270,177,formula,22)+T(270,213,`Подстановка: ${fix} + ${p} · (${f(n,d)}) = ${f(landed,d)}`,20),ok?`Подстановка верна. Ответ: ${type?x+" м":x+" (число наборов)"}; ${type?'длина положительна':'количество целое и неотрицательное'}.`:`Подстановка дала ${f(landed,d)}, а нужно ${total}. Вычти ${fix} из ${total} и раздели на ${p}.`,ok);
});
M.radicalCandidate11=h=>miniModel(h,[['raA','a в √(x+a)',4,-12,12],['raB','Правая часть b',-3,-12,12],['raP','Твой прогноз: сколько корней?',null,0,1]],(a,b,g)=>{
 const dom=-a, x=b*b-a, ok=b>=0, pos=x===dom?92:368;
 const sign=a===0?'':a>0?' + '+a:' − '+(-a);
 const axis=T(270,35,`√(x${sign}) = ${b} · ОДЗ: x ≥ ${dom}`,23)+`<line x1="75" x2="476" y1="113" y2="113" stroke="#267878" stroke-width="5"/><circle cx="92" cy="113" r="7" fill="#267878"/>`+T(92,146,dom)+T(460,99,'x');
 if(g===null)return V(axis,'Сначала сравни знак правой части со знаком квадратного корня.');
 const mark=`<circle cx="${pos}" cy="113" r="9" fill="${ok?'#167b5a':'#b85025'}" />`+(x===dom?'':T(pos,146,x));
 const check=`После квадрата: x = ${x}. Подстановка: √${b*b} = ${Math.abs(b)} ${ok?'=':'≠'} ${b}.`;
 return V(axis+mark+T(270,182,check,19)+T(270,221,ok?'Одно решение':'Лишний кандидат: решений нет',21),(g===Number(ok)?'Прогноз верен. ':'Прогноз не совпал. ')+check+(ok?' Кандидат подходит.':' Арифметический корень не может быть отрицательным.'),g===Number(ok));
},'raP');
M.fractionSteps5=h=>miniModel(h,[['fsDen','Части целого: знаменатель',6,2,12],['fsStart','Долей воды в начале',1,0,12],['fsAdd','Долей за одну доливку',2,1,6],['fsK','Число доливок',2,0,6]],(d,s,a,k)=>{
 const n=s+k*a, scale=450/Math.max(d,n),cuts=Array.from({length:Math.max(d,n)+1},(_,i)=>`<line x1="${45+i*scale}" x2="${45+i*scale}" y1="79" y2="122" stroke="#32536a" opacity="${i%d===0?1:0.4}"/>`).join('');
 const bar=R(45,79,Math.max(d,n)*scale,43,'#f0f5f7')+(s?R(45,79,s*scale,43,'#008d88'):'')+Array.from({length:k},(_,i)=>R(45+(s+i*a)*scale,79,a*scale,43,i%2?'#adc8e7':'#edc46d')).join('');
 const seq=Array.from({length:k+1},(_,i)=>f(s+i*a,d)).join(' → ');
 return V(T(270,38,`Старт ${f(s,d)} л · Одна доливка ${f(a,d)} л`,23)+bar+cuts+T(270,162,seq,k>4?16:21)+T(270,216,`№${k+1}: ${s}/${d} + ${k} · ${a}/${d} = ${f(n,d)} л`,23),`Измерение №${k+1} соответствует ${k} доливкам. Всего ${f(n,d)} л; первое измерение было ещё до первой доливки.`);
});
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const t=(x,y,s,size=20)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="#173549">${esc(s)}</text>`;
const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${c}"/>`;
const T=(svg,text,ok)=>({svg,text,view:'0 0 540 245',ok});
const fmt=(n,d=1)=>ratText(rat(BigInt(n),BigInt(d))).replace('-','−');
M.valueAndDomain6=h=>miniModel(h,[['vdB','Число a в числителе x+a',2,-10,10],['vdC','Число b в знаменателе x−b',3,-10,10],['vdN','Числитель x',1,-24,24],['vdD','Знаменатель x',2,1,12]],(a,b,n,d)=>{
 const p=n+a*d,q=n-b*d;
 const num='x '+(a<0?'− ':'+ ')+Math.abs(a), den='x '+(b<0?'+ ':'− ')+Math.abs(b);
 const flow=t(270,34,'x = '+fmt(n,d)+' · запрет x = '+fmt(b),22)+box(36,65,218,94,'#d9f3ed')+box(285,65,218,94,q?'#dcecf8':'#ffe4d8')+t(145,94,'Числитель: '+num)+t(394,94,'Знаменатель: '+den)+t(145,136,fmt(p,d),28)+t(394,136,fmt(q,d),28);
 if(!q)return T(flow+t(270,207,'Значение не определено',24),'Запрещённая подстановка: знаменатель равен нулю. Даже 0/0 не определено.',false);
 const text=fmt(p,q);return T(flow+t(270,207,'Значение = '+text,24),p?'Знаменатель ненулевой. Подстановка допустима; после деления: '+text+'.':'Числитель нулевой, знаменатель нет: значение действительно равно 0.',true);
});
M.orderedSample7=h=>{
 const values=[6,3,6,2,5,4];
 h.innerHTML='<div class="row"><button type="button" id="sampleLeft">← Сдвинуть окно</button><button type="button" id="sampleRight">Сдвинуть окно →</button><button type="button" id="sampleRandom">Случайные три позиции</button></div><div class="svgframe"><svg id="modelSvg" viewBox="0 0 540 245" role="img"></svg></div><p id="modelOut" class="clue status" role="status"></p>';
 const by=i=>h.querySelector('#'+i);let start=0;
 function show(ids,random){
  const items=ids.map(i=>values[i]), sorted=[...items].sort((a,b)=>a-b);
  const legend='Совокупность: 6 · выборка: 3 · Число различных значений: '+new Set(items).size;
  const state=(random?'Случайный отбор без возвращения. ':'Три соседние позиции определены заранее. ')+legend+'. Ряд: '+sorted.join(', ')+'. Повторы сохранены.';
  const svg= t(270,27,'Совокупность: все шесть позиций')+values.map((v,i)=>box(22+84*i,52,69,58,ids.includes(i)?'#a9ddcd':'#eaf1f2')+t(57+i*84,88,v,24)+t(57+i*84,127,'№'+(i+1),15)).join('')+t(270,163,'Выборка: '+items.join(', '),22)+t(270,210,'Вариационный ряд: '+sorted.join(', '),22);
  by('modelSvg').innerHTML=svg;by('modelSvg').setAttribute('aria-label',state);by('modelOut').textContent=state;
 }
 function ordered(){show([start,start+1,start+2],false)}
 by('sampleLeft').onclick=()=>{start=(start+3)%4;ordered()};
 by('sampleRight').onclick=()=>{start=(start+1)%4;ordered()};
 by('sampleRandom').onclick=()=>{const indices=[0,1,2,3,4,5];for(let i=0;i<3;i++){const j=i+Math.floor(Math.random()*(indices.length-i));[indices[i],indices[j]]=[indices[j],indices[i]]} show(indices.slice(0,3).sort((a,b)=>a-b),true)};
 ordered();
};
M.radicalSystem11=h=>miniModel(h,[['rsA','a в √(x+y)=a',3,-8,8],['rsB','b в √(x−y)=b',1,-8,8],['rsP','Прогноз: число решений (0 или 1)',null,0,1]],(a,b,g)=>{
 const u=a*a,v=b*b,correct=a>=0&&b>=0, xf=fmt(u+v,2),yf=fmt(u-v,2),lim=Math.max(4,u,v),S=166/lim,x=109+u*S,y=199-v*S;
 const lines=t(270,34,`√u = ${a} · √v = ${b}; u = x+y, v = x−y`,22)+`<path d="M109 33V199H284" fill="none" stroke="#1b4860" stroke-width="3"/>`+t(280,220,'u',17)+t(91,47,'v',17);
 if(g===null)return T(lines+t(389,120,'Сначала прогноз',22),'Оба квадратных корня неотрицательны. Введи 0 или 1.');
 const svg=lines+`<path d="M${x} 199V${y}H109" stroke="#9b621a" fill="none" stroke-dasharray="5 4" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="${correct?'#007c69':'#ac411c'}"/>`+box(294,70,212,99,correct?'#d8f1e8':'#ffe8de')+t(400,98,`u = ${u}, v = ${v}`,20)+t(400,133,`x = ${xf}, y = ${yf}`,20)+t(400,209,correct?'Кандидат подходит':'Кандидат не подходит',18);
 return T(svg,(g===Number(correct)?'Прогноз верен. ':'Прогноз не совпал. ')+`Подстановка: √${u} = ${Math.abs(a)} и √${v} = ${Math.abs(b)}. `+(correct?`Одна пара: (${xf}; ${yf}).`:'Отрицательная правая часть не может равняться квадратному корню: решений нет.'),g===Number(correct));
},'rsP');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const e=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const tx=(x,y,s,z=19)=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="middle" fill="#16374e">${e(s)}</text>`;
const line=(a,b,c,d,s='#31586d',w=2)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}"/>`;
const dot=(x,y,r=5,c='#057a6a')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}"/>`;
const V=(svg,text,ok=true)=>({svg,text,ok,view:'0 0 540 245'});
const f=(a,b=1)=>ratText(rat(BigInt(a),BigInt(b))).replace('-','−');
M.compareGraphs7=h=>miniModel(h,[['cgK','Множитель k для k/x',2,-6,6],['cgA','Множитель a для ax² и ax³',2,-6,6],['cgX','Проверяемое x',0,-4,4],['cgM','Что рисовать?',0,0,3,['Все три графика','Только k/x','Только ax²','Только ax³']]],(k,a,x,mode)=>{
 if(!k||!a)throw Error('Задай ненулевые коэффициенты k и a, чтобы не заменить графики вырожденными случаями.');
 const X=t=>172+34*t,Y=t=>120-9*t, cs=['#007c68','#b55318','#335bb0'];
 const curves=[p=>k/p,p=>a*p*p,p=>a*p*p*p];
 const clip='<clipPath id="cgClip"><rect x="36" y="30" width="272" height="180"/></clipPath>';
 const axes=line(36,120,308,120)+line(172,30,172,210)+tx(313,116,'x',13)+tx(178,35,'y',13)+[-4,-2,0,2,4].map(t=>line(X(t),117,X(t),123)+tx(X(t),230,t,13)).join('');
 function path(j,l,h){return `<polyline fill="none" stroke="${cs[j]}" stroke-width="2.5" points="${Array.from({length:101},(_,i)=>{const t=l+(h-l)*i/100;return X(t)+','+Y(curves[j](t))}).join(' ')}"/>`}
 const visible=j=>!mode||mode===j+1;
 const plots=(visible(0)?path(0,-4,-0.01)+path(0,0.01,4):'')+(visible(1)?path(1,-4,4):'')+(visible(2)?path(2,-4,4):'');
 const marker=curves.map((fn,i)=>visible(i)&&(i||x!==0)?dot(X(x),Y(fn(x)),5,cs[i]):'').join('');
 const a1=x===0?'не определено':f(k,x);
 const l2=`ax² = ${a*x*x}`,l3=`ax³ = ${a*x*x*x}`;
 const info=visible(0)?`k/x при x=${x}: ${a1}. Ветви: ${k>0?'I и III':'II и IV'}.`:`При x=${x}: ${mode===2?l2:l3}. При x=0 значение равно 0.`;
 return V(clip+axes+`<g clip-path="url(#cgClip)">${plots+marker}</g>`+r(322,40,207,161,'#e8f5f1')+tx(424,70,'x = '+x,21)+tx(424,105,'k/x: '+a1,15)+tx(424,140,l2,17)+tx(424,173,l3,17),info);
});
M.triangleProofData7=h=>miniModel(h,[['tgData','Набор данных',0,0,3,['Сторона и прилежащие углы','Три стороны','Три угла','Две стороны и неприлежащий угол']],['tgGuess','Достаточно данных?',null,0,1]],(kind,guess)=>{
 const title=['Одна точка пересечения двух лучей','Две зеркальные точки пересечения окружностей','Те же углы, разные длины','Две точки на одном луче'][kind], yes=kind<2;
 const A=[155,175],B=[380,175],C=[242,75],Cr=[242,275];
 const L=(p,q,c,w)=>line(...p,...q,c,w);
 let svg=tx(270,25,title,18)+L(A,B,'#213e58',3)+tx(148,199,'A',16)+tx(391,198,'B',16);
 let info='';
 if(kind===0){
  svg+=L(A,[266,47],'#007a66',3)+L(B,[212,53],'#ac5229',3)+dot(...C)+tx(251,62,'C',15);
  info='Совместили сторону AB. Лучи, заданные прилежащими углами, однозначно задают C. Это второй признак.';
 }else if(kind===1){
  // Coordinate corners chosen so equal construction radii meet at C and its reflection.
  const a=[200,121],b=[340,121],c=[260,55],d=[260,187],ra=Math.hypot(60,66),rb=Math.hypot(80,66);
  svg=tx(270,23,title,18)+`<g fill="none" stroke-dasharray="4 4"><circle cx="200" cy="121" r="${ra}" stroke="#168070"/><circle cx="340" cy="121" r="${rb}" stroke="#b34f2c"/></g>`+L(a,b)+L(a,c)+L(b,c)+L(a,d)+L(b,d)+dot(...c)+dot(...d)+tx(191,121,'A',15)+tx(350,121,'B',15)+tx(278,53,'C',15)+tx(279,186,'C′',15);
  info='Две точки пересечения зеркальны относительно AB. Отражение сохраняет длины: треугольники равны. Это третий признак.';
 }else if(kind===2){
  const tri=(x,y,s)=>`<polygon points="${x},${y} ${x+s},${y} ${x+.35*s},${y-.58*s}" fill="#cfece9" stroke="#007a66" stroke-width="3"/>`;
  svg=tx(270,30,title,18)+tri(77,178,112)+tri(258,178,210)+tx(133,211,'меньше')+tx(363,211,'больше');
  info='Треугольники подобны, но при разных длинах соответствующих сторон не равны.';
 }else{
  const A0=[70,179],B0=[274,179],rad=136,ang=Math.PI/6,d=204*Math.cos(ang),h=Math.sqrt(rad*rad-(204*Math.sin(ang))**2);
  const P=[A0[0]+(d-h)*Math.cos(ang),A0[1]-(d-h)*Math.sin(ang)],Q=[A0[0]+(d+h)*Math.cos(ang),A0[1]-(d+h)*Math.sin(ang)];
  svg=tx(270,27,title,18)+`<defs><clipPath id="tgClip"><rect x="10" y="42" width="510" height="187"/></clipPath></defs><circle cx="${B0[0]}" cy="${B0[1]}" r="${rad}" fill="none" stroke="#aa5e34" stroke-dasharray="5 4" clip-path="url(#tgClip)"/>`+L(A0,B0)+L(A0,[370,6],'#007868',2)+L(P,B0)+L(Q,B0)+dot(...P)+dot(...Q)+tx(61,204,'A',16)+tx(284,204,'B',16)+tx(P[0]-13,P[1]-8,'C₁',15)+tx(Q[0]+12,Q[1]-8,'C₂',15);
  info='При AB=6, ∠A=30° и BC=4 луч пересекает окружность дважды; AC₁ и AC₂ различны. Этот набор данных не гарантирует равенство.';
 }
 return V(svg,guess===null?'Введи прогноз: 1 — достаточно, 0 — недостаточно.':(Boolean(guess)===yes?'Прогноз верен. ':'Прогноз не совпал. ')+info,guess===null||Boolean(guess)===yes);
},'tgGuess');
M.powerIntegralStep11=h=>miniModel(h,[['piN','Числитель показателя p',-1,-6,6],['piD','Знаменатель показателя p',1,1,6],['piX','Точка x>0',2,1,6],['piGuess','Выбери правило: 1 — степенная формула, 0 — логарифм',null,0,1]],(n,d,x,g)=>{
 const log=n===-d,j=n+d,k=f(d,j||d),pp=f(n,d),P=f(j,d),value=x**(n/d),F=log?Math.log(x):d/j*x**(j/d);
 const val=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:4});
 const eq0=log?'F(x) = ln x + C':`F(x) = (${k})·x^(${P}) + C`;
 const head=tx(270,40,`p = ${pp}; p+1 = ${P}`,25)+r(35,63,470,88,log?'#ffeee5':'#e1f2eb');
 if(g===null)return V(head+tx(270,111,'Какую формулу выбрать?',24),'Если p+1=0, делить на p+1 нельзя.');
 const ck=g===Number(!log);
 const reason=log?'p+1=0: степенная формула неприменима. На x>0 производная ln x равна 1/x.':'При дифференцировании множитель p+1 сокращается, показатель становится p.';
 return V(head+tx(270,100,eq0,22)+tx(270,133,`F′(x) = x^(${pp})`,20)+tx(270,190,`При x=${x}, C=0: F ≈ ${val(F)}; F′ ≈ ${val(value)}`,17),(ck?'Прогноз верен. ':'Прогноз не совпал. ')+reason,ck);
},'piGuess');
M.linePlanePositions11=h=>miniModel(h,[['lpH','Высота плоскости h',2,-5,5],['lpZ','Высота начальной точки z₀',0,-6,6],['lpS','Вертикальная компонента v_z',1,-5,5]],(h,z,s)=>{
 const d=z-h, X=t=>258+22*t,Y=y=>123-13*y;
 const plane=line(40,Y(h),497,Y(h),'#2d80a2',5)+tx(460,Y(h)-9,'z = '+h,14);
 const clip='<clipPath id="lpClip"><rect x="38" y="29" width="462" height="175"/></clipPath>';
 const g=clip+plane+`<g clip-path="url(#lpClip)">${line(X(-12),Y(z-12*s),X(12),Y(z+12*s),'#a44f25',3)}${dot(X(0),Y(z),5,'#a44f25')}${s?dot(X(-d/s),Y(h),6):''}</g>`;
 const formula=`${s}·t + (${d}) = 0`;
 let out=s?`Одна общая точка: t = ${f(-d,s)}, P = (${f(-d,s)}; 0; ${h}).`:d?'Нет общих точек: прямая параллельна плоскости и не лежит в ней.':'Прямая лежит в плоскости: подходит любое t.';
 return V(g+tx(270,24,'x = t, y = 0, z = '+z+' + ('+s+')·t',20)+tx(270,225,formula,21),out);
});
})();

;(()=>{
const M=globalThis.SERIES_MODELS, esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const T=(x,y,s,z=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#183047">${esc(s)}</text>`;
const L=(x,y,a,b,c='#315565',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/>`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const f=(n,d=1)=>ratText(rat(BigInt(n),BigInt(d))).replace('-','−');
M.mixedTrade5=h=>miniModel(h,[['mmW','Первая целая часть',3,1,5],['mmN','Первые доли',1,0,8],['mmB','Вторая целая часть',1,0,4],['mmP','Вторые доли',3,0,8],['mmD','Знаменатель',4,2,9],['mmG','Прогноз: 1 — нужен размен, 0 — нет',null,0,1]],(w,n,b,p,d,g)=>{
 if(n>=d||p>=d)throw Error('Для смешанных чисел число долей должно быть меньше знаменателя.');
 if(w*d+n<b*d+p)throw Error('В этой модели уменьшаемое не меньше вычитаемого.');
 const title=T(270,32,`${w} ${n}/${d} − ${b} ${p}/${d}`,24);
 if(g===null)return V(title+T(270,126,'Хватит ли дробной части?',22),'Сравни числители дробных частей.');
 const borrow=n<p,result=w*d+n-b*d-p, total=w*d+n,cw=445/Math.max(total,d);
 const m=Math.floor(result/d),rem=result%d,plain=f(result,d),mixed=m&&rem?`${m} ${f(rem,d)}`:plain;
 const difference=plain===mixed?plain:`${plain} = ${mixed}`;
 return V(title+Array.from({length:total},(_,i)=>R(46+i*cw,84,cw-1,56,i<result?(i% d===0?'#9bd0c0':'#c2e7db'):'#edd1b5')).join('')+T(270,186,'Разность: '+difference,26),(g===Number(borrow)?'Прогноз верен. ':'Проверь сравнение долей. ')+(borrow?`Размен: ${w-1} целых и ${d+n}/${d}. `:'Долей хватает. ')+`Разность: ${difference}.`,g===Number(borrow));
},'mmG');
M.fractionTileMultiply5=h=>miniModel(h,[['mtA','Числитель первой стороны',3,1,12],['mtD','Знаменатель первой',2,1,8],['mtB','Числитель второй стороны',2,1,12],['mtE','Знаменатель второй',3,1,8],['mtP','Прогноз: 0 — меньше 1; 1 — равно; 2 — больше',null,0,2]],(a,d,b,e,p)=>{
 const w=Math.max(1,a/d),h=Math.max(1,b/e),S=Math.min(300,412/w,156/h),dx=S/d,dy=S/e;
 const x0=(540-w*S)/2,y0=47;
 const rect=(x,y,width,height,attr)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" ${attr}/>`;
 const title=T(270,26,`Ширина: ${a}/${d} · высота: ${b}/${e}`,21);
 const grid=rect(x0,y0,w*S,h*S,'fill="#f0f3f5"');
 const fill=rect(x0,y0,a*dx,b*dy,'data-tile-product="" fill="#8ad1ba"');
 let mesh='';
 for(let i=0;i<=Math.max(a,d);i++)mesh+=L(x0+i*dx,y0,x0+i*dx,y0+h*S,'#6d8793',.8);
 for(let j=0;j<=Math.max(b,e);j++)mesh+=L(x0,y0+j*dy,x0+w*S,y0+j*dy,'#6d8793',.8);
 const unit=rect(x0,y0,S,S,'data-tile-unit="" fill="none" stroke="#25394d" stroke-width="2" stroke-dasharray="5 2"');
 const edge=rect(x0,y0,a*dx,b*dy,'fill="none" stroke="#066f5f" stroke-width="2"');
 const legend=T(270,232,'Пунктир: 1 × 1 · зелёный: произведение',17);
 const label=`Единичный квадрат 1 на 1. Закрашенный прямоугольник: ширина ${a}/${d}, высота ${b}/${e}.`;
 const svg=title+grid+fill+mesh+edge+unit+legend;
 if(p===null)return {...V(svg,'Сравни закрашенную площадь с единичным квадратом. Сделай прогноз до вычисления.'),label};
 const k=Math.sign(a*b-d*e)+1,area=f(a*b,d*e);
 const equalArea=k===1?(a===d&&b===e?' Закрашен сам единичный квадрат.':' Форма другая, но площадь та же: удлинение одной стороны компенсируется уменьшением другой.'):'';
 return {...V(svg,(p===k?'Прогноз верен. ':'Сравни число клеток в двух фигурах. ')+`Площадь: ${area}. Закрашено ${a*b} клеток площадью 1/${d*e}, в единичном квадрате ${d*e} таких клеток. `+(k===1?'Множители взаимно обратные.':'')+equalArea,p===k),label:`${label} Площадь: ${area}.`};
},'mtP');
M.storyBuilder5=h=>miniModel(h,[['sbMode','Условие',0,0,1,['Дано всё, ищу часть','Дана часть, ищу всё']],['sbD','Знаменатель',5,2,8],['sbN','Числитель',3,1,8],['sbUnit','Предметов в одной доле',4,1,9],['sbP','Твой прогноз: сколько предметов в ответе?',null,0,90]],(m,d,n,u,p)=>{
 if(n>=d)throw Error('В этой задаче нужна правильная дробь: числитель меньше знаменателя.');
 const k=m?d*u:n*u,g=m?n*u:d*u,hd=T(270,40,`Дано: ${g}. Доля: ${n}/${d}. Ищем ${m?'весь набор':'часть набора'}.`,20);
 if(p===null)return V(hd+T(270,126,'Сформулируй вопрос своими словами',19),'Запиши условие, затем введи прогноз.');
 return V(hd+Array.from({length:d},(_,j)=>R(50+(440/d)*j,81,440/d-2,45,j<n?'#8ad1ba':'#e7efef')+T(50+440/d*(j+.5),111,u,16)).join('')+T(270,180,`Часть: ${n*u}; весь набор: ${d*u}`,22),(p===k?'Прогноз верен. ':'Сначала найди одну долю. ')+`Ответ ${k}. Обратное условие: дано ${k}, теперь ищем ${g}.`,p===k);
},'sbP');
M.signArithmetic6=h=>miniModel(h,[['saMode','Действие',0,0,1,['Умножение','Деление']],['saA','Первое число',-12,-20,20],['saB','Второе число',-3,-20,20],['saP','Прогноз: 0 минус, 1 ноль, 2 плюс',null,0,2]],(m,a,b,p)=>{
 if(m&&b===0)throw Error('Деление на ноль не определено.');
 const head=T(270,54,`${a} ${m?' : ':' × '} (${b})`,26);
 if(p===null)return V(head+T(270,143,'Определи знак',23),'Введи прогноз.');
 const k=Math.sign(a*b)+1,v=m?f(a,b):f(a*b);
 return V(head+T(270,137,'Результат: '+v,29),(p===k?'Прогноз верен. ':'Проверь знаки. ')+(a*b===0?'Нулевой результат.':k===2?'Одинаковые знаки.':'Разные знаки.')+(m?` Проверка: ${v} × (${b}) = ${a}.`:''),p===k);
},'saP');
M.parabolaCubic7=h=>miniModel(h,[['pcN','Функция',0,0,1,['Квадратная','Кубическая']],['pcA','Коэффициент a',2,-4,4],['pcX','Число x',2,1,3],['pcP','Прогноз: 0 — значения равны, 1 — противоположны',null,0,1]],(j,a,p,g)=>{
 if(!a)throw Error('Для задания коэффициент a ненулевой.');
 const n=j+2,m=Math.abs(a)*3**n,X=x=>270+x*62,Y=y=>125-y*84/m;
 const pts=Array.from({length:101},(_,i)=>{const x=-3+i*.06;return X(x)+','+Y(a*x**n)}).join(' ');
 const head=T(270,25,`y = ${a}x^${n}; сравни x=${p} и −${p}`,19);
 if(g===null)return V(head+T(270,124,'Как меняется знак?',24),'Сначала предскажи.');
 return V(head+L(75,Y(0),465,Y(0))+L(X(0),39,X(0),212)+`<polyline points="${pts}" stroke="#08796a" stroke-width="3" fill="none"/>`+T(270,229,`f(${-p}) = ${a*(-p)**n}; f(${p}) = ${a*p**n}`),(g===j?'Прогноз верен. ':'Подставь противоположные значения. ')+(j?'Симметрия относительно O.':'Симметрия относительно Oy.'),g===j);
},'pcP');
M.nthRootSigns11=h=>miniModel(h,[['nrN','Степень n',2,2,6],['nrA','Подкоренное выражение',16,-729,729],['nrP','Кандидат на корень',4,-9,9]],(n,a,p)=>{
 const title=T(270,37,`n=${n}; a=${a}; кандидат x=${p}`,24),defined=a>=0||n%2===1;
 if(!defined)return V(title+T(270,148,'Нет действительного значения',24),'Чётная степень неотрицательна: отрицательное подкоренное выражение недопустимо.',false);
 const ok=p**n===a&&(n%2||p>=0);
 return V(title+T(270,135,`(${p})^${n} = ${p**n}`,25),(ok?'Кандидат подходит. ':p**n===a?'Кандидат решает уравнение, но не является арифметическим корнем. ':'Степень кандидата не равна заданному числу. ')+(n%2?'Нечётный корень сохраняет знак.':'Арифметический корень чётной степени неотрицателен.'),!!ok);
});
M.angleSandwich7=h=>miniModel(h,[['asX','Угол первого треугольника',60,15,120],['asY','Угол второго треугольника',45,15,120],['asP','Прогноз: 1 — равны, 0 — нет',null,0,1]],(a,b,p)=>{
 const hex='°', title=T(270,37,`AB = DE = 6; AC = DF = 4. Углы: ${a}${hex} и ${b}${hex}`,19);
 if(p===null)return V(title+T(270,129,'Совместятся ли вторые лучи?',22),'Прогноз до наложения.');
 const P=[240,178],B=[384,178],C=t=>[240+96*Math.cos(t*Math.PI/180),178-96*Math.sin(t*Math.PI/180)];
 function poly(C,c){return L(...P,...C,c,3)+L(...C,...B,c,3)}
 const yes=a===b;
 return V(title+poly(C(a),'#107f6e')+poly(C(b),'#bd6336')+L(...P,...B)+T(240,201,'A/D')+T(384,201,'B/E'),(p===Number(yes)?'Прогноз верен. ':'Сравни лучи. ')+(yes?'Луч и отложенная длина совпадают, совпадает и третья вершина.':'Сторона совместилась, вторые лучи различаются; углы при соответствующей вершине не равны.'),p===Number(yes));
},'asP');
M.cubeSlice19=h=>miniModel(h,[['csL','Длина ребра L',4,2,8],['csC','Уровень c в плоскости x+y=c',3,-2,18],['csP','Прогноз: 0 — пусто, 1 — ребро, 2 — прямоугольник',null,0,2]],(l,c,p)=>{
 const top=T(270,29,`Куб [0; ${l}]³. Плоскость x+y=${c}`,20);
 if(p===null)return V(top+T(270,130,'Сколько точек на основании?',21),'Предскажи результат.');
 const ans=c<0||c>2*l?0:c===0||c===2*l?1:2;
 const P=(x,y,z)=>[190+22*x+13*y,171+3*x-7*y-12*z], box=[];
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)if([1,2,4].includes(i^j)){const pt=n=>P(n&1?l:0,n&2?l:0,n&4?l:0);box.push(L(...pt(i),...pt(j),'#7f9ba1',1.5));}
 let S='',txt='x+y выходит за пределы [0; 2L].';
 if(ans){const x=Math.max(0,c-l),y=Math.min(c,l),s=Math.min(c,l),t=Math.max(0,c-l);
 if(ans===1)S=L(...P(x,y,0),...P(x,y,l),'#007a6b',4);
 else S=`<polygon points="${[P(x,y,0),P(s,t,0),P(s,t,l),P(x,y,l)].map(z=>z.join(',')).join(' ')}" fill="#8ad4bc" fill-opacity=".75" stroke="#007a6b" stroke-width="2"/>`;
 txt=ans===1?'На основании одна точка: сечение вырождается в вертикальное ребро.':`Основание: (${x}; ${y}; 0) и (${s}; ${t}; 0). Подними обе точки до z=${l}; границы соединяй по общим граням.`;}
 return V(top+box.join('')+S,(p===ans?'Прогноз верен. ':'Сверь положения на основании. ')+txt,p===ans);
},'csP');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#173047">${String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
const L=(x,y,u,v,s='#344e62',w=2)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${s}" stroke-width="${w}"/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const C=(x,y,c='#007665')=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const frac=(n,d=1)=>ratText(rat(BigInt(n),BigInt(d))).replace('-', '−');
const dec=(n,d=1)=>String(n/d).replace('-', '−').replace('.',',');
const REL=['меньше первого множителя','равно первому множителю','больше первого множителя'];
const rel=(a,b)=>Math.sign(a-b)+1;
const precision=['Единицы','Десятые','Сотые'];
const power=i=>10**i;
M.decimalProduct57=h=>miniModel(h,[['dmpA','Первый множитель: число долей',24,0,99],['dmpDA','Разряд этих долей',1,0,2,precision],['dmpB','Второй множитель: число долей',3,0,99],['dmpDB','Разряд этих долей',1,0,2,precision],['dmpP','Прогноз: произведение по сравнению с первым множителем',null,0,2,['Меньше','Равно','Больше']]],(a,da,b,db,p)=>{
 const A=power(da),B=power(db),s=dec(a,A)+' × '+dec(b,B),q=rel(a*b,a*B);
 const head=T(270,35,s,28)+T(270,71,'Сравни произведение с первым множителем',18);
 if(p===null)return V(head,'Сделай прогноз. Второй множитель меньше, равен или больше 1?');
 const reason=a===0?' Если первый множитель 0, произведение равно 0 при любом втором множителе.':b===B?' Если второй множитель 1, произведение сохраняет первый множитель.':'';
 const prod=dec(a*b,A*B),max=Math.max(a/A,a*b/(A*B),1e-8),w=n=>310*n/max;
 return V(head+T(92,120,dec(a,A))+R(141,100,w(a/A),24,'#8acbbc')+
 T(92,173,prod)+R(141,153,w(a*b/(A*B)),24,'#f4c077')+
 T(270,227,`${a} × ${b} = ${a*b}; делим на ${A*B}`,21),
 (p===q?'Прогноз верен. ':'Проверь второй множитель и не забудь, что первый может быть нулём. ')+
 `Произведение ${REL[q]}: ${prod}.${reason} Число десятичных разрядов до удаления конечных нулей: ${da} + ${db} = ${da+db}.`,p===q);
},'dmpP');
M.rationalTactics57=h=>miniModel(h,[['rtMode','Приём',0,0,2,['Сгруппировать удобную пару','Сочетать множители','Вынести общий множитель']],['rtA','a — число четвертей',-5,-36,36],['rtB','b — целое',4,-12,12],['rtC','c — число четвертей',5,-36,36],['rtP','Прогноз: числитель ответа в шестнадцатых',null,-20000,20000]],(m,a,b,c,p)=>{
 const A=frac(a,4),B=frac(b),C1=frac(c,4),D=frac(a+c,4),s=[`(${A}) + (${B}) + (${C1})`,`(${A}) × (${B}) × (${C1})`,`(${B}) × (${A}) + (${B}) × (${C1})`][m];
 const head=T(270,43,s,23);
 const q=[4*(a+4*b+c),a*b*c,4*b*(a+c)][m], grouped=[`[(${A}) + (${C1})] + (${B})`,`[(${A}) × (${B})] × (${C1})`,`(${B}) × [(${A}) + (${C1})]`][m];
 if(p===null)return V(head+T(270,121,'Какую пару можно обработать первой?',22),'Запиши результат в шестнадцатых. Например, 2 — это 32/16, прогноз 32.');
 return V(head+R(20,76,500,43,'#caeee6')+T(270,104,grouped,20)+T(270,167,`Итог: ${q}/16 = ${frac(q,16)}`,23),
 (p===q?'Прогноз верен. ':'Сохрани знак и скобки. ')+[ 'Сложение: перестановка и группировка слагаемых.', 'Умножение: удобно сначала сократить целый множитель со знаменателем.', 'Общий множитель относится к обоим слагаемым.'][m],p===q);
},'rtP');
function chart(points,{bound=8,lines=[],choice=null,step=2}={}){
 const X=x=>270+x*(352/(bound*2)),Y=y=>120-y*(176/(bound*2));let s='';
 for(let j=-bound;j<=bound;j+=step){s+=L(X(j),32,X(j),208,'#d3e2eb',1)+L(94,Y(j),446,Y(j),'#d3e2eb',1);if(j)s+=T(X(j),224,j,13)+T(81,Y(j)+4,j,13)}
 s+=L(92,120,453,120)+L(270,211,270,26)+T(463,124,'x',16)+T(284,25,'y',16)+T(280,135,0,12);
 for(const [k,b,c] of lines){
  let l=-bound,r=bound;if(k){const z=[(-bound-b)/k,(bound-b)/k].sort((a,b)=>a-b);l=Math.max(l,z[0]);r=Math.min(r,z[1]);}
  if(l<=r&&Math.abs(k*l+b)<=bound+1e-6)s+=L(X(l),Y(k*l+b),X(r),Y(k*r+b),c,3);
 }
 for(const [a,b] of points)if(Math.abs(a)<=bound&&Math.abs(b)<=bound)s+=C(X(a),Y(b),choice||'#007665');
 return s;
}
M.functionRule57=h=>miniModel(h,[['fcSet','Набор точек',0,0,2,['По одной стрелке','Один вход с двумя стрелками','Разные входы с одним результатом']],['fcX','Выбери вход',2,-4,4],['fcP','Какой это набор?',null,0,1,['Не функция','Функция']]],(j,x,p)=>{
 const sets=[[[-4,0],[-2,2],[2,4],[4,6]],[[-4,2],[2,0],[2,4],[4,6]],[[-4,2],[-2,2],[2,4],[4,4]]],points=sets[j],is=j===1?0:1, ys=[...new Set(points.map(v=>v[1]))].sort((a,b)=>a-b);
 const head=chart(points)+T(270,241,'Подписанное деление = 2 единицы',15);
 if(p===null)return V(head,'Запиши пары из графика в таблицу. Для каждого x посчитай стрелки к y. Потом проверь прогноз.');
 const xs=[...new Set(points.map(v=>v[0]))].sort((a,b)=>a-b);
 const out=points.filter(v=>v[0]===x).map(v=>v[1]);
 return V(head,(p===is?'Прогноз верен. ':'Проверь: каждому входу нужен ровно один выход. ')+
 `Для x=${x}: ${out.length?out.join(' и '):'нет точки'}. ${is?`D={${xs.join(', ')}}, E={${ys.join(', ')}}.`:'Вход 2 имеет два выхода, это не функция.'}`,p===is);
},'fcP');
M.lineGraph57=h=>miniModel(h,[['lgK','Наклон k',2,-4,4],['lgB','Сдвиг b',-2,-8,8],['lgX','Проверяемое x',3,-4,4],['lgP','Прогноз: значение y',null,-24,24]],(k,b,x,p)=>{
 const q=k*x+b,head=T(270,28,`y = ${labLinearNotation(k,b)}`,21);
 if(p===null)return V(head+T(270,125,`Где окажется точка с x = ${x}?`,22),'Выбери две опорные точки. Вычисли прогноз для заданного x.');
 const n=Math.max(8,Math.abs(q)+Math.abs(q)%2),y0=b,tip=!k?(b?'Ось Ox не пересекается.':'График совпадает с осью Ox.'):`При y=0: x=${frac(-b,k)}.`;
 return V(chart([[0,b],[x,q]],{bound:n,lines:[[k,b,'#007665']],step:n>12?4:2})+T(270,241,'Отмечены (0; b) и проверяемая точка.',15),(p===q?'Прогноз верен. ':'Не перепутай наклон k и высоту b. ')+`(${x}; ${q}), ось Oy: (0; ${y0}). ${tip} ${k===0?'k=0':k>0?'k > 0':'k < 0'}.`,p===q);
},'lgP');
M.lineSystems57=h=>miniModel(h,[['lsK','k₁',2,-4,4],['lsB','b₁',-2,-8,8],['lsJ','k₂',-1,-4,4],['lsE','b₂',4,-8,8],['lsP','Сколько общих точек?',null,0,2,['Ни одной','Одна','Прямые совпадают']]],(k,b,j,e,p)=>{
 const mode=k!==j?1:b===e?2:0,dx=k-j,nx=e-b,ny=k*nx+b*dx,x=mode===1?nx/dx:null,y=mode===1?ny/dx:null;
 const view=chart([],{bound:8,lines:[[k,b,'#007665'],[j,e,'#9d4100']]})+T(270,242,`y = ${labLinearNotation(k,b)}   /   y = ${labLinearNotation(j,e)}`,17);
 if(p===null)return V(T(270,65,`y = ${labLinearNotation(k,b)}   /   y = ${labLinearNotation(j,e)}`,20)+T(270,167,'Сравни k и b у двух прямых',20),'Предскажи число общих точек, затем проверь графиком.');
 const n=Math.max(8,2*Math.ceil(Math.max(Math.abs(x||0),Math.abs(y||0))/2));
 const msg=mode===0?'Наклоны равны, сдвиги различны: параллельны, решений нет.':mode===2?'Обе формулы одинаковы: прямые совпадают, решений бесконечно много.':`Общая точка (${frac(nx,dx)}; ${frac(ny,dx)}). Подставь координаты в обе формулы.`;
 const updated= mode===1?chart([[x,y]],{bound:n,lines:[[k,b,'#007665'],[j,e,'#9d4100']],step:n>12?Math.ceil(n/6):2})+T(270,243,`y = ${labLinearNotation(k,b)}   /   y = ${labLinearNotation(j,e)}`,17):view;
 return V(updated,(p===mode?'Прогноз верен. ':'Проверь сначала наклоны. ')+msg,p===mode);
},'lsP');
})();

;(()=>{
const labels='ABCDEFGH'.split(''),corners=[[0,0,0],[4,0,0],[4,4,0],[0,4,0],[0,0,4],[4,0,4],[4,4,4],[0,4,4]];
const edge=['AB','BC','CD','AD','EF','FG','GH','EH','AE','BF','CG','DH'];
const cases=[
 {level:2,given:['AB','AD','AE'],cycle:['AB','AD','AE']},
 {level:6,given:['BC','DH','EF'],cycle:['BC','CD','DH','EH','EF','BF']},
 {level:10,given:['CG','FG','GH'],cycle:['CG','GH','FG']}];
const fetchPoint=(e,n)=>{
 const [A,B]=e.split('').map(x=>corners[labels.indexOf(x)]), sum=p=>p.reduce((a,b)=>a+b,0);
 if((sum(A)-n)*(sum(B)-n)>=0)return null;
 const t=(n-sum(A))/(sum(B)-sum(A));return A.map((x,j)=>x+t*(B[j]-x));
};
const two=([x,y,z])=>[166+44*x+25*y,238-16*y-40*z];
const line=(a,b,c,w,d='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" ${d}/>`;
const circle=(p,r,c)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${c}"/>`;
const text=(p,s,z=17)=>`<text x="${p[0]}" y="${p[1]}" font-size="${z}" font-weight="600" fill="#173047">${s}</text>`;
globalThis.SERIES_MODELS.cubeGiven57=host=>{
 host.innerHTML='<label for="cgivenCase">Три заданные точки</label><select id="cgivenCase"><option>Три ребра около A</option><option>Три несоседние точки</option><option>Три ребра около G</option></select><p id="cgivenWhat"></p><div class="svgframe"><svg id="cgivenSvg" viewBox="128 3 340 271" role="img" aria-label="Куб и отмеченные точки сечения"></svg></div><label for="cgivenEdge">Ребро следующей точки</label><select id="cgivenEdge"></select><p class="row"><button class="primary" id="cgivenAdd" type="button">Добавить отрезок</button><button id="cgivenUndo" type="button">Шаг назад</button><button id="cgivenReset" type="button">Сначала</button></p><p class="clue status" id="cgivenOut" role="status"></p>';
 const $=s=>host.querySelector('#cgiven'+s);
 let c,path=[],closed=false;
 $('Edge').innerHTML=edge.map(e=>`<option>${e}</option>`).join('');
 const fixed=()=>edge.map(e=>{const [a,b]=e.split('').map(x=>two(corners[labels.indexOf(x)]));return line(a,b,'#748b9b',2,e==='AD'||e==='DH'||e==='CD'?'stroke-dasharray="6 4"':'')}).join('')+
 corners.map((p,j)=>{const [x,y]=two(p);return text([x+(j===0||j===4?-18:5),y+(j<4?14:-7)],labels[j],18)}).join('');
 const draw=()=>{
   const point=e=>two(fetchPoint(e,c.level));
   const known=[...new Set([...c.given,...path])];
   const poly=closed?`<polygon points="${path.slice(0,-1).map(e=>point(e).join(',')).join(' ')}" fill="#79d9bc" opacity=".38"/>`:'';
   $('Svg').innerHTML=poly+fixed()+path.slice(1).map((e,j)=>line(point(path[j]),point(e),'#007866',4)).join('')+
   known.map(e=>{const [x,y]=point(e);return circle([x,y],5,c.given.includes(e)?'#a64b0b':'#007866')+text([x+8,y-7],e)}).join('');
   $('Undo').disabled=path.length<2;$('Add').disabled=closed;
   $('What').textContent=`Даны середины рёбер ${c.given.join(', ')}. Начни с ${path[0]}. Переходи к следующему ребру сечения по общей грани куба и вернись в начало.`;
 };
 function reset(){
  c=cases[$('Case').selectedIndex];path=[c.cycle[0]];closed=false;delete $('Out').dataset.ok;$('Out').textContent='Найди первую соседнюю вершину. На общей грани след сечения — прямой отрезок.';draw();
 }
 function add(){
  const e=$('Edge').value,last=path.at(-1),i=c.cycle.indexOf(last),N=c.cycle.length;
  const options=[c.cycle[(i+1)%N],c.cycle[(i+N-1)%N]];
  const legal=options.filter(k=>!path.includes(k)||(k===path[0]&&path.length===N));
  if(!legal.includes(e)){
   $('Out').dataset.ok=false;
   $('Out').textContent=e===last?'Ты уже в этой точке. Выбери другое ребро.':!fetchPoint(e,c.level)?`Плоскость не пересекает ребро ${e}. Продли след на текущей грани и посмотри, где он выходит.`:
    options.includes(e)?'Не возвращайся по уже построенной стороне, пока не обойдёшь весь контур.':'Точки пересечения есть, но это не соседние вершины: отрезок прошёл бы внутри куба. Ищи общую грань.';
   return;
  }
  path.push(e);closed=e===path[0];$('Out').dataset.ok=true;
  $('Out').textContent=closed?`Сечение построено. Это ${N===3?'треугольник':'шестиугольник'}. Каждая сторона лежит на грани куба.`:`Построена сторона ${last} → ${e}. Продолжи от ${e}.`;
  draw();
 }
 $('Case').onchange=reset;$('Reset').onclick=reset;$('Add').onclick=add;
 $('Undo').onclick=()=>{path.pop();closed=false;delete $('Out').dataset.ok;$('Out').textContent='Последний отрезок убран.';draw();$('Edge').focus()};
 reset();
};
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#163147">${String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
const L=(x,y,a,b,c='#284555',w=2,d='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" ${d}/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const C=(x,y,r=4,c='#086364')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const F=(a,b=1)=>ratText(rat(BigInt(a),BigInt(b))).replace('-', '−');
const g=(a,b)=>b?g(b,a%b):Math.abs(a);
M.terminating58=h=>miniModel(h,[['termA','Числитель',6,-90,90],['termB','Знаменатель',15,1,90],['termP','Какой будет десятичная запись?',null,0,1,['Бесконечная','Конечная']]],(a,b,p)=>{
 const s=g(a,b),d=b/s,n=a/s;
 const fact=[];let y=d;
 for(let j=2;j*j<=y;j++)while(y%j===0){fact.push(j);y/=j}
 if(y>1)fact.push(y);
 const yes=fact.every(z=>z===2||z===5),head=T(270,51,`${a}/${b}`,27);
 if(p===null)return V(head+T(270,141,'Какой знаменатель после сокращения?',23),'Предскажи, будет ли запись конечной. Сократи дробь до проверки.');
 const steps=R(30,75,480,48,'#d9f4ed')+T(270,107,`После сокращения: ${n}/${d}`,25)+T(270,162,d===1?'Знаменатель 1: целое число':`Знаменатель: ${d} = ${fact.join(' · ')}`,20);
 let result='Остаётся простой множитель, отличный от 2 и 5; деление даёт бесконечную периодическую дробь.';
 if(yes){const m=Math.max(fact.filter(x=>x===2).length,fact.filter(x=>x===5).length),z=10**m,dec=String(n/d).replace('-','−').replace('.',',');result=`Доведи знаменатель до ${z}: ${String(n*(z/d)).replace('-','−')}/${z} = ${dec}.`;}
 return V(head+steps+T(270,214,yes?'Запись конечная':'Запись бесконечная периодическая',23),(p===Number(yes)?'Прогноз верен. ':'Проверь простые множители после сокращения. ')+result,p===Number(yes));
},'termP');
M.rationalExponent58=h=>miniModel(h,[['reBase','Основание задано как',1,0,2,['c','c²','c³']],['reC','Положительное c',3,1,9],['reP','Числитель показателя m',3,-5,5],['reQ','Знаменатель показателя n',2,1,3],['reG','Прогноз: числитель показателя, если знаменатель 6',null,-90,90]],(j,c,m,n,p)=>{
 const k=j+1,prod=k*m;
 const eq=`(${c}^${k})^(${m}/${n})`,head=T(270,50,eq,27);
 if(p===null)return V(head+T(270,142,`Объедини показатели: ${k} × (${m}/${n})`,22),'Сначала перемножь показатели, затем вырази ответ в шестых. Например, 1/2 = 3/6: введи 3.');
 const ticks=6*prod/n,q=F(prod,n),ent=prod%n===0;
 const a=ent?c**Math.abs(prod/n):null,res=c===1?'1':ent?(prod<0?'1/'+a:String(a)):`${c}^(${q})`;
 const final=ent||c===1?`${c}^(${q}) = ${res}`:res;
 return V(head+R(45,89,450,58,'#d9f4ed')+T(270,125,final,27)+T(270,198,prod<0?'Отрицательный показатель: берём обратное число':prod===0?'Нулевой показатель: при c>0 ответ 1':'Корень извлекают по знаменателю, степень — по числителю',17),(p===ticks?'Прогноз верен. ':'При возведении степени в степень показатели умножаются. ')+`При c>0: ${k}·(${m}/${n}) = ${q} = ${ticks}/6. Итог: ${res}.`,p===ticks);
},'reG');
M.triangleTools58=h=>miniModel(h,[['tgX','Координата x вершины A',3,-3,11],['tgH','Высота вершины A над горизонталью',5,1,10],['tgEq','Какой треугольник?',0,0,1,['По введённым значениям','Равносторонний образец']],['tgM','Что построить?',0,0,6,['Только треугольник','Медиана из A','Биссектриса из A','Три высоты','Серединный перпендикуляр к BC','Средняя линия','Элементы и углы']],['tgP','Прогноз по углам',null,0,2,['Остроугольный','Прямоугольный','Тупоугольный']]],(x,h,e,m,p)=>{
 if(e){x=4;h=4*Math.sqrt(3)}
 const A=[x,h],B=[0,0],C0=[8,0],half=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const mid=half(B,C0),ab=Math.hypot(x,h),ac=Math.hypot(x-8,h),bis=[8*ab/(ab+ac),0];
 const feet=(a,b,c)=>{const u=c[0]-b[0],v=c[1]-b[1],t=((a[0]-b[0])*u+(a[1]-b[1])*v)/(u*u+v*v);return {p:[b[0]+t*u,b[1]+t*v],t};};
 const heights=[[A,B,C0],[B,A,C0],[C0,A,B]].map(([a,b,c])=>({a,b,c,...feet(a,b,c)}));
 const d=[x*(x-8)+h*h,8*x,8*(8-x)],mode=d.some(v=>v< -1e-8)?2:d.some(v=>Math.abs(v)<1e-8)?1:0;
 const lengths=[ab,ac,8],same=(a,b)=>Math.abs(a-b)<1e-8;
 const kind=lengths.every(n=>same(n,8))?'равносторонний':same(ab,ac)||same(ab,8)||same(ac,8)?'равнобедренный':'разносторонний';
 const rt=['A','B','C'][d.findIndex(v=>Math.abs(v)<1e-8)],hyp={A:'BC',B:'AC',C:'AB'}[rt],legs={A:'AB и AC',B:'AB и BC',C:'AC и BC'}[rt];
 const loX=Math.min(-.5,x,...(m===3?heights.map(t=>t.p[0]):[])),hiX=Math.max(8.5,x,...(m===3?heights.map(t=>t.p[0]):[]));
 const loY=Math.min(-.6,...(m===3?heights.map(t=>t.p[1]):[])),hiY=Math.max(h,2.2,...(m===3?heights.map(t=>t.p[1]):[]));
 const sc=Math.min(410/(hiX-loX),161/(hiY-loY));const Q=([u,v])=>[270+(u-(hiX+loX)/2)*sc,126-(v-(hiY+loY)/2)*sc];
 const seg=(a,b,col,w,dash)=>L(...Q(a),...Q(b),col,w,dash);
 let s=seg(A,B)+seg(B,C0)+seg(C0,A);
 const lab=(r,l,y=-11)=>T(Q(r)[0]+(l==='B'?-13:l==='C'?13:0),Q(r)[1]+y,l,18);
 s+=lab(A,'A')+lab(B,'B',18)+lab(C0,'C',18);
 const tool=(a,b)=>seg(a,b,'#007b70',3), mark=(r)=>C(...Q(r));
 if(m===1)s+=tool(A,mid)+mark(mid)+lab(mid,'M',19);
 if(m===2)s+=tool(A,bis)+mark(bis)+lab(bis,'T',19);
 if(m===3)for(const o of heights){if(o.t<0||o.t>1)s+=seg(o.p,o.t<0?o.b:o.c,'#657c8e',1.5,'stroke-dasharray="4 3"');s+=tool(o.a,o.p)+mark(o.p);}
 if(m===4)s+=tool([mid[0],-.55],[mid[0],hiY])+mark(mid)+lab(mid,'M',19);
 if(m===5){const a=half(A,B),b=half(A,C0);s+=tool(a,b)+mark(a)+mark(b)+lab(a,'M')+lab(b,'N');}
 if(m===6){let a=mode===1?[A,B,C0][['A','B','C'].indexOf(rt)]:A;s+=C(...Q(a),6);const lab2=t=>Math.round(t*100)/100;s+=T(270,230,`AB=${lab2(ab)} · AC=${lab2(ac)} · BC=8`,18);}
 if(p===null)return V(T(270,24,'Предскажи вид треугольника по углам',20)+s,'При построении проверь, к какой стороне относится отрезок. Три высоты можно продолжать за границу треугольника.');
 const byAngle=['остроугольный','прямоугольный','тупоугольный'][mode];
 const ha=mode===0?'Все основания высот на сторонах.':mode===1?'Две высоты совпадают с катетами.':'Две высоты падают на продолжения сторон.';
 const toolHint=['','Медиана идёт в середину BC.','Биссектриса делит угол A пополам.','Штрихом показано продолжение стороны, если оно понадобилось.','Перпендикуляр проходит через середину BC, не обязан идти через A.','M и N — середины сторон: MN∥BC, MN=4.',''][m];
 return V(T(270,24,`${byAngle} · ${kind}`,20)+s,(p===mode?'Прогноз верен. ':'Проверь углы: если один тупой, другие острые. ')+`Треугольник ${byAngle}, по сторонам — ${kind}. `+(mode===1?`Гипотенуза ${hyp}; катеты ${legs}. `:'')+ha+' '+toolHint,p===mode);
},'tgP');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const T=(x,y,s,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#19334b">${String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
const L=(x,y,a,b,c='#304e61',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const F=(n,d=1)=>ratText(rat(BigInt(n),BigInt(d))).replace('-', '−');
M.makeSequence59=h=>miniModel(h,[['msD','Общий знаменатель',8,2,16],['msA','Числитель первого члена',2,0,32],['msS','Действие на каждом шаге',0,0,1,['Прибавить','Вычесть']],['msJ','Шаг: число долей',3,1,12],['msP','Прогноз: числитель пятого члена',null,0,80]],(d,a,s,k,p)=>{
 const step=s?-k:k,seq=Array.from({length:5},(_,i)=>a+i*step);
 if(seq[4]<0)throw Error('Пятый член вышел ниже нуля. Для этой задачи возьми меньший шаг или больший старт.');
 const rule=`${s?'Вычитай':'Прибавляй'} ${k}/${d} к предыдущему члену`,draw=n=>seq.map((u,i)=>R(14+i*103,110,91,48,i<n?'#d4f0e9':'#e9eef4')+T(59+i*103,141,i<n?F(u,d):'?',22)).join('');
 const head=T(270,42,rule,22)+T(270,79,`Начало: ${a}/${d}`,20);
 if(p===null)return V(head+draw(1),'Запиши правило словами. Чтобы получить пятый член, примени правило четыре раза.');
 return V(head+draw(5)+T(270,210,`Пятый: ${seq[4]}/${d} = ${F(seq[4],d)}`,20),(p===seq[4]?'Прогноз верен. ':'Проверь число шагов и знак. ')+`Правило: ${rule.toLowerCase()}. Получилось ${seq.map(u=>F(u,d)).join('; ')}.`,p===seq[4]);
},'msP');
function division(a,b){
 let left=Math.abs(a)%b;const pre=Math.floor(Math.abs(a)/b),seen=new Map(),nums=[],rem=[];
 while(left&&!seen.has(left)){seen.set(left,nums.length);rem.push(left);nums.push(Math.floor(left*10/b));left=left*10%b}
 const split=left?seen.get(left):nums.length;
 const digits=nums.join(''),prefix=digits.slice(0,split),period=digits.slice(split),title=(a<0?'−':'')+pre+(digits?','+prefix+(period?'('+period+')':''):'');
 return {rem,nums,loop:left,prefix,period,title};
}
M.periodFind59=h=>miniModel(h,[['pfA','Числитель',5,-99,99],['pfB','Знаменатель',12,1,99],['pfP','Прогноз: длина периода (0 для конечной)',null,0,98]],(a,b,p)=>{
 const z=division(a,b),head=T(270,33,`${a}/${b}`,25);
 if(p===null)return V(head+T(270,105,'Найди первый повторившийся остаток',22),'Сделай деление столбиком и запиши остатки. Предскажи длину периода.');
 const n=Math.min(z.nums.length,8),w=53;
 const show=Array.from({length:n},(_,i)=>R(81+w*i,61,48,107,i<z.prefix.length?'#e6eef6':'#c7efdf')+T(105+w*i,95,z.rem[i])+T(105+w*i,151,z.nums[i])).join('');
 return V(head+T(44,95,'Ост.',14)+T(44,151,'Цифра',13)+show+T(270,209,z.title.length<=35?z.title:'Длинный период — смотри запись под схемой',24),
 (p===z.period.length?'Прогноз верен. ':'Отсчитывай период с первого появления повторного остатка. ')+
 (z.period?`Запись: ${z.title}. Повторился остаток ${z.loop}; период ${z.period}, длина ${z.period.length}.`:`Запись: ${z.title}. Остаток стал нулём; запись конечная.`)+(z.nums.length>8?' На схеме видны первые восемь шагов.':''),p===z.period.length);
},'pfP');
M.periodToFrac59=h=>miniModel(h,[['pcWhole','Целая часть',0,0,5],['pcPre','Цифра до периода',1,0,9],['pcLen','Есть ли цифра перед периодом?',1,0,1,['Нет','Да, одна цифра']],['pcPer','Цифры периода',6,0,99],['pcSize','Сколько цифр в периоде?',1,1,2,['Одна','Две (ведущий ноль сохраняется)']],['pcP','Прогноз: числитель до сокращения',null,0,5999]],(a,d,k,b,m,p)=>{
 if(b>=10**m)throw Error('В периоде больше цифр, чем выбрано.');
 const pre=k?String(d):'',per=String(b).padStart(m,'0'),n=10**k*(10**m-1),u=a*10**k+(k?d:0),v=u*10**m+b,q=v-u;
 const head=T(270,35,`x = ${a},${pre}(${per})`,24);
 if(p===null)return V(head+T(270,133,'Совмести одинаковые бесконечные хвосты',22),'Сделай прогноз для числителя до сокращения: вычти запись до периода из записи до конца первого периода.');
 const hole=z=>z!==0?`${z}x`:'0';
 return V(head+T(270,84,`${10**(k+m)}x = ${v},(${per})`,21)+T(270,123,`${10**k}x = ${u},(${per})`,21)+L(112,136,428,136)+T(270,171,`${hole(n)} = ${v} − ${u} = ${q}`,21)+T(270,223,`x = ${q}/${n} = ${F(q,n)}`,24),
 (p===q?'Прогноз верен. ':'Сравни целые части после сдвига двух записей. ')+`Одинаковые хвосты сократились при вычитании. x = ${F(q,n)}.`+(b===0||b===10**m-1?' Период из одних нулей или девяток даёт число с конечной записью.':''),p===q);
},'pcP');
M.pyramidSurface59=h=>miniModel(h,[['pnMode','Тело',0,0,1,['Правильная квадратная пирамида','Правильная квадратная усечённая пирамида']],['pnA','Сторона большого основания a',6,2,20],['pnB','Сторона малого основания b (для усечённой)',2,1,18],['pnL','Апофема l: высота боковой грани',5,1,30],['pnTop','К какой внешней стороне прикрепить малое основание?',0,0,3,['Сверху','Справа','Снизу','Слева']],['pnP','Прогноз: полная площадь',null,0,4000]],(m,a,B,l,att,p)=>{
 const b=m?B:0;
 if(a<=b||2*l<=a-b)throw Error('Нужно a>b, а апофема должна быть больше (a−b)/2. При равенстве тело вырождается.');
 const side=(a+b)*l/2,both=side*4+a*a+b*b,totalH=a+2*l+2*b,f=Math.min(430/totalH,166/totalH);
 const cy=125,cx=270,A=a/2,B2=b/2;
 const u=(x,y)=>[cx+x*f,cy+y*f],poly=(pts,c)=>`<polygon points="${pts.map(z=>u(...z).join(',')).join(' ')}" fill="${c}" stroke="#324d66" stroke-width="1.5"/>`;
 const v=[[-A,-A],[A,-A],[B2,-A-l],[-B2,-A-l]],s=[[-A,-A],[A,-A],[A,A],[-A,A]];
 const rot=([x,y],i)=>[[x,y],[-y,x],[-x,-y],[y,-x]][i];
 const sq=poly(s,'#e7eff6'),lt=m?poly([[-B2,-A-l],[B2,-A-l],[B2,-A-l-b],[-B2,-A-l-b]].map(c=>rot(c,att)),'#e7eff6'):'';
 const sides=Array.from({length:4},(_,i)=>poly(v.map(([x,y])=>[[x,y],[-y,x],[-x,-y],[y,-x]][i]),'#b9e6d8')).join('');
 const head=T(270,25,`a = ${a}; ${m?'b = '+b+'; ':''}l = ${l}`,21)+sq+sides+lt+T(270,235,m?'4 трапеции и 2 основания':'4 треугольника и 1 основание',18);
 if(p===null)return V(head,'На развёртке назови соседние стороны. Предскажи площадь, сначала вычислив площадь одной боковой грани.');
 return V(head,(p===both?'Прогноз верен. ':'Проверь площадь одной грани и число оснований. ')+`Одна грань: (${a}+${b})·${l}/2 = ${side}. Четыре грани: ${side*4}. Основания: ${a*a}${m?' + '+b*b:''}. Полная площадь: ${both}.`,p===both);
},'pnP');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;');
const T=(x,y,s,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#18354a">${safe(s)}</text>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const L=(x,y,a,b,c='#3e6072',w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const f=(a,b=1)=>ratText(rat(BigInt(a),BigInt(b))).replace('-', '−');
const dec=a=>String(a/4).replace('-', '−').replace('.',',');
M.rationalStory60=h=>miniModel(h,[['rstMode','Применение',0,0,2,['Температура','Баланс','Порядок действий']],['rstA','a: число четвертей',-6,-32,32],['rstB','b: число четвертей',3,-32,32],['rstC','c: число четвертей',-2,-32,32],['rstN','n: число повторений',2,1,4],['rstP','Прогноз: итог в четвертях',null,-320,320]],(m,a,b,c,n,p)=>{
 const s=[`Изменение за шаг: ${f(b,4)} °C (минус означает похолодание)`,`Зачисление, расход или повторная операция`,`Сначала сумма в скобках, затем умножение`][m];
 const stages=m===2?[a,b,b+c,n*(b+c),a+n*(b+c)]:[a,a+n*b,a+n*b+c];
 const ans=stages.at(-1),names=m===2?['a','b','b+c','n·(b+c)','итог']:['было','после n·b','после +c'];
 const expr=m===2?`(${f(a,4)}) + ${n}·[(${f(b,4)}) + (${f(c,4)})]`:`(${f(a,4)}) + ${n}·(${f(b,4)}) + (${f(c,4)})`;
 const head=T(270,38,expr,23);
 if(p===null)return V(head+T(270,121,m===0?'Старт, ежедневное изменение и последний шаг':m===1?'Стартовый баланс, повтор и разовая операция':'Что внутри скобок?',20),s+'. Вводи числитель в четвертях: например, −2 = −8/4.');
 const lo=Math.min(0,...stages),hi=Math.max(0,...stages),X=z=>105+327*(z-lo+.5)/(hi-lo+1);
 const svg=stages.map((z,i)=>{const y=71+i*28;return T(52,y+6,names[i],13)+L(104,y,436,y,'#d7e3eb')+L(X(0),y,X(z),y,'#007765',7)+T(478,y+6,dec(z),15)}).join('');
 return V(head+svg+T(270,229,`Итог: ${f(ans,4)}`,23),(p===ans?'Прогноз верен. ':'Проверь, какие изменения повторяются и где нужны скобки. ')+`Итог: ${String(ans).replace('-', '−')}/4 = ${f(ans,4)}`+(m===0?' °C':m===1?' условных единиц':'')+'. '+(m===2?`Скобки дают ${f(b+c,4)}.`:`До последнего изменения было ${f(a+n*b,4)}.`),p===ans);
},'rstP');
M.polyGrid60=h=>miniModel(h,[['pgA','Коэффициент x первой скобки',2,-5,5],['pgB','Свободный член первой скобки',3,-8,8],['pgC','Коэффициент x второй скобки',1,-5,5],['pgD','Свободный член второй скобки',-4,-8,8],['pgP','Прогноз: коэффициент при x',null,-90,90]],(a,b,c,d,p)=>{
 const u=a*d,v=b*c,b2=a*c,x2=u+v,free=b*d;
 const exprA=labLinearNotation(a,b),exprB=labLinearNotation(c,d);
 const term=(n,x)=>labPolyNotation([[n,x]]);
 const head=T(270,34,`(${exprA}) · (${exprB})`,23);
 const grid=T(210,64,term(c,'x'))+T(381,64,term(d,''))+T(74,103,term(a,'x'))+T(74,153,term(b,''))+
 [b2,u,v,free].map((z,i)=>R(129+i%2*169,78+Math.floor(i/2)*48,157,43,p===null?'#e8eef4':z<0?'#fbe1cb':'#caeee5')+
 T(207+i%2*169,105+Math.floor(i/2)*48,p===null?'?':term(z,['x²','x','x',''][i]),21)).join('');
 if(p===null)return V(head+grid,'Заполни четыре клетки. Для коэффициента x возьми сумму двух клеток с первой степенью.');
 const linear=labPolyNotation([[u,'x'],[v,'x']]),result=labPolyNotation([[b2,'x²'],[x2,'x'],[free,'']]);
 const combine=`Линейные: ${linear} = ${term(x2,'x')}`;
 const explanation=u&&v&&!x2?' Линейные слагаемые противоположны и сокращаются.':' После приведения подобных оставляем только ненулевые слагаемые.';
 const groups=[a?term(a,'x')+`·(${exprB})`:'',b?(a?(b<0?' − ':' + ')+Math.abs(b):term(b,''))+`·(${exprB})`:''].join('');
 return V(head+grid+T(270,198,combine,19)+T(270,228,`Итог: ${result}`,24),
 (p===x2?'Прогноз верен. ':'Сложи два перекрёстных произведения и сохрани их знаки. ')+combine+'.'+explanation+` Итог: ${result}. `+(a||b?`Группировка: ${groups}; вынеси общую скобку.`:'При нулевой первой скобке произведение равно 0.'),p===x2);

},'pgP');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
const T=(x,y,s,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#19354d">${safe(s)}</text>`;
const E=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" fill-opacity=".56" stroke="#325b6a" stroke-width="1.6"/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/>`;
const V=(svg,text,ok)=>({view:'0 0 540 245',svg,text,ok});
const brace=a=>a.length?'{'+a.join(', ')+'}':'∅';
const some=(a,b)=>a.filter(x=>b.includes(x)),every=(a,b)=>a.every(x=>b.includes(x));
const setcases=[1,4,[1],[],[1,2],[1,2,3],[1,4]];
M.elementOrSubset61=h=>miniModel(h,[['essObject','Что сравниваем с A?',0,0,6,['Число 1','Число 4','Множество {1}','Пустое множество ∅','Множество {1, 2}','Множество {1, 2, 3}','Множество {1, 4}']],['essP','Какова связь?',null,0,3,['Элемент A','Собственное подмножество A','Равно A','Ни одна из этих связей']]],(j,p)=>{
 const a=[1,2,3],b=setcases[j],isSet=Array.isArray(b),label=isSet?brace(b):String(b);
 const k=!isSet?(a.includes(b)?0:3):every(b,a)?b.length===a.length?2:1:3;
 const base=T(270,25,'A = {1, 2, 3}',23)+E(230,115,145,71,'#afe4d4')+T(230,76,'Внутри A',16)+T(452,76,'Вне A',16);
 const fig=base+a.map((n,i)=>R(127+i*76,98,55,44,p!==null&&(isSet?b.includes(n):b===n)?'#f2bf75':'#f8fbfd')+T(154+i*76,126,n,22)).join('')+R(422,98,56,44,p!==null&&(isSet?b.includes(4):b===4)?'#f2bf75':'#f8fbfd')+T(450,126,4,22)+T(270,223,`Сравниваем с A: ${label}`,21);
 if(p===null)return V(fig,'∈ и ∉ относятся к элементам; ⊂ здесь значит собственное подмножество; ⊆ включает равенство. ∅ — множество без элементов.');
 const reason=!isSet?(k===0?`${label} ∈ A: число лежит внутри A.`:`${label} ∉ A: числа нет в A.`):
  k===1?b.length?`${label} ⊂ A: все элементы входят в A, но ${a.filter(x=>!b.includes(x)).join(', ')} остались только в A.`:'∅ ⊂ A: в ∅ нет элемента вне A, а A не пусто. В A лежат только числа, поэтому ∅ не элемент A.':
  k===2?`${label} = A: элементы совпадают. Значит, ${label} ⊆ A, но собственного подмножества нет.`:`${label} не подмножество A: 4 ∉ A.`;
 return V(fig,(p===k?'Прогноз верен. ':'Проверь тип объекта: число без скобок и множество в скобках — не одно и то же. ')+reason,p===k);
},'essP');
const pairs=[[[1,3],[2,4]],[[1,3],[2,3,4]],[[1,2],[1,2,4]],[[1,2],[1,4]],[[1,2,3],[]]];
M.setRelations61=h=>miniModel(h,[['srCase','Пара множеств',0,0,4,['A={1,3}, B={2,4}','Перенеси 3 в обе группы','A={1,2}, B={1,2,4}','Убери 2 из B','Оставь B пустым']],['srP','Что верно?',null,0,2,['Нет общих элементов','Пересекаются, ни одно не включено в другое','Пересекаются и A — собственное подмножество B']]],(j,p)=>{
 const [a,b]=pairs[j],both=some(a,b),ao=a.filter(x=>!b.includes(x)),bo=b.filter(x=>!a.includes(x)),all=[...new Set([...a,...b])].sort((x,y)=>x-y), k=!both.length?0:every(a,b)?2:1;
 const show=(x,n,list)=>T(x,127,brace(list),22)+T(x,154,n,15);
 const fig=T(270,28,`A = ${brace(a)} · B = ${brace(b)}`,21)+E(214,117,135,76,'#a4e5d3')+E(327,117,135,76,'#b6d4f2')+show(145,'Только A',ao)+show(270,'Обе группы',both)+show(394,'Только B',bo)+T(270,222,p===null?'Что лежит в общей части?':`A ∩ B = ${brace(both)} · A ∪ B = ${brace(all)}`,19);
 const witness=both.length?k===2?'Все элементы A есть в B, а 4 лежит только в B.':`${both[0]} общий, но ${ao[0]} только в A, ${bo[0]} только в B: включения нет.`:b.length?'Оба множества непусты, но общих элементов нет.':'B пусто. Оно является собственным подмножеством A, хотя A ∩ B = ∅.';
 if(p===null)return V(fig,'∩ берёт только общее, ∪ — все элементы хотя бы одной группы; в объединении числа не повторяются.');
 return V(fig,(p===k?'Прогноз верен. ':'Пересечение и включение — разные отношения. Проверь общую часть и элементы вне неё. ')+`A ∩ B = ${brace(both)}; A ∪ B = ${brace(all)}. `+witness,p===k);
},'srP');
const domCases=[
 ['x^(−1/2) · x^(1/2)','x > 0',x=>x>0,()=> '1','Корень в знаменателе не равен нулю. Сокращение не возвращает исключённые значения.'],
 ['(√x)²','x ≥ 0',x=>x>=0,x=>String(x),'Корень берётся первым. После возведения в квадрат исходное ограничение x ≥ 0 сохраняется.'],
 ['√(x²)','все x',()=>true,x=>String(Math.abs(x)),'Квадрат неотрицателен при любом x, а арифметический корень неотрицателен: √(x²)=|x|.'],
 ['√(x²−4)','x ≤ −2 или x ≥ 2',x=>Math.abs(x)>=2,x=>Number.isInteger(Math.sqrt(x*x-4))?String(Math.sqrt(x*x-4)):`√(${x*x-4})`,'Произведение (x−2)(x+2) может быть неотрицательно, даже когда оба множителя отрицательны.'],
 ['√(x−2) · √(x+2)','x ≥ 2',x=>x>=2,x=>Number.isInteger(Math.sqrt(x*x-4))?String(Math.sqrt(x*x-4)):`√(${x*x-4})`,'Каждое подкоренное выражение отдельно должно быть неотрицательно. Замена на √(x²−4) не расширяет область исходной записи.'],
 ['((x−2)^(−1/2))²','x > 2',x=>x>2,x=>x===3?'1':`1/${x-2}`,'Отрицательная степень обращает корень. Даже после преобразования в 1/(x−2) исходное ограничение x>2 сохраняется.']
];
M.domainPower61=h=>miniModel(h,[['dpCase','Выражение',0,0,5,domCases.map(q=>q[0])],['dpX','Подставь x',-4,-12,12],['dpP','Определено ли выражение?',null,0,1,['Нет','Да']]],(i,x,p)=>{
 const [s,d,test,value,why]=domCases[i],ok=+test(x),head=T(270,37,s,26)+T(270,74,`Проверяем x = ${String(x).replace('-','−')}`,20);
 if(p===null)return V(head+T(270,136,'Проверь исходную запись до упрощения',21),'Предскажи: определены ли все операции?');
 const X=n=>270+34*n,axis=[-6,-4,-2,0,2,4,6].map(n=>T(X(n),183,n,14)).join('');
 const l=(a,b,c,w)=>`<line x1="${X(a)}" y1="160" x2="${X(b)}" y2="160" stroke="${c}" stroke-width="${w}"/>`;
 const pt=(a,full)=>`<circle cx="${X(a)}" cy="160" r="6" fill="${full?'#007968':'white'}" stroke="#007968" stroke-width="2"/>`;
 const live='#007968',base=l(-6.4,6.4,'#748d9b',2);
 const segments=[l(0,6.4,live,5)+pt(0,false),l(0,6.4,live,5)+pt(0,true),l(-6.4,6.4,live,5),l(-6.4,-2,live,5)+l(2,6.4,live,5)+pt(-2,true)+pt(2,true),l(2,6.4,live,5)+pt(2,true),l(2,6.4,live,5)+pt(2,false)][i];
 const mark=Math.abs(x)<=6?`<path d="M${X(x)} 151l−5 −8h10z" fill="${ok?'#007968':'#9c3f18'}"/>`.replaceAll('−','-'):'';
 return V(head+T(270,119,`Область: ${d}`,21)+base+segments+mark+axis+R(103,193,334,39,ok?'#c7eee0':'#f9e4d4')+T(270,219,ok?'Значение: '+value(x):'Подстановка недопустима',20),
 (p===ok?'Прогноз верен. ':'Проверь исходное выражение до преобразования. ')+`Допустимая область: ${d}. `+(ok?`Значение: ${value(x)}. `:'Значения нет. ')+why,p===ok);
},'dpP');
const f=(n,d=1)=>ratText(rat(BigInt(n),BigInt(d))).replace('-','−');
M.rationalCheck61=h=>miniModel(h,[['rcMode','Выражение',0,0,1,['(a : b) − 2·(c − 1/2)','a − (c : b)']],['rcA','a — числитель дроби со знаменателем 4',-3,-32,32],['rcB','b — числитель дроби со знаменателем 2',6,-12,12],['rcC','c — числитель дроби со знаменателем 4',1,-12,12],['rcP','Предскажи знак',null,0,2,['Отрицательный','Ноль','Положительный']]],(m,a,b,c,p)=>{
 if(!b)throw Error('Деление на 0 невозможно. Измени делитель b.');
 const n=m?c:a,nd=m?(a*b-2*c):n-b*(c-2),den=m?4*b:2*b,k=Math.sign(nd/den)+1;
 const q=f(n,2*b),v=f(nd,den),right=m?'':T(270,144,`2·(c − 1/2) = ${f(c-2,2)}`,21);
 const hd=T(270,41,m?`(${f(a,4)}) − (${f(c,4)}) : (${f(b,2)})`:`(${f(a,4)}) : (${f(b,2)}) − 2·[(${f(c,4)}) − 1/2]`,23);
 if(p===null)return V(hd+T(270,130,'Что делаем прежде последнего вычитания?',19),'Сначала запиши промежуточное частное и вычисли скобки. Введи прогноз знака.');
 return V(hd+T(270,99,`Частное: ${q}`,22)+right+R(111,176,318,48,'#cceee6')+T(270,207,`Значение: ${v}`,24),
 (p===k?'Прогноз верен. ':'Различай знак частного и знак конечного результата. ')+`Обратная проверка: (${q})·(${f(b,2)}) = ${f(n,4)}. Значение выражения ${v}.`,p===k);
},'rcP');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;');
const T=(x,y,s,z=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="#17364b">${esc(s)}</text>`;
const E=(x,y,c)=>`<ellipse cx="${x}" cy="126" rx="135" ry="73" fill="${c}" fill-opacity=".61" stroke="#395769" stroke-width="2"/>`;
const L=(x,y,a,b,c='#38596c')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="1.3"/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/>`;
const V=(svg,text,ok)=>({svg,text,ok,view:'0 0 540 245'});
const f=(n,d=1)=>ratText(rat(BigInt(n),BigInt(d))).replace('-', '−');
M.vennStory62=h=>miniModel(h,[['vsMode','Какие данные известны?',0,0,1,['Сколько выбрали обе группы','Сколько не выбрали ни одной']],['vsN','Всего участников',25,1,70],['vsA','Выбрали A (включая общих)',13,0,70],['vsB','Выбрали B (включая общих)',11,0,70],['vsG','Данное число: обе группы или ни одной',5,0,70],['vsAsk','Что найти?',0,0,3,['Хотя бы одну','Ни одной','Только A','Обе группы']],['vsP','Твой прогноз',null,0,70]],(m,n,a,b,g,ask,p)=>{
 const c=m?a+b-n+g:g,onlyA=a-c,onlyB=b-c,u=a+b-c,out=n-u;
 if(c<0||onlyA<0||onlyB<0||out<0)throw Error('Таких данных быть не может. Общая группа не больше меньшей группы, а объединение не больше общего числа участников.');
 const head=T(270,28,`Всего: ${n}; A: ${a}; B: ${b}; ${m?'ни одной':'обе'}: ${g}`,21)+E(200,126,'#a5dfd0')+E(326,126,'#b5d7f4');
 const labels=['Только A','Обе группы','Только B','Ни одной'],values=[onlyA,c,onlyB,out],pos=[124,263,397,468];
 const cards=labels.map((s,i)=>T(pos[i],i===3?210:115,s,15)+T(pos[i],i===3?232:147,p!==null||(!m&&i===1)||(m&&i===3)?values[i]:'?',22)).join('');
 if(p===null)return V(head+cards,'Группы A и B могут пересекаться. Распредели известных по четырём областям и не считай общих участников дважды.');
 const ans=[u,out,onlyA,c][ask],why=m?`Хотя бы одну: ${n}−${g}=${u}; общих: ${a}+${b}−${u}=${c}.`:`Объединение: ${a}+${b}−${c}=${u}. Только A: ${a}−${c}=${onlyA}. Ни одной: ${n}−${u}=${out}.`;
 return V(head+cards+T(184,229,'Ответ: '+ans,21),(p===ans?'Прогноз верен. ':'Посмотри, какая область соответствует вопросу. ')+why+' Проверка: четыре непересекающиеся области дают '+n+'.',p===ans);
},'vsP');
const terms=['4x + 6','4(x + 6)','x + 10'];
M.variablePattern62=h=>miniModel(h,[['vpN','Сколько билетов в заказе (x)?',3,0,20],['vpP','Выбери выражение для стоимости',null,0,2,terms]],(x,p)=>{
 const cost=4*x+6,head=T(270,32,'Выбери запись, которая работает при любом x',22)+T(270,73,'Взнос за участие 6 ₸ и 4 ₸ за билет',19);
 const width=Math.min(66,390/Math.max(x,1)),blocks=R(38,110,width*1.5,38,'#f0d0ac')+T(38+width*.75,136,'6',16)+Array.from({length:x},(_,i)=>R(42+width*(1.5+i),110,width-2,38,'#c6eadf')+(width>=22?T(42+width*(2+i),136,'4',15):'')).join('');
 if(p===null)return V(head+blocks+T(270,207,`На рисунке x=${x}. Цена меняется вместе с x.`,19),'Различи переменную x, числовые коэффициенты и постоянную часть; выбери выражение.');
 return V(head+blocks+T(270,205,`4x + 6 при x=${x}: ${cost} ₸`,23),(p===0?'Прогноз верен. ':'Сбор 6 только один раз, не за каждый билет. ')+`x — переменная, 4 — множитель при ней, 6 — постоянное слагаемое. При x=${x} стоимость ${cost} ₸; сама запись 4x+6 остаётся прежней.`,p===0);
},'vpP');
const pw=[-3,-2,-1,-.5,0,.5,1,1.5,2,3],pnames=['−3','−2','−1','−1/2','0','1/2','1','3/2','2','3'];
M.powerGraph62=h=>miniModel(h,[['pwP','Первый показатель p',5,0,9,pnames],['pwQ','Второй показатель q для сравнения',0,0,10,['Не показывать',...pnames]],['pwX','Проверяемая абсцисса',0,0,4,['x = 1/4','x = 1/2','x = 1','x = 2','x = 4']],['pwR','Сравни y₁ с y₂ (или с 1, если второй кривой нет)',null,0,2,['Меньше','Равно','Больше']]],(j,k,i,p)=>{
 const a=pw[j],q=k?pw[k-1]:null,x=[.25,.5,1,2,4][i],xl=['1/4','1/2','1','2','4'][i],y=x**a,z=q===null?1:x**q;
 const high=Math.max(y,z,1)*1.15,rough=high/6,stepBase=10**Math.floor(Math.log10(rough)),step=[1,2,2.5,5,10].find(v=>v>=rough/stepBase)*stepBase;
 const top=Math.ceil(high/step)*step;
 const left=66,right=494,bottom=230,upper=78,xmax=4.4,X=t=>left+(right-left)*t/xmax,Y=t=>bottom-(bottom-upper)*t/top;
 const fmt=x=>String(Number(x.toFixed(6))).replace('.',',');
 const xt=[[.25,'1/4'],[.5,'1/2'],[1,'1'],[2,'2'],[3,'3'],[4,'4']];
 let grid=L(left,bottom,right+13,bottom)+L(left,bottom,left,upper-12)+T(516,234,'x',16)+T(61,58,'y',16)+T(53,bottom+5,0,12);
 for(let u=1;u<=Math.round(top/step);u++){const yy=Y(u*step);grid+=L(left,yy,right,yy,'#d1dee6')+T(39,yy+4,fmt(u*step),14);}
 grid+=xt.map(([v,name])=>L(X(v),upper,X(v),bottom,'#dce5eb')+L(X(v),bottom-3,X(v),bottom+3)+T(X(v),251,name,13)).join('');
 const head=T(270,27,k?`y₁ = x^(${pnames[j]}) · y₂ = x^(${pnames[k-1]})`:`y₁ = x^(${pnames[j]})`,22)+T(270,53,`x > 0 · по y одно деление = ${fmt(step)}`,16);
 const chart=(a,color,dash='')=>{
  const pts=[];for(let v=1;v<=440;v++){const r=v/100,s=r**a;if(s<=top)pts.push(X(r)+','+Y(s));}
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.8" ${dash}/>`;
 };
 const values=(value)=>{for(const d of [1,2,4,8,16,32,64]){const v=value*d;if(Number.isSafeInteger(v))return f(v,d);}return '≈ '+fmt(Math.round(value*1000)/1000);};
 if(p===null)return {view:'0 0 540 289',svg:T(270,36,k?`y₁ = x^(${pnames[j]}) и y₂ = x^(${pnames[k-1]})`:`y₁ = x^(${pnames[j]})`,22)+T(270,107,`Сравни при x = ${xl}`,25),text:k?'Сначала сравни два значения при одном x. Затем проверь на общей линейной шкале.':'Сначала сравни значение с 1. В модели используем x>0.'};
 const cmp=Math.sign(y-z)+1,word=['меньше','равно','больше'][cmp],mon=a>0?'Функция y₁ возрастает.':a<0?'Функция y₁ убывает.':'Функция y₁ постоянна.';
 const marks=`<line x1="${X(x)}" x2="${X(x)}" y1="${upper}" y2="${bottom}" stroke="#70838e" stroke-dasharray="4 4"/><circle data-probe="p" cx="${X(x)}" cy="${Y(y)}" r="5.5" fill="#007b68"/>`;
 const x1=X(x),y2=Y(z),second=k?`<path data-probe="q" d="M${x1} ${y2-7}l7 7-7 7-7-7z" fill="none" stroke="#9a480c" stroke-width="2.5"/>`:'';
 const curves=chart(a,'#007b68')+(k?chart(q,'#9a480c','stroke-dasharray="6 4"'):'');
 const caption=k?'Сплошная линия: y₁. Штриховая линия: y₂.':'Пунктир по вертикали отмечает выбранное x.';
 const text=(p===cmp?'Прогноз верен. ':'Сравни обе величины при одном x. ')+`При x=${xl}: y₁ ${values(y).startsWith('≈')?'':'= '}${values(y)}`+
 (k?`; y₂ ${values(z).startsWith('≈')?'':'= '}${values(z)}`:'')+`. Первое значение ${word} ${k?(cmp===1?'второму значению':'второго значения'):'1'}. `+mon+` Шкала y: до ${fmt(top)}, деление ${fmt(step)}. Обе кривые при сравнении используют одну шкалу.`;
 return {view:'0 0 540 289',svg:head+grid+curves+marks+second+T(270,277,caption,15),text,ok:p===cmp};
},'pwR');
})();

;(()=>{
const M=globalThis.SERIES_MODELS;
M.expressionChain64=host=>{
 const examples=[
  {story:'Три одинаковых набора. В каждом x карандашей и 2 ручки. Отдельно купили ещё 4 предмета. Сколько предметов всего?',menu:['3(x + 2) + 4','3x + 2 + 4','3(x + 2 + 4)'],c:3,d:10,x:4,short:'3x + 10',why:'В каждом из трёх наборов есть 2 ручки; дополнительные 4 предмета считают один раз.',full:'3·(4 + 2) + 4'},
  {story:'В четырёх коробках было по (x + 1) фишке. Всего убрали 3 фишки. Сколько осталось?',menu:['4(x + 1 − 3)','4(x + 1) − 3','4x + 1 − 3'],c:4,d:1,x:2,short:'4x + 1',why:'По одной добавочной фишке в каждой коробке, а 3 убрали один раз.',full:'4·(2 + 1) − 3'},
  {story:'Купили два набора, в каждом по (x + 5) наклеек. Потом подарили 8 наклеек из всей покупки. Сколько осталось?',menu:['2x + 5 − 8','2(x + 5 − 8)','2(x + 5) − 8'],c:2,d:2,x:3,short:'2x + 2',why:'Двойка относится к двум частям каждого набора. Восемь вычитают из общего числа один раз.',full:'2·(3 + 5) − 8'}
 ];
 host.innerHTML='<label>Условие<select id="chainCase"><option>Наборы канцтоваров</option><option>Фишки в коробках</option><option>Наклейки</option></select></label><p id="chainStory"></p><div id="chainS1"><h3>1. Составь выражение</h3><label>Выражение по условию<select id="chainChoice"></select></label><button type="button" id="chainCheck1">Проверить выражение</button></div><div id="chainS2" hidden><h3>2. Преобразуй до ax + b</h3><div class="frac-form"><label>Коэффициент a<input type="number" id="chainA" step="1"></label><label>Постоянное слагаемое b<input type="number" id="chainB" step="1"></label></div><button type="button" id="chainCheck2">Проверить преобразование</button></div><div id="chainS3" hidden><h3 id="chainX"></h3><div class="frac-form"><label>Значение исходного выражения<input type="number" id="chainRaw"></label><label>Значение упрощённого выражения<input type="number" id="chainSimple"></label></div><button type="button" id="chainCheck3">Проверить оба значения</button></div><p class="clue status" id="modelOut" role="status"></p>';
 const $=id=>host.querySelector('#'+id),report=(s,b)=>{const o=$('modelOut');o.textContent=s;if(b===undefined)delete o.dataset.ok;else o.dataset.ok=b};
 let e,j;
 const reset=()=>{
  j=$('chainCase').selectedIndex;e=examples[j];$('chainStory').textContent=e.story;$('chainChoice').innerHTML='<option value="">Выбери</option>'+e.menu.map((x,i)=>`<option value="${i}">${x}</option>`).join('');
  $('chainS2').hidden=$('chainS3').hidden=true;clear();report('Назови переменную и отличи повторяющиеся части от разовых.');
 };
 function clear(){for(const id of ['chainA','chainB','chainRaw','chainSimple'])$(id).value='';}
 $('chainCase').onchange=reset;
 $('chainChoice').onchange=()=>{$('chainS2').hidden=$('chainS3').hidden=true;clear();report('Выражение изменилось. Проверь первый шаг заново.')};
 $('chainCheck1').onclick=()=>{
  if($('chainChoice').value===''||+$('chainChoice').value!==j){report('Пока не совпало. '+e.why,false);return;}
  $('chainS2').hidden=false;report('Выражение верно. Раскрой скобки и собери постоянные слагаемые.',true);$('chainA').focus();
 };
 for(const id of ['chainA','chainB'])$(id).addEventListener('input',()=>{$('chainS3').hidden=true;$('chainRaw').value=$('chainSimple').value='';report('Коэффициенты изменились. Перепроверь преобразование на шаге 2.')});
 $('chainCheck2').onclick=()=>{
  if($('chainA').valueAsNumber!==e.c||$('chainB').valueAsNumber!==e.d){report('Проверь, что множитель умножает каждое слагаемое в скобках. Затем учти разовое слагаемое с его знаком.',false);return;}
  $('chainS3').hidden=false;$('chainX').textContent=`3. Подставь x = ${e.x} в обе записи`;report(`Верно: ${e.short}. Теперь сверь значения обеих записей.`,true);$('chainRaw').focus();
 };
 for(const id of ['chainRaw','chainSimple'])$(id).addEventListener('input',()=>report('Значение изменилось. Перепроверь оба результата подстановки на шаге 3.'));
 $('chainCheck3').onclick=()=>{
  const a=$('chainRaw').valueAsNumber,b=$('chainSimple').valueAsNumber,n=e.x*e.c+e.d;
  if(a!==n||b!==n){report(a===b?'Одинаковое, но неверное значение не подтверждает решение. Сначала вычисли скобки в исходной записи.':'Пока ответы различаются. Подставь одно и то же x в обе записи, затем проверь порядок действий.',false);return;}
  report(`Цепочка верна. Исходная запись: ${e.full} = ${n}; упрощённая: ${e.c}·${e.x} + ${e.d} = ${n}. Подстановка проверяет этот пример, а тождественность следует из преобразований.`,true);
 };
 for(const [inputs,id] of [[['chainChoice'],'chainCheck1'],[['chainA','chainB'],'chainCheck2'],[['chainRaw','chainSimple'],'chainCheck3']])for(const i of inputs)$(i).addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();$(id).click()}});
 reset();
};
M.rawFrequency7=host=>{
 const names=[1,2,3],entries=names.map(i=>`<tr><th scope="row">${i}</th><td><label>Сколько раз<input id="fqC${i}" type="number" min="0" max="24" step="1" aria-label="Абсолютная частота для ${i}"></label></td><td><label>Доля<input id="fqP${i}" inputmode="text" aria-label="Относительная частота для ${i}"></label></td></tr>`).join('');
 host.innerHTML='<p>Доставай бумажные жетоны с числами 1, 2 или 3 и записывай их по одному. Для раздатки собери восемь жетонов. Для тренировки можно проверить и короткий журнал. Не вводи имена и другие сведения об учениках.</p><div class="row">'+names.map(i=>`<button type="button" data-fq="${i}">Записать жетон ${i}</button>`).join('')+'<button type="button" id="fqUndo">Убрать последний</button><button type="button" id="fqReset">Начать сбор заново</button></div><p id="fqLog" aria-live="polite"></p><h3>Таблица по журналу</h3><table style="width:100%;table-layout:fixed;overflow-wrap:anywhere;font-size:.86em"><colgroup><col style="width:20%"><col style="width:40%"><col style="width:40%"></colgroup><thead><tr><th scope="col">Значение</th><th scope="col">Абсолютная</th><th scope="col">Относительная</th></tr></thead><tbody>'+entries+'</tbody></table><button type="button" id="fqCheck">Проверить таблицу</button><p class="status clue" id="modelOut" role="status"></p>';
 const $=id=>host.querySelector('#'+id),vals=[];
 function msg(s,b){$('modelOut').textContent=s;if(b===undefined)delete $('modelOut').dataset.ok;else $('modelOut').dataset.ok=b}
 function draw(m=''){const n=vals.length; const size=n<=8?`Собрано ${n} из 8 для раздатки.`:`Собрано ${n}. Для раздатки нужно ровно 8.`; $('fqLog').textContent=size+(n?' Журнал по порядку: '+vals.join(', ')+'.':'');msg(m); }
 function empty(){names.forEach(i=>{ $('fqC'+i).value='';$('fqP'+i).value=''; });}
 host.querySelectorAll('[data-fq]').forEach(btn=>btn.onclick=()=>{if(vals.length>=24){msg('В учебном журнале не больше 24 наблюдений.',false);return;}vals.push(+btn.dataset.fq);empty();draw('Журнал обновлён. Подсчитай частоты заново.');});
 $('fqUndo').onclick=()=>{if(vals.length){vals.pop();empty();draw('Последнее наблюдение убрано. Пересчитай частоты по журналу.');}};$('fqReset').onclick=()=>{vals.length=0;empty();draw();};
 function check(){
  const n=vals.length;if(!n){msg('Сначала собери наблюдения; у пустого списка относительная частота не определена.',false);return;}
  const c=names.map(i=>$('fqC'+i).valueAsNumber);
  if(c.some(x=>!Number.isInteger(x)||x<0)){msg('Для каждой категории введи целую неотрицательную абсолютную частоту.',false);return;}
  const s=c.reduce((a,b)=>a+b,0);if(s!==n){msg(`Сумма частот ${s}, в журнале ${n}. Проверь, не пропустил ли ты жетон.`,false);return;}
  for(const i of names)if(c[i-1]!==vals.filter(x=>x===i).length){msg(`Общая сумма совпала, но пересчитай жетоны с числом ${i}.`,false);return;}
  let r;try{r=names.map(i=>parse($('fqP'+i).value));}catch(e){msg('Запиши все доли как дроби или точные десятичные числа. '+e.message,false);return;}
  const sum=r.reduce((a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),[0n,1n]);
  if(!eq(sum,[1n,1n])){msg(`Доли в сумме дают ${ratText(sum)}, а должны 1. Знаменатель — число всех наблюдений (${n}).`,false);return;}
  for(const i of names)if(!eq(r[i-1],rat(BigInt(c[i-1]),BigInt(n)))){msg(`Проверь долю для ${i}: в числителе его частота, в знаменателе объём журнала.`,false);return;}
  msg(`${n===8?'Таблица верна. Раздатка: все 8 наблюдений учтены.':'Таблица совпадает с журналом. Для раздатки нужно ровно 8 наблюдений.'} Частоты: ${c.join(', ')}; доли: ${r.map(ratText).join(', ')}. Сумма частот ${n}; сумма долей 1.`,true);
 }
 $('fqCheck').onclick=check;host.querySelectorAll('input').forEach(i=>{i.oninput=()=>msg('Таблица изменена. Перепроверь частоты и доли.');i.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}}});
 draw();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
function fractions(host,files,headings){
 const sel=(id,label,opts)=>'<label>'+label+'<select id="'+id+'">'+opts.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label>';
 host.innerHTML=sel('flRow','Сценарий для занятия',headings)+ '<div id="flCases"></div><h3 id="flExpr"></h3><div class="frac-form"><label>Прогноз: общий знаменатель<input id="flD" inputmode="numeric"></label><label>Прогноз: значение<input id="flVal" placeholder="Дробь или смешанное число"></label></div><button id="flCheck" type="button">Проверить прогноз и расчёт</button><div id="flPic"></div><p class="status clue" id="modelOut" role="status"></p>';
 const $=id=>host.querySelector('#'+id);
 let t;
 const say=(s,ok)=>{const p=$('modelOut');p.textContent=s;if(ok===undefined)delete p.dataset.ok;else p.dataset.ok=ok;};
 function clear(){ $('flPic').replaceChildren();say('Поля изменились. Снова проверь общий знаменатель и ответ.'); }
 function present(){
  t=files[+$('flRow').value][+$('flCase').value];
  $('flExpr').textContent=t.join(' ');$('flD').value=$('flVal').value='';$('flPic').replaceChildren();
  say('Сначала предположи, на сколько одинаковых долей нужно разделить целую полоску.');
 }
 function scenario(){
  $('flCases').innerHTML=sel('flCase','Действие',files[+$('flRow').value].map(t=>t.join(' ')));
  $('flCase').onchange=present;present();
 }
 function check(){
  const [la,op,lb]=t;
  // Use written denominators for the common-denominator step, even with reducible fractions.
  const written=s=>BigInt(s.match(/\/(\d+)$/)?.[1]||1);
  const da=written(la),db=written(lb),l=da*db/gcd(da,db);
  try {
   if(!/^\d+$/.test($('flD').value.trim())||$('flD').value.trim().length>3)throw Error('Введи положительный общий знаменатель целым числом.');
   const d=BigInt($('flD').value.trim());
   if(!d||d%da||d%db){say('Этот знаменатель должен делиться на '+da+' и на '+db+'. Не складывай знаменатели.',false);return;}
   if(d>60n){say('Такой знаменатель может быть общим, но для рисунка выбери не больше 60. Наименьший общий помогает уместить доли.',false);return;}
   const a=parse(la),b=parse(lb),result=rat(a[0]*b[1]+(op==='+'?1n:-1n)*b[0]*a[1],a[1]*b[1]);
   const prediction=parse($('flVal').value),ok=eq(prediction,result);
   if(!ok){const hint=op==='−'&&la.includes(' ')?'Если долей в первой дробной части не хватает, разменяй одну целую на '+d+' долей.':op==='−'&&!la.includes('/')?'Представь каждую целую как '+d+'/'+d+'.':'После приведения складывай или вычитай только числа долей; при переносе '+d+' долей образуют целую.';
    say('Знаменатель подходит, но прогноз значения не совпал. '+hint,false);return;}
   const na=a[0]*d/a[1],nb=b[0]*d/b[1],nr=result[0]*d/result[1],scale=Number(d);
   const whole=Math.ceil(Number([na,nb,nr].reduce((z,n)=>n>z?n:z,0n))/scale),total=Math.max(1,whole)*scale;
   const w=440/total,y=[28,70,112], labels=['Первая','Вторая','Ответ'];
   const colors=['#067c73','#975c31','#2b639c'];
   const body=[na,nb,nr].map((n,i)=>{
    const lines=Array.from({length:total+1},(_,j)=>`<path d="M${70+j*w} ${y[i]}v19" stroke="#244657" stroke-width="${j%scale===0?1.35:.3}"/>`).join('');
    return `<text x="5" y="${y[i]+14}">${labels[i]}</text><rect x="70" y="${y[i]}" width="${w*Number(n)}" height="19" fill="${colors[i]}"/><rect x="70" y="${y[i]}" width="440" height="19" fill="none" stroke="#244657"/>`+lines;
   }).join('');
   $('flPic').innerHTML='<div class="svgframe"><svg viewBox="0 0 520 143" role="img" aria-label="Три одинаково размеченные полоски; усиленные линии отделяют целые.">'+body+'</svg></div>';
   const rem=result[0]%result[1],wh=result[0]/result[1],mixed=wh>0n&&rem?' = '+wh+' '+rem+'/'+result[1]:'';
   const rawText=`${nr}/${d}`, simplified=ratText(result);
   say(`Верно: ${na}/${d} ${op} ${nb}/${d} = ${rawText}${rawText===simplified?'':' = '+simplified}${mixed}. Толстая черта отделяет целую. Наименьший общий знаменатель: ${l}.`,true);
  } catch(e){say(e.message,false);}
 }
 $('flRow').onchange=scenario;$('flCheck').onclick=check;for(const id of ['flD','flVal']){const p=$(id);p.oninput=clear;p.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}};}
 scenario();
}
M.fractionAddSub66=host=>fractions(host,[[["3/8","+","2/8"],["7/9","−","2/9"],["1/2","+","1/3"],["3/4","−","1/6"]],[["2/7","+","4/7"],["8/11","−","5/11"],["1/2","+","1/8"],["5/6","−","1/3"]],[["3/10","+","1/10"],["9/14","−","3/14"],["2/3","+","1/6"],["7/8","−","1/4"]],[["4/9","+","2/9"],["5/6","−","2/6"],["3/5","+","1/2"],["7/10","−","1/4"]],[["3/7","+","2/7"],["8/13","−","3/13"],["2/5","+","1/10"],["5/8","−","1/6"]]],["Печатный КТП №46","Печатный КТП №47","Печатный КТП №48","Печатный КТП №49","Печатный КТП №50"]);
M.mixedOperations66=host=>fractions(host,[[["3","−","3/4"],["1 3/4","+","2 1/2"],["3 1/4","−","1 3/4"]],[["4","−","5/6"],["2 2/3","+","1 5/6"],["4 1/3","−","2 5/6"]],[["2","−","3/8"],["1 1/2","+","3 3/8"],["5 1/8","−","2 3/4"]],[["5","−","2/3"],["3 2/3","+","1 5/6"],["4 1/6","−","2 2/3"]],[["4","−","7/10"],["2 3/5","+","1 7/10"],["5 1/2","−","3 4/5"]],[["3","−","5/12"],["2 3/4","+","1 5/6"],["5 1/3","−","2 3/4"]]],["Печатный КТП №51","Печатный КТП №52","Печатный КТП №53","Печатный КТП №54","Печатный КТП №55","Печатный КТП №56"]);
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
M.platonic67=h=>{
 const ns=['А','Б','В','Г','Д','Е'],order=[3,1,5,4,0,2],names=SOLIDS.map(d=>d[0]);
 const e=k=>h.querySelector('#'+k);
 h.innerHTML='<div class="frac-form"><label>Образец<select id="psShape">'+ns.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Поворот <input type="range" id="psYaw" min="0" max="360" value="24" step="6"></label></div><div class="svgframe"><svg id="psView" viewBox="0 0 460 300" role="img" aria-label="Объёмный многогранник. Оранжевые грани сходятся в отмеченной вершине."></svg></div><p id="psClue" class="clue">Поворотом найди форму граней. Оранжевые грани сходятся в отмеченной вершине.</p><div class="frac-form"><label>Вид<select id="psKind"><option value="">Выбери</option>'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><label>Сколько граней всего?<input id="psF" type="number" min="1" max="30"></label></div><button id="psCheck" type="button">Проверить</button><p class="status" role="status" id="modelOut"></p>';
 const say=(m,ok)=>{const x=e('modelOut');x.textContent=m;if(ok===undefined)delete x.dataset.ok;else x.dataset.ok=ok;};
 const current=()=>order[+e('psShape').value];
 const resetAnswer=()=>{e('psKind').value=e('psF').value='';say('Предскажи вид и число граней.');};
 function draw(){
  const [, ,vertices,faces]=SOLIDS[current()],u=Number(e('psYaw').value)*Math.PI/180, c=Math.cos(u),s=Math.sin(u),t=.37;
  const v=vertices.map(([x,y,z])=>{const a=c*x+s*z,b=c*z-s*x;return [a,Math.cos(t)*y-Math.sin(t)*b, Math.sin(t)*y+Math.cos(t)*b];});
  e('psYaw').setAttribute('aria-valuetext',e('psYaw').value+' градусов');
  const front=v.reduce((z,p,i)=>p[2]>v[z][2]?i:z,0);
  const point=i=>[Math.round(230+115*v[i][0]),Math.round(152-115*v[i][1])];
  const vis=faces.map((f,i)=>{const [a,b,c]=f.slice(0,3).map(j=>v[j]);return {f,i,vis:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>1e-8,z:f.reduce((x,j)=>x+v[j][2],0)/f.length};}).filter(x=>x.vis).sort((a,b)=>a.z-b.z);
  e('psView').innerHTML=vis.map(({f,i})=>`<polygon points="${f.map(j=>point(j).join(',')).join(' ')}" fill="${f.includes(front)?['#ffe3a1','#ffcc70','#ffd990'][i%3]:['#b0e5df','#c3d8ff','#a9d6ef'][i%3]}" stroke="#23435a" stroke-width="2" stroke-linejoin="round"/>`).join('')+`<circle cx="${point(front)[0]}" cy="${point(front)[1]}" r="5" fill="#172c42" stroke="white" stroke-width="1.5"/>`;
 }
 function check(){
  const i=current(),[name,form,v,f]=SOLIDS[i],guess=e('psKind').value,n=e('psF').valueAsNumber;
  if(guess===''||!Number.isInteger(n)||n<1||n>30){say('Выбери вид фигуры и укажи целое число граней от 1 до 30.',false);return;}
  if(+guess!==i||n!==f.length){say(i===5?'Проверь не только рёбра: у основания и боковых граней разные формы. Посчитай и основание.':`Посмотри, как сходятся грани. Форма каждой грани: ${form}. При счёте поверни модель и учти обратную сторону.`,false);return;}
  const m=f.map(x=>x.length),at=v.map((_,i)=>f.filter(x=>x.includes(i)).length);
  say(i===5?'Верно. Граней 5, есть квадрат и треугольники. В разных вершинах сходится разное число граней. Это не правильный многогранник.':`Верно. ${name}: граней ${f.length}, вершины: ${v.length}. Грани — ${form}. В этой вершине сходятся ${({3:'три грани',4:'четыре грани',5:'пять граней'})[at[0]]}.`,true);
 }
 e('psShape').onchange=()=>{resetAnswer();draw();};e('psYaw').oninput=draw;e('psCheck').onclick=check;
 for(const id of ['psKind','psF']){const x=e(id);x.oninput=()=>say('Ответ изменился. Проверь выбор вида и число граней.');x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}
 resetAnswer();draw();
};
M.linearIneqChain67=h=>{
 const D=[
  ['2(x + 3) − 1 < 4x + 1','−2x < −4',-2,-4,'<','>',3],
  ['5(x − 1) + 2 ≥ 2x + 3','3x ≥ 6',3,6,'≥','≥',2],
  ['3(x + 2) − 5 ≤ x − 3','2x ≤ −4',2,-4,'≤','≤',-1],
  ['4 − 2(x + 1) > x + 5','−3x > 3',-3,3,'>','<',-2]
 ],signs=['<','≤','>','≥'],e=k=>h.querySelector('#'+k);
 h.innerHTML='<label>Исходное неравенство <select id="liCase">'+D.map(t=>'<option>'+safe(t[0])+'</option>').join('')+'</select></label><h3>1. Приведи к виду kx ⋚ b</h3><p>Вычти правый член с x из обеих частей; постоянные оставь справа.</p><div class="frac-form"><label>k<input id="liK" inputmode="numeric"></label><label>b<input id="liB" inputmode="numeric"></label></div><h3>2. Предскажи границу и направление</h3><div class="frac-form"><label>Знак в решении <select id="liSign"><option value="">Выбери</option>'+signs.map(s=>'<option>'+safe(s)+'</option>').join('')+'</select></label><label>Граница<input id="liBound" inputmode="text"></label><label id="liPointLabel" for="liMembership"></label><select id="liMembership"><option value="">Выбери</option><option>Входит</option><option>Не входит</option></select></div><button type="button" id="liCheck">Проверить цепочку</button><div id="liPlot"></div><p class="status" id="modelOut" role="status"></p>';
 const cur=()=>D[e('liCase').selectedIndex],status=(s,ok)=>{const n=e('modelOut');n.textContent=s;if(ok===undefined)delete n.dataset.ok;else n.dataset.ok=ok;};
 function clear(s){e('liPlot').replaceChildren();status(s);}
 function reset(){for(const x of ['liK','liB','liSign','liBound','liMembership'])e(x).value='';e('liPointLabel').textContent='Число '+cur()[6]+' входит в решение?';clear('Сначала перенеси члены, затем раздели обе части на k.');}
 function check(){
  const [,reduced,k,b,initial,sign,px]=cur(),edge=b/k;
  try{
   if(!eq(parse(e('liK').value),rat(BigInt(k),1n))||!eq(parse(e('liB').value),rat(BigInt(b),1n))){status('Перепроверь раскрытие скобок и перенос: вычитание одного и того же выражения из обеих частей знак не меняет.',false);return;}
   if(!eq(parse(e('liBound').value),rat(BigInt(b),BigInt(k)))){status('Граница — частное b : k. Перепроверь знак частного.',false);return;}
   if(e('liSign').value!==sign){status(!e('liSign').value?'Выбери знак.':k<0?'После деления на отрицательное k разверни знак; строгость сохраняется.':'После деления на положительное k направление и строгость сохраняются.',false);return;}
   const closed=sign.includes('=')||sign==='≤'||sign==='≥',right=sign==='>'||sign==='≥';
   const member=px===edge?closed:right?px>edge:px<edge;
   if(e('liMembership').value!==(member?'Входит':'Не входит')){status('Проверь выбранное число подстановкой в исходное неравенство, а на границе — строгость знака.',false);return;}
   const x=237,side=right?425:50,u=px===edge?x:x+Math.sign(px-edge)*85;
   e('liPlot').innerHTML=`<svg viewBox="0 0 480 112" role="img" aria-label="Числовой луч ${right?'вправо':'влево'}, граница ${edge} ${closed?'включена':'исключена'}."><path d="M 32 55 H 449" stroke="#385269"/><path d="M ${x} 55 H ${side}" stroke="#087a75" stroke-width="5"/><polygon points="${side},55 ${side+(right?-13:13)},47 ${side+(right?-13:13)},63" fill="#087a75"/><circle cx="${x}" cy="55" r="7" fill="${closed?'#087a75':'white'}" stroke="#087a75" stroke-width="3"/><text x="${x}" y="87" text-anchor="middle">${edge}</text><text x="${u}" y="31" text-anchor="middle">Проверка: ${px}</text></svg>`;
   status(`Верно: ${reduced}, значит x ${sign} ${edge}. Граница ${closed?'включена':'исключена'}; проверочное число ${px} ${member?'входит':'не входит'}.`,true);
  }catch(err){status(err.message,false);}
 }
 e('liCase').onchange=reset;e('liCheck').onclick=check;
 for(const id of ['liK','liB','liSign','liBound','liMembership']){const i=e(id);i.oninput=()=>clear('Ответ изменился. Перепроверь цепочку.');i.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();check();}};}
 reset();
};

const SOLIDS=[["Тетраэдр","равносторонние треугольники",[[0.57735,0.57735,0.57735],[-0.57735,-0.57735,0.57735],[-0.57735,0.57735,-0.57735],[0.57735,-0.57735,-0.57735]],[[1,0,2],[3,0,1],[3,1,2],[2,0,3]]],["Куб","квадраты",[[-0.57735,-0.57735,-0.57735],[-0.57735,-0.57735,0.57735],[-0.57735,0.57735,-0.57735],[-0.57735,0.57735,0.57735],[0.57735,-0.57735,-0.57735],[0.57735,-0.57735,0.57735],[0.57735,0.57735,-0.57735],[0.57735,0.57735,0.57735]],[[6,4,0,2],[1,0,4,5],[5,4,6,7],[3,2,0,1],[7,6,2,3],[3,1,5,7]]],["Октаэдр","равносторонние треугольники",[[-1.0,0.0,0.0],[1.0,0.0,0.0],[0.0,-1.0,0.0],[0.0,1.0,0.0],[0.0,0.0,-1.0],[0.0,0.0,1.0]],[[2,0,4],[4,1,2],[5,0,2],[2,1,5],[3,1,4],[4,0,3],[5,1,3],[3,0,5]]],["Додекаэдр","правильные пятиугольники",[[-0.57735,-0.57735,-0.57735],[-0.57735,-0.57735,0.57735],[-0.57735,0.57735,-0.57735],[-0.57735,0.57735,0.57735],[0.57735,-0.57735,-0.57735],[0.57735,-0.57735,0.57735],[0.57735,0.57735,-0.57735],[0.57735,0.57735,0.57735],[0.0,-0.356822,-0.934172],[0.0,-0.356822,0.934172],[0.0,0.356822,-0.934172],[0.0,0.356822,0.934172],[-0.934172,0.0,-0.356822],[0.934172,0.0,-0.356822],[-0.934172,0.0,0.356822],[0.934172,0.0,0.356822],[-0.356822,-0.934172,0.0],[-0.356822,0.934172,0.0],[0.356822,-0.934172,0.0],[0.356822,0.934172,0.0]],[[14,12,0,16,1],[3,17,2,12,14],[5,9,1,16,18],[18,16,0,8,4],[6,13,4,8,10],[10,8,0,12,2],[5,18,4,13,15],[6,10,2,17,19],[15,13,6,19,7],[3,14,1,9,11],[11,9,5,15,7],[19,17,3,11,7]]],["Икосаэдр","равносторонние треугольники",[[0.0,-0.525731,-0.850651],[0.0,-0.525731,0.850651],[0.0,0.525731,-0.850651],[0.0,0.525731,0.850651],[-0.850651,0.0,-0.525731],[0.850651,0.0,-0.525731],[-0.850651,0.0,0.525731],[0.850651,0.0,0.525731],[-0.525731,-0.850651,0.0],[-0.525731,0.850651,0.0],[0.525731,-0.850651,0.0],[0.525731,0.850651,0.0]],[[4,0,8],[9,2,4],[5,0,2],[2,0,4],[10,1,8],[10,0,5],[8,0,10],[9,4,6],[6,4,8],[8,1,6],[6,1,3],[6,3,9],[9,3,11],[11,2,9],[5,2,11],[10,5,7],[3,1,7],[7,1,10],[11,3,7],[7,5,11]]],["Не является правильным","квадрат и равносторонние треугольники",[[-0.693375,-0.693375,-0.196116],[-0.693375,0.693375,-0.196116],[0.693375,-0.693375,-0.196116],[0.693375,0.693375,-0.196116],[0.0,0.0,0.784465]],[[4,0,2],[1,0,4],[4,2,3],[3,1,4],[2,0,1,3]]]];
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
const cases=[
 ['x > −2',-2,Infinity,false,false,['x ≥ −2','x > −2','x < −2']],
 ['x ≤ 1',-Infinity,1,false,true,['x ≤ 1','x < 1','x ≥ 1']],
 ['−3 ≤ x < 2',-3,2,true,false,['−3 ≤ x ≤ 2','−3 < x < 2','−3 ≤ x < 2']],
 ['−1 < x ≤ 3',-1,3,false,true,['−1 ≤ x ≤ 3','−1 < x ≤ 3','−1 < x < 3']],
 ['x ≥ 0',0,Infinity,true,false,['x > 0','x ≥ 0','x ≤ 0']],
 ['x < −1',-Infinity,-1,false,false,['x < −1','x ≤ −1','x > −1']]
 ];
 const shown=n=>n===Infinity?'+∞':n===-Infinity?'−∞':String(n).replace('-','−');
 const interval=(l,r,lc,rc)=>(lc?'[':'(')+shown(l)+'; '+shown(r)+(rc?']':')');
 function draw(l,r,lc,rc){
  const X=n=>n===-Infinity?40:n===Infinity?440:240+36*n;
  const left=X(l),right=X(r),has=Number.isFinite(l)||Number.isFinite(r);
  const line=has?`<path d="M ${left} 58 H ${right}" stroke="#0b827a" stroke-width="6"/>`:'';
  const edge=(n,closed,dir)=>Number.isFinite(n)?`<circle cx="${X(n)}" cy="58" r="6.5" fill="${closed?'#0b827a':'white'}" stroke="#0b827a" stroke-width="2.4"/>`:
   `<polygon points="${X(n)},58 ${X(n)+dir*14},50 ${X(n)+dir*14},66" fill="#0b827a"/>`;
  const ticks=Array.from({length:11},(_,i)=>i-5).map(n=>`<path d="M ${X(n)} 54 v 9" stroke="#385269"/><text x="${X(n)}" y="85" text-anchor="middle" fill="#17344a" font-size="14">${shown(n)}</text>`).join('');
  return `<div class="svgframe"><svg viewBox="0 0 480 100" role="img" aria-label="${has?'Отмечен промежуток '+interval(l,r,lc,rc)+'.':'Пустая числовая прямая от минус пяти до пяти.'}"><path d="M28 58 H451" stroke="#385269" stroke-width="1.5"/><path d="M451 58l-7 -4v8z" fill="#385269"/>${ticks}${line}${has?edge(l,lc,1)+edge(r,rc,-1):''}</svg></div>`;
 }
 const values='<option value="">Выбери</option><option value="-Infinity">−∞</option>'+Array.from({length:11},(_,j)=>`<option value="${j-5}">${shown(j-5)}</option>`).join('')+'<option value="Infinity">+∞</option>';
 const delay='Ответ изменился. Проверь стороны и границы заново.';
 function lesson(h,mode){
  const e=k=>h.querySelector('#'+k);
  const endpoints='<div class="frac-form"><label>Левая граница <select id="il">'+values+'</select></label><label>Тип левой границы<select id="ilc"><option value="">Выбери</option><option value="0">Исключена</option><option value="1">Включена</option></select></label><label>Правая граница<select id="ir">'+values+'</select></label><label>Тип правой границы<select id="irc"><option value="">Выбери</option><option value="0">Исключена</option><option value="1">Включена</option></select></label></div>';
  h.innerHTML='<label>Пример<select id="icase">'+cases.map((_,i)=>'<option>Пример '+(i+1)+'</option>').join('')+'</select></label>'+(mode?'<label>Направление перевода<select id="imode"><option>Неравенство → промежуток</option><option>Промежуток → неравенство</option></select></label>':'')+'<h3 id="istart"></h3><div id="ivis"></div><div id="iwork"></div><button id="igo" type="button">Проверить</button><p class="status" role="status" id="modelOut"></p>';
  const state=()=>cases[e('icase').selectedIndex];
  const reverse=()=>mode&&e('imode').selectedIndex===1;
  const status=(msg,ok)=>{const s=e('modelOut');s.textContent=msg;if(ok===undefined)delete s.dataset.ok;else s.dataset.ok=ok;};
  const update=()=>{status(delay);
   const [,l,r,lc,rc]=state();if(!mode){
    const a=e('il').value,b=e('ir').value;
    const x=Number(a),y=Number(b),flagsA=e('ilc').value==='1',flagsB=e('irc').value==='1';
    e('ivis').innerHTML=a&&b&&x<y&&!(flagsA&&!Number.isFinite(x)||flagsB&&!Number.isFinite(y))?draw(x,y,flagsA,flagsB):draw(-Infinity,Infinity,false,false);
   }else if(!reverse()) e('ivis').innerHTML='';
  };
  function rebuild(){
   const [v,l,r,lc,rc,options]=state();
   e('istart').textContent=reverse()?'Промежуток: '+interval(l,r,lc,rc):'Условие: '+v;
   e('ivis').innerHTML=!mode?draw(-Infinity,Infinity,false,false):reverse()?draw(l,r,lc,rc):'';
   e('iwork').innerHTML=!mode?endpoints:reverse()?'<label>Неравенство<select id="ians"><option value="">Выбери</option>'+options.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>':'<label>Запиши промежуток<input id="ians" maxlength="30" placeholder="Например: (−∞; 3]"></label>';
   status(reverse()?'Квадратная скобка включает границу.':mode?'Сначала запиши промежуток и выбери тип скобок.':'Поставь обе границы. Если промежуток продолжается без конца, выбери соответствующую бесконечность и исключённый тип.');
   e('iwork').querySelectorAll('input,select').forEach(x=>{x.oninput=update;x.onchange=update;x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}}});
  }
  function from(s){
   const m=s.toLowerCase().replace(/[−–]/g,'-').replace(/\s+/g,'').match(/^([[(])([+-]?∞|[+-]?\d+)[;,]([+-]?∞|[+-]?\d+)([\])])$/);
   if(!m)return null;
   const cv=n=>n==='-∞'?-Infinity:n.endsWith('∞')?Infinity:Number(n);
   return [cv(m[2]),cv(m[3]),m[1]==='[',m[4]===']'];
  }
  function check(){
   const [ine,l,r,lc,rc]=state();
   if(reverse()){
    if(e('ians').value!==ine){status('Сверь направление знака и включение каждого конечного края.',false);return;}
    status('Верно: '+interval(l,r,lc,rc)+' означает '+ine+'.',true);return;
   }
   const a=mode?from(e('ians').value):[e('il').value,e('ir').value,e('ilc').value,e('irc').value].every(z=>z!=='')?[Number(e('il').value),Number(e('ir').value),e('ilc').value==='1',e('irc').value==='1']:null;
   if(!a){status(mode?'Нужны две скобки и два края, разделённые точкой с запятой. Например: (−∞; 3].':'Выбери оба края и тип каждого края.',false);return;}
   if((a[2]&&!Number.isFinite(a[0]))||(a[3]&&!Number.isFinite(a[1]))){status('Бесконечность не является числом. У неё всегда круглая скобка и нет закрашенной точки.',false);return;}
   if(a[0]>=a[1]||a[0]!==l||a[1]!==r){status('Проверь, в какую сторону уходят подходящие числа и какая граница слева.',false);return;}
   if(a[2]!==lc||a[3]!==rc){status('Проверь, входит ли сама граница: строгий знак — пустая точка и круглая скобка.',false);return;}
   e('ivis').innerHTML=draw(l,r,lc,rc);status('Верно: '+ine+' соответствует '+interval(l,r,lc,rc)+'.',true);
  }
  e('igo').onclick=check;e('icase').onchange=rebuild;if(mode)e('imode').onchange=rebuild;rebuild();
 }
 M.ineqRay68=h=>lesson(h,false);M.intervalNotation68=h=>lesson(h,true);
})();
;(()=>{
const D=[
 {a:2,closed:false, probe:[-2,0,2], name:'Граница 2: строгая внутри', answer:[0,1,0]},
 {a:3,closed:true,probe:[-3,0,4],name:'Граница 3: включена внутри',answer:[1,1,0]},
 {a:0,closed:true,probe:[-1,0,1],name:'Нулевой радиус: точка или два луча?',answer:[0,1,0]}
 ];
globalThis.SERIES_MODELS.modSystem69=h=>{
 const e=k=>h.querySelector('#'+k);
 const group=(i)=>'<label id="mbLabel'+i+'" for="mb'+i+'"></label><select id="mb'+i+'"><option value="">Выбери</option><option value="1">Только в системе</option><option value="0">Только в задаче с модулем</option><option value="2">В обоих</option><option value="3">Ни в одном</option></select>';
 h.innerHTML='<label>Исследование<select id="mbCase">'+D.map(d=>'<option>'+safe(d.name)+'</option>').join('')+'</select></label><h3 id="mbSystem"></h3><h3 id="mbAbs"></h3><p>По каждому числу предскажи, где оно подходит. Проверь расчётом и сравни обе области на прямой.</p><div class="frac-form">'+[0,1,2].map(group).join('')+'</div><button type="button" id="mbCheck">Проверить прогноз</button><div id="mbFigure"></div><p id="modelOut" class="status" role="status"></p>';
 const get=()=>D[e('mbCase').selectedIndex];
 const say=(s,ok)=>{const el=e('modelOut');el.textContent=s;if(ok===undefined)delete el.dataset.ok;else el.dataset.ok=ok};
 const n=x=>x<0?'−'+Math.abs(x):String(x);
 const reset=()=>{const d=get(),a=d.a;e('mbSystem').textContent='Система: x '+(d.closed?'≥':'>')+' '+n(-a)+' и x '+(d.closed?'≤':'<')+' '+a;e('mbAbs').textContent='Модуль: |x| '+(d.closed?'>':'≥')+' '+a;d.probe.forEach((v,j)=>{e('mbLabel'+j).textContent='Число '+n(v);e('mb'+j).value='';});e('mbFigure').replaceChildren();say('Сначала проверь знаки у обеих границ.');};
 function render(d){
  const X=x=>245+x*34, marker=(x,y,inc)=>`<circle cx="${X(x)}" cy="${y}" r="6" stroke="#07594f" fill="${inc?'#07594f':'white'}" stroke-width="2"/>`;
  const ray=(a,b,y)=>`<path d="M ${a} ${y} H ${b}" stroke="#087f75" stroke-width="5"/>`;
  const axis=y=>`<path d="M52 ${y} H438" stroke="#526875"/>`+d.probe.map(v=>`<text x="${X(v)}" y="${y+26}" text-anchor="middle">${n(v)}</text>`).join('');
  const a=d.a;
  let inside=ray(X(-a),X(a),58)+marker(-a,58,d.closed)+(a?marker(a,58,d.closed):'');
  let outside=ray(52,X(-a),124)+ray(X(a),438,124)+marker(-a,124,!d.closed)+(a?marker(a,124,!d.closed):'')+'<path d="M52 124l9 -6v12z M438 124l-9 -6v12z" fill="#087f75"/>';
  return `<div class="svgframe"><svg viewBox="0 0 490 165" role="img" aria-label="Система: ${a?'средний промежуток':'только ноль'}. Модуль: внешние лучи."><text x="52" y="25">Система: оба условия</text><text x="52" y="106">Модуль: один из внешних лучей</text>${axis(58)}${inside}${axis(124)}${outside}</svg></div>`;
 }
 function check(){
  const d=get();
  const bad=d.probe.findIndex((v,j)=>e('mb'+j).value===''||Number(e('mb'+j).value)!==d.answer[j]);
  if(bad>=0){const v=d.probe[bad];say(`Проверь ${n(v)}: модуль равен ${Math.abs(v)}. Для системы проверь оба неравенства; на границе посмотри, разрешено ли равенство.`,false);return;}
  e('mbFigure').innerHTML=render(d);say('Верно. Система берёт пересечение, а внешняя область модуля состоит из двух лучей: подходит левый или правый.',true);
 }
 e('mbCase').onchange=reset;e('mbCheck').onclick=check;for(const i of [0,1,2]){e('mb'+i).oninput=()=>{e('mbFigure').replaceChildren();say('Ответ изменился. Проверь число в обоих условиях.');};e('mb'+i).onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}
 reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
const X=x=>230+27*x,Y=y=>165-27*y;
const grid=Array.from({length:11},(_,i)=>i-5).map(i=>`<path d="M ${X(i)} ${Y(5)}V${Y(-5)} M ${X(-5)} ${Y(i)}H${X(5)}" stroke="${i?'#d2dfe6':'#33536c'}" stroke-width="${i?1:2}"/><text x="${X(i)}" y="${Y(0)+17}" text-anchor="middle" font-size="12">${i===0?'':i}</text><text x="${X(0)-12}" y="${Y(i)-3}" text-anchor="end" font-size="12">${i===0?'0':i}</text>`).join('')+'<text x="376" y="168" font-size="15">x</text><text x="235" y="26" font-size="15">y</text>';
const say=(q,s,ok)=>{const el=q('modelOut');el.textContent=s;if(ok===undefined)delete el.dataset.ok;else el.dataset.ok=ok};
const put=(p,n,c,dx=8,dy=-8)=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5.5" fill="${c}" stroke="white" stroke-width="1.6"/><text x="${X(p[0])+dx}" y="${Y(p[1])+dy}" font-size="16" fill="${c}" font-weight="700">${n}</text>`;
const seg=(a,b,c)=>`<path d="M ${X(a[0])} ${Y(a[1])} L ${X(b[0])} ${Y(b[1])}" stroke="${c}" stroke-width="3.5" fill="none"/>`;
const nm=x=>String(x).replace('-','−');
M.segmentRelations70=h=>{
 const a=[
 [[-4,-2],[1,-2],[-2,2],[4,2],'Параллельны',false],
 [[-4,2],[4,-2],[-1,-2],[1,2],'Перпендикулярны',false],
 [[-3,-2],[1,2],[-3,1],[3,1],'Ни то ни другое',false],
 [[-3,-1],[3,2],[-4,1],[2,4],'Параллельны',true],
 [[-4,0],[4,0],[1,-4],[1,4],'Перпендикулярны',true]
 ];
 const e=k=>h.querySelector('#'+k);
 h.innerHTML='<label>Чертёж<select id="srCase">'+a.map((_,i)=>'<option>Чертёж '+(i+1)+'</option>').join('')+'</select></label><div class="svgframe"><svg id="srPlot" viewBox="0 0 460 318" role="img"></svg></div><label>Как расположены?<select id="srGuess"><option value="">Выбери</option><option>Параллельны</option><option>Перпендикулярны</option><option>Ни то ни другое</option></select></label><button id="srCheck" type="button">Проверить прогноз</button><p class="status" id="modelOut" role="status"></p>';
 const current=()=>a[e('srCase').selectedIndex];
 function draw(){
  const [p,q,u,v,,line]=current();
  function clip(p,q){
   const dx=q[0]-p[0],dy=q[1]-p[1],ts=[];
   for(const x of [-5,5])if(dx){const t=(x-p[0])/dx;if(Math.abs(p[1]+t*dy)<=5.00001)ts.push(t);}
   for(const y of [-5,5])if(dy){const t=(y-p[1])/dy;if(Math.abs(p[0]+t*dx)<=5.00001)ts.push(t);}
   return [Math.min(...ts),Math.max(...ts)].map(t=>[p[0]+t*dx,p[1]+t*dy]);
  }
  const A=line?clip(p,q):[p,q],B=line?clip(u,v):[u,v];
  e('srPlot').innerHTML=grid+seg(...A,'#10695f')+seg(...B,'#91401f')+put(p,'A','#10695f')+put(q,'B','#10695f')+put(u,'C','#91401f',7,17)+put(v,'D','#91401f',7,17);
  e('srPlot').setAttribute('aria-label',(line?'Две прямые через точки ':'Два отрезка с концами ')+[p,q,u,v].map((n,i)=>'ABCD'[i]+' ('+n.join('; ')+')').join(', ')+'.');
 }
 function reset(){e('srGuess').value='';draw();say(e,e('srCase').selectedIndex>=3?'Сравни две прямые. Точки помогают измерить направление.':'Сравни два отрезка. При пересечении проверь, образуется ли прямой угол.');}
 function check(){
  const [p,q,u,v,ans]=current(),g=e('srGuess').value,dx=q[0]-p[0],dy=q[1]-p[1],ex=v[0]-u[0],ey=v[1]-u[1];
  const a=ans==='Параллельны'?'У обеих одинаковый наклон, между ними сохраняется расстояние.':ans==='Перпендикулярны'?'Поверни направление первой на четверть оборота: получишь направление второй, с возможным изменением длины или разворотом.':'Направления различаются, а при пересечении нет прямого угла.';
  if(g===''){say(e,'Выбери одно описание.',false);return;}
  const details=`Изменение по клеткам: AB (${dx}; ${dy}), CD (${ex}; ${ey}). ${a}`;
  say(e,(g===ans?'Верно. ':'Проверь ещё раз. ')+details,g===ans);
 }
 e('srCase').onchange=reset;e('srGuess').oninput=()=>say(e,'Прогноз изменён. Проверь ещё раз.');e('srCheck').onclick=check;reset();
};
M.coordinatePoint70=h=>{
 const build=[[3,-2],[-2,4],[0,-3],[4,0],[-3,-1]],read=[[-4,2],[2,-3],[1,4],[0,3],[-3,0]];
 const e=k=>h.querySelector('#'+k);
 h.innerHTML='<div class="frac-form"><label>Действие<select id="cpMode"><option>Построй по координатам</option><option>Прочитай координаты</option></select></label><label>Задание<select id="cpCase">'+build.map((_,i)=>'<option>Задание '+(i+1)+'</option>').join('')+'</select></label></div><h3 id="cpTask"></h3><div class="svgframe"><svg id="cpPlot" viewBox="0 0 460 318" role="img"></svg></div><div id="cpMove" role="group" aria-label="Передвинуть точку"><button id="cpL" type="button" aria-label="На клетку влево">←</button> <button id="cpR" type="button" aria-label="На клетку вправо">→</button> <button id="cpU" type="button" aria-label="На клетку вверх">↑</button> <button id="cpD" type="button" aria-label="На клетку вниз">↓</button></div><div id="cpWrite" class="frac-form"><label>x<input id="cpX" type="number" min="-5" max="5" step="1"></label><label>y<input id="cpY" type="number" min="-5" max="5" step="1"></label></div><button type="button" id="cpCheck">Проверить</button><p class="status" role="status" id="modelOut"></p>';
 let point=[0,0];const drawing=()=>e('cpMode').selectedIndex===0;
 const goal=()=> (drawing()?build:read)[e('cpCase').selectedIndex];
 function draw(){
  const p=drawing()?point:goal();
  e('cpPlot').innerHTML=grid+put(p,'P','#087b71');
  e('cpPlot').setAttribute('aria-label','Координатная плоскость; P: '+(drawing()?'текущий выбор ('+p.join('; ')+').':'смещение от нуля '+Math.abs(p[0])+' клеток '+(p[0]<0?'влево':p[0]?'вправо':'по горизонтали нет')+' и '+Math.abs(p[1])+' клеток '+(p[1]<0?'вниз':p[1]?'вверх':'по вертикали нет')+'.'));
 }
 function reset(){
  point=[0,0];e('cpX').value=e('cpY').value='';e('cpWrite').hidden=drawing();e('cpMove').hidden=!drawing();
  const [x,y]=goal();e('cpTask').textContent=drawing()?`Построй P(${nm(x)}; ${nm(y)}).`:'Запиши координаты отмеченной точки P.';
  draw();say(e,'Сначала горизонталь x, потом вертикаль y.');
 }
 e('cpMode').onchange=e('cpCase').onchange=reset;
 const move=(x,y)=>{if(!drawing())return;point=[Math.max(-5,Math.min(5,x)),Math.max(-5,Math.min(5,y))];draw();say(e,'Точка передвинута. Проверь её новое положение.');};
 [['cpL',-1,0],['cpR',1,0],['cpU',0,1],['cpD',0,-1]].forEach(([k,dx,dy])=>e(k).onclick=()=>move(point[0]+dx,point[1]+dy));
 e('cpPlot').onclick=event=>{
  const svg=e('cpPlot'),m=svg.getScreenCTM();if(!drawing()||!m)return;
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(m.inverse());
  if(p.x>=X(-5)-16&&p.x<=X(5)+16&&p.y>=Y(5)-13&&p.y<=Y(-5)+13)move(Math.round((p.x-230)/27),Math.round((165-p.y)/27));
 };
 const check=()=>{
  const [x,y]=goal(),[a,b]=drawing()?point:[e('cpX').valueAsNumber,e('cpY').valueAsNumber];
  if(!Number.isInteger(a)||!Number.isInteger(b)||Math.abs(a)>5||Math.abs(b)>5){say(e,'Запиши каждую координату целым числом от −5 до 5.',false);return;}
  if(a===x&&b===y){say(e,`Верно: P(${nm(x)}; ${nm(y)}). Первая координата x, вторая y.`,true);return;}
  say(e,a===y&&b===x?'Похоже, координаты поменялись местами. Сначала прочитай горизонталь x, потом вертикаль y.':a===x?'Горизонталь выбрана верно. Проверь вертикаль y и её знак.':b===y?'Вертикаль выбрана верно. Проверь горизонталь x и её знак.':'Снова начни из нуля и отложи горизонтальный и вертикальный шаги отдельно.',false);
 };
 e('cpCheck').onclick=check;for(const id of ['cpX','cpY']){e(id).oninput=()=>say(e,'Ответ изменён. Перепроверь координаты.');e(id).onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}
 reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,esc=s=>safe(s),X=x=>248+27*x,Y=y=>165-27*y;
const ticks=Array.from({length:11},(_,i)=>i-5).map(i=>`<path d="M ${X(i)} 30 V 300 M 113 ${Y(i)} H383" stroke="${i?'#c8d8e0':'#3c5f76'}"/><text x="${X(i)}" y="181" text-anchor="middle" font-size="12">${i||''}</text><text x="233" y="${Y(i)-2}" text-anchor="end" font-size="12">${i}</text>`).join('')+'<text x="395" y="170">x</text><text x="253" y="25">y</text>';
const ls=(a,b,col,d='')=>`<path d="M${X(a[0])} ${Y(a[1])} L${X(b[0])} ${Y(b[1])}" stroke="${col}" stroke-width="3" fill="none" ${d?'stroke-dasharray="5 4"':''}/>`;
const dot=(p,name,c)=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" fill="${c}" stroke="#fff"/><text x="${X(p[0])+8}" y="${Y(p[1])-7}" fill="${c}">${name}</text>`;
function pair(s){const t=s.trim().toLowerCase().replace(/[−–]/g,'-');if(t==='нет'||t==='∅')return null;const m=t.match(/^\(?\s*(-?\d+)\s*[;,]\s*(-?\d+)\s*\)?$/);if(!m)throw Error('Введи пару целых координат x; y либо «нет».');return [+m[1],+m[2]];}
const match=(a,b)=>a===null||b===null?a===b:a[0]===b[0]&&a[1]===b[1];
const repr=p=>p===null?'нет пересечения':'('+p.join('; ')+')';
function status(e,s,ok){const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;}
M.intersectRead71=h=>{
 const e=k=>h.querySelector('#'+k);
 const cases=[
  ['Две прямые',[-5,-4],[4,5],[-2,5],[5,-2],[[1,2],[-1,0],[0,1]],'Обе прямые продолжаются за рисунком.'],
  ['Два луча',[[-2,0],[3,5]],[[2,0],[-3,5]],null,null,[[0,2],[-2,0],[0,2]],'У лучей начала (−2; 0) и (2; 0). Учитывай только направления от начала.'],
  ['Два отрезка',[-4,-1],[-2,1],[-1,1],[2,1],[null,[-3,0],null],'Точки вне отрезков не подходят, даже если их несущие прямые пересекаются.']
 ];
 const labels=['Пересечение синей и оранжевой','Синяя с осью Ox','Синяя с осью Oy'];
 h.innerHTML='<label>Чертёж <select id="ixCase">'+cases.map(c=>'<option>'+esc(c[0])+'</option>').join('')+'</select></label><p id="ixIntro"></p><div class="svgframe"><svg id="ixView" viewBox="0 0 490 320" role="img"></svg></div><div class="frac-form">'+labels.map((v,i)=>'<label>'+esc(v)+'<input id="ix'+i+'" maxlength="20" placeholder="x; y или нет"></label>').join('')+'</div><button id="ixCheck" type="button">Проверить координаты</button><p class="status" id="modelOut" role="status"></p>';
 const current=()=>cases[e('ixCase').selectedIndex],colors=['#176084','#ac4d27'];
 const arrow=(a,b,c)=>{const dx=X(b[0])-X(a[0]),dy=Y(b[1])-Y(a[1]),d=Math.hypot(dx,dy),x=X(b[0]),y=Y(b[1]),u=dx/d,v=dy/d;return `<polygon points="${x},${y} ${x-12*u+5*v},${y-12*v-5*u} ${x-12*u-5*v},${y-12*v+5*u}" fill="${c}"/>`;};
 function draw(proof=false){
  const idx=e('ixCase').selectedIndex,c=current(),pts=idx===1?[c[1],c[2]]:[[c[1],c[2]],[c[3],c[4]]];
  e('ixView').innerHTML=ticks+pts.map(([a,b],i)=>ls(a,b,colors[i])+(!idx?arrow(a,b,colors[i])+arrow(b,a,colors[i]):idx===1?dot(a,'',colors[i])+arrow(a,b,colors[i]):dot(a,'',colors[i])+dot(b,'',colors[i]))).join('')+(proof?c[5].filter(Boolean).map(p=>dot(p,'','#18364d')).join(''):'');
  e('ixView').setAttribute('aria-label',c[0]+'. Синяя линия от '+repr(pts[0][0])+' к '+repr(pts[0][1])+', оранжевая от '+repr(pts[1][0])+' к '+repr(pts[1][1])+'.');
 }
 function reset(){for(const i of [0,1,2])e('ix'+i).value='';e('ixIntro').textContent=current()[6];draw();status(e,'Сначала прочитай горизонтальную координату, затем вертикальную.');}
 function check(){try{
  const conf=current(),v=[0,1,2].map(i=>pair(e('ix'+i).value));const bad=v.findIndex((p,i)=>!match(p,conf[5][i]));
  if(bad>=0){status(e,`Проверь «${labels[bad]}». ${bad===1?'На оси Ox вертикальная координата ноль.':bad===2?'На оси Oy горизонтальная координата ноль.':'Точка должна принадлежать обеим линиям или их ограниченным частям.'}`,false);return;}
  draw(true);status(e,'Верно: '+v.map(repr).join('; ')+'.',true);
 }catch(err){status(e,err.message,false);}}
 e('ixCase').onchange=reset;e('ixCheck').onclick=check;for(const i of [0,1,2]){e('ix'+i).oninput=()=>{draw();status(e,'Ответ изменён. Перепроверь координаты.');};e('ix'+i).onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check()}};}reset();
};
M.symmetryLab71=h=>{
 const e=k=>h.querySelector('#'+k);
 const transforms=[([x,y])=>[x,-y],([x,y])=>[-x,y],([x,y])=>[-x,-y],([x,y])=>[y,x],([x,y])=>[-y,-x]];
 const axis=[ [[-5,0],[5,0]],[[0,-5],[0,5]],null,[[-5,-5],[5,5]],[[-5,5],[5,-5]] ];
 const names=['Ось Ox','Ось Oy','Центр O','Диагональ y = x','Диагональ y = −x'];
 const sets=[
  [[-3,-2],[3,-2],[3,2],[-3,2]],
  [[-2,-2],[2,-2],[2,2],[-2,2]],
  [[-4,-2],[1,-2],[4,2],[-1,2]],
  [[-3,-2],[3,-2],[0,3]],
  [[-3,-2],[3,-2],[2,2]]
 ];
 const th=['Прямоугольник','Квадрат','Наклонный параллелограмм','Равнобедренный треугольник','Разносторонний треугольник'];
 const tri=[[1,2],[4,1],[2,4]];
 h.innerHTML='<label>Действие<select id="syMode"><option>Сравнить отражения</option><option>Распознать симметрию фигуры</option><option>Построить образ треугольника</option></select></label><div id="syChoice"></div><div class="svgframe"><svg id="syView" viewBox="0 0 490 320" role="img"></svg></div><div id="syResponse"></div><button type="button" id="syCheck">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const pos=()=>e('syMode').selectedIndex;
 const k=()=>e('sySelect').selectedIndex;
 const poly=(p,c)=>`<polygon points="${p.map(([a,b])=>[X(a),Y(b)].join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>`;
 function outline(proof=false){
  const sh=pos(),j=k(),p=sh===1?sets[j]:sh===0?[tri[0]]:tri,valid=(map,pts)=>pts.every(q=>pts.some(z=>match(z,map(q))));
  let g=ticks;
  if(sh===1) {
   g+=poly(p,'#16596c');if(proof)for(const [i,fn] of transforms.entries())if(valid(fn,p)){if(axis[i])g+=ls(...axis[i],'#b44939',true);else g+=dot([0,0],'O','#b44939');}
  }else{
   if(sh===2)g+=poly(tri,'#16596c');g+=p.map((z,i)=>dot(z,'ABC'[i],'#16596c')).join('');
   if(axis[j])g+=ls(...axis[j],'#b44939',true);else g+=dot([0,0],'O','#b44939');
   if(proof){const img=p.map(transforms[j]);if(sh===2)g+=poly(img,'#a0442f');g+=img.map((z,i)=>ls(p[i],z,'#7e7480',true)+dot(z,'ABC'[i]+'′','#a0442f')).join('');}
  }
  e('syView').innerHTML=g;e('syView').setAttribute('aria-label',(sh===1?th[j]+': вершины '+p.map(repr).join(', '):'Исходные точки '+p.map(repr).join(', ')+'; '+names[j])+'.');
 }
 function setup(){
  const mode=pos();e('syChoice').innerHTML='<label>'+(mode===1?'Фигура':'Ось или центр')+'<select id="sySelect">'+(mode===1?th:names.slice(0,3)).map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label>';
  e('sySelect').onchange=rebuild;rebuild();
 }
 function rebuild(){
  const m=pos();e('syResponse').innerHTML=m===1?'<fieldset><legend>Отметь все подходящие оси и центр из списка. Если нет ни одной, поставь «Ни одного».</legend>'+[...names,'Ни одного'].map((n,i)=>'<label style="display:block"><input type="checkbox" id="syb'+i+'">'+esc(n)+'</label>').join('')+'</fieldset>':(m===0?[0]:[0,1,2]).map(i=>'<label>Образ '+('ABC'[i])+'<input id="syp'+i+'" placeholder="x; y"></label>').join('');
  e('syResponse').querySelectorAll('input').forEach(x=>{x.oninput=()=>{outline();status(e,'Ответ изменён. Проверь заново.');};if(x.type!=='checkbox')x.onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing){z.preventDefault();check();}};});
  outline();status(e,m===1?'Отражение или поворот на 180° должны оставить всю фигуру на прежнем месте.':'При осевой симметрии отрезок между точками перпендикулярен оси и делится ею пополам. При центральной симметрии центр — середина отрезка.');
 }
 function check(){try{
  const m=pos(),j=k();
  if(m===1){
   const p=sets[j],valid=transforms.map(f=>p.every(q=>p.some(z=>match(z,f(q)))));valid.push(!valid.some(Boolean));
   if(valid.some((v,i)=>e('syb'+i).checked!==v)){status(e,'Перепроверь каждую ось отдельно: все вершины должны перейти в вершины той же фигуры. Центр проверяется поворотом на 180°.',false);return;}
   outline(true);status(e,'Верно: '+([...names,'ни одного'].filter((_,i)=>valid[i]).join(', '))+'.',true);return;
  }
  const p=m===0?[tri[0]]:tri,im=p.map(transforms[j]);const bad=im.findIndex((q,i)=>!match(q,pair(e('syp'+i).value)));
  if(bad>=0){status(e,m===0?'Проверь сохранение расстояния и сторону.':'Перепроверь точку '+('ABC'[bad])+': сравни координаты до и после отражения.',false);return;}
  outline(true);status(e,'Верно: '+im.map(repr).join(', ')+'. Соответствующие точки соединены пунктиром.',true);
 }catch(err){status(e,err.message,false);}}
 e('syMode').onchange=setup;e('syCheck').onclick=check;setup();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
function wire3(h){
 const e=k=>h.querySelector('#'+k),v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
 const faces=[
 [[0,1,2,3],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,1,5,4],[0,-1,0]],[[3,2,6,7],[0,1,0]],[[0,3,7,4],[-1,0,0]],[[1,2,6,5],[1,0,0]]
 ];
 const edges=new Map();
 for(const [f,n] of faces)f.forEach((a,i)=>{const b=f[(i+1)%4],key=[a,b].sort((x,y)=>x-y).join(',');if(!edges.has(key))edges.set(key,[]);edges.get(key).push(n);});
 h.innerHTML='<div class="frac-form"><label>Фигура<select id="wKind"><option>Квадрат на плоскости</option><option>Куб</option><option>Прямоугольный параллелепипед</option></select></label><label>Ракурс<select id="wYaw"><option>Слева</option><option>Справа</option><option>Низкий боковой</option></select></label></div><div class="svgframe"><svg id="wPlot" viewBox="0 0 500 290" role="img"></svg></div><p id="wHint"></p><div class="frac-form"><label>Фигура плоская или объёмная?<select id="wDimension"><option value="">Выбери</option><option>Плоская</option><option>Объёмная</option></select></label><label>Сколько линий штриховать?<input id="wHidden" type="number" min="0" max="12"></label></div><button id="wCheck" type="button">Проверить предположение</button><p class="status" id="modelOut" role="status"></p>';
 function say(msg,ok){const o=e('modelOut');o.textContent=msg;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;}
 function paint(reveal=false){
  const mode=e('wKind').selectedIndex, rots=[[-.62,.58],[.7,.5],[1.17,-.36]], [yaw,tilt]=rots[e('wYaw').selectedIndex];
  const rotate=([x,y,z])=>{const u=x*Math.cos(yaw)+z*Math.sin(yaw),w=-x*Math.sin(yaw)+z*Math.cos(yaw);return [u,y*Math.cos(tilt)-w*Math.sin(tilt),y*Math.sin(tilt)+w*Math.cos(tilt)];};
  if(!mode){
   e('wPlot').innerHTML='<rect x="170" y="60" width="160" height="160" fill="#d9f1eb" stroke="#176c63" stroke-width="4"/>';
   e('wPlot').setAttribute('aria-label','Плоская фигура: контур из четырёх сторон.');
   return 0;
  }
  const points=v.map(p=>rotate(p.map((x,i)=>mode===2?x*[1.52,.7,1][i]:x)));
  const groups=[[],[]];let hidden=0;
  for(const [k,ns] of edges){
   const [a,b]=k.split(',').map(Number),cover=!ns.some(n=>rotate(n)[2]>0);
   if(cover)hidden++;
   if(cover&&!reveal)continue;
   const [x,y]=points[a],[u,w]=points[b];
   groups[cover?0:1].push(`<path d="M ${250+x*72} ${146-y*72} L ${250+u*72} ${146-w*72}" stroke="${cover?'#718498':'#095e58'}" stroke-width="${cover?2:3.5}" fill="none"${cover?' stroke-dasharray="8 5"':''}/>`);
  }
  e('wPlot').innerHTML=groups.flat().join('');
  e('wPlot').setAttribute('aria-label',reveal?`Проекция тела; видимые рёбра сплошными, ${hidden} невидимых штрихами.`:'Проекция тела; видимые рёбра показаны. Невидимые нужно предсказать.');
  return hidden;
 }
 function reset(){e('wDimension').value=e('wHidden').value='';e('wHint').textContent='Сначала посмотри на контур. У объёмного тела часть рёбер закрыта гранями.';paint();say('Предскажи число невидимых рёбер до проверки.');}
 function check(){
  const h=paint(),mode=e('wKind').selectedIndex,kind=mode?'Объёмная':'Плоская',a=e('wDimension').value,n=e('wHidden').valueAsNumber;
  if(!a||!Number.isInteger(n)||n<0||n>12){say('Выбери вид фигуры и введи целое число линий.',false);return;}
  if(a!==kind||n!==h){say(a!==kind?'Смотри, показан ли один плоский контур или тело с гранями на разной глубине.':mode?'Не считай видимые рёбра. Найди скрытую вершину и продолжи три ребра к ней.':'У квадрата на плоскости все четыре стороны видимы.',false);return;}
  paint(true);say(mode?'Верно: это тело. Три скрытых ребра показаны штрихом.':'Верно: это плоский квадрат. Штрихов нет.',true);
 }
 e('wKind').onchange=e('wYaw').onchange=reset;e('wCheck').onclick=check;
 for(const key of ['wDimension','wHidden']){e(key).oninput=()=>{paint();say('Прогноз изменился. Перепроверь вид фигуры и штрихи.');};e(key).onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing){z.preventDefault();check();}};}
 reset();
}
M.wireBody72=wire3;
M.vectorStep72=h=>{
 const e=k=>h.querySelector('#'+k),coords=[
 [[-3,1],[-1,-2],[0,3]],[[2,-1],[-1,1],[2,-2]],[[1,2],[1,2],[-3,-2]], [[-3,-1],[1,1],[-2,0]]
 ];
 const X=x=>240+24*x,Y=y=>149-24*y;
 h.innerHTML='<label>Чертёж<select id="veCase">'+coords.map((_,i)=>'<option>Чертёж '+(i+1)+'</option>').join('')+'</select></label><div class="svgframe"><svg id="vePlot" viewBox="0 0 480 295" role="img"></svg></div><p>Из точки C построй такой же вектор, как из A в B. Укажи координаты новой конечной точки D.</p><div class="frac-form"><label>x точки D<input id="veX" type="number" min="-5" max="5"></label><label>y точки D<input id="veY" type="number" min="-5" max="5"></label></div><button id="veCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const s=()=>coords[e('veCase').selectedIndex];
 const grid=Array.from({length:11},(_,i)=>i-5).map(i=>`<path d="M${X(i)} ${Y(5)}V${Y(-5)} M${X(-5)} ${Y(i)}H${X(5)}" stroke="${i?'#d5e0e6':'#43657d'}"/><text x="${X(i)}" y="166" text-anchor="middle" font-size="12">${i||''}</text><text x="224" y="${Y(i)-2}" text-anchor="end" font-size="12">${i}</text>`).join('');
 const dot=(p,label,col)=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" fill="${col}"/><text x="${X(p[0])+8}" y="${Y(p[1])-6}" fill="${col}" font-weight="700">${label}</text>`;
 const arrow=(a,b,col)=>{
  let x=X(b[0]),y=Y(b[1]),u=x-X(a[0]),v=y-Y(a[1]),d=Math.hypot(u,v);if(!d)return '';
  u/=d;v/=d;
  return `<path d="M${X(a[0])} ${Y(a[1])}L${x} ${y}" fill="none" stroke="${col}" stroke-width="3"/><polygon points="${x},${y} ${x-15*u+6*v},${y-15*v-6*u} ${x-15*u-6*v},${y-15*v+6*u}" fill="${col}"/>`;
 };
 const draw=(d)=>{const [a,b,c]=s(),zero=a.every((z,i)=>z===b[i]),col='#145e83',red='#ac532c';e('vePlot').innerHTML=grid+arrow(a,b,col)+dot(a,zero?'A = B':'A',col)+(zero?'':dot(b,'B',col))+dot(c,d&&d.every((z,i)=>z===c[i])?'C = D':'C',red)+(d&&d.some((z,i)=>z!==c[i])?arrow(c,d,red)+dot(d,'D',red):'');e('vePlot').setAttribute('aria-label',`A (${a.join('; ')}), B (${b.join('; ')}), C (${c.join('; ')}).`);};
 function say(s,ok){const t=e('modelOut');t.textContent=s;if(ok===undefined)delete t.dataset.ok;else t.dataset.ok=ok;}
 function reset(){e('veX').value=e('veY').value='';draw();say('Найди отдельно сдвиг по x и по y.');}
 function check(){const [a,b,c]=s(),dx=b[0]-a[0],dy=b[1]-a[1],d=[c[0]+dx,c[1]+dy],x=e('veX').valueAsNumber,y=e('veY').valueAsNumber;
  if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>5||Math.abs(y)>5){say('Введи обе координаты целыми числами от −5 до 5.',false);return;}
  if(x!==d[0]||y!==d[1]){say(x===c[0]-dx&&y===c[1]-dy?'Ты перенёс противоположный вектор. Стрелка должна идти от A к B, а не от B к A.':'Считай сдвиг от A к B по каждой оси, не считывай точку B как готовый ответ для D.',false);return;}
  draw(d);say(dx||dy?`Верно: D(${d.join('; ')}). Оба направленных отрезка дают сдвиг (${dx}; ${dy}).`:'Верно: C и D совпадают. Это нулевой вектор, у него нет выделенного направления.',true);
 }
 e('veCase').onchange=reset;e('veCheck').onclick=check;for(const id of ['veX','veY']){e(id).oninput=()=>{draw();say('Точка изменена. Перепроверь сдвиг.');};e(id).onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing){z.preventDefault();check();}};}reset();
};
})();
;(()=>{
globalThis.SERIES_MODELS.cubeVector73=h=>{
 const ids='ABCDEFGH',P=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],e=k=>h.querySelector('#'+k);
 const cases=[
 {name:'Вид 1 · вектор AB',angles:[-.68,.56],ref:'AB',choices:['BA','EF','FG','DH'],answer:'EF'},
 {name:'Вид 2 · вектор BF',angles:[.65,-.52],ref:'BF',choices:['EA','AB','AE','FG'],answer:'AE'}
 ];
 const edges=[];
 for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if(P[a].reduce((s,n,j)=>s+Math.abs(n-P[b][j]),0)===1)edges.push([a,b,ids[a]+ids[b]]);
 h.innerHTML='<label>Сценарий <select id="cvCase">'+cases.map(x=>'<option>'+safe(x.name)+'</option>').join('')+'</select></label><div class="svgframe"><svg id="cvView" viewBox="0 0 500 310" role="img"></svg></div><h3>1. Отметь три невидимых ребра</h3><p>Угловая проекция. У скрытой вершины три ребра закрыты гранями. На чертеже их показывают штрихом.</p><fieldset id="cvEdges"><legend>Рёбра куба</legend>'+edges.map(([,__,s])=>'<label style="display:inline-block;padding:.45em"><input type="checkbox" value="'+s+'"> '+s+'</label>').join('')+'</fieldset><h3>2. Выбери равный вектор</h3><p id="cvRef"></p><label>Такой же вектор<select id="cvArrow"></select></label><button type="button" id="cvCheck">Проверить оба действия</button><p id="modelOut" class="status" role="status"></p>';
 const config=()=>cases[e('cvCase').selectedIndex];
 function say(s,ok){const out=e('modelOut');out.textContent=s;if(ok===undefined)delete out.dataset.ok;else out.dataset.ok=ok;}
 function rot([x,y,z]){
  const [yaw,t]=config().angles,u=x*Math.cos(yaw)+z*Math.sin(yaw),w=-x*Math.sin(yaw)+z*Math.cos(yaw);
  return [u,y*Math.cos(t)-w*Math.sin(t),y*Math.sin(t)+w*Math.cos(t)];
 }
 const visible=(a,b)=>P[a].some((x,j)=>x===P[b][j]&&rot([0,1,2].map(i=>i===j?(x?1:-1):0))[2]>0);
 const expected=()=>edges.filter(([a,b])=>!visible(a,b)).map(z=>z[2]);
 function draw(full=false){
  const q=P.map(p=>rot(p.map(n=>2*n-1)));
  const xy=i=>[250+77*q[i][0],155-77*q[i][1]],layer=[[],[],[]];
  function line(a,b,style,arrow=false){
   const [x,y]=xy(a),[u,v]=xy(b),dx=u-x,dy=v-y,r=Math.hypot(dx,dy),nx=dx/r,ny=dy/r,col=style===2?'#a64f27':style===1?'#087269':'#718393';
   return `<path d="M${x} ${y} L${u} ${v}" fill="none" stroke="${col}" stroke-width="${style===2?4:2.8}"${style===0?' stroke-dasharray="7 5"':''}/>`+(arrow?`<polygon points="${u},${v} ${u-15*nx+6*ny},${v-15*ny-6*nx} ${u-15*nx-6*ny},${v-15*ny+6*nx}" fill="${col}"/>`:'');
  }
  for(const [a,b] of edges){if(visible(a,b))layer[1].push(line(a,b,1));else if(full)layer[0].push(line(a,b,0));}
  if(full)for(const s of [config().ref,config().answer])layer[2].push(line(ids.indexOf(s[0]),ids.indexOf(s[1]),2,true));
  e('cvView').innerHTML=layer.flat().join('')+q.map((p,i)=>{const [x,y]=xy(i);return `<text x="${x+5}" y="${y-5}" font-size="17" font-weight="700" fill="#17374b">${ids[i]}</text>`;}).join('');
  e('cvView').setAttribute('aria-label',full?'Куб: невидимые рёбра '+expected().join(', ')+'. Две оранжевые стрелки обозначают равные векторы.':'Куб в угловой проекции. Показаны видимые рёбра и подписи вершин A–H; штрихи предстоит определить.');
 }
 function setup(){
  const c=config();
  e('cvRef').textContent='Смотри на стрелку из '+c.ref[0]+' в '+c.ref[1]+'. Равный вектор должен иметь ту же длину и направление.';
  e('cvArrow').innerHTML='<option value="">Выбери</option>'+c.choices.map(s=>'<option>'+s+'</option>').join('');
  for(const b of e('cvEdges').querySelectorAll('input'))b.checked=false;
  draw();say('Ответь на оба вопроса, затем проверь.');
 }
 function edit(){draw();say('Ответ изменён. Проверь оба действия заново.');}
 function check(){
  const c=config(),marked=Array.from(e('cvEdges').querySelectorAll('input:checked'),x=>x.value),want=expected();
  if(marked.length!==3||want.some(s=>!marked.includes(s))){say('Должны быть три невидимых ребра. Найди вершину без сплошных рёбер и отметь три соседних ребра.',false);return;}
  const ans=e('cvArrow').value;
  if(ans!==c.answer){say(ans===c.ref[1]+c.ref[0]?'Это противоположное направление: начало и конец поменялись местами.':'Сравни, вдоль каких параллельных рёбер идут стрелки, и в какую сторону.',false);return;}
  draw(true);say('Верно: скрытые рёбра '+want.join(', ')+'. Векторы '+c.ref+' и '+c.answer+' равны. На плоском рисунке обманчив масштаб; сравнивай сами рёбра куба.',true);
 }
 e('cvCase').onchange=setup;e('cvArrow').oninput=edit;e('cvEdges').onchange=edit;e('cvCheck').onclick=check;setup();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
M.expSystem74=h=>{
 const e=k=>h.querySelector('#'+k);
 const cases=[
  {sum:'6',dif:'2',t:'4',u:'2',x:2,y:1},
  {sum:'1',dif:'1',t:'1',u:'0',x:null,y:null},
  {sum:'3/2',dif:'1/2',t:'1',u:'1/2',x:0,y:-1},
  {sum:'1',dif:'3',t:'2',u:'-1',x:null,y:null}
 ];
 h.innerHTML='<label>Система <select id="esCase">'+cases.map((_,i)=>'<option>Система '+(i+1)+'</option>').join('')+'</select></label><h3 id="esSystem"></h3><p>Замена: t = 2ˣ и u = 2ʸ. Сначала реши линейную систему для t и u, затем проверь, можно ли вернуться к x и y.</p><div class="frac-form"><label>t<input id="esT" inputmode="text"></label><label>u<input id="esU" inputmode="text"></label><label>Действительное решение?<select id="esExists"><option value="">Выбери</option><option>Да, оба значения положительны</option><option>Нет, есть неположительное значение</option></select></label></div><div id="esXY" class="frac-form" hidden><label>x<input id="esX" inputmode="text"></label><label>y<input id="esY" inputmode="text"></label></div><button id="esCheck" type="button">Проверить обе стадии</button><div id="esPicture"></div><p id="modelOut" class="status" role="status"></p>';
 const get=()=>cases[e('esCase').selectedIndex],say=(t,ok)=>{const o=e('modelOut');o.textContent=t;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
 const value=n=>{const [a,b]=parse(n);return Number(a)/Number(b);};
 function graph(c,marked=false){
  const X=t=>192+38*t,Y=u=>236-28*u,s=value(c.sum),d=value(c.dif),t=value(c.t),u=value(c.u),max=7,min=-3;
  const ticks=Array.from({length:11},(_,i)=>i-3).map(z=>`<path d="M${X(z)} 14V320 M${X(-3)} ${Y(z)}H${X(7)}" stroke="#cadae5"/><text x="${X(z)}" y="253" text-anchor="middle" font-size="12">${z||''}</text><text x="179" y="${Y(z)-3}" text-anchor="end" font-size="12">${z}</text>`).join('');
  const a=(z,b)=>`<path d="M${X(min)} ${Y(z(min))}L${X(max)} ${Y(z(max))}" stroke="${b}" stroke-width="3" fill="none"/>`;
  e('esPicture').innerHTML=`<svg viewBox="0 0 490 340" role="img" aria-label="Оси t,u. Область допустимых значений только t больше нуля и u больше нуля."><rect x="${X(0)}" y="14" width="${X(7)-X(0)}" height="222" fill="#e0f4e7"/>${ticks}<path d="M78 236H458 M192 14V320" stroke="#38596f" stroke-width="2" stroke-dasharray="5 4"/><defs><clipPath id="esClip"><rect x="78" y="14" width="380" height="306"/></clipPath></defs><g clip-path="url(#esClip)">${a(z=>s-z,'#137d8c')}${a(z=>z-d,'#a74529')}</g><text x="467" y="232">t</text><text x="196" y="12">u</text>${marked?`<circle cx="${X(t)}" cy="${Y(u)}" r="6.5" fill="#143c52" stroke="white" stroke-width="1.5"/>`:''}</svg>`;
 }
 function reset(){const c=get();e('esSystem').textContent=`2ˣ + 2ʸ = ${c.sum}; 2ˣ − 2ʸ = ${c.dif}`;for(const s of ['esT','esU','esExists','esX','esY'])e(s).value='';e('esXY').hidden=true;graph(c);say('Начни с линейной системы. Оси на рисунке — t и u, не x и y.');}
 function changed(){e('esXY').hidden=e('esExists').selectedIndex!==1;graph(get());say('Ответ изменился. Перепроверь обе стадии.');}
 function check(){const c=get();try{
  if(!eq(parse(e('esT').value),parse(c.t))||!eq(parse(e('esU').value),parse(c.u))){say('Сложи уравнения, чтобы оставить одно t. Затем подставь его в любое исходное линейное уравнение и найди u.',false);return;}
  if(e('esExists').selectedIndex!==(c.x===null?2:1)){say('Степень двойки всегда строго положительна: ноль и отрицательные значения исключены.',false);return;}
  if(c.x!==null&&(!eq(parse(e('esX').value),parse(c.x))||!eq(parse(e('esY').value),parse(c.y)))){say('Найди показатель для t = 2ˣ и отдельно для u = 2ʸ. Для дроби 1/2 показатель отрицателен.',false);return;}
  graph(c,true);say(c.x===null?`Верно: линейная пара (${c.t}; ${c.u}) есть, но исходная система действительных решений не имеет.`:`Верно: t = ${c.t}, u = ${c.u}; x = ${c.x}, y = ${c.y}. Оба уравнения проверяются подстановкой.`,true);
 }catch(err){say(err.message,false);}}
 e('esCase').onchange=reset;e('esCheck').onclick=check;
 for(const k of ['esT','esU','esExists','esX','esY']){e(k).oninput=changed;e(k).onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing&&e(k).tagName==='INPUT'){z.preventDefault();check();}};}
 reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
M.logDomainEquation74=h=>{
 const e=k=>h.querySelector('#'+k);
 const C=[
  {f:'log₂(x − 1) + log₂(x + 2) = 2',opts:['x > −2','x > 1','Все действительные'],o:'x > 1',roots:['−3','2'],valid:['2'],bound:1,why:'Оба аргумента строго положительны: x−1>0 и x+2>0.',algebra:'После объединения: (x−1)(x+2)=4. Кандидаты: −3 и 2.'},
  {f:'log₃(x + 3) = log₃(2x − 1)',opts:['x > 1/2','x > −3','Все действительные'],o:'x > 1/2',roots:['−3','4'],valid:['4'],bound:.5,why:'Из 2x−1>0 следует x>1/2; это сильнее x>−3.',algebra:'Аргументы равны: x+3=2x−1, значит x=4. Число −3 не корень.'},
  {f:'log₂(x − 1) = log₂(1 − x)',opts:['x > 1','x < 1','Нет допустимых x'],o:'Нет допустимых x',roots:['1'],valid:[],bound:null,why:'Нужны одновременно x>1 и x<1. Их пересечение пусто.',algebra:'Формальное приравнивание аргументов даёт 1, но при x=1 оба аргумента равны нулю.'}
 ];
 h.innerHTML='<label>Уравнение<select id="leCase">'+C.map((_,i)=>'<option>Уравнение '+(i+1)+'</option>').join('')+'</select></label><h3 id="leEq"></h3><label>1. Выбери ОДЗ<select id="leDomain"></select></label><button type="button" id="leDCheck">Проверить ОДЗ</button><div id="leStep2" hidden><h3>2. Проверь кандидатов подстановкой</h3><p id="leStepText"></p><fieldset id="lePick"><legend>Отметь все действительные решения</legend></fieldset><button type="button" id="leCheck">Проверить ответ</button></div><div id="leLine"></div><p class="status" id="modelOut" role="status"></p>';
 const get=()=>C[e('leCase').selectedIndex],say=(s,ok)=>{const t=e('modelOut');t.textContent=s;if(ok===undefined)delete t.dataset.ok;else t.dataset.ok=ok;};
 const X=x=>235+34*x;
 function graph(c,sol=false){
  const ticks=Array.from({length:11},(_,i)=>i-5).map(x=>`<path d="M${X(x)} 57v11" stroke="#425b70"/><text x="${X(x)}" y="87" font-size="13" text-anchor="middle">${x}</text>`).join('');
  const marked=c.bound===null?'<text x="40" y="35">ОДЗ пуста</text>':`<path d="M${X(c.bound)} 62H428" stroke="#0a786f" stroke-width="5"/><polygon points="428,62 416,55 416,69" fill="#0a786f"/><circle cx="${X(c.bound)}" cy="62" r="6" stroke="#0a786f" stroke-width="2" fill="white"/>`;
  const dots=sol?c.roots.map(x=>{const n=Number(x.replace('−','-')),fits=c.valid.includes(x);return `<circle cx="${X(n)}" cy="42" r="6" fill="${fits?'#08736c':'#a74834'}"/><text x="${X(n)}" y="28" text-anchor="middle">${fits?'корень':'не корень'}</text>`;}).join(''):'';
  e('leLine').innerHTML=`<svg viewBox="0 0 470 105" role="img" aria-label="${safe(c.o)}."><path d="M45 62H430" stroke="#365265"/>${ticks}${marked}${dots}</svg>`;
 }
 function reset(){
  const c=get();e('leEq').textContent=c.f;e('leDomain').innerHTML='<option value="">Выбери</option>'+c.opts.map(o=>'<option>'+safe(o)+'</option>').join('');
  e('leStep2').hidden=true;e('leLine').replaceChildren();say('До преобразований запиши, для каких x все аргументы положительны.');
 }
 e('leDomain').oninput=()=>{e('leStep2').hidden=true;e('leLine').replaceChildren();say('ОДЗ изменена. Проверь первый шаг заново.');};
 e('leDCheck').onclick=()=>{
  const c=get();if(e('leDomain').value!==c.o){say('ОДЗ — пересечение условий: каждый аргумент логарифма строго больше нуля. '+c.why,false);return;}
  e('leStep2').hidden=false;e('leStepText').textContent=c.algebra;
  e('lePick').innerHTML='<legend>Отметь полный ответ</legend>'+[...c.roots,'Корней нет'].map(v=>'<label style="display:block"><input type="checkbox" value="'+safe(v)+'"> '+safe(v)+'</label>').join('');
  graph(c);say('ОДЗ верна. '+c.why,true);
 };
 e('lePick').onchange=()=>{graph(get());say('Ответ изменён. Проверь, какие кандидаты проходят ОДЗ и исходное уравнение.');};
 e('leCheck').onclick=()=>{
  const c=get(),ans=c.valid.length?c.valid:['Корней нет'],v=Array.from(e('lePick').querySelectorAll('input:checked'),a=>a.value);
  if(v.length!==ans.length||ans.some(a=>!v.includes(a))){say('Не достаточно формально приравнять аргументы. Проверь положительность каждого аргумента в кандидате и подставь в исходную запись.',false);return;}
  graph(c,true);say('Верно: '+(c.valid.length?'решение x = '+ans.join(', ')+'.':'действительных решений нет.'),true);
 };
 e('leCase').onchange=reset;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
M.logSystem75=h=>{
 const e=k=>h.querySelector('#'+k);
 const z=[
  {b:2,m:3,n:1,p:'8',r:'2',x:'4',y:'2'},
  {b:3,m:3,n:1,p:'27',r:'3',x:'9',y:'3'},
  {b:2,m:0,n:2,p:'1',r:'4',x:'2',y:'1/2'}
 ];
 const value=s=>{const [a,b]=parse(s);return Number(a)/Number(b);};
 h.innerHTML='<label>Система<select id="lscase">'+z.map((_,i)=>'<option>Система '+(i+1)+'</option>').join('')+'</select></label><h3 id="lsEq"></h3><div class="frac-form"><label>1. ОДЗ<select id="lsDomain"><option value="">Выбери</option><option>x > 0 и y > 0</option><option>x и y любого знака</option><option>x, y ≥ 0</option></select></label><label>2. xy<input id="lsProduct"></label><label>3. x / y<input id="lsRatio"></label><label>4. x<input id="lsX"></label><label>5. y<input id="lsY"></label></div><button type="button" id="lsCheck">Проверить решение</button><div id="lsPic"></div><p class="status" role="status" id="modelOut"></p>';
 const get=()=>z[e('lscase').selectedIndex],say=(s,ok)=>{const a=e('modelOut');a.textContent=s;if(ok===undefined)delete a.dataset.ok;else a.dataset.ok=ok;};
 function draw(d,proof=false){
  const r=value(d.r),p=value(d.p),x=value(d.x),y=value(d.y),k=Math.max(Math.ceil(x*1.27),Math.ceil(y*1.27),3);
  const X=u=>234+175*u/k,Y=v=>150-119*v/k;
  const path=(lo,hi)=>Array.from({length:61},(_,i)=>{const u=lo+(hi-lo)*i/60;return (i?'L':'M')+X(u).toFixed(2)+' '+Y(p/u).toFixed(2)}).join(' ');
  const line=`<path d="M${X(-k)} ${Y(-k/r)} L${X(k)} ${Y(k/r)}" stroke="#116e86" fill="none" stroke-width="3"/>`;
  const l=p/k;
  e('lsPic').innerHTML=`<svg viewBox="0 0 470 300" role="img" aria-label="Графики xy = ${d.p}, x/y = ${d.r}. Отмечена область x и y строго положительны."><rect x="234" y="31" width="175" height="119" fill="#e5f3df"/><path d="M59 150H409 M234 31V269" stroke="#3b566d" stroke-dasharray="6 4"/><path d="${path(l,k)} ${path(-k,-l)}" stroke="#aa5832" fill="none" stroke-width="3"/>${line}<text x="418" y="154">x</text><text x="228" y="24">y</text><text x="244" y="166">0</text><text x="414" y="168">${k}</text><text x="214" y="36">${k}</text>${proof?`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="#086d67"/><circle cx="${X(-x)}" cy="${Y(-y)}" r="6" fill="#a6443a"/>`:''}</svg>`;
 }
 function reset(){const d=get();e('lsEq').textContent=`log основания ${d.b}: log(x)+log(y)=${d.m}; log(x)−log(y)=${d.n}.`;for(const i of ['lsDomain','lsProduct','lsRatio','lsX','lsY'])e(i).value='';e('lsPic').replaceChildren();say('Запиши ОДЗ и уравнения для произведения и частного.');}
 function check(){try{
  const d=get();
  if(e('lsDomain').selectedIndex!==1){say('Оба исходных аргумента строго положительны: первая четверть без осей.',false);return;}
  if(!eq(parse(e('lsProduct').value),parse(d.p))||!eq(parse(e('lsRatio').value),parse(d.r))){say('Сумма логарифмов даёт логарифм произведения, разность — частного. Затем возведи основание в указанную степень.',false);return;}
  draw(d);
  const v=parse(e('lsX').value),w=parse(e('lsY').value);if(v[0]<=0n||w[0]<=0n){say('Отрицательные кандидаты могут удовлетворять произведению и частному, но нарушают исходную ОДЗ.',false);return;}
  if(!eq(v,parse(d.x))||!eq(w,parse(d.y))){say('Подставь x как произведение y на найденное частное. Из квадратного уравнения выбери положительные значения.',false);return;}
  draw(d,true);say(`Верно: (x; y) = (${d.x}; ${d.y}). Отрицательное пересечение не относится к ОДЗ.`,true);
 }catch(e){say(e.message,false);}}
 e('lscase').onchange=reset;e('lsCheck').onclick=check;
 for(const i of ['lsDomain','lsProduct','lsRatio','lsX','lsY'])e(i).oninput=()=>{e('lsPic').replaceChildren();say('Ответ изменился. Перепроверь всю цепочку.');};reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS;
const modes=['Знак сохраняется','Знак меняется','Сначала равные основания, знак сохраняется','Первый знак сохраняется, второй меняется'];
const label=x=>String(x).replace('-','−').replace('.5',',5');
function mount(h,choices){
 const e=id=>h.querySelector('#'+id);
 const sel=(id,name,a)=>'<label>'+safe(name)+'<select id="'+id+'"><option value="">Выбери</option>'+a.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>';
 h.innerHTML=sel('iaStep','Занятие по печатному КТП',[...new Set(choices.map(x=>x.n))].map(n=>'№'+n))+'<div id="iaOptions"></div><h3 id="iaQ"></h3><div id="iaForm"></div><button id="iaCheck" type="button">Проверить ход и ответ</button><div id="iaPlot"></div><p class="status" id="modelOut" role="status"></p>';
 let current;
 const say=(s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
 function plot(c){
  const X=x=>238+36*x;
  const tick=Array.from({length:11},(_,i)=>i-5).map(n=>`<path d="M ${X(n)} 48 v 9" stroke="#395a72"/><text x="${X(n)}" y="76" font-size="14" text-anchor="middle">${label(n)}</text>`).join('');
  let g='';
  if(!c.g)g='<text x="238" y="26" text-anchor="middle">Пустое множество</text>';
  else{
   const [l,r,lc,rc]=c.g,L=l===null?36:X(l),R=r===null?442:X(r);
   const circle=(x,solid)=>`<circle cx="${x}" cy="52" r="6" fill="${solid?'#0a7268':'white'}" stroke="#0a7268" stroke-width="2"/>`;
   const a=(x,dir)=>`<polygon points="${x},52 ${x+12*dir},46 ${x+12*dir},58" fill="#0a7268"/>`;
   g=`<path d="M${L} 52H${R}" stroke="#0a7268" stroke-width="5"/>`+(l===null?a(L,1):circle(L,lc))+(L===R?'':r===null?a(R,-1):circle(R,rc));
  }
  e('iaPlot').innerHTML=`<div class="svgframe"><svg viewBox="0 0 480 98" role="img" aria-label="Множество решений: ${safe(c.c[0])}."><path d="M27 52H451" stroke="#365268" stroke-width="2"/>${tick}${g}</svg></div>`;
 }
 function change(){e('iaPlot').replaceChildren();say('Ответ изменился. Перепроверь ОДЗ, направление и границы.');}
 function card(list){
  current=list[e('iaEx').selectedIndex-1];const c=current;
  e('iaQ').textContent=c.q;
  const j=list.indexOf(c),ds=c.a?[c.a[0],c.d,c.a[1]]:[c.d,'Только x > 0','x не равно 0'],answers=j%2?[c.c[2],c.c[0],c.c[1]]:[c.c[1],c.c[2],c.c[0]];
  e('iaForm').innerHTML='<div class="frac-form">'+sel('iaD','1. Область допустимых значений',ds)+sel('iaM','2. Что происходит со знаком?',modes)+sel('iaR','3. Множество решений',answers)+'</div>';
  e('iaForm').querySelectorAll('select').forEach(a=>a.oninput=change);
  e('iaPlot').replaceChildren();say('Сделай прогноз для каждого шага. Когда это система, получи пересечение.');
 }
 function setup(){
  if(!e('iaStep').value)e('iaStep').selectedIndex=1;
  const n=Number(e('iaStep').value.slice(1)),list=choices.filter(x=>x.n===n);
  e('iaOptions').innerHTML=sel('iaEx','Пример',list.map((_,j)=>'Пример '+(j+1)));e('iaEx').selectedIndex=1;
  // The first select option is a placeholder. Read the shown exercise number directly.
  const use=()=>card(list); 
  e('iaEx').onchange=()=>{if(!e('iaEx').value)e('iaEx').selectedIndex=1;use()};use();
 }
 function check(){
  const c=current;
  if(e('iaD').value!==c.d){say(c.a?'Каждый аргумент логарифма должен быть строго положительным. Для системы найди общую часть условий.':'Показательная функция с допустимым основанием определена при любом действительном показателе.',false);return;}
  if(e('iaM').value!==c.m){say('При a>1 функция возрастает, при 0<a<1 убывает. Если основания разные, прежде приведи их к одному основанию. В системе анализируй обе строки.',false);return;}
  if(e('iaR').value!==c.c[0]){say('Сверь арифметику на границе. Строгий знак не включает границу. Для системы требуется пересечение; для логарифма обязательно пересечение с ОДЗ.',false);return;}
  plot(c);say('Верно. '+c.why,true);
 }
 e('iaStep').onchange=setup;e('iaCheck').onclick=check;setup();
}
M.expInequalities76=h=>mount(h,[{"n":95,"q":"2^(x − 1) > 8","d":"Все действительные","m":"Знак сохраняется","c":["x > 4","x < 4","x ≥ 4"],"g":[4,null,0,0],"why":"8=2³. При основании 2 сравнение сохраняется: x−1>3, x>4."},{"n":95,"q":"(1/2)^(x + 2) ≥ (1/2)^3","d":"Все действительные","m":"Знак меняется","c":["x ≤ 1","x ≥ 1","x < 1"],"g":[null,1,0,1],"why":"Основание 1/2 между нулём и единицей, функция убывает: x+2≤3, x≤1."},{"n":96,"q":"4^(x − 1) ≤ 8","d":"Все действительные","m":"Сначала равные основания, знак сохраняется","c":["x ≤ 5/2","x ≥ 5/2","x ≤ 3"],"g":[null,2.5,0,1],"why":"4=2², 8=2³. Получим 2(x−1)≤3, то есть x≤5/2."},{"n":96,"q":"9^x > 3^(x + 2)","d":"Все действительные","m":"Сначала равные основания, знак сохраняется","c":["x > 2","x < 2","x ≥ 2"],"g":[2,null,0,0],"why":"9=3²: 2x>x+2, значит x>2."},{"n":97,"q":"2^x ≥ 4   и   (1/2)^x ≥ 1/4","d":"Все действительные","m":"Первый знак сохраняется, второй меняется","c":["{2}","∅","[2; +∞)"],"g":[2,2,1,1],"why":"Первое даёт x≥2. Второе при основании 1/2 даёт x≤2. Общая точка — 2."},{"n":97,"q":"2^x ≥ 4   и   (1/2)^x > 1/4","d":"Все действительные","m":"Первый знак сохраняется, второй меняется","c":["∅","{2}","(−∞; 2)"],"g":false,"why":"Из первого x≥2, из второго x<2. Пересечение пусто."},{"n":97,"q":"2^x > 1/2   и   (1/2)^x ≥ 1/4","d":"Все действительные","m":"Первый знак сохраняется, второй меняется","c":["(−1; 2]","[−1; 2]","(−1; 2)"],"g":[-1,2,0,1],"why":"Первое даёт x>−1, второе даёт x≤2. Слева граница открыта, справа закрыта."}]);M.logInequalities76=h=>mount(h,[{"n":98,"q":"log₂(x − 1) ≥ 1","d":"x > 1","a":["x ≥ 1","Все действительные"],"m":"Знак сохраняется","c":["x ≥ 3","x ≥ 2","x < 3"],"g":[3,null,1,0],"why":"ОДЗ x>1. При основании 2: x−1≥2, значит x≥3; граница 3 лежит в ОДЗ."},{"n":98,"q":"log₁/₂(x + 2) > 0","d":"x > −2","a":["x ≥ −2","x > −1"],"m":"Знак меняется","c":["(−2; −1)","(−∞; −1)","[−2; −1)"],"g":[-2,-1,0,0],"why":"ОДЗ x>−2. Основание 1/2: x+2<1, откуда x<−1. Пересечение — (−2;−1)."},{"n":99,"q":"log₂(x + 3) ≥ 1   и   log₁/₂(x + 2) > 0","d":"x > −2","a":["x > −3","x ≥ −2"],"m":"Первый знак сохраняется, второй меняется","c":["∅","{−1}","(−2; −1)"],"g":false,"why":"Общая ОДЗ x>−2. Первое даёт x≥−1, второе x<−1. Общих точек нет."},{"n":99,"q":"log₂(x + 3) ≥ 1   и   log₁/₂(x + 2) ≥ 0","d":"x > −2","a":["x > −3","x ≥ −2"],"m":"Первый знак сохраняется, второй меняется","c":["{−1}","∅","(−∞; −1]"],"g":[-1,-1,1,1],"why":"Первое даёт x≥−1, второе x≤−1. Точка −1 в ОДЗ, обе границы включены."},{"n":99,"q":"log₂(x + 2) ≥ 0   и   log₁/₂(x + 1) > −2","d":"x > −1","a":["x > −2","x ≥ −1"],"m":"Первый знак сохраняется, второй меняется","c":["(−1; 3)","[−1; 3)","(−1; 4)"],"g":[-1,3,0,0],"why":"ОДЗ x>−1. Первое даёт x≥−1, второе x+1<4, то есть x<3. Итог (−1;3)."}]);})();
;(()=>{
const M=globalThis.SERIES_MODELS;
const model=(h,rows,grid)=>{
 const e=k=>h.querySelector('#'+k),get=()=>rows[+e('peRow').value][e('peCase').selectedIndex];
 const encode=s=>safe(String(s));
 const form=(id,label)=>'<label>'+encode(label)+'<input id="'+id+'" inputmode="text" maxlength="28" autocomplete="off"></label>';
 const format=([a,b])=>ratText([a,b]).replace('-','−');
 const sto=v=>parse(e(v).value);
 const same=(a,b)=>eq(a,parse(b));
 const vnum=v=>Number(v[0])/Number(v[1]);
 h.innerHTML='<label>Строка печатного КТП<select id="peRow">'+Object.keys(rows).map(n=>'<option value="'+n+'">№'+n+'</option>').join('')+'</select></label><label>Упражнение<select id="peCase"></select></label><h3 id="pePrompt"></h3><div id="peImage"></div><div class="frac-form" id="peFields"></div><button id="peCheck" type="button">Проверить прогноз и обратный расчёт</button><p class="status" id="modelOut" role="status"></p>';
 const say=(m,ok)=>{const p=e('modelOut');p.textContent=m;if(ok===undefined)delete p.dataset.ok;else p.dataset.ok=ok};
 const kinds={part:'Часть',whole:'Целое',ratio:'Процент',afterDiscount:'Цена после скидки',afterRaise:'Цена после повышения',afterDouble:'Окончательная цена',remainder:'Остаток'};
 function picture(c,show){
  if(grid){
   const mark=show?vnum(parse(c[1])):0,tot=mark>100?200:100;
   e('peImage').innerHTML=`<div class="svgframe"><svg viewBox="0 0 ${tot===100?274:540} 276" role="img" aria-label="${show?'Закрашено '+encode(c[1])+' процента одной сетки.':'Одна сетка из 100 одинаковых долей.'}">`+Array.from({length:tot},(_,i)=>{const n=i%100,x=17+24*(n%10)+266*Math.floor(i/100),y=17+24*Math.floor(n/10),f=Math.max(0,Math.min(1,mark-i));return `<rect x="${x}" y="${y}" width="24" height="24" fill="white" stroke="#a2b3bd"/>`+(f?`<rect x="${x+.4}" y="${y+.4}" width="${(23.2*f).toFixed(3)}" height="23.2" fill="#00877c"/>`:'');}).join('')+'</svg></div>';
  }else if(!show)e('peImage').innerHTML='<p class="clue">Сначала назови базу: это 100%. Затем проверь, что именно нужно найти.</p>';
  else{
   const [,a,b,r,k]=c,w=470/Math.max(1,vnum(parse(r))/100),rw=w*vnum(parse(r))/100;
   e('peImage').innerHTML=`<div class="svgframe"><svg viewBox="0 0 520 134" role="img" aria-label="База 100 процентов равна ${b} тенге; сравниваемая часть ${a} тенге."><text x="20" y="24">100%: ${b} ₸</text><rect x="20" y="32" width="${w}" height="22" fill="#cde5f6" stroke="#365b75"/><text x="20" y="90">${encode(r)}%: ${a} ₸</text><rect x="20" y="98" width="${rw}" height="22" fill="#46bdae" stroke="#365b75"/></svg></div>`;
  }
 }
 function pending(){picture(get(),false);say('Ответ изменился. Проверь заново.');}
 function baseControl(c){
  const [,a,b,r,k]=c;
  const values=k==='whole'?[100,r,100-Number(r)]:[a,b,Math.abs(b-a)];
  const nums=[...new Set(values)];
  const pick=k==='whole'?'Какой процент составляет данная часть?':'Какую сумму взять за 100%?';
  return '<label>'+pick+'<select id="peBase"><option value="">Выбери</option>'+nums.map(v=>'<option value="'+encode(v)+'">'+encode(v)+(k==='whole'?'%':' ₸')+'</option>').join('')+'</select></label>';
 }
 function reset(){
  const c=get();
  e('pePrompt').textContent=grid?'Дано: '+c[0]+'. Запиши ту же величину тремя способами.':c[0];
  e('peFields').innerHTML=grid?form('peP','Число процентов, без %')+form('peD','Десятичная дробь')+form('peF','Обыкновенная дробь'):baseControl(c)+form('peValue',kinds[c[4]]+(c[4]==='ratio'?', без %':', ₸'))+form('peBack',c[4]==='whole'?'Обратная проверка: известная часть, ₸':c[4]==='afterDouble'?'Обратная проверка: доплата от новой цены, ₸':'Обратная проверка: часть по проценту, ₸');
  picture(c,false);say(grid?'Каждая клетка равна 1% одной целой сетки. Полклетки — 0,5%.':'Определи базу и вычисли. Подстановка должна вернуть указанную часть.');
  e('peFields').querySelectorAll('input,select').forEach(i=>{i.oninput=pending;i.onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing&&i.tagName==='INPUT'){z.preventDefault();check();}};});
 }
 function setup(){e('peCase').innerHTML=rows[+e('peRow').value].map((_,j)=>'<option>Упражнение '+(j+1)+'</option>').join('');reset();}
 function check(){
  let c=get();
  try {
   if(grid){
    const [_,p,d,f]=c;
    if(!same(sto('peP'),p)){say('Процент показывает, сколько сотых. Для числа процентов умножь долю на 100.',false);return;}
    if(!/^\d+(?:[.,]\d+)?$/.test(e('peD').value.trim())||!same(sto('peD'),d)){say('Десятичная дробь — это процент ÷ 100. Здесь нужна десятичная запись без знака процента.',false);return;}
    if(!/^\d+(?:\s+\d+)?(?:\s*\/\s*\d+)?$/.test(e('peF').value.trim())||!same(sto('peF'),f)){say('Дробь должна представлять то же число: раздели процент на 100, затем сократи.',false);return;}
    picture(c,true);say(`Верно: ${p}% = ${d} = ${f}. `+(Number(String(p).replace(',','.'))>100?'Одна сетка — 100%; остаток закрашен во второй.':'Число процентов показывает, сколько клеток из ста закрашено.'),true);return;
   }
   const [_,a,b,r,k]=c;
   if(k!=='whole'&&e('peBase').value!==String(b)){say('За 100% возьми сумму, относительно которой считают. При обратном сравнении база меняется.',false);return;}
   if(k==='whole'&&e('peBase').value!==String(r)){say('Сначала определи, какой доле соответствует данная сумма. После скидки данная цена соответствует оставшимся процентам, а не самой скидке.',false);return;}
   const ans={part:a,whole:b,ratio:r,afterDiscount:b-a,afterRaise:b+a,afterDouble:b+a,remainder:b-a}[k];
   if(!same(sto('peValue'),ans)){
    const tip={ratio:'Раздели сравниваемую сумму на базу и умножь на 100. Проверь порядок деления.',afterDiscount:'Вычти скидку из исходной цены. Скидка — не ответ на вопрос о новой цене.',afterRaise:'Прибавь прибавку к исходной цене.',afterDouble:'Вторые 25% бери от цены после скидки. Одинаковые проценты от разных баз не отменяют друг друга.',remainder:'Вычти потраченную часть из всего бюджета.',part:'Доля — это процент, делённый на 100. Умножь её на целое.',whole:'Ответ — найденные 100%.'};
    say(tip[k],false);return;
   }
   if(!same(sto('peBack'),a)){say('Проверка: 100% × доля должны вернуть соответствующую часть. Используй ту же базу.',false);return;}
   picture(c,true);say(`Верно: ${format(parse(ans))}${k==='ratio'?'%':' ₸'}. Проверка: ${b} ₸ × (${r}/100) = ${a} ₸.`.replace(`(${r}/100)`,`(${format(rat(parse(r)[0],parse(r)[1]*100n))})`),true);
  }catch(err){say(err.message,false);}
 }
 e('peRow').onchange=setup;e('peCase').onchange=reset;e('peCheck').onclick=check;setup();
};
M.pctGrid77=h=>model(h,{"127":[["1/4","25","0,25","1/4"],["40%","40","0,4","2/5"]],"128":[["35%","35","0,35","7/20"],["0,8","80","0,8","4/5"]],"129":[["3/8","37,5","0,375","3/8"],["12,5%","12,5","0,125","1/8"]],"130":[["125%","125","1,25","5/4"],["0,06","6","0,06","3/50"]]},true);
M.pctPart77=h=>model(h,{"131":[["Блокнот стоит 3200 ₸. Скидка 25%. На сколько тенге снизится цена?",800,3200,25,"part"],["Книга стоит 6000 ₸, альбом 4800 ₸. Какой процент составляет цена альбома от цены книги?",4800,6000,80,"ratio"],["Теперь поменяй базу: цена книги 6000 ₸, альбома 4800 ₸. Сколько процентов составляет цена книги от цены альбома?",6000,4800,125,"ratio"]],"133":[["Из 7200 ₸ отложили 15% на канцтовары. Сколько тенге отложили?",1080,7200,15,"part"],["Проездной 9000 ₸, набор поездок 6000 ₸. Какой процент составляет цена проездного от цены набора?",9000,6000,150,"ratio"],["Сколько процентов цена набора 6000 ₸ составляет от цены проездного 9000 ₸? Запиши точный результат.",6000,9000,"200/3","ratio"]]},false);
M.pctWhole77=h=>model(h,{"132":[["10% цены пенала составили 450 ₸. Найди полную цену.",450,4500,10,"whole"],["Скидка 20% составила 960 ₸. Какова исходная цена кружки?",960,4800,20,"whole"]],"134":[["После скидки 25% за рюкзак заплатили 9000 ₸. Это 75% исходной цены. Какова исходная цена?",9000,12000,75,"whole"],["3600 ₸ составляют 45% бюджета на материалы. Найди весь бюджет.",3600,8000,45,"whole"]]},false);
M.pctMoney77=h=>model(h,{"135":[["Тетради стоили 2500 ₸. Магазин снизил цену на 12%. Какова цена после скидки?",300,2500,12,"afterDiscount"],["Один и тот же набор в двух магазинах стоит 1800 ₸ и 2250 ₸. Какой процент составляет дешёвый набор от дорогого?",1800,2250,80,"ratio"]],"136":[["После скидки 15% за книгу заплатили 5100 ₸. Какова исходная цена?",5100,6000,85,"whole"],["Школьный набор стоил 7500 ₸. Его цена выросла на 8%. Сколько он стоит теперь?",600,7500,8,"afterRaise"]],"137":[["Конструктор подешевел с 10000 ₸ до 8200 ₸. На сколько процентов снизилась цена?",1800,10000,18,"ratio"],["Набор подорожал с 5000 ₸ до 5600 ₸. На сколько процентов выросла цена?",600,5000,12,"ratio"]],"138":[["Наушники стоили 8000 ₸, их цену снизили на 25%. Потом новую цену увеличили на 25%. Найди окончательную цену.",1500,6000,25,"afterDouble"],["Команда потратила 2400 ₸, что составляет 30% бюджета проекта. Сколько тенге у неё осталось?",2400,8000,30,"remainder"]]},false);
})();
;(()=>{
const M=globalThis.SERIES_MODELS,sel=(id,n,opts)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+opts.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',inp=(i,n)=>'<label>'+safe(n)+'<input id="'+i+'" inputmode="text" maxlength="44"></label>';
const E=h=>k=>h.querySelector('#'+k),msg=(e,t,ok)=>{const o=e('modelOut');o.textContent=t;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const wire=(e,ids,action,dirty)=>ids.forEach(k=>{const i=e(k);i.oninput=dirty;i.onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing&&i.tagName==='INPUT'){z.preventDefault();action();}};});
const cap=(x,y,s)=>`<text x="${x}" y="${y}" font-size="15" text-anchor="middle" fill="#22455c">${safe(s)}</text>`;
const cases=[
 {r:[7,2,5,2],q:'Как назвать число, которое встречается чаще других?',a:'Мода',why:'Мода — самое частое значение, а не номер места.'},
 {r:[8,1,4,1,4],q:'Что показывает разницу между крайними значениями?',a:'Размах',why:'Размах равен максимуму минус минимум.'},
 {r:[9,2,5,2,7],q:'Как назвать число на среднем месте после упорядочения?',a:'Медиана',why:'Медиана делит упорядоченный ряд; при чётной длине берут среднее двух центральных.'},
 {r:[10,2,6,6],q:'Как назвать результат «сумма значений поделить на их число»?',a:'Среднее арифметическое',why:'Берём все значения и делим сумму на число наблюдений.'},
 {r:[1,3,8,12],q:'Как называется среднее двух центральных значений в упорядоченном ряду чётной длины?',a:'Медиана',why:'Центральные значения — 3 и 8, их полусумма даёт медиану.'},
 {r:[4,2,4,7,7],q:'Какая характеристика может иметь в этом ряду два значения?',a:'Мода',why:'Два значения встречаются одинаково часто, чаще остальных.'}
];
function stats(h,defs){
 const e=E(h),opts=['Среднее арифметическое','Медиана','Мода','Размах'],cur=()=>cases[e('stCase').selectedIndex-1]||cases[0];
 h.innerHTML=sel('stCase','Учебный набор',cases.map((_,i)=>'Набор '+(i+1)))+'<h3 id="stRow"></h3><div id="stViz"></div><div class="frac-form" id="stFields"></div><button id="stCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 function sorted(c){return [...c.r].sort((x,y)=>x-y);}
 function arr(s){return s.trim().split(/[;,\s]+/).filter(Boolean).map(Number);}
 function plot(c,proved){
  const r=proved?sorted(c):c.r,k=r.length,W=430/k,top=Math.max(...r);
  const n=r.map((x,j)=>`<rect x="${38+j*W}" y="${125-75*x/top}" width="${W*.56}" height="${75*x/top}" rx="4" fill="${proved&& (j===Math.floor(k/2)||j===Math.floor((k-1)/2))?'#e3a45d':'#5ab7a8'}"/>`+cap(38+j*W+W*.28,151,x)).join('');
  e('stViz').innerHTML=`<div class="svgframe"><svg viewBox="0 0 490 169" role="img" aria-label="${proved?'Упорядоченный':'Исходный'} ряд: ${r.join(', ')}.">${n}</svg></div>`;
 }
 function check(){
  const c=cur(),r=sorted(c),k=r.length;
  if(defs){if(e('stName').value!==c.a){msg(e,'Проверь действие: все числа → среднее, центр ряда → медиана, повтор → мода, крайние → размах.',false);return;}
   plot(c,true);msg(e,'Верно. '+c.why,true);return;}
  try{
   const a=arr(e('stSort').value);if(a.length!==k||a.some((x,i)=>x!==r[i])){msg(e,'Сначала запиши все значения по возрастанию, не теряя повторов.',false);return;}
   const counts=r.map(x=>r.filter(y=>x===y).length),top=Math.max(...counts),m=[...new Set(r.filter((_,i)=>counts[i]===top))],given=e('stMode').value.trim();
   const n=k%2?rat(BigInt(r[(k-1)/2]),1n):rat(BigInt(r[k/2-1]+r[k/2]),2n);
   for(const [id,expected,tip] of [['stMean',rat(BigInt(r.reduce((a,b)=>a+b,0)),BigInt(k)),'Сложи все наблюдения и раздели на их количество.'],['stMed',n,'Возьми одно срединное значение или среднее двух центральных.'],['stSpan',rat(BigInt(r[k-1]-r[0]),1n),'Размах — максимум минус минимум.']])if(!eq(parse(e(id).value),expected)){msg(e,tip,false);return;}
   const mode=arr(given).sort((a,b)=>a-b);
   if(top===1?given.toLowerCase()!=='нет':mode.length!==m.length||mode.some((x,i)=>x!==m[i])){msg(e,top===1?'Ничто не повторяется: в этой задаче пишем «нет моды». В поле введи «нет».':'Посчитай повторы. Если несколько значений встречаются чаще остальных, укажи каждое через точку с запятой.',false);return;}
   plot(c,true);msg(e,'Верно. Ряд упорядочен; проверены среднее, медиана, мода и размах.',true);
  }catch(x){msg(e,x.message,false);}
 }
 function reset(){
  if(!e('stCase').value)e('stCase').selectedIndex=1;
  const c=cur();
  e('stRow').textContent=defs?c.q:'Учебный сбор вторсырья, кг: '+c.r.join(', ');
  const fields=defs?['stName']:['stSort','stMean','stMed','stMode','stSpan'];
  e('stFields').innerHTML=defs?sel('stName','Какую характеристику ищем?',opts):inp('stSort','Упорядоченный ряд через ;')+inp('stMean','Среднее')+inp('stMed','Медиана')+inp('stMode','Мода: одно число, список через ; или «нет»')+inp('stSpan','Размах');
  plot(c,false);msg(e,defs?'Сначала реши, какое действие выбираешь.':'Сохрани все наблюдения при сортировке.');
  wire(e,fields,check,()=>{plot(c,false);msg(e,'Ответ изменился. Перепроверь.');});
 }
 e('stCase').onchange=reset;e('stCheck').onclick=check;reset();
}
M.statsMeaning78=h=>stats(h,true);M.statsValues78=h=>stats(h,false);
M.averageSpeed78=h=>{
 const e=E(h),C=[
 {n:130,data:[60,30,60,60,0],label:'Два равных отрезка пути'},
 {n:130,data:[48,24,72,72,0],label:'Два отрезка разной длины'},
 {n:131,data:[60,60,60,30,.5],label:'Поездка с остановкой 30 минут (входит во время поездки)'},
 {n:131,data:[90,45,60,60,.75],label:'Поездка с остановкой 45 минут (входит во время поездки)'}
 ];
 h.innerHTML=sel('spCase','Сценарий КТП',C.map(c=>'№'+c.n+' · '+c.label))+'<p id="spTask"></p><div class="frac-form">'+inp('spA','Время первого участка, ч')+inp('spB','Время второго участка, ч')+inp('spV','Средняя скорость всей поездки, км/ч')+'</div><div id="spGraphic"></div><button id="spCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const cur=()=>C[e('spCase').selectedIndex-1]||C[0];
 function reset(){if(!e('spCase').value)e('spCase').selectedIndex=1;const [a,u,b,v,p]=cur().data;e('spTask').textContent=`Первый участок ${a} км при ${u} км/ч; второй ${b} км при ${v} км/ч.`+(p?` Между ними остановка ${p*60} минут, она входит в общее время поездки.`:' Без остановок.');for(const i of ['spA','spB','spV'])e(i).value='';e('spGraphic').replaceChildren();msg(e,'Предскажи результат, затем посчитай всё время и весь путь.');}
 function check(){const [a,u,b,v,p]=cur().data;try{
  const A=rat(BigInt(a),BigInt(u)),B=rat(BigInt(b),BigInt(v)),C=rat(BigInt(p*4),4n);
  const T=rat(A[0]*B[1]*C[1]+A[1]*B[0]*C[1]+A[1]*B[1]*C[0],A[1]*B[1]*C[1]),V=rat(BigInt(a+b)*T[1],T[0]);
  if(!eq(parse(e('spA').value),A)||!eq(parse(e('spB').value),B)){msg(e,'На каждом участке время = путь ÷ скорость. Не складывай скорости.',false);return;}
  if(!eq(parse(e('spV').value),V)){msg(e,p?'Добавь время остановки в знаменатель. Для средней скорости делят весь путь на всё время поездки.':'Раздели весь путь на всё время. Обычное среднее двух скоростей не подходит автоматически.',false);return;}
  let x=25;const total=Number(T[0])/Number(T[1]);
  const bs=[A,B,C].map((v,j)=>{const n=Number(v[0])/Number(v[1]);if(!n)return'';const w=430*n/total,z=x;x+=w;return `<rect x="${z}" y="45" height="27" width="${w}" fill="${['#78bbd8','#5cbfae','#edbf7b'][j]}"/>`+cap(z+w/2,100,['Участок 1','Участок 2','Пауза'][j]);}).join('');
  e('spGraphic').innerHTML='<div class="svgframe"><svg viewBox="0 0 480 120" role="img" aria-label="Полоска общего времени.">'+bs+'</svg></div>';
  msg(e,`Верно: ${a+b} км за ${ratText(T)} ч → ${ratText(V)} км/ч.`,true);
 }catch(x){msg(e,x.message,false);}}
 e('spCase').onchange=reset;e('spCheck').onclick=check;wire(e,['spA','spB','spV'],check,()=>{e('spGraphic').replaceChildren();msg(e,'Ответ изменён. Повтори проверку.');});reset();
};
M.enumeration78=h=>{
 const e=E(h),sets=[
 {label:'№132 · все пары',l:['А','Б','В'],r:['1','2'],blocked:[],tip:'Для каждого выбранного перекрёстка выбери один выход.'},
 {label:'№132 · один закрытый маршрут',l:['А','Б','В'],r:['1','2','3'],blocked:['Б2'],tip:'Маршрут Б2 закрыт.'},
 {label:'№133 · два закрытых маршрута',l:['А','Б','В'],r:['1','2','3'],blocked:['А1','В3'],tip:'Маршруты А1 и В3 закрыты.'},
 {label:'№133 · два маршрута одной ветви закрыты',l:['А','Б','В'],r:['1','2','3','4'],blocked:['Б2','Б3'],tip:'Маршруты Б2 и Б3 закрыты.'}
 ];
 h.innerHTML=sel('enCase','Учебный маршрут',sets.map(x=>x.label))+'<p id="enNote"></p><div class="frac-form" id="enGrid"></div><button id="enCheck" type="button">Проверить перебор</button><p class="status" id="modelOut" role="status"></p>';
 const cur=()=>sets[e('enCase').selectedIndex-1]||sets[0];
 function reset(){const c=cur();if(!e('enCase').value)e('enCase').selectedIndex=1;e('enNote').textContent=c.tip+' Отметь все разрешённые пары.';e('enGrid').innerHTML=c.l.map(l=>'<fieldset><legend>Ветвь '+l+'</legend>'+c.r.map(r=>'<label style="display:block;min-height:30px"><input type="checkbox" value="'+l+r+'"> '+l+r+'</label>').join('')+'</fieldset>').join('');msg(e,'Иди по одной ветви за раз, чтобы ничего не пропустить.');}
 e('enGrid').onchange=()=>msg(e,'Перебор изменён. Проверь все ветви.');
 e('enCheck').onclick=()=>{const c=cur(),picked=new Set([...e('enGrid').querySelectorAll('input:checked')].map(i=>i.value));const bad=c.blocked.find(x=>picked.has(x));if(bad){msg(e,bad+' закрыт. Исключи его, не вычёркивая всю ветвь.',false);return;}const miss=c.l.flatMap(l=>c.r.map(r=>l+r)).find(s=>!c.blocked.includes(s)&&!picked.has(s));if(miss){msg(e,'Проверь ветвь '+miss[0]+': в ней не все допустимые выходы отмечены.',false);return;}msg(e,'Верно: '+picked.size+' допустимых маршрутов. Порядок проверяется по отдельным ветвям.',true);};
 e('enCase').onchange=reset;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>id=>h.querySelector('#'+id),S=(id,n,choices)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+choices.map(v=>'<option>'+safe(v)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="25"></label>';
function msg(e,s,b){const o=e('modelOut');o.textContent=s;if(b===undefined)delete o.dataset.ok;else o.dataset.ok=b;}
const inputWire=(e,ids,clear,check)=>ids.forEach(i=>{const a=e(i);a.oninput=clear;a.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing&&a.tagName==='INPUT'){k.preventDefault();check();}};});
const EQ=(e,id,v)=>eq(parse(e(id).value),parse(v));
const D=[
 [77,'(x + 1)/(x² − 4)',true,['−2 и 2','Только 2','Ограничений нет'],'−2 и 2','x²−4=(x−2)(x+2). Запрещены оба корня.'],
 [77,'x + 1/(x − 3)',false,['Только 3','Ограничений нет','−3 и 3'],'Только 3','Это сумма, а не одна дробь в данной записи. Знаменатель дробной части не равен нулю.'],
 [79,'(x² + 1)/5',true,['Ограничений нет','Только 5','Только 0'],'Ограничений нет','Знаменатель — ненулевая константа.'],
 [79,'(x − 3)/(x − 3)²',true,['Только 3','Только −3','Ограничений нет'],'Только 3','Нуль исходного знаменателя нельзя вернуть даже после сокращения.'],
 [79,'x² − 1',false,['Ограничений нет','−1 и 1','Только 0'],'Ограничений нет','В данной записи это многочлен. Нули числителя сами по себе не запрещены.']
];
M.fractionDomain79=h=>{
 const e=E(h);
 h.innerHTML=S('adCase','Печатный КТП',D.map((d,j)=>'№'+d[0]+' · пример '+(j+1)))+'<h3 id="adTitle"></h3><p>Сначала распознай запись, затем проверь знаменатель исходного выражения.</p><div id="adFields" class="frac-form"></div><button type="button" id="adCheck">Проверить</button><p id="modelOut" class="status" role="status"></p>';
 const get=()=>D[e('adCase').selectedIndex-1];
 function reset(){if(!e('adCase').value)e('adCase').selectedIndex=1;const c=get();e('adTitle').textContent=c[1];e('adFields').innerHTML=S('adKind','Записано одной алгебраической дробью?',['Да','Нет'])+S('adODZ','Какие x исключить?',c[3]);inputWire(e,['adKind','adODZ'],()=>msg(e,'Выбор изменился. Перепроверь вид и ОДЗ.'),check);msg(e,'Посмотри, что записано над и под чертой, если она есть.');}
 function check(){const c=get();if(e('adKind').value!==(c[2]?'Да':'Нет')){msg(e,'Распознай именно данную запись: одна черта дроби или сумма выражений?',false);return;}
  if(e('adODZ').value!==c[4]){msg(e,'Исключай нули исходного знаменателя, а не числителя.',false);return;}
  msg(e,'Верно. '+c[5],true);}
 e('adCase').onchange=reset;e('adCheck').onclick=check;reset();
};
M.fractionProperty79=h=>{
 const e=E(h),a=[
 ['((x − 2)(x + 3))/(x − 2)',['x + 3','x − 2','1'],'x + 3','2','x−2 — множитель числителя и знаменателя. Сократить можно только при x≠2.'],
 ['(x² − 9)/(x − 3)',['x − 3','x + 3','x² + 3'],'x + 3','3','Сначала разложи x²−9=(x−3)(x+3). После сокращения x=3 всё равно запрещено.'],
 ['(x + 2)/(x + 5)',['2/5','x + 2','Не сокращается'],'Не сокращается','-5','Одинаковое x входит как слагаемое, а не как общий множитель.']
 ];
 const get=()=>a[e('apCase').selectedIndex-1];
 h.innerHTML=S('apCase','Пример',a.map((_,i)=>'Пример '+(i+1)))+'<h3 id="apText"></h3><div id="apFields" class="frac-form"></div><button id="apCheck" type="button">Проверить</button><p id="modelOut" class="status" role="status"></p>';
 function reset(){if(!e('apCase').value)e('apCase').selectedIndex=1;const c=get();e('apText').textContent=c[0];e('apFields').innerHTML=S('apForm','Равносильная запись на исходной ОДЗ',c[1])+F('apD','Исключённое x');inputWire(e,['apForm','apD'],()=>msg(e,'Запись изменена. Проверь множитель и ограничения.'),check);msg(e,'Определи, общий ли объект — множитель или только слагаемое.');}
 function check(){const c=get();try{if(!EQ(e,'apD',c[3])){msg(e,'Сначала исключи корень исходного знаменателя. Это ограничение сохраняется.',false);return;}if(e('apForm').value!==c[2]){msg(e,'Сокращать можно общий ненулевой множитель у всего числителя и знаменателя.',false);return;}msg(e,'Верно. '+c[4],true);}catch(err){msg(e,err.message,false);}}
 e('apCase').onchange=reset;e('apCheck').onclick=check;reset();
};
M.centralAngle79=h=>{
 const e=E(h),p=(g,r)=>[240+r*Math.cos(g*Math.PI/180),150-r*Math.sin(g*Math.PI/180)];
 h.innerHTML='<label>Положение B, ° <input type="range" id="caSlider" min="30" max="165" step="5" value="70"></label><p id="caPos"></p><div class="svgframe"><svg id="caGraph" viewBox="0 0 480 300" role="img"></svg></div><div class="frac-form">'+S('caVertex','Вершина центрального угла',['A','B','O'])+F('caSmall','Меньшая дуга, °')+F('caLarge','Большая дуга, °')+'</div><button type="button" id="caCheck">Проверить прогноз</button><p class="status" id="modelOut" role="status"></p>';
 const ng=()=>e('caSlider').valueAsNumber;
 function out(show){
  const t=ng(),[ax,ay]=p(0,105),[bx,by]=p(t,105);
  e('caPos').textContent='Даны луч OA и поворот OB на '+t+'° против часовой стрелки.';
  e('caSlider').setAttribute('aria-valuetext','Поворот на '+t+' градусов');
  e('caGraph').innerHTML=`<circle cx="240" cy="150" r="105" fill="#e8f5fa" stroke="#163e59" stroke-width="2"/><path d="M${ax} ${ay}A105 105 0 0 0 ${bx} ${by}" stroke="#09796f" stroke-width="6" fill="none"/><path d="M${ax} ${ay}L240 150L${bx} ${by}" fill="none" stroke="#a8532a" stroke-width="3"/><circle cx="240" cy="150" r="4"/><text x="222" y="168">O</text><text x="${ax+9}" y="${ay+7}">A</text><text x="${bx+6}" y="${by-7}">B</text>`+(show?`<text x="12" y="281">Меньшая дуга: ${t}° · большая: ${360-t}°</text>`:'');
  e('caGraph').setAttribute('aria-label','Окружность с радиусами OA и OB. Взаимный поворот '+t+' градусов.');
 }
 function change(){out(false);msg(e,'Предскажи величины дуг. У них общие концы, но разные градусные меры.');}
 function check(){const t=ng();try{if(e('caVertex').value!=='O'){msg(e,'Вершина центрального угла должна совпадать с центром окружности.',false);return;}if(!EQ(e,'caSmall',t)||!EQ(e,'caLarge',360-t)){msg(e,'Мера меньшей дуги равна центральному углу; вместе две дуги дают 360°.',false);return;}out(true);msg(e,`Верно: центральный угол ${t}°, меньшая дуга ${t}°, большая ${360-t}°.`,true);}catch(err){msg(e,err.message,false);}}
 e('caSlider').oninput=change;e('caCheck').onclick=check;inputWire(e,['caVertex','caSmall','caLarge'],change,check);change();
};
M.diameterChord79=h=>{
 const e=E(h),cases=[
 [5,3,4,'Прямое доказательство: диаметр перпендикулярен хорде.', 'Гипотенуза и общий катет'],
 [13,5,12,'Обратное доказательство: диаметр проходит через середину хорды, не являющейся диаметром.', 'Три стороны']
 ];
 h.innerHTML=S('dcCase','Случай',['Прямое утверждение','Обратное утверждение'])+'<p id="dcText"></p><div class="svgframe"><svg id="dcPlot" viewBox="0 0 440 310" role="img"></svg></div><div class="frac-form">'+S('dcRadii','Первый аргумент',['OA = OB — радиусы','OA = OM — радиусы','AM = OA — радиусы'])+S('dcProof','Почему треугольники AOM и BOM равны?', ['Гипотенуза и общий катет','Три стороны','Достаточно общего угла'])+F('dcHalf','Длина AM')+F('dcFull','Длина AB')+'</div><button id="dcCheck" type="button">Проверить доказательство и длины</button><p class="status" role="status" id="modelOut"></p>';
 const get=()=>cases[e('dcCase').selectedIndex-1];
 function paint(proof){
  const [r,d,l]=get(),s=103/r,Y=145-d*s,x=220,M=x,C=145;
  e('dcPlot').innerHTML=`<circle cx="${x}" cy="${C}" r="103" fill="#e9f6fc" stroke="#22425c" stroke-width="2"/><path d="M${x} 42V248 M${M-l*s} ${Y}H${M+l*s}" stroke="#245873" stroke-width="2.5"/><path d="M${M-l*s} ${Y}L${x} ${C}L${M+l*s} ${Y}" stroke="#087d73" stroke-width="3" fill="none"/><text x="${M-l*s-17}" y="${Y+5}">A</text><text x="${M+l*s+5}" y="${Y+5}">B</text><text x="227" y="${Y-5}">M</text><text x="227" y="157">O</text>`+(proof?`<path d="M220 ${Y+11}h11v-11" fill="none" stroke="#a34324" stroke-width="2"/><text x="45" y="280">AM = MB = ${l}; AB = ${2*l}</text>`:'');
  e('dcPlot').setAttribute('aria-label','Круг с центром O; диаметр через M, хорда AB проходит через M.');
 }
 function reset(){if(!e('dcCase').value)e('dcCase').selectedIndex=1;const [r,d,l,t]=get();for(const i of ['dcRadii','dcProof','dcHalf','dcFull'])e(i).value='';e('dcText').textContent=t+` R=${r}, OM=${d}.`+(e('dcCase').selectedIndex===2?` AM=MB=${l} (по условию).`:'');paint(false);msg(e,'Выбери основание равенства треугольников, затем вычисли длину.');}
 function check(){const [r,d,l,t,q]=get();try{if(e('dcRadii').selectedIndex!==1){msg(e,'Равны два радиуса OA и OB. OM — общий отрезок, а не радиус.',false);return;}if(e('dcProof').value!==q){msg(e,e('dcCase').selectedIndex===1?'Оба треугольника прямоугольные, радиусы — гипотенузы, OM — общий катет.':'Радиусы равны, OM общий, AM=MB по условию. Поэтому равны три пары сторон.',false);return;}if(!EQ(e,'dcHalf',l)||!EQ(e,'dcFull',2*l)){msg(e,'AM²=R²−OM². Полная хорда равна двум половинам.',false);return;}paint(true);msg(e,e('dcCase').selectedIndex===1?'Верно: треугольники равны по гипотенузе и катету, поэтому AM=MB.':'Верно: треугольники равны по трём сторонам. Смежные углы при M равны, значит оба по 90°.',true);}catch(err){msg(e,err.message,false);}}
 e('dcCase').onchange=reset;e('dcCheck').onclick=check;inputWire(e,['dcRadii','dcProof','dcHalf','dcFull'],()=>{paint(false);msg(e,'Перепроверь основание доказательства и длины.');},check);reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>id=>h.querySelector('#'+id),S=(i,n,a)=>'<label>'+safe(n)+'<select id="'+i+'"><option value="">Выбери</option>'+a.map(s=>'<option>'+safe(s)+'</option>').join('')+'</select></label>',F=(i,n)=>'<label>'+safe(n)+'<input id="'+i+'" inputmode="text" maxlength="26"></label>';
const text=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1b4662" font-size="16">${safe(n)}</text>`;
const val=(e,k,w)=>eq(parse(e(k).value),parse(w));
function say(e,s,b){const o=e('modelOut');o.textContent=s;if(b===undefined)delete o.dataset.ok;else o.dataset.ok=b;}
function wire(e,ids,reset,run){ids.forEach(id=>{const i=e(id);i.oninput=reset;i.onkeydown=k=>{if(k.key==='Enter'&&i.tagName==='INPUT'&&!k.isComposing){k.preventDefault();run();}};});}
M.diffFamily80=h=>{
 const e=E(h),A=[
 {n:104,e:'y′ = 2x',req:'y(1) = 4',order:'1',alts:['y = x² + C','y = 2x + C','y = x³ + C'],c:[3],label:'y = x² + 3',why:'Производная x²+C равна 2x; y(1)=1+C=4.'},
 {n:105,e:'y′ = 3y',req:'y(0) = −2',order:'1',alts:['y = C·e^(3x)','y = e^(Cx)','y = 3x + C'],c:[-2],label:'y = −2·e^(3x)',why:'Производная C·e^(3x) равна 3C·e^(3x), а при x=0 значение равно C. Семейство включает C=0.'},
 {n:106,e:'y″ = 6x',req:'y(0) = 2, y′(0) = −1',order:'2',alts:['y = x³ + C₁x + C₂','y = x² + C','y = 6x + C₁x + C₂'],c:[-1,2],label:'y = x³ − x + 2',why:'Две производные от x³+C₁x+C₂ дают 6x; y′(0)=C₁, y(0)=C₂.'},
 {n:107,e:'y′ = 0',req:'y(2) = 5',order:'1',alts:['y = C','y = Cx','y = x + C'],c:[5],label:'y = 5',why:'Функция постоянна: её производная 0. Начальное значение фиксирует одну горизонтальную прямую.'}
 ];
 h.innerHTML=S('deCase','Номер печатного КТП',A.map(x=>'№'+x.n))+'<h3 id="deTask"></h3><div class="frac-form" id="deFields"></div><button id="deCheck" type="button">Проверить семейство и частное решение</button><div id="dePicture"></div><p class="status" id="modelOut" role="status"></p>';
 const get=()=>A[e('deCase').selectedIndex-1];
 function plot(a,proof){
  const f=(x,c)=>a.n===104?x*x+c:a.n===105?c*Math.exp(3*x):a.n===106?x*x*x+c*x+2:c;
  const xlim=a.n===105?1:2,ymax=a.n===105?42:12,X=x=>245+x*190/xlim,Y=y=>123-y*95/ymax;
  const range=Array.from({length:65},(_,i)=>xlim*(i/32-1));
  const arr=proof?[a.c[0]-1,a.c[0]+1,a.c[0]]:[-1,0,1];
  const paths=arr.map((c,i)=>`<polyline points="${range.map(x=>X(x).toFixed(1)+','+Y(f(x,c)).toFixed(1)).join(' ')}" stroke="${proof&&i===2?'#b55424':'#5589a2'}" stroke-width="${proof&&i===2?4:2}" fill="none"/>`).join('');
  e('dePicture').innerHTML=`<div class="svgframe"><svg viewBox="0 0 490 265" role="img" aria-label="${proof?safe(a.label):'Примеры кривых семейства'}"><text x="245" y="18" text-anchor="middle">${proof?safe(a.label):'Три кривые-кандидата не заменяют проверку производной'}</text><defs><clipPath id="deClip"><rect x="55" y="24" width="380" height="194"/></clipPath></defs><path d="M55 123H435 M245 24V220" stroke="#36596f"/><g clip-path="url(#deClip)">${paths}</g>${text(450,126,'x')}${text(254,30,'y')}${text(55,242,'−'+xlim)}${text(435,242,xlim)}${text(230,27,ymax)}${text(230,219,'−'+ymax)}</svg></div>`;
 }
 function reset(){if(!e('deCase').value)e('deCase').selectedIndex=1;const a=get(),opts=[a.alts[2],a.alts[0],a.alts[1]];e('deTask').textContent=a.e+'; дополнительное условие: '+a.req+'.';
  e('deFields').innerHTML=S('deOrder','Порядок уравнения',['1','2','3'])+S('deFam','Общее решение',opts)+F('deC',a.c.length===2?'C₁':'C')+(a.c.length===2?F('deD','C₂'):'');
  e('dePicture').replaceChildren();say(e,'Предскажи порядок и семейство. Затем используй дополнительное условие для одного решения.');
  wire(e,['deOrder','deFam','deC',...(a.c.length===2?['deD']:[])],()=>{e('dePicture').replaceChildren();say(e,'Ответ изменён. Перепроверь производную и начальные условия.');},check);
 }
 function check(){const a=get();try{
  if(e('deOrder').value!==a.order){say(e,'Порядок равен порядку самой старшей производной, а не степени x.',false);return;}
  if(e('deFam').value!==a.alts[0]){say(e,'Дифференцируй предложенную функцию. Общее решение должно удовлетворять уравнению при любом допустимом C.',false);return;}
  if(!val(e,'deC',a.c[0])||(a.c.length===2&&!val(e,'deD',a.c[1]))){say(e,'Подставь координаты или значение производной из условия, а затем реши уравнение для постоянной.',false);return;}
  plot(a,true);say(e,'Верно: '+a.label+'. '+a.why,true);
 }catch(err){say(e,err.message,false);}}
 e('deCase').onchange=reset;e('deCheck').onclick=check;reset();
};
const W=[
 {n:52,t:'Пирамида',a:'Квадратное основание: сторона 6 см. Перпендикулярная высота 9 см. Наклонное ребро не является высотой.',expected:'108',kind:'p',base:36,ht:9,units:'см³',calc:'V=36×9/3=108 см³.'},
 {n:52,t:'Пирамида',a:'Площадь треугольного основания 18 см², высота 6 см.',expected:'36',kind:'p',tri:true,base:18,ht:6,units:'см³',calc:'V=18×6/3=36 см³.'},
 {n:53,t:'Усечённая пирамида',a:'Подобные квадратные основания со сторонами 6 и 3 см, расстояние между основаниями 4 см.',expected:'84',kind:'pf',base:36,top:9,ht:4,units:'см³',calc:'V=4·(36+9+18)/3=84 см³. Вычитание: большая высотой 8 даёт 96, малая высотой 4 даёт 12.'},
 {n:53,t:'Усечённая пирамида',a:'Подобные треугольные основания площадей 48 и 12 см², высота усечённой части 6 см.',expected:'168',kind:'pf',tri:true,base:48,top:12,ht:6,units:'см³',calc:'V=6·(48+12+24)/3=168 см³. Вычитание: большая высотой 12 даёт 192, малая высотой 6 даёт 24.'},
 {n:54,t:'Цилиндр',a:'Радиус 4 см, высота 6 см. Найди коэффициент при π.',expected:'96',kind:'y',base:16,ht:6,units:'π см³',calc:'V=π·4²·6=96π см³.'},
 {n:54,t:'Цилиндр',a:'Диаметр основания 10 см, высота 3 см. Найди коэффициент при π.',expected:'75',kind:'y',base:25,ht:3,units:'π см³',calc:'Радиус 5 см, V=π·5²·3=75π см³.'},
 {n:55,t:'Конус',a:'Радиус основания 5 см, высота 6 см. Найди коэффициент при π.',expected:'50',kind:'c',base:25,ht:6,units:'π см³',calc:'V=π·5²·6/3=50π см³.'},
 {n:55,t:'Усечённый конус',a:'Радиусы оснований 5 и 2 см, высота 3 см. Найди коэффициент при π.',expected:'39',kind:'cf',base:25,top:4,ht:3,units:'π см³',calc:'V=π·3·(5²+5·2+2²)/3=39π см³.'}
];
const formulas={p:'S·h/3',pf:'h·(S₁+S₂+√(S₁·S₂))/3',y:'πr²·h',c:'πr²·h/3',cf:'πh·(R²+Rr+r²)/3'};
function picture(e,d){
 const r=d.kind==='p'||d.kind==='pf',a=130,b=d.kind==='y'?130:d.top?62:0;
 const topY=55, y=205, mid=250,shape=d.tri?`<path d="M${mid-a} ${y}L${mid+a} ${y}L${mid+35} ${y-31}Z M${mid-b} ${topY}L${mid+b} ${topY}L${mid+(b?18:0)} ${topY-(b?16:0)}Z M${mid-a} ${y}L${mid-b} ${topY} M${mid+a} ${y}L${mid+b} ${topY} M${mid+35} ${y-31}L${mid+(b?18:0)} ${topY-(b?16:0)}" fill="none" stroke="#2b617b" stroke-width="3"/>`:r?`<path d="M${mid-a} ${y}l40 -24h${2*a}l-40 24z M${mid-b} ${topY}h${2*b} M${mid-a} ${y}L${mid-b} ${topY} M${mid+a} ${y}L${mid+b} ${topY}" fill="none" stroke="#2b617b" stroke-width="3"/>`:`<ellipse cx="${mid}" cy="${y}" rx="${a}" ry="23" fill="#e4f2f6" stroke="#2b617b" stroke-width="3"/>`+(b?`<ellipse cx="${mid}" cy="${topY}" rx="${b}" ry="18" fill="#e4f2f6" stroke="#2b617b" stroke-width="3"/>`:'')+`<path d="M${mid-a} ${y}L${mid-b} ${topY} M${mid+a} ${y}L${mid+b} ${topY}" fill="none" stroke="#2b617b" stroke-width="3"/>`;
 e('voPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 490 245" role="img" aria-label="${safe(d.t)}; высота ${d.ht} сантиметров показана штриховой вертикалью.">${shape}<path d="M${mid} ${topY}V${y}" stroke="#a55025" stroke-width="3" stroke-dasharray="7 5"/>${text(mid+44,128,'h = '+d.ht+' см')}</svg></div>`;
}
function volumes(h,type){
 const e=E(h),list=W.filter(x=>type==='p'?x.n<54:x.n>=54);
 h.innerHTML=S('voCase','Печатный КТП',list.map((d,i)=>'№'+d.n+' · '+d.t+' '+(i%2+1)))+'<h3 id="voTask"></h3><div id="voPic"></div><div class="frac-form">'+S('voFormula','Формула объёма',Object.values(formulas))+F('voBase',type==='p'?'Площадь нижнего основания, см²':'Площадь нижнего основания: коэффициент при π')+F('voResult','Ответ указанной размерности')+'</div><button id="voCheck" type="button">Проверить расчёт</button><p class="status" id="modelOut" role="status"></p>';
 const get=()=>list[e('voCase').selectedIndex-1];
 function reset(){if(!e('voCase').value)e('voCase').selectedIndex=1;const d=get();e('voTask').textContent=d.a+' Ответ в '+d.units+'.';for(const i of ['voFormula','voBase','voResult'])e(i).value='';picture(e,d);say(e,'Предскажи формулу. Площадь основания умножается на перпендикулярную высоту.');}
 function check(){const d=get();try{
  if(e('voFormula').value!==formulas[d.kind]){say(e,d.top?'У усечённого тела нужны оба основания и смешанный член, а не среднее двух площадей.':'Проверь тип тела: для пирамиды и конуса появляется деление на 3.',false);return;}
  if(!val(e,'voBase',d.base)){say(e,d.kind==='y'||d.kind==='c'||d.kind==='cf'?'Для круга бери квадрат радиуса; если дан диаметр, сначала раздели его пополам.':'Перепроверь площадь основания, а не длину ребра.',false);return;}
  if(!val(e,'voResult',d.expected)){say(e,'Перепроверь высоту, деление на 3 и единицы. Если требуется коэффициент при π, не округляй π.',false);return;}
  say(e,'Верно. '+d.calc,true);
 }catch(err){say(e,err.message,false);}}
 e('voCase').onchange=reset;e('voCheck').onclick=check;wire(e,['voFormula','voBase','voResult'],()=>say(e,'Ответ изменился. Перепроверь формулу, основание и объём.'),check);reset();
}
M.pyramidFrustum80=h=>volumes(h,'p');M.rotationVolumes80=h=>volumes(h,'c');
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>k=>h.querySelector('#'+k),S=(id,n,ops)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+ops.map(s=>'<option>'+safe(s)+'</option>').join('')+'</select></label>',F=(i,n)=>'<label>'+safe(n)+'<input id="'+i+'" inputmode="text" maxlength="22"></label>';
const text=(x,y,n,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#21485f" font-size="${size}">${safe(n)}</text>`;
const out=(e,s,v)=>{const p=e('modelOut');p.textContent=s;if(v===undefined)delete p.dataset.ok;else p.dataset.ok=v;};
const exact=(e,k,v)=>eq(parse(e(k).value),parse(v));
function wire(e,ids,dirty,check){ids.forEach(id=>{const a=e(id);a.oninput=dirty;a.onkeydown=z=>{if(z.key==='Enter'&&a.tagName==='INPUT'&&!z.isComposing){z.preventDefault();check();}};});}
const polar=(t,r)=>[245+r*Math.cos(t*Math.PI/180),181-r*Math.sin(t*Math.PI/180)];
const types=['Острый','Прямой','Тупой','Развёрнутый','Полный'];
function angleSvg(d,opts={}){
 const path=(c,t,r,w=1)=>`<path d="M245 181L${polar(t,r).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
 const circ=(t,r,c)=>{const a=polar(0,r),b=polar(t,r);return t===360?`<circle cx="245" cy="181" r="${r}" stroke="${c}" fill="none" stroke-width="2"/>`:`<path d="M${a.join(' ')}A${r} ${r} 0 ${t>180?1:0} 0 ${b.join(' ')}" stroke="${c}" fill="none" stroke-width="2"/>`;};
 const scale=opts.protractor?circ(180,136,'#92aebd')+Array.from({length:37},(_,i)=>i*5).map(n=>{const a=polar(n,136),b=polar(n,n%10===0?126:131),p=polar(n,116);return`<path d="M${a.join(' ')}L${b.join(' ')}" stroke="#46667b"/>`+(n%20===0||n===180?text(p[0],p[1]+4,n,11):'');}).join(''):'';
 const [x,y]=polar(d,154),w=opts.label||'';
 return `<div class="svgframe"><svg viewBox="0 0 490 240" role="img" aria-label="${safe(w||'Угол с вершиной O и двумя лучами.')}">${scale}${path('#136780',0,142,3)}${path('#9b4925',d,142,3)}${circ(d,34,'#087a71')}${opts.part===undefined?'':path('#249275',opts.part,120,2)+text(...polar(opts.part,141),'C')}${text(236,198,'O')}${text(399,opts.d===360?165:184,'A')}${d===360?'':text(x,y+6,'B')}${opts.extra===undefined?'':path('#7b5294',opts.extra,110,2)+text(...polar(opts.extra,125),'D')}${opts.note?text(245,225,opts.note,14):''}</svg></div>`;
}
M.angleBasics81=h=>{
 const e=E(h),a=[35,90,125,180,360];
 h.innerHTML=S('anCase','Угол',a.map((n,i)=>'Чертёж '+(i+1)+' · '+n+'°'))+'<div id="anPic"></div><div class="frac-form">'+S('anName','Вид угла',types)+S('anVertex','Вершина угла',['A','O','B'])+S('anCompare','Сравни с прямым углом',['Меньше','Равен','Больше'])+'</div><button id="anCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const cur=()=>Math.max(0,e('anCase').selectedIndex-1);
 function reset(){if(!e('anCase').value)e('anCase').selectedIndex=1;const t=a[cur()];e('anPic').innerHTML=angleSvg(t,{note:t===360?'Луч сделал полный оборот и вернулся.':'Даны лучи OA и OB.'});for(const i of ['anName','anVertex','anCompare'])e(i).value='';out(e,'Назови угол и сравни его с 90°.');}
 function check(){const j=cur(),t=a[j];if(e('anVertex').value!=='O'){out(e,'Вершина — общее начало двух лучей. В записи ∠AOB она посередине.',false);return;}if(e('anName').value!==types[j]||e('anCompare').value!==(t<90?'Меньше':t===90?'Равен':'Больше')){out(e,'Сначала сравни с 90° и 180°. Полный оборот — 360°.',false);return;}out(e,`Верно: ${types[j].toLowerCase()} угол ${t}°, вершина O.`,true);}
 e('anCase').onchange=reset;e('anCheck').onclick=check;wire(e,['anName','anVertex','anCompare'],()=>out(e,'Ответ изменён. Проверь вид, вершину и сравнение.'),check);reset();
};
M.protractor81=h=>{
 const e=E(h),pairs=[[35,110],[125,55],[75,90],[145,40]];
 h.innerHTML=S('prCase','Упражнение',pairs.map((_,i)=>'Вариант '+(i+1)))+'<h3>1. Измерь: шкала начинается с 0 справа</h3><div id="prPlot"></div>'+F('prRead','Измерение, °')+'<button id="prMeasure" type="button">Проверить измерение</button><div id="prBuild" hidden><h3 id="prTarget"></h3><label>Повернуть луч <input id="prRay" type="range" min="5" max="175" step="1" value="20"></label><div id="prDraw"></div><button id="prBuildCheck" type="button">Проверить построение</button></div><p class="status" id="modelOut" role="status"></p>';
 const a=()=>pairs[Math.max(0,e('prCase').selectedIndex-1)];
 function render(){const n=e('prRay').valueAsNumber;e('prRay').setAttribute('aria-valuetext',n+' градусов от нуля справа');e('prDraw').innerHTML=angleSvg(n,{protractor:true});}
 function reset(){if(!e('prCase').value)e('prCase').selectedIndex=1;e('prPlot').innerHTML=angleSvg(a()[0],{protractor:true});e('prRead').value='';e('prBuild').hidden=true;e('prRay').value=20;out(e,'Сверь, где стоит нуль. Между соседними штрихами здесь 5°.');}
 function check(){try{if(!exact(e,'prRead',a()[0])){out(e,'Используй шкалу от нуля на луче OA. Не отсчитывай от противоположного края.',false);return;}e('prBuild').hidden=false;e('prTarget').textContent='2. Построй угол '+a()[1]+'°';render();out(e,'Измерение принято. Теперь поверни второй луч к заданному делению.',true);}catch(err){out(e,err.message,false);}}
 e('prCase').onchange=reset;e('prMeasure').onclick=check;e('prRay').oninput=()=>{render();out(e,'Луч перемещён. Проверь построение.');};e('prBuildCheck').onclick=()=>{const n=e('prRay').valueAsNumber;out(e,n===a()[1]?'Верно: измерение и построение выполнены.':'Сверь луч с нужным делением на шкале, начиная с нуля справа.',n===a()[1]);};
 wire(e,['prRead'],()=>{e('prBuild').hidden=true;out(e,'Измерение изменено, проверь первый шаг.');},check);reset();
};
M.angleTasks81=h=>{
 const e=E(h),rows=[[115,45,90],[150,55,90],[95,60,35]];
 h.innerHTML=S('atCase','Чертёж',rows.map((_,i)=>'Чертёж '+(i+1)))+'<p id="atInfo"></p><div id="atPic"></div><div class="frac-form">'+F('atVal','Искомый угол COB, °')+S('atCmp','Сравни COB с углом AOD',['Меньше','Равен','Больше'])+'</div><button id="atCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const get=()=>rows[Math.max(0,e('atCase').selectedIndex-1)];
 function reset(){if(!e('atCase').value)e('atCase').selectedIndex=1;const [a,b,d]=get();
 e('atInfo').textContent=`Лучи OA, OC и OB; OC внутри AOB. ∠AOB = ${a}°, ∠AOC = ${b}°. Дополнительный луч OD образует ∠AOD = ${d}°. Найди ∠COB и сравни с AOD.`;e('atPic').innerHTML=angleSvg(a,{part:b,extra:d});e('atVal').value=e('atCmp').value='';out(e,'Предскажи, какую часть вычесть из целого угла.');}
 function check(){const [a,b,d]=get(),v=a-b;try{if(!exact(e,'atVal',v)){out(e,'AOC и COB составляют AOB. Из величины целого вычти известную часть.',false);return;}const cmp=v<d?'Меньше':v===d?'Равен':'Больше';if(e('atCmp').value!==cmp){out(e,'Сравни вычисленный угол COB с данным углом AOD.',false);return;}out(e,`Верно: COB = ${a}−${b} = ${v}°. Это ${cmp==='Равен'?'равно '+d+'°':cmp.toLowerCase()+', чем '+d+'°'}.`,true);}catch(x){out(e,x.message,false);}}
 e('atCase').onchange=reset;e('atCheck').onclick=check;wire(e,['atVal','atCmp'],()=>out(e,'Ответ изменён. Снова проверь вычисление и сравнение.'),check);reset();
};
M.polygon81=h=>{
 const e=E(h),z=[
 [143,'Три отрезка, концы соединены','<polygon points="145,157 245,48 337,157"/>','Да',3,'У треугольника три стороны, замкнутые отрезками.'],
 [143,'Незамкнутая ломаная','<polyline points="145,152 245,45 336,152 320,188"/>','Нет',0,'Начало и конец не совпадают. Незамкнутая ломаная не ограничивает многоугольник.'],
 [144,'Замкнутая цепочка отрезков с поворотами в вершинах','<polygon points="134,119 207,55 289,62 350,140 220,187"/>','Да',5,'Пять сторон и пять вершин. Фигура замкнута, стороны прямые.'],
 [144,'Круг','<circle cx="245" cy="117" r="69"/>','Нет',0,'Граница круга кривая, а стороны многоугольника — отрезки.'],
 [144,'Замкнутая цепочка отрезков с углублением','<polygon points="144,69 350,69 220,113 148,192"/>','Да',4,'Углубление не отменяет определение: четыре прямые стороны образуют простую замкнутую границу.']
 ];
 h.innerHTML=S('pgCase','Печатный КТП',z.map((d,i)=>'№'+d[0]+' · рисунок '+(i+1)))+'<div id="pgPic"></div><div class="frac-form">'+S('pgYes','Это многоугольник?',['Да','Нет'])+F('pgCount','Число прямых сторон многоугольника; если его нет, 0')+'</div><button id="pgCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const get=()=>z[Math.max(0,e('pgCase').selectedIndex-1)];
 function reset(){if(!e('pgCase').value)e('pgCase').selectedIndex=1;const d=get();e('pgPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 490 222" role="img" aria-label="${safe(d[1])}"><g stroke="#136c75" stroke-width="4" fill="none">${d[2]}</g></svg></div>`;e('pgYes').value=e('pgCount').value='';out(e,'Проверь форму границы и число сторон.');}
 function check(){const d=get();try{if(e('pgYes').value!==d[3]||!exact(e,'pgCount',d[4])){out(e,'У многоугольника граница замкнута и состоит из отрезков. Сосчитай стороны или запиши 0, если фигура не подходит.',false);return;}out(e,'Верно. '+d[5],true);}catch(x){out(e,x.message,false);}}
 e('pgCase').onchange=reset;e('pgCheck').onclick=check;wire(e,['pgYes','pgCount'],()=>out(e,'Ответ изменён. Перепроверь.'),check);reset();
};
M.circCompass81=h=>{
 const e=E(h),cases=[[145,3],[147,4],[147,2]];
 h.innerHTML=S('ccCase','Печатный КТП',cases.map((a,i)=>'№'+a[0]+' · упражнение '+(i+1)))+'<p id="ccTask"></p><div class="frac-form">'+S('ccCenter','Куда поставить иглу?',['O','A','B'])+F('ccR','Раствор циркуля, см')+F('ccD','Диаметр, см')+'</div><button id="ccCheck" type="button">Построить окружность и проверить</button><div id="ccPic"></div><p class="status" id="modelOut" role="status"></p>';
 function draw(r,shown){
  const R=24*r,x=246,y=122;
  e('ccPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 490 242" role="img" aria-label="${shown?'Окружность построена с центром O и указанным радиусом.':'Точки O, A, B; окружность ещё не проведена.'}"><circle cx="${x}" cy="${y}" r="4" fill="#23445f"/>${text(x,y+18,'O')}<circle cx="${x+R}" cy="${y}" r="4" fill="#23445f"/>${text(x+R,y+18,'A')}<circle cx="${x+R+26}" cy="${y}" r="4" fill="#864221"/>${text(x+R+26,y+18,'B')}${shown?`<circle cx="${x}" cy="${y}" r="${R}" stroke="#08756c" stroke-width="3" fill="#42ad9224"/><path d="M${x-R} ${y}H${x+R}" stroke="#9b4b27" stroke-width="2" stroke-dasharray="5 4"/>`+text(246,231,'Круг — закрашенная область; окружность — её граница.') :''}</svg></div>`;
 }
 const get=()=>cases[Math.max(0,e('ccCase').selectedIndex-1)][1];
 function reset(){if(!e('ccCase').value)e('ccCase').selectedIndex=1;const r=get();e('ccTask').textContent=`O — заданный центр, OA=${r} см, B дальше A на 1 см от центра. Построй окружность через A.`;for(const k of ['ccCenter','ccR','ccD'])e(k).value='';draw(r,false);out(e,'Предскажи, где игла и каким должен быть раствор циркуля.');}
 function check(){const r=get();try{if(e('ccCenter').value!=='O'||!exact(e,'ccR',r)){out(e,'Игла ставится в центр. Раствор равен расстоянию от центра до границы, не всему диаметру.',false);return;}if(!exact(e,'ccD',2*r)){out(e,'Диаметр проходит через центр от одной точки окружности к другой: это два радиуса.',false);return;}draw(r,true);out(e,'Верно. A на окружности, O внутри круга, B вне круга; диаметр '+(2*r)+' см.',true);}catch(x){out(e,x.message,false);}}
 e('ccCase').onchange=reset;e('ccCheck').onclick=check;wire(e,['ccCenter','ccR','ccD'],()=>{draw(get(),false);out(e,'Построение изменено. Проверь заново.');},check);reset();
};
M.circleSector81=h=>{
 const e=E(h),V=[60,90,120,150];h.innerHTML=S('seCase','Величина центрального угла',V.map(n=>n+'°'))+'<div id="sePic"></div><div class="frac-form">'+S('seKind','Чем ограничен сектор?',['Двумя радиусами и дугой','Хордой и дугой','Только окружностью'])+F('seFrac','Какую часть круга занимает сектор?')+'</div><button id="seCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const get=()=>V[Math.max(0,e('seCase').selectedIndex-1)];
 function show(){const d=get(),[a,b]=polar(d,99);e('sePic').innerHTML=`<div class="svgframe"><svg viewBox="0 60 490 228" role="img" aria-label="Сектор круга, ограниченный центральным углом ${d} градусов."><circle cx="245" cy="181" r="99" stroke="#27516b" stroke-width="2" fill="#edf5fa"/><path d="M245 181 L344 181 A99 99 0 0 0 ${a} ${b} Z" stroke="#087b6c" stroke-width="2" fill="#8bd0be"/>${text(246,204,'O')}</svg></div>`;}
 function reset(){if(!e('seCase').value)e('seCase').selectedIndex=1;e('seKind').value=e('seFrac').value='';show();out(e,'Предскажи, что находится на обеих прямых границах и какую часть полного оборота занимает сектор.');}
 function check(){try{const d=get(),r=rat(BigInt(d),360n);if(e('seKind').selectedIndex!==1){out(e,'Две прямые границы идут от центра к окружности. Хорда соединяла бы две точки окружности напрямую.',false);return;}if(!eq(parse(e('seFrac').value),r)){out(e,'Весь круг соответствует 360°. Доля сектора — угол делить на 360°.',false);return;}out(e,'Верно: сектор ограничен двумя радиусами и дугой; его доля '+ratText(r)+'.',true);}catch(x){out(e,x.message,false);}}
 e('seCase').onchange=reset;e('seCheck').onclick=check;wire(e,['seKind','seFrac'],()=>out(e,'Ответ изменён. Перепроверь.'),check);reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,sel=(id,n,a)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+a.map(s=>'<option>'+safe(s)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="24"></label>';
const cat=['А','Б','В'],colors=['#178075','#bd632f','#426aaf'],names=['Столбчатая','Линейная','Круговая'];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#21445a" font-size="15">${safe(s)}</text>`;
function graph(vals,type){
 if(type===2){
  const total=vals.reduce((a,b)=>a+b,0);if(total<=0)return'';
  let p=0;const X=t=>215+76*Math.cos(t*Math.PI/180),Y=t=>110+76*Math.sin(t*Math.PI/180);
  const wedges=vals.map((v,i)=>{
   if(!v)return'';const a=p,b=p+360*v/total;p=b;
   if(b-a>=359.999)return `<circle cx="215" cy="110" r="76" fill="${colors[i]}"/>`;
   return `<path d="M215 110L${X(a)} ${Y(a)}A76 76 0 ${b-a>180?1:0} 1 ${X(b)} ${Y(b)}Z" fill="${colors[i]}" stroke="white"/>`;
  }).join('');
  return wedges+cat.map((c,j)=>`<rect x="307" y="${45+j*44}" width="17" height="17" fill="${colors[j]}"/>`+T(360,59+j*44,c+' · '+Math.round(3600*vals[j]/total)/10+'°')).join('');
 }
 const top=Math.max(8,...vals),X=i=>116+124*i,Y=v=>176-145*v/top,step=top<=10?1:2;
 const rules=Array.from({length:Math.floor(top/step)+1},(_,i)=>i*step).map(i=>`<path d="M61 ${Y(i)}H437" stroke="#c7d9e1"/>`+T(46,Y(i)+5,i)).join('');
 const axes='<path d="M61 29V176H437" stroke="#173c59" stroke-width="2" fill="none"/>';
 const marks=cat.map((s,i)=>T(X(i),201,s)).join('');
 const body=type===0?vals.map((v,i)=>`<rect x="${X(i)-26}" y="${Y(v)}" width="52" height="${176-Y(v)}" fill="${colors[i]}"/>`).join(''):
 `<polyline points="${vals.map((v,i)=>X(i)+','+Y(v)).join(' ')}" stroke="#196a8a" fill="none" stroke-width="3"/>`+vals.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="5.5" fill="${colors[i]}" stroke="white"/>`).join('');
 return rules+axes+marks+body;
}
const SVG=(vals,i)=>`<div class="svgframe"><svg viewBox="0 0 480 214" role="img" aria-label="${names[i]} диаграмма; категории А, Б, В.">${graph(vals,i)}</svg></div>`;
const C=[
 {n:148,v:[2,3,1],note:'Условные измерения: А=2, Б=3, В=1.'},
 {n:149,v:[3,5,4],note:'Учебные данные: А=3, Б=5, В=4.'},
 {n:150,v:[4,2,6],note:'Учебный учёт: А=4, Б=2, В=6.'},
 {n:160,v:[4,6,5],note:'Учебные данные: А=4, Б=6, В=5.',q:'На сколько Б больше А?',answer:2,type:0},
 {n:161,v:[2,1,6],note:'Учебные данные: А=2, Б=1, В=6.',q:'На сколько значение В больше Б?',answer:5,type:1},
 ];
M.chartBuild82=h=>{
 const e=k=>h.querySelector('#'+k);
 h.innerHTML=sel('cbCase','Номер печатного плана',C.map(z=>'№'+z.n))+'<p id="cbData"></p>'+sel('cbKind','Тип диаграммы',names)+'<div id="cbInputs" class="frac-form"></div><div class="row"><button id="cbPreview" type="button">Показать черновик</button><button id="cbCheck" type="button">Проверить</button></div><p id="cbCounts"></p><div id="cbPlot"></div><div id="cbRead" hidden></div><p class="status" id="modelOut" role="status"></p>';
 let state=[],checked=[];
 const cur=()=>C[Math.max(0,e('cbCase').selectedIndex-1)],kind=()=>Math.max(0,e('cbKind').selectedIndex-1);
 const say=(s,v)=>{const p=e('modelOut');p.textContent=s;if(v===undefined)delete p.dataset.ok;else p.dataset.ok=v;};
 function count(){e('cbCounts').textContent='Проверено типов: '+checked.filter(Boolean).length+' из 3.';}
 function restore(){
  if(!e('cbKind').value)e('cbKind').selectedIndex=1;
  const i=kind(),keys=['cbA','cbB','cbC'];
  e('cbInputs').innerHTML=keys.map((k,j)=>F(k,(i===2?'Угол сектора ':'Значение ') +cat[j]+(i===2?', °':''))).join('');
  keys.forEach((k,j)=>{e(k).value=state[i][j];e(k).oninput=()=>{state[i][j]=e(k).value;checked[i]=false;count();e('cbRead').hidden=true;e('cbPlot').replaceChildren();say('Ввод изменён. Построй или проверь диаграмму заново.');};e(k).onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing){z.preventDefault();show(true);}}});
  e('cbPlot').replaceChildren();count();say(i===2?'Угол сектора равен доле × 360°. Введи все три угла.':'Заполни три высоты или координаты точек.');if(checked[i])show(false);
 }
 function init(){if(!e('cbCase').value)e('cbCase').selectedIndex=1;state=Array.from({length:3},()=>['','','']);checked=[false,false,false];e('cbData').textContent=cur().note;e('cbRead').hidden=true;restore();}
 function show(check){
  const i=kind(),c=cur(),values=state[i].map(v=>v.trim()===''?NaN:Number(v.trim().replace(',','.')));
  if(values.some(v=>!Number.isInteger(v)||v<0||v>(i===2?360:20))){say(i===2?'Введи три целых угла от 0 до 360.':'Введи три целых значения от 0 до 20.',false);return;}
  if(i===2&&values.reduce((a,b)=>a+b,0)!==360){say('Секторы должны вместе давать полный оборот 360°. Сверь доли с общей суммой.',false);return;}
  e('cbPlot').innerHTML=SVG(values,i);
  if(!check){say('Черновик построен. Сверь его с исходной таблицей.');return;}
  const target=i===2?c.v.map(v=>360*v/c.v.reduce((a,b)=>a+b,0)):c.v;
  const wrong=target.findIndex((v,j)=>values[j]!==v);
  if(wrong>=0){say('Проверь категорию '+cat[wrong]+'. '+(i===2?'Вычисли её долю от общего числа и умножь на 360°.':'Сверь с данными и шкалой ординат.'),false);return;}
  checked[i]=true;count();say(checked.every(Boolean)?'Все три диаграммы построены верно.':'Верно. Проверь также остальные типы.',true);
  if(c.q&&checked.every(Boolean)){
   const r=e('cbRead');r.hidden=false;r.innerHTML='<h3>Извлеки данные</h3>'+SVG(c.v,c.type)+F('cbAns',c.q)+'<button type="button" id="cbReadCheck">Проверить чтение</button>';
   e('cbAns').oninput=()=>say('Ответ изменён. Снова прочитай нужные значения.');
   e('cbReadCheck').onclick=()=>{try{const ok=eq(parse(e('cbAns').value),parse(c.answer));say(ok?'Верно: диаграммы построены и данные прочитаны.':'Считай два значения по шкале и вычисли разность.',ok);}catch(x){say(x.message,false);}};
  }
 }
 e('cbPreview').onclick=()=>show(false);e('cbCheck').onclick=()=>show(true);e('cbCase').onchange=init;e('cbKind').onchange=restore;init();
};
M.chartRead82=h=>{
 const e=k=>h.querySelector('#'+k),Z=[
 {n:151,v:[2,5,4],type:0,q:'На сколько Б больше А?',a:3},
 {n:152,v:[4,2,6],type:1,q:'Как изменилась величина от Б к В? Ответ — на сколько единиц выросла.',a:4},
 {n:153,v:[3,5,4],type:2,q:'Всего 12 предметов. Сколько предметов в секторе Б?',a:5}
 ];
 h.innerHTML=sel('rdCase','Номер КТП',Z.map(x=>'№'+x.n))+'<div id="rdPlot"></div><p id="rdText"></p>'+F('rdAns','Ответ числом')+'<button id="rdCheck" type="button">Проверить чтение</button><p id="modelOut" class="status" role="status"></p>';
 const cur=()=>Z[Math.max(0,e('rdCase').selectedIndex-1)],say=(s,v)=>{const p=e('modelOut');p.textContent=s;if(v===undefined)delete p.dataset.ok;else p.dataset.ok=v;};
 function reset(){if(!e('rdCase').value)e('rdCase').selectedIndex=1;const c=cur();e('rdPlot').innerHTML=SVG(c.v,c.type);e('rdText').textContent=c.q;e('rdAns').value='';say('Предскажи результат и проверь по шкале.');}
 function check(){const c=cur();try{const ok=eq(parse(e('rdAns').value),parse(c.a));say(ok?'Верно: '+c.a+'.':c.type===2?'Считай угол сектора Б по легенде: угол / 360° × общее число.':'Прочитай оба значения по вертикальной шкале, затем вычисли разность.',ok);}catch(x){say(x.message,false);}}
 e('rdCase').onchange=reset;e('rdCheck').onclick=check;e('rdAns').oninput=()=>say('Ответ изменён. Снова прочитай данные.');e('rdAns').onkeydown=z=>{if(z.key==='Enter'&&!z.isComposing){z.preventDefault();check();}};reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>id=>h.querySelector('#'+id),S=(id,n,a)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+a.map(s=>'<option>'+safe(s)+'</option>').join('')+'</select></label>',F=(i,n)=>'<label>'+safe(n)+'<input id="'+i+'" inputmode="text" maxlength="22"></label>';
const A=(e,i,x)=>eq(parse(e(i).value),parse(x));
function say(e,s,v){const p=e('modelOut');p.textContent=s;if(v===undefined)delete p.dataset.ok;else p.dataset.ok=v;}
const T=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#25445b" font-size="15">${safe(t)}</text>`;
const opts=['2 × 3','2 × 4','3 × 4'];
M.netCube83=h=>{
 const e=E(h);h.innerHTML=S('ncMode','Часть урока',['Куб: создай развёртку','Параллелепипед 2×3×4: построй прямоугольники'])+'<div id="ncTask"></div><div id="ncPlot"></div><p class="status" id="modelOut" role="status"></p>';
 const key=(x,y)=>x+','+y,neg=a=>a.map(x=>-x),pts=new Set(),nb=[[1,0],[-1,0],[0,1],[0,-1]];
 const color=['#6bb4af','#e9ad64','#84abd4','#b195ce','#e4aaa2','#aad397'];
 const sample=['2,0','1,1','2,1','3,1','2,2','2,3'];
 const grid=()=>Array.from({length:25},(_,j)=>key(j%5,Math.floor(j/5))).map(s=>{const [x,y]=s.split(',').map(Number);return '<button type="button" class="ncCell" data-s="'+s+'" aria-label="Строка '+(y+1)+', столбец '+(x+1)+'" aria-pressed="false" style="padding:0;min-width:0;width:100%;aspect-ratio:1"></button>';}).join('');
 function cubeReset(){
  pts.clear();e('ncPlot').replaceChildren();
  e('ncTask').innerHTML='<p>Отметь шесть клеток, из которых можно сложить куб. Соединение идёт по стороне, не по углу.</p><div id="ncGrid" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));max-width:305px;gap:2px">'+grid()+'</div><div class="row"><button id="ncVerify" type="button">Проверить складывание</button><button id="ncSample" type="button">Показать образец, не засчитывая</button></div>';
  const button=s=>e('ncGrid').querySelector('[data-s="'+s+'"]'),draw=()=>e('ncGrid').querySelectorAll('button').forEach(b=>{const w=pts.has(b.dataset.s);b.setAttribute('aria-pressed',String(w));b.style.background=w?'#087b72':'white';b.style.color=w?'white':'';b.textContent=w?'✓':'';});
  e('ncGrid').onclick=ev=>{const b=ev.target.closest('button[data-s]');if(!b)return;const s=b.dataset.s;if(pts.has(s))pts.delete(s);else if(pts.size<6)pts.add(s);else{say(e,'Уже шесть квадратов. Сними один, прежде чем поставить другой.',false);return;}draw();e('ncPlot').replaceChildren();say(e,'Выбрано '+pts.size+' из 6 квадратов.');};
  function test(){
   if(pts.size!==6){say(e,'Нужно ровно шесть квадратов — по одной грани куба.',false);return;}
   const first=[...pts][0],map=new Map([[first,[[1,0,0],[0,1,0],[0,0,1]]]]),q=[first];
   while(q.length){
    const a=q.shift(),[x,y]=a.split(',').map(Number),[u,v,n]=map.get(a),d=[[neg(n),v,u],[n,v,neg(u)],[u,neg(n),v],[u,n,neg(v)]];
    for(const [i,[dx,dy]] of nb.entries()){
     const b=key(x+dx,y+dy);if(!pts.has(b))continue;
     if(!map.has(b)){map.set(b,d[i]);q.push(b);}
     else if(String(map.get(b))!==String(d[i])){say(e,'Есть замкнутый обход: часть квадратов не согнётся в согласованные грани.',false);return;}
    }
   }
   if(map.size!==6){say(e,'Все квадраты должны быть соединены сторонами, а не углами.',false);return;}
   const norm=[...map.values()].map(x=>String(x[2]));
   if(new Set(norm).size!==6){say(e,'Два квадрата при сгибании окажутся на одной грани. Переставь один из выступов.',false);return;}
   [...map.keys()].forEach((p,i)=>button(p).style.background=color[i]);
   e('ncPlot').innerHTML='<p>Шесть цветов обозначают шесть разных граней после поворотов на 90°.</p>';
   say(e,'Верно: получилась развёртка куба. Все шесть граней различны и не перекрываются.',true);
  }
  e('ncVerify').onclick=test;e('ncSample').onclick=()=>{pts.clear();for(const s of sample)pts.add(s);draw();e('ncPlot').replaceChildren();say(e,'Это один образец. Сделай свою развёртку или объясни, где будут противоположные грани.');};
  draw();say(e,'Сначала предскажи, какие квадраты могут перекрыться после сгиба.');
 }
 function rectReset(){
  e('ncPlot').replaceChildren();e('ncTask').innerHTML='<p>Заданы длины рёбер 2, 3 и 4. Выбери размеры трёх пар противоположных граней: потом по ним построится плоская развёртка.</p><div class="frac-form">'+S('nrF','Передняя и задняя: ширина 4, высота 3',opts)+S('nrS','Левая и правая: глубина 2, высота 3',opts)+S('nrT','Верхняя и нижняя: глубина 2, ширина 4',opts)+'</div><button id="nrMake" type="button">Построить и проверить рёбра</button>';
  for(const k of ['nrF','nrS','nrT'])e(k).oninput=()=>{e('ncPlot').replaceChildren();say(e,'Размеры изменены. Перепроверь четыре боковые грани и две крайние.');};
  e('nrMake').onclick=()=>{
   if([e('nrF').value,e('nrS').value,e('nrT').value].join(';')!==['3 × 4','2 × 3','2 × 4'].join(';')){say(e,'Каждую грань задают два её ребра. Смежные грани должны совпадать по линии сгиба.',false);return;}
   const xy=[[18,78,2,3],[66,78,4,3],[162,78,2,3],[210,78,4,3],[66,30,4,2],[66,150,4,2]];
   e('ncPlot').innerHTML=`<div class="svgframe"><svg viewBox="0 0 340 222" role="img" aria-label="Развёртка прямоугольного параллелепипеда 2 на 3 на 4.">`+xy.map((a,i)=>`<rect x="${a[0]}" y="${a[1]}" width="${24*a[2]}" height="${24*a[3]}" fill="${color[i]}" fill-opacity=".7" stroke="#234862" stroke-width="1.4"/>`+T(a[0]+12*a[2],a[1]+12*a[3]+5,a[2]+'×'+a[3])).join('')+'</svg></div>';
   say(e,'Верно: шесть прямоугольников, противоположные попарно равны; общие рёбра совпадают.',true);
  };
  say(e,'Длины 2, 3, 4 — не площади. Попарно собери разные грани.');
 }
 function change(){if(!e('ncMode').value)e('ncMode').selectedIndex=1;(e('ncMode').selectedIndex===1?cubeReset:rectReset)();}
 e('ncMode').onchange=change;change();
};
M.cutFold83=h=>{
 const e=E(h),C=[
  {n:156,w:6,h:3,axis:'Вертикаль',num:3,p:['А','Б','В'],fold:'Б',why:'Пополам по ширине: две части 3×3. Точка в столбце 2 отражается в столбец 5.'},
  {n:157,w:4,h:6,axis:'Горизонталь',num:3,p:['А','Б','В'],fold:'В',why:'Пополам по высоте: две части 4×3. Строка 1 отображается в строку 6.'},
  {n:158,w:8,h:4,axis:'Вертикаль',num:4,p:['А','Б','В'],fold:'А',why:'Два квадрата 4×4. Столбец 1 отображается в столбец 8.'}
 ];
 h.innerHTML=S('cfCase','Номер печатного КТП',C.map(z=>'№'+z.n))+'<p id="cfText"></p><div id="cfPic"></div><div id="cfInputs" class="frac-form"></div><button id="cfCheck" type="button">Проверить разрез и сгиб</button><p class="status" id="modelOut" role="status"></p>';
 const cur=()=>C[Math.max(0,e('cfCase').selectedIndex-1)];
 function draw(c,show){
  const x0=30,y0=36,d=29,w=d*c.w,h=d*c.h,vs=c.n===156?[[1,0],[3,0],[4,0],[5,0]]:c.n===157?[[0,0],[0,3],[0,4],[0,5]]:[[0,1],[7,1],[6,1],[4,1]];
  const look=j=>[x0+(vs[j][0]+.5)*d,y0+(vs[j][1]+.5)*d];
  const dots=vs.map(([x,y],j)=>{const [a,b]=look(j);return`<circle cx="${a}" cy="${b}" r="8" fill="${j===0||show&&c.p[j-1]===c.fold?'#087b71':'#9c632a'}"/>`+ (j===0?'':`<text x="${a}" y="${b+4}" text-anchor="middle" fill="white" font-size="11">${c.p[j-1]}</text>`);}).join('');
  const grid=Array.from({length:c.w+1},(_,i)=>`<path d="M${x0+i*d} ${y0}v${h}" stroke="#a3b8c3"/>`).join('')+Array.from({length:c.h+1},(_,i)=>`<path d="M${x0} ${y0+i*d}h${w}" stroke="#a3b8c3"/>`).join('');
  const line=c.axis==='Вертикаль'?`<path d="M${x0+c.num*d} ${y0}v${h}" stroke="#20658d" stroke-width="3" stroke-dasharray="7 4"/>`:`<path d="M${x0} ${y0+c.num*d}h${w}" stroke="#20658d" stroke-width="3" stroke-dasharray="7 4"/>`;
  const desc=c.n===156?'Зелёная точка в первом ряду, столбец 2; А, Б, В там же в столбцах 4,5,6.':c.n===157?'Зелёная точка в первом столбце, строка 1; А, Б, В там же в строках 4,5,6.':'Зелёная точка во втором ряду, столбец 1; А, Б, В там же в столбцах 8,7,5.';
  e('cfPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 345 245" role="img" aria-label="${desc}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#ebf7f9" stroke="#21475f"/>${grid}${show?line:''}${dots}</svg></div>`;
 }
 function reset(){if(!e('cfCase').value)e('cfCase').selectedIndex=1;const c=cur();e('cfText').textContent=`Раздели ${c.w}×${c.h} на ${c.n===157?'два прямоугольника 4×3':'два одинаковых квадрата'}. Затем мысленно согни по линии: какая буква совпадёт с зелёной точкой?`;
 e('cfInputs').innerHTML=S('cfAxis','Направление линии',['Вертикаль','Горизонталь'])+F('cfLine','Линия после какого столбца (слева) или ряда (сверху)?')+S('cfPoint','Точка после сгиба',c.p);
 draw(c,false);say(e,'Предскажи шаг разрезания и результат сгибания.');
 for(const k of ['cfAxis','cfLine','cfPoint'])e(k).oninput=()=>{draw(c,false);say(e,'Ответ изменился. Перепроверь место разреза и отражение точки.');};
 }
 function check(){const c=cur();try{if(e('cfAxis').value!==c.axis||!A(e,'cfLine',c.num)){say(e,'Чтобы получить заданные одинаковые части, сравни размеры и найди подходящую середину.',false);return;}
  if(e('cfPoint').value!==c.fold){say(e,'Отсчитай одинаковое расстояние до линии с обеих сторон и не смещай точку вдоль линии сгиба.',false);return;}draw(c,true);say(e,'Верно. '+c.why,true);
 }catch(x){say(e,x.message,false);}}
 e('cfCase').onchange=reset;e('cfCheck').onclick=check;reset();
};
})();
;(()=>{
globalThis.SERIES_MODELS.percentAngle83=h=>{
 const e=k=>h.querySelector('#'+k),C=[[162,6400,25,75],[163,9000,12,125]];
 h.innerHTML='<label>Номер печатного КТП<select id="raCase"><option>№162</option><option>№163</option></select></label><p id="raQ"></p><label>Часть, ₸ <input id="raMoney" inputmode="text"></label><label>Поворот луча по шкале <input id="raRay" type="range" min="0" max="180" step="1" value="20"></label><div id="raPlot"></div><button id="raCheck" type="button">Проверить оба действия</button><p class="status" id="modelOut" role="status"></p>';
 const get=()=>C[e('raCase').selectedIndex],X=(t,r)=>245+r*Math.cos(t*Math.PI/180),Y=(t,r)=>165-r*Math.sin(t*Math.PI/180);
 function say(s,ok){const x=e('modelOut');x.textContent=s;if(ok===undefined)delete x.dataset.ok;else x.dataset.ok=ok;}
 function draw(){const t=e('raRay').valueAsNumber;e('raRay').setAttribute('aria-valuetext','Поворот '+t+' градусов от нуля справа');
  const tick=Array.from({length:37},(_,i)=>i*5).map(a=>`<path d="M${X(a,125)} ${Y(a,125)}L${X(a,117)} ${Y(a,117)}" stroke="#365d77"/>`+(a%15===0?`<text x="${X(a,102)}" y="${Y(a,102)+4}" font-size="12" text-anchor="middle">${a}</text>`:'')).join('');
  e('raPlot').innerHTML=`<div class="svgframe"><svg viewBox="0 0 490 205" role="img" aria-label="Транспортир и поворот ${t} градусов."><path d="M120 165A125 125 0 0 1 370 165 M115 165H379" stroke="#315570" stroke-width="2" fill="none"/>${tick}<path d="M245 165L${X(t,131)} ${Y(t,131)}" stroke="#ab542c" stroke-width="3"/><circle cx="245" cy="165" r="4" fill="#224861"/></svg></div>`;
 }
 function reset(){const [,n,p,a]=get();e('raQ').textContent=`1. Найди ${p}% от ${n} ₸. 2. Построй угол ${a}° от луча вправо.`;e('raMoney').value='';e('raRay').value='20';draw();say('Оба действия проверяются независимо. Сначала предскажи величину части и направление луча.');}
 function check(){const [,n,p,a]=get();try{const k=n*p/100;if(!eq(parse(e('raMoney').value),parse(k))){say('База — вся сумма. Умножь её на процент, делённый на 100.',false);return;}if(e('raRay').valueAsNumber!==a){say('Часть вычислена верно. Совмести нулевой штрих с правым лучом и доведи второй луч до отметки.',false);return;}say(`Верно: ${k} ₸ и угол ${a}°. Оба действия выполнены.`,true);}catch(x){say(x.message,false);}}
 e('raCase').onchange=reset;e('raMoney').oninput=()=>say('Сумма изменена. Перепроверь оба действия.');e('raRay').oninput=()=>{draw();say('Луч повернулся. Перепроверь угол.');};e('raCheck').onclick=check;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>id=>h.querySelector('#'+id),sel=(id,n,a)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+a.map(s=>'<option>'+safe(s)+'</option>').join('')+'</select></label>',f=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="24"></label>';
const T=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#20465f" font-size="13">${safe(t)}</text>`;
function say(e,s,b){const o=e('modelOut');o.textContent=s;if(b===undefined)delete o.dataset.ok;else o.dataset.ok=b;}
function wiring(e,ids,clear,test){ids.forEach(id=>{const n=e(id);n.oninput=clear;n.onkeydown=k=>{if(k.key==='Enter'&&n.tagName==='INPUT'&&!k.isComposing){k.preventDefault();test();}};});}
const eqv=(e,i,t)=>eq(parse(e(i).value),parse(t));
function graph(pts,xn,yn,markers=true){
 const maxX=Math.max(4,...pts.map(p=>p[0])),maxY=Math.max(4,...pts.map(p=>p[1])),step=maxY>20?Math.ceil(maxY/8):maxY>10?2:1,cap=Math.ceil(maxY/step)*step,X=x=>58+365*x/maxX,Y=y=>186-147*y/cap;
 const v=Array.from({length:maxX+1},(_,i)=>`<path d="M${X(i)} 39V186" stroke="#d6e3e8"/>`+T(X(i),207,i)).join('');
 const hz=Array.from({length:cap/step+1},(_,i)=>i*step).map(i=>`<path d="M58 ${Y(i)}H423" stroke="#cbdde5"/>`+T(44,Y(i)+4,i)).join('');
 const line=pts.length>1?`<polyline points="${pts.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" fill="none" stroke="#08766f" stroke-width="3"/>`:'';
 const dots=markers?pts.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="#a34d2a" stroke="white"/>`).join(''):'';
 return `<div class="svgframe"><svg viewBox="0 0 490 242" role="img" aria-label="График зависимости, оси ${safe(xn)} и ${safe(yn)}.">${hz}${v}<path d="M58 35V186H431" stroke="#264b62" stroke-width="2"/>${line}${dots}${T(351,229,xn)}${T(82,25,yn)}</svg></div>`;
}
const lin=(a,b)=>[0,1,2,3,4].map(x=>[x,a*x+b]);
M.dependencies84=h=>{
 const e=E(h),C=[
 [136,'В баке 4 л воды; каждую минуту добавляют 3 л. Через 4 минуты сколько литров?',3,4,'Найти объём при заданном времени',[16],['Ответ, л'],'word'],
 [137,'Сначала было 2 страницы. Каждый час добавляют 4 страницы. Выбери способ описания, затем запиши формулу y=kx+b.',4,2,'По словесному описанию',[4,2],['k','b'],'formula'],
 [137,'Таблица зависимости. По значениям y для x=0,1,2,3 найди k и b в y=kx+b.',3,2,'По таблице',[3,2],['k','b'],'table'],
 [137,'График зависимости. Найди k и b в y=kx+b.',2,3,'По графику',[2,3],['k','b'],'readGraph'],
 [138,'Дана формула y=3x+2. Заполни три клетки строки y.',3,2,'По формуле',[2,5,8],['y при x=0','y при x=1','y при x=2'],'fromFormula'],
 [138,'Дан график y от x. Заполни три клетки строки y, читая шкалу.',2,1,'По графику',[1,3,5],['y при x=0','y при x=1','y при x=2'],'fromGraph'],
 [139,'Построй график по формуле y=2x+3. Введи ординаты трёх точек.',2,3,'По формуле',[3,5,7],['Точка x=0: y','Точка x=1: y','Точка x=2: y'],'plotFormula'],
 [139,'Построй график по таблице. Введи ординаты трёх точек в правильном порядке.',3,1,'По таблице',[1,4,7],['Точка x=0: y','Точка x=1: y','Точка x=2: y'],'plotTable']
 ];
 h.innerHTML=sel('dpCase','Печатный КТП',C.map((x,j)=>'№'+x[0]+' · вариант '+(j+1)))+'<p id="dpTask"></p><div id="dpSource"></div><div id="dpControls" class="frac-form"></div><div class="row"><button type="button" id="dpPreview">Показать выбранные точки</button><button type="button" id="dpCheck">Проверить</button></div><div id="dpOut"></div><p class="status" id="modelOut" role="status"></p>';
 const get=()=>C[Math.max(0,e('dpCase').selectedIndex-1)];
 function table(k,b){return '<table style="border-collapse:collapse"><tr><th scope="row">x</th>'+[0,1,2,3].map(i=>'<td style="padding:0 .7em;border:1px solid #9db4bf">'+i+'</td>').join('')+'</tr><tr><th scope="row">y</th>'+[0,1,2,3].map(i=>'<td style="padding:0 .7em;border:1px solid #9db4bf">'+(b+i*k)+'</td>').join('')+'</tr></table>';}
 function reset(){
  if(!e('dpCase').value)e('dpCase').selectedIndex=1;const [n,p,k,b,way,a,labels,t]=get();e('dpTask').textContent=p;e('dpOut').replaceChildren();
  e('dpSource').innerHTML=['table','plotTable'].includes(t)?table(k,b):['readGraph','fromGraph'].includes(t)?graph(lin(k,b),'x','y'):'';
  e('dpControls').innerHTML=(n===137?sel('dpWay','Откуда получаем зависимость?',['По словесному описанию','По таблице','По графику']):n===136?sel('dpWay','Что меняется независимо?',['Время','Объём']):'')+labels.map((l,j)=>f('dp'+j,l)).join('');
  e('dpPreview').hidden=n!==139;
  wiring(e,[...labels.map((_,j)=>'dp'+j),...([136,137].includes(n)?['dpWay']:[])],()=>{e('dpOut').replaceChildren();say(e,'Ответ изменён. Перепроверь зависимости.');},check);say(e,'Предскажи результат, затем проверь его по условию.');
 }
 function preview(){
  const vals=[0,1,2].map(i=>e('dp'+i).value.trim());if(vals.some(v=>!/^(?:\d+)$/.test(v)||Number(v)>20)){say(e,'Для черновика введи три целых y от 0 до 20.',false);return;}
  e('dpOut').innerHTML=graph(vals.map((y,j)=>[j,Number(y)]),'x','y');say(e,'Точки построены по твоему вводу. Сверь с источником.');
 }
 function check(){
  const [n,p,k,b,way,a,labels,t]=get();try {
   if(n===136&&e('dpWay').value!=='Время'){say(e,'Сначала выбирается время, от него зависит объём.',false);return;}
   if(n===137&&e('dpWay').value!==way){say(e,'Проверь, какая информация дана: описание, таблица или график.',false);return;}
   const i=a.findIndex((v,j)=>!eqv(e,'dp'+j,v));
   if(i>=0){say(e,n===137?(i===0?'k показывает шаг: на сколько меняется y, если x увеличивается на 1.':'b — значение y в начале, при x=0.'):'Проверь '+labels[i]+'. Не меняй порядок координат и учитывай исходное значение.',false);return;}
   e('dpOut').innerHTML=graph(lin(k,b),n===136?'минуты':'x',n===136?'литры':'y');
   say(e,n===136?'Верно: 4+3×4=16 л.':n===137?`Верно: y = ${k}x + ${b}. Проверка при x=0 возвращает ${b}.`:'Верно: получены точки '+a.map((v,j)=>'('+j+'; '+v+')').join(', ')+'.',true);
  }catch(err){say(e,err.message,false);}
 }
 e('dpCase').onchange=reset;e('dpPreview').onclick=preview;e('dpCheck').onclick=check;reset();
};
M.realGraphs84=h=>{
 const e=E(h),C=[
 {p:[[0,0],[1,3],[2,6],[3,6],[4,8]],x:'минуты',y:'литры',q:'График расхода воды. Найди минуту начала паузы, расход к концу 3-й минуты и сколько добавилось между 3-й и 4-й.',a:[2,6,2]},
 {p:[[0,0],[1,2],[2,4],[3,4],[4,8]],x:'часы',y:'кВт·ч',q:'График расхода электроэнергии. Найди час начала паузы, расход к концу 3-го часа и сколько добавилось между 3-м и 4-м.',a:[2,4,4]}
 ];
 h.innerHTML=sel('rgCase','Учебный график',['Расход воды','Расход электричества'])+'<p id="rgTask"></p><div id="rgPic"></div><div class="frac-form">'+f('rgA','Когда началась пауза?')+f('rgB','Сколько израсходовано к 3?')+f('rgC','На сколько изменилось от 3 до 4?')+'</div><button type="button" id="rgCheck">Проверить чтение</button><p id="modelOut" class="status" role="status"></p>';
 const get=()=>C[Math.max(0,e('rgCase').selectedIndex-1)],keys=['rgA','rgB','rgC'];
 function reset(){if(!e('rgCase').value)e('rgCase').selectedIndex=1;const v=get();e('rgTask').textContent=v.q;e('rgPic').innerHTML=graph(v.p,v.x,v.y);for(const k of keys)e(k).value='';say(e,'Прочитай подписи осей; горизонтальный участок означает, что величина не увеличилась.');}
 function check(){const v=get();try{const j=v.a.findIndex((a,i)=>!eqv(e,keys[i],a));if(j>=0){say(e,['Ищи горизонтальный участок: начало там, где линия перестаёт расти.','Прочитай y для x=3, а не номер деления по оси времени.','Из значения в конце вычти значение в начале.'][j],false);return;}say(e,'Верно. Пауза начинается при '+v.a[0]+', накоплено '+v.a[1]+', прирост '+v.a[2]+'.',true);}catch(err){say(e,err.message,false);}}
 e('rgCase').onchange=reset;e('rgCheck').onclick=check;wiring(e,keys,()=>say(e,'Ответ изменён. Сверь масштаб и подписи осей.'),check);reset();
};
M.directProp84=h=>{
 const e=E(h),P=[
 [141,'Одна единица товара стоит 4 ₸. Общая стоимость растёт без платы за вход. Формула y=4x.',4,0,'Да',['prK','prY0','prY3'],[4,0,12]],
 [141,'Абонентская плата 3 ₸ и 2 ₸ за единицу. Формула y=2x+3.',2,3,'Нет',['prK','prY0','prY3'],[2,3,9]],
 [142,'Каждый пакет содержит по 3 кг. x — число пакетов; y — общая масса. Найди k в y=kx.',3,0,'Да',['prK'],[3]],
 [143,'Построй график y=2x. Введи ординаты для 0, 1 и 3.',2,0,'Да',['prY0','prY1','prY3'],[0,2,6]],
 [144,'По графику стоимости y от количества x найди цену одной единицы, стоимость 3 единиц и количество при стоимости 8.',4,0,'Да',['prK','prY3','prX'],[4,12,2]]
 ];
 const labels={prK:'k: изменение y при шаге x на 1',prY0:'y при x=0',prY1:'y при x=1',prY3:'y при x=3',prX:'x при y=8'};
 h.innerHTML=sel('prCase','Печатный КТП',P.map((a,i)=>'№'+a[0]+' · вариант '+(i+1)))+'<p id="prTask"></p><div id="prPlot"></div><div id="prFields" class="frac-form"></div><button id="prCheck" type="button">Проверить</button><p id="modelOut" class="status" role="status"></p>';
 const get=()=>P[Math.max(0,e('prCase').selectedIndex-1)];
 function reset(){
  if(!e('prCase').value)e('prCase').selectedIndex=1;
  const [n,w,k,b,yes,ids]=get();
  e('prTask').textContent=w;
  e('prPlot').innerHTML=n===144?graph(lin(k,b),'единицы','тенге'):graph([],'x','y');
  e('prFields').innerHTML=(n===141?sel('prClass','Прямая пропорциональность?',['Да','Нет']):'')+ids.map(i=>f(i,labels[i])).join('');
  wiring(e,[...ids,...(n===141?['prClass']:[])],()=>{if(n!==144)e('prPlot').innerHTML=graph([],'x','y');say(e,'Ответ изменён. Проверь отношение, начало и опорные точки.');},check);
  say(e,n===144?'Прочитай значения по осям, не забывай единицы.':'Предскажи, пройдёт ли график через начало координат.');
 }
 function check(){const [n,w,k,b,x,keys,numbers]=get();try{
  if(n===141&&e('prClass').value!==x){say(e,'Прямая пропорциональность имеет вид y=kx: добавочная константа не допускается, график проходит через начало.',false);return;}
  if(keys.some((i,j)=>!eqv(e,i,numbers[j]))){say(e,n===144?'Прочитай y для единицы и для трёх, а потом выполни обратное чтение: сначала y=8, ищем x.':'Подставь значения в формулу. У пропорциональности y=0 при x=0.',false);return;}
  e('prPlot').innerHTML=graph(lin(k,b),n===144?'единицы':'x',n===144?'тенге':'y');
  say(e,n===141?'Верно. '+(x==='Да'?'Это y=kx.':'Ненулевая константа сдвинула начало: не прямая пропорциональность.'):n===144?'Верно: k=4 ₸/ед.; за 3 — 12 ₸; за 8 ₸ — 2 единицы.':'Верно: точки и формула проверены.',true);
 }catch(err){say(e,err.message,false);}}
 e('prCase').onchange=reset;e('prCheck').onclick=check;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="35"></label>';
const out=(e,s,b)=>{const o=e('modelOut');o.textContent=s;if(b===undefined)delete o.dataset.ok;else o.dataset.ok=b;};
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#22465f" font-size="15">${safe(s)}</text>`;
function fractions(h,rows){
 const e=E(h);
 h.innerHTML=S('afRow','Печатный номер',[...new Set(rows.map(o=>o.n))].map(n=>'№'+n))+'<div id="afOps"></div><h3 id="afTask"></h3><div class="frac-form" id="afFields"></div><button type="button" id="afCheck">Проверить ОДЗ, запись и подстановку</button><div id="afDiagram"></div><p role="status" class="status" id="modelOut"></p>';
 let c;
 function cases(){if(!e('afRow').value)e('afRow').selectedIndex=1;return rows.filter(a=>'№'+a.n===e('afRow').value);}
 function setup(){
  const r=cases();e('afOps').innerHTML=S('afOp','Действие',r.map(a=>a.op));e('afOp').selectedIndex=1;e('afOp').onchange=reset;reset();
 }
 function reset(){
  if(!e('afOp').value)e('afOp').selectedIndex=1;c=cases()[e('afOp').selectedIndex-1];e('afTask').textContent=c.problem;e('afDiagram').replaceChildren();
  const a=[...c.wrong];a.splice((e('afOp').selectedIndex+e('afRow').selectedIndex)%3,0,c.result);
  e('afFields').innerHTML=F('afDomain','Запрещённые x, через точку с запятой')+S('afForm','Равносильная запись на исходной ОДЗ',a)+F('afValue','Точная проверка: значение при x=0');
  for(const x of e('afFields').querySelectorAll('input,select')){x.oninput=()=>{e('afDiagram').replaceChildren();out(e,'Ответ изменён. Проверь заново все три шага.');};x.onkeydown=k=>{if(k.key==='Enter'&&x.tagName==='INPUT'&&!k.isComposing){k.preventDefault();check();}};}
  out(e,'Сначала предскажи исходные запреты. Подставляй нуль только после выбора равносильной записи.');
 }
 function drawing(c){
  const boxes=['Исходная ОДЗ','Преобразование','Проверка x=0'];
  e('afDiagram').innerHTML=`<div class="svgframe"><svg viewBox="0 0 480 110" role="img" aria-label="ОДЗ, равносильное преобразование, точная проверка.">`+boxes.map((s,i)=>`<rect x="${12+i*155}" y="14" width="144" height="62" rx="12" fill="${['#f4e5cf','#dceff1','#d9f1e5'][i]}"/>`+T(84+i*155,39,s)+T(84+i*155,61,i===0?c.root.join('; '):i===1?c.op:ratText(parse(c.value)))).join('')+'</svg></div>';
 }
 function check(){try{
  const q=e('afDomain').value.trim().replace(/[−–]/g,'-').split(/[;,\s]+/).filter(Boolean);
  if(!q.length||q.some(x=>!/^[-+]?\d+$/.test(x))||q.length!==c.root.length||c.root.some(x=>!q.some(a=>Number(a)===x))){out(e,c.op==='Деление'?'Исключи нули двух исходных знаменателей и, если есть, нули числителя делителя.':'Исключи нули всех исходных знаменателей. После превращения записи область не расширяется.',false);return;}
  if(e('afForm').value!==c.result){out(e,c.hint,false);return;}
  if(!eq(parse(e('afValue').value),parse(c.value))){out(e,'Подставь x=0 и в исходное выражение, и в новую запись. Сравни оба точных результата.',false);return;}
  drawing(c);out(e,'Верно. Проверка при x=0 даёт '+ratText(parse(c.value))+'. '+c.hint,true);
 }catch(err){out(e,err.message,false);}}
 e('afRow').onchange=setup;e('afCheck').onclick=check;setup();
}
M.locus85=h=>{
 const e=E(h),C=[
 ['Расстояние до O(0;0) равно 5','Окружность радиуса 5',['Круг радиуса 5','Перпендикулярная прямая'],0],
 ['Расстояния до A(−2;0) и B(2;0) равны','Серединный перпендикуляр',['Окружность радиуса 2','Сам отрезок AB'],1]
 ];
 h.innerHTML=S('lcCase','Условие',C.map(x=>x[0]))+'<p id="lcTask"></p><div class="frac-form" id="lcFields"></div><button id="lcCheck" type="button">Проверить фигуру и точку</button><div id="lcPic"></div><p id="modelOut" class="status" role="status"></p>';
 const cur=()=>C[Math.max(0,e('lcCase').selectedIndex-1)];
 function reset(){
  if(!e('lcCase').value)e('lcCase').selectedIndex=1;const z=cur();
  e('lcTask').textContent='Укажи всё множество и приведи одну его точку. Для окружности проверь также, почему центр не подходит.';
  e('lcFields').innerHTML=S('lcShape','Геометрическое место точек',[z[2][0],z[1],z[2][1]])+F('lcX','Координата x')+F('lcY','Координата y');
  e('lcPic').replaceChildren();out(e,'Геометрическое место содержит все и только точки, которые выполняют условие.');
  for(const v of e('lcFields').querySelectorAll('input,select'))v.oninput=()=>{e('lcPic').replaceChildren();out(e,'Ответ изменён. Проверь фигуру и пример точки.');};
 }
 function check(){const z=cur();try{
  const a=parse(e('lcX').value),b=parse(e('lcY').value),x=Number(a[0])/Number(a[1]),y=Number(b[0])/Number(b[1]);
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>6||Math.abs(y)>6){out(e,'Чтобы точка была видна, возьми координаты между −6 и 6.',false);return;}
  if(e('lcShape').value!==z[1]){out(e,z[3]?'Все точки одинаково удалены от концов, если лежат на прямой через середину AB под 90°.':'Точки на расстоянии ровно 5 лежат на границе. Внутри круга расстояние меньше.',false);return;}
  const sum=rat(a[0]*a[0]*b[1]*b[1]+b[0]*b[0]*a[1]*a[1],a[1]*a[1]*b[1]*b[1]);
  if(z[3]?a[0]!==0n:!eq(sum,[25n,1n])){out(e,'Проверь прямым расчётом расстояния. Для окружности x²+y²=25, для A и B сравни квадраты двух расстояний.',false);return;}
  e('lcPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 480 265" role="img" aria-label="Проверенная точка принадлежит выбранному геометрическому месту."><path d="M85 131H395 M240 13V254" stroke="#92aebd"/>`+(z[3]?'<path d="M240 16V244" stroke="#087b71" stroke-width="3"/><circle cx="200" cy="131" r="4"/><circle cx="280" cy="131" r="4"/>'+T(198,155,'A')+T(280,155,'B'):'<circle cx="240" cy="131" r="100" fill="none" stroke="#087b71" stroke-width="3"/>')+`<circle cx="${240+20*x}" cy="${131-20*y}" r="6" fill="#a8512a"/>`+T(240,251,'Проверенная точка P')+'</svg></div>';
  out(e,'Верно: '+z[1].toLowerCase()+'. Точка P('+ratText(a)+'; '+ratText(b)+') подходит.',true);
 }catch(err){out(e,err.message,false);}}
 e('lcCase').onchange=reset;e('lcCheck').onclick=check;reset();
};
M.circleMutual85=h=>{
 const e=E(h),a=['Нет общих точек','Одна общая точка','Две общие точки','Совпадают: бесконечно много'],t=['Касательная','Секущая','Прямая вне окружности'];
 h.innerHTML=S('cmMode','Действие',['№57 · прямая и окружность','№57 · две окружности','№58 · касательная или секущая'])+'<div id="cmInputs" class="frac-form"></div><div id="cmPic"></div><button id="cmCheck" type="button">Проверить прогноз</button><p id="modelOut" class="status" role="status"></p>';
 const ix=()=>Math.max(0,e('cmMode').selectedIndex-1);
 const vals=()=>[e('cmR').valueAsNumber,e('cmD').valueAsNumber,ix()===1?e('cmOther').valueAsNumber:0];
 function result([r,d,b]){
  if(!d&&b===r&&ix()===1)return 3;
  if(ix()===1)return (d===r+b||d===Math.abs(r-b))?1:(d>r+b||d<Math.abs(r-b))?0:2;
  return d===r?1:d>r?0:2;
 }
 function redraw(show=false){
  const mode=ix(),v=vals(),[r,d,b]=v;if(v.some(x=>!Number.isInteger(x)||x<0||x>14)||r<1||mode===1&&b<1){e('cmPic').replaceChildren();return;}
  const z=Math.min(217/Math.max(10,2*r+2,d+b+r+2),105/Math.max(r,d,b,1)),x=135,y=130,R=r*z,C=(x,y,r,col,d='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="3"${d?'stroke-dasharray="6 4"':''}/>`;
  const dot=(q,w)=>`<circle cx="${q}" cy="${w}" r="5" fill="#a24d2b"/>`;
  let g=C(x,y,R,'#08776d');
  if(mode===1){
   g+=C(x+d*z,y,b*z,'#315b8a',true);
   if(show&&d&&[1,2].includes(result(v))){const q=(r*r-b*b+d*d)/(2*d),s=Math.sqrt(Math.max(0,r*r-q*q));g+=dot(x+q*z,y+s*z)+(s?dot(x+q*z,y-s*z):'');}
   g+=T(240,244,'R₁='+r+'; R₂='+b+'; d='+d);
  }else{const Y=y-d*z;g+=`<path d="M23 ${Y}H416" stroke="#355981" stroke-width="3"/>`;
   if(show&&d<=r){const s=z*Math.sqrt(Math.max(0,r*r-d*d));g+=dot(x-s,Y)+(s?dot(x+s,Y):'');}
   g+=T(240,244,'Радиус '+r+'; расстояние до прямой '+d);
  }
  e('cmPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 480 258" role="img" aria-label="${mode===1?'Две окружности':'Прямая и окружность'}, указаны радиусы и расстояние.">${g}</svg></div>`;
 }
 function reset(){
  if(!e('cmMode').value)e('cmMode').selectedIndex=1;const z=ix();
  e('cmInputs').innerHTML='<label>Радиус первой окружности<input id="cmR" type="number" min="1" max="14" value="5"></label><label>'+ (z===1?'Расстояние между центрами':'Расстояние от центра до прямой')+'<input id="cmD" type="number" min="0" max="14" value="4"></label>'+(z===1?'<label>Радиус второй<input id="cmOther" type="number" min="1" max="14" value="3"></label>':'')+S('cmAns',z===2?'Как называется прямая?':'Число общих точек',z===2?t:a);
  for(const x of e('cmInputs').querySelectorAll('select,input'))x.oninput=()=>{redraw(false);out(e,'Условия или прогноз изменились. Сверь расстояние с радиусом.');};
  redraw(false);out(e,'Предскажи результат, затем проверь по радиусу и расстоянию.');
 }
 function check(){const z=ix(),v=vals(),[r,d,b]=v;if(v.some(x=>!Number.isInteger(x)||x<0||x>14)||r<1||z===1&&b<1){out(e,'Радиусы должны быть целыми положительными числами, расстояние — неотрицательным.',false);return;}
  const k=result(v),wanted=z===2?[t[2],t[0],t[1]][k]:a[k];
  if(e('cmAns').value!==wanted){out(e,z===1?'Сравни расстояние с суммой и модулем разности радиусов. При совпавших центрах сначала сравни радиусы.':z===2?'Касательная имеет одну общую точку, секущая две. Сравни радиус с расстоянием до прямой.':'Если расстояние меньше радиуса, есть две точки. При равенстве одна, при превышении ни одной.',false);return;}
  redraw(true);out(e,'Верно: '+wanted.toLowerCase()+'.',true);
 }
 e('cmMode').onchange=reset;e('cmCheck').onclick=check;reset();
};
M.tangent85=h=>{
 const e=E(h),Q=[[3,5,4],[5,13,12],[6,10,8]];
 h.innerHTML=S('tnCase','Упражнение',Q.map((_,i)=>'Упражнение '+(i+1)))+'<p id="tnTask"></p><div id="tnPic"></div><div class="frac-form">'+S('tnAngle','Как расположен радиус OT к касательной PT?',['Перпендикулярен','Параллелен','Любой угол'])+F('tnLeg','Длина PT')+F('tnOther','Длина второй касательной PU')+'</div><button id="tnCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const get=()=>Q[Math.max(0,e('tnCase').selectedIndex-1)];
 function draw(show){const [r,d,l]=get(),s=210/(d+r),x=112,y=130,R=r*s,P=x+d*s,V=x+r*r*s/d,q=r*Math.sqrt(d*d-r*r)*s/d;
  e('tnPic').innerHTML=`<div class="svgframe"><svg viewBox="0 0 470 262" role="img" aria-label="Из внешней точки P проведены две касательные к окружности, центр O."><circle cx="${x}" cy="${y}" r="${R}" fill="#e5f4f4" stroke="#27617c" stroke-width="2"/><path d="M${V} ${y-q}L${P} ${y}L${V} ${y+q} M${V} ${y-q}L${x} ${y}L${V} ${y+q} M${x} ${y}H${P}" stroke="#08786f" stroke-width="2.5" fill="none"/>${T(x,y+21,'O')}${T(P+15,y+5,'P')}${T(V,y-q-7,'T')}${T(V,y+q+17,'U')}${show?T(235,247,'PT = PU = '+l):''}</svg></div>`;
 }
 function reset(){if(!e('tnCase').value)e('tnCase').selectedIndex=1;const [r,d]=get();e('tnTask').textContent=`OT=${r}, OP=${d}. P вне окружности. Найди длины двух касательных из P.`;for(const z of ['tnAngle','tnLeg','tnOther'])e(z).value='';draw(false);out(e,'Предскажи прямой угол и сравни длины касательных.');}
 function check(){const [r,d,l]=get();try{
  if(e('tnAngle').selectedIndex!==1){out(e,'Радиус, проведённый в точку касания, перпендикулярен касательной.',false);return;}
  if(!eqv(e,'tnLeg',l)){out(e,'OP — гипотенуза; по Пифагору PT²=OP²−OT².',false);return;}
  if(!eqv(e,'tnOther',l)){out(e,'Две касательные из одной внешней точки равны: треугольники OTP и OUP равны по гипотенузе и катету.',false);return;}
  draw(true);out(e,'Верно: прямой угол в T, обе касательные имеют длину '+l+'.',true);
 }catch(err){out(e,err.message,false);}}
 e('tnCase').onchange=reset;e('tnCheck').onclick=check;
 for(const i of ['tnAngle','tnLeg','tnOther'])e(i).oninput=()=>{draw(false);out(e,'Ответ изменён. Проверь прямой угол и длины.');};
 reset();
};
const eqv=(e,id,n)=>eq(parse(e(id).value),parse(n));
M.fractionOps85=h=>fractions(h,[{"n":80,"op":"Сложение","problem":"2/(x − 1) + 3/(x + 3)","result":"(2(x + 3) + 3(x − 1))/((x − 1)(x + 3))","wrong":["5/((x − 1)+(x + 3))","5/((x − 1)(x + 3))"],"root":[1,-3],"value":"-1","hint":"Приведи к общему знаменателю. У каждой дроби свой дополнительный множитель."},{"n":80,"op":"Вычитание","problem":"7/(x − 1) − 3/(x + 3)","result":"(7(x + 3) − 3(x − 1))/((x − 1)(x + 3))","wrong":["(7(x + 3) + 3(x − 1))/((x − 1)(x + 3))","4/((x − 1)(x + 3))"],"root":[1,-3],"value":"-8","hint":"Отнимай весь приведённый числитель второй дроби. Знак минус относится ко всей группе."},{"n":80,"op":"Умножение","problem":"2/(x − 1) · (x − 1)/(x + 3)","result":"2/(x + 3)","wrong":["2/((x − 1)(x + 3))","2/(x − 1)"],"root":[1,-3],"value":"2/3","hint":"Перемножь числители и знаменатели; сокращай общий множитель. x=p остаётся запрещённым, даже если A исчезает."},{"n":80,"op":"Деление","problem":"6/(x − 1) : 3/(x + 3)","result":"2(x + 3)/(x − 1)","wrong":["2(x − 1)/(x + 3)","2/((x − 1)(x + 3))"],"root":[1,-3],"value":"-6","hint":"При делении переворачивают только вторую дробь. Оба исходных знаменателя остаются в проверке."},{"n":80,"op":"Степень","problem":"(2/(x − 1))²","result":"4/(x − 1)²","wrong":["4/(x − 1)","2/(x − 1)²"],"root":[1],"value":"4","hint":"Возведи в квадрат весь числитель и весь знаменатель."},{"n":81,"op":"Сложение","problem":"3/(x − 2) + 4/(x + 4)","result":"(3(x + 4) + 4(x − 2))/((x − 2)(x + 4))","wrong":["7/((x − 2)+(x + 4))","7/((x − 2)(x + 4))"],"root":[2,-4],"value":"-1/2","hint":"Приведи к общему знаменателю. У каждой дроби свой дополнительный множитель."},{"n":81,"op":"Вычитание","problem":"8/(x − 2) − 4/(x + 4)","result":"(8(x + 4) − 4(x − 2))/((x − 2)(x + 4))","wrong":["(8(x + 4) + 4(x − 2))/((x − 2)(x + 4))","4/((x − 2)(x + 4))"],"root":[2,-4],"value":"-5","hint":"Отнимай весь приведённый числитель второй дроби. Знак минус относится ко всей группе."},{"n":81,"op":"Умножение","problem":"3/(x − 2) · (x − 2)/(x + 4)","result":"3/(x + 4)","wrong":["3/((x − 2)(x + 4))","3/(x − 2)"],"root":[2,-4],"value":"3/4","hint":"Перемножь числители и знаменатели; сокращай общий множитель. x=p остаётся запрещённым, даже если A исчезает."},{"n":81,"op":"Деление","problem":"8/(x − 2) : 4/(x + 4)","result":"2(x + 4)/(x − 2)","wrong":["2(x − 2)/(x + 4)","2/((x − 2)(x + 4))"],"root":[2,-4],"value":"-4","hint":"При делении переворачивают только вторую дробь. Оба исходных знаменателя остаются в проверке."},{"n":81,"op":"Степень","problem":"(3/(x − 2))²","result":"9/(x − 2)²","wrong":["9/(x − 2)","3/(x − 2)²"],"root":[2],"value":"9/4","hint":"Возведи в квадрат весь числитель и весь знаменатель."},{"n":82,"op":"Сложение","problem":"4/(x − 3) + 5/(x + 5)","result":"(4(x + 5) + 5(x − 3))/((x − 3)(x + 5))","wrong":["9/((x − 3)+(x + 5))","9/((x − 3)(x + 5))"],"root":[3,-5],"value":"-1/3","hint":"Приведи к общему знаменателю. У каждой дроби свой дополнительный множитель."},{"n":82,"op":"Вычитание","problem":"9/(x − 3) − 5/(x + 5)","result":"(9(x + 5) − 5(x − 3))/((x − 3)(x + 5))","wrong":["(9(x + 5) + 5(x − 3))/((x − 3)(x + 5))","4/((x − 3)(x + 5))"],"root":[3,-5],"value":"-4","hint":"Отнимай весь приведённый числитель второй дроби. Знак минус относится ко всей группе."},{"n":82,"op":"Умножение","problem":"4/(x − 3) · (x − 3)/(x + 5)","result":"4/(x + 5)","wrong":["4/((x − 3)(x + 5))","4/(x − 3)"],"root":[3,-5],"value":"4/5","hint":"Перемножь числители и знаменатели; сокращай общий множитель. x=p остаётся запрещённым, даже если A исчезает."},{"n":82,"op":"Деление","problem":"10/(x − 3) : 5/(x + 5)","result":"2(x + 5)/(x − 3)","wrong":["2(x − 3)/(x + 5)","2/((x − 3)(x + 5))"],"root":[3,-5],"value":"-10/3","hint":"При делении переворачивают только вторую дробь. Оба исходных знаменателя остаются в проверке."},{"n":82,"op":"Степень","problem":"(4/(x − 3))²","result":"16/(x − 3)²","wrong":["16/(x − 3)","4/(x − 3)²"],"root":[3],"value":"16/9","hint":"Возведи в квадрат весь числитель и весь знаменатель."},{"n":83,"op":"Сложение","problem":"5/(x − 4) + 6/(x + 6)","result":"(5(x + 6) + 6(x − 4))/((x − 4)(x + 6))","wrong":["11/((x − 4)+(x + 6))","11/((x − 4)(x + 6))"],"root":[4,-6],"value":"-1/4","hint":"Приведи к общему знаменателю. У каждой дроби свой дополнительный множитель."},{"n":83,"op":"Вычитание","problem":"10/(x − 4) − 6/(x + 6)","result":"(10(x + 6) − 6(x − 4))/((x − 4)(x + 6))","wrong":["(10(x + 6) + 6(x − 4))/((x − 4)(x + 6))","4/((x − 4)(x + 6))"],"root":[4,-6],"value":"-7/2","hint":"Отнимай весь приведённый числитель второй дроби. Знак минус относится ко всей группе."},{"n":83,"op":"Умножение","problem":"5/(x − 4) · (x − 4)/(x + 6)","result":"5/(x + 6)","wrong":["5/((x − 4)(x + 6))","5/(x − 4)"],"root":[4,-6],"value":"5/6","hint":"Перемножь числители и знаменатели; сокращай общий множитель. x=p остаётся запрещённым, даже если A исчезает."},{"n":83,"op":"Деление","problem":"5/(x − 4) : (x − 5)/(x + 6)","result":"5(x + 6)/((x − 4)(x − 5))","wrong":["5(x − 5)/((x − 4)(x + 6))","5/((x − 4)(x − 5))"],"root":[4,-6,5],"value":"3/2","hint":"Делитель должен быть определён и не равен нулю. После переворачивания (x−r) попадёт в знаменатель, но запреты исходной записи уже были нужны."},{"n":83,"op":"Степень","problem":"(5/(x − 4))²","result":"25/(x − 4)²","wrong":["25/(x − 4)","5/(x − 4)²"],"root":[4],"value":"25/16","hint":"Возведи в квадрат весь числитель и весь знаменатель."},{"n":84,"op":"Сложение","problem":"6/(x − 5) + 7/(x + 7)","result":"(6(x + 7) + 7(x − 5))/((x − 5)(x + 7))","wrong":["13/((x − 5)+(x + 7))","13/((x − 5)(x + 7))"],"root":[5,-7],"value":"-1/5","hint":"Приведи к общему знаменателю. У каждой дроби свой дополнительный множитель."},{"n":84,"op":"Вычитание","problem":"11/(x − 5) − 7/(x + 7)","result":"(11(x + 7) − 7(x − 5))/((x − 5)(x + 7))","wrong":["(11(x + 7) + 7(x − 5))/((x − 5)(x + 7))","4/((x − 5)(x + 7))"],"root":[5,-7],"value":"-16/5","hint":"Отнимай весь приведённый числитель второй дроби. Знак минус относится ко всей группе."},{"n":84,"op":"Умножение","problem":"6/(x − 5) · (x − 5)/(x + 7)","result":"6/(x + 7)","wrong":["6/((x − 5)(x + 7))","6/(x − 5)"],"root":[5,-7],"value":"6/7","hint":"Перемножь числители и знаменатели; сокращай общий множитель. x=p остаётся запрещённым, даже если A исчезает."},{"n":84,"op":"Деление","problem":"6/(x − 5) : (x − 6)/(x + 7)","result":"6(x + 7)/((x − 5)(x − 6))","wrong":["6(x − 6)/((x − 5)(x + 7))","6/((x − 5)(x − 6))"],"root":[5,-7,6],"value":"7/5","hint":"Делитель должен быть определён и не равен нулю. После переворачивания (x−r) попадёт в знаменатель, но запреты исходной записи уже были нужны."},{"n":84,"op":"Степень","problem":"(6/(x − 5))²","result":"36/(x − 5)²","wrong":["36/(x − 5)","6/(x − 5)²"],"root":[5],"value":"36/25","hint":"Возведи в квадрат весь числитель и весь знаменатель."},{"n":85,"op":"Сложение","problem":"7/(x − 6) + 8/(x + 8)","result":"(7(x + 8) + 8(x − 6))/((x − 6)(x + 8))","wrong":["15/((x − 6)+(x + 8))","15/((x − 6)(x + 8))"],"root":[6,-8],"value":"-1/6","hint":"Приведи к общему знаменателю. У каждой дроби свой дополнительный множитель."},{"n":85,"op":"Вычитание","problem":"12/(x − 6) − 8/(x + 8)","result":"(12(x + 8) − 8(x − 6))/((x − 6)(x + 8))","wrong":["(12(x + 8) + 8(x − 6))/((x − 6)(x + 8))","4/((x − 6)(x + 8))"],"root":[6,-8],"value":"-3","hint":"Отнимай весь приведённый числитель второй дроби. Знак минус относится ко всей группе."},{"n":85,"op":"Умножение","problem":"7/(x − 6) · (x − 6)/(x + 8)","result":"7/(x + 8)","wrong":["7/((x − 6)(x + 8))","7/(x − 6)"],"root":[6,-8],"value":"7/8","hint":"Перемножь числители и знаменатели; сокращай общий множитель. x=p остаётся запрещённым, даже если A исчезает."},{"n":85,"op":"Деление","problem":"7/(x − 6) : (x − 7)/(x + 8)","result":"7(x + 8)/((x − 6)(x − 7))","wrong":["7(x − 7)/((x − 6)(x + 8))","7/((x − 6)(x − 7))"],"root":[6,-8,7],"value":"4/3","hint":"Делитель должен быть определён и не равен нулю. После переворачивания (x−r) попадёт в знаменатель, но запреты исходной записи уже были нужны."},{"n":85,"op":"Степень","problem":"(7/(x − 6))²","result":"49/(x − 6)²","wrong":["49/(x − 6)","7/(x − 6)²"],"root":[6],"value":"49/36","hint":"Возведи в квадрат весь числитель и весь знаменатель."}]);})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="26"></label>';
const stat=(e,s,ok)=>{let o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const label=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#173b55" font-size="14">${safe(s)}</text>`;
const svg=(sh,n)=>'<div class="svgframe"><svg viewBox="0 0 432 '+(n||220)+'" role="img" aria-label="Схема исследования">'+sh+'</svg></div>';
const eqv=(e,id,v)=>eq(parse(e(id).value),parse(v));
function series(h,rows,opt){
 const e=E(h);
 h.innerHTML=S('wsRow','Печатный номер',rows.map(a=>'№'+a.n))+'<h3 id="wsTask"></h3><div id="wsFigure"></div><div class="frac-form" id="wsFields"></div><button type="button" id="wsCheck">Проверить прогноз и расчёт</button><p id="modelOut" class="status" role="status"></p>';
 let c,mode=0;
 function setup(){
  if(!e('wsRow').value)e('wsRow').selectedIndex=1;c=rows[e('wsRow').selectedIndex-1];mode=0;
  drawInputs();
 }
 function draw(show=false){e('wsFigure').innerHTML=c.picture?.(show,mode)||'';}
 function drawInputs(){
  const a=c.modes?.[mode]||c;
  e('wsTask').textContent=a.text;
  e('wsFields').innerHTML=(c.modes?S('wsWay','Этап или способ',c.modes.map(x=>x.name)):'')+a.fields.map(([label,ans,opts],i)=>opts?S('ws'+i,label,opts):F('ws'+i,label)).join('');
  draw(false);
  if(c.modes){e('wsWay').selectedIndex=mode+1;e('wsWay').onchange=()=>{mode=Math.max(e('wsWay').selectedIndex-1,0);drawInputs();};}
  for(const x of e('wsFields').querySelectorAll('input,select:not(#wsWay)')){
   x.oninput=()=>{draw(false);stat(e,'Ответ изменён. Проверь шаги заново.');};
   if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};
  }
  stat(e,'Предскажи промежуточный шаг, затем проверь весь ответ.');
 }
 function check(){
  const a=c.modes?.[mode]||c;
  for(const [i,[lab,ans,opts,help]] of a.fields.entries()){
   const id='ws'+i;
   if(!e(id).value.trim()){stat(e,'Не заполнено: '+lab+'.',false);return;}
   let yes=false;
   try{yes=opts?e(id).value===ans:eqv(e,id,ans);}
   catch(err){stat(e,err.message,false);return;}
   if(!yes){stat(e,help||'Перепроверь шаг: '+lab+'.',false);return;}
  }
  draw(true);stat(e,'Верно. '+a.done,true);
 }
 e('wsRow').onchange=setup;e('wsCheck').onclick=check;setup();
}
const coords=(lines,pt,show)=>{const x=t=>216+15*t,y=t=>108-15*t;
 let g='<path d="M46 108H385 M216 10V206" stroke="#7695a8"/>'+Array.from({length:13},(_,i)=>i-6).map(i=>`<path d="M${x(i)} 19V197 M60 ${y(i)}H372" stroke="#cbdde3" stroke-width=".7"/>`+(!i?'':label(x(i),124,i))).join('')+label(392,113,'x')+label(228,16,'y');
 for(const [j,[a,b,c]] of lines.entries()){
  const op=[];if(b)for(const i of [-10,10]){let k=(c-a*i)/b;if(Math.abs(k)<=6)op.push([i,k]);}
  if(a)for(const k of [-6,6]){let i=(c-b*k)/a;if(Math.abs(i)<=10&&!op.some(q=>q[0]===i&&q[1]===k))op.push([i,k]);}
  if(op.length>=2)g+=`<path d="M${x(op[0][0])} ${y(op[0][1])}L${x(op[1][0])} ${y(op[1][1])}" stroke="${j?'#58479a':'#08766d'}" stroke-width="3"/>`;
 }
 if(show&&pt)g+=`<circle cx="${x(pt[0])}" cy="${y(pt[1])}" r="6" fill="#a44d2b"/>`;return svg(g);
};
const field=(a,b,help)=>[a,b,null,help];
const pick=(a,b,opts,help)=>[a,b,opts,help];
const yes=['Да','Нет'];
M.linearPairs86=h=>series(h,[
 {n:147,text:'Выбери линейное уравнение с двумя переменными. Затем умножь обе части 2x+y=7 на 3.',picture:()=>coords([[2,1,7]],null,false),
 fields:[pick('Линейное уравнение','2x+y=7',['xy=7','2x+y=7','x²+y=7'],'У переменных первая степень, их не умножают друг на друга.'),field('Коэффициент при x',6,'Умножь 2 на 3.'),field('Коэффициент при y',3,'Умножь и неявную 1 при y.'),field('Правая часть',21,'Не меняй только левую часть: 7·3=21.')],done:'Все коэффициенты и свободный член умножены на одно и то же ненулевое число.'},
 {n:148,text:'Подставь (3;1) и (1;3) в 2x+y=7. Какая пара подходит?',picture:s=>coords([[2,1,7]],[3,1],s),
 fields:[field('Левая часть для (3;1)',7,'x — первое число: 2·3+1.'),field('Левая часть для (1;3)',5,'Не переставляй координаты: 2·1+3.'),pick('Какая пара подходит?','(3;1)',['(1;3)','(3;1)','Обе'],'Сравни обе левые части именно с 7.')],done:'(3;1) даёт 7; (1;3) даёт 5. Порядок чисел важен.'},
 {n:149,text:'Система x+2y=8; x−y=2. Проверь пару (2;3), которая подходит первой строке.',picture:s=>coords([[1,2,8],[1,-1,2]],[4,2],s),
 fields:[field('Первая левая часть',8,'Подставь x=2, y=3.'),field('Вторая левая часть',-1,'Вычти 3 из 2.'),pick('Это решение системы?','Нет',yes,'Первая строка выполняется, но −1 не равно 2.')],done:'(2;3) лежит на первой прямой, но не на второй. Общая точка (4;2).'},
 {n:150,text:'Система x+2y=8; x−y=2. Проверь (4;2) и переставленную пару (2;4).',picture:s=>coords([[1,2,8],[1,-1,2]],[4,2],s),
 fields:[field('x+y·2 для (4;2)',8,'В первой строке удваивается y.'),field('x−y для (4;2)',2,'Подставь x=4, y=2.'),field('x−y для (2;4)',-2,'x=2, y=4: вычитание зависит от порядка.'),pick('Решение системы','(4;2)',['(2;4)','(4;2)','Обе'],'Проверь обе строки для каждой пары.')],done:'Подходит только (4;2); координаты решения упорядочены.'}
]);
const sub=(name,text,a,b,x,y,check,lines)=>({name,text,fields:[field('Коэффициент при x после подстановки',a,'Подставь выражение для y целиком, в скобках.'),field('Число справа после переноса свободного члена',b,'Вычти из обеих частей получившийся свободный член.'),field('x',x,'Раздели правую часть на коэффициент при x.'),field('y',y,'Вернись к выражению для y.')],done:check});
const add=(name,text,a,b,x,y,check)=>({name,text,fields:[field('Коэффициент при x после сложения',a,'Сначала сделай коэффициенты y противоположными.'),field('Правая часть после сложения',b,'Выполни те же множители и сложение справа.'),field('x',x,'Раздели обе части на коэффициент.'),field('y',y,'Подставь x в исходное уравнение.')],done:check});
const practice=[
 [151,[[2,1,8],[1,-1,1]],[3,2],sub('', 'y=x−1; 2x+y=8. Подставь y во вторую строку.',3,9,3,2,'2·3+2=8; 2=3−1.')],
 [152,[[1,2,11],[-1,1,1]],[3,4],sub('','y=x+1; x+2y=11. Подставь y во вторую строку.',3,9,3,4,'3+2·4=11; 4=3+1.')],
 [153,[[1,1,7],[1,-1,1]],[4,3],add('','x+y=7; x−y=1. Сложи строки.',2,8,4,3,'4+3=7; 4−3=1.')],
 [154,[[2,1,8],[1,-2,-6]],[2,4],add('','2x+y=8; x−2y=−6. Сначала умножь первое уравнение на 2.',5,10,2,4,'2·2+4=8; 2−2·4=−6.')],
 [155,[[1,1,7],[1,-1,1]],[4,3],{modes:[sub('Подстановка','Вырази y=7−x. Подставь во второе уравнение x−y=1.',2,8,4,3,'4+3=7; 4−3=1.'),add('Сложение','x+y=7; x−y=1. Сложи строки.',2,8,4,3,'Одна и та же пара (4;3) при обоих способах.')]}]
];
M.solveSystem86=h=>series(h,practice.map(([n,l,p,a])=>({n,...a,picture:s=>coords(l,p,s)})));
const blocks=(labels,vals,show)=>svg(labels.map((s,i)=>`<rect x="${17+138*i}" y="16" width="122" height="58" rx="10" fill="${['#d4eef0','#ede3f7','#fde8cb'][i]}"/>`+label(78+138*i,42,s)+(show?label(78+138*i,62,vals[i]):'')).join(''),91);
const digit=(name,text,fields,d)=>({name,text,fields,done:d});
const money=(n,title,units,one,two,c,total,a,b,wrong=false)=>({n,text:title,picture:s=>blocks([units[0],units[1],'Проверка'],[a,b,total+' ₸'],s),fields:[
 pick('Что обозначают x и y?','Количество каждого вида',['Цены','Количество каждого вида','Суммы в тенге'],'Цены уже даны. Ищем количество каждого вида.'),
 pick('Система',`x+y=${c}; ${one}x+${two}y=${total}`,[`x+y=${c}; ${one}x+${two}y=${total}`,`x+y=${total}; ${one}x+${two}y=${c}`,`x−y=${c}; ${one}x+${two}y=${total}`],'Первая строка про число предметов. Вторая про тенге.'),
 field('x',a,'Подставь y='+c+'−x в уравнение стоимости.'),field('y',b,'Проверь общую численность и стоимость.'),field('Стоимость после подстановки, ₸',total,'Умножь количество каждого вида на цену и сложи.')],done:`${a}+${b}=${c}; ${one}·${a}+${two}·${b}=${total} ₸. Получены неотрицательные целые количества.`});
M.digitsSystem86=h=>series(h,[
 {n:156,picture:(s,i)=>i?blocks(['Сотни','Десятки','Единицы'],[700,0,5],s):blocks(['Десятки','Единицы','Число'],[80,2,82],s),modes:[
 digit('Двузначное число','Цифра десятков a=8, единиц b=2. Построй разрядную запись.',[field('Вклад десятков',80,'8 десятков — это 80.'),field('Число',82,'Используй 10a+b.')],'10·8+2=82.'),
 digit('Трёхзначное число','Цифры сотен, десятков и единиц 7, 0, 5. Построй число.',[field('Вклад сотен',700,'Сотни — это 100·7.'),field('Вклад десятков',0,'В десятках стоит ноль.'),field('Число',705,'Не теряй нуль в разрядной записи.')],'700+0+5=705.')]},
 money(157,'Папки по 300 ₸ и наборы по 500 ₸. Купили 7 предметов за 2 700 ₸. x — папки, y — наборы.',['Папки, шт.','Наборы, шт.'],300,500,7,2700,4,3),
 money(158,'Пакеты семян по 240 ₸ и 360 ₸: всего 9 на 2 640 ₸. x — первые, y — вторые.',['По 240 ₸','По 360 ₸'],240,360,9,2640,5,4),
 money(162,'Два вида цветной бумаги по 180 ₸ и 300 ₸: всего 11 упаковок на 2 700 ₸. x — первые, y — вторые.',['По 180 ₸','По 300 ₸'],180,300,11,2700,5,6)
]);
const graph=(pts)=>{const X=t=>107+73*t,Y=t=>204-23*t;return svg('<path d="M78 204H365 M107 215V15" stroke="#86a8b8"/>'+[0,1,2,3].map(t=>label(X(t),219,t)).join('')+[0,1,2,3,4,5,6,7,8,9].map(t=>t<=8?label(85,Y(t)+4,t):'').join('')+`<path d="M${pts.map(([x,y])=>X(x)+' '+Y(y)).join('L')}" fill="none" stroke="#08776f" stroke-width="3"/>`+pts.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#08776f"/>`).join(''),230);};
M.wrapData86=h=>series(h,[
 {n:161,text:'Измерения: 2, 4, 4, 10. Отдельная схема: показание счётчика воды при t=0,1,2,3 равно 0,3,3,6. Найди медиану и размах, прочитай плато.',picture:()=>graph([[0,0],[1,3],[2,3],[3,6]]),fields:[
 field('Медиана',4,'Упорядочи ряд и возьми среднее двух центральных.'),field('Размах',8,'10−2=8.'),pick('Где показание не менялось?','От 1 до 2',['От 0 до 1','От 1 до 2','От 2 до 3'],'Плато горизонтально.'),field('Изменение на последнем участке',3,'Из конечного показания вычти начальное на этом участке.')],done:'Медиана 4, размах 8. Горизонтальный участок между часами 1 и 2; затем расход вырос на 3 единицы.'},
 {n:163,text:'Построй y=3x по значениям при x=0,1,2. Выбери все пары, где первая буква А или Б, а номер 1, 2 или 3.',picture:s=>s?graph([[0,0],[1,3],[2,6]]):svg(label(216,67,'После проверки появится график.'),104),fields:[
 field('y при x=0',0,'3·0=0.'),field('y при x=1',3,'Подставь 1.'),field('y при x=2',6,'Подставь 2.'),pick('Полный список пар','А1, А2, А3, Б1, Б2, Б3',['А1, А2, А3, Б1, Б2, Б3','А1, А2, А3','А1, А2, Б1, Б2'],'Перебери три номера для каждой буквы, не пропускай Б3 и А3.')],done:'График проходит через начало координат; у каждой из двух букв есть три продолжения.'}
]);
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="26"></label>';
const stat=(e,s,ok)=>{let o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const col='#067a70',orange='#ab5626',line=(a,b,c=col,d=false)=>`<path d="M${a} L${b}" stroke="${c}" stroke-width="2.2"${d?' stroke-dasharray="6 5"':''} fill="none"/>`;
const ring=(p,r,c=col,d=true)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" stroke="${c}" stroke-width="2" ${d?'stroke-dasharray="5 4" ':''}fill="none"/>`;
const txt=(p,s)=>`<text x="${p[0]}" y="${p[1]}" text-anchor="middle" fill="#16364b" font-size="16">${safe(s)}</text>`;
const pt=(a,name,c=orange)=>`<circle cx="${a[0]}" cy="${a[1]}" r="4.5" fill="${c}"/>`+txt([a[0]+9,a[1]-9],name);
const svg=(s,H=276)=>`<div class="svgframe"><svg viewBox="0 0 450 ${H}" role="img" aria-label="Чертёж циркулем и линейкой">${s}</svg></div>`;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sc=(a,s)=>[a[0]*s,a[1]*s],mi=(a,b)=>sc(add(a,b),.5),norm=a=>Math.hypot(...a),un=a=>sc(a,1/norm(a)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],orth=a=>[-a[1],a[0]],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const isec=(a,u,b,v)=>add(a,sc(u,cross(sub(b,a),v)/cross(u,v)));
const tri=(A,B,C)=>line(A,B,'#305a74')+line(B,C,'#305a74')+line(C,A,'#305a74')+pt(A,'A')+pt(B,'B')+pt(C,'C');
M.triangleCenters87=h=>{
 const e=E(h),cats=['Остроугольный','Прямоугольный','Тупоугольный'],A=[145,197],B=[285,197],cs=[[200,79],[145,103],[205,156]];
 const inc='Вписанная',circ='Описанная',kind=['Касается трёх сторон','Проходит через три вершины'],ways=['Биссектрисы углов','Серединные перпендикуляры к сторонам'],places=['Внутри','На стороне, в середине гипотенузы','Вне'];
 h.innerHTML='<div class="frac-form">'+S('ctTri','Треугольник',cats)+S('ctMode','Окружность',[inc,circ])+'</div><div id="ctPic"></div><div class="frac-form">'+S('ctDef','Что верно по определению?',kind)+S('ctWay','Какие две линии провести?',ways)+S('ctPos','Положение центра',places)+'</div><button id="ctCheck" type="button">Построить и проверить</button><p class="status" role="status" id="modelOut"></p>';
 function vals(){return [Math.max(0,e('ctTri').selectedIndex-1),e('ctMode').value===circ];}
 function draw(show=false){
  const [i,out]=vals(),C=cs[i];let g=tri(A,B,C);
  if(show){
   let O,r;
   if(out){
    const a=mi(A,B),b=mi(B,C),u=un(orth(sub(B,A))),v=un(orth(sub(C,B)));
    O=isec(a,u,b,v);r=norm(sub(O,A));
    for(const [p,m] of [[a,u],[b,v]])g+=line(add(p,sc(m,-85)),add(p,sc(m,85)),'#7c5b9a',true);
   }else{
    const u=add(un(sub(B,A)),un(sub(C,A))),v=add(un(sub(A,B)),un(sub(C,B)));
    O=isec(A,u,B,v);r=Math.abs(O[1]-A[1]);g+=line(A,O,'#7c5b9a',true)+line(B,O,'#7c5b9a',true);
   }
   g=ring(O,r,col,false)+g+pt(O,'O');
   if(!out){const d=[O[0],A[1]];g+=line(O,d,orange,true)+pt(d,'T');}
   g='<g transform="translate(225 150) scale(.82) translate(-225 -150)">'+g+'</g>';
  }
  e('ctPic').innerHTML=svg(g,300);
 }
 function reset(){if(!e('ctTri').value)e('ctTri').selectedIndex=1;if(!e('ctMode').value)e('ctMode').selectedIndex=1;for(const id of ['ctDef','ctWay','ctPos'])e(id).value='';draw();stat(e,'Сначала предскажи определение, две линии и положение центра.');}
 function check(){const [i,out]=vals(),j=out?1:0,w=out?i:0;
  if(e('ctDef').value!==kind[j]){stat(e,out?'Описанная окружность проходит через все вершины.':'Вписанная окружность касается всех сторон.',false);return;}
  if(e('ctWay').value!==ways[j]){stat(e,out?'Серединные перпендикуляры дают равные расстояния до вершин.':'Биссектрисы дают равные расстояния до сторон.',false);return;}
  if(e('ctPos').value!==places[w]){stat(e,out?'Положение центра описанной окружности зависит от вида треугольника.':'Центр вписанной окружности находится внутри.',false);return;}
  draw(true);stat(e,'Верно. Центр: '+places[w].toLowerCase()+'.',true);
 }
 for(const id of ['ctTri','ctMode'])e(id).onchange=reset;
 for(const id of ['ctDef','ctWay','ctPos'])e(id).oninput=()=>{draw();stat(e,'Прогноз изменён. Проверь его заново.');};
 e('ctCheck').onclick=check;reset();
};
const choice=(title,opts,correct,why)=>[title,opts,correct,why];
function script(h,rows){
 const e=E(h);
 h.innerHTML=S('coMode','Действие',rows.map(x=>x.name))+'<p id="coTask"></p><div id="coPic"></div><div id="coStep" class="frac-form"></div><button type="button" id="coCheck">Выполнить шаг</button> <button type="button" id="coRestart">Начать построение заново</button><p id="modelOut" class="status" role="status"></p>';
 let stem=0,cur;
 function update(){
  e('coTask').textContent=cur.text;
  e('coPic').innerHTML=cur.draw(stem);
  const item=cur.steps[stem];
  e('coStep').innerHTML=item?S('coChoice','Шаг '+(stem+1)+': '+item[0],item[1]):'';
  e('coCheck').disabled=!item;
  if(item)e('coChoice').addEventListener('input',()=>stat(e,'Выбран новый вариант. Выполни шаг.'));
 }
 function init(){if(!e('coMode').value)e('coMode').selectedIndex=1;cur=rows[e('coMode').selectedIndex-1];stem=0;stat(e,'Работай по одному шагу. Неверный выбор не изменяет чертёж.');update();}
 e('coRestart').onclick=init;e('coMode').onchange=init;e('coCheck').onclick=()=>{
  const i=cur.steps[stem];if(!i)return;
  if(e('coChoice').value!==i[1][i[2]]){stat(e,i[3],false);return;}
  stem++;update();
  stat(e,stem===cur.steps.length?'Верно. '+cur.done:'Шаг выполнен. Продолжай построение.',true);
  (e('coChoice')||e('coRestart')).focus();
 };
 init();
}
const arcBetween=(P,Q,r)=>{const m=mi(P,Q),v=un(orth(sub(Q,P))),s=Math.sqrt(r*r-dot(sub(P,m),sub(P,m)));return [add(m,sc(v,s)),add(m,sc(v,-s))];};
function perps(name,text,off=false,base=false,mid=false){
 const X=[225,159],A=[157,159],B=[293,159],T=off?[225,87]:X,r=86,inter=arcBetween(A,B,r);
 return {name,text,steps:[
 choice('Какие точки брать за центры дуг?',['Точки A и B на одинаковом расстоянии от основания','Два случайных места','Только точку M'],0,'Центры должны быть симметричны: A и B равноудалены от точки на прямой или от внешней точки.'),
 choice('Каков одинаковый радиус двух дуг?',['Ровно AB/2','Меньше AB/2','Больше AB/2'],2,'Равные дуги должны пересекаться в двух точках. При радиусе AB/2 они только касаются.'),
 choice('Как провести итоговую линию?',['Соединить A с B','Соединить две точки пересечения дуг','Провести на глаз'],1,'Две точки пересечения равноудалены от A и B; через них проходит серединный перпендикуляр.')],
 draw:k=>svg(line(base?A:[28,159],base?B:[420,159],'#325b71')+pt(A,'A')+pt(B,'B')+(off?ring(T,norm(sub(T,A)),'#95adbf'):'')+(off||!base?pt(T,'M'):'')+(k>=1?line(A,B,'#7b60a1',true):'')+(k>=2?ring(A,r)+ring(B,r)+pt(inter[0],'E')+pt(inter[1],'F'):'')+(k>=3?line([225,54],[225,263],orange)+pt(X,mid?'Середина':'H'):'')),
 done:mid?'EF пересекает AB в середине. Точки E и F равноудалены от A и B.':'EF перпендикулярна AB и проходит через нужную точку. Это следует из равенства расстояний до A и B.'};
}
const bis=()=>{
 const O=[110,207],A=[218,207],B=[164,113.47],U=[218,144.65],rad=108,r=72;
 const i=arcBetween(A,B,r).sort((a,b)=>norm(sub(b,O))-norm(sub(a,O)))[0];
 return {name:'№62 · построить биссектрису',text:'Проведи луч, делящий заданный угол на два равных угла.',steps:[
 choice('Где центр первой дуги?',['В вершине O','В любой точке луча','На продолжении стороны'],0,'Обе отметки A и B должны быть равноудалены от вершины O.'),
 choice('Как соединить отметки на лучах?',['Провести равные дуги из A и B','Провести две дуги разных радиусов','Соединить A и B и остановиться'],0,'Точка пересечения равных дуг равноудалена от A и B.'),
 choice('Какой луч провести?',['Из A через B','Из O через внутреннее пересечение дуг','Из B наружу'],1,'Биссектриса должна начинаться в вершине угла.')],
 draw:k=>svg(line(O,[320,207],'#31586e')+line(O,[215,25],'#31586e')+pt(O,'O')+(k>0?ring(O,rad,'#769eb3')+pt(A,'A')+pt(B,'B'):'')+(k>1?ring(A,r)+ring(B,r)+pt(i,'E'):'')+(k>2?line(O,i,orange):''),327),
 done:'OA=OB, EA=EB, OE общая: два треугольника равны по трём сторонам, значит углы при O равны.'};
};
const copy=()=>{
 const O=[106,196],V=[273,196],ra=57,a=[163,196],b=[134.5,146.64],a1=[330,196],b1=[301.5,146.64];
 return {name:'№62 · построить равный угол',text:'Справа есть новый луч. Перенеси на него угол слева, пользуясь хордами и циркулем.',steps:[
 choice('Как провести первые дуги?',['Одинаковым радиусом с центрами O и V','Двумя разными радиусами','С центром в A'],0,'Соответствующие радиусы в двух треугольниках должны совпадать.'),
 choice('Какую длину отложить на второй дуге из A′?',['Длину хорды AB','Длину дуги на глаз','Радиус из вершины без измерения хорды'],0,'Циркуль переносит хорду AB, расстояние между точками на первой дуге.'),
 choice('Как провести второй луч нового угла?',['Из A′ к O','Из V через B′','Из V через A′'],1,'Нужна новая сторона угла, первая уже задана.')],
 draw:k=>svg(line(O,[189,196],'#31586e')+line(O,[158,105],'#31586e')+line(V,[415,196],'#31586e')+pt(O,'O')+pt(V,'V')+(k>0?ring(O,ra,'#7f9eb4')+ring(V,ra,'#7f9eb4')+pt(a,'A')+pt(b,'B')+pt(a1,'A′'):'')+(k>1?ring(a1,norm(sub(a,b)),col)+pt(b1,'B′'):'')+(k>2?line(V,b1,orange):'')),
 done:'Равны два радиуса и хорда. Углы при O и V равны по равенству треугольников.'};
};
M.compassMoves87=h=>script(h,[copy(),bis(),perps('№62 · середина отрезка','Построй середину AB через серединный перпендикуляр.',false,true,true),perps('№63 · серединный перпендикуляр','Построй прямую, равноудалённую от концов AB.',false,true),perps('№63 · из точки на прямой','Через M на прямой построй перпендикуляр; точки A и B на равных расстояниях от M.'),perps('№63 · из внешней точки','Из M проведена дуга, пересекающая прямую в A и B. Заверши перпендикуляр из M.',true)]);
const deg=a=>a*Math.PI/180,ray=(P,a,t)=>add(P,[t*Math.cos(deg(a)),-t*Math.sin(deg(a))]);
M.triangleBuild87=h=>{
 const A=[140,206],B=[290,206],u=30;
 const sssC=[236,134],sasC=ray(A,60,4*u);
 const asaB=[320,206],asaC=isec(A,sub(ray(A,45,1),A),asaB,sub(ray(asaB,120,1),asaB));
 script(h,[
 {name:'Три стороны',text:'AB=5, AC=4, BC=3. Построй C по пересечению дуг.',steps:[
 choice('Первый шаг',['Отложить AB=5','Сначала отложить произвольный угол','Поставить C на середине AB'],0,'Начинай с известной стороны.'),
 choice('Радиусы из A и B',['Из A — 3, из B — 4','Из A — 4, из B — 3','Оба 3'],1,'AC=4, BC=3. Каждый радиус подписан от нужной вершины.'),
 choice('Как выбрать C?',['Любая точка на первой дуге','Одна общая точка двух дуг','Середина AB'],1,'Оба расстояния должны выполняться одновременно.')],
 draw:k=>svg((k>0?line(A,B,'#31586e')+pt(A,'A')+pt(B,'B'):'')+(k>1?ring(A,120)+ring(B,90,'#785c9f'):'')+(k>2?tri(A,B,sssC):''),320),
 done:'C лежит на обеих дугах. Симметричная точка по другую сторону AB даёт равный треугольник.'},
 {name:'Две стороны и угол между ними',text:'AB=5, AC=4, ∠A=60°. Построй C на луче с заданным углом.',steps:[
 choice('Как задать угол?',['Луч из A под 60° к AB','Луч из B под 60° к AB','Луч из A под 120° к AB'],0,'Угол A расположен между двумя известными сторонами.'),
 choice('Как отложить вторую сторону?',['На новом луче из A отметить 4','На базовом луче от B отложить 4','Провести дугу из B радиусом 5'],0,'Длина AC=4, её измеряем от A на новом луче.'),
 choice('Что завершает построение?',['Соединить B и C','Провести ещё одну высоту','Снова отложить AB'],0,'Две известные стороны уже построены. Соедини свободные концы.')],
 draw:k=>svg(line(A,B,'#31586e')+pt(A,'A')+pt(B,'B')+(k>0?line(A,ray(A,60,157),'#785c9f'):'')+(k>1?ring(A,120)+pt(sasC,'C'):'')+(k>2?tri(A,B,sasC):''),330),
 done:'Построены AB=5, AC=4 и угол между ними 60°.'},
 {name:'Сторона и два прилежащих угла',text:'AB=6, ∠A=45°, ∠B=60°. Строй лучи по одну сторону AB.',steps:[
 choice('Луч из A',['45° к AB','60° к AB','45° к BA'],0,'У вершины A исходный луч AB, угол равен 45°.'),
 choice('Луч из B',['45° к BA','60° к BA','60° к AB'],1,'У вершины B исходный луч BA, направленный к A.'),
 choice('Где C?',['На пересечении лучей','В середине AB','В любой точке луча из A'],0,'Вершина C должна лежать на обеих сторонах углов.')],
 draw:k=>svg(line(A,asaB,'#31586e')+pt(A,'A')+pt(asaB,'B')+(k>0?line(A,ray(A,45,190),'#785c9f'):'')+(k>1?line(asaB,ray(asaB,120,160),'#785c9f'):'')+(k>2?tri(A,asaB,asaC):'')),
 done:'C задаётся пересечением двух лучей. Третий угол равен 75°.'}
 ]);
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="28"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{let o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1b415e" font-size="15">${safe(n)}</text>`;
const pic=(g)=>`<div class="svgframe"><svg viewBox="0 0 450 255" role="img" aria-label="Схема и осевое сечение">${g}</svg></div>`;
const L=(a,b,c,d,style='')=>`<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="#22647b" stroke-width="2" ${style}/>`;
const dashed='stroke-dasharray="6 4"';
const ratio=(e,id,n,d=1)=>eq(parse(e(id).value),rat(BigInt(n),BigInt(d)));
const allInts=(a,min=0,max=12)=>a.every(x=>Number.isInteger(x)&&x>=min&&x<=max);
const controls=(e,fn,check,within)=>{for(const x of e(within).querySelectorAll('input,select')){x.oninput=fn;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
M.coneVolume88=h=>{
 const e=E(h),types=['Конус','Усечённый конус','Цилиндр'];
 h.innerHTML='<div class="frac-form" id="cvInputs">'+N('cvR','Нижний радиус R',5,1,12)+N('cvr','Верхний радиус r',2,0,12)+N('cvH','Высота h',6,1,12)+S('cvType','Какое тело?',types)+F('cvAnswer','Точный коэффициент при π')+'</div><div id="cvPic"></div><button id="cvCheck" type="button">Проверить прогноз</button><p id="modelOut" role="status" class="status"></p>';
 const values=()=>['cvR','cvr','cvH'].map(k=>e(k).valueAsNumber);
 const valid=([R,r,H])=>allInts([R,r,H])&&R>0&&H>0&&r<=R;
 function draw(){const v=values();if(!valid(v)){e('cvPic').replaceChildren();return;}const [R,r,H]=v,k=Math.min(145/R,159/H),a=225,b=207,d=b-H*k;
 const p=`<path d="M${a-r*k} ${d}L${a+r*k} ${d}L${a+R*k} ${b}L${a-R*k} ${b}Z" fill="#deefeb" stroke="#22647b" stroke-width="2"/>`;
 e('cvPic').innerHTML=pic(p+L(a,d-5,a,b+8,dashed)+T(46,44,'R='+R)+T(46,65,'r='+r)+T(46,86,'h='+H)+T(225,239,'Осевое сечение; высота перпендикулярна основаниям'));
 }
 function check(){const v=values();if(!valid(v)){stat(e,'Требуются целые 1≤R,h≤12 и 0≤r≤R.',false);return;}const [R,r,H]=v,index=r===0?0:r===R?2:1,n=H*(R*R+R*r+r*r);
 if(e('cvType').value!==types[index]){stat(e,'Сравни радиусы. r=0 даёт вершину, r=R — одинаковые основания.',false);return;}
 try{if(!ratio(e,'cvAnswer',n,3)){stat(e,'Коэффициент при π: h(R²+Rr+r²)/3. Не забудь смешанный член Rr.',false);return;}
 stat(e,'Верно. V = '+ratText(rat(BigInt(n),3n))+'π. '+(index===2?'При равных радиусах три одинаковых слагаемых дают формулу цилиндра.':index===0?'При r=0 остаётся формула конуса.':'Использованы оба радиуса и вертикальная высота.'),true);}catch(x){stat(e,x.message,false);}
 }
 controls(e,()=>{draw();stat(e,'Условия или прогноз изменились. Проверь ещё раз.');},check,'cvInputs');
 e('cvCheck').onclick=check;draw();stat(e,'Выбери тело и предскажи коэффициент при π.');
};
M.simSphere88=h=>{
 const e=E(h),rows=['№57 · подобные шары','№58 · весь шар','№58 · шаровой сегмент','№58 · шаровой сектор','№58 · слой между плоскостями'];
 h.innerHTML=S('spMode','Действие',rows)+'<div id="spInputs" class="frac-form"></div><div id="spPic"></div><button id="spCheck" type="button">Проверить объём</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('spMode').selectedIndex-1),v=k=>e(k).valueAsNumber;
 function read(){const m=ix(),R=v('spR'),h=m===2||m===3?v('spH'):0,z0=m===4?v('spLow'):0,z1=m===4?v('spHigh'):0,k=m===0?v('spScale'):1;
  return (allInts([R],1,12)&&allInts([h],0,2*R)&&allInts([z0,z1],-R,R)&&z0<=z1&&allInts([k],1,5))?{m,R,h,z0,z1,k}:null;}
 function draw(){const o=read();if(!o){e('spPic').replaceChildren();return;}const {m,R,h,z0,z1,k}=o;
  const c=225,y=122,r=83,s=r/R,Y=z=>y-z*s;
  if(m===0){
   const rr=75/k;
   e('spPic').innerHTML=pic(`<circle cx="113" cy="122" r="${rr}" fill="#cdece5" stroke="#1e6877"/><circle cx="324" cy="122" r="75" fill="#e5dff6" stroke="#1e6877"/>`+T(113,227,'R='+R)+T(324,227,'R₂='+R*k));return;
  }
  let sh='';const cy=Y(R-h),x=Math.sqrt(Math.max(0,r*r-(cy-y)**2));
  if(m===1)sh=`<circle cx="${c}" cy="${y}" r="${r}" fill="#d2efe7"/>`;
  if(m===2||m===4){
   const top=m===2?Y(R):Y(z1),bottom=m===2?cy:Y(z0);
   sh=`<defs><clipPath id="spClip88"><circle cx="${c}" cy="${y}" r="${r}"/></clipPath></defs><rect x="${c-r}" y="${top}" width="${2*r}" height="${bottom-top}" fill="#a8dacf" clip-path="url(#spClip88)"/>`;
   for(const z of m===2?[R-h]:[z0,z1]){const x0=s*Math.sqrt(Math.max(0,R*R-z*z));sh+=L(c-x0,Y(z),c+x0,Y(z));}
  }
  if(m===3&&h>0)sh=h===2*R?`<circle cx="${c}" cy="${y}" r="${r}" fill="#a8dacf"/>`:`<path d="M${c} ${y}L${c-x} ${cy}A${r} ${r} 0 ${h>R?1:0} 1 ${c+x} ${cy}Z" fill="#a8dacf" stroke="#21647f" stroke-width="2"/>`;
  e('spPic').innerHTML=pic(sh+`<circle cx="${c}" cy="${y}" r="${r}" fill="none" stroke="#23647a" stroke-width="2"/>`+L(c,y-r-8,c,y+r+8,dashed)+T(c,230,'R='+R+(m===2||m===3?'; h='+h:m===4?'; z₁='+z0+', z₂='+z1:'')));
 }
 function reset(){if(!e('spMode').value)e('spMode').selectedIndex=1;const m=ix();
 e('spInputs').innerHTML=N('spR','Радиус R',6,1,12)+(m===0?N('spScale','Линейный масштаб k',2,1,5):m===2||m===3?N('spH','Высота h от верхней точки',3,0,24):m===4?N('spLow','Нижняя координата z₁',-3,-12,12)+N('spHigh','Верхняя координата z₂',3,-12,12):'')+F('spAnswer',m===0?'Отношение объёмов V₂/V₁':'Коэффициент при π');
 controls(e,()=>{draw();stat(e,'Данные изменились. Предскажи результат заново.');},check,'spInputs');draw();stat(e,'Сначала сделай прогноз, затем проверь.');
 }
 function check(){const o=read();if(!o){stat(e,'Проверь диапазоны: R от 1 до 12; 0≤h≤2R; для слоя −R≤z₁≤z₂≤R.',false);return;}
  const {m,R,h,z0,z1,k}=o, f=z=>3*R*R*z-z**3,arr=[k**3,4*R**3,h*h*(3*R-h),2*R*R*h,f(z1)-f(z0)],n=arr[m],d=m===0?1:3;
  const explain=['Отношение объёмов равно кубу масштаба.','Объём шара 4πR³/3.','Сегмент: πh²(R−h/3).','Сектор: 2πR²h/3.','Слой: π[R²z−z³/3] от z₁ до z₂.'];
  try{if(!ratio(e,'spAnswer',n,d)){stat(e,explain[m]+' Проверь, что R — радиус исходного шара.',false);return;}stat(e,'Верно: '+ratText(rat(BigInt(n),BigInt(d)))+(m===0?'':'π')+'. '+explain[m],true);}catch(x){stat(e,x.message,false);}
 }
 e('spMode').onchange=reset;e('spCheck').onclick=check;reset();
};
M.combineSolids88=h=>{
 const e=E(h),items=['№59 · резервуар с крышкой','№59 · деталь с полостью','№60 · объём резервуара','№60 · объём материала'];
 h.innerHTML=S('czMode','Действие',items)+'<p id="czTask"></p><div id="czFields" class="frac-form"></div><div id="czPic"></div><button id="czPreview" type="button">Показать чертёж</button> <button id="czCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('czMode').selectedIndex-1);
 const Base=['Цилиндр','Конус','Призма'],Part=['Полусфера сверху','Цилиндрическая полость по оси','Конус сбоку'],Seam=['Сплошная линия стыка','Скрытые линии штрихом','Не отмечать'];
 function draw(){const a=e('czBase').value,b=e('czPart').value,c=e('czSeam').value,W=75,y=99,Y=202,x=225;let s=L(225,27,225,221,dashed);
  if(a===Base[0])s+=`<rect x="150" y="${y}" width="150" height="${Y-y}" rx="0" fill="#dbeef0" stroke="#21637b" stroke-width="2"/><ellipse cx="225" cy="${Y}" rx="75" ry="12" fill="#d7eef0" stroke="#21637b" stroke-width="2"/>`;
  if(a===Base[1])s+=`<path d="M150 ${Y}H300L225 ${y}Z" fill="#dbeef0" stroke="#21637b" stroke-width="2"/>`;
  if(a===Base[2])s+=`<path d="M150 ${Y}H300V${y}l-18 -15H135v103Z" fill="#dbeef0" stroke="#21637b" stroke-width="2"/>`;
  if(b===Part[0])s+=`<path d="M150 ${y} A75 67 0 0 1 300 ${y}Z" fill="#ecdff5" stroke="#6e5393" stroke-width="2"/>`;
  if(b===Part[1])s+=`<ellipse cx="225" cy="${y}" rx="37.5" ry="8" fill="white" stroke="#21637b" stroke-width="2"/>`+(c===Seam[1]?L(187.5,y,187.5,Y,dashed)+L(262.5,y,262.5,Y,dashed):L(187.5,y,187.5,Y)+L(262.5,y,262.5,Y));
  if(b===Part[2])s+=`<path d="M305 157h65l-32 -57Z" fill="#ecdff5" stroke="#6e5393" stroke-width="2"/>`;
  if(c===Seam[0])s+=L(150,y,300,y);if(c===Seam[1]&&b!==Part[1])s+=L(150,y,300,y,dashed);
  e('czPic').innerHTML=pic(s+T(x,242,'Фронтальный эскиз; ось показана штрихом'));
 }
 function reset(){if(!e('czMode').value)e('czMode').selectedIndex=1;const i=ix(),b=i%2,qty=i>=2;
  e('czTask').textContent=b?'Цилиндр R=4, h=6; по общей оси проходит скрытая цилиндрическая полость r=2. Покажи её края на фронтальном эскизе.':'Цилиндр R=3, h=5 и верхняя полусферическая крышка R=3. Они имеют общую ось и не перекрываются внутри.';
  e('czFields').innerHTML=S('czBase','Основа',Base)+S('czPart','Добавляемый или удаляемый элемент',Part)+S('czSeam','Вид линий на чертеже',Seam)+(qty?S('czOp','Операция с объёмами',['Сложить','Вычесть'])+F('czAns','Коэффициент при π в ответе, см³'):'');
  controls(e,()=>{e('czPic').replaceChildren();stat(e,'Чертёж или ответ изменены. Проверь заново.');},check,'czFields');
  e('czPic').replaceChildren();stat(e,'Построй эскиз. Черновик можно посмотреть до проверки.');
 }
 function check(){const i=ix(),b=i%2,qty=i>=2;
  if(e('czBase').value!==Base[0]){stat(e,'Основа по условию цилиндр, его осевой профиль — прямоугольник.',false);return;}
  if(e('czPart').value!==Part[b]){stat(e,b?'Покажи цилиндрическую полость вдоль оси.':'Полусфера должна стоять на основании цилиндра и иметь тот же радиус.',false);return;}
  if(e('czSeam').value!==Seam[b]){stat(e,b?'Внутренние невидимые края осевой полости обозначают штрихом.':'Линия наружного стыка видна, её не штрихуют.',false);return;}
  draw();
  if(qty){
   if(e('czOp').value!==(b?'Вычесть':'Сложить')){stat(e,b?'Полость удалена; вычти её объём.':'Стыкующиеся части без перекрытия складывают.',false);return;}
   try{if(!ratio(e,'czAns',b?72:63)){stat(e,b?'Вычисли π·4²·6−π·2²·6.':'Вычисли отдельно цилиндр π·3²·5 и полусферу (2/3)π·3³.',false);return;}}
   catch(x){stat(e,x.message,false);return;}
  }
  stat(e,'Верно. '+(b?'Скрытые линии полости отмечены штрихом.':'Крышка и цилиндр имеют общую ось и общий радиус.')+(qty?(b?' Объём материала 72π см³.':' Объём резервуара 63π см³.'):'') ,true);
 }
 e('czMode').onchange=reset;e('czPreview').onclick=()=>{draw();stat(e,'Это черновик; он ещё не проверен.');};e('czCheck').onclick=check;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="28"></label>';
const stat=(e,s,ok)=>{let o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="14">${safe(n)}</text>`;
const dec=a=>String(Number(a.toFixed(2))).replace('.',',');
function graph(fs,end,hint,known=null){
 const all=fs.map(f=>Array.from({length:101},(_,i)=>f(i*end/100))),lo=Math.min(0,...all.flat(),...(known===null?[]:[known])),hi=Math.max(.1,...all.flat(),...(known===null?[]:[known]));
 const X=t=>60+322*t/end,Y=y=>208-173*(y-lo)/(hi-lo);
 const grid=Array.from({length:5},(_,i)=>{
  const y=lo+i*(hi-lo)/4,x=i*end/4;
  return `<path d="M60 ${Y(y)}H382 M${X(x)} 35V208" stroke="#c0d5de"/>`+T(33,Y(y)+4,dec(y))+T(X(x),229,dec(x));
 }).join('');
 const tracks=all.map((arr,j)=>`<path d="M${arr.map((v,i)=>[X(i*end/100),Y(v)].map(x=>x.toFixed(2)).join(' ')).join('L')}" fill="none" stroke="${j?'#865eb0':'#0c7c71'}" stroke-width="2.8" ${j?'stroke-dasharray="5 4"':''}/>`).join('');
 return '<div class="svgframe"><svg viewBox="0 0 430 257" role="img" aria-label="'+safe(hint)+'">'+grid+`<path d="M60 ${Y(0)}H383 M60 34V208" stroke="#34586e"/>`+tracks+(known===null?'':`<path d="M60 ${Y(known)}H382" stroke="#a7562b" stroke-dasharray="4 4"/>`)+T(404,233,'t')+T(216,250,hint)+'</svg></div>';
}
const field=(a,b,help)=>[a,b,null,help],pick=(a,b,opts,help)=>[a,b,opts,help];
function study(h,rows){
 const e=E(h);
 h.innerHTML=S('deRow','Печатный номер',rows.map(a=>'№'+a.n))+'<h3 id="deText"></h3><div class="frac-form" id="deFields"></div><button id="deCheck" type="button">Проверить по шагам</button><p id="modelOut" role="status" class="status"></p><div id="deFig"></div>';
 let a;
 function init(){
  if(!e('deRow').value)e('deRow').selectedIndex=1;a=rows[e('deRow').selectedIndex-1];e('deText').textContent=a.text;
  e('deFields').innerHTML=a.fields.map(([n,_,opts],i)=>opts?S('de'+i,n,opts):F('de'+i,n)).join('');
  e('deFig').replaceChildren();stat(e,'Сделай прогноз и проверь цепочку. График появится после проверки.');
  for(const x of e('deFields').querySelectorAll('input,select')){
   x.oninput=()=>{e('deFig').replaceChildren();stat(e,'Ответ изменён. Проверь заново.');};
   if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};
  }
 }
 function check(){
  for(const [i,[label,ans,opts,help]] of a.fields.entries()){
   const raw=e('de'+i).value;if(!raw.trim()){stat(e,'Заполни поле: '+label+'.',false);return;}
   try{if(opts?raw!==ans:!eq(parse(raw),parse(ans))){stat(e,help,false);return;}}
   catch(err){stat(e,err.message,false);return;}
  }
  e('deFig').innerHTML=a.fig();stat(e,'Верно. '+a.done,true);
 }
 e('deRow').onchange=init;e('deCheck').onclick=check;init();
}
const cases=[
 {n:108,text:'Концентрация y(t) убывает: y′=−2y, y(0)=3. t≥0, y в мг/л.',start:3,base:0,k:-2,ktext:'−2',state:'y=0',sep:'dy/y = −2 dt',formula:'y=Ce^(−2t)',direction:'Убывает к 0',end:2},
 {n:109,text:'Охлаждение: T′=−(T−20)/2, T(0)=80 °C, среда 20 °C. Обозначь u=T−20.',start:80,base:20,k:-.5,ktext:'−1/2',state:'T=20',sep:'du/u = −dt/2',formula:'T=20+Ce^(−t/2)',direction:'Убывает к 20',end:8},
 {n:110,text:'В идеализированном опыте масса растёт: m′=3m, m(0)=2 г. Рассмотри 0≤t≤1.',start:2,base:0,k:3,ktext:'3',state:'m=0',sep:'dm/m = 3 dt',formula:'m=Ce^(3t)',direction:'Растёт от 2',end:1},
 {n:111,text:'Нагревание прохладного образца: T′=−(T−30)/3, T(0)=12 °C. Обозначь u=T−30.',start:12,base:30,k:-1/3,ktext:'−1/3',state:'T=30',sep:'du/u = −dt/3',formula:'T=30+Ce^(−t/3)',direction:'Растёт к 30',end:12}
];
M.separate89=h=>study(h,cases.map(c=>{
 const s=c.base!==0,z=c.start-c.base;
 const sepBad=s?'du = −dt':'d'+(c.n===110?'m':'y')+' = '+c.ktext+' dt',badF=s?'T=Ce^(−t)':'y или m = C + kt';
 return {...c,fields:[
 pick('Равновесное решение',c.state,['Нет постоянного решения',c.state,s?'T=0':c.n===108?'y=3':'m=2'],'Подставь постоянное значение: производная ноль; правая часть должна быть нулём.'),
 pick('Разделённое уравнение вне равновесия',c.sep,[sepBad,c.sep,s?'u·du = −dt':'y·dy = dt'],'Требуется поделить на неизвестную функцию только там, где она ненулевая.'),
 pick('Семейство после интегрирования',c.formula,[badF,c.formula,s?'T=20+C−t':'y или m = Ct'],'Интеграл du/u равен ln|u|, затем получается экспонента.'),
 field('Постоянная C',z,'Подставь t=0: e⁰=1. Если менялась переменная, сначала вычти температуру среды.'),
 pick('Что происходит при росте времени?',c.direction,[c.direction,s?'Уходит от температуры среды':'Остаётся постоянной',s?'Мгновенно равна температуре среды':'Становится отрицательной'],'У экспоненты положительный множитель e^(kt); знак C определяет, с какой стороны приближается решение.')],
 fig:()=>graph([t=>c.base+z*Math.exp(c.k*t)],c.end,'Решение; пунктир — равновесие',c.base),
 done:'C='+z+'. Начальное значение выполнено. Производная экспоненты даёт множитель '+c.ktext+'; равновесное решение проверено отдельно.'};
}));
const sc=[
 [112,'y″−3y′+2y=0',-3,2,'1 и 2','C₁e^t+C₂e^(2t)','(C₁+C₂t)e^t',t=>[Math.exp(t),Math.exp(2*t)],1.5],
 [114,'y″−4y′+4y=0',-4,4,'2 (двойной)','(C₁+C₂t)e^(2t)','C₁e^(2t)+C₂e^(2t)',t=>[Math.exp(2*t),t*Math.exp(2*t)],1.5],
 [116,'y″+9y=0',0,9,'±3i','C₁cos(3t)+C₂sin(3t)','C₁cos(9t)+C₂sin(9t)',t=>[Math.cos(3*t),Math.sin(3*t)],2*Math.PI/3],
 [118,'y″−2y′=0',-2,0,'0 и 2','C₁+C₂e^(2t)','Только C₂e^(2t)',t=>[1,Math.exp(2*t)],1.5],
];
M.secondODE89=h=>study(h,sc.map(([n,text,b,c,r,v,bad,f,end])=>({
 n,text,fields:[
 field('Коэффициент при r',b,'Это коэффициент при y′, если его нет, вводим 0.'),
 field('Свободный член характеристического многочлена',c,'Это коэффициент при y, если его нет, вводим 0.'),
 pick('Корни характеристического уравнения',r,['−1 и −2',r,'Нет корней, уравнение не решается'],'Найди корни и различай комплексные, различные вещественные и кратный корень.'),
 pick('Общее решение',v,[bad,v,'Одна постоянная при одной функции'],n===114?'При двойном корне второе независимое решение содержит множитель t.':n===116?'Мнимая часть корня 3 даёт cos(3t) и sin(3t).':'Каждому разному корню соответствует отдельная функция; e⁰=1.')],
 fig:()=>graph([t=>f(t)[0],t=>f(t)[1]],end,'Два независимых решения показаны отдельно'),
 done:'Выбрано '+v+'. Подстановка каждой базовой функции в исходное ДУ даёт ноль.'
})));
const harm=[
 [113,2,1,-4],[115,3,0,6],[117,1,-2,1],[119,4,2,0]
];
M.harmonic89=h=>study(h,harm.map(([n,w,a,v])=>{
 const B=v/w,sgn=v<0?'Отрицательная':v>0?'Положительная':'Нулевая',p=w===1?'2π':'2π/'+w;
 return {n,text:`ω=${w} рад/с; x(0)=${a} см, v(0)=${v} см/с. Построй x(t)=A cos(ωt)+B sin(ωt).`,fields:[
  field('Коэффициент при x в уравнении x″+kx=0',w*w,'Коэффициент равен квадрату угловой частоты.'),
  field('A',a,'При t=0 косинус равен 1, синус равен 0.'),
  field('B',B,'При t=0 скорость равна ωB. Раздели начальную скорость на ω.'),
  pick('Знак начальной скорости',sgn,['Отрицательная','Нулевая','Положительная'],'Знак определяется ωB; при B=0 скорость в начальный момент нулевая.'),
  pick('Период',p,[p,'π/'+w,'2π×'+w],'Период равен 2π/ω, не 2πω.')],
 fig:()=>graph([t=>a*Math.cos(w*t)+B*Math.sin(w*t)],2*Math.PI/w,'Один период; t в секундах, x в сантиметрах'),
 done:`A=${a}, B=${B}. Подстановка t=0 и дифференцирование возвращают заданные положение и скорость.`};
}));
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="32"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
function model(h,rows){
 const e=E(h);
 h.innerHTML=S('icMode','Печатный номер',rows.map(z=>'№'+z.n))+'<h3 id="icTask"></h3><div class="frac-form" id="icFields"></div><button id="icCheck" type="button">Проверить следующий шаг</button><div id="icStory"></div><p id="modelOut" role="status" class="status"></p>';
 let z,step=0,accepted=[];
 function draw(){
  e('icStory').innerHTML='<ol aria-label="Проверенные шаги">'+accepted.map(([title,text])=>'<li><strong>'+safe(title)+'</strong>: '+safe(text)+'</li>').join('')+'</ol>';
  if(step===0)e('icFields').innerHTML=F('icValue','Исключённые x; раздели точками с запятой');
  if(step===1||step===2){const j=step-1,v=[...z.bads[j]];v.splice((z.n+step)%3,0,z.steps[j]);e('icFields').innerHTML=S('icValue',step===1?'Выбери обоснованный промежуточный шаг':'Выбери упрощённую запись',v);}
  if(step===3)e('icFields').innerHTML=F('icValue','Значение обеих записей при x=0');
  if(step===4)e('icFields').replaceChildren();
  e('icCheck').disabled=step===4;
  if(step<4){e('icValue').oninput=()=>stat(e,'Ввод изменён. Проверь текущий шаг.');if(e('icValue').tagName==='INPUT')e('icValue').onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}
 }
 function reset(){if(!e('icMode').value)e('icMode').selectedIndex=1;z=rows[e('icMode').selectedIndex-1];accepted=[];step=0;e('icTask').textContent=z.t;draw();stat(e,'Запиши ОДЗ исходного выражения. Сокращение её не расширяет.');}
 function check(){
  if(step>=4)return;
  const v=e('icValue').value.trim();if(!v){stat(e,'Сначала введи ответ.',false);return;}
  if(step===0){
   const a=v.replace(/[−–]/g,'-').split(/[;,\s]+/).filter(Boolean);
   if(a.length!==z.domain.length||a.some(y=>!/^[-+]?\d+$/.test(y))||z.domain.some(y=>!a.some(k=>Number(k)===y))){
    stat(e,z.n===89?'Найди нули исходных знаменателей и нуль делителя.':'Найди нули всех исходных знаменателей до сокращения.',false);return;
   }
   accepted.push(['Исходная ОДЗ','x ≠ '+z.domain.join('; ')]);
  }
  if(step===1||step===2){if(v!==z.steps[step-1]){stat(e,z.hint,false);return;}accepted.push(['Преобразование '+step,v]);}
  if(step===3){try{if(!eq(parse(v),parse(z.value))){stat(e,'Подставь x=0 в исходную и упрощённую запись. Сравни точные значения.',false);return;}}catch(err){stat(e,err.message,false);return;}
   accepted.push(['Контрольная подстановка',ratText(parse(z.value))]);
  }
  step++;draw();stat(e,step===4?'Верно. Значения совпали. Равносильность обоснована преобразованиями на исходной ОДЗ, а не одной подстановкой.':'Шаг верен. Продолжай цепочку.',true);(e('icValue')||e('icMode')).focus();
 }
 e('icMode').onchange=reset;e('icCheck').onclick=check;reset();
}
M.identityChain90=h=>model(h,[{"n":86,"t":"(x²−9)/(x²+6x+9)","domain":[-3],"hint":"Разложи разность квадратов и полный квадрат.","steps":["(x−3)(x+3)/(x+3)²","(x−3)/(x+3)"],"bads":[["(x−3)²/(x+3)²","(x−9)/(x+6)"],["(x−3)/x","1"]],"value":"-1"},{"n":87,"t":"(2x²−8)/(x²−4x+4)","domain":[2],"hint":"Вынеси 2 в числителе и не потеряй этот множитель.","steps":["2(x−2)(x+2)/(x−2)²","2(x+2)/(x−2)"],"bads":[["(x−2)(x+2)/(x−2)²","2(x−2)²/(x−2)²"],["(x+2)/(x−2)","2(x−2)/(x+2)"]],"value":"-2"},{"n":88,"t":"(x²−4)/(x+2)−(x−5)","domain":[-2],"hint":"Сократи общие множители, затем раскрой скобки после минуса.","steps":["(x−2)−(x−5)","3"],"bads":[["(x+2)−(x−5)","(x−2)−x−5"],["−7","2x−7"]],"value":"3"},{"n":89,"t":"((x²−1)/(x−1)) : ((x+1)/(x+3))","domain":[-3,-1,1],"hint":"Исходные знаменатели и нуль делителя остаются в ОДЗ.","steps":["(x+1)·(x+3)/(x+1)","x+3"],"bads":[["(x+1)²/(x+3)","(x−1)·(x+3)/(x+1)"],["x−3","1"]],"value":"3"},{"n":90,"t":"(x²−2x+1)/(x−1)² + (x²−4)/(x+2)","domain":[-2,1],"hint":"Первый числитель — квадрат разности, второй — разность квадратов.","steps":["1+(x−2)","x−1"],"bads":[["(x−1)+(x−2)","1+(x+2)"],["x+1","2x−3"]],"value":"-1"},{"n":91,"t":"((x²−4)/(x+2)−1)²","domain":[-2],"hint":"Сначала упрости выражение внутри скобок; при возведении в квадрат не потеряй средний член.","steps":["(x−3)²","x²−6x+9"],"bads":[["(x+1)²","(x−2)²−1"],["x²+9","x²−9"]],"value":"9"}]);M.fractionReview90=h=>model(h,[{"n":93,"t":"1/(x−2)+3/(x+2)","domain":[-2,2],"hint":"Приведи дроби к (x−2)(x+2).","steps":["((x+2)+3(x−2))/((x−2)(x+2))","(4x−4)/(x²−4)"],"bads":[["4/(x²−4)","((x−2)+3(x+2))/(x²−4)"],["(4x+4)/(x²−4)","4/(2x)"]],"value":"1"},{"n":94,"t":"2/(x−1)−1/(x−1)²","domain":[1],"hint":"Общий знаменатель — квадрат, вычитай весь второй числитель.","steps":["(2(x−1)−1)/(x−1)²","(2x−3)/(x−1)²"],"bads":[["(2(x−1)+1)/(x−1)²","1/(x−1)²"],["(2x−1)/(x−1)²","(2x−3)/(x−1)"]],"value":"-3"},{"n":95,"t":"2/(x+3)+1/(x−3)−1/(x²−9)","domain":[-3,3],"hint":"Не забудь третье слагаемое и знак минус перед ним.","steps":["(2(x−3)+(x+3)−1)/(x²−9)","(3x−4)/(x²−9)"],"bads":[["(2(x−3)+(x+3)+1)/(x²−9)","(2x+1)/(x²−9)"],["(3x−2)/(x²−9)","(x−4)/(x²−9)"]],"value":"4/9"}]);})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="32"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="14">${safe(n)}</text>`;
const pick=(a,b,opts,help)=>[a,b,opts,help],field=(a,b,help)=>[a,b,null,help];
const eps=1e-8, dec=n=>String(Number(n.toFixed(2))).replace('.',',');
function grap(fns,a,b,opts={}){
 const {regions=[],tangent=null,show=true,pi=false,caption='Графики в одном масштабе по каждой оси'}=opts;
 const sample=(f,l,r,n=100)=>Array.from({length:n+1},(_,i)=>[l+(r-l)*i/n,f(l+(r-l)*i/n)]);
 const pts=fns.map(f=>sample(f,a,b)),val=pts.flat().map(z=>z[1]),mn=Math.min(...val,0),mx=Math.max(...val,.01),X=x=>59+325*(x-a)/(b-a),Y=y=>191-(y-mn)*148/(mx-mn);
 const path=(p)=>p.map(([x,y])=>X(x).toFixed(2)+' '+Y(y).toFixed(2)).join('L');
 const grid=Array.from({length:5},(_,i)=>{
  const x=a+i*(b-a)/4,y=mn+i*(mx-mn)/4,k=x/Math.PI,v=pi?(Math.abs(k)<eps?'0':Math.abs(k-1)<eps?'π':dec(k)+'π'):dec(x);
  return `<path d="M59 ${Y(y)}H384 M${X(x)} 43V191" stroke="#c6d9e2"/>`+T(31,Y(y)+4,dec(y))+T(X(x),212,v);
 }).join('');
 const shades=show?regions.map(([l,r,f,g])=>`<path d="M${path(sample(f,l,r,50))}L${path(sample(g,r,l,50))}Z" fill="#bce6db"/>`).join(''):'';
 const shapes=pts.map((r,j)=>`<path d="M${path(r)}" fill="none" stroke="${j?'#7454a0':'#06786f'}" stroke-width="2.8"/>`).join('');
 let t='';if(tangent&&show){const [x,y,k]=tangent;
 t=`<path d="M${path([[a,y+k*(a-x)],[b,y+k*(b-x)]])}" stroke="#a74926" stroke-width="2.5"/><circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="#a74926"/>`;}
 return `<div class="svgframe"><svg viewBox="0 0 440 244" role="img" aria-label="${safe(caption)}"><defs><clipPath id="plot91"><rect x="59" y="41" width="326" height="151"/></clipPath></defs>${grid}<g clip-path="url(#plot91)">${shades}${shapes}${t}</g><path d="M59 ${Y(0)}H385 M59 40V192" fill="none" stroke="#365b71"/>${T(408,215,'x')}${T(220,237,caption)}</svg></div>`;
}
function model(h,rows){
 const e=E(h);
 h.innerHTML=S('trRow','Печатный номер и случай',rows.map((v,i)=>'№'+v.n+(v.name?' · '+v.name:'')))+'<h3 id="trText"></h3><div id="trPlot"></div><div class="frac-form" id="trFields"></div><button id="trCheck" type="button">Проверить</button><p class="status" role="status" id="modelOut"></p>';
 let a,c=0;
 function reset(){if(!e('trRow').value)e('trRow').selectedIndex=1;
 a=rows[e('trRow').selectedIndex-1];e('trText').textContent=a.text;e('trPlot').innerHTML=a.draw(false);
 e('trFields').innerHTML=a.fields.map(([l,_,opts],i)=>opts?S('tr'+i,l,opts):F('tr'+i,l)).join('');
 for(const x of e('trFields').querySelectorAll('input,select')){
  x.oninput=()=>{e('trPlot').innerHTML=a.draw(false);stat(e,'Прогноз изменён. Проверь заново.');};
  if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};
 }
 stat(e,'Предскажи ответ. После проверки появится наглядное подтверждение.');
 }
 function check(){for(const [i,[label,ans,opts,help]] of a.fields.entries()){
 const v=e('tr'+i).value;if(!v.trim()){stat(e,'Заполни: '+label+'.',false);return;}
 try{if(opts?v!==ans:!eq(parse(v),parse(ans))){stat(e,help,false);return;}}
 catch(err){stat(e,err.message,false);return;}}
 e('trPlot').innerHTML=a.draw(true);stat(e,'Верно. '+a.done,true);
 }
 e('trRow').onchange=reset;e('trCheck').onclick=check;reset();
}
const z=()=>0,P=Math.PI;
M.trigSlope91=h=>model(h,[
 {n:121,text:'y=sin(2x). Сначала выбери производную, затем найди наклон касательной при x=0.',fields:[
  pick('Производная','2cos(2x)',['cos(2x)','2cos(2x)','−2sin(2x)'],'Не потеряй множитель 2 от аргумента.'),
  field('Наклон в x=0',2,'cos(0)=1.'),
  pick('Куда направлена касательная слева направо?','Вверх',['Вверх','Вниз','Горизонтально'],'Положительная производная даёт возрастающую касательную.')],
  draw:s=>grap([x=>Math.sin(2*x)],-P/2,P/2,{pi:true,tangent:[0,0,2],show:s,caption:'sin(2x); аргумент в радианах'}),
  done:'y′(0)=2cos(0)=2. Наклон положителен.'},
 {n:122,text:'y=cos(3x). Найди производную и наклон в x=π/6.',fields:[
  pick('Производная','−3sin(3x)',['3sin(3x)','−sin(3x)','−3sin(3x)'],'У косинуса знак минус, а цепное правило даёт 3.'),
  field('Наклон в x=π/6',-3,'Подставь 3·π/6=π/2, sin(π/2)=1.'),
  pick('Куда направлена касательная слева направо?','Вниз',['Вверх','Вниз','Горизонтально'],'Производная отрицательна.')],
  draw:s=>grap([x=>Math.cos(3*x)],0,P/2,{pi:true,tangent:[P/6,0,-3],show:s,caption:'cos(3x); аргумент в радианах'}),
  done:'y′(π/6)=−3. Касательная идёт вниз.'},
 {n:123,text:'Реши cos x≥1/2 на [0;2π). Затем запиши семейство на всей прямой.',fields:[
  pick('Один период','[0;π/3] ∪ [5π/3;2π)',['[0;π/3]','[π/3;5π/3]','[0;π/3] ∪ [5π/3;2π)'],'Над порогом два участка данного периода, граница 2π исключена условием.'),
  pick('Решение на всей прямой','[−π/3+2πk; π/3+2πk], k∈ℤ',['[−π/3+πk; π/3+πk], k∈ℤ','[−π/3+2πk; π/3+2πk], k∈ℤ','(−π/3;π/3)'],'Период косинуса 2π, границы равенства включены.')],
  draw:s=>grap([Math.cos,()=>.5],0,2*P,{pi:true,show:s,regions:[[0,P/3,Math.cos,()=>.5],[5*P/3,2*P,Math.cos,()=>.5]],caption:'cos x и порог 1/2'}),
  done:'Границы π/3 и 5π/3 входят, 2π не входит в выбранный период.'},
 {n:124,text:'Реши 2sin²x−sin x≤0 на [0;2π), затем укажи период повторения.',fields:[
  pick('Ограничения на u=sin x','0≤u≤1/2',['u≤0 или u≥1/2','0≤u≤1/2','−1/2≤u≤1/2'],'Разложи u(2u−1) и возьми участок между нулями, включая их.'),
  pick('Решение на одном периоде','[0;π/6] ∪ [5π/6;π]',['[π/6;5π/6]','[0;π/6] ∪ [5π/6;π]','[π;2π)'],'Синус неотрицателен до π, но нельзя брать точки выше 1/2.'),
  pick('Как продолжить на всю прямую?','Оба интервала сдвигать на 2πk',['Оба интервала сдвигать на πk','Оба интервала сдвигать на 2πk','Добавить только правую точку 2π'],'Сдвиг на π меняет знак синуса; период исходного неравенства 2π.')],
  draw:s=>grap([Math.sin,()=>.5,z],0,2*P,{pi:true,show:s,regions:[[0,P/6,Math.sin,z],[5*P/6,P,Math.sin,z]],caption:'Допустимая полоса между 0 и 1/2'}),
  done:'Корни и точки равенства включены. Повторяй оба интервала через 2π.'}
]);
const powers=[{name:'между двумя кривыми',text:'Найди площадь между y=x и y=x². Границы — их пересечения.',a:0,b:1,f:x=>x,g:x=>x*x,up:'x',down:'x²',v:'1/6'},
 {name:'между кривой и осью',text:'Найди площадь под y=x² от 0 до 2, над осью Ox.',a:0,b:2,f:x=>x*x,g:z,up:'x²',down:'0',v:'8/3'}];
M.boundArea91=h=>model(h,powers.map(o=>({
 n:125,name:o.name,text:o.text,fields:[
  field('Нижний предел',o.a,'Возьми меньшую координату границы области.'),field('Верхний предел',o.b,'Это большая координата области. Для пересечений приравняй функции.'),
  pick('Верхняя функция',o.up,[o.down,o.up],'Проверь, какой график выше внутри интервала.'),
  field('Площадь',o.v,'Интегрируй верхнюю минус нижнюю. Площадь неотрицательна.')],
 draw:s=>grap([o.f,o.g],o.a,o.b,{show:s,regions:[[o.a,o.b,o.f,o.g]],caption:o.up+' сверху, '+o.down+' снизу'}),
 done:'Интеграл разности даёт '+o.v+' квадратных единиц.'
})));
const applied=[
 [126,'вращение','Вращение y=x на [0;2] вокруг Ox. Найди коэффициент при π в объёме.',x=>x,0,2,'πx²','πx','8/3','График радиуса x, интегрируется площадь диска.'],
 [126,'работа','Сила F=2x Н на [0;3] м. Найди работу в джоулях.',x=>2*x,0,3,'2x','(2x)²','9','Работа равна интегралу силы по перемещению.'],
 [126,'путь','Скорость v=t−1 м/с на [0;2] с. Найди путь в метрах.',x=>x-1,0,2,'|t−1|','t−1','1','Путь складывает площади под модулем скорости.'],
 [127,'вращение','Вращение y=x+1 на [0;2] вокруг Ox. Найди коэффициент при π в объёме.',x=>x+1,0,2,'π(x+1)²','π(x+1)','26/3','Квадрат радиуса вычисляется до интегрирования.'],
 [127,'работа','Сила F=x²+1 Н на [0;3] м. Найди работу в джоулях.',x=>x*x+1,0,3,'x²+1','π(x²+1)²','12','Первообразная x³/3+x.'],
 [127,'путь','Скорость v=2−t м/с на [0;4] с. Найди путь в метрах.',x=>2-x,0,4,'|2−t|','2−t','4','Перемещение ноль, но два треугольника дают путь 4 м.']
];
M.integralWork91=h=>model(h,applied.map(([n,name,text,f,a,b,k,bad,v,done])=>{
 const g=name==='путь'?x=>Math.abs(f(x)):f;
 return {n,name,text,fields:[
  pick('Подынтегральное выражение',k,[bad,k,'Нужна только величина в правой точке'],name==='вращение'?'Берётся площадь диска πr².':name==='путь'?'Для пути интегрируют модуль скорости.':'Для работы интегрируют силу.'),
  field('Начало интервала',a,'Возьми начальную координату или время.'),
  field('Конец интервала',b,'Прочитай верхнюю границу в условии.'),
  field('Точный ответ'+(name==='вращение'?' без π':''),v,'Проверь первообразную. Если скорость меняет знак, разбей интеграл в её нуле.')],
 draw:s=>grap(name==='путь'?[f,g]:[f],a,b,{show:s,regions:name==='вращение'?[]:[[a,b,g,z]],caption:name==='путь'?'Скорость и её модуль; t в секундах':name==='работа'?'Сила (Н) по координате (м)':'Радиус поперечного диска вдоль оси'}),
 done:done+' Ответ: '+v+(name==='вращение'?'π куб. ед.':name==='работа'?' Дж.':' м.')};
}));
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="32"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="14">${safe(n)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 440 ${n}" role="img" aria-label="Чертёж проверки">${g}</svg></div>`;
const pick=(a,b,opts,help)=>[a,b,opts,help],f=(a,b,help)=>[a,b,null,help];
function axis(l,r,ticks){
 const X=x=>50+340*(x+1)/9,L=45,R=391,Y=57;
 let s='<path d="M45 57H397l-9-5m9 5-9 5" fill="none" stroke="#1f4e6b" stroke-width="2"/>';
 s+=ticks.map(([x,b])=>`<path d="M${X(x)} 50v15" stroke="#1f4e6b"/>`+T(X(x),87,b)).join('');
 s+=`<path d="M${l===null?L:X(l[0])} ${Y}H${r===null?R:X(r[0])}" stroke="#067c70" stroke-width="5"/>`;
 for(const q of [l,r])if(q)s+=`<circle cx="${X(q[0])}" cy="${Y}" r="5" fill="${q[1]?'#067c70':'white'}" stroke="#067c70" stroke-width="2"/>`;
 return box(s,105);
}
function candidate(list){
 return box(list.map(([a,s,b],i)=>`<rect x="${15+142*i}" y="17" width="127" height="68" rx="11" fill="${b?'#d1efe3':'#f9eadc'}"/>`+T(79+142*i,43,a)+T(79+142*i,67,s)).join(''),108);
}
function study(h,rows){
 const e=E(h);
 h.innerHTML=S('ebRow','Печатный номер и случай',rows.map(v=>'№'+v.n+(v.name?' · '+v.name:'')))+'<h3 id="ebText"></h3><div class="frac-form" id="ebFields"></div><button id="ebCheck" type="button">Проверить цепочку</button><div id="ebPic"></div><p id="modelOut" role="status" class="status"></p>';
 let a;
 function reset(){
 if(!e('ebRow').value)e('ebRow').selectedIndex=1;a=rows[e('ebRow').selectedIndex-1];e('ebText').textContent=a.text;
 e('ebFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('eb'+i,l,o):F('eb'+i,l)).join('');
 e('ebPic').replaceChildren();stat(e,'Начни с допустимых значений, а не с ответа.');
 for(const x of e('ebFields').querySelectorAll('input,select')){
  x.oninput=()=>{e('ebPic').replaceChildren();stat(e,'Прогноз изменён. Проверь заново.');};
  if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};
 }
 }
 function check(){
 for(const [i,[l,v,o,why]] of a.fields.entries()){
 const raw=e('eb'+i).value;if(!raw.trim()){stat(e,'Заполни: '+l+'.',false);return;}
 try{if(o?raw!==v:!eq(parse(raw),parse(v))){stat(e,why,false);return;}}
 catch(err){stat(e,err.message,false);return;}}
 e('ebPic').innerHTML=a.pic();stat(e,'Верно. '+a.done,true);
 }
 e('ebRow').onchange=reset;e('ebCheck').onclick=check;reset();
}
M.equationDomains92=h=>study(h,[
 {n:128,name:'квадрат',text:'√(x+2)=x. Какие условия необходимы для исходного равенства?',fields:[
 pick('Допустимость для равенства','x≥0',['x≥−2','x≥0','x>2'],'Не только подкоренное, но и правая часть задаёт знак.'),
 pick('Уравнение после возведения в квадрат','x²−x−2=0',['x²−x−2=0','x²+x+2=0','x−2=0'],'После квадрата x+2=x².'),
 pick('Кандидаты','−1 и 2',['−1 и 2','1 и −2','−2 и 0'],'Разложи (x−2)(x+1).'),
 f('Корень исходного уравнения',2,'Вариант −1 не может быть равен неотрицательному корню.')],
 pic:()=>candidate([['−1','правая часть < 0',false],['2','√4 = 2',true]]),done:'−1 не проходит отбор, 2 возвращает исходное равенство.'},
 {n:128,name:'куб',text:'∛(x+1)=−2. Проверь, допустим ли отрицательный аргумент и знак ответа.',fields:[
 pick('Допустимость','Все x∈ℝ',['x≥−1','Все x∈ℝ','x>1'],'Нечётный корень определён и для отрицательных чисел.'),
 f('Значение подкоренного выражения',-8,'Возведи −2 в куб, сохрани знак.'),
 f('Корень уравнения',-9,'Из x+1=−8 вычти 1.')],
 pic:()=>candidate([['−9','∛(−8) = −2',true]]),done:'Кубирование на ℝ равносильно; x=−9 подходит.'},
 {n:129,text:'Система √(2x+3)=y и y=x+1. Сначала вырази неизвестную, затем проверь обе строки.',fields:[
 pick('Необходимое условие после подстановки','x≥−1',['x≥−3/2','x≥−1','x>1'],'y=x+1 должно быть неотрицательным.'),
 pick('Преобразованное уравнение','x²=2',['x²=2','x²=3','x=±2'],'(x+1)²=2x+3, сократи одинаковые линейные члены.'),
 pick('Упорядоченная пара','(√2; 1+√2)',['(−√2; 1−√2)','(√2; 1+√2)','Обе пары'],'Отрицательный кандидат −√2 меньше −1 и даёт y<0.')],
 pic:()=>candidate([['−√2','y < 0',false],['√2','оба условия',true]]),done:'2√2+3=(1+√2)² и 1+√2>0, поэтому обе строки выполнены.'},
 {n:130,text:'log₂(x−1)+log₂(x+1)=3. Реши объединением логарифмов.',fields:[
 pick('ОДЗ','x>1',['x>−1','x>1','x<−1 или x>1'],'В исходной записи каждый аргумент отдельно положителен.'),
 pick('Равносильное уравнение','x²−1=8',['x²−1=8','2x=8','x²−1=3'],'Сумма логарифмов даёт логарифм произведения, затем 2³=8.'),
 f('Корень исходного уравнения',3,'Из ±3 только 3 удовлетворяет x>1.')],
 pic:()=>candidate([['−3','не в ОДЗ',false],['3','log₂2+log₂4=3',true]]),done:'x=3, все аргументы положительны и сумма равна 3.'},
 {n:131,text:'Система y=log₂(x−1), log₂(x+3)−y=1. Реши подстановкой.',fields:[
 pick('ОДЗ','x>1',['x>−3','x>1','x≠1'],'Нужны x−1>0 и x+3>0.'),
 pick('Соотношение аргументов после подстановки','(x+3)/(x−1)=2',['(x+3)/(x−1)=2','(x+3)−(x−1)=2','(x+3)/(x−1)=1'],'Разность логарифмов превращается в логарифм частного.'),
 f('x',5,'Реши x+3=2(x−1).'),f('y',2,'Вычисли log₂(5−1).')],
 pic:()=>candidate([['x=5, y=2','log₂4 = 2',true],['Вторая строка','log₂8 − 2 = 1',true]]),done:'Пара (5;2) выполняет оба уравнения.'}
]);
M.logBounds92=h=>study(h,[
 {n:132,name:'основание больше 1',text:'Реши log₂(x−1)≤2. Назови ОДЗ и границы.',fields:[
 pick('ОДЗ','x>1',['x≥1','x>1','x>0'],'Аргумент положителен, не равен нулю.'),
 pick('Сравнение аргументов','x−1≤4',['x−1≥4','x−1≤4','x−1≤2'],'При основании 2 логарифм возрастает.'),
 pick('Ответ','(1;5]',['[1;5]','(1;5]','[5;+∞)'],'Объедини ограничения пересечением; x=1 вне ОДЗ.')],
 pic:()=>axis([1,false],[5,true],[[1,'1'],[5,'5']]),done:'x=1 исключается, x=5 входит по равенству.'},
 {n:132,name:'основание между 0 и 1',text:'Реши log₁⸝₂(x−1)≤2. Что меняется относительно основания 2?',fields:[
 pick('ОДЗ','x>1',['x≥1','x>1','x≥5/4'],'ОДЗ зависит от аргумента, не от знака сравнения.'),
 pick('Сравнение аргументов','x−1≥1/4',['x−1≤1/4','x−1≥1/4','x−1≥4'],'(1/2)²=1/4; функция убывает.'),
 pick('Ответ','[5/4;+∞)',['(1;5/4]','[5/4;+∞)','(5/4;+∞)'],'Нестрогое сравнение допускает равенство при 5/4.')],
 pic:()=>axis([1.25,true],null,[[1.25,'5/4']]),done:'Неравенство аргументов обращается, нижний конец включён.'},
 {n:132,name:'система',text:'Реши одновременно log₂(x−1)≤2 и log₁⸝₂(x−1)≤2.',fields:[
 pick('Первая область решения','(1;5]',['[1;5]','(1;5]','[5;+∞)'],'ОДЗ x>1, из возрастающего логарифма x≤5.'),
 pick('Вторая область решения','[5/4;+∞)',['(1;5/4]','[5/4;+∞)','(5/4;+∞)'],'Для убывающего логарифма x−1≥1/4.'),
 pick('Ответ системы','[5/4;5]',['(1;+∞)','[5/4;5]','(5/4;5)'],'Пересечение, а не объединение. Оба конца удовлетворяют.')],
 pic:()=>axis([1.25,true],[5,true],[[1.25,'5/4'],[5,'5']]),done:'Пересечение от 5/4 до 5 включительно.'}
]);
M.probEvents92=h=>{
 const e=E(h),names=['Делится на 2','Делится на 4','Номер больше 6','Делится на 3'];
 const tests=[k=>k%2===0,k=>k%4===0,k=>k>6,k=>k%3===0];
 const nums=Array.from({length:12},(_,k)=>k+1);
 const intersection='Отметить пересечение',union='Отметить объединение';
 h.innerHTML='<div class="frac-form">'+S('pbA','Событие A',names)+S('pbB','Событие B',names)+S('pbMode','Что сейчас отмечаем?',[intersection,union])+'</div><p>Исходы от 1 до 12 равновозможны. Кнопки доступны с клавиатуры.</p><div id="pbGrid" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px"></div><div class="frac-form" id="pbFields">'+F('pbI','P(A∩B)')+F('pbU','P(A∪B)')+F('pbC','P(B|A)')+S('pbIndependent','События независимы?',['Да','Нет'])+'</div><button id="pbCheck" type="button">Проверить отметки и вероятности</button><p class="status" role="status" id="modelOut"></p>';
 let sets;
 function draw(){const s=e('pbMode').value===union?1:0;
  e('pbGrid').innerHTML=nums.map(k=>`<button type="button" data-n="${k}" aria-pressed="${sets[s].has(k)}" style="min-height:44px;color:#163c55;background:${sets[s].has(k)?'#9cdfd4':'#eaf4f7'}">${k}</button>`).join('');
 }
 function reset(){if(!e('pbA').value)e('pbA').selectedIndex=1;if(!e('pbB').value)e('pbB').selectedIndex=4;if(!e('pbMode').value)e('pbMode').selectedIndex=1;
 sets=[new Set(),new Set()];for(const id of ['pbI','pbU','pbC','pbIndependent'])e(id).value='';draw();stat(e,'Отметь оба множества по очереди. Пустой набор допустим.');}
 e('pbGrid').onclick=x=>{const b=x.target.closest('button');if(!b)return;const s=e('pbMode').value===union?1:0,n=Number(b.dataset.n);if(sets[s].has(n))sets[s].delete(n);else sets[s].add(n);draw();e('pbGrid').querySelector('[data-n="'+n+'"]').focus();stat(e,'Отметки изменены. Снова проверь оба множества.');};
 function check(){const A=tests[e('pbA').selectedIndex-1],B=tests[e('pbB').selectedIndex-1],n=nums.filter(A).length,m=nums.filter(B).length,I=nums.filter(k=>A(k)&&B(k)),U=nums.filter(k=>A(k)||B(k));
 const good=(s,h)=>s.size===h.length&&h.every(k=>s.has(k));
 if(!good(sets[0],I)){stat(e,'В пересечение входят только исходы, выполняющие оба условия.',false);return;}
 if(!good(sets[1],U)){stat(e,'В объединение входят исходы хотя бы одного события. Совпавшие отметь один раз.',false);return;}
 const r=(i,n,d)=>eq(parse(e(i).value),rat(BigInt(n),BigInt(d)));
 try{
  if(!r('pbI',I.length,12)||!r('pbU',U.length,12)){stat(e,'Для безусловной вероятности дели число отмеченных исходов на 12.',false);return;}
  if(!r('pbC',I.length,n)){stat(e,'Для P(B|A) знаменатель равен числу исходов A, а не 12.',false);return;}
 }catch(err){stat(e,err.message,false);return;}
 if(e('pbIndependent').value!==(12*I.length===n*m?'Да':'Нет')){stat(e,'Сравни P(B|A) и P(B). Если равны, события независимы.',false);return;}
 stat(e,'Верно. В пересечении '+I.length+', в объединении '+U.length+'. P(B|A) = '+ratText(rat(BigInt(I.length),BigInt(n)))+'.',true);
 }
 e('pbA').onchange=reset;e('pbB').onchange=reset;e('pbMode').onchange=()=>{if(!e('pbMode').value)e('pbMode').selectedIndex=1;draw();};
 controlsProb();e('pbCheck').onclick=check;reset();
 function controlsProb(){for(const x of e('pbFields').querySelectorAll('input,select')){x.oninput=()=>stat(e,'Ответ изменён. Проверь расчёт.');if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}}
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="numeric" maxlength="8"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="16">${safe(n)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 440 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const proper=['Правильная','Неправильная'];
const integer=(e,id)=>{const s=e(id).value.trim();return /^\d+$/.test(s)?Number(s):NaN;};
const strip=(p,q,y,label='')=>{
 const c=Math.max(1,Math.ceil(p/q)),W=345/c,X=47;
 return Array.from({length:c*q},(_,i)=>`<rect x="${X+i*W/q}" y="${y}" width="${W/q}" height="40" fill="${i<p?'#86dfca':'#f4f8f9'}" stroke="#1e6478" stroke-width="1"/>`).join('')+
  Array.from({length:c},(_,i)=>`<rect x="${X+i*W}" y="${y}" width="${W}" height="40" fill="none" stroke="#124a63" stroke-width="2.4"/>`).join('')+T(220,y+65,label);
};
function hook(e,within,change,check){
 for(const x of e(within).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}
}
M.fractionMeaning93=h=>{
 const e=E(h),topics=['№29 · читать и записывать','№30 · основное свойство','№31 · правильная или неправильная'];
 const words=['','одна','две','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать','двадцать'];
 const part={2:['вторая','вторых'],3:['третья','третьих'],4:['четвёртая','четвёртых'],5:['пятая','пятых'],6:['шестая','шестых'],7:['седьмая','седьмых'],8:['восьмая','восьмых'],9:['девятая','девятых'],10:['десятая','десятых']};
 const phrase=(a,b)=>words[a]+' '+part[b][a!==1?1:0];
 h.innerHTML=S('ffMode','Действие',topics)+'<div class="frac-form" id="ffBounds"></div><div id="ffPic"></div><div class="frac-form" id="ffFields"></div><button id="ffCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const idx=()=>Math.max(0,e('ffMode').selectedIndex-1),read=()=>['ffP','ffQ'].map(x=>e(x).valueAsNumber);
 function valid([p,q]){return Number.isInteger(p)&&Number.isInteger(q)&&q>=2&&q<=10&&p>=1&&p<=Math.min(20,3*q);}
 function draw(proven=false){const v=read();if(!valid(v)){e('ffPic').replaceChildren();return;}const [p,q]=v,g=gcd(p,q),two=idx()===1&&proven;
  e('ffPic').innerHTML=box(strip(p,q,13,proven?p+'/'+q:'Исходная закраска')+(two?strip(p/g,q/g,108,'После сокращения: '+(p/g)+'/'+(q/g)):''),
  two?190:96);
 }
 function fields(){
 const v=read(),m=idx();
 if(!valid(v)){e('ffFields').replaceChildren();e('ffCheck').disabled=true;return;}
 e('ffCheck').disabled=false;
 if(m===0){
  const [p,q]=v,a=phrase(p,q),b=phrase(p===1?2:p-1,q),c=phrase(p,q===10?9:q+1);
  e('ffFields').innerHTML=F('ffNum','Числитель')+F('ffDen','Знаменатель')+S('ffWords','Как читается дробь?',p%2?[b,a,c]:[b,c,a]);
 }else if(m===1)e('ffFields').innerHTML=F('ffNum','Числитель после сокращения')+F('ffDen','Знаменатель после сокращения')+F('ffBy','Общий делитель')+S('ffSame','Изменилась ли длина закрашенной части?',['Да','Нет']);
 else e('ffFields').innerHTML=S('ffKind','Вид дроби',proper)+S('ffCmp','Сравнение с единицей',['Меньше 1','Ровно 1','Больше 1']);
 hook(e,'ffFields',()=>{draw(false);stat(e,'Ответ изменён. Проверь снова.');},check);
 }
 function reset(){if(!e('ffMode').value)e('ffMode').selectedIndex=1;const m=idx();
  e('ffBounds').innerHTML=N('ffP','Сколько долей закрасить',[3,6,7][m],1,20)+N('ffQ','Долей в одном целом',[5,8,4][m],2,10);
  hook(e,'ffBounds',()=>{draw(false);fields();stat(e,valid(read())?'Условия изменились. Пока не проверено.':'Введи целые числа: от 2 до 10 долей в одном целом; закрась от 1 доли до трёх целых, максимум 20.');},check);draw();fields();
  stat(e,'Считай равные доли; целое выделено более толстой рамкой.');
 }
 function check(){const v=read(),m=idx();if(!valid(v))return;const [p,q]=v,g=gcd(p,q);
  if(m===0&&(integer(e,'ffNum')!==p||integer(e,'ffDen')!==q||e('ffWords').value!==phrase(p,q))){stat(e,'Знаменатель — число долей в целом. Числитель — сколько взяли. При чтении называй числитель первым.',false);return;}
  if(m===1&&(integer(e,'ffNum')!==p/g||integer(e,'ffDen')!==q/g||integer(e,'ffBy')!==g||e('ffSame').value!=='Нет')){stat(e,'Для полного сокращения раздели оба числа на их наибольший общий делитель. Если он 1, дробь не меняется.',false);return;}
  if(m===2&&(e('ffKind').value!==proper[p<q?0:1]||e('ffCmp').value!==(p<q?'Меньше 1':p===q?'Ровно 1':'Больше 1'))){stat(e,'Правильная дробь строго меньше 1. При равных числителе и знаменателе дробь равна 1 и считается неправильной.',false);return;}
  draw(true);stat(e,'Верно. '+(m===0?phrase(p,q)+': '+p+'/'+q+'.':m===1?p+'/'+q+' = '+p/g+'/'+q/g+'; длина закраски осталась прежней.':p+'/'+q+' — '+proper[p<q?0:1].toLowerCase()+' дробь.'),true);
 }
 e('ffMode').onchange=reset;e('ffCheck').onclick=check;reset();
};
M.mixedNumber93=h=>{
 const e=E(h),kinds=['№32 · части смешанного числа','№33 · неправильная в смешанное','№33 · смешанное в неправильную'];
 h.innerHTML=S('mxMode','Действие',kinds)+'<p id="mxText"></p><div id="mxPic"></div><div class="frac-form" id="mxFields"></div><button type="button" id="mxCheck">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 const rows=[[9,4],[14,5],[11,4]],ix=()=>Math.max(0,e('mxMode').selectedIndex-1);
 function draw(s){const i=ix(),[p,q]=rows[i];e('mxPic').innerHTML=box(strip(p,q,12,s?'Целых '+Math.floor(p/q)+'; осталось '+p%q+' из '+q:'Каждая толстая рамка — одно целое'),96);}
 function reset(){if(!e('mxMode').value)e('mxMode').selectedIndex=1;const i=ix(),[p,q]=rows[i],n=Math.floor(p/q),r=p%q;
  e('mxText').textContent=i===0?'Запиши по полоскам целую и дробную части.':i===1?'Выдели целую часть у '+p+'/'+q+'.':'Запиши '+n+' '+r+'/'+q+' неправильной дробью.';
  e('mxFields').innerHTML=i===2?F('mxA','Новый числитель')+F('mxB','Знаменатель'):F('mxA','Целая часть')+F('mxB','Сколько долей осталось')+F('mxC','Знаменатель дробной части');
  hook(e,'mxFields',()=>{draw(false);stat(e,'Ответ изменён. Проверь снова.');},check);draw(false);stat(e,'Посчитай целые полоски и оставшиеся доли.');
 }
 function check(){const i=ix(),[p,q]=rows[i],n=Math.floor(p/q),r=p%q;
 const a=integer(e,'mxA'),b=integer(e,'mxB');
 if(i===2?(a!==p||b!==q):(a!==n||b!==r||integer(e,'mxC')!==q)){stat(e,i===2?'Умножь целую часть на знаменатель и прибавь числитель; знаменатель не меняется.':'Раздели с остатком: полные полоски идут в целую часть, остаток в числитель, знаменатель прежний.',false);return;}
 draw(true);stat(e,'Верно: '+p+' = '+n+'·'+q+' + '+r+'; значит '+p+'/'+q+' = '+n+' '+r+'/'+q+'.',true);
 }
 e('mxMode').onchange=reset;e('mxCheck').onclick=check;reset();
};
M.fractionRay93=h=>{
 const e=E(h),cases=[
 [4,7,'№34 · отметить 7/4'],
 [6,13,'№35 · отметить 2 1/6'],
 [5,9,'№35 · прочитать точку']
 ];
 h.innerHTML=S('rfMode','Действие',cases.map(o=>o[2]))+'<p id="rfText"></p><div id="rfPic"></div><div id="rfFields" class="frac-form"></div><button type="button" id="rfCheck">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 let pos=0;
 const ix=()=>Math.max(0,e('rfMode').selectedIndex-1),v=()=>cases[ix()];
 function draw(s=false){const [q,p]=v(),i=ix(),max=3*q,X=n=>29+366*n/max,at=i===2?p:pos;
  const ticks=Array.from({length:max+1},(_,n)=>`<path d="M${X(n)} ${n%q===0?40:48}V${n%q===0?66:59}" stroke="#205c70" stroke-width="${n%q===0?2.5:1}"/>`+(n%q===0?T(X(n),94,n/q):'')).join('');
  e('rfPic').innerHTML=box('<path d="M29 54H411l-10-6m10 6-10 6" stroke="#205c70" stroke-width="2" fill="none"/>'+ticks+`<circle cx="${X(at)}" cy="54" r="7" fill="${s?'#097c67':'#ac5428'}"/>`+T(X(at),31,'P'),112);
  if(i!==2)e('rfWhere').textContent=String(pos)+' шагов от 0';
 }
 function change(d){const [q]=v();pos=Math.max(0,Math.min(3*q,pos+d));draw(false);stat(e,'Положение изменено. Проверь заново.');}
 function reset(){
  if(!e('rfMode').value)e('rfMode').selectedIndex=1;const [q,p]=v(),i=ix();pos=0;
  e('rfText').textContent=i===2?'На луче уже есть разметка. Посчитай промежутки от 0 до 1 и от 0 до P. Запиши координату P дробью.':`Отметь ${i===0?'7/4':'2 1/6'} на луче. Отрезок от 0 до 1 уже разделён на ${q===4?"4 равные части":q+" равных частей"}.`;
  e('rfFields').innerHTML=i===2?F('rfNum','Числитель')+F('rfDen','Знаменатель'):'<div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap"><button id="rfLeft" type="button" aria-label="На один штрих влево">←</button> <span id="rfWhere" aria-live="polite"></span> <button id="rfRight" type="button" aria-label="На один штрих вправо">→</button></div>';
  if(i!==2){e('rfLeft').onclick=()=>change(-1);e('rfRight').onclick=()=>change(1);for(const id of ['rfLeft','rfRight'])e(id).onkeydown=k=>{if(['ArrowLeft','ArrowRight'].includes(k.key)){k.preventDefault();change(k.key==='ArrowLeft'?-1:1);}};}
  else hook(e,'rfFields',()=>{draw(false);stat(e,'Ответ изменён. Проверь снова.');},check);
  draw(false);stat(e,'Считай промежутки от нуля, а не отметки.');
 }
 function check(){const [q,p]=v(),i=ix();
 if(i===2?(integer(e,'rfNum')!==p||integer(e,'rfDen')!==q):pos!==p){stat(e,'Знаменатель — число промежутков между 0 и 1; числитель — число шагов от 0 до точки.',false);return;}
 draw(true);stat(e,`Верно: ${p} шагов по 1/${q} дают ${p}/${q} = ${Math.floor(p/q)} ${p%q}/${q}.`,true);
 }
 e('rfMode').onchange=reset;e('rfCheck').onclick=check;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="numeric" maxlength="12"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const integer=(e,i)=>/^\d+$/.test(e(i).value.trim())?Number(e(i).value):NaN;
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(n)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 440 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const hook=(e,id,fn,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=fn;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const cells=(a,b,p=a*b)=>box(Array.from({length:a*b},(_,i)=>`<rect x="${68+i%a*28}" y="${12+Math.floor(i/a)*27}" width="24" height="23" rx="3" fill="${i<p?'#8edecf':'#e7eff2'}" stroke="#2c6579"/>`).join('')+T(225,42+27*b,'Равные ряды; цвет отмечает заполненные клетки'),54+27*b);
const yn=['Да','Нет'];
const field=(a,b,why)=>[a,b,null,why],pick=(a,b,opts,why)=>[a,b,opts,why];
function study(h,rows){
 const e=E(h);
 h.innerHTML=S('dwMode','Печатный номер',rows.map(a=>a.name))+'<h3 id="dwText"></h3><div id="dwPic"></div><div id="dwFields" class="frac-form"></div><button id="dwCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 let a;
 function reset(){if(!e('dwMode').value)e('dwMode').selectedIndex=1;a=rows[e('dwMode').selectedIndex-1];e('dwText').textContent=a.text;e('dwPic').replaceChildren();
 e('dwFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('dw'+i,l,o):F('dw'+i,l)).join('');
 hook(e,'dwFields',()=>{e('dwPic').replaceChildren();stat(e,'Ответ изменён, прошлый результат скрыт.');},check);stat(e,'Сначала предскажи результат.');
 }
 function check(){for(const [i,[l,v,o,why]] of a.fields.entries()){const id='dw'+i;if(!(o?e(id).value===v:integer(e,id)===v)){stat(e,why,false);return;}}e('dwPic').innerHTML=a.pic();stat(e,'Верно. '+a.done,true);}
 e('dwMode').onchange=reset;e('dwCheck').onclick=check;reset();
}
M.factorSense94=h=>study(h,[
 {name:'№16 · делители и кратные',text:'Уложи 24 клетки в равные ряды. Проверь ширины 4, 5 и 6.',fields:[
 pick('Ширина 4 подходит?','Да',yn,'24=4·6.'),
 pick('Ширина 5 подходит?','Нет',yn,'24 нельзя разделить на 5 без остатка.'),
 field('Сколько рядов шириной 6?',4,'Раздели 24 на 6.')],pic:()=>cells(6,4),done:'4 и 6 — делители 24; число 24 кратно 4 и 6.'},
 {name:'№17 · остаток',text:'29 клеток, по 6 в полном ряду. Сколько полных рядов и сколько клеток осталось?',fields:[
 field('Полных рядов',4,'Следующий полный ряд дал бы 5·6=30, а это больше 29.'),
 field('Остаток',5,'Из 29 вычти 4·6; остаток меньше 6.')],pic:()=>cells(6,5,29),done:'29=4·6+5. Остаток меньше размера группы.'},
 {name:'№18 · простые и составные',text:'Сравни 13, 15 и 1. Можно ли составить прямоугольник хотя бы с двумя клетками по каждой стороне?',fields:[
 pick('Вид числа 13','Простое',['Простое','Составное','Ни то ни другое'],'13 делится только на 1 и 13.'),
 pick('Вид числа 15','Составное',['Простое','Составное','Ни то ни другое'],'15=3·5, оба множителя больше 1.'),
 pick('Вид числа 1','Ни то ни другое',['Простое','Составное','Ни то ни другое'],'У 1 один натуральный делитель, а у простого ровно два.')],pic:()=>cells(5,3),done:'Для 15 есть нетривиальные ряды 3×5; для 13 так не получится.'},
 {name:'№19 · произведение',text:'Можно ли 4·9 разложить в группы по 6, хотя ни 4, ни 9 отдельно не кратны 6?',fields:[
 pick('4·9 делится на 6?','Да',yn,'Сначала вычисли произведение.'),
 field('Сколько групп по 6?',6,'36 : 6=6.'),
 pick('Объяснение','4·9=(2·2)·(3·3) содержит 2·3',['Надо, чтобы 4 делилось на 6','4·9=(2·2)·(3·3) содержит 2·3','Складываем 4 и 9'],'Множители 2 и 3 можно взять из разных частей произведения.')],pic:()=>cells(6,6),done:'В итоговом произведении есть множитель 6. Это пример, где ни один исходный множитель не делится на 6.'},
 {name:'№20 · сумма и разность',text:'Собери 18 клеток из групп по 6, а 12 из таких же. Проверь сумму и разность.',fields:[
 field('Рядов по 6 в сумме',5,'Три ряда плюс два ряда.'),
 field('Рядов по 6 в разности',1,'От трёх рядов отними два.'),
 pick('Что известно о сумме и разности двух кратных 6?','Обе кратны 6',['Обе кратны 6','Только сумма','Только разность'],'6a+6b=6(a+b), 6a−6b=6(a−b).')],pic:()=>cells(6,5),done:'18+12=6·5, 18−12=6·1.'}
]);
M.digitRules94=h=>{
 const e=E(h),topics=['№21 · 2, 5, 10','№22 · 3 и 9'];
 h.innerHTML=S('drMode','Действие',topics)+'<div id="drOrigin">'+N('drN','Число от 1 до 9999',315,1,9999)+'</div><div id="drPic"></div><div id="drFields" class="frac-form"></div><button id="drCheck" type="button">Проверить признаки</button><p id="modelOut" class="status" role="status"></p>';
 const ix=()=>e('drMode').value===topics[1]?1:0,ds=()=>ix()?[3,9]:[2,5,10],n=()=>e('drN').valueAsNumber;
 function draw(ok){const raw=n();if(!Number.isInteger(raw)||raw<1||raw>9999){e('drPic').replaceChildren();return;}
  const chars=String(raw).split('');e('drPic').innerHTML=box(chars.map((x,i)=>`<rect x="${91+i*68}" y="16" width="57" height="50" rx="8" fill="${ok&&(ix()||i===chars.length-1)?'#a2dfd5':'#e8f3f5'}"/>`+T(119+i*68,47,x)).join('')+T(220,90,ix()?'Сумма цифр определяет остаток':'Смотри последнюю цифру'),102);
 }
 function reset(){if(!e('drMode').value)e('drMode').selectedIndex=1;
 e('drFields').innerHTML=F('drHint',ix()?'Сумма цифр':'Последняя цифра')+ds().map(x=>S('dr'+x,'Делится на '+x+'?',yn)).join('');
 hook(e,'drFields',change,check);change();
 }
 function change(){draw(false);stat(e,'Число или прогноз изменились. Проверь снова.');}
 function check(){const x=n();if(!Number.isInteger(x)||x<1||x>9999){stat(e,'Введи целое число от 1 до 9999.',false);return;}
 const z=ix()?String(x).split('').reduce((s,d)=>s+Number(d),0):x%10;
 if(integer(e,'drHint')!==z){stat(e,ix()?'Сложи все цифры.':'Нужна последняя цифра.',false);return;}
 for(const d of ds())if(e('dr'+d).value!==(x%d===0?'Да':'Нет')){stat(e,'Проверь признак делимости на '+d+' для '+z+'.',false);return;}
 draw(true);stat(e,'Верно. Остатки при делении: '+ds().map(d=>d+' → '+x%d).join('; ')+'.',true);
 }
 e('drMode').onchange=reset;e('drCheck').onclick=check;hook(e,'drOrigin',change,check);reset();
};
M.powerFactors94=h=>{
 const e=E(h),modes=['№23 · части степени','№24 · значение степени','№25 · дерево простых множителей'];
 const isPrime=a=>a>1&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(a))-1)},(_,k)=>k+2).every(x=>a%x!==0);
 h.innerHTML=S('pfMode','Действие',modes)+'<p id="pfTask"></p><div id="pfPic"></div><div id="pfFields" class="frac-form"></div><button id="pfCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('pfMode').selectedIndex-1);
 let leaves=[],tree=[];
 function reset(){if(!e('pfMode').value)e('pfMode').selectedIndex=1;
  const i=ix();leaves=[60];tree=[];
  e('pfTask').textContent=i===0?'Выражение 5³: назови основание и показатель и выбери произведение.':i===1?'Вычисли значение степени с выбранными основанием и показателем.':'Разделяй составную ветвь на два целых множителя больше 1. На концах дерева оставь только простые.';
  fields();
  stat(e,i===2?'Начни с числа 60; можно выбрать другое число от 12 до 100.':'Не умножай основание на показатель.');
 }
 function fields(){const i=ix();
  if(i<=1){e('pfFields').innerHTML=(i===0?F('pfBase','Основание')+F('pfExp','Показатель')+S('pfMul','Произведение',['5·3','5·5·5','3·3·3·3·3']):N('pfBase','Основание',3,2,7)+N('pfExp','Показатель',4,2,5)+F('pfVal','Значение'));e('pfPic').replaceChildren();}
  else{
   e('pfFields').innerHTML=N('pfWhole','Число для дерева',leaves.reduce((a,b)=>a*b,1),12,100)+S('pfLeaf','Какую ветвь разделить?',leaves.map((x,i)=>x+' · ветка '+(i+1)))+F('pfOne','Первый множитель')+F('pfTwo','Второй множитель')+'<button type="button" id="pfSplit">Разветвить</button>';
   for(const id of ['pfWhole','pfLeaf','pfOne','pfTwo'])e(id).oninput=()=>stat(e,'Ввод изменён. Проверь дерево заново.');
   e('pfWhole').onchange=()=>{const p=e('pfWhole').valueAsNumber;if(!Number.isInteger(p)||p<12||p>100){stat(e,'Число должно быть от 12 до 100.',false);return;}leaves=[p];tree=[];fields();stat(e,'Начато новое дерево.');};
   e('pfSplit').onclick=()=>{
    const i=e('pfLeaf').selectedIndex-1,a=integer(e,'pfOne'),b=integer(e,'pfTwo');
    if(i<0||a<2||b<2||a*b!==leaves[i]){stat(e,'Оба множителя больше 1, их произведение должно равняться числу на выбранной ветке.',false);return;}
    tree.push(leaves[i]+' = '+a+'·'+b);leaves.splice(i,1,a,b);fields();stat(e,'Ветка разделена. Продолжай, если остались составные части.');
   };
   e('pfPic').innerHTML='<ol aria-label="Уровни дерева">'+tree.map(v=>'<li>'+safe(v)+'</li>').join('')+'</ol><p>Концы: <b>'+leaves.join(', ')+'</b></p>';
  }
  if(i<2)hook(e,'pfFields',()=>{e('pfPic').replaceChildren();stat(e,'Данные изменились. Проверь новый ответ.');},check);
 }
 function check(){const i=ix();
  if(i===2){if(e('pfWhole').valueAsNumber!==leaves.reduce((a,b)=>a*b,1)){stat(e,'Подтверди новый ввод числа кнопкой Tab, затем разложи его.',false);return;}
   if(leaves.some(x=>!isPrime(x))){stat(e,'Не все ветки простые. Продолжай разветвлять составные.',false);return;}stat(e,'Верно. Простые множители: '+leaves.slice().sort((a,b)=>a-b).join('·')+'.',true);return;}
  const a=integer(e,'pfBase'),b=integer(e,'pfExp');
  if(i===0?(a!==5||b!==3||e('pfMul').value!=='5·5·5'):(a<2||a>7||b<2||b>5||integer(e,'pfVal')!==a**b)){stat(e,'Основание умножается само на себя столько раз, сколько указано в показателе.',false);return;}
  e('pfPic').innerHTML=box(T(220,52,Array(b).fill(a).join(' × ')+' = '+a**b),80);stat(e,'Верно. Основание '+a+', показатель '+b+'.',true);
 }
 e('pfMode').onchange=reset;e('pfCheck').onclick=check;reset();
};
M.commonFactors94=h=>{
 const e=E(h),rows=['№26 · одинаковые наборы','№26 · взаимная простота','№27 · одновременный сигнал'];
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 h.innerHTML=S('ccMode','Действие',rows)+'<p id="ccText"></p><div id="ccFields" class="frac-form"></div><div id="ccPic"></div><button id="ccCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('ccMode').selectedIndex-1);
 function reset(){if(!e('ccMode').value)e('ccMode').selectedIndex=1;const i=ix();
  e('ccText').textContent=i===0?'Разложи фишки двух цветов на наибольшее число одинаковых наборов.':i===1?'Сравни делители двух чисел. Есть ли общий делитель, кроме единицы?':'Два сигнала впервые прозвучали вместе в 0. Найди первый общий момент после 0.';
  e('ccFields').innerHTML=N('ccA',i===2?'Период A, мин':'Первое число',[24,8,6][i],2,48)+N('ccB',i===2?'Период B, мин':'Второе число',[36,15,8][i],2,48)+F('ccMain',i===2?'Первый общий момент':'Наибольший общий делитель')+(i===1?S('ccCop','Взаимно простые?',yn):F('ccBackA',i===2?'Сколько периодов A?':'Первого цвета в наборе')+F('ccBackB',i===2?'Сколько периодов B?':'Второго цвета в наборе'));
  hook(e,'ccFields',()=>{e('ccPic').replaceChildren();stat(e,'Данные изменились. Проверь заново.');},check);e('ccPic').replaceChildren();stat(e,'Проверь результат обратным действием.');
 }
 function check(){const i=ix(),a=e('ccA').valueAsNumber,b=e('ccB').valueAsNumber;if(![a,b].every(x=>Number.isInteger(x)&&x>=2&&x<=48)){stat(e,'Введи два целых числа от 2 до 48.',false);return;}
  const d=gcd(a,b),m=a*b/d,v=integer(e,'ccMain');
  if(v!==(i===2?m:d)){stat(e,i===2?'Нужен первый положительный момент, кратный обоим периодам.':'Ищи наибольшее число, на которое оба числа делятся без остатка.',false);return;}
  if(i===1){if(e('ccCop').value!==(d===1?'Да':'Нет')){stat(e,'Взаимно простые числа имеют НОД 1.',false);return;}}
  else if(integer(e,'ccBackA')!==(i===2?m/a:a/d)||integer(e,'ccBackB')!==(i===2?m/b:b/d)){stat(e,i===2?'Раздели общий момент на каждый период.':'Раздели числа фишек на количество наборов.',false);return;}
  if(i===2){const X=k=>35+360*k/m;
  e('ccPic').innerHTML=box([a,b].map((p,j)=>`<path d="M35 ${40+j*52}H397" stroke="#325c73"/>`+Array.from({length:m/p+1},(_,k)=>`<path d="M${X(k*p)} ${32+j*52}v16" stroke="${j?'#7a5bb0':'#087a70'}" stroke-width="2"/>`).join('')).join('')+T(35,120,'0')+T(396,120,String(m)),134);
  }else e('ccPic').innerHTML=box(T(220,37,a+' = '+d+' × '+a/d)+T(220,67,b+' = '+d+' × '+b/d),86);
  stat(e,'Верно. '+(i===2?m+' '+(m%100>=11&&m%100<=14?'минут':m%10===1?'минута':[2,3,4].includes(m%10)?'минуты':'минут')+': '+a+'·'+m/a+' = '+b+'·'+m/b+'.':'НОД равен '+d+'.'),true);
 }
 e('ccMode').onchange=reset;e('ccCheck').onclick=check;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="numeric" maxlength="12"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const integer=(e,i)=>/^\d+$/.test(e(i).value.trim())?Number(e(i).value):NaN;
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(n)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 440 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const cards=(texts)=>box(texts.map((s,i)=>`<rect x="${19+i*139}" y="17" width="124" height="49" rx="9" fill="${i%2?'#dcede3':'#dfeff6'}"/>`+T(81+i*139,47,s)).join(''),81);
const hook=(e,id,fn,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=fn;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const f=(a,b,why)=>[a,b,null,why],pick=(a,b,o,why)=>[a,b,o,why];
const yn=['Да','Нет'];
function showRay(values=[],max=14){
 const X=i=>28+367*i/max;
 return box('<path d="M28 55H415l-9-5m9 5-9 5" stroke="#1e5b73" fill="none" stroke-width="2"/>'+Array.from({length:max+1},(_,i)=>`<path d="M${X(i)} 47v16" stroke="#2b6072"/>`+T(X(i),84,i)).join('')+values.map(([i,n])=>`<circle cx="${X(i)}" cy="55" r="6" fill="#08786e"/>`+T(X(i),34,n)).join(''),104);
}
function scenarios(h,rows,extra={}){
 const e=E(h);
 h.innerHTML=S('ntMode','Действие',rows.map(x=>x.name))+'<h3 id="ntText"></h3><div id="ntPic"></div><div id="ntFields" class="frac-form"></div><button id="ntCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 let a;
 function reset(){if(!e('ntMode').value)e('ntMode').selectedIndex=1;a=rows[e('ntMode').selectedIndex-1];
 if(a.custom){extra(a,e);return;}
 e('ntText').textContent=a.text;e('ntPic').innerHTML=a.pic?.(false)||'';
 e('ntFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('nt'+i,l,o):F('nt'+i,l)).join('');
 e('ntCheck').onclick=check;hook(e,'ntFields',()=>{e('ntPic').innerHTML=a.pic?.(false)||'';stat(e,'Ответ изменён. Проверь снова.');},check);stat(e,'Сначала предскажи, затем обоснуй.');
 }
 function check(){for(const [i,[_,v,o,why]] of a.fields.entries()){const id='nt'+i;if(!(o?e(id).value===v:integer(e,id)===v)){stat(e,why,false);return;}}e('ntPic').innerHTML=a.pic?.(true)||'';stat(e,'Верно. '+a.done,true);}
 e('ntMode').onchange=reset;reset();
}
const plot=a=>p=>p?cards(a):'';
M.naturalOrder95=h=>scenarios(h,[
 {name:'№1 · многозначные числа',text:'На складе было 2486 тетрадей. Привезли 1567, увезли 1750. Отдельно есть 4 упаковки по 125. Запиши расчёты.',fields:[
 f('После поставки',4053,'Запиши разряды столбиком; 6+7=13, переносится десяток.'),
 f('После вывоза',2303,'Из 4053 вычти 1750; переноси по разрядам.'),
 f('В отдельных четырёх упаковках',500,'Сложи четыре одинаковые группы по 125.')],pic:plot(['2486+1567','4053−1750','4·125']),done:'После поставки 4053, после вывоза 2303; четыре отдельные упаковки дают 500.'},
 {name:'№3 · порядок натуральных чисел',text:'В три школьных дня собрали 3980, 4080 и 4008 г бумаги. Поставь показатели в порядке возрастания.',fields:[
 f('Самое маленькое число',3980,'В первом разряде 3 тысячи против 4.'),
 f('Среднее число',4008,'После тысяч сравни сотни и десятки.'),
 f('Самое большое число',4080,'В разряде десятков 8>0.')],pic:plot(['3980 <','4008 <','4080']),done:'Сравнивали с самого старшего различающегося разряда.'},
 {name:'№4 · натуральные числа и чётность',text:'Положительные целые числа здесь считаем натуральными, нуль выделяем отдельно. Разложи 19 и 20 предметов по парам.',fields:[
 pick('Входит ли 0 в натуральные при принятом здесь соглашении?','Нет',yn,'По принятому в этом модуле соглашению счёт начинается с 1.'),
 f('Пар из 19 предметов',9,'9 пар используют 18 предметов.'),
 f('Непарных предметов из 19',1,'19−18=1.'),
 pick('20 чётное?','Да',yn,'20 раскладывается в 10 пар без остатка.')],pic:plot(['19=2·9+1','20=2·10','0 — отдельно']),done:'19 нечётно, 20 чётно. Нуль тоже чётен, поскольку 0=2·0.'},
 {name:'№5 · единичный отрезок',custom:true,text:'Каждый шаг на луче равен 1 единице. Отметь точку с координатой 6, затем ответь, сколько сантиметров в одном метре.'},
 {name:'№6 · двойное неравенство',text:'Расположи 6, 9, 12. Выбери двойное неравенство и укажи одно натуральное число строго между 6 и 9.',fields:[
 pick('Двойное неравенство','6<9<12',['6<12<9','6<9<12','6>9>12'],'Слева направо на луче значения растут.'),
 pick('Число строго между 6 и 9','8',['6','8','9'],'Концы 6 и 9 не входят из-за строгого сравнения.')],pic:s=>showRay(s?[[6,'A'],[8,'P'],[9,'B'],[12,'C']]:[]),done:'6<8<9<12. Ни 6, ни 9 не лежат строго между собой.'},
 {name:'№7 · порядок и свойства действий',text:'Вычисли 25·4+36−6·(8−3)+12:3. Затем используй удобную группировку для 25·16.',fields:[
 f('Значение скобок',5,'Первое действие 8−3.'),
 f('Произведение 6 на результат скобок',30,'6·5=30.'),
 f('Значение 12:3',4,'Выполни деление до сложения.'),
 f('Значение всего выражения',110,'100+36−30+4=110.'),
 f('Удобное 25·16',400,'25·(4·4)=(25·4)·4.')],pic:plot(['Скобки: 5','· и : раньше +, −','25·16=100·4']),done:'Скобки, умножение и деление, затем сложение и вычитание. Перегруппировка произведения сохраняет результат.'}
],(a,e)=>{
 let v=0;
 e('ntText').textContent=a.text;e('ntFields').innerHTML='<div><button id="ntPrev" type="button">На шаг влево</button> <button id="ntNext" type="button">На шаг вправо</button></div>'+F('ntUnit','Сантиметров в одном метре');
 const draw=()=>e('ntPic').innerHTML=showRay([[v,'P']]);
 const move=d=>{v=Math.max(0,Math.min(14,v+d));draw();stat(e,'Точка передвинута. Проверь ответы.');};
 e('ntPrev').onclick=()=>move(-1);e('ntNext').onclick=()=>move(1);
 for(const k of ['ntPrev','ntNext'])e(k).onkeydown=x=>{if(['ArrowLeft','ArrowRight'].includes(x.key)){x.preventDefault();move(x.key==='ArrowLeft'?-1:1);}};
 e('ntCheck').onclick=()=>{if(v!==6){stat(e,'От нуля нужно шесть промежутков длиной 1.',false);return;}if(integer(e,'ntUnit')!==100){stat(e,'В метре 100 сантиметров.',false);return;}stat(e,'Верно. Координата 6; 1 м = 100 см.',true);};
 e('ntUnit').oninput=()=>stat(e,'Ввод изменён. Проверь снова.');draw();stat(e,'Используй кнопки или стрелки клавиатуры.');
});
M.expressions95=h=>scenarios(h,[
 {name:'№8 · буквенная запись',text:'Упрости 3a+2a+4 и вычисли при a=6.',fields:[pick('Упрощённая запись','5a+4',['5a+4','9a','6a+4'],'Сложи коэффициенты подобных; число 4 отдельно.'),f('Значение при a=6',34,'5·6+4=34.')],pic:plot(['3a+2a','5a+4','5·6+4']),done:'Коэффициенты сложены, затем выполнена подстановка.'},
 {name:'№9 · неизвестное слагаемое',text:'x+18=47. Определи обратное действие и найди корень.',fields:[pick('Обратное действие','47−18',['47+18','47−18','47·18'],'Чтобы найти неизвестное слагаемое, из суммы вычти известное.'),f('x',29,'47−18=29.')],pic:plot(['x','+18','=47']),done:'29+18=47.'},
 {name:'№10 · проверка корней',text:'Проверь кандидатов 7 и 8 для 4x+3=35.',fields:[f('Левая часть при x=7',31,'4·7+3=31.'),f('Левая часть при x=8',35,'4·8+3=35.'),pick('Какой кандидат — корень?','8',['7','8','Оба'],'Выбирай значение, которое даёт 35.')],pic:plot(['4·7+3=31','4·8+3=35','Корень 8']),done:'Сравнение после подстановки отсеяло значение 7.'},
 {name:'№11 · выражение стоимости',text:'Купили a тетрадей по 120 ₸ и b ручек по 80 ₸. Составь выражение, затем найди цену, когда a=3 и b=2.',fields:[pick('Выражение цены','120a+80b',['120+80+a+b','120a+80b','120b+80a'],'Цена каждой позиции умножается на количество именно этой позиции.'),f('Тетради, ₸',360,'3·120=360.'),f('Итого, ₸',520,'Тетради 360, ручки 160.')],pic:plot(['120·3','80·2','520 ₸']),done:'Общая стоимость 520 ₸.'},
 {name:'№12 · задача о рамке',text:'Прямоугольная рамка 8 см на 5 см. Нужно 3 рамки. Сколько сантиметров материала уйдёт?',fields:[pick('Формула для одной рамки','P=2(a+b)',['P=ab','P=2(a+b)','P=a+b'],'Рамка идёт вдоль всех четырёх сторон.'),f('Одна рамка, см',26,'2·(8+5)=26.'),f('Три рамки, см',78,'Умножь 26 на 3.')],pic:plot(['8+5+8+5','26 см','3·26=78 см']),done:'Использована формула периметра, не площади.'},
 {name:'№37 · вычисление и проверка',text:'Вычисли 25·16 удобной группировкой. Затем реши 3(y−7)=36 и проверь исходное равенство.',fields:[f('25·16',400,'Перегруппируй 25·4·4.'),f('y−7',12,'Раздели обе части на 3.'),f('y',19,'Прибавь 7 к 12.'),f('Левая часть после подстановки',36,'3·(19−7)=36.')],pic:plot(['25·(4·4)','y−7=12','3·(19−7)=36']),done:'Удобная группировка и подстановка проверены независимо.'}
]);
M.seqNatural95=h=>scenarios(h,[
 {name:'№13 · пропуски и правило',text:'Ряд A: 7, 11, __, 19, __. Ряд B: 3, 6, __, 24. Используй одно простое правило на каждый ряд.',fields:[
 pick('Правило для A','Прибавлять 4',['Прибавлять 4','Прибавлять 3','Удваивать'],'7+4=11, два шага от 11 дают 19.'),
 f('Третий член A',15,'11+4=15.'),f('Пятый член A',23,'19+4=23.'),
 pick('Правило для B','Удваивать',['Прибавлять 6','Удваивать','Прибавлять 3'],'3·2=6 и два удвоения дают 24.'),
 f('Третий член B',12,'6·2=12.')],pic:plot(['7, 11, 15, 19, 23','3, 6, 12, 24']),done:'Правило проверено на каждом переходе.'},
 {name:'№14 · придумать ряд',custom:true,text:'Задай начало и одно правило. Построй следующие три натуральных числа.'}
],(a,e)=>{
 e('ntText').textContent=a.text;e('ntPic').replaceChildren();
 e('ntFields').innerHTML=N('snA','Первый член',3,1,30)+S('snMode','Своё правило',['Прибавлять','Умножать'])+N('snB','На сколько / во сколько раз',4,2,8)+F('sn1','Второй член')+F('sn2','Третий член')+F('sn3','Четвёртый член');
 function check(){const a=integer(e,'snA'),b=integer(e,'snB'),m=e('snMode').value;
  if(!(a>=1&&a<=30&&b>=2&&b<=8&&m)){stat(e,'Задай натуральное начало от 1 до 30, выбери правило и число от 2 до 8.',false);return;}
  const row=[a];for(let i=1;i<=3;i++){row.push(m==='Прибавлять'?row[i-1]+b:row[i-1]*b);if(integer(e,'sn'+i)!==row[i]){stat(e,'Проверь переход №'+i+': примени своё правило к предыдущему члену.',false);return;}}
  e('ntPic').innerHTML=cards([row.join(', ')]);stat(e,'Верно. Твой ряд: '+row.join(', ')+'.',true);
 }
 e('ntCheck').onclick=check;hook(e,'ntFields',()=>{e('ntPic').replaceChildren();stat(e,'Ряд изменён. Перепроверь переходы.');},check);stat(e,'Построй собственную закономерность.');
});
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="24"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,n)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(n)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 440 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
const eqv=(e,id,v)=>eq(parse(e(id).value),parse(v));
const bars=(vals)=>{const mx=Math.max(...vals.map(x=>x[1]));return box(vals.map(([s,v],j)=>`<rect x="105" y="${10+j*43}" width="${260*v/mx}" height="28" rx="3" fill="${j?'#9edbd6':'#efa4a3'}"/>`+T(52,30+j*43,s)+T(117+260*v/mx,30+j*43,v)).join(''),18+vals.length*43);};
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
function mount(h,rows,custom){
 const e=E(h);let a;
 h.innerHTML=S('naMode','Печатный номер',rows.map(x=>x.name))+'<h3 id="naText"></h3><div class="frac-form" id="naFields"></div><div id="naPic"></div><button id="naCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function setup(){
  if(!e('naMode').value)e('naMode').selectedIndex=1;a=rows[e('naMode').selectedIndex-1];
  e('naText').textContent=a.text;e('naPic').replaceChildren();
  if(a.custom){custom(a,e);return;}
  e('naFields').innerHTML=a.fields.map(([l,_,o],j)=>o?S('na'+j,l,o):F('na'+j,l)).join('');
  e('naPic').innerHTML=a.pic?.(false)||'';
  hook(e,'naFields',()=>{e('naPic').innerHTML=a.pic?.(false)||'';stat(e,'Ввод изменён. Проверь заново.');},check);
  e('naCheck').onclick=check;stat(e,'Сначала предскажи и объясни порядок.');
 }
 function check(){for(const [j,[l,v,o,h]] of a.fields.entries()){try{if(o?e('na'+j).value!==v:!eqv(e,'na'+j,v)){stat(e,h,false);return;}}catch(x){stat(e,x.message,false);return;}}e('naPic').innerHTML=a.pic?.(true)||'';stat(e,'Верно. '+a.done,true);}
 e('naMode').onchange=setup;setup();
}
M.ratioLab96=h=>mount(h,[
 {name:'№4 · чтение отношения',text:'В наборе 8 красных и 12 синих фишек. Сначала фишки первого цвета к фишкам второго.',fields:[
 pick('Чтение','Восемь к двенадцати',['Восемь к двенадцати','Двенадцать к восьми','Восемь плюс двенадцать'],'В названном порядке сначала красные.'),
 f('Первый член несократимого отношения',2,'Сокращай оба числа на 4.'),f('Второй член несократимого отношения',3,'Сокращай оба числа на 4.')],pic:()=>bars([['Красные',8],['Синие',12]]),done:'8:12 = 2:3. При чтении порядок сохранён.'},
 {name:'№5 · обратное отношение',text:'8 красных и 12 синих. Найди отношение синих к красным и объясни смысл.',fields:[
 pick('Обратное к 8:12','12:8',['8:12','12:8','20:8'],'Переставь члены, не прибавляй объекты.'),
 f('Число синих на одну красную','3/2','Раздели 12 на 8 и запиши точный результат.')],pic:()=>bars([['Синие',12],['Красные',8]]),done:'12:8 = 3:2, то есть на одну красную в среднем 1,5 синих.'},
 {name:'№6 · составление пропорции',text:'Смесь 2 стакана красителя на 3 стакана воды. Во втором сосуде 6 стаканов красителя. Сколько воды для той же смеси?',fields:[
 pick('Что такое пропорция?','Равенство двух отношений',['Сумма двух чисел','Равенство двух отношений','Произведение двух процентов'],'Смысл в одинаковости отношений частей.'),
 f('Стаканов воды',9,'Первую пару умножили на 3, вторая часть тоже умножается на 3.'),
 pick('Запись пропорции','2:3=6:9',['2:3=9:6','2:3=6:9','2:6=9:3'],'Сравни один и тот же порядок: краситель к воде.')],pic:s=>s?bars([['Вода 1',3],['Вода 2',9]]):'',done:'Соотношение сохранено: 2:3=6:9.'},
 {name:'№7 · крайние и средние',text:'2:3=10:x. Прочитай пропорцию и примени основное свойство.',fields:[
 pick('Крайние члены','2 и x',['2 и x','3 и 10','2 и 10'],'Запись имеет четыре позиции: крайние — первая и последняя.'),
 f('Произведение средних',30,'3·10=30.'),
 f('x',15,'Из 2x=30 раздели на 2.'),
 pick('Чтение','Два так относится к трём, как десять к x',['Два так относится к трём, как десять к x','Два плюс три равно десять плюс x'],'Читаем именно равенство отношений.')],pic:s=>s?bars([['2·15',30],['3·10',30]]):'',done:'Произведения крайних и средних равны 30.'}
]);
const table=(two)=>'<table style="width:100%;margin:.75rem 0;text-align:center"><tbody>'+two.map(x=>'<tr>'+x.map(s=>'<td style="padding:.35rem;border:1px solid #8caeb9">'+safe(s)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
M.jointRate96=h=>mount(h,[
 {name:'№8 · прямая',text:'Одна тетрадь стоит 120 ₸, пять тетрадей стоят 600 ₸. Что будет с ценой покупки, если изменить число тетрадей?',custom:1},
 {name:'№9 · обратная',text:'На работу нужно 24 машино-минуты. Машины одинаковые и работают одновременно. Что будет со временем при смене числа машин?',custom:2}
],(a,e)=>{
 const straight=a.custom===1;
 e('naFields').innerHTML=(straight?N('raCount','Число тетрадей',9,1,20):S('raCount','Число машин: целые минуты',['1','2','3','4','6','8','12']))+
 S('raKind','Вид зависимости',['Прямая','Обратная'])+F('raCost',straight?'Стоимость в тенге':'Время в минутах')+
 F('raBack',straight?'Стоимость одной тетради после проверки':'Машино-минуты при обратной проверке');
 if(!straight)e('raCount').value='6';
 const val=()=>Number(e('raCount').value),valid=x=>Number.isInteger(x)&&x>=1&&x<=(straight?20:12);
 function draw(ok){const x=val();e('naPic').innerHTML=valid(x)?table(straight?[['Число тетрадей','1','5',String(x)],['Стоимость, ₸','120','600',ok?String(120*x):'?']]:[['Число машин','3','4',String(x)],['Время, мин','8','6',ok?String(24/x):'?']]):'';}
 function check(){const x=val();if(!valid(x)){stat(e,'Укажи допустимое количество.',false);return;}
  if(e('raKind').value!==(straight?'Прямая':'Обратная')){stat(e,straight?'При удвоении числа тетрадей удваивается стоимость.':'При удвоении машин время уменьшается вдвое.',false);return;}
  try{
   if(!eqv(e,'raCost',straight?120*x:24/x)){stat(e,straight?'Умножь цену 120 на выбранное число.':'Подели 24 на число машин.',false);return;}
   if(!eqv(e,'raBack',straight?120:24)){stat(e,straight?'Раздели стоимость на количество: цена одной тетради постоянна.':'Умножь число машин на минуты: получается 24.',false);return;}
  }catch(err){stat(e,err.message,false);return;}
  draw(true);stat(e,straight?'Верно. Цена каждой тетради 120 ₸.':'Верно. Объём работы 24 машино-минуты.',true);
 }
 e('naCheck').onclick=check;hook(e,'naFields',()=>{draw(false);stat(e,'Данные изменились. Введи новый прогноз.');},check);draw(false);stat(e,'Заполни пропуск и проверь постоянную величину.');
});
M.mapScale96=h=>mount(h,[
 {name:'№13 · смысл масштаба',text:'План 1:200. Сравни 1 см на плане с реальной длиной в сантиметрах и метрах.',fields:[
 f('Реальных сантиметров в 1 см плана',200,'В правой части масштаба — столько же единиц, сколько в левой, то есть сантиметры.'),
 f('Реальных метров в 1 см плана',2,'В 1 м — 100 см.'),
 pick('Вид масштаба','Уменьшение',['Увеличение','Уменьшение'],'Один сантиметр плана представляет 200 сантиметров в действительности.')],pic:s=>s?box(T(220,42,'1 см на плане ↔ 200 см = 2 м в действительности'),67):'',done:'Масштаб 1:200: 1 см на плане = 200 см = 2 м в действительности.'},
 {name:'№14 · измерение на карте',text:'Масштаб 1:2000. Отметь на схеме длину 4 см и вычисли расстояние в метрах.',custom:1},
 {name:'№14 · построение отрезка плана',text:'Масштаб 1:200. Реальный коридор 12 м. Вычисли и отметь длину плана.',custom:2}
],(a,e)=>{
 let k=0;
 e('naFields').innerHTML='<div><button id="msL" type="button">Уменьшить на 1 см</button> <button id="msR" type="button">Увеличить на 1 см</button></div>'+F('msAns',a.custom===1?'Расстояние в метрах':'Длина на плане в сантиметрах');
 function draw(){
  const X=i=>37+44*i;
  e('naPic').innerHTML=box('<path d="M37 49H402" stroke="#225873" stroke-width="2"/>'+Array.from({length:9},(_,i)=>`<path d="M${X(i)} 44v15" stroke="#225873"/>`+T(X(i),77,i)).join('')+`<path d="M37 43H${X(k)}" stroke="#087b67" stroke-width="6"/>`+T(223,24,'Сантиметры на условном плане'),94);
 }
 function change(d){k=Math.max(0,Math.min(8,k+d));draw();stat(e,'Отрезок изменился. Проверь новый прогноз.');}
 function check(){const t=a.custom===1?4:6;
  if(k!==t){stat(e,a.custom===1?'Отметь ровно 4 см.':'12 м=1200 см, раздели 1200 на 200.',false);return;}
  try{if(!eqv(e,'msAns',a.custom===1?80:6)){stat(e,a.custom===1?'4·2000 см=8000 см; переведи в метры.':'1200 см : 200 = 6 см.',false);return;}}
  catch(x){stat(e,x.message,false);return;}
  stat(e,a.custom===1?'Верно: 4 см на плане соответствуют 80 м.':'Верно: 12 м соответствуют 6 см на плане.',true);
 }
 e('msL').onclick=()=>change(-1);e('msR').onclick=()=>change(1);
 for(const id of ['msL','msR'])e(id).onkeydown=x=>{if(['ArrowLeft','ArrowRight'].includes(x.key)){x.preventDefault();change(x.key==='ArrowLeft'?-1:1);}};
 e('msAns').oninput=()=>stat(e,'Ответ изменился. Проверь заново.');e('naCheck').onclick=check;draw();stat(e,'Сначала отметь длину, затем проверь единицы.');
});
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="24"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v));
const f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 440 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
function grid(rows){
 return '<table style="margin:.65rem 0;text-align:center;width:100%"><tbody>'+rows.map(x=>'<tr>'+x.map(s=>'<td style="padding:.35rem;border:1px solid #88a7b8">'+safe(s)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function lesson(h,rows,custom){
 const e=E(h);let a;
 h.innerHTML=S('nvMode','Печатный номер',rows.map(x=>x.name))+'<h3 id="nvText"></h3><div id="nvPic"></div><div class="frac-form" id="nvFields"></div><button id="nvCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function reset(){
  if(!e('nvMode').value)e('nvMode').selectedIndex=1;a=rows[e('nvMode').selectedIndex-1];e('nvText').textContent=a.text;e('nvPic').replaceChildren();
  if(a.custom){custom(a,e);return;}
  e('nvFields').innerHTML=a.fields.map(([l,_,opts],i)=>opts?S('nv'+i,l,opts):F('nv'+i,l)).join('');e('nvPic').innerHTML=a.pic?.(false)||'';
  hook(e,'nvFields',()=>{e('nvPic').innerHTML=a.pic?.(false)||'';stat(e,'Ответ изменён. Проверь снова.');},check);
  e('nvCheck').onclick=check;stat(e,'Сначала предскажи результат.');
 }
 function check(){
  for(const [i,[l,v,o,h]] of a.fields.entries()){try{if(o?e('nv'+i).value!==v:!eqv(e,'nv'+i,v)){stat(e,h,false);return;}}catch(x){stat(e,x.message,false);return;}}
  e('nvPic').innerHTML=a.pic?.(true)||'';stat(e,'Верно. '+a.done,true);
 }
 e('nvMode').onchange=reset;reset();
}
M.reviewStart97=h=>lesson(h,[
 {name:'№1 · сокращение и десятичные дроби',text:'Сократи 12/18. Затем вычисли 4,6+0,75 и проверь разностью 5,35−4,6.',fields:[
 f('Общий делитель',6,'Наибольший общий делитель 12 и 18 — 6.'),
 f('Числитель сокращённой дроби',2,'12:6=2.'),f('Знаменатель сокращённой дроби',3,'18:6=3.'),
 f('Сумма',5.35,'Запиши 4,60+0,75. Выравняй запятые.'),
 f('Обратная разность',.75,'5,35−4,60=0,75.')],
 pic:s=>grid([['Число','Единицы','Десятые','Сотые'],['4,60','4','6','0'],['0,75','0','7','5'],['Сумма',...(s?['5','3','5']:['?','?','?'])]]),
 done:'12/18=2/3, а проверка разностью возвращает 0,75.'},
 {name:'№2 · проценты и уравнение',text:'Из 800 листов использовали 15%. Найди расход и реши уравнение x+120=800 для остатка.',fields:[
 f('Расход, листов',120,'800·15/100=120.'),
 pick('Обратное действие','800−120',['800+120','800−120','800:120'],'Вычиcли неизвестное слагаемое как разность.'),
 f('Остаток x',680,'800−120=680.'),f('Проверка: x+120',800,'Подставь x и проверь целое.')],
 pic:s=>grid([['Целое','Расход','Остаток'],['800','15%',s?'680':'?']]),
 done:'Расход 120; остаток 680; их сумма равна 800.'}
]);
M.portion97=h=>lesson(h,[
 {name:'№11 · деление прямо',text:'Раздели общую величину в заданном отношении.',custom:'direct'},
 {name:'№12 · деление обратно',text:'Раздели величину на части, обратно пропорциональные двум числам.',custom:'inverse'},
 {name:'№15 · сравнить два случая',text:'Для того же целого сравни прямые и обратные части. Проверь оба разложения.',custom:'both'}
],(a,e)=>{
 const m=a.custom;
 e('nvFields').innerHTML=N('dtN','Общая величина',420,6,2000)+N('dtA','Число для первой части',2,1,9)+N('dtB','Число для второй части',5,1,9)+
 (m!=='inverse'?F('dtX','Прямая первая часть')+F('dtY','Прямая вторая часть'):'')+
 (m!=='direct'?F('diX','Обратная первая часть')+F('diY','Обратная вторая часть'):'');
 const read=()=>['dtN','dtA','dtB'].map(z=>e(z).valueAsNumber);
 function draw(show=false){
  const [n,x,y]=read();if(![n,x,y].every(Number.isInteger)||n<6||n>2000||x<1||x>9||y<1||y>9){e('nvPic').replaceChildren();return;}
  const pair=(a,b,j)=>{const p=350*a/(a+b),top=20+70*j;return `<rect x="40" y="${top}" width="${p}" height="31" fill="#9edbcf" stroke="#286278"/><rect x="${40+p}" y="${top}" width="${350-p}" height="31" fill="#dfd5f1" stroke="#286278"/>`+T(220,top+52,show?(j===0&&m!=='inverse'?'Прямо: ':'Обратно: ')+a+':'+b:'Целое: '+n);};
  e('nvPic').innerHTML=box((m!=='inverse'?pair(x,y,0):'')+(m!=='direct'?pair(y,x,m==='both'?1:0):''),m==='both'?150:84);
 }
 function check(){
  const [n,x,y]=read();if(![n,x,y].every(Number.isInteger)||n<6||n>2000||Math.min(x,y)<1||Math.max(x,y)>9){stat(e,'Введи целое от 6 до 2000 и оба коэффициента от 1 до 9.',false);return;}
  const d=x+y,ratEq=(k,n)=>eq(parse(e(k).value),rat(BigInt(n),BigInt(d)));
  try{
   if(m!=='inverse'&&(!ratEq('dtX',n*x)||!ratEq('dtY',n*y))){stat(e,'В прямом делении целое раздели на сумму долей, затем умножь на соответствующую долю.',false);return;}
   if(m!=='direct'&&(!ratEq('diX',n*y)||!ratEq('diY',n*x))){stat(e,'В обратном делении отношение 1/a:1/b равно b:a. В первой части используй второе число.',false);return;}
  }catch(err){stat(e,err.message,false);return;}
  draw(true);stat(e,'Верно. Части складываются в '+n+'. '+(m==='direct'?'Прямое отношение сохранено.':'Произведения обратных частей на исходные коэффициенты равны.'),true);
 }
 e('nvCheck').onclick=check;hook(e,'nvFields',()=>{draw(false);stat(e,'Данные изменились. Проверь заново.');},check);draw();stat(e,'Сохраняй порядок при переходе к обратным числам.');
});
M.percentProp97=h=>lesson(h,[
 {name:'№10 · прямая и обратная задачи',text:'6 одинаковых блокнотов стоят 720 ₸. 3 одинаковые машины выполняют заказ за 8 минут. Сравни зависимости и найди цену 9 блокнотов и время 6 машин.',fields:[
 pick('Связь стоимости и числа блокнотов','Прямая',['Прямая','Обратная'],'Цена одного блокнота постоянна.'),
 f('Стоимость 9 блокнотов, ₸',1080,'720:6·9=1080.'),
 pick('Связь времени и числа машин','Обратная',['Прямая','Обратная'],'Заказ один и тот же, произведение постоянно.'),
 f('Время 6 машин, мин',4,'3·8=6·4.'),
 f('25% от стоимости 6 блокнотов, ₸',180,'Возьми четверть от 720, не от 1080.')],
 pic:s=>grid([['Условие','Значение','Прогноз'],['3 машины','8 мин','6 машин: '+(s?'4 мин':'?')],['6 блокнотов','720 ₸','9 блокнотов: '+(s?'1080 ₸':'?')]]),done:'Прямая и обратная зависимости проверены разными инвариантами; 25% от 720 ₸ = 180 ₸.'},
 {name:'№16 · найти процентную часть',text:'Скидка 15% на куртку за 3600 ₸. Восстанови пропорцию и найди новую цену.',fields:[
 f('База 100%, ₸',3600,'База — цена до скидки.'),
 pick('Пропорция','x/3600=15/100',['x/3600=100/15','x/3600=15/100','x/15=100/3600'],'Сравни часть с целым в обоих отношениях.'),
 f('Скидка, ₸',540,'3600·15/100=540.'),f('Цена после скидки, ₸',3060,'Вычти скидку из 3600.')],
 pic:s=>grid([['100%','15%','85%'],['3600 ₸',s?'540 ₸':'?',s?'3060 ₸':'?']]),done:'3600−540=3060; 540/3600=15/100.'},
 {name:'№17 · две базы',text:'Цена сначала выросла с 4000 до 5000 ₸, затем вернулась. Найди процент изменения в обе стороны.',fields:[
 f('База первого сравнения',4000,'Сначала базой была цена 4000.'),
 f('Процент повышения',25,'Разницу 1000 дели на 4000, умножай на 100.'),
 f('База обратного сравнения',5000,'Для второго сравнения первая цена 5000.'),
 f('Процент снижения',20,'Разницу 1000 дели на 5000, умножай на 100.')],
 pic:s=>grid([['База','Изменение','Процент'],['4000 ₸','+1000 ₸',s?'25%':'?'],['5000 ₸','−1000 ₸',s?'20%':'?']]),done:'Базы разные: 25% от 4000 и 20% от 5000 — оба раза 1000 ₸.'}
]);
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="25"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v));
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
M.circleRoll98=h=>{
 const e=E(h),mode=['№18 · полный оборот','№19 · длина обода','№20 · площадь круга','№22 · длина и площадь'];
 const u=['см','см²','см³'];
 h.innerHTML=S('crMode','Действие',mode)+'<p id="crTask"></p><div id="crData" class="frac-form"></div><div id="crPic"></div><div id="crFields" class="frac-form"></div><button type="button" id="crCheck">Проверить прогноз</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('crMode').selectedIndex-1),a=()=>e('crSize')?.valueAsNumber,valid=v=>Number.isInteger(v)&&v>=1&&v<=24;
 let p=0;
 function draw(){
  const i=ix(),size=a();if(!valid(size)){e('crPic').replaceChildren();return;}
  if(i===0){
   const d=103,R=d/2,x0=56,L=Math.PI*d,y=94,C=x0+L*p/100,t=2*Math.PI*p/100;
   const g=`<path d="M25 145.5H422" stroke="#345b73" stroke-width="2"/><path d="M${x0} 145.5H${C}" stroke="#087968" stroke-width="5"/><circle cx="${C}" cy="${y}" r="${R}" stroke="#1d6178" stroke-width="2" fill="#dcefe9"/><circle cx="${C-R*Math.sin(t)}" cy="${y+R*Math.cos(t)}" r="5" fill="#a75231"/>`;
   const ticks=Array.from({length:4},(_,k)=>`<path d="M${x0+k*d} 145v12" stroke="#28546b"/>`+T(x0+k*d,174,k===0?'0':k===1?'d':k+'d')).join('');
   e('crPic').innerHTML=box(g+ticks+T(220,199,'Прокатили '+p+'% оборота; d = '+size+' см'),215);return;
  }
  const r=i===1?size/2:size,R=58+r*1.7,depth=120,C=225;
  const circle=`<circle cx="${C}" cy="${depth}" r="${R}" fill="${i===1?'#fff':'#ccece6'}" stroke="#0a766e" stroke-width="${i===1?5:2.5}"/><path d="M${C-R} ${depth}H${C+R}" stroke="#426582" stroke-width="2" stroke-dasharray="5 4"/>`;
  e('crPic').innerHTML=box(circle+T(C,depth-8,'Диаметр '+2*r+' см')+T(C,depth+26,'Радиус '+r+' см'),246);
 }
 function reset(){
  if(!e('crMode').value)e('crMode').selectedIndex=1;const i=ix();p=0;
  e('crTask').textContent=['Прокати обод на полный оборот. Измерение показывает путь в диаметрах. Предскажи результат.','Дан диаметр. Найди длину обода точно.','Дан радиус. Найди площадь закрашенного круга.','Для того же радиуса вычисли и длину, и площадь.'][i];
  e('crData').innerHTML=N('crSize',i<=1?'Диаметр, см':'Радиус, см',i<=1?10:5,1,24)+(i===0?'<label>Доля оборота, % <input type="range" id="crSlider" min="0" max="100" step="5" value="0"></label> <button id="crFull" type="button">Полный оборот</button>':'');
  e('crFields').innerHTML=i===0?S('crRatio','C/d',['π','2π','1/π'])+F('crBetween','Скольких целых диаметров достигнет путь, но не следующего?'):(i!==2?F('crLen','Коэффициент при π в длине')+S('crLu','Единица длины',u):'')+(i>=2?F('crArea','Коэффициент при π в площади')+S('crAu','Единица площади',u):'');
  if(i===0){e('crSlider').oninput=()=>{p=e('crSlider').valueAsNumber;draw();stat(e,'Положение изменено.');};e('crFull').onclick=()=>{p=100;e('crSlider').value=100;draw();stat(e,'Сравни конец следа с третьим диаметром.');};}
  e('crSize').oninput=()=>{draw();stat(e,'Размер изменился. Проверь заново.');};
  hook(e,'crFields',()=>stat(e,'Прогноз изменился. Проверь заново.'),check);e('crCheck').onclick=check;draw();stat(e,'Не перепутай диаметр и радиус.');
 }
 function check(){
  const i=ix(),s=a();if(!valid(s)){stat(e,'Выбери натуральное число от 1 до 24.',false);return;}
  try{
   if(i===0){
    if(e('crRatio').value!=='π'||!eqv(e,'crBetween',3)){stat(e,'Полный оборот длиннее трёх диаметров и короче четырёх. Отношение длины обода к диаметру равно π.',false);return;}
    p=100;e('crSlider').value=100;draw();stat(e,'Верно. C/d=π≈3,14, поэтому след чуть длиннее 3d.',true);return;
   }
   if(i!==2&&(!eqv(e,'crLen',i===1?s:2*s)||e('crLu').value!=='см')){stat(e,'Длина C=πd=2πr, единица — сантиметры.',false);return;}
   if(i>=2&&(!eqv(e,'crArea',s*s)||e('crAu').value!=='см²')){stat(e,'Площадь S=πr², единица — квадратные сантиметры.',false);return;}
  }catch(err){stat(e,err.message,false);return;}
  stat(e,'Верно. '+(i===1?'C='+s+'π см.':i===2?'S='+s*s+'π см².':'C='+2*s+'π см, S='+s*s+'π см².'),true);
 }
 e('crMode').onchange=reset;reset();
};
M.sphereShell98=h=>{
 const e=E(h),kinds=['Внутри шара','На сфере и в шаре','Вне шара и сферы'],opts=['Да','Нет'];
 h.innerHTML='<div id="ssSetup" class="frac-form">'+N('ssR','Радиус R',5,1,12)+N('ssD','Расстояние до центра',3,0,15)+'</div><div id="ssPic"></div><div id="ssFields" class="frac-form">'+S('ssClass','Положение',kinds)+S('ssSph','Точка на сфере?',opts)+S('ssBall','Точка принадлежит шару?',opts)+'</div><button id="ssCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const v=()=>['ssR','ssD'].map(x=>e(x).valueAsNumber),valid=([r,d])=>Number.isInteger(r)&&Number.isInteger(d)&&r>=1&&r<=12&&d>=0&&d<=15;
 function draw(s=false){const z=v();if(!valid(z)){e('ssPic').replaceChildren();return;}const [r,d]=z,k=Math.min(100/r,187/Math.max(d,1)),C=207,Y=126,rr=k*r,x=C+k*d;
 e('ssPic').innerHTML=box(`<circle cx="${C}" cy="${Y}" r="${rr}" fill="${s?'#d4efe9':'#f0f7f7'}" stroke="#146879" stroke-width="2.5"/><ellipse cx="${C}" cy="${Y}" rx="${rr}" ry="${rr/3}" fill="none" stroke="#739da7" stroke-dasharray="6 4"/><path d="M${C} ${Y}H${x}" stroke="#325d74"/><circle cx="${C}" cy="${Y}" r="4" fill="#235e71"/><circle cx="${x}" cy="${Y}" r="5" fill="#a64e27"/>`+T(C,145,'O')+T(x+6,Y-10,'P')+T(C,246,'R = '+r+'; OP = '+d),258);}
 function check(){const z=v();if(!valid(z)){stat(e,'Радиус от 1 до 12, расстояние от 0 до 15. Используй целые числа.',false);return;}const [r,d]=z,k=d===r?1:d>r?2:0;
 if(e('ssClass').value!==kinds[k]||e('ssSph').value!==opts[d===r?0:1]||e('ssBall').value!==opts[d<=r?0:1]){stat(e,'Сфера: только OP=R. Шар: OP≤R, граница тоже входит.',false);return;}
 draw(true);stat(e,'Верно. Точка P '+kinds[k].toLowerCase()+'.',true);
 }
 for(const i of ['ssSetup','ssFields'])hook(e,i,()=>{draw(false);stat(e,'Ответ изменён. Сравни радиус и расстояние.');},check);e('ssCheck').onclick=check;draw();stat(e,'Сравни расстояние до центра с радиусом.');
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="22"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v)),f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="14">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Координатная прямая или схема множеств">${g}</svg></div>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const graph=(points=[],move=null,half=false)=>{const min=-6,max=6,s=29,X=n=>224+n*s;
 let g='<path d="M39 72H413l-9-5m9 5-9 5" fill="none" stroke="#2f586d" stroke-width="2"/>';
 for(let n=min;n<=max;n+=half?.5:1)g+=`<path d="M${X(n)} ${Number.isInteger(n)?63:67}V${Number.isInteger(n)?82:77}" stroke="#2f586d"/>`+(Number.isInteger(n)?T(X(n),103,n):'');
 if(move){const [a,b,text]=move,k=Math.sign(b-a)||1,x0=X(a),x1=X(b);g+=`<path d="M${x0} 49H${x1}l${-k*7} -5m${k*7} 5l${-k*7} 5" stroke="#9d4f34" fill="none" stroke-width="2.3"/>`+T((x0+x1)/2,36,text);}
 for(const [p,label,y] of points)g+=`<circle cx="${X(p)}" cy="72" r="5" fill="#098272"/>`+T(X(p),y||55,label);
 return box(g,120);
};
function lesson(h,rows,custom){
 const e=E(h);let a;
 h.innerHTML=S('rrMode','Действие',rows.map(x=>x.name))+'<h3 id="rrText"></h3><div id="rrPic"></div><div class="frac-form" id="rrFields"></div><button id="rrCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function setup(){if(!e('rrMode').value)e('rrMode').selectedIndex=1;a=rows[e('rrMode').selectedIndex-1];e('rrText').textContent=a.text;
 if(a.custom){custom(a,e);return;}
 e('rrPic').innerHTML=a.pic?.(false)||'';e('rrFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('rr'+i,l,o):F('rr'+i,l)).join('');
 const check=()=>{for(const [i,[l,v,o,h]] of a.fields.entries()){
  try{if(o?e('rr'+i).value!==v:!eqv(e,'rr'+i,v)){stat(e,h,false);return;}}
  catch(x){stat(e,x.message,false);return;}}
  e('rrPic').innerHTML=a.pic?.(true)||'';stat(e,'Верно. '+a.done,true);
 };
 hook(e,'rrFields',()=>{e('rrPic').innerHTML=a.pic?.(false)||'';stat(e,'Ввод изменён. Проверь заново.');},check);e('rrCheck').onclick=check;stat(e,'Предскажи ответ и проверь.');
 }
 e('rrMode').onchange=setup;setup();
}
M.signedRay99=h=>lesson(h,[
 {name:'№24 · прямая и противоположные',text:'Настрой прямую и отметь точку, противоположную +3.',custom:1},
 {name:'№25 · целые в ситуации',text:'На разные дни записали «на 5 °C ниже нуля», «4 м выше отметки», «на уровне поверхности». Запиши числа.',fields:[
 f('Температура, °C',-5,'Ниже нуля означает отрицательное число.'),
 f('Высота, м',4,'Выше отметки 0 означает положительное число.'),
 f('На уровне отсчёта',0,'Начало отсчёта обозначают нулём.')],pic:s=>graph(s?[[-5,'t'],[4,'h'],[0,'O']]:[]),done:'−5, +4, 0 — целые числа.'},
 {name:'№26 · рациональная отметка',text:'Настрой шаг 1/2 и отметь −3/2. Запиши эквивалентную десятичную запись.',custom:2},
 {name:'№30 · сравнение на прямой',text:'Сравни −3 и −1, затем −3/2 и −1/2. Для второй пары объясни ответ по положению.',fields:[
 pick('−3 … −1','<',['<','>','='],'−3 левее −1.'),
 pick('−3/2 … −1/2','<',['<','>','='],'−1,5 левее −0,5.'),
 pick('Почему?','Слева число меньше',['Слева число меньше','Больше модуль — больше и число','Знак не важен'],'Порядок задаёт ось, а не сравнение модулей.')],pic:s=>graph(s?[[-1.5,'A'],[-.5,'B']]:[],null,true),done:'Отрицательные числа с большим модулем левее.'}
],(a,e)=>{
 const step=a.custom===1?1:.5,target=a.custom===1?-3:-1.5;let position=0,ready=false;
 e('rrFields').innerHTML=S('rkZero','Начало отсчёта',['0','1','−1'])+S('rkStep','Шаг сетки',['1','1/2','2'])+S('rkDir','Возрастание',['Вправо','Влево'])+
 '<button type="button" id="rkBuild">Построить прямую</button><div><button id="rkL" type="button">Шаг влево</button> <button id="rkR" type="button">Шаг вправо</button></div>'+(a.custom===2?F('rkDecimal','Десятичная запись'):'');
 function draw(){e('rrPic').innerHTML=ready?graph([[position,'P']],null,step===.5):'';}
 function reset(){ready=false;position=0;draw();stat(e,'Настройки изменены. Построй прямую заново.');}
 function move(s){if(!ready){stat(e,'Сначала построй координатную прямую.',false);return;}position=Math.max(-6,Math.min(6,position+step*s));draw();stat(e,'Точка передвинута. Проверь её положение.');}
 for(const id of ['rkZero','rkStep','rkDir'])e(id).oninput=reset;
 e('rkBuild').onclick=()=>{
  if(e('rkZero').value!=='0'||e('rkStep').value!==(step===1?'1':'1/2')||e('rkDir').value!=='Вправо'){stat(e,'Начало 0, возрастание вправо, нужный шаг '+(step===1?'1':'1/2')+'.',false);return;}
  ready=true;position=0;draw();stat(e,'Прямая построена. Выбери шаги до нужной точки.');
 };
 e('rkL').onclick=()=>move(-1);e('rkR').onclick=()=>move(1);
 for(const id of ['rkL','rkR'])e(id).onkeydown=k=>{if(['ArrowLeft','ArrowRight'].includes(k.key)){k.preventDefault();move(k.key==='ArrowLeft'?-1:1);}};
 e('rrCheck').onclick=()=>{
  if(!ready||position!==target){stat(e,'Нужная точка слева от нуля на расстоянии '+Math.abs(target)+'.',false);return;}
  try{if(a.custom===2&&!eqv(e,'rkDecimal','-3/2')){stat(e,'−3/2 = −1,5.',false);return;}}catch(err){stat(e,err.message,false);return;}
  stat(e,'Верно. '+(a.custom===1?'−3 противоположно +3.':'−3/2 и −1,5 отмечают одну точку.'),true);
 };
 if(a.custom===2)e('rkDecimal').oninput=()=>stat(e,'Ответ изменён. Проверь заново.');
 draw();stat(e,'Сначала задай начало, шаг и направление.');
});
M.rationalSets99=h=>{
 const e=E(h),a=[['5',0],['−3',1],['0',1],['1/2',2],['−2,5',2],['√2',3]];
 const region=['N','В Z, но не в N','В Q, но не в Z','Вне Q'];
 h.innerHTML='<p>N — положительные натуральные, Z — целые, Q — рациональные. Выбери наименьшую подходящую область.</p><div id="rsFig"></div><div id="rsFields" class="frac-form">'+a.map(([s],i)=>S('rs'+i,'Число '+s,region)).join('')+'</div><button id="rsCheck" type="button">Проверить схему</button><p id="modelOut" role="status" class="status"></p>';
 function draw(ok){const p=[[200,116],[267,92],[118,140],[365,52]],ann=['5','−3, 0','1/2; −2,5','√2'];
 e('rsFig').innerHTML=box('<ellipse cx="204" cy="100" rx="167" ry="86" fill="#dcebf6" stroke="#32637c"/><ellipse cx="218" cy="107" rx="113" ry="61" fill="#d7eced" stroke="#32637c"/><ellipse cx="206" cy="113" rx="54" ry="34" fill="#abdbca" stroke="#32637c"/>'+T(82,64,'Q')+T(149,81,'Z')+T(205,98,'N')+(ok?p.map((r,i)=>T(r[0],r[1],ann[i])).join(''):''),204);}
 function check(){for(const [i,[v,k]] of a.entries()){if(e('rs'+i).value!==region[k]){stat(e,'Перепроверь '+v+': каждое целое записывается дробью со знаменателем 1; не каждая рациональная дробь — целое.',false);return;}}
 draw(true);stat(e,'Верно. N вложено в Z, а Z вложено в Q.',true);}
 hook(e,'rsFields',()=>{draw(false);stat(e,'Схема изменена. Проверь снова.');},check);e('rsCheck').onclick=check;draw(false);stat(e,'Отбери наименьшую область для каждой карточки.');
};
M.absoluteDistance99=h=>lesson(h,[
 {name:'№28 · модуль числа',text:'Отметь точки −4, 0 и 3; предскажи расстояние каждой от нуля.',fields:[f('|−4|',4,'Длина четырёх шагов, не −4.'),f('|0|',0,'Нуль лежит в начале.'),f('|3|',3,'Три шага вправо, расстояние 3.')],pic:s=>graph(s?[[-4,'−4'],[0,'O'],[3,'3']]:[]),done:'Модуль — неотрицательное расстояние до нуля.'},
 {name:'№29 · расстояние',text:'A(−3) и B(2). Отдельно вычисли a−b, b−a и расстояние.',fields:[f('a−b',-5,'−3−2=−5.'),f('b−a',5,'2−(−3)=5.'),f('Расстояние',5,'Используй модуль разности.')],pic:s=>graph(s?[[-3,'A'],[2,'B']]:[],s?[-3,2,'5 единиц']:null),done:'Разность имеет знак; длина AB=5 в обоих направлениях.'}
]);
const movements=[
 ['№31 · сложение целых','−2+5',-2,5,3,'Вправо'],['№31 · вычитание целых','2−(−3)',2,3,5,'Вправо'],
 ['№32 · два отрицательных','−3/2+(−1/2)',-1.5,-.5,-2,'Влево'],
 ['№33 · разные знаки','−3/2+2',-1.5,2,.5,'Вправо'],['№33 · одинаковые знаки','1/2+3/2',.5,1.5,2,'Вправо'],
 ['№34 · вычитание отрицательного','−1/2−(−3/2)',-.5,1.5,1,'Вправо'],['№34 · вычитание положительного','1/2−3/2',.5,-1.5,-1,'Влево'],
 ['№35 · разность и расстояние','−5/2−(−1/2)',-2.5,.5,-2,'Вправо']
];
M.rationalMoves99=h=>lesson(h,movements.map(([name,text,a,b,r,d])=>({
 name,text:'Покажи на прямой: '+text+'.',
 fields:[f('Начальная точка',a,'Начни с первого числа.'),
  pick('Направление второго движения',d,['Влево','Вправо'],'Вычитание числа — прибавление противоположного.'),
  f('Длина шага',Math.abs(b),'Длина шага — модуль прибавляемого числа.'),
  f('Результат',r,'Пройди шаг из начальной точки в выбранном направлении.'),
  ...(name.startsWith('№35')?[f('Расстояние между исходными числами',2,'Найди модуль вычисленной разности.')]:[])],
 pic:s=>graph(s?[[a,'Старт'],[r,'Итог']]:[],s?[a,r,'Шаг '+Math.abs(b)]:null,true),
 done:'Старт '+a.toLocaleString('ru-RU')+', '+Math.abs(b).toLocaleString('ru-RU')+' '+d.toLowerCase()+', итог '+r.toLocaleString('ru-RU')+'.'+(name.startsWith('№35')?' Расстояние между исходными числами 2.':'')
})));
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="22"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v)),f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Геометрический чертёж">${g}</svg></div>`;
const L=(a,b,style='')=>`<path d="M${a}L${b}" stroke="#1d6278" stroke-width="2.4" fill="none" ${style}/>`;
const P=(a,n)=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="#087c70"/>`+T(a[0]-9,a[1]-9,n);
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const yes=['Да','Нет'];
function lesson(h,rows,custom){
 const e=E(h);let a;
 h.innerHTML=S('plMode','Действие',rows.map(x=>x.name))+'<h3 id="plText"></h3><div id="plFig"></div><div class="frac-form" id="plFields"></div><button id="plCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function reset(){if(!e('plMode').value)e('plMode').selectedIndex=1;a=rows[e('plMode').selectedIndex-1];e('plText').textContent=a.text;
  if(a.custom){custom(a,e);return;}
  e('plFig').innerHTML=a.pic(false);e('plFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('pl'+i,l,o):F('pl'+i,l)).join('');
  hook(e,'plFields',()=>{e('plFig').innerHTML=a.pic(false);stat(e,'Ответ изменён. Проверь снова.');},check);
  e('plCheck').onclick=check;stat(e,'Прочитай рисунок и сформулируй ответ.');
 }
 function check(){for(const [j,[_,v,o,why]] of a.fields.entries()){
  try{if(o?e('pl'+j).value!==v:!eqv(e,'pl'+j,v)){stat(e,why,false);return;}}
  catch(err){stat(e,err.message,false);return;}}
 e('plFig').innerHTML=a.pic(true);stat(e,'Верно. '+a.done,true);}
 e('plMode').onchange=reset;reset();
}
const A=[92,116],B=[202,116],C=[312,116],D=[202,42],E0=[290,164];
const base=()=>L([21,116],[423,116])+P(A,'A')+P(B,'B')+P(C,'C');
M.planarAxioms100=h=>lesson(h,[
 {name:'№1 · определения',text:'На рисунке есть A, B, C, D и E. Выдели нужные фигуры по определению.',fields:[
 pick('Фигура с двумя концами A и B','Отрезок AB',['Луч AB','Отрезок AB','Прямая AB'],'У отрезка есть ровно два конца.'),
 pick('Фигура из точки B вправо через C','Луч BC',['Луч BC','Отрезок BC','Угол CBD'],'Луч начинается в B и продолжается за C.'),
 pick('Фигура из двух лучей BA и BD','Угол ABD',['Треугольник ABD','Угол ABD','Прямая AD'],'Угол состоит из двух лучей с общим началом B.'),
 pick('Фигура из трёх отрезков AD, DC, CA','Треугольник ADC',['Треугольник ADC','Луч AD','Полуплоскость D'],'Три вершины не лежат на одной прямой.'),
 pick('Часть плоскости по одну сторону прямой AC','Полуплоскость',['Угол','Полуплоскость','Луч'],'Граница полуплоскости — прямая.')],
 pic:s=>box((s?'<path d="M20 12H425V116H20Z" fill="#e5f2ef"/>':'')+base()+L(A,D)+L(B,D)+L(C,D)+P(D,'D')+P(E0,'E')+T(378,100,'прямая AC'),198),
 done:'Луч продолжается в одном направлении, отрезок ограничен концами, угол — два луча, полуплоскость ограничена прямой.'},
 {name:'№2 · принадлежность и порядок',text:'По чертежу проверь, кто лежит между и кто на другой стороне. Прямая l проходит через A и C.',fields:[
 f('Число прямых через A и C',1,'Через две различные точки проходит ровно одна прямая.'),
 pick('Какая точка лежит между A и C?','B',['A','B','C','D'],'B лежит на той же прямой между концами.'),
 pick('По разные стороны l','D и E',['A и B','D и E','B и C'],'D выше, E ниже, A,B,C на самой прямой.')],pic:()=>box(base()+P(D,'D')+P(E0,'E')+T(397,98,'l'),200),
 done:'A, B и C принадлежат l; D и E лежат в разных полуплоскостях.'},
 {name:'№3 · аксиома и теорема',text:'«Вертикальные углы равны». Разверни фразу в условие и заключение, затем отличи аксиому.',fields:[
 pick('Условие теоремы','Углы вертикальные',['Углы вертикальные','Углы равны','Углы смежные'],'Известно положение углов, равенство надо доказать.'),
 pick('Заключение','Углы равны',['Углы вертикальные','Углы равны','Углы дополнительные'],'Равенство здесь вывод.'),
 pick('Что является аксиомой?','Через две разные точки проходит одна прямая',['Вертикальные углы равны','Через две разные точки проходит одна прямая','Любая пара углов равна'],'Аксиома принадлежности принимается без доказательства.')],
 pic:s=>box(L([73,45],[370,155])+L([73,160],[367,38])+P([220,100],'O')+(s?T(177,100,'α')+T(265,100,'β'):'')+T(220,183,'Две пересекающиеся прямые'),199),
 done:'Условие: углы вертикальные. Заключение: их меры равны.'}
]);
M.measureCongruence100=h=>lesson(h,[
 {name:'№4 · длина и угол',text:'На луче от A отложены AB=3 см и AC=7 см. Луч OD делит угол AOC на 20° и 35°. Прочитай меры.',fields:[
 f('BC, см',4,'B лежит между A и C, поэтому 7−3=4.'),
 f('Мера всего угла, °',55,'20+35=55.'),
 pick('Сколько точек на выбранном луче на расстоянии 7 см от A?','Одна',['Одна','Две','Бесконечно много'],'Луч задаёт одно направление; расстояние положительно.')],
 pic:s=>box(L([42,63],[405,63])+P([65,63],'A')+P([170,63],'B')+P([310,63],'C')+T(216,89,s?'3 см + 4 см = 7 см':'AB=3 см; AC=7 см')+L([80,199],[194,199])+L([80,199],[189,159])+L([80,199],[145,106])+P([80,199],'O')+T(210,181,'20°')+T(157,143,'35°'),222),
 done:'При откладывании существенны начальная точка и выбранная сторона. Меры соседних частей угла складываются.'},
 {name:'№5 · совмещение треугольников',custom:true,text:'Измени положение второго треугольника. Выясни, когда сохраняются длины и соответствие вершин.'}
],(a,e)=>{
 const pts=[[0,0],[105,0],[36,-69]],O=[70,193],V=[278,133];
 e('plFields').innerHTML=S('mvWay','Преобразование',['Перенос и поворот','Увеличение в 1,5 раза'])+N('mvA','Угол поворота, °',25,-60,60)+S('mvEqual','Равны ли?',yes)+S('mvMatch','Соответствие вершин',['A↔A′, B↔B′, C↔C′','A↔B′, B↔C′, C↔A′']);
 e('mvWay').selectedIndex=1;
 const draw=show=>{
  const k=e('mvWay').selectedIndex===2?1.5:1,t=e('mvA').valueAsNumber*Math.PI/180;
  if(!Number.isFinite(t)){e('plFig').replaceChildren();return;}
  const X=pts.map(([x,y])=>[x+O[0],y+O[1]]),W=pts.map(([x,y])=>[V[0]+k*(x*Math.cos(t)-y*Math.sin(t)),V[1]+k*(x*Math.sin(t)+y*Math.cos(t))]);
  const poly=(p,c)=>`<polygon points="${p.map(z=>z.join(',')).join(' ')}" fill="${c}" stroke="#286179" stroke-width="2"/>`;
  e('plFig').innerHTML=box(poly(X,'#cdebe3')+poly(W,'#e9dff2')+X.map((p,i)=>P(p,'ABC'[i])).join('')+W.map((p,i)=>P(p,'ABC'[i]+'′')).join('')+(show?T(223,260,k===1?'Соответствующие длины сохранены':'Масштаб изменил длины'):''),
  280);
 };
 function check(){
  const k=e('mvWay').selectedIndex===2;if(!Number.isFinite(e('mvA').valueAsNumber)||Math.abs(e('mvA').valueAsNumber)>60){stat(e,'Угол поворота от −60° до 60°.',false);return;}
  if(e('mvEqual').value!==yes[k?1:0]||e('mvMatch').selectedIndex!==1){stat(e,'Сравни соответствующие стороны A и A′, B и B′, C и C′. Поворот сохраняет длины, изменение масштаба нет.',false);return;}
  draw(true);stat(e,'Верно. '+(k?'Увеличенная фигура не равна исходной.':'Движение даёт равный треугольник. В заданной полуплоскости выбирают соответствующее положение вершины.'),true);
 }
 for(const x of e('plFields').querySelectorAll('input,select'))x.oninput=()=>{draw(false);stat(e,'Положение изменено. Проверь снова.');};e('plCheck').onclick=check;draw(false);stat(e,'Предскажи, какие преобразования сохраняют размеры.');
});
M.parallelAxiom100=h=>{
 const e=E(h),mode=['P вне l','P на l'];
 h.innerHTML='<div id="pxFields" class="frac-form">'+S('pxCase','Положение точки',mode)+N('pxAngle','Угол направления кандидата, °',25,-60,60)+F('pxCount','Сколько других параллельных через P?')+S('pxStatus','Кандидат параллелен l?',yes)+'</div><div id="pxFig"></div><button id="pxCheck" type="button">Проверить положение</button><p id="modelOut" role="status" class="status"></p>';
 e('pxCase').selectedIndex=1;
 function draw(s=false){const ang=e('pxAngle').valueAsNumber;if(!Number.isFinite(ang)||Math.abs(ang)>60){e('pxFig').replaceChildren();return;}
 const v=e('pxCase').value===mode[0],x=218,y=v?72:155,k=Math.tan(ang*Math.PI/180),x0=43,x1=400;
 let g=L([28,155],[418,155])+T(413,174,'l')+`<defs><clipPath id="pxClip100"><rect x="28" y="20" width="391" height="160"/></clipPath></defs><g clip-path="url(#pxClip100)">`+L([x0,y+(x0-x)*k],[x1,y+(x1-x)*k],'stroke-dasharray="6 4"')+'</g>'+P([x,y],'P');
 if(s&&v&&k){const i=x+(155-y)/k;if(i>=28&&i<=418)g+=P([i,155],'Пересечение');else g+=T(224,211,'Пересечение за пределами рисунка');}
 if(!v)g+=T(224,211,'Кандидат проходит через точку самой l');
 e('pxFig').innerHTML=box(g,233);
 }
 function check(){const v=e('pxCase').value===mode[0],a=e('pxAngle').valueAsNumber;if(!Number.isInteger(a)||Math.abs(a)>60){stat(e,'Выбери угол от −60° до 60°.',false);return;}
 try{if(!eqv(e,'pxCount',v?1:0)||e('pxStatus').value!==yes[v&&a===0?0:1]){stat(e,v?'Через внешнюю точку есть одна параллельная прямая; её направление должно совпасть с l.':'Через P на l любая другая прямая уже пересекает l в P. Совпадение не считаем параллельностью.',false);return;}}
 catch(err){stat(e,err.message,false);return;}
 draw(true);stat(e,'Верно. '+(v&&a===0?'Найдено единственное параллельное направление.':v?'Кандидат не параллелен: направления различны.':'Кандидат имеет общую точку с l.'),true);
 }
 hook(e,'pxFields',()=>{draw(false);stat(e,'Положение или прогноз изменились.');},check);e('pxCheck').onclick=check;draw(false);stat(e,'Не путай нарисованные фрагменты с целыми прямыми.');
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="22"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v));
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Геометрический чертёж и обозначения">${g}</svg></div>`;
const L=(a,b,style='')=>`<path d="M${a}L${b}" stroke="#1d6278" stroke-width="2.4" fill="none" ${style}/>`;
const P=(a,n)=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="#087c70"/>`+T(a[0]-10,a[1]-9,n);
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const O=[225,118],deg=a=>a*Math.PI/180,at=(a,r)=>[O[0]+r*Math.cos(deg(a)),O[1]-r*Math.sin(deg(a))],yes=['Да','Нет'];
const choose=(ask,v,list,why)=>({ask,v,list,why});
function proof(h,rows){
 const e=E(h);
 h.innerHTML=S('pgMode','Печатный номер',rows.map(z=>z.name))+'<h3 id="pgText"></h3><div id="pgPic"></div><ol id="pgSteps"></ol><div id="pgFields" class="frac-form"></div><button type="button" id="pgCheck">Добавить шаг</button> <button type="button" id="pgReset">Начать заново</button><p id="modelOut" role="status" class="status"></p>';
 let a,i;
 function show(){
  const z=a.steps[i];e('pgText').textContent=a.text;e('pgPic').innerHTML=a.pic(i);
  e('pgSteps').innerHTML=a.steps.slice(0,i).map(t=>'<li>'+safe(t.v)+'</li>').join('');
  e('pgFields').innerHTML=z?S('pgWhich','Шаг '+(i+1)+': '+z.ask,z.list):'';
  e('pgCheck').disabled=!z;
  if(z)e('pgWhich').oninput=()=>stat(e,'Проверь, следует ли выбранный шаг из предыдущего.');
 }
 function reset(){if(!e('pgMode').value)e('pgMode').selectedIndex=1;a=rows[e('pgMode').selectedIndex-1];i=0;show();stat(e,'Собери доказательство, не используя вывод заранее.');}
 e('pgCheck').onclick=()=>{
  const z=a.steps[i];if(!z)return;
  if(e('pgWhich').value!==z.v){stat(e,z.why,false);return;}
  i++;show();stat(e,i===a.steps.length?'Верно. '+a.done:'Шаг обоснован. Продолжай.',true);(e('pgWhich')||e('pgReset')).focus();
 };
 e('pgReset').onclick=reset;e('pgMode').onchange=reset;reset();
}
M.proofWays101=h=>proof(h,[
 {name:'№7 · от противного',text:'Докажи: две разные прямые имеют не более одной общей точки.',steps:[
 choose('Какое предположение делаем?', 'У разных прямых есть две различные общие точки', ['Прямые совпадают по условию','У разных прямых есть две различные общие точки','У прямых нет общих точек'], 'Отрицай заключение «не более одной», сохраняя, что прямые разные.'),
 choose('Какую аксиому применяем?', 'Через две различные точки проходит ровно одна прямая', ['Любые две прямые параллельны','Через две различные точки проходит ровно одна прямая','Две разные точки всегда совпадают'], 'Используй единственность прямой по двум точкам.'),
 choose('Где противоречие?', 'Прямые должны совпасть, но по условию они разные', ['У двух точек есть имена','Прямые должны совпасть, но по условию они разные','На чертеже мало места'], 'Аксиома говорит об одной прямой, условие — о двух разных.')],
 pic:i=>box(L([48,65],[399,153])+L([48,152],[399,65])+P([224,109],'O')+(i>0?T(226,189,'Две общие точки привели бы к совпадению прямых'):''),
 213),done:'Предположение двух общих точек невозможно. Значит, общих точек не более одной.'},
 {name:'№8 · прямое доказательство',text:'A, B, C лежат на прямой, B между A и C, AB=BC. Докажи, что B — середина AC.',steps:[
 choose('Что дано о B?', 'B принадлежит отрезку AC и лежит между A и C', ['B находится вне AC','B принадлежит отрезку AC и лежит между A и C','B совпадает с A'], 'Пользуйся условием о порядке, не выводом.'),
 choose('Что дано о длинах?', 'AB и BC равны', ['AB и BC равны','AB=AC','BC=AC'], 'Равны две части, не часть и целое.'),
 choose('К какому понятию ведут эти факты?', 'B — середина AC по определению', ['B — середина AC по определению','B — конец AC','Ничего нельзя заключить'], 'Середина принадлежит отрезку и делит его на две равные части.')],
 pic:i=>box(L([42,101],[412,101])+P([92,101],'A')+P([220,101],'B')+P([348,101],'C')+(i>1?T(156,125,'AB')+T(285,125,'BC'):'')+(i>2?T(224,171,'AB = BC; B между концами'):''),
 194),done:'Условие и определение дают вывод без дополнительного предположения.'}
]);
function anglePic(a,s,rot=0){
 const B=a+rot,g=L(at(rot+180,100),at(rot,100))+L(at(B+180,100),at(B,100));
 const put=(a,n)=>{const p=at(a,47);return T(p[0],p[1],n);};
 return box(g+P(O,'O')+put(rot+a/2,s?a+'°':'α')+put(rot+(a+180)/2,s?(180-a)+'°':'β')+put(rot+a/2+180,s?a+'°':'γ')+put(rot+(a+180)/2+180,s?(180-a)+'°':'δ'),236);
}
M.anglesCross101=h=>{
 const e=E(h),rows=['№9 · определить пары','№10 · доказать равенство','№11 · вычислить'];
 h.innerHTML=S('acMode','Действие',rows)+'<h3 id="acText"></h3><div id="acFig"></div><div id="acFields" class="frac-form"></div><button id="acCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('acMode').selectedIndex-1),alpha=()=>e('acA')?e('acA').valueAsNumber:73;
 function draw(s=false){const a=alpha();if(!Number.isInteger(a)||a<20||a>160){e('acFig').replaceChildren();return;}e('acFig').innerHTML=anglePic(a,s);}
 function reset(){if(!e('acMode').value)e('acMode').selectedIndex=1;const i=ix();
 e('acText').textContent=['Определи пару с α по рисунку.','Докажи равенство двух вертикальных углов α и γ через угол β.','Измени α. Найди смежный β и вертикальный γ.'][i];
 e('acFields').innerHTML=i===0?S('acFirst','Вертикальный к α',['β','γ','δ'])+S('acSecond','Один из смежных с α',['β','γ'])+S('acThird','Отличительный признак вертикальных',['Стороны попарно противоположны','Одна сторона общая']):
 i===1?S('acFirst','Первое равенство',['α+β=180°','α+β=90°','α=γ уже известно'])+S('acSecond','Второе равенство',['γ+β=180°','γ+β=90°','γ=β'])+S('acThird','Обоснуй α=γ',['Вычесть β из обеих сумм','Добавить α к γ','Измерить линейкой']):
 N('acA','α, °',73,20,160)+F('acFirst','Мера смежного β')+F('acSecond','Мера вертикального γ');
 hook(e,'acFields',()=>{draw();stat(e,'Данные изменены. Проверь заново.');},check);draw();stat(e,'Сверь положение лучей или выведи формулу меры.');
 }
 function check(){const i=ix(),a=alpha();
  if(!Number.isInteger(a)||a<20||a>160){stat(e,'Введи целый угол от 20° до 160°.',false);return;}
  try{const ok=i===0?e('acFirst').value==='γ'&&e('acSecond').value==='β'&&e('acThird').selectedIndex===1:i===1?['acFirst','acSecond','acThird'].every(id=>e(id).selectedIndex===1):eqv(e,'acFirst',180-a)&&eqv(e,'acSecond',a);
  if(!ok){stat(e,i===0?'У вертикальных лучи попарно противоположны, а смежные имеют общую сторону.':i===1?'α и β, а также γ и β — смежные. Из одинаковых сумм вычти общий β.':'Смежный равен 180°−α, вертикальный равен α.',false);return;}
  }catch(err){stat(e,err.message,false);return;}
  draw(true);stat(e,i===2?'Верно. β='+ (180-a)+'°, γ='+a+'°.':'Верно. '+(i===0?'Пары определены по лучам.':'Обе суммы равны 180°; вычитаем общий β.'),true);
 }
 e('acMode').onchange=reset;e('acCheck').onclick=check;reset();
};
M.rightPerp101=h=>{
 const e=E(h);
 h.innerHTML='<div class="frac-form" id="prFields">'+N('prA','Угол между выбранными лучами, °',90,20,160)+N('prR','Поворот всей пары, °',32,-80,80)+S('prYes','Прямые перпендикулярны?',yes)+'</div><div id="prFig"></div><button id="prCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const read=()=>[e('prA').valueAsNumber,e('prR').valueAsNumber],valid=([a,b])=>Number.isInteger(a)&&Number.isInteger(b)&&a>=20&&a<=160&&Math.abs(b)<=80;
 function draw(s=false){const v=read();if(!valid(v)){e('prFig').replaceChildren();return;}const [a,r]=v;
  let g=L(at(r+180,100),at(r,100))+L(at(r+a+180,100),at(r+a,100))+P(O,'O');
  if(s&&a===90){const u=at(r,20),v=at(r+90,20),c=[u[0]+v[0]-O[0],u[1]+v[1]-O[1]];g+=L(u,c)+L(c,v);}
  e('prFig').innerHTML=box(g+T(225,234,'Угол '+a+'°; поворот пары '+r+'°'),250);
 }
 function check(){const v=read();if(!valid(v)){stat(e,'Проверь диапазоны угла и поворота.',false);return;}
  if(e('prYes').value!==yes[v[0]===90?0:1]){stat(e,'Смотри только на угол между прямыми. Перпендикулярность требует ровно 90°.',false);return;}
  draw(true);stat(e,v[0]===90?'Верно. Поворот не меняет угол 90°.':'Верно. Угол не равен 90°.',true);
 }
 hook(e,'prFields',()=>{draw(false);stat(e,'Данные изменены. Проверь снова.');},check);e('prCheck').onclick=check;draw(false);stat(e,'Поверни пару и предскажи, сохранится ли прямой угол.');
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="22"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,id,v)=>eq(parse(e(id).value),parse(v));
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const row=(v)=>box(v.map((s,i)=>`<rect x="${29+i*97}" y="17" width="80" height="43" rx="8" fill="${i%2?'#e7dff2':'#d3ece5'}"/>`+T(69+i*97,45,s)).join(''),76);
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
function lesson(h,rows,custom){
 const e=E(h);let a;
 h.innerHTML=S('psMode','Действие',rows.map(o=>o.name))+'<h3 id="psText"></h3><div id="psPic"></div><div id="psFields" class="frac-form"></div><button id="psCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function reset(){
  if(!e('psMode').value)e('psMode').selectedIndex=1;a=rows[e('psMode').selectedIndex-1];
  e('psText').textContent=a.text;e('psPic').replaceChildren();
  if(a.custom){custom(e);return;}
  e('psFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('ps'+i,l,o):F('ps'+i,l)).join('');
  hook(e,'psFields',()=>{e('psPic').replaceChildren();stat(e,'Данные изменены. Проверь заново.');},check);
  e('psCheck').onclick=check;stat(e,'Предскажи, какое свойство требуется.');
 }
 function check(){for(const [j,[l,v,o,why]] of a.fields.entries()){
  try{if(o?e('ps'+j).value!==v:!eqv(e,'ps'+j,v)){stat(e,why,false);return;}}
  catch(err){stat(e,err.message,false);return;}}
 e('psPic').innerHTML=a.pic();stat(e,'Верно. '+a.done,true);
 }
 e('psMode').onchange=reset;reset();
}
M.powersRules102=h=>lesson(h,[
 {name:'№1 · одинаковые основания',text:'Вычисли 2³·2². Сначала собери произведение из одинаковых множителей.',fields:[
 pick('Развёрнутая запись','(2·2·2)(2·2)',['(2·3)(2·2)','(2·2·2)(2·2)','(2+2+2)(2+2)'],'Степени представляют повторяющиеся множители.'),
 f('Итоговый показатель',5,'Собери 3 множителя и ещё 2.'),
 f('Значение степени',32,'2⁵=32.')],pic:()=>row(['2³','× 2²','= 2⁵','=32']),done:'При умножении степеней с одинаковым основанием показатели сложились.'},
 {name:'№4 · нулевой и отрицательный показатели',text:'Вычисли 2⁰ и 2⁻³, запиши 1/25 как степень пятёрки.',fields:[
 f('2⁰',1,'Любое ненулевое основание в нулевой степени равно 1.'),
 f('2⁻³','1/8','Возьми обратное к 2³.'),
 f('Показатель пятёрки для 1/25',-2,'25=5², обратное даёт показатель −2.')],
 pic:()=>row(['2⁰=1','2³=8','2⁻³=1/8','5⁻²=1/25']),done:'Отрицательный показатель означает обратное значение, а не знак минус перед результатом.'},
 {name:'№5 · допустимое основание',text:'В выражении (x−3)⁰ укажи запрет. Затем вычисли 2⁻²·2³.',fields:[
 f('Запрещённое x',3,'Основание x−3 не равно нулю.'),
 pick('Почему?','Нулевая степень здесь определена только для ненулевого основания',['Нулевой показатель запрещён для всех оснований','Нулевая степень здесь определена только для ненулевого основания','Ограничений нет'],'Проверяй условие a≠0 перед применением a⁰=1.'),
 f('2⁻²·2³',2,'−2+3=1. 2¹=2.')],
 pic:()=>row(['x≠3','−2+3=1','2¹=2']),done:'Запрет x=3 сохраняется. Числовое выражение равно 2.'},
 {name:'№6 · упрощение алгебраической степени',text:'Упрости (a³)²/a⁴ без потери исходной допустимости.',fields:[
 pick('Исходное ограничение','a≠0',['Ограничений нет','a≠0','a>1'],'Знаменатель a⁴ не может быть равен нулю.'),
 f('Показатель числителя',6,'Когда степень возводят в степень, умножают показатели.'),
 f('Показатель результата',2,'При делении одинаковых оснований вычитают показатели.'),
 pick('Результат','a² при a≠0',['a² при любом a','a² при a≠0','a¹⁰ при a≠0'],'При равносильной замене область не расширяется.')],
 pic:()=>row(['(a³)²','a⁶/a⁴','a² · a≠0']),done:'(a³)²/a⁴=a² при a≠0.'}
]);
const table=(rows)=>'<table style="width:100%;text-align:center"><tbody>'+rows.map(a=>'<tr>'+a.map(x=>'<td style="padding:.36rem;border:1px solid #779eb6">'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
M.patternPowers102=h=>lesson(h,[
 {name:'№2 · найти последнюю цифру',text:'Рассмотри повтор последних цифр степеней. Выбери основание из 2, 3, 7 и показатель от 1 до 24.',custom:true},
 {name:'№7 · ряд степеней',text:'Восстанови ряд 3¹, 3², 3³, __, 3⁵ и числовой ряд 2,4,8,__,32.',fields:[
 f('Число в первом пропуске',81,'3⁴=3·27=81.'),f('Число во втором пропуске',16,'Каждый раз умножаем на 2.'),
 pick('Изменение показателя на каждом шаге','Прибавить 1',['Прибавить 1','Умножить на основание','Вычесть 1'],'Основание не меняется, показатель растёт по единице.')],
 pic:()=>table([['Основание 3','3','9','27','81','243'],['Основание 2','2','4','8','16','32']]),done:'Пропуски восстановлены по постоянным основаниям и увеличению показателя на 1.'}
],e=>{
 const bases=['2','3','7'];
 e('psFields').innerHTML=S('dtBase','Основание',bases)+N('dtExp','Показатель',7,1,24)+F('dtPos','Место в четырёхчленном цикле (1–4)')+F('dtDigit','Последняя цифра');
 e('dtBase').selectedIndex=1;
 function numbers(){const a=Number(e('dtBase').value),n=e('dtExp').valueAsNumber;return [a,n];}
 function draw(){const [a,n]=numbers();if(!bases.includes(String(a))||!Number.isInteger(n)||n<1||n>24){e('psPic').replaceChildren();return;}
 const seq=[1,2,3,4].map(x=>a**x%10);e('psPic').innerHTML=table([['Шаг в цикле','1','2','3','4'],['Последняя цифра',...seq.map(String)]]);
 }
 function check(){const [a,n]=numbers();if(!bases.includes(String(a))||!Number.isInteger(n)||n<1||n>24){stat(e,'Основание выбирают из списка; показатель должен быть от 1 до 24.',false);return;}
 const b=(n-1)%4+1,c=a**b%10;try{
 if(!eqv(e,'dtPos',b)||!eqv(e,'dtDigit',c)){stat(e,'Сосчитай полные четвёрки. При точном делении на 4 выбирай позицию 4.',false);return;}
 }catch(err){stat(e,err.message,false);return;}
 stat(e,'Верно. Позиция '+b+', последняя цифра '+c+'.',true);}
 hook(e,'psFields',()=>{draw();stat(e,'Данные изменены. Проверь новый прогноз.');},check);e('psCheck').onclick=check;draw();stat(e,'Сначала предскажи позицию, затем последнюю цифру.');
});
M.powerScale102=h=>{
 const e=E(h),levels=['1/2','1','2','3'];
 h.innerHTML='<div id="psInputs" class="frac-form">'+S('scRatio','Линейный коэффициент',levels)+F('scArea','Отношение площадей')+F('scVol','Отношение объёмов')+'</div><div id="scFig"></div><button type="button" id="scCheck">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 e('scRatio').value='2';
 const val=()=>e('scRatio').value==='1/2'?.5:Number(e('scRatio').value);
 function draw(s=false){
  const k=val();if(!k){e('scFig').replaceChildren();return;}
  const scale=146/Math.max(1,k),a=scale*.53,b=a*k;
  function square(x,y,w,unit,n){let q=`<rect x="${x}" y="${y-w}" width="${w}" height="${w}" fill="#d6ede3" stroke="#216479" stroke-width="2"/>`;if(n>1)for(let j=1;j<n;j++)q+=`<path d="M${x+j*w/n} ${y-w}V${y} M${x} ${y-j*w/n}H${x+w}" stroke="#59918b"/>`;return q;}
  function cube(x,y,w){const d=w*.28;return `<path d="M${x} ${y}h${w}v${-w}h${-w}z M${x} ${y-w}l${d} ${-d}h${w}l${-d} ${d}z M${x+w} ${y}l${d} ${-d}v${-w}l${-d} ${d}z" fill="#dfdbef" stroke="#655584" stroke-width="2"/>`;}
  const unit=k<1?2:1,g=square(28,100,a,'',unit)+square(205,100,b,'',k<1?1:k)+cube(28,233,a)+cube(205,233,b);
  e('scFig').innerHTML=box(g+T(94,124,'Исходная сторона')+T(292,124,'Новая сторона: ×'+e('scRatio').value)+(s?T(225,264,'Площадь: k², объём: k³'):''),
  280);
 }
 function check(){const raw=e('scRatio').value;if(!levels.includes(raw)){stat(e,'Выбери масштаб.',false);return;}
 try{const p=parse(raw);
  if(!eqv(e,'scArea',ratText(rat(p[0]**2n,p[1]**2n)))||!eqv(e,'scVol',ratText(rat(p[0]**3n,p[1]**3n)))){stat(e,'Для площади возведи масштаб в квадрат, для объёма — в куб.',false);return;}
  draw(true);stat(e,'Верно. '+raw+' в квадрате для площади и в кубе для объёма.',true);
 }catch(err){stat(e,err.message,false);}
 }
 hook(e,'psInputs',()=>{draw(false);stat(e,'Масштаб изменился. Проверь новые коэффициенты.');},check);e('scCheck').onclick=check;draw(false);stat(e,'Предскажи, как изменятся площадь и объём.');
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="27"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v)),f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Математическая схема">${g}</svg></div>`;
const strip=labels=>box(labels.map((s,i)=>`<rect x="${15+145*i}" y="16" width="128" height="43" rx="9" fill="${i%2?'#e5dcef':'#d3ece5'}"/>`+T(79+145*i,42,s)).join(''),76);
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const sFields=(significant,power)=>[f('Значащая часть',significant,'Приведи значащую часть к интервалу от 1 включительно до 10.'),f('Порядок',power,'Сдвиг запятой меняет степень десяти. Для числа меньше единицы порядок отрицательный.')];
const Rs=[
 {n:8,t:'Запиши 0,000072 в стандартном виде.',fields:sFields('7,2',-5),s:['0,000072','7,2 × 10⁻⁵','порядок −5']},
 {n:8,t:'Запиши 370000 в стандартном виде и назови порядок.',fields:sFields('3,7',5),s:['370000','3,7 × 10⁵','порядок 5']},
 {n:9,t:'Сложи 2,5·10³ и 7,5·10². Укажи коэффициент после выравнивания второго слагаемого к порядку 3.',fields:[f('Коэффициент второго слагаемого при 10³','0,75','7,5·10² = 0,75·10³.'),...sFields('3,25',3)],s:['2,5 × 10³','0,75 × 10³','3,25 × 10³']},
 {n:9,t:'Вычти 4,2·10⁴ из 6,2·10⁵. Приведи к общему порядку.',fields:[f('Коэффициент вычитаемого при 10⁵','0,42','4,2·10⁴ = 0,42·10⁵.'),...sFields('5,78',5)],s:['6,2 × 10⁵','0,42 × 10⁵','5,78 × 10⁵']},
 {n:9,t:'Умножь 4·10⁵ на 3·10⁻³. Нормализуй результат.',fields:[f('Промежуточное произведение коэффициентов',12,'Сначала 4·3.'),...sFields('1,2',3)],s:['12 × 10²','1,2 × 10³','порядок 3']},
 {n:9,t:'Раздели 2,4·10⁷ на 6·10³. Запиши нормализованный результат.',fields:[f('Промежуточный коэффициент','0,4','2,4:6=0,4, а порядки вычитаются.'),...sFields(4,3)],s:['0,4 × 10⁴','4 × 10³','порядок 3']},
 {n:9,t:'Сравни 9,9·10³ и 1,01·10⁴. Объясни, что сравниваешь первым.',fields:[
 pick('Знак между числами','<',['<','>','='],'Если обе записи стандартные, для положительных чисел сначала сравни порядки.'),
 pick('Что определяет ответ?','Порядок',['Значащая часть','Порядок','Число цифр после запятой'],'Здесь порядки 3 и 4 различны.')],s:['9900','<','10100']},
 {n:10,t:'Переведи 0,006348 м в миллиметры и округли до сотых миллиметра. Запиши округлённое число в стандартном виде.',fields:[
 f('Точное число миллиметров','6,348','В метре 1000 мм.'),
 f('Округление до сотых','6,35','В тысячных стоит 8: сотые увеличиваются на 1.'),
 ...sFields('6,35',0)],s:['0,006348 м','6,348 мм','6,35 × 10⁰ мм']},
 {n:12,t:'Четыре интервала по 3,75·10⁷ км. Найди суммарное расстояние в стандартном виде.',fields:[
 f('Расстояние, км',150000000,'Умножь 3,75·10⁷ на 4.'),...sFields('1,5',8)],s:['4 интервала','15 × 10⁷ км','1,5 × 10⁸ км']},
 {n:12,t:'Толщина одной плёнки 4,5·10⁻⁶ м. Найди толщину двух слоёв без зазора.',fields:[
 f('Толщина в микрометрах',9,'1 мкм = 10⁻⁶ м.'),...sFields(9,-6)],s:['4,5 мкм','2 слоя','9 × 10⁻⁶ м']}
];
M.sciNumbers103=h=>{
 const e=E(h),op=['запись малой величины','запись большой величины','сложение','вычитание','умножение','деление','сравнение','перевод и округление','большие величины','малые величины'];
 h.innerHTML=S('snRow','Действие',Rs.map((r,i)=>'№'+r.n+' · '+op[i]))+'<h3 id="snText"></h3><div id="snFields" class="frac-form"></div><div id="snPic"></div><button type="button" id="snCheck">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 let a;
 function reset(){if(!e('snRow').value)e('snRow').selectedIndex=1;a=Rs[e('snRow').selectedIndex-1];e('snText').textContent=a.t;e('snPic').replaceChildren();
 e('snFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('sn'+i,l,o):F('sn'+i,l)).join('');
 hook(e,'snFields',()=>{e('snPic').replaceChildren();stat(e,'Ответ изменён. Проверь заново.');},check);
 stat(e,'Отдельно проверь значащую часть и порядок.');
 }
 function check(){for(const [i,[l,v,o,why]] of a.fields.entries()){
  try{if(o?e('sn'+i).value!==v:!eqv(e,'sn'+i,v)){stat(e,why,false);return;}}
  catch(x){stat(e,x.message,false);return;}}
 e('snPic').innerHTML=strip(a.s);stat(e,'Верно. '+a.s.join(' → ')+'.',true);}
 e('snRow').onchange=reset;e('snCheck').onclick=check;reset();
};
M.errorCalc103=h=>{
 const e=E(h),cases=['7,92 м вместо 8 м','8,16 м вместо 8 м'];
 h.innerHTML=S('ecMode','Измерение',cases)+'<p id="ecText"></p><details><summary>Калькулятор для промежуточных действий</summary><div class="frac-form">'+F('ecA','Первый операнд')+S('ecOp','Операция',['Разность','Сумма','Умножение','Деление','Модуль разности'])+F('ecB','Второй операнд')+'</div><button id="ecCalc" type="button">Вычислить</button><p id="ecOut" class="status" role="status"></p></details><div id="ecFields" class="frac-form">'+F('ecAbs','Абсолютная погрешность, м')+F('ecRel','Относительная погрешность, %')+S('ecBase','База относительной ошибки',['Точное значение','Измеренное значение'])+'</div><button type="button" id="ecCheck">Проверить</button><div id="ecPic"></div><p id="modelOut" role="status" class="status"></p>';
 e('ecCalc').onclick=()=>{
  try{const [a,b]=parse(e('ecA').value),[c,d]=parse(e('ecB').value);let p;
   if(e('ecOp').selectedIndex===1)p=rat(a*d-b*c,b*d);
   else if(e('ecOp').selectedIndex===2)p=rat(a*d+b*c,b*d);
   else if(e('ecOp').selectedIndex===3)p=rat(a*c,b*d);
   else if(e('ecOp').selectedIndex===4){if(!c)throw Error('На ноль делить нельзя.');p=rat(a*d,b*c);}
   else if(e('ecOp').selectedIndex===5){const u=a*d-b*c;p=rat(u<0n?-u:u,b*d);}
   else throw Error('Выбери операцию.');
   const dec=(Number(p[0])/Number(p[1])).toLocaleString('ru-RU',{maximumFractionDigits:6});
   e('ecOut').textContent='Точно: '+ratText(p)+'. Десятичное отображение (до 6 знаков): '+dec+'.';
  }catch(err){e('ecOut').textContent=err.message;}
 };
 function reset(){if(!e('ecMode').value)e('ecMode').selectedIndex=1;
  e('ecText').textContent='Эталон 8,00 м, измерение '+e('ecMode').value.split(' ')[0]+' м. Найди модуль разности и долю от эталона.';
  for(const k of ['ecAbs','ecRel','ecBase','ecA','ecB','ecOp'])e(k).value='';e('ecOut').textContent='';e('ecPic').replaceChildren();stat(e,'Отличай погрешность в метрах и процент погрешности.');
 }
 function check(){const i=e('ecMode').selectedIndex;
  try{
   if(!eqv(e,'ecAbs',i===1?'0,08':'0,16')){stat(e,'Абсолютная погрешность — модуль разности эталона и измерения.',false);return;}
   if(e('ecBase').selectedIndex!==1||!eqv(e,'ecRel',i===1?1:2)){stat(e,'Раздели абсолютную погрешность на точные 8 м и умножь на 100.',false);return;}
  }catch(err){stat(e,err.message,false);return;}
  e('ecPic').innerHTML=strip(['|Δ| в метрах','Доля от 8 м','Относительная, %']);stat(e,'Верно. Абсолютная погрешность '+(i===1?'0,08 м, относительная 1%.':'0,16 м, относительная 2%.'),true);
 }
 e('ecMode').onchange=reset;e('ecCheck').onclick=check;
 hook(e,'ecFields',()=>{e('ecPic').replaceChildren();stat(e,'Ответ изменён. Проверь снова.');},check);reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="20"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v));
const f=(l,v,why)=>[l,v,null,why],pick=(l,v,o,why)=>[l,v,o,why];
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#214058" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Столбцы одноимённых степеней">${g}</svg></div>`;
const sup=['','x','x²','x³'];
const txt=(v)=>{const a=[];for(let k=v.length-1;k>=0;k--){const n=v[k];if(!n)continue;const x=sup[k],c=Math.abs(n)===1&&x?'':Math.abs(n);a.push((a.length?(n<0?' − ':' + '):n<0?'−':'')+c+x);}
 return a.join('')||'0';};
const show=(labels,values,answer,attrs)=>box(labels.map((l,i)=>`<rect x="${18+104*i}" y="12" width="94" height="82" rx="10" fill="${i%2?'#e5dcef':'#d4ece5'}"/>`+T(65+104*i,35,l)+T(65+104*i,63,values[i])+T(65+104*i,85,answer?answer[i]:attrs?.[i]||'')).join(''),108);
function model(h,rows){
 const e=E(h);let a;
 h.innerHTML=S('mpMode','Действие',rows.map(z=>z.name))+'<h3 id="mpText"></h3><div id="mpPic"></div><div class="frac-form" id="mpFields"></div><button id="mpCheck" type="button">Проверить</button><p class="status" id="modelOut" role="status"></p>';
 function reset(){if(!e('mpMode').value)e('mpMode').selectedIndex=1;a=rows[e('mpMode').selectedIndex-1];e('mpText').textContent=a.text;e('mpPic').innerHTML=a.pic(false);
  e('mpFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('mp'+i,l,o):F('mp'+i,l)).join('');
  hook(e,'mpFields',()=>{e('mpPic').innerHTML=a.pic(false);stat(e,'Новый ответ нужно проверить.');},check);stat(e,'Раздели работу по степеням.');
 }
 function check(){for(const [i,[l,v,o,why]] of a.fields.entries()){
  try{if(o?e('mp'+i).value!==v:!eqv(e,'mp'+i,v)){stat(e,why,false);return;}}
  catch(x){stat(e,x.message,false);return;}}
 e('mpPic').innerHTML=a.pic(true);stat(e,'Верно. '+a.done,true);}
 e('mpMode').onchange=reset;e('mpCheck').onclick=check;reset();
}
const coeffs=(a)=>a.map((x,i)=>f(i?'Коэффициент при '+sup[i]:'Свободный член',x,'Собери только слагаемые той же степени и проверь их знаки.'));
M.monoPolys104=h=>model(h,[
 {name:'№14 · одночлен',text:'Запиши (−2x²y)·(3xy²) в стандартном виде: коэффициент, показатели x и y, степень всего одночлена.',fields:[
  f('Коэффициент',-6,'Перемножь −2 и 3.'),f('Показатель x',3,'Для x сложи 2 и 1.'),f('Показатель y',3,'Для y сложи 1 и 2.'),f('Степень одночлена',6,'Степень — сумма показателей 3+3.')],
 pic:s=>show(['Коэффициент','Показатель x','Показатель y','Общая степень'],['−2 × 3','2 + 1','1 + 2','Сумма'],s?['−6','3','3','6']:null),
 done:'Стандартный вид −6x³y³, степень 6.'},
 {name:'№15 · многочлен',text:'Приведи подобные в 4x²+2x−x²−5+1. Определи степень результата.',fields:[...coeffs([-4,2,3]),f('Степень',2,'После приведения старший ненулевой член содержит x².')],
 pic:s=>show(['Квадрат','Линейный','Постоянный'],['4−1','2','−5+1'],s?['3','2','−4']:null),
 done:'3x²+2x−4, степень 2.'}
]);
const vec1=[1,-2,3],vec2=[-5,1,3],sum=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
M.polyActions104=h=>model(h,[
 ...[false,true].map(subtract=>{
 const w=(subtract?sub:sum)(vec1,vec2),sg=subtract?'−':'+';
 return {name:'№16 · '+(subtract?'разность':'сумма'),text:'Упрости ('+txt(vec1)+') '+sg+' ('+txt(vec2)+'). Запиши все коэффициенты, даже нулевые.',fields:[...coeffs(w),f('Степень результата',subtract?1:2,'Степень — наибольшая из оставшихся после сложения и вычитания.')],
 pic:s=>show(['Постоянный','Линейный','Квадрат'],vec1.map((x,i)=>x+' '+sg+' ('+vec2[i]+')'),s?w.map(String):null),
 done:txt(w)+(subtract?'; члены x² взаимно уничтожились.':'; сложены только одноимённые степени.')};
 }),
 {name:'№17 · распределить множитель',text:'Раскрой −2x(x²−3x+4). Отметь результат умножения каждого члена и проверь при x=1.',fields:[
  ...coeffs([0,-8,6,-2]),f('Значение при x=1',-4,'Вычисли −2·(1−3+4) или −2+6−8.')],
  pic:s=>show(['x³','x²','x','Константа'],['−2x·x²','−2x·(−3x)','−2x·4','нет'],s?['−2','6','−8','0']:null),
  done:'−2x³+6x²−8x. При x=1 обе записи дают −4.'}
]);
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="25"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v)),yes=['Да','Нет'];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1f3e52" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 460 ${n}" role="img" aria-label="Пространственный чертёж на плоскости">${g}</svg></div>`;
const L=(a,b,c='#245975',d=false)=>`<path d="M${a.slice(0,2)} L${b.slice(0,2)}" stroke="${c}" stroke-width="2.2" fill="none"${d?' stroke-dasharray="6 5"':''}/>`;
const dot=(a,n)=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="#087a6c"/>`+T(a[0]+9,a[1]-8,n);
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const colors=['#d7ede6','#e3e0f2','#cce7eb','#d9f2f0','#eee2f6','#c9e3ed'];
const avg=p=>p.reduce((s,v)=>s.map((x,i)=>x+v[i]/p.length),[0,0,0]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],prod=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function prism(n,shift=0,cube=false){
 const ring=cube?[[-1.12,-.75,0],[1.12,-.75,0],[1.12,.75,0],[-1.12,.75,0]]:Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n),0]);
 const vox=ring.concat(ring.map(([x,y])=>[x+shift,y,1.5]));
 const ids=Array.from({length:n},(_,i)=>i),faces=[ids,ids.map(i=>i+n),...ids.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])];
 return {vox,faces,base:n};
}
const tetra={vox:[[-1,-.8,0],[1,-.8,0],[.2,.9,0],[-.18,-.16,1.75]],faces:[[0,1,2],[0,1,3],[1,2,3],[2,0,3]],base:3};
function project(p,t){
 const k=t*Math.PI/180,F=.91,C=Math.cos(k),S=Math.sin(k),Z=[p[0]*C-p[1]*S,p[0]*S+p[1]*C,p[2]-.65];
 return [Z[0],Z[2]*Math.cos(F)+Z[1]*Math.sin(F),Z[1]*Math.cos(F)-Z[2]*Math.sin(F)];
}
function solid(s,t,stage=2,selected=false){
 const n=s.base,p=s.vox.map(v=>project(v,t)),o=avg(p),k=Math.min(77,100/Math.max(1,...p.map(v=>Math.abs(v[1]-o[1]))),185/Math.max(1,...p.map(v=>Math.abs(v[0]-o[0])))),X=v=>[230+k*(v[0]-o[0]),124-k*(v[1]-o[1]),v[2]];
 const front=s.faces.map(face=>{
  const a=p[face[0]],b=p[face[1]],c=p[face[2]],v=cross(sub(b,a),sub(c,a)),d=prod(v,sub(a,o));return d*v[2]>1e-9;
 });
 const get=i=>X(p[i]),edges=new Map();
 const faces=s.faces.map((face,j)=>({face,j,z:avg(face.map(i=>p[i]))[2]})).sort((a,b)=>a.z-b.z);
 let g='';
 if(stage>=2)for(const {face,j} of faces)if(front[j])g+=`<polygon points="${face.map(i=>get(i).slice(0,2).join(',')).join(' ')}" fill="${colors[j%colors.length]}" opacity=".84"/>`;
 for(const [j,face] of s.faces.entries())for(let t=0;t<face.length;t++){
  const a=face[t],b=face[(t+1)%face.length],k=[Math.min(a,b),Math.max(a,b)].join('-');if(!edges.has(k))edges.set(k,{a,b,j:[]});edges.get(k).j.push(j);
 }
 for(const {a,b,j} of edges.values()){
  if(stage===0&&Math.max(a,b)>=n)continue;
  if(stage===1&&(a<n)!==(b<n))continue;
  g+=L(get(a),get(b),j.some(x=>front[x])?'#245975':'#7d8e9f',!j.some(x=>front[x]));
 }
 if(stage>=2)for(const [i,pt] of p.entries())g+=dot(get(i),'ABCDEFGHJKLM'[i]);
 if(stage===1&&s===tetra)g+=dot(get(3),'D');
 if(selected&&s.diagonals)g+=L(get(0),get(2),'#a34d2c',true)+L(get(0),get(6),'#885a9a')+L(get(2),get(6),'#a34d2c',true);
 if(selected)g+=T(230,252,'Скрытые рёбра штрихом; видимые сплошными');
 return box(g,270);
}
M.stereoFrames105=h=>{
 const e=E(h),sets=['№1 · тетраэдр','№1 · прямоугольный параллелепипед','№4 · треугольная призма'];
 h.innerHTML=S('sfMode','Фигура',sets)+'<h3 id="sfText"></h3><div id="sfPic"></div><div id="sfFields" class="frac-form"></div><button id="sfCheck" type="button">Проверить чертёж</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('sfMode').selectedIndex-1),figs=[tetra,prism(4,0,true),prism(3)];
 function pic(s=false){e('sfPic').innerHTML=solid(figs[ix()],e('sfRot').valueAsNumber,e('sfStage').selectedIndex<2?0:e('sfStage').selectedIndex===2?1:2,s);}
 function setup(){
  if(!e('sfMode').value)e('sfMode').selectedIndex=1;
  const i=ix();
  e('sfText').textContent=i===0?'Подпиши основание и вынеси вершину вне его плоскости.':'Нарисуй два основания, затем соедини соответствующие вершины.';
  e('sfFields').innerHTML=N('sfRot','Поворот, °',25,-75,75)+S('sfStage','Этап эскиза',[i===0?'Нижний треугольник':'Первое основание',i===0?'Наметить вершину':'Оба основания','Добавить соединяющие рёбра'])+
  S('sfRule','Что надо учесть при изображении?',i===0?['Вершина вне основания','Все четыре точки в одной плоскости']:i===1?['Основания равны и параллельны; боковые грани прямоугольны','Основания должны быть разными']:['Два равных и параллельных основания','Только одна грань'])+
  F('sfV','Вершин')+F('sfE','Рёбер')+F('sfF','Граней');
  e('sfStage').selectedIndex=1;pic();hook(e,'sfFields',()=>{pic();stat(e,'Эскиз изменился. Проверь новый результат.');},check);
  stat(e,'Построй каркас и посчитай видимые и скрытые элементы вместе.');
 }
 function check(){const i=ix(),[v,n,f]=[[4,6,4],[8,12,6],[6,9,5]][i];
  if(!Number.isFinite(e('sfRot').valueAsNumber)||Math.abs(e('sfRot').valueAsNumber)>75){stat(e,'Поворот от −75° до 75°.',false);return;}
  if(e('sfStage').selectedIndex!==3||e('sfRule').selectedIndex!==1){stat(e,'Полный чертёж соединяет вершины рёбрами и включает скрытые части. Укажи свойство выбранного тела.',false);return;}
  try{if(!eqv(e,'sfV',v)||!eqv(e,'sfE',n)||!eqv(e,'sfF',f)){stat(e,'Посчитай все грани, рёбра и вершины, в том числе скрытые.',false);return;}}catch(x){stat(e,x.message,false);return;}
  pic(true);stat(e,'Верно. Вершин '+v+', рёбер '+n+', граней '+f+'.',true);
 }
 e('sfMode').onchange=setup;e('sfCheck').onclick=check;setup();
};
M.polyAngle105=h=>{
 const e=E(h),o=[225,150],vector=[[1.5,0,0],[0,1.5,0],[0,0,1.65]];
 const sets=['Не выбрана','Грань AOB','Грань BOC','Грань COA'];
 h.innerHTML='<p>Включи три угловые грани при O. Отметь, чем фигура отличается от замкнутого тела.</p><div id="agFields" class="frac-form">'+N('agRot','Поворот, °',25,-60,60)+S('agA','Первая грань',sets.slice(1))+S('agB','Вторая грань',sets.slice(1))+S('agC','Третья грань',sets.slice(1))+F('agEdges','Рёбер из O')+S('agSolid','Это замкнутое тело?',yes)+'</div><div id="agPic"></div><button id="agCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const indices=()=>['agA','agB','agC'].map(k=>e(k).selectedIndex).filter(x=>x>0).map(x=>x-1);
 function draw(s=false){const a=indices(),rot=e('agRot').valueAsNumber;
 if(!Number.isInteger(rot)||Math.abs(rot)>60){e('agPic').replaceChildren();return;}
 const origin=project([0,0,0],rot);const ends=vector.map(x=>{const z=project(x,rot);return [o[0]+70*(z[0]-origin[0]),o[1]-70*(z[1]-origin[1])];});
 const g=[...new Set(a)].map((k)=>`<polygon points="${o} ${ends[k]} ${ends[(k+1)%3]}" fill="${colors[k]}" opacity=".88"/>`).join('')+ends.map((p,i)=>L(o,p)+dot(p,'ABC'[i])).join('')+dot(o,'O')+(s?T(225,239,'Три угловые грани, основание не замкнуто'):'');
 e('agPic').innerHTML=box(g,258);}
 function check(){try{
  if(!Number.isInteger(e('agRot').valueAsNumber)||Math.abs(e('agRot').valueAsNumber)>60){stat(e,'Выбери поворот от −60° до 60°.',false);return;}
  if(new Set(indices()).size!==3||!eqv(e,'agEdges',3)||e('agSolid').value!=='Нет'){stat(e,'Нужно три разные грани при одной вершине, три выходящих ребра. Замкнутого основания нет.',false);return;}
 }catch(err){stat(e,err.message,false);return;}draw(true);stat(e,'Верно. Рёбра — три луча из O, три грани между соседними лучами.',true);}
 hook(e,'agFields',()=>{draw();stat(e,'Чертёж изменён. Проверь заново.');},check);e('agCheck').onclick=check;draw();stat(e,'Выбери три разные угловые грани.');
};
M.prismFrame105=h=>{
 const e=E(h),sets=['№5 · построить призму','№6 · диагональ'];
 h.innerHTML=S('pfMode','Действие',sets)+'<h3 id="pfTask"></h3><div id="pfPic"></div><div id="pfFields" class="frac-form"></div><button id="pfCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>e('pfMode').selectedIndex===2?1:0,n=()=>Number(e('pfN')?.value||3),s=()=>e('pfTilt')?.valueAsNumber||0;
 function draw(show=false){if(ix()===0){const a=e('pfTilt').valueAsNumber;e('pfPic').innerHTML=Number.isFinite(a)&&Math.abs(a)<=7?solid(prism(n(),a/10),27,Math.max(0,e('pfJoin').selectedIndex-1),show):'';}
  else {const q=prism(4,0,true);q.vox=q.vox.map(([x,y,z])=>[x*3/2.24,y*4/1.5,z*12/1.5]);q.diagonals=true;e('pfPic').innerHTML=solid(q,30,2,show);if(show)e('pfPic').innerHTML+=box(T(224,27,'√(3²+4²)=5; √(5²+12²)=13'),54);}
 }
 function reset(){if(!e('pfMode').value)e('pfMode').selectedIndex=1;
  if(ix()===0){e('pfTask').textContent='Выбери основание и сдвиг, собери призму. Различи высоту и боковое ребро.';
  e('pfFields').innerHTML=S('pfN','Сторон в основании',['3','4','5'])+N('pfTilt','Боковой сдвиг основания (условные деления)',0,-7,7)+S('pfJoin','Что построить?',['Первое основание','Два основания','Два основания и соответствующие рёбра'])+S('pfKind','Вид',['Прямая','Наклонная'])+F('pfE','Число всех рёбер');
  e('pfN').selectedIndex=1;e('pfJoin').selectedIndex=1;
  }else{e('pfTask').textContent='Прямоугольная призма 3 см × 4 см × 12 см. Найди диагональ основания и пространственную диагональ.';e('pfFields').innerHTML=F('pfBase','Диагональ основания, см')+F('pfSpace','Пространственная диагональ, см');}
  hook(e,'pfFields',()=>{draw(false);stat(e,'Чертёж или ответ изменён.');},check);draw();stat(e,'Учитывай скрытые элементы и прямой угол между высотой и основанием.');
 }
 function check(){try{
  if(ix()===0){
   const a=e('pfTilt').valueAsNumber;if(!Number.isInteger(a)||Math.abs(a)>7){stat(e,'Выбери целый сдвиг от −7 до 7.',false);return;}
   if(e('pfJoin').selectedIndex!==3||e('pfKind').value!==(a?'Наклонная':'Прямая')||!eqv(e,'pfE',3*n())){stat(e,'Соедини соответствующие вершины двух оснований. Нулевой сдвиг даёт прямую призму. Число рёбер равно 3n.',false);return;}
   draw(true);stat(e,'Верно. Рёбер '+3*n()+'. Высота перпендикулярна основаниям.',true);
  }else{
   if(!eqv(e,'pfBase',5)||!eqv(e,'pfSpace',13)){stat(e,'Сначала √(3²+4²), затем используй высоту 12 как второй катет.',false);return;}
   draw(true);stat(e,'Верно. Диагональ основания 5 см, пространственная 13 см.',true);
  }
 }catch(err){stat(e,err.message,false);}}
 e('pfMode').onchange=reset;e('pfCheck').onclick=check;reset();
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="24"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v)),yes=['Да','Нет'];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1f3e52" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 460 ${n}" role="img" aria-label="Развёртка или пространственный чертёж">${g}</svg></div>`;
const L=(a,b,c='#245975',d=false)=>`<path d="M${a} L${b}" stroke="${c}" stroke-width="2.2" fill="none"${d?' stroke-dasharray="5 4"':''}/>`;
const dot=(a,n)=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="#087a6c"/>`+T(a[0]+9,a[1]-8,n);
const poly=(a,c)=>`<polygon points="${a.map(x=>x.join(',')).join(' ')}" fill="${c}" stroke="#365c72" stroke-width="2"/>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const shade=['#d5ece4','#e1def1','#d5eaf1','#eee1d5'];
M.prismNet106=h=>{
 const e=E(h),title=['№7 · треугольная развёртка','№7 · прямоугольная развёртка','№8 · площадь треугольной призмы','№8 · площадь прямоугольной призмы'];
 h.innerHTML=S('npMode','Действие',title)+'<p id="npTask"></p><div id="npFields" class="frac-form"></div><button id="npPreview" type="button">Показать черновик</button> <button id="npCheck" type="button">Проверить</button><div id="npFig"></div><p id="modelOut" role="status" class="status"></p>';
 const i=()=>Math.max(0,e('npMode').selectedIndex-1),tri=()=>i()%2===0;
 function draw(){const tr=tri(),txt=e('npWidths').value,source=tr?[3,4,5]:[3,4,3,4];
  if(!txt){e('npFig').replaceChildren();return;}
  const a=txt.split(', ').map(Number),k=22,x=56,y=119,height=132,attach=tr?a.indexOf(5):a.indexOf(3);
  let g='',left=x;
  for(const [j,w] of a.entries()){g+=poly([[left,y],[left+w*k,y],[left+w*k,y+height],[left,y+height]],shade[j%shade.length])+T(left+w*k/2,y+height/2,w+'×6');left+=w*k;}
  if(e('npBases').value.startsWith('Два')&&attach>=0){
   const x0=x+a.slice(0,attach).reduce((a,b)=>a+b,0)*k;
   const W=a[attach]*k;
   for(const flip of [0,1]){
    const Y=y+(flip?height:0),d=flip?1:-1;
    g+=poly(tr?[[x0,Y],[x0+W,Y],[x0+1.8*k,Y+d*2.4*k]]:[[x0,Y],[x0+W,Y],[x0+W,Y+d*4*k],[x0,Y+d*4*k]],'#a8ded2');
    g+=L([x0,Y],[x0+W,Y],'#6c637d',true);
   }
  }
  e('npFig').innerHTML=box(g+T(230,363,'Штриховые линии — сгибы у оснований'),380);
 }
 function reset(){if(!e('npMode').value)e('npMode').selectedIndex=1;const tr=tri(),s=i()>=2;
  e('npTask').textContent='Прямая призма высотой 6 см. Основание: '+(tr?'треугольник со сторонами 3, 4, 5 см.':'прямоугольник 3×4 см.')+(s?' По развёртке найди площадь.':' Собери черновую развёртку.');
  e('npFields').innerHTML=S('npWidths','Ширины боковых прямоугольников',tr?['3, 4, 5','3, 3, 4','5, 5, 5']:['3, 4, 3, 4','3, 3, 4, 4','3, 4, 3'])+
  S('npBases','Основания',tr?['Два равных треугольника','Один треугольник','Два прямоугольника']:['Два равных прямоугольника','Один прямоугольник','Два треугольника'])+
  (s?F('npP','Периметр основания, см')+F('npL','Боковая площадь, см²')+F('npF','Полная площадь, см²'):'');
  hook(e,'npFields',()=>{e('npFig').replaceChildren();stat(e,'Условия или чертёж изменились.');},check);e('npFig').replaceChildren();stat(e,'Сравни стороны основания с ширинами боковых граней.');
 }
 function check(){const p=tri()?12:14,base=tri()?6:12;
  if(e('npWidths').selectedIndex!==1||e('npBases').selectedIndex!==1){stat(e,'На каждой стороне основания один прямоугольник соответствующей ширины. Оснований два, их форма совпадает.',false);return;}
  draw();
  if(i()>=2)try{if(!eqv(e,'npP',p)||!eqv(e,'npL',p*6)||!eqv(e,'npF',p*6+2*base)){stat(e,'Сложи ширины. Боковая площадь — периметр × высота; затем добавь два основания.',false);return;}}catch(x){stat(e,x.message,false);return;}
  stat(e,'Верно. '+(i()>=2?'Sбок='+p*6+' см², Sполн='+(p*6+2*base)+' см².':'Развёртка содержит все боковые прямоугольники и два основания.'),true);
 }
 e('npMode').onchange=reset;e('npPreview').onclick=()=>{draw();stat(e,'Черновик не засчитан.');};e('npCheck').onclick=check;reset();
};
const vertices=[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]];
const X=([x,y,z])=>[223+61*x+29*y,171+26*y-54*z];
const xy=(k,t)=>k.map((x,i)=>x*t[0]+t[1][i]*t[2]);
M.pyramidFoot106=h=>{
 const e=E(h),m=['№9 · элементы и правильность','№10 · положение проекции'];
 h.innerHTML=S('ppMode','Действие',m)+'<p id="ppTask"></p><div id="ppFields" class="frac-form"></div><p id="ppCoord" aria-live="polite"></p><div id="ppFig"></div><button id="ppCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function get(){return ['ppX','ppY'].map(k=>{const s=e(k).value.trim().replace('−','-').replace(',','.');return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)?Number(s):NaN;});}
 const coord=(x,y)=>'H('+String(x).replace('-', '−').replace('.',',')+'; '+String(y).replace('-', '−').replace('.',',')+')';
 function valid(v){return v.every(x=>Number.isFinite(x)&&Math.abs(x)<=2&&x*2===Math.trunc(x*2));}
 const i=()=>e('ppMode').selectedIndex-1,cases=['В центре','Внутри, не в центре','На границе','Вне квадрата'];
 function draw(show=false){const v=get();if(!valid(v)){e('ppCoord').textContent='Координаты H пока не заданы верно.';e('ppFig').replaceChildren();return;}const [x,y]=v;e('ppCoord').textContent=coord(x,y);const H=X([x,y,0]),S0=X([x,y,2.1]),points=vertices.map(X);
  let g=poly([[-2,-2,0],[2,-2,0],[2,2,0],[-2,2,0]].map(X),'#edf4f5')+poly(points,'#d1e8e7');
  g+=points.map((p,k)=>L(p,S0,'#2b5f73',k===0||k===1)+dot(p,'ABCD'[k])).join('')+dot(S0,'S')+L(S0,H,'#ae592c',true)+dot(H,'H');
  if(show){const q=[H[0],H[1]-12],b=[H[0]+12,H[1]-7];g+=L(q,b)+L(b,[H[0]+12,H[1]+5]);}
  e('ppFig').innerHTML=box(g+T(225,237,'Основание квадрата и его плоскость'),251);
 }
 function reset(){if(!e('ppMode').value)e('ppMode').selectedIndex=1;
  e('ppTask').textContent='Квадрат имеет вершины (±1; ±1). Введи сами координаты x и y точки H: от −2 до 2 с шагом 0,5. Подойдёт запятая или точка. Вершина S находится прямо над H.';
  e('ppFields').innerHTML=F('ppX','Координата x точки H')+F('ppY','Координата y точки H')+
  S('ppPos','Где H?',cases)+S('ppRight','Пирамида правильная?',yes)+(i()===0?F('ppSides','Боковых граней'):'');
  for(const [k,v] of [['ppX',i()===0?'0':'1,5'],['ppY','0']]){e(k).inputMode='decimal';e(k).value=v;}
  hook(e,'ppFields',()=>{draw(false);stat(e,'Положение изменено. Проверь заново.');},check);draw();stat(e,'Сравни координаты H с границами квадрата.');
 }
 function check(){const z=get();if(!valid(z)){stat(e,'Введите координаты от −2 до 2 с шагом 0,5: например 1,5 или 1.5.',false);return;}
 const [x,y]=z,r=Math.max(Math.abs(x),Math.abs(y)),k=r===0?0:r<1?1:r===1?2:3;
 try{
  if(e('ppPos').value!==cases[k]||e('ppRight').value!==yes[k===0?0:1]||i()===0&&!eqv(e,'ppSides',4)){stat(e,'Внутри |x|<1 и |y|<1; на границе равенство при условии, что другая координата не выходит за квадрат. Правильная пирамида — только при H в центре.',false);return;}
 }catch(x){stat(e,x.message,false);return;}
 draw(true);stat(e,'Верно. '+coord(x,y)+' '+(k===2?(Math.abs(x)===1&&Math.abs(y)===1?'в вершине квадрата (на границе)':'на стороне квадрата (на границе)'):cases[k].toLowerCase())+'. SH перпендикулярен плоскости основания.',true);
 }
 e('ppMode').onchange=reset;e('ppCheck').onclick=check;reset();
};
M.cutPyramid106=h=>{
 const e=E(h),planes=['Параллельная основанию','Наклонная'];
 h.innerHTML='<div id="cpParams" class="frac-form">'+N('cpH','Уровень сечения, % высоты',50,0,100)+S('cpPlane','Плоскость',planes)+S('cpYes','Получена невырожденная усечённая пирамида?',yes)+S('cpSides','Боковые грани усечённой пирамиды',['Трапеции','Треугольники','Нельзя назвать усечённой пирамидой'])+'</div><div id="cpPic"></div><button id="cpCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 e('cpPlane').selectedIndex=1;
 function draw(show=false){const a=e('cpH').valueAsNumber;if(!Number.isInteger(a)||a<0||a>100){e('cpPic').replaceChildren();return;}
 const H=2.35,Q=[0,0,H],p=a/100,par=e('cpPlane').value===planes[0];
 const pts=vertices.map(([x,y])=>{const q=par?p:Math.max(0,Math.min(1,(H*p+.32*x)/(H+.32*x)));return [x*(1-q),y*(1-q),H*q];});
 const b=vertices.map(X),t=pts.map(X),top=X(Q);
 let g=poly(b,'#d7ede5')+b.map((u,i)=>L(u,top,'#76899e',true)).join('');
 for(const i of [0,1,2,3])g+=poly([b[i],b[(i+1)%4],t[(i+1)%4],t[i]],shade[i]);
 g+=poly(t,show?'#92d9c9':'#b9e1d9')+dot(top,'S');
 e('cpPic').innerHTML=box(g+T(224,240,'Уровень '+a+'% · '+(par?'параллельная плоскость':'наклонная плоскость')),257);
 }
 function check(){const h=e('cpH').valueAsNumber;if(!Number.isInteger(h)||h<0||h>100){stat(e,'Уровень должен быть от 0 до 100%.',false);return;}
 const expected=h>0&&h<100&&e('cpPlane').value===planes[0];
 if(e('cpYes').value!==yes[expected?0:1]||e('cpSides').selectedIndex!==(expected?1:3)){stat(e,'Для невырожденной усечённой пирамиды выбирают внутреннее параллельное сечение. Грани тогда трапеции.',false);return;}
 draw(true);stat(e,expected?'Верно. Два подобных основания, боковые грани — трапеции.':'Верно. Параллельное внутреннее сечение необходимо; крайние или наклонные положения не подходят.',true);
 }
 e('cpCheck').onclick=check;hook(e,'cpParams',()=>{draw(false);stat(e,'Плоскость изменена. Проверь заново.');},check);draw();stat(e,'Сравни плоскости оснований и исключи крайние положения.');
};
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="24"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const eqv=(e,k,v)=>eq(parse(e(k).value),parse(v)),f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h];
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1c4056" font-size="14">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Кривые и касательные в общей шкале">${g}</svg></div>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
function plot(fns,l,r,t=[],caption='График в заданном интервале'){
 const xs=Array.from({length:81},(_,i)=>l+(r-l)*i/80),vals=fns.flatMap(k=>xs.map(k)),lo=Math.min(0,...vals),hi=Math.max(.2,...vals),X=x=>55+338*(x-l)/(r-l),Y=y=>197-153*(y-lo)/(hi-lo);
 const make=(pts)=>pts.map(([x,y])=>[X(x).toFixed(2),Y(y).toFixed(2)].join(' ')).join('L');
 const curve=fns.map((k,i)=>`<path d="M${make(xs.map(x=>[x,k(x)]))}" stroke="${i?'#7c589c':'#08766c'}" stroke-width="2.6" fill="none"/>`).join('');
 const slopes=t.map(([x,y,k])=>`<path d="M${make([[l,y+k*(l-x)],[r,y+k*(r-x)]])}" stroke="#a25737" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#a25737"/>`).join('');
 const ticks=Array.from({length:5},(_,i)=>{const x=l+(r-l)*i/4, y=lo+(hi-lo)*i/4,fmt=v=>Number(v.toFixed(2)).toLocaleString('ru-RU');
 return `<path d="M55 ${Y(y)}H393 M${X(x)} 44V197" stroke="#c0d6df"/>`+T(27,Y(y)+4,fmt(y))+T(X(x),221,fmt(x));
 }).join('');
 return box('<defs><clipPath id="prim107clip"><rect x="55" y="44" width="338" height="153"/></clipPath></defs>'+ticks+`<path d="M55 ${Y(0)}H393 M${X(Math.max(l,0))} 44V197" stroke="#456d80"/><g clip-path="url(#prim107clip)">${curve}${slopes}</g>`+T(226,241,caption),255);
}
function study(h,rows){
 const e=E(h);
 h.innerHTML=S('apMode','Действие',rows.map(o=>o.name))+'<h3 id="apText"></h3><div id="apPic"></div><div id="apFields" class="frac-form"></div><button id="apCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 let a;
 function reset(){
  if(!e('apMode').value)e('apMode').selectedIndex=1;a=rows[e('apMode').selectedIndex-1];e('apText').textContent=a.text;e('apPic').innerHTML=a.fig?.(false)||'';
  e('apFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('ap'+i,l,o):F('ap'+i,l)).join('');
  hook(e,'apFields',()=>{e('apPic').innerHTML=a.fig?.(false)||'';stat(e,'Ответ изменён. Проверь заново.');},check);stat(e,'Проверь, какой шаг следует выполнить первым.');
 }
 function check(){
  for(const [i,[l,v,o,h]] of a.fields.entries()){
   try{if(o?e('ap'+i).value!==v:!eqv(e,'ap'+i,v)){stat(e,h,false);return;}}
   catch(x){stat(e,x.message,false);return;}
  }
  e('apPic').innerHTML=a.fig?.(true)||'';stat(e,'Верно. '+a.done,true);
 }
 e('apMode').onchange=reset;e('apCheck').onclick=check;reset();
}
const dif=[
 ['№1 · постоянная и степень','3x³−2x+8','9x²−2','9x²+6','8','0',7,x=>3*x**3-2*x+8,[-1.5,2],1],
 ['№2 · произведение','(x²+1)(x−2)','3x²−4x+1','2x','(2x)(x−2)','x²+1',0,x=>(x*x+1)*(x-2),[-1,2],1],
 ['№2 · частное','(x+1)/x','−1/x²','1','1+x⁻¹','Исходно x≠0',-1,x=>1+1/x,[.25,2],1]
];
M.derivativeReview107=h=>study(h,dif.map(([name,t,correct,wrong,sub,n,s,g,dom,p],k)=>({
 name,text:'Найди производную '+t+' и наклон при x=1.'+(k===2?' Сохрани область определения.':''),
 fields:[pick('Производная',correct,[wrong,correct,'0'],k===0?'Постоянная исчезает; производная x³ равна 3x².':k===1?'Примени u′v+uv′, затем приведи подобные.':'Можно представить исходное выражение как 1+x⁻¹.'),
 ...(k===2?[pick('Область','x≠0',['Любые x','x≠0','x=0'],'Знаменатель исходной функции не равен нулю.')]:[]),
 f('Наклон при x=1, точное значение',s,'Подставь x=1 в производную.')],
 fig:ok=>plot([g],...dom,ok?[[p,g(p),s]]:[],'Исходная кривая; пунктир — касательная'),
 done:'Наклон касательной при x=1 равен '+s+'.'
})));
M.primitiveFamily107=h=>{
 const e=E(h),rows=[
 ['№4 · определение','6x−2','3x²−2x+C','3x²−2x+Cx',x=>3*x*x-2*x,'6x−2'],
 ['№6 · линейность','3x²+4','x³+4x+C','x³+4+C',x=>x*x*x+4*x,'3x²+4'],
 ['№8 · семейство и начальное условие','2x','x²+C','x²+Cx',x=>x*x,'2x']
 ];
 h.innerHTML=S('ffMode','Действие',rows.map(x=>x[0]))+'<p id="ffText"></p><div class="frac-form" id="ffFields"></div><div id="ffPic"></div><button id="ffCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const get=()=>Math.max(0,e('ffMode').selectedIndex-1);
 function draw(show=false){const k=e('ffC').valueAsNumber;if(!Number.isInteger(k)||Math.abs(k)>6){e('ffPic').replaceChildren();return;}
 const g=rows[get()][4];e('ffPic').innerHTML=plot([g,x=>g(x)+k],-2,2,[],show?'F и F+C; производные одинаковы':'Один график сдвинут по вертикали');}
 function reset(){if(!e('ffMode').value)e('ffMode').selectedIndex=1;const i=get(),z=rows[i];
 e('ffText').textContent='Дана f(x)='+z[1]+'. Выбери семейство первообразных и проверь производную.'+(i===2?' Затем выполни F(0)=4.':'');
 e('ffFields').innerHTML=N('ffC','Сдвиг C',i===2?1:3,-6,6)+S('ffForm','Первообразная',[z[3],z[2],'Только одна функция без константы'])+S('ffCheckDer','Результат дифференцирования',[z[5],'0','Добавляется C'])+
 (i===1?S('ffLaw','Какое свойство использовано?',['Линейность интеграла','Интеграл произведения равен произведению интегралов']):'');
 hook(e,'ffFields',()=>{draw(false);stat(e,'Сдвиг или ответ изменён. Проверь заново.');},check);draw(false);stat(e,'Сравни наклоны двух графиков на одной шкале.');}
 function check(){const i=get(),k=e('ffC').valueAsNumber;
 if(!Number.isInteger(k)||Math.abs(k)>6){stat(e,'Выбери сдвиг от −6 до 6.',false);return;}
 if(e('ffForm').selectedIndex!==2||e('ffCheckDer').selectedIndex!==1||i===1&&e('ffLaw').selectedIndex!==1){stat(e,'Продифференцируй семейство. C исчезает, Cx — нет. Интеграл линейный по сумме.',false);return;}
 if(i===2&&k!==4){stat(e,'Подставь 0 в x²+C: F(0)=C.',false);return;}
 draw(true);stat(e,'Верно. Производная совпадает с f(x) при любом постоянном C.'+(i===2?' Для F(0)=4 выбран C=4.':''),true);
 }
 e('ffMode').onchange=reset;e('ffCheck').onclick=check;reset();
};
const types=['постоянная','степень','косинус','синус','обратный cos²','обратный sin²'];
const rules=[
 ['3','3x+C','3+C','x∈ℝ','3',x=>3*x,[-1.3,1.3]],
 ['x²','x³/3+C','x³+C','x∈ℝ','x²',x=>x**3/3,[-1.3,1.3]],
 ['cos x','sin x+C','−sin x+C','x∈ℝ','cos x',Math.sin,[-1.3,1.3]],
 ['sin x','−cos x+C','cos x+C','x∈ℝ','sin x',x=>-Math.cos(x),[-1.3,1.3]],
 ['1/cos²x','tg x+C','−tg x+C','cos x≠0','1/cos²x',Math.tan,[-1,1]],
 ['1/sin²x','−ctg x+C','ctg x+C','sin x≠0','1/sin²x',x=>-1/Math.tan(x),[.5,2.5]]
],alt=[
 ['5','5x+C','x/5+C','x∈ℝ','5',x=>5*x,[-1.2,1.2]],
 ['x³','x⁴/4+C','x⁴+C','x∈ℝ','x³',x=>x**4/4,[-1.2,1.2]],
 ['2cos x','2sin x+C','−2sin x+C','x∈ℝ','2cos x',x=>2*Math.sin(x),[-1.3,1.3]],
 ['2sin x','−2cos x+C','2cos x+C','x∈ℝ','2sin x',x=>-2*Math.cos(x),[-1.3,1.3]],
 ['2/cos²x','2tg x+C','−2tg x+C','cos x≠0','2/cos²x',x=>2*Math.tan(x),[-1,1]],
 ['2/sin²x','−2ctg x+C','2ctg x+C','sin x≠0','2/sin²x',x=>-2/Math.tan(x),[.5,2.5]]
];
M.primitiveTable107=h=>study(h,[rules,alt].flatMap((ss,j)=>ss.map(([orig,v,bad,dom,d,g,range],i)=>({
 name:'№'+(j?7:5)+' · '+types[i],text:'Найди ∫('+orig+')dx на любом интервале области определения.',
 fields:[
 pick('Семейство',v,[bad,v,'C'],'Учитывай коэффициент, знак и постоянную интегрирования. Проверь дифференцированием.'),
 pick('Где ищем первообразную?',dom,['x∈ℝ','cos x≠0','sin x≠0'],'Сначала исключи нули знаменателя; постоянная может выбираться отдельно по интервалам.'),
 pick('Производная найденной функции',d,[d,'−('+d+')','0'],'Правильная производная возвращает подынтегральную функцию.')],
 fig:ok=>ok?plot([g],...range,[],'Один пример первообразной, C=0'):'',
 done:'Проверено обратным дифференцированием. Константа выбирается на каждом интервале.'
}))));
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const entry=(label,v,wrong,why)=>({label,v,wrong,why});
function stages(h,rows){
 const e=E(h);
 h.innerHTML=S('ibMode','Печатный номер',rows.map(x=>x.name))+'<h3 id="ibTitle"></h3><div id="ibFlow"></div><div id="ibInput" class="frac-form"></div><button id="ibCheck" type="button">Принять шаг</button> <button id="ibReset" type="button">Сбросить цепочку</button><p id="modelOut" role="status" class="status"></p>';
 let row,i;
 function draw(){
  const z=row.steps[i];
  e('ibTitle').textContent=row.expr;
  e('ibFlow').innerHTML='<ol aria-label="Математическая цепочка">'+row.steps.slice(0,i).map((x,j)=>'<li style="margin:.25rem 0;padding:.45rem .7rem;background:'+(j%2?'#e8e0f2':'#e0f0ed')+';border-radius:.45rem"><strong>'+safe(x.label)+':</strong> '+safe(x.v)+'</li>').join('')+'</ol>';
  e('ibInput').innerHTML=z?S('ibAnswer',z.label,[...z.wrong.slice(0,i%2),z.v,...z.wrong.slice(i%2)]):'';
  e('ibCheck').disabled=!z;
  if(z)e('ibAnswer').oninput=()=>stat(e,'Проверь, следует ли этот шаг из предыдущего.');
 }
 function reset(){if(!e('ibMode').value)e('ibMode').selectedIndex=1;row=rows[e('ibMode').selectedIndex-1];i=0;draw();stat(e,'Сначала запиши свой прогноз, затем собери цепочку.');}
 function check(){
  const z=row.steps[i];if(!z)return;
  if(e('ibAnswer').value!==z.v){stat(e,z.why,false);return;}
  i++;draw();stat(e,i===row.steps.length?'Верно. '+row.done:'Шаг принят. Продолжай цепочку.',true);(e('ibAnswer')||e('ibReset')).focus();
 }
 e('ibCheck').onclick=check;e('ibReset').onclick=reset;e('ibMode').onchange=reset;reset();
}
M.intSub108=h=>stages(h,[
 {name:'№9 · линейная замена',expr:'∫ 2(2x+1)³ dx',steps:[
 entry('Новая переменная','u=2x+1',['u=(2x+1)³','u=2x'],'Замени внутреннее выражение целиком.'),
 entry('Дифференциал','du=2 dx',['du=dx','du=x dx'],'Производная 2x+1 равна 2.'),
 entry('Интеграл после замены','∫u³ du',['2∫u³ du','∫u² du'],'Множитель 2 вместе с dx целиком превращается в du.'),
 entry('Ответ в x','(2x+1)⁴/4+C',['(2x+1)⁴+C','(2x+1)³/3+C'],'Проинтегрируй u³ и вернись к x.'),
 entry('Проверка производной','2(2x+1)³',['(2x+1)³','8(2x+1)³'],'При производной внешняя степень сокращает 4; внутренняя производная 2.')],
 done:'Обратное дифференцирование восстановило исходное выражение.'},
 {name:'№11 · логарифмический результат',expr:'∫ 2x/(x²+1) dx',steps:[
 entry('Новая переменная','u=x²+1',['u=2x','u=x²'],'Выбери знаменатель целиком.'),
 entry('Дифференциал','du=2x dx',['du=x dx','du=2 dx'],'Производная x²+1 равна 2x.'),
 entry('Интеграл после замены','∫du/u',['∫u du','∫du/u²'],'Производная внутренней функции стоит в числителе.'),
 entry('Почему модуль можно не писать?', 'x²+1>0 при любом x',['x²+1<0','Логарифм определён для отрицательных аргументов'],'В исходном знаменателе 1+x² всегда положительно.'),
 entry('Ответ в x','ln(x²+1)+C',['1/(x²+1)+C','ln x+C'],'∫du/u=ln|u|+C.'),
 entry('Проверка производной','2x/(x²+1)',['1/(x²+1)','2/(x²+1)'],'В числитель входит производная x²+1.')],
 done:'Семейство ln(x²+1)+C определено на всей ℝ.'},
 {name:'№13 · тригонометрия и коэффициент',expr:'∫ sin(3x) dx',steps:[
 entry('Новая переменная','u=3x',['u=x','u=sin x'],'Преобразуй аргумент синуса.'),
 entry('Чем заменить dx?','du/3',['du','3 du'],'Дифференцируй u=3x и раздели на 3.'),
 entry('Интеграл после замены','(1/3)∫sin u du',['3∫sin u du','∫cos u du'],'Постоянная 1/3 остаётся снаружи.'),
 entry('Ответ в x','−cos(3x)/3+C',['cos(3x)/3+C','−cos(3x)+C'],'Интеграл sin u равен −cos u + C.'),
 entry('Проверка производной','sin(3x)',['3sin(3x)','−sin(3x)'],'Минус сокращается, а множитель 3 компенсирует делитель.')],
 done:'Производная ответа ровно sin(3x).'}
]);
M.intParts108=h=>stages(h,[
 {name:'№10 · произведение с экспонентой',expr:'∫ xeˣ dx',steps:[
 entry('Выбор u и dv','u=x, dv=eˣ dx',['u=xeˣ, dv=dx','u=eˣ, dv=x dx'],'Выбирай u так, чтобы после дифференцирования интеграл упростился.'),
 entry('Найди du и v','du=dx, v=eˣ',['du=x dx, v=eˣ','du=eˣ dx, v=x'],'Производная x равна 1, первообразная eˣ равна eˣ.'),
 entry('Формула по частям','xeˣ−∫eˣ dx',['xeˣ+∫eˣ dx','∫x dx · ∫eˣ dx'],'Используй uv−∫vdu.'),
 entry('Ответ','xeˣ−eˣ+C',['xeˣ+eˣ+C','xeˣ+C'],'Из произведения вычти остаточный интеграл.'),
 entry('Проверка производной','eˣ+xeˣ−eˣ=xeˣ',['xeˣ−eˣ','eˣ+xeˣ+eˣ'],'У первого слагаемого два члена по правилу произведения.')],
 done:'Проверено правилом дифференцирования произведения.'},
 {name:'№12 · произведение с косинусом',expr:'∫ x cos x dx',steps:[
 entry('Выбор u и dv','u=x, dv=cos x dx',['u=cos x, dv=x dx','u=x cos x, dv=dx'],'Положи u=x, чтобы осталось простое тригонометрическое выражение.'),
 entry('Найди du и v','du=dx, v=sin x',['du=x dx, v=sin x','du=dx, v=−sin x'],'Производная sin x равна cos x.'),
 entry('Формула по частям','x sin x−∫sin x dx',['x sin x+∫sin x dx','x cos x−∫cos x dx'],'Второй интеграл вычитается.'),
 entry('Ответ','x sin x+cos x+C',['x sin x−cos x+C','x cos x+C'],'∫sin x dx=−cos x+C, поэтому знак превращается в плюс.'),
 entry('Проверка производной','sin x+x cos x−sin x=x cos x',['sin x+x cos x+sin x','x sin x'],'Дополнительные члены должны уничтожиться.')],
 done:'Знак проверен производной: она равна x cos x.'}
]);
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="26"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const f=(l,v,h)=>[l,v,null,h],pick=(l,v,o,h)=>[l,v,o,h],eqv=(e,k,v)=>eq(parse(e(k).value),parse(v));
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1c4056" font-size="14">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 460 ${n}" role="img" aria-label="График, пределы и выделенная площадь">${g}</svg></div>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const zero=()=>0;
function pic(fns,l,r,regions=[],rects=0,caption='График с общей шкалой'){
 const line=(g,a,b,n=100)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,g(x)];});
 const maps=fns.map(g=>line(g,l,r)),y=maps.flat().map(p=>p[1]),lo=Math.min(0,...y),hi=Math.max(.2,...y);
 const X=x=>62+329*(x-l)/(r-l),Y=v=>199-146*(v-lo)/(hi-lo),fmt=v=>Number(v.toFixed(2)).toLocaleString('ru-RU');
 const k=(ps)=>ps.map(([x,y])=>X(x).toFixed(2)+' '+Y(y).toFixed(2)).join('L');
 let g='';
 for(let i=0;i<=4;i++){
  const x=l+(r-l)*i/4,v=lo+(hi-lo)*i/4;
  g+=`<path d="M62 ${Y(v)}H391 M${X(x)} 53V199" stroke="#bdd3df"/>`+T(32,Y(v)+4,fmt(v))+T(X(x),222,fmt(x));
 }
 if(rects){const h=(r-l)/rects,ff=fns[0];for(let j=0;j<rects;j++){const x=l+j*h;g+=`<rect x="${X(x)}" y="${Y(ff(x))}" width="${X(x+h)-X(x)}" height="${Y(0)-Y(ff(x))}" fill="#dce8f7" stroke="#557b98"/>`;}}
 g+=regions.map(([a,b,f1,f2])=>`<path d="M${k(line(f1,a,b,60))}L${k(line(f2,b,a,60))}Z" fill="#a5dccd" opacity=".8"/>`).join('');
 g+=maps.map((a,i)=>`<path d="M${k(a)}" stroke="${i?'#775796':'#087a6b'}" stroke-width="2.5" fill="none"/>`).join('');
 g+=`<path d="M62 ${Y(0)}H391 M62 52V199" stroke="#41667c"/>`+T(224,244,caption);
 return box(g,260);
}
function model(h,rows,custom){
 const e=E(h);let a;
 h.innerHTML=S('arMode','Печатный номер',rows.map(x=>x.n))+'<h3 id="arText"></h3><div id="arPic"></div><div id="arFields" class="frac-form"></div><button id="arCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 function reset(){
  if(!e('arMode').value)e('arMode').selectedIndex=1;a=rows[e('arMode').selectedIndex-1];
  e('arText').textContent=a.t;
  if(a.custom){custom(a,e);return;}
  e('arPic').innerHTML=a.fig(false);e('arFields').innerHTML=a.fields.map(([l,_,o],i)=>o?S('ar'+i,l,o):F('ar'+i,l)).join('');
  hook(e,'arFields',()=>{e('arPic').innerHTML=a.fig(false);stat(e,'Ответ изменён. Проверь заново.');},check);e('arCheck').onclick=check;stat(e,'Предскажи результат и уточни пределы.');
 }
 function check(){for(const [i,[l,v,o,h]] of a.fields.entries()){
  try{if(o?e('ar'+i).value!==v:!eqv(e,'ar'+i,v)){stat(e,h,false);return;}}
  catch(x){stat(e,x.message,false);return;}}
 e('arPic').innerHTML=a.fig(true);stat(e,'Верно. '+a.done,true);}
 e('arMode').onchange=reset;reset();
}
M.defInt109=h=>model(h,[
 {n:'№14 · приближение и точное значение',custom:true,t:'Под графиком y=x+1 на [0;2] построй левые прямоугольники. Предскажи нижнюю сумму, затем вычисли точную площадь.'},
 {n:'№15 · площадь между линиями',t:'Найди площадь между y=2x и y=x². Сами точки пересечения дают пределы.',fields:[
 f('Левый предел',0,'Из 2x=x² следует x=0 или x=2.'),
 f('Правый предел',2,'Из 2x=x² следует x=0 или x=2.'),
 pick('Верхняя функция на интервале','2x',['2x','x²','Ни одна'],'Проверь x=1: 2>1.'),
 f('Площадь','4/3','Интегрируй 2x−x². На x=2 получишь 4−8/3.')],
 fig:s=>pic([x=>2*x,x=>x*x],0,2,s?[[0,2,x=>2*x,x=>x*x]]:[],0,'Площадь между кривыми на [0;2]'),
 done:'Первообразная x²−x³/3; F(2)−F(0)=4/3.'},
 {n:'№16 · Ньютон–Лейбниц',t:'Вычисли ∫₀²x³ dx. Сравни площадь с прямоугольником высоты 8.',fields:[
 pick('Первообразная','x⁴/4',['x⁴','x⁴/4','3x²'],'Увеличь показатель и раздели на него.'),
 f('F(2)',4,'2⁴/4=4.'),
 f('F(0)',0,'0⁴=0.'),
 f('Площадь',4,'Вычти нижнюю границу из верхней.')],
 fig:s=>pic([x=>x**3],0,2,s?[[0,2,x=>x**3,zero]]:[],0,'Площадь под x³ на [0;2]'),done:'S=F(2)−F(0)=4.'},
 {n:'№17 · площадь и знак',t:'На [0;2] график y=x−1 пересекает ось. Вычисли знаковый интеграл и отдельно площадь.',fields:[
 f('Координата пересечения',1,'Реши x−1=0.'),
 f('Знаковый интеграл',0,'Половины равны по модулю и противоположны по знаку.'),
 f('Площадь',1,'Сложи два треугольника по 1/2.')],
 fig:s=>pic([x=>x-1],0,2,s?[[0,1,zero,x=>x-1],[1,2,x=>x-1,zero]]:[],0,'Знак интеграла не меняет геометрическую площадь'),done:'Две площади по 1/2. Интеграл 0, площадь 1.'}
],(a,e)=>{
 e('arFields').innerHTML=N('riN','Число прямоугольников',4,2,20)+F('riLow','Левая сумма')+S('riReason','Сумма по отношению к площади',['Меньше','Равна','Больше'])+F('riExact','Точная площадь');
 const fun=x=>x+1,read=()=>e('riN').valueAsNumber;
 function valid(n){return Number.isInteger(n)&&n>=2&&n<=20;}
 function draw(s=false){const n=read();e('arPic').innerHTML=valid(n)?pic([fun],0,2,s?[[0,2,fun,zero]]:[],s?0:n,s?'Точная площадь под графиком':'Левые прямоугольники под возрастающим графиком'):'';}
 function check(){const n=read();if(!valid(n)){stat(e,'Выбери целое число прямоугольников от 2 до 20.',false);return;}
 try{
  if(!eqv(e,'riLow',ratText(rat(BigInt(4*n-2),BigInt(n))))||e('riReason').value!=='Меньше'){stat(e,'Высота каждого прямоугольника берётся в левом конце. Их сумма 4−2/n, она меньше площади.',false);return;}
  if(!eqv(e,'riExact',4)){stat(e,'Проверь разность на границах для x²/2+x.',false);return;}
 }catch(x){stat(e,x.message,false);return;}
 draw(true);stat(e,'Верно. При увеличении n зазор 2/n уменьшается. Точная площадь 4.',true);
 }
 hook(e,'arFields',()=>{draw(false);stat(e,'Условия изменились. Пересчитай сумму.');},check);e('arCheck').onclick=check;draw();stat(e,'Сравни рисунок и свой прогноз до проверки.');
});
const cases=[
 [18,'объём','y=x+2, [0;1]','π(x+2)²','π(x+2)',x=>x+2,1,'19/3'],
 [18,'работа','F=3x², [0;2]','3x²','9x⁴',x=>3*x*x,2,'8'],
 [18,'путь','v=t−2, [0;4]','|t−2|','t−2',x=>x-2,4,'4'],
 [19,'объём','y=2x, [0;3]','4πx²','2πx',x=>2*x,3,'36'],
 [19,'работа','F=2x+1, [0;3]','2x+1','(2x+1)²',x=>2*x+1,3,'12'],
 [19,'путь','v=t+1, [0;3]','t+1','(t+1)²',x=>x+1,3,'15/2'],
 [20,'объём','y=√x, [0;4]','πx','π√x',Math.sqrt,4,'8'],
 [20,'работа','F=4−x, [0;4]','4−x','(4−x)²',x=>4-x,4,'8'],
 [20,'путь','v=1−t, [0;3]','|1−t|','1−t',x=>1-x,3,'5/2'],
 [30,'площадь','y=3−x и y=1, [0;2]','2−x','3−x',x=>3-x,2,'2'],
 [30,'работа','F=x²+2, [0;2]','x²+2','(x²+2)²',x=>x*x+2,2,'20/3'],
 [30,'путь','v=t−1, [0;3]','|t−1|','t−1',x=>x-1,3,'5/2']
];
M.appliedInt109=h=>model(h,cases.map(([n,name,desc,val,bad,g,r,w])=>{
 const q=name==='путь'?x=>Math.abs(g(x)):g,l=name==='площадь'?()=>1:zero;
 return {
 n:'№'+n+' · '+name,t:(name==='объём'?'При вращении вокруг Ox найди коэффициент при π: ':name==='работа'?'F в ньютонах, x в метрах. Найди работу в джоулях: ':name==='путь'?'v в м/с, t в секундах. Найди путь: ':'Найди площадь между линиями: ')+desc+'.',
 fields:[
 pick('Подынтегральное выражение',val,[bad,val,'Только значение в конце интервала'],name==='объём'?'Диск имеет площадь πr².':name==='путь'?'Интегрируй модуль скорости, учитывая смену знака.':name==='работа'?'Работа — интеграл силы по координате.':'Вычти нижнюю функцию из верхней.'),
 f('Верхний предел',r,'Возьми фактическую границу из условия.'),
 f('Точный результат'+(name==='объём'?' без π':''),w,'Вычисли интеграл с учётом границ и, если нужно, разбиения.')],
 fig:s=>pic(name==='путь'?[g,q]:name==='площадь'?[g,l]:[q],0,r,s&&name!=='объём'?[[0,r,q,l]]:[],0,name==='объём'?'Профиль радиуса дисков вдоль Ox':name==='путь'?'Скорость и её модуль':'Подынтегральная область'),
 done:'Получено '+w+(name==='объём'?'π куб. ед.':name==='работа'?' Дж':name==='путь'?' м':' кв. ед.')+'.'
 };
}));
})();
;(()=>{
const M=globalThis.SERIES_MODELS,E=h=>i=>h.querySelector('#'+i),S=(id,n,v)=>'<label>'+safe(n)+'<select id="'+id+'"><option value="">Выбери</option>'+v.map(x=>'<option>'+safe(x)+'</option>').join('')+'</select></label>',F=(id,n,lim=24)=>'<label>'+safe(n)+'<input id="'+id+'" inputmode="text" maxlength="'+lim+'"></label>';
const N=(id,n,v,min,max)=>'<label>'+safe(n)+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+v+'"></label>';
const stat=(e,s,ok)=>{const o=e('modelOut');o.textContent=s;if(ok===undefined)delete o.dataset.ok;else o.dataset.ok=ok;};
const T=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="#1d4158" font-size="15">${safe(s)}</text>`;
const box=(g,n)=>`<div class="svgframe"><svg viewBox="0 0 450 ${n}" role="img" aria-label="Данные и частоты">${g}</svg></div>`;
const hook=(e,id,change,check)=>{for(const x of e(id).querySelectorAll('input,select')){x.oninput=change;if(x.tagName==='INPUT')x.onkeydown=k=>{if(k.key==='Enter'&&!k.isComposing){k.preventDefault();check();}};}};
const eqv=(e,id,v,d=1)=>eq(parse(e(id).value),rat(BigInt(v),BigInt(d)));
const arr=e=>e.trim().split(/[; ,]+/u).filter(Boolean);
const opted=(a,b)=>a===b;
const table=(rows)=>'<table style="width:100%;text-align:center"><tbody>'+rows.map(a=>'<tr>'+a.map(x=>'<td style="padding:.3rem;border:1px solid #8daebf">'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
M.sampleDesign110=h=>{
 const e=E(h),mode=['№22 · кто наблюдается','№23 · способ отбора','№24 · пределы вывода'];
 h.innerHTML=S('smMode','Действие',mode)+'<p id="smTask"></p><div id="smFields" class="frac-form"></div><div id="smPic"></div><button id="smCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('smMode').selectedIndex-1);
 function draw(show=false){const i=ix(),method=e('smHow')?.selectedIndex||0;
 const sel=i===0?[1,4,8,11]:method===1?[1,2,3,4,5,6]:method===2?[1,4,8,11]:method===3?[1,3,5,7,9,11]:[],bad=[2,5,6,8,9,10];
 let g='';
 for(let k=1;k<=12;k++){const x=54+((k-1)%6)*63,y=31+Math.floor((k-1)/6)*78;
  const c=k<=6?'#d4eddf':'#e5ddf2';
  g+=`<rect x="${x-23}" y="${y-14}" width="46" height="37" rx="8" fill="${c}" stroke="${sel.includes(k)?'#086d65':'#aabac2'}" stroke-width="${sel.includes(k)?3:1}"/>`+T(x,y+10,show&&bad.includes(k)?k+' · брак':k);
 }
 g+=T(225,86,'Группа A выше, B ниже')+T(225,164,'Рамкой отмечены выбранные образцы');
 e('smPic').innerHTML=box(g,179);
 }
 function reset(){if(!e('smMode').value)e('smMode').selectedIndex=1;const i=ix();
 e('smTask').textContent=[
 'Из дневной партии 12 деталей проверили 4. Измеряют длину каждой. Сначала назови совокупность, единицу и выборку.',
 'Две группы деталей из разных смен. Требуется учесть обе группы при проверке доли брака.',
 'В учебной партии две группы. Сравни вывод по одной группе и по всей партии; отбор показан рамками после выбора.'][i];
 e('smFields').innerHTML=i===0?
 S('smPop','Генеральная совокупность',['Все 12 деталей','Только 4 измеренные','Только одна деталь'])+S('smUnit','Единица наблюдения',['Одна деталь','Средняя длина','Вся партия'])+F('smN','Объём выборки'):
 S('smHow','Способ отбора',['Только из смены A','По две детали из каждой смены','По фиксированному нечётному номеру'])+
 (i===1?F('smN','Сколько деталей отобрано?')+S('smClaim','Гарантирует ли отбор из двух групп точный результат?',['Нет','Да']):
 S('smClaim','Почему вывод по одной смене ограничен?',['Другая смена может отличаться','Детали имеют разные номера','Большая выборка всегда смещена'])); 
 hook(e,'smFields',()=>{draw(false);stat(e,'Отбор или прогноз изменился.');},check);draw();stat(e,'Отличай совокупность от отобранных наблюдений.');
 }
 function check(){const i=ix();
 try{
  const good=i===0?e('smPop').selectedIndex===1&&e('smUnit').selectedIndex===1&&eqv(e,'smN',4):
  i===1?e('smHow').selectedIndex===2&&eqv(e,'smN',4)&&e('smClaim').selectedIndex===1:
  e('smHow').selectedIndex===1&&e('smClaim').selectedIndex===1;
  if(!good){stat(e,i===0?'Совокупность — все 12, выборка — лишь 4, единица — одна деталь.':i===1?'Возьми одинаковое число из обеих смен. Это не гарантирует точного результата.':'Выбери отбор только из A, затем объясни, почему вывод по нему не описывает B.',false);return;}
 }catch(x){stat(e,x.message,false);return;}
 draw(true);stat(e,'Верно. '+(i===0?'Термины указаны по условию.':i===1?'Обе группы представлены, но остаётся случайная ошибка.':'Смена B не представлена в выборе из A.'),true);
 }
 e('smMode').onchange=reset;e('smCheck').onclick=check;reset();
};
const bins=['[0;2)','[2;4)','[4;6)','[6;8]'];
const grp=x=>Math.min(3,Math.floor(x/2));
M.variation110=h=>{
 const e=E(h),m=['№25 · дискретный ряд','№25 · интервальный ряд','№26 · анализ интервалов'];
 h.innerHTML=S('vrMode','Действие',m)+'<p id="vrTask"></p><div class="frac-form" id="vrFields"></div><button id="vrCheck" type="button">Проверить</button><div id="vrPic"></div><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>Math.max(0,e('vrMode').selectedIndex-1),fixed=[0,1,2,2,3,3,4,5,6,8];
 function data(){if(ix()===2)return fixed;const raw=arr(e('vrRaw').value);return raw.length>=4&&raw.length<=12&&raw.every(n=>/^[0-8]$/.test(n))?raw.map(Number):null;}
 function reset(){if(!e('vrMode').value)e('vrMode').selectedIndex=1;const i=ix();
 e('vrTask').textContent=i===0?'Введи 4–12 целых значений от 0 до 8. Запиши возрастающие значения вместе с частотами.':i===1?'Введи наблюдения и сгруппируй без двойного учёта. Последний интервал содержит 8.':'Частоты даны в таблице. Найди долю наблюдений меньше 4 и наиболее заполненный интервал.';
 e('vrFields').innerHTML=(i<2?F('vrRaw','Наблюдения через пробел',80):'')+(i===0?F('vrValues','Разные значения по возрастанию',60)+F('vrFreq','Частоты в том же порядке',60):
 i===1?bins.map((q,j)=>F('vr'+j,'Частота '+q)).join(''):F('vrBelow','Доля значений меньше 4')+S('vrMax','Модальный интервал',bins)+F('vrSum','Объём выборки'));
 if(i<2)e('vrRaw').value='0 1 2 2 3 5 6 8';
 hook(e,'vrFields',()=>{draw();stat(e,'Данные изменились. Проверь все частоты ещё раз.');},check);draw();stat(e,'Проверь соглашение о границах интервалов.');
 }
 function draw(ok=false){const a=data();if(!a){e('vrPic').replaceChildren();return;}
 const i=ix(),n=Array.from({length:4},(_,j)=>a.filter(x=>grp(x)===j).length);
 if(i===0){if(ok){const x=[...new Set(a)].sort((a,b)=>a-b);e('vrPic').innerHTML=table([['Значения',...x.map(String)],['Частоты',...x.map(v=>String(a.filter(y=>y===v).length))]]);}else e('vrPic').replaceChildren();}
 else if(ok||i===2)e('vrPic').innerHTML=table([['Интервалы',...bins],['Частоты',...n.map(String)]]);
 else e('vrPic').replaceChildren();
 }
 function check(){const a=data(),i=ix();if(!a){stat(e,'Укажи от 4 до 12 целых чисел в диапазоне 0–8.',false);return;}
 try{
  if(i===0){const values=[...new Set(a)].sort((a,b)=>a-b),freq=values.map(x=>a.filter(y=>x===y).length);
   if(arr(e('vrValues').value).join(' ')!==values.join(' ')||arr(e('vrFreq').value).join(' ')!==freq.join(' ')){stat(e,'Выпиши разные значения по возрастанию и число повторений каждого. Сумма повторений равна объёму выборки.',false);return;}}
  if(i===1&&!bins.every((x,j)=>eqv(e,'vr'+j,a.filter(y=>grp(y)===j).length))){stat(e,'Граница относится к интервалу справа, кроме 8. Проверь, что каждое число учтено один раз.',false);return;}
  if(i===2&&(!eqv(e,'vrBelow',6,10)||e('vrMax').selectedIndex!==2||!eqv(e,'vrSum',10))){stat(e,'Ниже 4 — первые два интервала. Максимум частоты во втором интервале; сложи все частоты.',false);return;}
 }catch(x){stat(e,x.message,false);return;}
 draw(true);stat(e,'Верно. Всего наблюдений '+a.length+'. '+(i===2?'Доля ниже 4 равна 3/5.':'Сумма всех частот совпала.'),true);
 }
 e('vrMode').onchange=reset;e('vrCheck').onclick=check;reset();
};
M.estimate110=h=>{
 const e=E(h),m=['№27 · исходные данные','№28 · середины групп'];
 h.innerHTML=S('esMode','Действие',m)+'<p id="esTask"></p><div class="frac-form" id="esFields"></div><div id="esPic"></div><button id="esCheck" type="button">Проверить</button><p id="modelOut" role="status" class="status"></p>';
 const ix=()=>e('esMode').selectedIndex===2?1:0;
 function read(){
  if(ix()===1){
   const a=[0,1,2].map(j=>e('es'+j).valueAsNumber);
   return a.every(x=>Number.isInteger(x)&&x>=0&&x<=12)&&a.some(x=>x>0)?a:null;
  }
  const a=arr(e('esRaw').value);
  return a.length>=2&&a.length<=12&&a.every(x=>/^[-−+]?\d{1,2}$/.test(x))?a.map(x=>Number(x.replace('−','-'))):null;
 }
 function reset(){if(!e('esMode').value)e('esMode').selectedIndex=1;
 const g=ix();
 e('esTask').textContent=g?'Известны интервалы [0;2), [2;4), [4;6]. Измени частоты и оцени среднее по серединам.':'Введи целые значения. Сравни дисперсию по 1/n и исправленную по 1/(n−1).';
 e('esFields').innerHTML=g?[2,3,1].map((v,j)=>N('es'+j,'Частота '+['[0;2)','[2;4)','[4;6]'][j],v,0,12)).join('')+F('esMean','Среднее по серединам')+
 S('esFlag','Оценка точная для исходных наблюдений?',['Только приближение','Всегда точная']):
 F('esRaw','Наблюдения через пробел',85)+F('esMean','Среднее')+F('esD','Дисперсия по 1/n')+F('esU','Исправленная дисперсия');
 if(!g)e('esRaw').value='2 4 4 6';
 hook(e,'esFields',()=>{draw();stat(e,'Выборка изменена. Пересчитай оценки.');},check);draw();stat(e,'Подпиши, что точно, а что приближённо.');
 }
 function draw(s=false){const a=read();if(!a){e('esPic').replaceChildren();return;}
 if(ix()===1)e('esPic').innerHTML=table([['Середина','1','3','5'],['Частота',...a.map(String)],...(s?[['Произведение',...a.map((x,j)=>String(x*(2*j+1)))]]:[])]);
 else if(s){const n=a.length,k=a.reduce((s,x)=>s+x,0);e('esPic').innerHTML=table([['Объём',String(n)],['Сумма',String(k)],['Среднее',ratText(rat(BigInt(k),BigInt(n)))] ]);}else e('esPic').replaceChildren();
 }
 function check(){const a=read();if(!a){stat(e,ix()===1?'Нужна хотя бы одна ненулевая частота.':'Укажи 2–12 целых чисел от −99 до 99.',false);return;}
 try{
  if(ix()===1){const n=a.reduce((s,x)=>s+x,0),z=a.reduce((s,x,i)=>s+x*(2*i+1),0);
   if(!eqv(e,'esMean',z,n)||e('esFlag').selectedIndex!==1){stat(e,'Раздели взвешенную сумму середин на сумму частот. Настоящие значения внутри групп неизвестны.',false);return;}}
  else{const n=a.length,k=a.reduce((s,x)=>s+x,0),ss=a.reduce((s,x)=>s+x*x,0),p=n*ss-k*k;
   if(!eqv(e,'esMean',k,n)||!eqv(e,'esD',p,n*n)||!eqv(e,'esU',p,n*(n-1))){stat(e,'Сначала вычисли среднее и квадраты отклонений. Делители n и n−1 различаются.',false);return;}}
 }catch(err){stat(e,err.message,false);return;}
 draw(true);stat(e,ix()===1?'Верно. Это оценка по серединам, а не точное восстановление данных.':'Верно. Две дисперсии даны с указанными делителями.',true);
 }
 e('esMode').onchange=reset;e('esCheck').onclick=check;reset();
};
})();
