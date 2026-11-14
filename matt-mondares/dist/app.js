const root = document.documentElement;
const hero = document.querySelector('.portrait-hero');
const stage = hero.querySelector('.stage');
const motion = hero.querySelector('.motion');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
function setPaused(paused) {
  root.classList.toggle('paused', paused);
  root.classList.toggle('motion-enabled', !paused);
  motion.setAttribute('aria-pressed', String(paused));
  motion.textContent = paused ? 'Resume motion' : 'Pause motion';
}
setPaused(preference.matches);
motion.onclick = () => setPaused(!root.classList.contains('paused'));
preference.onchange = event => setPaused(event.matches);
const nav = document.querySelector('nav');
const menu = document.querySelector('.menu');
const links = [...nav.querySelectorAll('a')];
const pill = nav.querySelector('.pill');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close ×' : 'Menu ☰';
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.onclick = () => toggleMenu(false);
document.addEventListener('click', event => {
  if (!event.target.closest('.mast')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function syncScroll() {
  const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2;
  const active = atBottom ? links[links.length - 1] : links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top < innerHeight*.45).pop() || links[0];
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  pill.style.width = active.offsetWidth + 'px';
  pill.style.transform = 'translateX(' + active.offsetLeft + 'px)';
  document.querySelector('.mast').classList.toggle('scrolled',scrollY > 70);
}
let scrollFrame = 0;
function scheduleScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { syncScroll(); scrollFrame = 0; });
}
addEventListener('scroll', scheduleScroll, {passive:true});
addEventListener('resize',scheduleScroll);
document.fonts.ready.then(syncScroll);
syncScroll();

const pointerMotion = matchMedia('(hover:hover) and (pointer:fine)');
function track(element, properties) {
  let frame = 0;
  element.addEventListener('pointermove', event => {
    if (!pointerMotion.matches || root.classList.contains('paused') || frame) return;
    frame = requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      for (const [name,axis,amount,unit] of properties) {
        element.style.setProperty(name,(axis === 'x' ? x : y)*amount + unit);
      }
      frame = 0;
    });
  });
  element.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const [name] of properties) element.style.removeProperty(name);
  });
}
track(stage,[['--cx','x',-4,'px'],['--cy','y',-3,'px']]);
for (const card of stage.querySelectorAll('button')) track(card,[['--rx','y',-5,'deg'],['--ry','x',7,'deg']]);
for (const link of document.querySelectorAll('.magnetic')) track(link,[['--mx','x',6,'px'],['--my','y',5,'px']]);
const roleDetails = {
  "creative": [
    "Creatives Lead",
    "AWS Student Builder Group · JRU",
    "I lead creative direction for the chapter. For “Beyond the Cloud Hype,” I also helped organize the webinar, bringing design decisions into the planning process."
  ],
  "design": [
    "UI/UX Design Lead",
    "Figma workshop · Jose Rizal University",
    "I hosted a Figma workshop for student creatives. My design practice includes wireframes, Auto Layout, component sets, and variants that let a team explore how an interface behaves."
  ],
  "project": [
    "Project Manager",
    "AWS Student Builder Group · JRU",
    "I previously served as Team Project Manager. My chapter work has included coordinating paperwork and confirming budgets alongside the creative work for student events."
  ],
  "movement": [
    "Movement Director",
    "Teatro Rizal",
    "As a movement director and performer, I guide physical choreography for musical and dramatic productions. I work with performers on how a character’s movement helps tell the story onstage."
  ]
};
const dialog = document.querySelector('#role-dialog');
for (const card of document.querySelectorAll('.role-card')) {
  card.addEventListener('click', () => {
    const [title, context, detail] = roleDetails[card.dataset.role];
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('.context').textContent = context;
    dialog.querySelector('.detail').textContent = detail;
    dialog.showModal();
  });
}
dialog.querySelector('.close-dialog').onclick = () => dialog.close();
dialog.querySelector('a').onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
};





