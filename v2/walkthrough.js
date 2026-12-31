'use strict';
const walk=(()=>{
  const intro=$('#introduction'), about=$('#about'), stage=$('.stage'), track=$('#walk');
  const header=$('header'), bio=$('.bio'), words=$('.words'), [left,right]=$$('.edge');
  const disc=$('#diagram'), circles=$('.circles'), network=$('.connections');
  const topics=$$('.topic'), links=$$('.connections a'), section=$('#projects');
  const slot=$('.filter'), mini=$('.mini');
  const ratio=626/654, mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>Math.max(0,Math.min(x,1));
  const ease=t=>t*t*(3-2*t);
  const span=(x,a,b)=>ease(clamp((x-a)/(b-a)));
  const topOf=el=>el.getBoundingClientRect().top+scrollY;
  const root=document.body;
  let width,height,nav,move,holdEnd,landing,flow,size,cy,targetX,targetY,v,sideX,leftExit,rightExit;
  let jumping=0,frame=0,chapter,clear=8;

  function clearance(){
    const top=header.offsetHeight, block=slot.offsetHeight;
    const release=(phone.matches && block+top>height*.61) || block+top>height-8 || root.classList.contains('text-filter');
    root.classList.toggle('short',release);
    clear=(phone.matches&&!release?block:0)+8;
    section.style.setProperty('--clearance',clear+'px');
  }
  function measure(){
    root.classList.remove('flow','list-mode','text-filter','short');
    for(const el of [track,disc,network,circles,words,left,right,bio,slot,...topics]) el.removeAttribute('style');
    width=document.documentElement.clientWidth;
    height=stage.getBoundingClientRect().height;
    nav=header.getBoundingClientRect().height;
    const small=phone.matches;
    const rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
    const floor=small?nav+bio.offsetHeight+.035*height:nav+8;
    // Keep the outer stroke inside the viewport, including on short screens.
    const available=(height-floor-12)/ratio;
    const original=Math.min(width*(small ? 0.95 : 0.511),available);
    size=Math.min(original,Math.max(300,original*.97));
    cy=Math.max(height/2,floor+size*ratio/2);
    sideX=width*(small ? 0.5 : 0.346);
    const space=small?Math.min(.75*width,Math.min(248,Math.max(192,.31*height))):Math.min(.264*width,height-nav-48);
    v=Math.min(space,Math.max(192,Math.round(.84*space)));
    // The compact filter retains its previous size. Unused track space goes to the cards.
    root.style.setProperty('--rail',Math.max(190,v)+'px');
    slot.style.setProperty('--size',v+'px');
    if(v<182 || rem>Math.max(17,v/11) || $$('.mini button').some(b=>b.offsetHeight>v*.168)) {
      root.classList.add('text-filter');
    }
    const box=mini.getBoundingClientRect();
    targetX=box.left+box.width/2;
    targetY=nav+(small?8:0)+v*ratio/2;
    move=(reduced.matches ? 0.8 : 1.04)*height;
    holdEnd=move+.28*height;
    landing=holdEnd+height-nav;
    // Measure the rotated links before applying their scroll translation.
    const stageTop=stage.getBoundingClientRect().top;
    leftExit=left.getBoundingClientRect().bottom-stageTop+5;
    rightExit=height-(right.getBoundingClientRect().top-stageTop)+5;
    const title=Math.max((small?11.5:12)*rem/16,Math.min(28,size*(small ? 0.0335 : 0.029)));
    const label=Math.max(12*rem/16,.031*size);
    const spacing=parseFloat(getComputedStyle(words).letterSpacing);
    const list=rem>18 || width<310 || spacing>1;
    if(list) root.classList.add('text-filter');
    flow=list || words.offsetHeight>height-2*nav-5 || size<300 ||
      (!small && bio.offsetHeight>height-2*nav-16) || root.classList.contains('text-filter');
    root.classList.toggle('flow',flow);
    root.classList.toggle('list-mode',list);
    links.forEach(link=>link.style.removeProperty('opacity'));
    topics.forEach((el,i)=>{
      place(el,aboutPositions[i]);
      if(!flow) el.style.fontSize=label+'px';
    });
    if(flow) {
      move=topOf(about)-nav;
      landing=topOf(section)-nav;
    } else {
      track.style.height=holdEnd+height+'px';
      network.style.width=size+'px';
      network.style.height=size*ratio+'px';
      network.style.fontSize=title+'px';
      disc.style.width=size+'px';
    }
    clearance();
    render();
  }

  function enable(el,value){
    if(el.inert===value) el.inert=!value;
  }
  function render(){
    frame=0;
    const y=Math.max(scrollY,0);
    const p=clamp(y/move), d=clamp((y-holdEnd)/(height-nav));
    const phase=reduced.matches?Number(p>.53):p;
    const name=y+innerHeight>=document.documentElement.scrollHeight-2?'contact':
      $('#progress').getBoundingClientRect().top<height*.48?'progress':
      y>=landing-height*.18?'projects':phase>=.53?'about':'introduction';
    if(chapter!==name) {
      chapter=name;
      $('nav [aria-current]')?.removeAttribute('aria-current');
      $('nav a[href="#'+name+'"]').setAttribute('aria-current','location');
    }
    header.classList.toggle('opening',!flow && phase<.43);
    if(flow) {
      [intro,about,slot,network].forEach(el=>enable(el,true));
      return;
    }
    const fade=1-span(phase,.025,.32), exit=span(phase,.025,.42);
    const slide=span(phase,.24,.84), reveal=span(phase,.68,.96);
    const shrink=reduced.matches?0:span(d,0,.665);
    const names=reduced.matches?1:1-span(d,.04,.45);
    const arrival=reduced.matches?Number(d>.68):span(d,.667,.838);
    const x=mix(mix(width/2,sideX,slide),targetX,shrink);
    const yCenter=reduced.matches?cy-d*(height-nav):mix(cy,targetY,ease(d));
    const scale=mix(size,v,shrink)/size;
    const offset=d*(height-nav);
    const top=yCenter-size*scale*ratio/2;
    words.style.opacity=fade;
    left.style.translate='0 '+(-exit*leftExit)+'px';
    right.style.translate='0 '+(exit*rightExit)+'px';
    bio.style.opacity=reveal;
    disc.style.transform=`translate3d(${x-size*scale/2}px,${top+offset}px,0)`;
    disc.style.width=size*scale+'px';
    disc.style.opacity=1-arrival;
    circles.style.filter=slide===1?'none':'blur('+((1-slide)*Math.min(6,.009*size))+'px)';
    circles.style.setProperty('--stroke',.55*span(phase,.43,.87));
    circles.style.setProperty('--a',mix(.073,.037,slide));
    circles.style.setProperty('--b',mix(.049,.052,slide));
    circles.style.setProperty('--c',mix(.031,.028,slide));
    network.style.opacity=reveal;
    network.style.transform='scale('+scale+')';
    topics.forEach((el,i)=>{
      place(el,aboutPositions[i].map((a,j)=>mix(a,compactPositions[i][j],shrink)));
      el.style.fontSize=mix(Math.max(12,size*.031),Math.min(15,Math.max(13,.047*v)),shrink)/scale+'px';
    });
    for(const link of links) link.style.opacity=names;
    slot.style.opacity=arrival;
    slot.style.transform=d<1 && arrival && !reduced.matches?
      'translateY('+(top-(height-offset)-(phone.matches?8:0))+'px)':'none';
    enable(intro,phase<.34);
    enable(about,reveal>.5 && names>.5 && (!reduced.matches||d<.68));
    if((arrival<.8 && !slot.inert) || name==='progress' || name==='contact') filter.clearPreview();
    enable(slot,arrival>=.8);
  }

  function cancel(){cancelAnimationFrame(jumping);jumping=0}
  function jump(to,focus){
    cancel();
    const start=scrollY;
    const distance=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,to))-start;
    const duration=reduced.matches?0:Math.min(1100,450+192*Math.abs(distance)/height);
    const startTime=performance.now();
    function step(time) {
      const t=duration && Math.abs(distance)>1?clamp((time-startTime)/duration):1;
      scrollTo(0,start+distance*ease(t));
      render();
      if(t<1) jumping=requestAnimationFrame(step);
      else {
        jumping=0;
        focus?.focus({preventScroll:true});
      }
    }
    step(startTime);
  }
  function go(id){
    const el=document.getElementById(id);
    if(!el) return;
    if(id==='introduction') return jump(0,intro);
    if(id==='about') return jump(move,about);
    if(id==='projects') return jump(landing,section);
    const project=projects.find(p=>p.article===el);
    if(project) {
      filter.reveal(project);
      return jump(Math.max(landing,topOf(el)-nav-clear),project.card);
    }
    jump(topOf(el)-nav,el);
  }
  function results(){
    cancel();
    scrollTo(0,landing);
    render();
  }
  function anchor(){
    const below=$$('.end').reverse().find(el=>el.getBoundingClientRect().top<height*.55);
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2) return ()=>scrollTo(0,document.documentElement.scrollHeight);
    const card=projects.find(p=>!p.article.hidden && p.article.getBoundingClientRect().bottom>nav+clear+4);
    const el=below || (scrollY>=landing-2 && card?.article);
    if(el) {
      const y=el.getBoundingClientRect().top-nav-(below?0:clear);
      return ()=>scrollTo(0,topOf(el)-nav-(below?0:clear)-y);
    }
    const inIntro=scrollY<=move;
    const fraction=inIntro?scrollY/move:(scrollY-move)/(landing-move);
    return ()=>scrollTo(0,inIntro?move*fraction:mix(move,landing,fraction));
  }
  function keyboardChapter(id){
    cancel();
    scrollTo(0,id==='introduction'?0:id==='about'?move:landing);
    render();
  }
  function reflow() {
    const restore=anchor();
    cancel();
    measure();
    restore();
    render();
  }
  for(const event of ['wheel','touchstart','keydown','pointerdown']) addEventListener(event,cancel,{passive:true,capture:true});
  addEventListener('scroll',()=>{if(!frame) frame=requestAnimationFrame(render)},{passive:true});
  addEventListener('resize',()=>reflow());
  reduced.addEventListener('change',()=>reflow());
  new ResizeObserver(clearance).observe(slot);
  // Font enlargement or a spacing override can change the opening without resizing the window.
  let previousText;
  new ResizeObserver(()=>{
    const now=[words.offsetHeight,bio.offsetHeight,getComputedStyle(words).fontSize].join('/');
    if(previousText && previousText!==now) reflow();
    previousText=now;
  }).observe(words);
  // Correct native scroll-to-focus only for project cards, never the sticky controls.
  section.addEventListener('focusin',e=>{
    if(!e.target.matches('.card:focus-visible')) return;
    const target=e.target;
    requestAnimationFrame(()=>{
      const rect=target.getBoundingClientRect();
      if(rect.top<nav+clear-1 || rect.top>height-48) scrollBy(0,rect.top-nav-clear);
    });
  });
  measure();
  return {go,keyboardChapter,results,clearance,get move(){return move}};
})();
