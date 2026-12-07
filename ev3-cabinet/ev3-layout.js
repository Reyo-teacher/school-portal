(() => {
 'use strict';
 // Apply only to a top-level EV3 page, not the cabinet's embedded previews.
 if (window.top !== window || document.documentElement.hasAttribute('data-ev3-layout-ready')) return;
 const root = document.documentElement;
 const meta = document.querySelector('meta[name="viewport"]');
 if (!meta) return;
 const deviceViewport = meta.content;
 const storageKey = 'ev3:view-layout';
 const deviceWidth = Math.min(screen.width || innerWidth, screen.height || innerHeight);
 const onPhone = deviceWidth <= 680 || (matchMedia('(pointer:coarse)').matches && deviceWidth <= 820);
 if (!onPhone) return;
 let mode;
 try { mode = localStorage.getItem(storageKey) === 'desktop' ? 'desktop' : 'mobile'; }
 catch { mode = 'mobile'; }
 root.dataset.ev3LayoutReady = 'true';
 const panel = document.createElement('aside');
 panel.className = 'ev3-view-switch';
 panel.setAttribute('aria-label','Версия раздела EV3');
 const label = document.createElement('span');
 const button = document.createElement('button');
 button.type = 'button';
 panel.append(label,button);
 const apply = () => {
   const desktop = mode === 'desktop';
   root.dataset.ev3Viewport = mode;
   panel.style.setProperty('--ev3-view-size',desktop?'clamp(1.1rem, 4.15vw, 3.05rem)':'1rem');
   meta.content = desktop ? 'width=1150' : deviceViewport;
   label.textContent = desktop ? 'Версия для ПК' : 'Мобильная версия';
   button.textContent = desktop ? 'Вернуться к мобильной версии' : 'Открыть версию для ПК';
 };
 button.addEventListener('click', () => {
   mode = mode === 'desktop' ? 'mobile' : 'desktop';
   try { localStorage.setItem(storageKey,mode); } catch {}
   apply();
   requestAnimationFrame(() => requestAnimationFrame(() => panel.scrollIntoView({block:'end',behavior:'instant'})));
 });
 const mount = () => {document.body.append(panel);};
 const css=document.createElement('link');
 css.rel='stylesheet';
 css.href=new URL('ev3-layout.css?v=1',document.currentScript.src).href;
 document.head.append(css);
 apply();
 if (document.body) mount(); else document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
