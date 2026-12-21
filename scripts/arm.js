// Each polyline starts with its point count, followed by signed XYZ triples.
(async () => {
  const root=document.querySelector('.arm'), canvas=root.querySelector('canvas');
  const ctx=canvas.getContext('2d'), status=root.querySelector('[role=status]');
  let data;
  try {
    const response=await fetch('assets/arm.bin');
    if(!response.ok)throw new Error();
    data=new Int16Array(await response.arrayBuffer());
  } catch {status.textContent='Model unavailable';return}
  let yaw,pitch,zoom,view,drag,frame;
  const buttons=root.querySelectorAll('[data-view-arm]');
  function select(name){
    view=name;zoom=1;yaw=name==='side'?1.48:-.32;pitch=name==='side'?0:.14;
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.viewArm===name));
    schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  function draw(){
    frame=0;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const hand=view==='hand',landscape=w>h*1.13&&!hand;
    const scale=zoom*(hand?Math.min(w/222,h/210):landscape?Math.min(w/520,h/265):Math.min(w/255,h/520));
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
    const paths=[new Path2D(),new Path2D(),new Path2D()];
    for(let i=0;i<data.length;){
      const count=data[i++], path=paths[data[i+1]<-400?2:data[i+1]<4200?1:0];
      for(let j=0;j<count;j++){
        const x=data[i++]/40+5,y=data[i++]/40-(hand?0:134),z=data[i++]/40-3;
        const u=(x*ca+z*sa)*scale,v=(y*cb+(x*sa-z*ca)*sb)*scale;
        const a=w/2+(landscape?v:u),b=h/2+(landscape?-u:v);
        if(j)path.lineTo(a,b);else path.moveTo(a,b);
      }
    }
    ctx.lineWidth=Math.min(1.15,.65*zoom+.1);
    paths.forEach((p,i)=>{ctx.strokeStyle=['#c1e7faab','#72dbea86','#f7c184a8'][i];ctx.stroke(p)});
  }
  function changeZoom(ratio){zoom=Math.max(.55,Math.min(3,zoom*ratio));schedule()}
  function rotate(dx,dy){yaw+=dx;pitch+=dy;schedule()}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
  canvas.onpointermove=e=>{
    if(!drag)return;
    rotate((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.012);drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    const actions={ArrowLeft:()=>rotate(-.16,0),ArrowRight:()=>rotate(.16,0),ArrowUp:()=>rotate(0,-.16),ArrowDown:()=>rotate(0,.16),'+':()=>changeZoom(1.2),'-':()=>changeZoom(.83)};
    if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
  };
  buttons.forEach(b=>b.onclick=()=>select(b.dataset.viewArm));
  root.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>changeZoom(Number(b.dataset.scale)));
  root.querySelector('#reset-arm').onclick=()=>select('full');
  status.textContent='Drag to rotate';
  new ResizeObserver(schedule).observe(canvas);select('full');
})();
