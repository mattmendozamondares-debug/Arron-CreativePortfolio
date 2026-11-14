(() => {
  const splash = document.getElementById('portfolio-splash');
  const key = 'matt-portfolio-intro-seen';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const counter = splash.querySelector('.splash-counter');
  const status = splash.querySelector('[role=status]');
  const frame = splash.querySelector('.splash-frame');
  let previousFocus;
  let previousScroll;
  let session = 0;
  let animation = 0;
  let deadline = 0;
  let reels;

  const countDuration = 4000;
  const slowFrom = 85;
  const fastDuration = 1000;
  const completeHold = 180;
  const identityHold = 2000;
  const exitDuration = 500;
  function buildReels() {
    const symbols = Array.from({length:10},(_,digit)=>'<span>'+digit+'</span>');
    counter.innerHTML = Array.from({length:3},()=>'<div class="digit-window"><div class="digit-reel">'+symbols.join('')+symbols[0]+'</div></div>').join('')+'<span class="splash-percent">%</span>';
    return [...counter.querySelectorAll('.digit-reel')];
  }
  function render(value) {
    reels.forEach((reel,index)=>{
      const unit = [100,10,1][index];
      const whole = Math.floor(value/unit)%10;
      // Higher wheels roll only as the lower wheel finishes its final turn.
      const fraction = Math.max(0,value%unit-unit+1);
      reel.style.transform = 'translateY('+(-(whole+(unit===1?value%1:fraction))*100)+'%)';
    });
    reels[0].parentElement.style.opacity = String(Math.max(0,value-99));
    counter.style.setProperty('--hundreds', Math.max(0,value-99));
    splash.style.setProperty('--loaded',value/100);
  }
  function finish() {
    if (!splash.open) return;
    session++;
    cancelAnimationFrame(animation);
    clearTimeout(deadline);
    splash.close();
    root.classList.remove('intro-playing');
    previousFocus?.focus({preventScroll:true});
    if(previousFocus)scrollTo({top:previousScroll,behavior:'instant'});
  }
  async function run(trigger) {
    if (splash.open) return;
    const token = ++session;
    previousFocus = trigger;
    previousScroll = scrollY;
    reels ||= buildReels();
    render(0);
    splash.dataset.phase = 'load';
    status.textContent = 'Preparing portfolio';
    root.classList.add('intro-playing');
    splash.showModal();
    try {localStorage.setItem(key,'1');} catch {}
    deadline = setTimeout(finish,12000);
    frame.src = frame.dataset.src;
    const ready = document.readyState==='loading'
      ? new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
      : Promise.resolve();
    await ready;
    if(token!==session)return;
    const portrait = document.querySelector('.portrait-frame img');
    const brand = document.querySelector('.fanpen');
    const tasks = [frame.decode(),portrait.decode(),brand.decode(),...[
      '600 18px Jakarta','500 18px DM','italic 40px Instrument','500 32px SplashPixel'
    ].map(font=>document.fonts.load(font))];
    let completed = 0;
    for(const task of tasks)task.then(()=>{completed++;},()=>{if(token===session)finish();});
    const start = performance.now();
    let value = 0, last = start, finishedAt;
    function tick(now) {
      if(token!==session)return;
      const elapsed = Math.min(now-last,60);
      last=now;
      const target = 100*completed/tasks.length;
      const fast = value < slowFrom;
      const rate = fast ? slowFrom/fastDuration : (100-slowFrom)/(countDuration-fastDuration);
      const limit = fast ? slowFrom : 100;
      value = motion.matches ? target : Math.min(target,limit,value + elapsed*rate);
      render(value);
      if(value===100){
        finishedAt ??= now;
        const age=now-finishedAt;
        if(motion.matches && age>180){finish();return;}
        if(age>=completeHold+identityHold+exitDuration){finish();return;}
        const phase=age<completeHold?'load':age<completeHold+identityHold?'identity':'exit';
        if(splash.dataset.phase!==phase){
          splash.dataset.phase=phase;
          if(phase==='identity')status.textContent='Matt Mondares. Designer, UI/UX Analyst, Program Developer, and Cloud Engineer.';
        }
      }
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  }
  splash.querySelector('.splash-enter').onclick=finish;
  splash.addEventListener('cancel',event=>{event.preventDefault();finish();});
  addEventListener('pagehide',finish);
  motion.addEventListener('change',event=>{if(event.matches)finish();});
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('.intro-replay');
    if(trigger)run(trigger);
  });
  let seen=false;
  try {seen=localStorage.getItem(key)==='1';} catch {}
  const navigation=performance.getEntriesByType('navigation')[0];
  if(!seen && !motion.matches && !location.hash && navigation?.type!=='back_forward')run(null);
})();

