(() => {
  const archive = document.querySelector('#publications');
  const intro = archive.querySelector('.pub-intro');
  const run = archive.querySelector('.pub-run');
  const stage = run.querySelector('.pub-stage');
  const viewport = run.querySelector('.pub-window');
  const track = run.querySelector('.pub-track');
  const indexLabel = run.querySelector('.pub-index');
  const status = run.querySelector('.pub-status');
  const viewer = document.querySelector('#pub-viewer');
  const previous = run.querySelector('[data-pub-prev]');
  const next = run.querySelector('[data-pub-next]');
  const featured = [8,12,2,0,1,7,18,19,9,11].map(index => publicationManifest[index]);
  const total = featured.length;
  const library = document.querySelector('.pub-library');
  const folders = [...run.querySelectorAll('.floating-folders i')];
  const pad = number => String(number).padStart(2,'0');
  const clamp = value => Math.max(0,Math.min(1,value));
  const wide = matchMedia('(min-width:900px) and (min-height:570px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');

  function artworkCard(item,index,collection) {
    const figure = document.createElement('figure');
    figure.className = 'pub-card';
    const button = document.createElement('button');
    button.className = 'pub-art';
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label','Enlarge '+item.title);
    const image = document.createElement('img');
    image.src = 'publications/'+item.file.replace('.png','.webp');
    image.width = item.width;
    image.height = item.height;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = item.title;
    button.append(image);
    button.onclick = () => openArtwork(index,collection);
    const caption = document.createElement('figcaption');
    caption.className = 'pub-caption';
    const title = document.createElement('b');
    title.textContent = item.title;
    const category = document.createElement('small');
    category.textContent = item.category;
    caption.append(title,category);
    figure.append(button,caption);
    return figure;
  }
  const cards = featured.map((item,index) => artworkCard(item,index,featured));
  track.append(...cards);
  let returnPoint;
  function openLibrary(event) {
    const grid = library.querySelector('.pub-library-grid');
    if (!grid.childElementCount) {
      grid.append(...publicationManifest.map((item,index) => artworkCard(item,index,publicationManifest)));
    }
    returnPoint = { top:scrollY, left:viewport.scrollLeft, opener:event.currentTarget };
    library.showModal();
    grid.scrollTop = 0;
  }
  archive.querySelectorAll('[data-library]').forEach(button=>button.addEventListener('click',openLibrary));
  library.addEventListener('close',()=>{
    if (!returnPoint) return;
    returnPoint.opener.focus({preventScroll:true});
    scrollTo({top:returnPoint.top,behavior:'instant'});
    viewport.scrollTo({left:returnPoint.left,behavior:'instant'});
    returnPoint = null;
    paint();
  });

  let viewing = 0;
  let collection = featured;
  function showArtwork(index) {
    viewing = index;
    const item = collection[index];
    viewer.querySelector('h2').textContent = item.title;
    viewer.querySelector('.pub-view-category').textContent = item.category;
    const image = viewer.querySelector('img');
    image.src = 'publications/'+item.file;
    image.alt = item.title;
    viewer.querySelector('.pub-view-controls span').textContent = pad(index+1)+' / '+pad(collection.length);
    viewer.querySelector('[data-pub-prev]').disabled = index===0;
    viewer.querySelector('[data-pub-next]').disabled = index===collection.length-1;
  }
  function openArtwork(index,items) {
    collection=items;
    showArtwork(index);
    viewer.showModal();
  }
  function stepArtwork(delta) {
    showArtwork(Math.max(0,Math.min(collection.length-1,viewing+delta)));
  }
  viewer.querySelector('[data-pub-prev]').onclick = () => stepArtwork(-1);
  viewer.querySelector('[data-pub-next]').onclick = () => stepArtwork(1);
  viewer.onkeydown = event => {
    if (event.key==='ArrowLeft'||event.key==='ArrowRight') {
      event.preventDefault();
      stepArtwork(event.key==='ArrowLeft'?-1:1);
    }
  };

  const lanes = [21,71,33,78,19,65,29,78,20,66];
  const speeds = [.52,.47,.50];
  const smooth = value => { const t=clamp(value); return t*t*(3-2*t); };
  let artHeight = 0;
  let horizontal = false;
  let distance = 0;
  let start = 0;
  let introDistance = 0;
  let active = -1;
  let frame = 0;
  let nearby = false;
  let hold = 0;
  function paint() {
    frame = 0;
    const offset = scrollY-start;
    const entrance = horizontal ? clamp(offset/introDistance) : 0;
    const inShowcase = !horizontal || entrance >= .64;
    run.classList.toggle('showing-work',inShowcase);
    if(horizontal){
      const rise = smooth((offset + stage.clientHeight*.62)/(stage.clientHeight*.62));
      const fade = smooth((entrance-.18)/.70);
      intro.style.setProperty('--title-alpha',(.2+.8*rise)*(1-.90*fade));
      intro.style.setProperty('--rise',(1-rise)*20+'px');
      intro.style.setProperty('--extras',1-smooth((entrance-.18)/.45));
      intro.style.setProperty('--open', Math.min(1,.4+entrance));
    }else{
      intro.style.removeProperty('opacity');
      intro.style.setProperty('--open',1);
    }
    intro.inert = horizontal && inShowcase;
    run.querySelector('.pub-bar').inert = !inShowcase;
    run.querySelector('.pub-toolbar').inert = !inShowcase;
    const position = horizontal ? clamp((offset-introDistance)/Math.max(1,distance)) : clamp(viewport.scrollLeft/Math.max(1,distance));
    const coordinate = position*(total-1);
    const index = Math.round(coordinate);

    stage.style.setProperty('--progress',position);
    if (index!==active) {
      active = index;
      indexLabel.textContent = pad(index+1)+' / '+pad(total);
      status.textContent = index===total-1 ? 'End of selection' : horizontal?'Scroll to browse ↓':'Swipe or use the arrows';
      previous.disabled = index===0;
      next.disabled = index===total-1;
    }
    if (horizontal) {
      // Alternate sides so neighboring posters can pass the title independently.
      cards.forEach((card,i) => {
        const depth = (i-coordinate)*speeds[i%3];
        const arrival = smooth((entrance+coordinate-.25-i*.20)/.52);
        const reveal = arrival*smooth((.95-depth)/.64);
        const proximity = Math.max(0,1-Math.abs(depth)*2);
        const scale = .94+.06*reveal+.025*proximity*reveal;
        const y = depth*artHeight+(1-reveal)*88;
        card.style.transform = 'translate(-50%,-50%) translateY('+y+'px) scale('+scale+')';
        card.style.opacity = reveal;
        card.inert = !inShowcase || reveal<.12 || Math.abs(depth)>.96;
        card.style.visibility = Math.abs(depth)>.96?'hidden':'visible';
      });
      folders.forEach((folder,i) => {
        const cycle = ((.32+i*.33-coordinate*(.21+i*.035))%1+1)%1;
        folder.style.opacity = smooth(entrance)*smooth(cycle/.13)*smooth((1-cycle)/.13);
        folder.style.transform='translate3d('+((cycle-.5)*[24,-18,14][i])+'px,'+((cycle-.5)*110)+'svh,0) rotate('+([-13,10,-7][i]+cycle*4)+'deg)';
      });
    }
  }
  function schedule() {
    if (nearby && !frame) frame=requestAnimationFrame(paint);
  }
  function measure() {
    const wasHorizontal = horizontal;
    horizontal = wide.matches && !reduced.matches && !document.documentElement.classList.contains('paused');
    run.classList.toggle('scrub',horizontal);
    track.style.setProperty('--gallery-width',viewport.clientWidth+'px');
    distance = horizontal ? (total-1)*stage.clientHeight*.53 : Math.max(0,track.offsetWidth-viewport.clientWidth);
    hold = horizontal ? Math.min(160,innerHeight*.15) : 0;
    introDistance = stage.clientHeight*.7;
    run.style.height = horizontal ? (stage.offsetHeight+introDistance+distance+hold)+'px' : '';
    artHeight = viewport.clientHeight;
    if (horizontal) cards.forEach((card,i)=>{card.style.left=lanes[i]+'%';card.style.top='50%';});
    if (!horizontal) {
      track.style.removeProperty('transform');
      cards.forEach(card=>{card.removeAttribute('style');card.inert=false;});
    } else if (!wasHorizontal) viewport.scrollLeft=0;
    start=scrollY+run.getBoundingClientRect().top;

    active=-1;
    paint();
  }
  function seek(index,behavior='smooth') {
    const target = distance*index/(total-1);
    if (horizontal) scrollTo({top:start+introDistance+target,behavior});
    else viewport.scrollTo({left:target,behavior:reduced.matches||document.documentElement.classList.contains('paused')?'instant':behavior});
  }
  archive.querySelector('.pub-cue').onclick=event=>{
    event.preventDefault();
    if(horizontal)seek(0);
    else viewport.scrollIntoView({behavior:reduced.matches || document.documentElement.classList.contains('paused')?'instant':'smooth',block:'center'});
  };
  trackFolderPointer();
  function trackFolderPointer() {
    const decoration=stage.querySelector('.floating-folders');
    stage.addEventListener('pointermove',event=>{
      if(!horizontal || event.pointerType!=='mouse')return;
      decoration.style.translate=((event.clientX/innerWidth-.5)*8)+'px '+((event.clientY/innerHeight-.5)*6)+'px';
    },{passive:true});
    stage.addEventListener('pointerleave',()=>decoration.style.removeProperty('translate'));
  }
  previous.onclick = () => seek(Math.max(0,active-1));
  next.onclick = () => seek(Math.min(total-1,active+1));
  track.addEventListener('focusin',event=>{
    if (!horizontal || !event.target.matches(':focus-visible')) return;
    const index=cards.indexOf(event.target.closest('.pub-card'));
    if(index>=0 && index!==active)seek(index,'instant');
  });
  new IntersectionObserver(entries=>{
    nearby=entries[0].isIntersecting;
    if(nearby)measure();
  },{rootMargin:'100px'}).observe(archive);
  new ResizeObserver(measure).observe(stage);
  new MutationObserver(measure).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  wide.addEventListener('change',measure);
  reduced.addEventListener('change',measure);
  addEventListener('resize',measure);
  addEventListener('scroll',schedule,{passive:true});
  viewport.addEventListener('scroll',schedule,{passive:true});
  document.fonts.ready.then(measure);
  measure();
})();
