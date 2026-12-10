(() => {
 'use strict';
 const catalog=document.getElementById('program');
 const views=[...document.querySelectorAll('.ml-view')];
 let previousTopic=0;
 function show() {
  const hash=location.hash.slice(1);
  const topic=hash.match(/^tema-(\d{1,2})$/) || hash.match(/^part-(\d{1,2})-\d{1,2}$/);
  const selected=topic?views[Number(topic[1])-1]:null;
  catalog.hidden=Boolean(selected);
  for(const view of views) view.hidden=view!==selected;
  const target=selected
    ? (hash.startsWith('part-')?document.getElementById(hash):selected.querySelector('h2'))
    : (!hash||hash==='program'?catalog:document.getElementById(hash));
  if(target){
   const focusTarget=target.matches('.ml-group')?target.querySelector('h2'):target;
   if(!focusTarget.hasAttribute('tabindex'))focusTarget.tabIndex=-1;
   target.scrollIntoView({block:'start'});
   if(hash||previousTopic)focusTarget.focus({preventScroll:true});
  }
  previousTopic=selected?Number(topic[1]):0;
 }
 window.addEventListener('hashchange',show);
 if(location.hash)show();
})();
