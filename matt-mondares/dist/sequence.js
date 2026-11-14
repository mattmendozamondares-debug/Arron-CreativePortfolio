const exhibition = document.querySelector('.sequence');
const exhibitionStage = exhibition.querySelector('.sequence-stage');
const projectsList = exhibition.querySelector('.sequence-list');
const chapterNav = exhibition.querySelector('.chapter-nav');

function mockupImages(project, interactive = false) {
  return project.screens.map(screen => {
    const image = '<img src="'+screen.src+'" alt="'+project.title+' — '+screen.label+'" decoding="async" loading="lazy">';
    return interactive ? '<button class="phone-trigger" aria-haspopup="dialog" aria-label="Enlarge '+project.title+' — '+screen.label+'">'+image+'</button>' : image;
  }).join('');
}
function chapterMarkup(project,index) {
  return `<article class="chapter ${project.format.toLowerCase()}-chapter" id="chapter-${index+1}">
    <div class="chapter-phones">${mockupImages(project,true)}</div>
    <div class="chapter-info"><span class="chapter-count">${String(index+1).padStart(2,'0')} / ${String(portfolioProjects.length).padStart(2,'0')}</span>
    <h3>${project.title}</h3><p class="chapter-category">${project.category}</p>
    <p class="chapter-description">${project.summary}</p>
    <a class="view-project" href="case-study.html?project=${project.slug}">View Project ↗</a></div></article>`;
}
projectsList.innerHTML = portfolioProjects.map(chapterMarkup).join('');
chapterNav.innerHTML = portfolioProjects.map((project,index) =>
  '<a href="#chapter-'+(index+1)+'" aria-label="Jump to '+project.title+'">'+String(index+1).padStart(2,'0')+'</a>'
).join('');
projectsList.addEventListener('click', event => {
  const phone = event.target.closest('.phone-trigger');
  if (phone) {
    const image = phone.querySelector('img');
    const preview = document.querySelector('#phone-preview');
    preview.querySelector('h2').textContent = image.alt;
    preview.querySelector('img').src = image.src;
    preview.querySelector('img').alt = image.alt;
    preview.showModal();
    return;
  }

});
/* One scroll coordinate controls the heading, all five groups and their copy.
   Each chapter settles near 0.5, holds through 1.0 and exits as the next enters. */
const chapters = [...projectsList.querySelectorAll('.chapter')];
const timeline = chapters.map(chapter => ({
  chapter,
  images: [...chapter.querySelectorAll('.phone-trigger')],
  info: chapter.querySelector('.chapter-info')
}));
const chapterLinks = [...chapterNav.children];
const sequenceHeading = document.querySelector('#sequence-title');
const introCue = exhibition.querySelector('.intro-cue');
const wideLayout = matchMedia('(min-width:741px) and (min-height:501px)');
const introDuration = 0.55;
const desktopStart = portfolioProjects.findIndex(p => p.format==='Desktop');
const transitionDuration = .8;
const chapterTime = index => index+(index>=desktopStart ? transitionDuration : 0);
const timelineLength = introDuration + chapterTime(chapters.length) + .5;
const bridge = document.querySelector('.desktop-bridge');
chapters[desktopStart].before(bridge);
const about = document.querySelector('.about-statement');
const aboutInner = about.querySelector('.about-inner');
const wordGroups = [...aboutInner.querySelectorAll('p')].map(paragraph => {
  const sentence = paragraph.textContent;
  const spoken = document.createElement('span');
  spoken.className = 'screen-reader-text';
  spoken.textContent = sentence;
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden','true');
  const words = sentence.split(/\s+/).map((word,index) => {
    const span = document.createElement('span');
    span.className = 'reveal-word';
    span.textContent = word;
    if (index) visual.append(' ');
    visual.append(span);
    return span;
  });
  paragraph.replaceChildren(spoken,visual);
  return words;
});
const phases = [[.09,.41],[.48,.70],[.74,.89]];
let aboutTop = 0, aboutTravel = 0, worksTop = 0;
function paintAbout() {
  const progress = clampUnit((scrollY-aboutTop)/aboutTravel);
  const entrance = ease(clampUnit((scrollY-aboutTop+innerHeight*.5)/(innerHeight*.5)));
  aboutInner.style.transform = 'translateY('+((1-entrance)*24)+'px)';
  for (const [i,words] of wordGroups.entries()) {
    const [start,end] = phases[i];
    const cursor = clampUnit((progress-start)/(end-start)) * words.length;
    words.forEach((word,index) => {
      const amount = ease(clampUnit(cursor-index));
      const base = i === 0 ? .18 : 0;
      word.style.opacity = String(base+(1-base)*amount);
      word.style.transform = 'translateY('+((1-amount)*9)+'px)';
    });
  }
}
const clampUnit = value => Math.max(0, Math.min(1,value));
const ease = value => value*value*(3-2*value);
let travel = 0;
let scheduled = false;
let lastActive = -1;

function paintSequence() {
  scheduled = false;
  if (!exhibition.classList.contains('pinned') || travel <= 0) return;
  paintAbout();
  const position = clampUnit((scrollY-worksTop) / travel) * timelineLength;
  const time = position-introDuration;
  const active = Math.min(chapters.length-1,Math.max(0,Math.floor(time-.20-(time>desktopStart+.2?transitionDuration:0))));
  const introduction = ease(clampUnit((position-.28)/.38));
  const titleEntrance = ease(clampUnit((scrollY-worksTop+innerHeight*.65)/(innerHeight*.65)));
  sequenceHeading.style.opacity = String((.22+.78*titleEntrance)*(1-introduction*.92));
  sequenceHeading.style.transform = 'translateY('+((1-titleEntrance)*20)+'px) scale('+(1-introduction*.16)+')';
  const bridgeTime = time-desktopStart;
  const bridgeOpacity = ease(clampUnit((bridgeTime-.12)/.25))*(1-ease(clampUnit((bridgeTime-.69)/.32)));
  bridge.style.opacity = bridgeOpacity;
  bridge.style.visibility = bridgeOpacity>0 ? 'visible' : 'hidden';
  bridge.style.transform = 'translateY('+((1-ease(clampUnit(bridgeTime/.4)))*18)+'px)';
  const introOnly = position < .48;
  introCue.inert = !introOnly;
  introCue.style.visibility = introOnly ? 'visible' : 'hidden';
  introCue.style.opacity = String(1-ease(clampUnit((position-.24)/.24)));
  chapterNav.style.visibility = introOnly ? 'hidden' : 'visible';
  for (let i=0;i<timeline.length;i++) {
    const {chapter, images, info} = timeline[i];
    const local = time-chapterTime(i);
    const visible = local >= 0 && local <= 1.53;
    chapter.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) continue;
    for (let slot=0;slot<images.length;slot++) {
      const enter = ease(clampUnit((local - (2-slot)*.035) / .42));
      const exit = ease(clampUnit((local - 1.02 + slot*.026) / .46));
      const offset = [9,0,-9][slot];
      const shift = offset + (1-enter)*(195+slot*8) - exit*(215+slot*12);
      if(i>=desktopStart){
        const opacity=enter*(1-exit);
        images[slot].style.opacity=opacity;
        images[slot].style.transform='translateY('+((1-enter)*24-exit*34)+'%) scale('+(.94+.06*opacity)+')';
      }else images[slot].style.transform = 'translateY('+shift+'%)';
    }
    const entered = ease(clampUnit((local-.23)/.18));
    const leaving = ease(clampUnit((local-1.02)/.16));
    info.style.opacity = String(entered*(1-leaving));
    info.style.transform = 'translateY('+((1-entered)*24-leaving*24)+'px)';
  }
  chapterNav.style.setProperty('--progress', clampUnit((time+.05)/chapters.length));
  if(active!==lastActive){
    chapters.forEach((chapter,index)=>{chapter.inert=index!==active;});
    chapterLinks.forEach((link,index)=>{
      if(index===active)link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
    lastActive=active;
  }
}
function queueSequence() {
  if (!scheduled && exhibition.classList.contains('pinned')) {
    scheduled=true;requestAnimationFrame(paintSequence);
  }
}
function measureSequence() {
  const pinned=wideLayout.matches && !preference.matches && !root.classList.contains('paused');
  exhibition.classList.toggle('pinned',pinned);
  about.classList.toggle('reading',pinned);
  lastActive=-1;
  if(pinned){
    aboutTop = scrollY + about.getBoundingClientRect().top;
    aboutTravel = Math.max(1,about.offsetHeight-innerHeight);
    worksTop = scrollY + exhibition.getBoundingClientRect().top;
    travel=exhibition.offsetHeight-exhibitionStage.offsetHeight;
    paintSequence();
  }else{
    aboutInner.removeAttribute('style');
    for (const words of wordGroups) words.forEach(word=>word.removeAttribute('style'));
    sequenceHeading.removeAttribute('style');
    bridge.removeAttribute('style');
    introCue.removeAttribute('style');
    introCue.inert=false;
    chapterNav.style.removeProperty('visibility');
    for(const {chapter,images,info} of timeline){
      chapter.inert=false;chapter.removeAttribute('style');info.removeAttribute('style');
      images.forEach(image=>image.removeAttribute('style'));
    }
    chapterLinks.forEach(link=>link.removeAttribute('aria-current'));
  }
}
function seekChapter(index) {
  const top=scrollY+exhibition.getBoundingClientRect().top+travel*(introDuration+chapterTime(index)+.68)/timelineLength;
  scrollTo({top,behavior:'instant'});
  paintSequence();
}
chapterNav.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link||!exhibition.classList.contains('pinned'))return;
  event.preventDefault();seekChapter(chapterLinks.indexOf(link));
});
addEventListener('scroll',queueSequence,{passive:true});
addEventListener('resize',measureSequence);
wideLayout.addEventListener('change',measureSequence);
preference.addEventListener('change',measureSequence);
new MutationObserver(measureSequence).observe(root,{attributes:true,attributeFilter:['class']});
const geometryObserver = new ResizeObserver(measureSequence);
geometryObserver.observe(exhibitionStage);
geometryObserver.observe(document.body);
document.fonts.ready.then(measureSequence);
measureSequence();


introCue.addEventListener('click',event=>{
  if (!exhibition.classList.contains('pinned')) return;
  event.preventDefault();
  scrollTo({top:worksTop+travel*(introDuration+.68)/timelineLength,behavior:'smooth'});
});
/* Pointer position is shared by the glow and its hover state. Stop rendering at rest. */
const glow = document.createElement('div');
glow.className = 'pointer-glow';
glow.setAttribute('aria-hidden','true');
document.body.append(glow);
const glowMedia = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
let glowFrame = 0, glowX = 0, glowY = 0, targetX = 0, targetY = 0;
function hideGlow() {
  cancelAnimationFrame(glowFrame);
  glowFrame = 0;
  glow.classList.remove('visible','emphasized');
}
function paintGlow() {
  glowX += (targetX-glowX)*.32;
  glowY += (targetY-glowY)*.32;
  glow.style.transform = 'translate3d('+(glowX-110)+'px,'+(glowY-110)+'px,0)';
  glowFrame = Math.abs(targetX-glowX)+Math.abs(targetY-glowY)>.3 ? requestAnimationFrame(paintGlow) : 0;
}
document.addEventListener('pointermove',event=>{
  if(!glowMedia.matches || event.pointerType!=='mouse' || root.classList.contains('paused')){hideGlow();return;}
  targetX=event.clientX;targetY=event.clientY;
  if(!glow.classList.contains('visible')){glowX=targetX;glowY=targetY;}
  glow.classList.toggle('emphasized',Boolean(event.target.closest('.phone-trigger,.scene,.view-project,.pub-art')));
  glow.classList.add('visible');
  if(!glowFrame)glowFrame=requestAnimationFrame(paintGlow);
},{passive:true});
document.documentElement.addEventListener('pointerleave',hideGlow);
window.addEventListener('blur',hideGlow);
glowMedia.addEventListener('change',hideGlow);

function restoreChapterAnchor(){
  const match=location.hash.match(/^#chapter-(\d+)$/);
  const index=match ? Number(match[1])-1 : -1;
  if(!chapters[index])return;
  if(exhibition.classList.contains('pinned'))seekChapter(index);
  else chapters[index].scrollIntoView({behavior:'instant'});
}
document.fonts.ready.then(restoreChapterAnchor);

