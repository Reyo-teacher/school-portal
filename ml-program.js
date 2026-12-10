(() => {
 'use strict';
 const catalog=document.getElementById('program');
 const views=[...document.querySelectorAll('.ml-view')];
 for(const view of views){
  const n=Number(view.id.slice(5)), main=view.querySelector('.ml-part-index'), title=main.querySelector('strong');
  title.textContent='Части темы';
  const count=view.querySelectorAll('.ml-part').length;
  for(const [index,card] of [...view.querySelectorAll('.ml-part')].entries()){
   const rule=card.querySelector('.ml-rule');
   const content=rule.textContent.trim().replace(/^Суть\.\s*/,'');
   const pieces=content.split(/(?<=[.!?])\s+(?=[А-ЯЁA-Z])/u);
   if(pieces.length>1){
    const first=rule.querySelector('strong');first.textContent='Главная идея. ';
    rule.replaceChildren(first,document.createTextNode(pieces[0]));
    const tip=document.createElement('ul');
    tip.className='ml-rule-cards';
    for(const sentence of pieces.slice(1)){
     const li=document.createElement('li');li.textContent=sentence;tip.append(li);
    }
    rule.after(tip);
   }
   const footer=document.createElement('nav');footer.className='ml-part-pager';footer.setAttribute('aria-label','Перейти к другой части');
   function link(label,url,primary){
    const a=document.createElement('a');a.className='ent-btn'+(primary?' primary':'');a.textContent=label;a.href=url;footer.append(a);
   }
   if(index)link('← Предыдущая часть','#part-'+n+'-'+index,false);
   if(index+1<count)link('Следующая часть →','#part-'+n+'-'+(index+2),true);
   else if(n<views.length)link('Следующая тема →','#tema-'+(n+1),true);
   else link('К списку тем','#program',true);
   card.append(footer);
  }
  view.querySelector('.ml-end')?.classList.add('ml-end-dormant');
 }
 let previousTopic=0;
 function show() {
  const hash=location.hash.slice(1);
  const byTopic=hash.match(/^tema-(\d{1,2})$/);
  const byPart=hash.match(/^part-(\d{1,2})-(\d{1,2})$/);
  const requested=byTopic||byPart, selected=requested?views[Number(requested[1])-1]:null;
  catalog.hidden=Boolean(selected);
  for(const view of views) view.hidden=view!==selected;
  if(selected){
   const cards=[...selected.querySelectorAll('.ml-part')],active=cards[(byPart?Number(byPart[2]):1)-1]||cards[0];
   for(const c of cards)c.classList.toggle('is-offstage',c!==active);
   selected.querySelectorAll('.ml-part-index a').forEach(link=>{
    if(link.hash==='#'+active.id)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');
   });
   
   previousTopic=Number(requested[1]);
   const target=byPart?active:selected.querySelector('h2');
   target.scrollIntoView({block:'start'});target.focus({preventScroll:true});return;
  }
  const target=!hash||hash==='program'?catalog:document.getElementById(hash);
  if(target&&(hash||previousTopic)){
   const heading=target.matches('.ml-group')?target.querySelector('h2'):target;
   if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1;
   target.scrollIntoView({block:'start'});heading.focus({preventScroll:true});
  }
  previousTopic=0;
 }
 window.addEventListener('hashchange',show);
 if(location.hash)show();
})();
