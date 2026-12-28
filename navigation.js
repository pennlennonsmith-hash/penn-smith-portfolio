(() => {
  function bindProjects(root, onNavigate) {
    const toggle = root.querySelector('.projects-toggle'), menu = root.querySelector('.nav-project-menu');
    if (!toggle || !menu) return () => {};
    let suppressHover = false, pinned = false;
    const set = open => {
      root.classList.toggle('is-expanded', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Hide project categories' : 'Show project categories');
    };
    root.addEventListener('pointerenter', e => { if (e.pointerType==='mouse' && matchMedia('(min-width:1001px)').matches && !suppressHover) set(true); });
    root.addEventListener('pointerleave', e => { suppressHover=false; if(e.pointerType==='mouse' && !pinned && !root.contains(document.activeElement))set(false); });
    toggle.addEventListener('click', () => { if (pinned) {pinned=false;suppressHover=true;set(false);} else {pinned=true;suppressHover=false;set(true);} });
    root.addEventListener('focusout', () => requestAnimationFrame(() => {if(!root.contains(document.activeElement) && !root.matches(':hover')){pinned=false;set(false);}}));
    root.addEventListener('keydown', e => {
      if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();e.stopPropagation();suppressHover=true;pinned=false;set(false);toggle.focus();}
      if(e.key==='ArrowDown' && !e.target.closest('.nav-project-menu')){e.preventDefault();pinned=true;set(true);menu.querySelector('a').focus();}
    });
    const outside=e=>{if(!root.contains(e.target)){pinned=false;set(false);}};document.addEventListener('pointerdown',outside);
    root.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{pinned=false;set(false);onNavigate?.();}));
    return () => {document.removeEventListener('pointerdown',outside);pinned=false;set(false);};
  }
  window.bindPortfolioProjects = bindProjects;
  // Align the requested section after the menu closes and layout settles. An image
  // loading above the section must not leave the visitor on an earlier project.
  let activeAlignment=null;
  function stopAlignment() { activeAlignment?.();activeAlignment=null; }
  function align(scroller,target,sticky) {
    stopAlignment();
    const win=scroller===window;
    const root=win ? document.scrollingElement : scroller;
    const content=win ? document.querySelector('main') || document.body : scroller.querySelector('.dialog-content') || scroller;
    let observer,frame=0,timer;
    const correct=()=>{
      frame=0;
      if(!target.isConnected||(!win&&!scroller.open)){stopAlignment();return;}
      const header=sticky?.getBoundingClientRect();
      const base=win ? 0 : scroller.getBoundingClientRect().top;
      const pad=sticky ? Math.max(0,header.bottom-base)+20 : 0;
      const current=win ? window.scrollY : scroller.scrollTop;
      const desired=Math.min(Math.max(0,current+target.getBoundingClientRect().top-base-pad),Math.max(0,root.scrollHeight-root.clientHeight));
      if(Math.abs(desired-current)>1)scroller.scrollTo({top:desired,left:0,behavior:'instant'});
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(correct);};
    const cancel=()=>stopAlignment();
    const input=['wheel','touchstart','pointerdown','keydown'];
    activeAlignment=()=>{
      observer?.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);
      input.forEach(type=>window.removeEventListener(type,cancel,true));
      window.removeEventListener('resize',schedule);
      content.removeEventListener('load',schedule,true);
    };
    input.forEach(type=>window.addEventListener(type,cancel,{capture:true,passive:true}));
    window.addEventListener('resize',schedule);
    content.addEventListener('load',schedule,true);
    observer=new ResizeObserver(schedule);observer.observe(content);if(sticky)observer.observe(sticky);
    correct();schedule();
    timer=setTimeout(stopAlignment,10000);
  }
  window.alignPortfolioSection=align;
  const header = document.querySelector('.site-header');
  if (!header) return;
  function anchorTarget(hash) {
    if(!hash||hash==='#')return null;
    try{return document.getElementById(decodeURIComponent(hash.slice(1)));}catch{return null;}
  }
  const land=()=>{const target=anchorTarget(location.hash);if(target)align(window,target,header);};
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||link.target==='_blank')return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.pathname!==location.pathname||url.search!==location.search)return;
    const target=anchorTarget(url.hash);
    if(!target)return;
    event.preventDefault();
    // Avoid a second native smooth-scroll calculation based on incompletely loaded images.
    if(location.hash!==url.hash)history.pushState(null,'',url.hash);
    align(window,target,header);
  });
  window.addEventListener('hashchange',land);
  window.addEventListener('pageshow',()=>{if(location.hash)land();});
  if(location.hash)requestAnimationFrame(land);

  const nav=header.querySelector('.site-nav'), toggle=header.querySelector('.menu-toggle'), projects=header.querySelector('.nav-projects');
  if(!nav||!toggle||!projects)return;
  const close=()=>{nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu';projects.classList.remove('is-expanded');const t=projects.querySelector('.projects-toggle');t.setAttribute('aria-expanded','false');t.setAttribute('aria-label','Show project categories');};
  bindProjects(projects,close);
  toggle.addEventListener('click',()=>{if(nav.classList.contains('is-open'))close();else{nav.classList.add('is-open');toggle.textContent='Close';toggle.setAttribute('aria-expanded','true');}});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){close();toggle.focus();}});
  matchMedia('(min-width:1001px)').addEventListener('change',e=>{if(e.matches)close();});
  new ResizeObserver(()=>document.documentElement.style.setProperty('--header-height',header.offsetHeight+'px')).observe(header);
})();
