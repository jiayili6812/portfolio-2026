'use strict';
const filter = (() => {
  const mini=$('.mini'), summary=$('.selection'), hint=$('.hint');
  const regions=[...new Set(projects.map(p=>p.region))].sort();
  const positions={'0':[17.5,40.5],'1':[83,40.5],'01':[50,21.2],'12':[73,61],'012':[50,46]};
  const name = key => key.split('').map(i=>themes[i]).join(' × ')+(key.length===1?' only':'');
  const members = i => regions.filter(key=>key.includes(i));
  const matches = keys => projects.filter(p=>keys.includes(p.region));
  const total = n => n+' project'+(n===1?'':'s');
  const allSelected = keys => keys.every(key=>selected.has(key));
  let selected=new Set(), timer, preview, pending;

  // Clip each populated region against the three inside/outside boundaries.
  const clips=geometry.map(([x,y],i)=>{
    const path=`M${x-225} ${y}a225 225 0 1 0 450 0a225 225 0 1 0 -450 0Z`;
    return [0,1].map(included=>`<clipPath id="set${i}-${included}"><path clip-rule="evenodd" d="${included?'':'M0 0H654V626H0Z'}${path}"/></clipPath>`).join('');
  }).join('');
  const tints=regions.map(key=>{
    const layer=geometry.reduce((inside,_,i)=>
      `<g clip-path="url(#set${i}-${Number(key.includes(i))})">${inside}</g>`,
      '<rect width="654" height="626"/>');
    return `<g data-tint="${key}">${layer}</g>`;
  }).join('');
  mini.innerHTML=svg(`<defs>${clips}</defs><g class="fills">${geometry.map((point,i)=>circle(point,`fill-opacity="${[.037,.052,.028][i]}"`)).join('')}</g>${tints}<g class="outlines">${shapes}</g>`);
  const choices=[];
  function add(label,keys,at,theme=false) {
    const button=document.createElement('button');
    const count=matches(keys).length;
    const choice={button,label,keys,count,theme};
    button.className=theme?'theme':'count';
    button.dataset.name=label;
    button.textContent=theme?label:count;
    button.setAttribute('aria-label',label+(!theme && keys[0].length>1?' exactly':'')+', '+total(count));
    place(button,at);
    button.addEventListener('click',()=>toggle(choice));
    button.addEventListener('focus',()=>{if(button.matches(':focus-visible')) show(choice)});
    button.addEventListener('blur',()=>show(null));
    mini.append(button);
    choices.push(choice);
  }
  themes.forEach((label,i)=>add(label,members(i),compactPositions[i],true));
  regions.forEach(key=>add(name(key),[key],positions[key]));
  const first=choices[0].button;

  function paint(){
    for(const {button,keys} of choices) {
      button.setAttribute('aria-pressed',allSelected(keys)?'true':keys.some(k=>selected.has(k))?'mixed':'false');
      button.classList.toggle('hot',button===preview?.button);
    }
    for(const region of $$('[data-tint]')) {
      const key=region.dataset.tint;
      region.classList.toggle('selected',selected.has(key));
      region.classList.toggle('hot',!!preview?.keys.includes(key));
    }
    for(const p of projects) {
      const relevant=preview && !selected.size && preview.keys.includes(p.region);
      p.article.classList.toggle('match',!!relevant);
      p.article.classList.toggle('faint',!!preview && !selected.size && !relevant);
    }
    hint.classList.toggle('visible',!!preview);
    if(preview) hint.textContent=selected.size ?
      (allSelected(preview.keys)?'Remove ':'Add ')+preview.label : preview.label+' · '+preview.count;
  }
  function show(choice) {
    clearTimeout(timer);
    timer=0;
    pending=null;
    if(preview===choice) return;
    preview=choice;
    paint();
  }
  function dwell(choice) {
    if((pending===choice && timer) || (preview===choice && !timer)) return;
    clearTimeout(timer);
    pending=choice;
    if(reduced.matches) show(choice);
    else timer=setTimeout(()=>{timer=0;show(choice)},choice?65:85);
  }
  function hit(event) {
    if(event.target.closest('button')) return choices.find(c=>c.button===event.target);
    if(document.body.classList.contains('text-filter')) return null;
    const bounds=mini.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*654/bounds.width, y=(event.clientY-bounds.top)*626/bounds.height;
    const key=geometry.map(([cx,cy],i)=>(x-cx)**2+(y-cy)**2<=225**2?i:'').join('');
    return choices.find(c=>!c.theme && c.keys[0]===key) || null;
  }
  mini.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch') return;
    const choice=hit(e);
    mini.style.cursor=choice?'pointer':'';
    dwell(choice);
  });
  mini.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch') dwell(null)});
  mini.addEventListener('click',e=>{
    if(e.target.closest('button')) return;
    const choice=hit(e);
    if(choice) toggle(choice);
  });

  function commit(keys,reset=false) {
    const previous=projects.filter(p=>!p.article.hidden);
    selected=new Set(keys);
    show(null);
    const visible=selected.size?matches([...selected]):projects;
    for(const p of projects) {
      const next=visible.indexOf(p), old=previous.indexOf(p);
      p.article.hidden=next<0;
      p.article.getAnimations().forEach(a=>a.cancel());
      if(next>=0 && old!==next && !reduced.matches) {
        p.article.animate([{opacity:old<0?0:.5},{opacity:1}],old<0?185:190);
      }
    }
    const exact=choices.find(c=>c.keys.length===selected.size && allSelected(c.keys));
    summary.hidden=!selected.size;
    $('.selection span').textContent=exact?exact.label+' · '+visible.length:total(visible.length);
    $$('.topic').forEach((b,i)=>b.classList.toggle('current',choices[i]===exact));
    $('#results').textContent=selected.size?[...selected].map(name).join(', ')+'. '+total(visible.length):'Showing all '+total(projects.length);
    paint();
    walk.clearance();
    if(reset) {
      first.focus({preventScroll:true});
      show(null);
    }
  }
  function toggle({keys}) {
    const remove=allSelected(keys);
    const next=new Set(selected);
    keys.forEach(k=>remove?next.delete(k):next.add(k));
    commit(next);
    walk.results();
  }
  $('.selection button').addEventListener('click',()=>{commit([],true);walk.results()});
  paint();
  return {
    first,
    clearPreview:()=>show(null),
    onlyTheme:i=>commit(members(i)),
    reveal(p) {if(p.article.hidden) commit([...selected,p.region])}
  };
})();
