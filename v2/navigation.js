'use strict';
(()=>{
  const menu=$('#menu'), drawer=$('#drawer'), close=$('#drawer .close');
  const curtain=$('#curtain'), page=$('#page');
  function mode(){
    const modal=!drawer.hidden && phone.matches;
    document.body.classList.toggle('modal',modal);
    page.inert=modal;
    if(modal) {
      drawer.setAttribute('role','dialog');
      drawer.setAttribute('aria-modal','true');
    } else {
      drawer.removeAttribute('role');
      drawer.removeAttribute('aria-modal');
    }
  }
  function dismiss(restore=true){
    drawer.hidden=curtain.hidden=true;
    menu.setAttribute('aria-expanded','false');
    mode();
    if(restore) menu.focus({preventScroll:true});
  }
  menu.addEventListener('click',()=>{
    drawer.hidden=curtain.hidden=false;
    menu.setAttribute('aria-expanded','true');
    mode();
    close.focus({preventScroll:true});
    drawer.scrollTop=0;
    const current=$('nav [aria-current]');
    if(current.getBoundingClientRect().bottom>drawer.clientHeight-12)
      drawer.scrollTop=current.offsetTop+current.offsetHeight-drawer.clientHeight+12;
  });
  close.addEventListener('click',()=>dismiss());
  curtain.addEventListener('click',()=>dismiss());
  phone.addEventListener('change',mode);
  document.addEventListener('focusin',e=>{
    if(drawer.hidden || drawer.contains(e.target)) return;
    if(phone.matches) close.focus({preventScroll:true});
    else dismiss(false);
  });
  document.addEventListener('keydown',e=>{
    if(artwork.open) return;
    if(!drawer.hidden) {
      if(e.key==='Escape') {e.preventDefault();dismiss();return}
      if(e.key!=='Tab') return;
      const last=$('nav a[href="#contact"]');
      if(e.shiftKey && document.activeElement===close || !e.shiftKey && document.activeElement===last) {
        e.preventDefault();
        if(phone.matches) (e.shiftKey?last:close).focus({preventScroll:e.shiftKey?false:true});
        else dismiss();
      }
      return;
    }
    if(e.key!=='Tab' || document.body.classList.contains('flow')) return;
    if(document.activeElement===menu && !e.shiftKey && $('#introduction').inert && $('#about').inert && $('.filter').inert) {
      e.preventDefault();
      const next=scrollY<walk.move?'about':'projects';
      walk.keyboardChapter(next);
      (next==='about'?$('.topic'):filter.first).focus({preventScroll:true});
      return;
    }
    const active=document.activeElement;
    // Tab across the sticky scenes in document order, even before the next reveal.
    const links=$$('.connections a');
    let next;
    if(!e.shiftKey && active===$('.edge:last-of-type')) next='about';
    if(!e.shiftKey && active===links.at(-1)) next='projects';
    if(e.shiftKey && active===$('.topic')) next='introduction';
    if(e.shiftKey && active===filter.first) next='about';
    if(next) {
      e.preventDefault();
      walk.keyboardChapter(next);
      const target=next==='introduction'?$('.edge:last-of-type'):next==='projects'?filter.first:e.shiftKey?links.at(-1):$('.topic');
      target.focus({preventScroll:true});
    }
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(!drawer.hidden) dismiss(false);
    walk.go(link.hash.slice(1));
  });
  for(const card of $$('.card')){
    card.addEventListener('pointerdown',e=>{if(e.pointerType==='touch') card.classList.add('pressed')});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      card.addEventListener(event,()=>card.classList.remove('pressed'));
  }
  if(location.hash) walk.go(location.hash.slice(1));
  addEventListener('hashchange',()=>walk.go(location.hash.slice(1)));
})();

// Run the local QA fixture only inside the dedicated checks page.
if(self!==parent && (location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname)) &&
    new URLSearchParams(location.search).has('checks')) {
  const test=document.createElement('script');
  test.src='../../step-06/checks.js';
  document.body.append(test);
}
