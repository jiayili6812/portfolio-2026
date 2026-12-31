'use strict';
// Classic deferred scripts let the portfolio open directly from disk.
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const phone = matchMedia('(max-width: 720px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const themes = ['Access', 'HCI', 'Learning'];
const projects = [
  {
    key:'first', title:'First Conversations', areas:[0,1,2], at:[50,44.5],
    text:'A learning experience at the intersection of access and technology.',
    alt:'Letter S practice with hand tracking on a laptop.'
  },
  {
    key:'rotating', title:'Rotating Apprenticeships', areas:[1,2], at:[70,63.7],
    text:'College career preparation in the age of AI, through Lave’s legitimate peripheral participation.',
    alt:'A participant uses a tablet beside a display showing the Software Engineer role.'
  },
  {
    key:'mta', title:'MTA Elevator Reliability Map', areas:[0,1], at:[49.8,20.7],
    text:'A map of predicted elevator outages across New York’s subway.',
    alt:'The subway map groups elevators by predicted risk and includes borough and route filters.',
    credit:'© OpenStreetMap contributors © CARTO'
  },
  {
    key:'pawse', title:'Pawse & Pages', areas:[1], at:[83,32],
    text:'A pocket-sized digital booklet for noticing nature on a walk.',
    alt:'Two open journals show a walking route, reflection prompt and saved entries.'
  },
  {
    key:'reception', title:'Disability Framed', areas:[0], at:[16.4,24.8],
    text:'How film narratives about disability shape public discourse.',
    alt:'The Reception sheet compares film ratings, review sentiment and narrative archetypes.'
  },
  {
    key:'home', title:'Designing at Home', areas:[0], at:[12.9,38.6],
    text:'Access · In progress',
    alt:'A shallow, asymmetric glazed ceramic vessel.'
  }
];
const place = (el,[x,y]) => {
  el.style.left=x+'%';
  el.style.top=y+'%';
};
const aboutPositions = [[25.8,10.4],[74.5,10.4],[50,90.5]];
const compactPositions = [[17.25,23.5],[84,24],[50,92.5]];
const geometry = [[225,234],[429,225],[327,401]];
const circle = ([cx,cy],props='') => `<circle cx="${cx}" cy="${cy}" r="225" ${props}/>`;
const shapes = geometry.map(point=>circle(point)).join('');
const svg = content => `<svg viewBox="0 0 654 626" aria-hidden="true">${content}</svg>`;
$('.circles').innerHTML=svg(shapes);

themes.forEach((name,index)=>{
  const b=document.createElement('button');
  b.textContent=name;
  b.className='topic';
  b.setAttribute('aria-label',name+' projects');
  b.addEventListener('click',()=>{ filter.onlyTheme(index); walk.go('projects'); });
  place(b,aboutPositions[index]);
  $('.connections').append(b);
});

const artwork=$('#artwork');
function enlarge(p) {
  $('#art-title').textContent=p.title;
  $('#artwork img').src='assets/'+p.key+'-1600.webp';
  $('#artwork img').alt=p.alt;
  $('#artwork small').textContent=p.credit || '';
  artwork.showModal();
}
artwork.addEventListener('click',e=>{
  if(e.target===artwork) artwork.close();
});
const manual={
  key:'manual', title:'Manual', areas:[2], at:[50,75],
  alt:$('.update-image img').alt
};
$('.update-image').addEventListener('click',()=>enlarge(manual));

// The About diagram includes ongoing work. The filter and directory use only the grid.
for(const p of [...projects,manual]) {
  const link=document.createElement('a');
  link.href=p===manual?'#progress':'#project-'+p.key;
  link.textContent=p.key==='mta'?'MTA Elevator\nReliability Map':p.title.replace(' ','\n');
  link.dataset.areas=p.areas.map(i=>themes[i]).join(' × ');
  link.setAttribute('aria-label',[p.title, ...p.areas.map(i=>themes[i]), ...(p===manual?['In Progress']:[])].join(', '));
  place(link,p.at);
  const preview=document.createElement('span');
  preview.className='peek';
  preview.setAttribute('aria-hidden','true');
  const image=new Image(480,300);
  image.alt='';
  image.src='assets/'+p.key+'-480.webp';
  preview.append(image);
  link.append(preview);
  $('.connections').append(link);
}

projects.forEach((p,index)=>{
  p.region=p.areas.join('');
  const id='project-'+p.key;
  const label=document.createElement('a');
  label.href='#'+id;
  label.textContent=p.title;
  $('#directory').append(label);
  const article=document.createElement('article');
  article.id=id;
  const src='assets/'+p.key+'-';
  article.innerHTML=`<button class="card" aria-labelledby="${id}-title" aria-describedby="${id}-body" aria-haspopup="dialog">
    <img width="800" height="500" alt="" src="${src}800.webp"
      srcset="${src}480.webp 480w, ${src}800.webp 800w, ${src}1600.webp 1600w"
      sizes="(max-width:720px) 91vw, 32vw">
    <span class="caption">
      <span class="idx">${String(index+1).padStart(2,'0')}</span>
      <span class="title" id="${id}-title">${p.title}</span>
      <span class="desc" id="${id}-body">${p.text}<span class="sr"> Enlarge cover.</span></span>
    </span>
  </button>`;
  if(p.credit) article.insertAdjacentHTML('beforeend','<small>'+p.credit+'</small>');
  $('.cards').append(article);
  p.article=article;
  p.card=article.querySelector('button');
  p.card.addEventListener('click',()=>enlarge(p));
});
