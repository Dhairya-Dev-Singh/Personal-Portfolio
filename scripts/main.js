const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = $('nav'), menu = $('#menu');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open);nav.classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target))toggleMenu(false);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
// Exploded CAD drawing of a flanged bearing.
const drawing=$('#drawing');
function ring(r,y,ink,holes=0){
  let path='';
  function circle(x,y,r){
    path+='M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0';
  }
  circle(0,y,r);circle(0,y+12,r);
  path+='M-'+r+' '+y+'v12M'+r+' '+y+'v12';
  for(let i=0;i<holes;i++){
    const a=i*Math.PI*2/holes;
    circle(Math.cos(a)*(r-17),y+Math.sin(a)*(r-17),6);
  }
  const el=document.createElementNS('http://www.w3.org/2000/svg','path');
  el.setAttribute('d',path);el.setAttribute('stroke',ink);drawing.append(el);
}
for(const y of [-65,50]){ring(108,y,'#d4a373',10);ring(45,y,'#d4a373')}
ring(66,-6,'#00f5d4');ring(46,-6,'#00f5d4');

let lenis, timeline;
const percent=$('#percent'), track=$('.track');
const model=createAssembly();
function progress(){
  const max=document.documentElement.scrollHeight-innerHeight;
  const n=max?Math.min(1,Math.max(0,scrollY/max)):0;
  const label=String(Math.round(100*n)).padStart(2,'0')+'%';
  if(percent.textContent!==label)percent.textContent=label;
  track.style.transform='scaleX('+n+')';
  if(!timeline&&!model.paused)model.depth=Math.min(1,Math.max(0,scrollY/(innerHeight*.75)));
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
for(const button of [$('#solid'),$('#wire')])button.onclick=()=>{
  model.wire=button.id==='wire';
  $('#solid').setAttribute('aria-pressed',!model.wire);
  $('#wire').setAttribute('aria-pressed',model.wire);
  model.redraw();
};
function pauseLabel(){
  const el=$('#pause');
  el.title=model.paused?'Play motion':'Pause motion';el.setAttribute('aria-label',el.title);
  el.querySelector('path').setAttribute('d',model.paused?'M7 4l12 8-12 8Z':'M8 5v14M16 5v14');
}
pauseLabel();
$('#pause').onclick=()=>{model.paused=!model.paused;pauseLabel()};

// Separate imports keep the page usable if any animation service is offline.
const animeReady=import('https://esm.sh/animejs@5.1.0').catch(()=>null);
const adapterReady=import('https://esm.sh/animejs@5.1.0/adapters/three').catch(()=>null);
animeReady.then(anime=>{
  if(!anime||reduced||model.paused)return;
  const {animate,stagger,svg}=anime;
  animate('.reveal',{opacity:[0,1],y:[13,0],delay:stagger(85),duration:700,ease:'out(3)'});
  const chars='ABCDEF0123456789';
  for(const el of document.querySelectorAll('h1 span,.status span')){
    const original=el.textContent;
    const step={value:0};
    el.style.display='inline-block';
    el.style.width=el.offsetWidth+'px';
    animate(step,{value:original.length,duration:670,ease:'linear',onUpdate:()=>{
      const i=Math.floor(step.value);
      el.textContent=original.slice(0,i)+original.slice(i,i+2).replace(/\S/g,()=>chars[Math.floor(Math.random()*chars.length)])+original.slice(i+2);
    },onComplete:()=>{el.textContent=original;el.style.width=""}});
  }
  for(const link of document.querySelectorAll('.social a,.resume')){
    link.onpointerenter=()=>animate(link,{y:-3,duration:230,ease:'out(3)'});
    link.onpointerleave=()=>animate(link,{y:0,duration:250,ease:'out(3)'});
  }
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    animate(svg.createDrawable('#drawing path'),{draw:['0 0','0 1'],duration:1400,delay:stagger(90),ease:'inOut(2)'});
  }).observe(drawing);
});
const threeReady=import('https://esm.sh/three@0.180.0').catch(()=>null);
const bus=initBus($('#software'));
const hardware=initHardware({animeReady,threeReady,reduced});
threeReady.then(async T=>{
  if(!T)return;
  const [anime,adapter]=await Promise.all([animeReady,adapterReady]);
  await model.connect(T,adapter?anime:null);
}).catch(error=>console.info('Using canvas assembly',error));

async function scrollStory(){
  const lenisReady=import('https://esm.sh/lenis@1.3.11').catch(()=>null);
  const [{gsap},{ScrollTrigger}]=await Promise.all([
    import('https://esm.sh/gsap@3.13.0'),
    import('https://esm.sh/gsap@3.13.0/ScrollTrigger')
  ]);
  gsap.registerPlugin(ScrollTrigger);

  // Batch viewport, font and section size changes. Refresh the whole document
  // after the new pin spacing settles, never from inside a ResizeObserver.
  ScrollTrigger.config({autoRefreshEvents:'visibilitychange'});
  let timer,frame;
  function requestRefresh(){
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer=setTimeout(()=>{
      frame=requestAnimationFrame(()=>ScrollTrigger.refresh());
    },150);
  }
  ScrollTrigger.addEventListener('refreshInit',()=>{
    hardware.measure();
    bus.measure();
  });
  ScrollTrigger.addEventListener('refresh',()=>{
    lenis?.resize();
    progress();
  });
  addEventListener('resize',requestRefresh,{passive:true});
  addEventListener('pageshow',requestRefresh);
  document.fonts?.ready.then(requestRefresh);
  const layout=new ResizeObserver(requestRefresh);
  for(const el of document.querySelectorAll('#cad,.circuit,.section,header'))layout.observe(el);

  const media=gsap.matchMedia();
  media.add({desktop:'(min-width:768px) and (min-height:720px)',all:'all'},context=>{
    const {desktop}=context.conditions;
    if(desktop)ScrollTrigger.create({
      trigger:'#profile',start:'top top',pin:true,refreshPriority:2,
      end:()=>'+='+innerHeight*.2,invalidateOnRefresh:true
    });
    const camera={depth:0};
    timeline=gsap.timeline({scrollTrigger:{
      trigger:'#profile',start:'top top',end:()=>'+='+innerHeight*.75,
      scrub:true,invalidateOnRefresh:true,refreshPriority:1
    }}).fromTo(camera,{depth:0},{depth:1,duration:1,ease:'none',onUpdate:()=>{
      if(!model.paused)model.depth=camera.depth;
    }},0);
    if(desktop)timeline.fromTo('.scene',{opacity:1},{opacity:.35,duration:.75,ease:'none'},.25);
    requestRefresh();
  });
  gsap.fromTo('#cad article',{y:42},{y:0,ease:'none',scrollTrigger:{
    trigger:'#cad',start:'top bottom',end:'top 48%',scrub:true,invalidateOnRefresh:true
  }});
  hardware.useScrollTrigger(ScrollTrigger);
  bus.useScrollTrigger(ScrollTrigger);
  ScrollTrigger.refresh();

  const module=await lenisReady;
  if(!module)return;
  // Use one clock for smooth wheel input, pinning and both signal paths.
  // Native touch momentum and the form's textarea remain browser-controlled.
  lenis=new module.default({
    autoRaf:false,autoResize:false,lerp:.095,smoothWheel:true,syncTouch:false,anchors:true
  });
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(seconds=>lenis.raf(seconds*1000),false,true);
  requestRefresh();
}
if(!reduced)scrollStory().catch(error=>console.info('Using native scrolling',error));
