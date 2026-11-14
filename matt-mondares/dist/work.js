const catalogue = [
  {
    "id": "studio",
    "title": "Studio 7",
    "category": "Guest management",
    "description": "From reviewing stay requests to scanning a guest’s QR code, Studio 7 gives administrators and reception staff separate views of the same arrival workflow.",
    "type": "Mobile",
    "color": "#f5c7bc",
    "screens": [
      {
        "label": "Administrator dashboard",
        "w": 552,
        "h": 1178,
        "framed": 1
      },
      {
        "label": "Guest QR scanner",
        "w": 330,
        "h": 716
      },
      {
        "label": "Reception dashboard",
        "w": 331,
        "h": 730
      }
    ]
  },
  {
    "id": "tranche",
    "title": "Tranche",
    "category": "Financial technology",
    "description": "A digital paluwagan for rotating savings groups. Members can follow a round, check contributions, and review a payment receipt.",
    "type": "Desktop",
    "color": "#dfebba",
    "stack": "Stellar multisig",
    "screens": [
      {
        "label": "Landing page",
        "w": 648,
        "h": 449
      },
      {
        "label": "Savings group dashboard",
        "w": 648,
        "h": 449
      },
      {
        "label": "Payment receipt",
        "w": 648,
        "h": 449
      }
    ]
  },
  {
    "id": "libot",
    "title": "LIBOT",
    "category": "Smart mobility",
    "description": "A transit platform for commuters along the Shaw–Ortigas corridor. The map brings terminal crowd levels, estimated waits, and incoming vehicles into one view.",
    "type": "Mobile",
    "color": "#ffdbb3",
    "stack": "Flutter · Python · AWS",
    "screens": [
      {
        "label": "Terminal map",
        "w": 402,
        "h": 867,
        "framed": 1
      },
      {
        "label": "Terminal telemetry",
        "w": 407,
        "h": 888,
        "framed": 1
      },
      {
        "label": "Privacy and consent",
        "w": 400,
        "h": 877,
        "framed": 1
      }
    ]
  },
  {
    "id": "vento",
    "title": "VENTO",
    "category": "Retail operations",
    "description": "A cloud-native POS and inventory platform. Its warehouse view connects storage positions with incoming stock and inventory history.",
    "type": "Desktop",
    "color": "#f6e39c",
    "stack": "Flutter · Go · AWS EC2 · Supabase",
    "screens": [
      {
        "label": "Warehouse overview",
        "w": 558,
        "h": 396
      },
      {
        "label": "Inventory workspace",
        "w": 557,
        "h": 396
      },
      {
        "label": "Sign in",
        "w": 557,
        "h": 396
      }
    ]
  },
  {
    "id": "gproject",
    "title": "GProjectLens",
    "category": "Creative finance",
    "description": "A project finance concept for independent production teams. The screens connect receipt capture, a central ledger, and project budgets.",
    "type": "Mobile",
    "color": "#c9dcfa",
    "screens": [
      {
        "label": "Business dashboard",
        "w": 434,
        "h": 941
      },
      {
        "label": "Project command center",
        "w": 435,
        "h": 941
      },
      {
        "label": "Financial receipt scanner",
        "w": 434,
        "h": 941
      },
      {
        "label": "Centralized ledger",
        "w": 434,
        "h": 941
      }
    ]
  },
  {
    "id": "aws",
    "title": "AWS Learning Club",
    "category": "Community website",
    "description": "A chapter website for the JRU cloud community, bringing event archives, learning activities, and membership registration together.",
    "type": "Desktop",
    "color": "#c7e2f4",
    "screens": [
      {
        "label": "Home page",
        "w": 608,
        "h": 281
      },
      {
        "label": "Events and workshops",
        "w": 608,
        "h": 1268
      },
      {
        "label": "Membership",
        "w": 608,
        "h": 342
      }
    ]
  },
  {
    "id": "kape",
    "title": "Kape4U",
    "category": "Café discovery",
    "description": "A mobile coffee guide for exploring cafés in Manila, browsing signature drinks, and finding discounted coffee deals.",
    "type": "Mobile",
    "color": "#ddc5a9",
    "screens": [
      {
        "label": "Trending cafés",
        "w": 264,
        "h": 1458
      },
      {
        "label": "Best-selling coffee",
        "w": 264,
        "h": 1988
      },
      {
        "label": "Discounted coffee deals",
        "w": 264,
        "h": 591
      }
    ]
  },
  {
    "id": "health",
    "title": "Citizen Health Portal",
    "category": "Health services",
    "description": "A mobile service design connecting facility availability, appointment booking, and digital prescriptions in a citizen portal.",
    "type": "Mobile",
    "color": "#e8cee4",
    "screens": [
      {
        "label": "Citizen portal",
        "w": 414,
        "h": 838,
        "framed": 1
      },
      {
        "label": "Book a service",
        "w": 407,
        "h": 837,
        "framed": 1
      },
      {
        "label": "Prescriptions",
        "w": 410,
        "h": 854,
        "framed": 1
      }
    ]
  }
];
const list = document.querySelector('#projects');
const gallery = document.querySelector('#screen-dialog');
const positions = new Map();
let viewing;
function asset(project,index,ext) {
  return 'work/'+project.id+'/'+(index+1)+'.'+ext;
}
function device(project,index,support=false) {
  const s=project.screens[index];
  const kind=project.type==='Mobile'?'phone':'laptop';
  return `<span class="device ${s.h/s.w>(kind==='phone'?2.5:1.15)?'long-screen':''} ${kind} ${support?'support':'featured'} ${s.framed?'framed':''}"><span class="panel"><img loading="lazy" decoding="async" src="${asset(project,index,'webp')}" width="${s.w}" height="${s.h}" alt="${support?'':project.title+' — '+s.label}"></span></span>`;
}
function composition(project,index) {
  const next=(index+1)%project.screens.length;
  return (project.type==='Mobile'?device(project,next,true):'')+device(project,index);
}
function showcase(p) {
  return `<article class="project-story" id="work-${p.id}" data-id="${p.id}" data-type="${p.type}">
  <div class="story-copy"><p class="project-meta">${p.type==='Mobile'?'Mobile app':'Web interface'} / ${p.category}</p><h3>${p.title}</h3>
  <p class="project-description">${p.description}</p>${p.stack?'<p class="project-stack">'+p.stack+'</p>':''}
  <button class="inspect" data-action="expand">Explore screens ↗</button></div>
  <div class="story-art" style="--tint:${p.color}"><button class="scene" data-action="expand" aria-label="Enlarge ${p.title} screens"><span class="devices">${composition(p,0)}</span></button>
  <div class="screen-controls"><span class="screen-label" aria-live="polite">${p.screens[0].label}</span><div class="stepper"><button data-action="prev" aria-label="Previous ${p.title} screen">←</button><span class="counter">1 / ${p.screens.length}</span><button data-action="next" aria-label="Next ${p.title} screen">→</button></div></div></div></article>`;
}
list.innerHTML=catalogue.map(showcase).join('');
function display(p,index) {
  const count=p.screens.length;
  index=(index+count)%count;
  positions.set(p.id,index);
  const story=document.getElementById('work-'+p.id);
  story.querySelector('.devices').innerHTML=composition(p,index);
  story.querySelector('.counter').textContent=(index+1)+' / '+count;
  story.querySelector('.screen-label').textContent=p.screens[index].label;
  if(viewing===p){
    const img=gallery.querySelector('img');
    img.src=asset(p,index,'png');img.alt=p.title+' — '+p.screens[index].label;
    gallery.querySelector('h2').textContent=p.title;
    gallery.querySelector('.viewer-caption').textContent=p.screens[index].label+' · '+(index+1)+' / '+count;
    gallery.querySelector('.viewer-image').scrollTop=0;
    gallery.dataset.type=p.type;
  }
}
list.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  const p=catalogue.find(item=>item.id===button.closest('article').dataset.id);
  const index=positions.get(p.id)||0;
  if(button.dataset.action==='expand'){viewing=p;display(p,index);gallery.showModal();}
  else display(p,index+(button.dataset.action==='next'?1:-1));
});
function stepViewer(delta){if(viewing)display(viewing,(positions.get(viewing.id)||0)+delta);}
gallery.querySelector('[data-prev]').onclick=()=>stepViewer(-1);
gallery.querySelector('[data-next]').onclick=()=>stepViewer(1);
gallery.querySelector('[data-close]').onclick=()=>gallery.close();
gallery.onclose=()=>{viewing=null};
gallery.onkeydown=event=>{
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();stepViewer(event.key==='ArrowRight'?1:-1);}
};
const filters=document.querySelector('.work-filters');
filters.onclick=event=>{
  const button=event.target.closest('button');if(!button)return;
  for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
  for(const story of list.children)story.hidden=button.dataset.type!=='All'&&story.dataset.type!==button.dataset.type;
  document.querySelector('.other-work').hidden=button.dataset.type!=='All';
  scheduleDepth();
};
const visibleStories=new Set();
let depthFrame=0;
function scheduleDepth(){if(!depthFrame)depthFrame=requestAnimationFrame(updateDepth);}
function updateDepth(){
  depthFrame=0;if(root.classList.contains('paused'))return;
  for(const story of visibleStories){
    const b=story.getBoundingClientRect();
    const depth=Math.max(-1,Math.min(1,(innerHeight/2-b.top-b.height/2)/(innerHeight/2+b.height/2)));
    story.style.setProperty('--depth',depth.toFixed(3));
  }
}
const storyObserver=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    target.classList.toggle('in-view',isIntersecting);
    if(isIntersecting){visibleStories.add(target);target.classList.add('entered');}
    else visibleStories.delete(target);
  }
  scheduleDepth();
});
for(const story of list.children){
  storyObserver.observe(story);
  track(story.querySelector('.scene'),[['--tilt-y','x',4,'deg'],['--tilt-x','y',-3,'deg']]);
}
addEventListener('scroll',scheduleDepth,{passive:true});
addEventListener('resize',scheduleDepth);

