(() => {
  const body=document.querySelector('.journey-body');
  const entries=[...body.querySelectorAll('li')];
  let scheduled=false;
  function update(){
    scheduled=false;
    const paused=root.classList.contains('paused')||preference.matches;
    const box=body.getBoundingClientRect();
    const cursor=innerHeight*.79;
    body.style.setProperty('--draw',paused?1:clampUnit((cursor-box.top)/box.height));
    for(const entry of entries){
      const fraction=(cursor-entry.getBoundingClientRect().top)/Math.min(innerHeight*.32,240);
      entry.style.setProperty('--arrival',paused?1:ease(clampUnit(fraction)));
      entry.style.setProperty('--copy',paused?1:ease(clampUnit(fraction-.12)));
    }
  }
  let visible=false;
  function schedule(){if(!scheduled&&visible){scheduled=true;requestAnimationFrame(update);}}
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();}).observe(body);
  new ResizeObserver(schedule).observe(body);
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  update();
})();
