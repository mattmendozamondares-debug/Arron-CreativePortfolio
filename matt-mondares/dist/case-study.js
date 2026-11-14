const slug = new URLSearchParams(location.search).get('project');
const index = portfolioProjects.findIndex(project => project.slug===slug);
const project = portfolioProjects[index];
const study = document.querySelector('#study');
const back = document.querySelector('.study-back');
if (project) {
  document.title = project.title+' · Matt Mondares';
  back.href = 'index.html#chapter-'+(index+1);
  const lead = project.screens[0];
  const screens = [...project.screens.slice(1),...(project.additional || [])];
  study.className = project.format.toLowerCase();
  study.innerHTML = `<div class="study-lead"><div><p class="eyebrow">${project.format} / ${project.category}</p><h1>${project.title}</h1><p>${project.summary}</p></div><img src="${lead.src}" alt="${lead.label}"></div>
  <section class="study-overview"><h2>Project overview</h2><div><p>${project.description}</p>${project.stack ? '<p class="study-stack">'+project.stack+'</p>' : ''}</div></section>`;
  const features = document.createElement('section');
  features.className = 'study-overview';
  features.innerHTML = '<h2>Inside the interface</h2><ul>'+project.features.map(feature=>'<li>'+feature+'</li>').join('')+'</ul>';
  study.append(features);
  if (screens.length) {
    const section=document.createElement('section');
    section.className='study-gallery';
    section.innerHTML='<h2>Interface details</h2><div>'+screens.map(s=>'<figure><a href="'+s.src+'"><img src="'+s.src+'" alt="'+s.label+'" loading="lazy"></a><figcaption>'+s.label+'</figcaption></figure>').join('')+'</div>';
    study.append(section);
  }
  // A direct visit has no portfolio history entry. Its return link targets this chapter.
  const previous = document.referrer ? new URL(document.referrer) : null;
  if (previous && previous.origin===location.origin && (previous.pathname.endsWith('/index.html') || previous.pathname.endsWith('/'))) {
    back.onclick=event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){event.preventDefault();history.back();}};
  }
} else {
  study.innerHTML='<h1>Project unavailable</h1><p>Choose a project from Selected Works.</p>';
}
