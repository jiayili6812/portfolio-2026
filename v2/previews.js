'use strict';
(()=>{
  const about=$('#about'), diagram=$('#diagram');
  const links=$$('.connections a');
  let current, timer;

  // Try above first. At crowded intersections choose the clearest nearby position.
  function placement(target, others, bounds, size) {
    const center=(target.left+target.right)/2;
    let best;
    for(const below of [false,true]) {
      for(const width of [size,Math.round(.8*size)]) {
        const height=width*5/8+10;
        const top=below?target.bottom:target.top-height;
        if(top<bounds.top || top+height>bounds.bottom) continue;
        for(const shift of [0,-.18,.18,-.33,.33]) {
          const x=Math.max(12,Math.min(bounds.right-width,center-width/2+shift*width));
          const overlap=others.some(b=>x<b.right+4 && x+width>b.left-4 &&
            top<b.bottom+4 && top+height>b.top-4);
          const option={below,width,offset:x+width/2-center};
          if(!overlap) return option;
          best??=option;
        }
      }
    }
    return best;
  }

  function dismiss() {
    clearTimeout(timer);
    current?.classList.remove('previewing');
    current=null;
  }
  function show(link) {
    if(about.inert || document.body.classList.contains('list-mode')) return;
    const rect=link.getBoundingClientRect();
    const obstacles=$$('.connections > *, .bio').filter(el=>el!==link).map(el=>el.getBoundingClientRect());
    const bounds={top:$('header').getBoundingClientRect().bottom+8,
      right:document.documentElement.clientWidth-12,bottom:innerHeight-12};
    const size=Math.round(Math.min(206,Math.max(112,diagram.getBoundingClientRect().width*.27)));
    const spot=placement(rect,obstacles,bounds,size);
    if(!spot) return;
    const peek=link.querySelector('.peek');
    peek.style.width=spot.width+'px';
    peek.style.left='calc(50% + '+spot.offset+'px)';
    peek.classList.toggle('below',spot.below);
    link.classList.add('previewing');
    current=link;
  }
  for(const link of links) {
    link.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch') return;
      dismiss();
      if(reduced.matches) show(link);
      else timer=setTimeout(()=>show(link),65);
    });
    link.addEventListener('pointerleave',()=>{if(!link.matches(':focus-visible')) dismiss()});
    link.addEventListener('focus',()=>{
      dismiss();
      if(link.matches(':focus-visible')) show(link);
    });
    link.addEventListener('blur',dismiss);
    link.addEventListener('click',dismiss);
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape') dismiss()});
  addEventListener('resize',dismiss);
  addEventListener('scroll',dismiss,{passive:true});
  reduced.addEventListener('change',dismiss);
})();
