(() => {
  const veil=document.querySelector('.veil');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>reduced.matches||document.body.classList.contains('still');
  let departing=false,timeout,hideTimer;
  function arrive(){
    clearTimeout(timeout);clearTimeout(hideTimer);departing=false;
    veil.className='veil';
    if(still())return;
    veil.classList.add('arriving');
    hideTimer=setTimeout(()=>veil.classList.remove('arriving'),1100);
  }
  // Render a closed curtain while the first artwork decodes, with an upper limit on delay.
  veil.classList.remove('waiting');
  if(!still()){
    veil.classList.add('arriving');
    const panels=veil.getAnimations({subtree:true});
    panels.forEach(a=>a.pause());
    const art=new Image();art.src='assets/observatory.webp';
    const release=()=>panels.forEach(a=>{if(a.playState==='paused')a.play()});
    const limit=setTimeout(release,650);
    art.decode().catch(()=>{}).finally(()=>{clearTimeout(limit);release()});
    hideTimer=setTimeout(()=>veil.classList.remove('arriving'),1800);
  }
  addEventListener('pageshow',e=>{if(e.persisted)arrive()});
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]');
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||link.target||link.hasAttribute('download')||still())return;
    const url=new URL(link.href,location.href);
    const normal=p=>p.replace(/\.html$/,'').replace(/\/index$/,'/');
    if(url.origin!==location.origin||normal(url.pathname)===normal(location.pathname)||!url.pathname.endsWith('.html'))return;
    e.preventDefault();if(departing)return;
    departing=true;clearTimeout(hideTimer);
    veil.classList.remove('arriving');
    // Flush the open position before closing, including clicks during an entry.
    void veil.offsetWidth;
    veil.classList.add('leaving');
    timeout=setTimeout(()=>{location.assign(url.href);timeout=setTimeout(arrive,5200)},650);
  });

  // The supported YouTube embed remains visible, with playback controlled by the visitor.
  const music=document.querySelector('.music-key'),box=document.querySelector('#soundtrack');
  function player(open){
    box.hidden=!open;music.setAttribute('aria-expanded',String(open));
    music.title=open?'Close soundtrack':'Open soundtrack';music.setAttribute('aria-label',music.title);
    if(!open){box.querySelector('iframe')?.remove();return}
    const video=document.createElement('iframe');
    video.title='Portfolio soundtrack on YouTube';video.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    video.referrerPolicy='strict-origin-when-cross-origin';
    video.src='https://www.youtube-nocookie.com/embed/WUiI5aQcTow?autoplay=1&playsinline=1&loop=1&playlist=WUiI5aQcTow';
    box.append(video);
  }
  music.onclick=()=>player(box.hidden);
  box.querySelector('button').onclick=()=>{player(false);music.focus()};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){player(false);music.focus()}});
  addEventListener('pagehide',()=>player(false));

  const approach=document.querySelector('.approach');if(!approach)return;
  const scene=document.querySelector('.night'),intro=document.querySelector('.portrait-copy');
  const reveal=document.querySelector('.discovery'),clue=document.querySelector('#scroll-clue');
  const objects=[...scene.querySelectorAll('.relic')];
  const small=matchMedia('(max-width:767px)');
  scene.querySelector('button').onclick=()=>document.querySelector('.search-key').click();
  let max=0,frame=0;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function paint(){
    frame=0;
    const p=max?clamp(-approach.getBoundingClientRect().top/max):0;
    const ease=p*p*(3-2*p);
    approach.style.setProperty('--progress',ease);
    approach.style.setProperty('--intro',clamp(1-ease*2.1));
    approach.style.setProperty('--reveal',clamp((ease-.43)*2.15));
    scene.style.setProperty('--zoom',1+ease*(small.matches ? .045 : .105));
    scene.classList.toggle('exploring',ease>.58);
    intro.inert=ease>.46;reveal.inert=ease<=.46;
    clue.hidden=!max||ease>.45;
  }
  function measure(){
    const mobile=small.matches;
    const enabled=!still()&&innerHeight>=(mobile?720:680);
    approach.classList.toggle('scrolling',enabled);
    max=enabled?Math.max(0,approach.offsetHeight-document.querySelector('#profile').offsetHeight):0;
    // Convert artwork coordinates through the same cover crop used by CSS.
    const w=scene.clientWidth,h=scene.clientHeight,scale=Math.max(w/1672,h/941);
    const left=(w-1672*scale)*(mobile ? .82 : innerWidth<=980 ? .65 : .64);
    const top=(h-941*scale)*(mobile ? .36 : .5);
    objects.forEach((item,i)=>{
      const x=left+Number(item.style.getPropertyValue('--u'))*1672*scale;
      const y=top+Number(item.style.getPropertyValue('--v'))*941*scale;
      item.style.left=Math.max(25,Math.min(w-27,x))+'px';
      item.style.top=Math.max(27,Math.min(h-32,y))+'px';
      item.hidden=x<0||x>w+25||y<0||y>h||(mobile&&i===4);
      item.classList.add('placed');
    });
    paint();
  }
  function requestPaint(){if(!frame)frame=requestAnimationFrame(paint)}
  clue.onclick=()=>{
    const y=scrollY+approach.getBoundingClientRect().top+max;
    if(window.portfolioScrollTo)window.portfolioScrollTo(y);
    else window.scrollTo({top:y,behavior:'smooth'});
  };
  addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',measure);
  new ResizeObserver(measure).observe(scene);
  new MutationObserver(measure).observe(document.body,{attributes:true,attributeFilter:['class']});
  reduced.addEventListener('change',measure);measure();
})();
