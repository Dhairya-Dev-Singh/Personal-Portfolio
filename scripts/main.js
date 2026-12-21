const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = $('nav'), menu = $('#menu');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!nav.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
nav.addEventListener('click',()=>toggleMenu(false));
const drawing=$('#drawing');
if(drawing){
  function ring(r,y,ink,holes=0){
    let path='';
    function circle(x,y,r){path+='M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0'}
    circle(0,y,r);circle(0,y+12,r);
    path+='M-'+r+' '+y+'v12M'+r+' '+y+'v12';
    for(let i=0;i<holes;i++){const a=i*Math.PI*2/holes;circle(Math.cos(a)*(r-17),y+Math.sin(a)*(r-17),6)}
    const el=document.createElementNS('http://www.w3.org/2000/svg','path');
    el.setAttribute('d',path);el.setAttribute('stroke',ink);drawing.append(el);
  }
  for(const y of [-65,50]){ring(108,y,'#d4a373',10);ring(45,y,'#d4a373')}
  ring(66,-6,'#00f5d4');ring(46,-6,'#00f5d4');
}
const percent=$('#percent'), track=$('.track');
function progress(){
  const max=document.documentElement.scrollHeight-innerHeight;
  const n=max?Math.min(1,Math.max(0,scrollY/max)):0;
  percent.textContent=String(Math.round(100*n)).padStart(2,'0')+'%';
  track.style.transform='scaleX('+n+')';
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
const animeReady=import('https://esm.sh/animejs@5.1.0').catch(()=>null);
const threeReady=$('.circuit')?import('https://esm.sh/three@0.180.0').catch(()=>null):Promise.resolve(null);
const hardware=$('.circuit')?initHardware({animeReady,threeReady,reduced}):null;
const bus=$('#software')?initBus($('#software')):null;
if(drawing&&!reduced)animeReady.then(anime=>{
  if(!anime)return;
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;observer.disconnect();
    anime.animate(anime.svg.createDrawable('#drawing path'),{draw:['0 0','0 1'],duration:1400,delay:anime.stagger(90),ease:'inOut(2)'});
  }).observe(drawing);
});
let lenis;
window.portfolioScrollTo=(y,immediate=false)=>lenis?lenis.scrollTo(y,{immediate}):window.scrollTo({top:y,behavior:immediate||reduced?'instant':'smooth'});
async function scrollStory(){
  const [{gsap},{ScrollTrigger},module]=await Promise.all([
    import('https://esm.sh/gsap@3.13.0'),
    import('https://esm.sh/gsap@3.13.0/ScrollTrigger'),
    import('https://esm.sh/lenis@1.3.11').catch(()=>null)
  ]);
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({autoRefreshEvents:'visibilitychange'});
  let timer,frame;
  function refresh(){
    clearTimeout(timer);cancelAnimationFrame(frame);
    timer=setTimeout(()=>{frame=requestAnimationFrame(()=>ScrollTrigger.refresh())},150);
  }
  ScrollTrigger.addEventListener('refreshInit',()=>{hardware?.measure();bus?.measure()});
  ScrollTrigger.addEventListener('refresh',()=>{lenis?.resize();progress()});
  addEventListener('resize',refresh,{passive:true});addEventListener('pageshow',refresh);
  document.fonts?.ready.then(refresh);
  const layout=new ResizeObserver(refresh);
  document.querySelectorAll('#cad,.circuit,.section,header').forEach(el=>layout.observe(el));
  hardware?.useScrollTrigger(ScrollTrigger);bus?.useScrollTrigger(ScrollTrigger);
  if(module){
    lenis=new module.default({autoRaf:false,autoResize:false,lerp:.095,smoothWheel:true,syncTouch:false,anchors:{offset:-96}});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);gsap.ticker.add(seconds=>lenis.raf(seconds*1000),false,true);
  }
  refresh();
}
if(!reduced)scrollStory().catch(error=>console.info('Using native scrolling',error));
