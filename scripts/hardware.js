// The trace uses CSS pixels so bends stay at 45° as the content reflows.
function traceRoute(width,height,nodes,compact) {
  const axis=compact?12:width/2, bend=compact?5:17;
  const points=[[axis,0,0]];
  const add=(x,y)=>{
    const [a,b,d]=points.at(-1);
    points.push([x,y,d+Math.hypot(x-a,y-b)]);
  };
  const pads=nodes.map(({y,edge})=>{
    const x=axis+Math.sign(edge-axis)*bend;
    add(axis,y-bend-25);add(x,y-25);add(x,y);
    const distance=points.at(-1)[2];
    add(x,y+25);add(axis,y+25+bend);
    return {x,y,edge,distance};
  });
  add(axis,height);
  const length=points.at(-1)[2];
  const path='M'+points.map(([x,y])=>x+','+y).join('L');
  function atHeight(y){
    const index=points.findIndex(p=>p[1]>=y);
    if(index<0)return length;
    if(index===0)return 0;
    const [,a,d]=points[index-1], [,b,e]=points[index];
    return d+(e-d)*(y-a)/(b-a);
  }
  return {pads,path,atHeight,length,height};
}

function initHardware({animeReady,threeReady,reduced}){
  const root=document.querySelector('.circuit');
  const one=selector=>root.querySelector(selector);
  const cards=[...root.querySelectorAll('.project')];
  const svg=(name,attrs)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    return el;
  };
  let route,anime,drawable,trigger,progress=0,previousLayout;
  const shown=new Set();
  function energize(index,on){
    const card=cards[index];
    one('.sockets').children[index].classList.toggle('on',on);
    card.classList.toggle('powered',on);
    if(!on||shown.has(card))return;
    shown.add(card);
    if(!anime||reduced)return;
    const targets=card.querySelectorAll('.distinction,h3,.role,.spec>p,.pins li,.lab-list li');
    anime.animate(targets,{opacity:[.32,1],y:[12,0],delay:anime.stagger(47),duration:500,ease:'out(3)'});
  }
  function paint(value){
    progress=Math.max(0,Math.min(1,value));
    const d=route.atHeight(progress*route.height);
    const trace=one('.current');
    if(drawable)drawable.draw='0 '+d/route.length;
    else trace.style.strokeDashoffset=route.length-d;
    const point=trace.getPointAtLength(d);
    one('.spark').setAttribute('cx',point.x);
    one('.spark').setAttribute('cy',point.y);
    route.pads.forEach((pad,i)=>energize(i,d>=pad.distance));
  }
  function follow(){
    if(trigger)return;
    const box=root.getBoundingClientRect();
    // Clamp the end to the bottom of the document, matching ScrollTrigger.
    const start=box.top+scrollY-innerHeight*.68;
    const remaining=document.documentElement.scrollHeight-innerHeight-start;
    paint(reduced?1:(scrollY-start)/Math.min(box.height,Math.max(1,remaining)));
  }
  function measure(){
    const nodes=cards.map(card=>({
      y:card.offsetTop+Math.min(110,card.offsetHeight*.25),
      edge:card.offsetLeft?card.offsetLeft:card.offsetWidth
    }));
    const compact=matchMedia('(width < 768px)').matches;
    const signature=JSON.stringify([root.clientWidth,root.offsetHeight,nodes,compact,!!anime]);
    if(previousLayout===signature)return;
    previousLayout=signature;
    route=traceRoute(root.clientWidth,root.offsetHeight,nodes,compact);
    one('.unlit').setAttribute('d',route.path);
    const trace=svg('path',{class:'current',d:route.path});
    one('.current').replaceWith(trace);
    const createDrawable=anime?.svg?.createDrawable ?? anime?.createDrawable;
    drawable=createDrawable?.(trace)?.[0];
    if(!drawable)trace.style.strokeDasharray=route.length;
    one('.sockets').replaceChildren(...route.pads.map(({x,y,edge})=>{
      const g=svg('g',{});
      g.append(svg('path',{d:'M'+x+' '+y+'H'+edge}),svg('circle',{cx:x,cy:y,r:8}),svg('circle',{cx:x,cy:y,r:3}));
      return g;
    }));
    if(trigger)paint(progress);else follow();
  }
  measure();
  const layout=new ResizeObserver(measure);
  layout.observe(root);cards.forEach(el=>layout.observe(el));
  addEventListener('scroll',follow,{passive:true});
  addEventListener('resize',follow);
  animeReady.then(lib=>{anime=lib;measure()});

  const notes={
    gnss:'GNSS supplies position and timing data to CubePilot for navigation and geotagging.',
    pilot:'CubePilot combines navigation data with flight commands to stabilize the drone.',
    jetson:one('output').textContent,
    yolo:'YOLO processes camera frames on Jetson to flag possible survivors for review.'
  };
  for(const chip of root.querySelectorAll('[data-chip]')){
    chip.onclick=()=>{
      for(const other of root.querySelectorAll('[data-chip]'))other.setAttribute('aria-pressed',other===chip);
      one('output').textContent=notes[chip.dataset.chip];
    };
  }

  const views=new Map();
  for(const panel of root.querySelectorAll('.instrument')){
    const button=panel.querySelector('.simulate');
    const name=button.getAttribute('aria-label').slice(6);
    const canvas=panel.querySelector('canvas');
    const view=canvas?projectScene(canvas,threeReady):signalDiagram(panel,animeReady);
    let visible=false,paused=reduced;
    function sync(){
      button.setAttribute('aria-pressed',paused);
      button.title=(paused?'Play ':'Pause ')+name;
      button.setAttribute('aria-label',button.title);
      view(visible&&!paused&&!document.hidden);
    }
    button.onclick=()=>{paused=!paused;sync()};
    views.set(panel,on=>{visible=on;sync()});
    document.addEventListener('visibilitychange',sync);
    sync();
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)views.get(e.target)(e.isIntersecting);
  });
  views.forEach((_,panel)=>observer.observe(panel));

  return {measure,useScrollTrigger(ScrollTrigger){
    removeEventListener('scroll',follow);
    removeEventListener('resize',follow);
    const sync=self=>paint(self.progress);
    trigger=ScrollTrigger.create({
      trigger:root,start:'top 68%',end:'clamp(bottom 68%)',
      scrub:true,invalidateOnRefresh:true,onUpdate:sync,onRefresh:sync
    });
  }};
}

function signalDiagram(panel,animeReady){
  const dots=[...panel.querySelectorAll('i')], state={phase:0};
  let moving=false,animation;
  function draw(){
    const wave=1-Math.abs(state.phase-1);
    dots[0].style.cssText='left:'+(25+50*wave)+'%;top:20%';
    dots[1].style.cssText='left:75%;top:'+(20+60*wave)+'%';
    dots[2].style.cssText='left:'+(75-50*wave)+'%;top:80%';
  }
  function sync(on){
    moving=on;
    if(animation)on?animation.play():animation.pause();
    panel.classList.toggle('pulse',on&&!animation);
  }
  state.phase=.5;draw();
  animeReady.then(lib=>{
    if(!lib)return;
    animation=lib.animate(state,{phase:[0,2],duration:2500,loop:true,ease:'linear',autoplay:false,onUpdate:draw});
    sync(moving);
  });
  return sync;
}
