// Data-only wire geometry shared by WebGL and the offline orthographic renderer.
// The flow field is illustrative, not a playback of CFD output.
function engineeringModel(lane){
  const layers=[];
  function layer(color,size=0,dynamic=false){
    const item={color,size,dynamic,vertices:[]};layers.push(item);return item.vertices;
  }
  const grid=layer('#21423d'), edges=layer('#a16c41'), brass=layer('#ffc17c');
  const lights=layer('#00f5d4'), white=layer('#defcf5');
  const moving=layer('#37fbdc',0,true), dots=layer('#5dffec',2.3,true);
  const body=[edges,brass,lights,white];
  for(const layer of layers)layer.isBody=body.includes(layer.vertices);
  const line=(buffer,...pts)=>{
    for(let i=1;i<pts.length;i++)buffer.push(...pts[i-1],...pts[i]);
  };
  function ring(buffer,fn,n=20){
    let prev=fn(0);
    for(let i=1;i<=n;i++){
      const next=fn(i/n*2*Math.PI);line(buffer,prev,next);prev=next;
    }
  }
  function hull(stations){
    const sections=stations.map(([x,w,b,h])=>[
      [x,b,-w],[x,b,w],[x,h-.08,w],[x,h,w*.73],[x,h,-w*.73],[x,h-.08,-w]
    ]);
    sections.forEach(row=>line(edges,...row,row[0]));
    for(let i=0;i<6;i++)line(i===2||i===5?brass:edges,...sections.map(row=>row[i]));
  }
  if(lane){
    const stripe=layer('#defcf5'), guide=layer('#00f5d4'), shoulder=layer('#a16c41');
    for(let i=-13;i<=13;i++){
      line(grid,[i*.55,0,-8],[i*.55,0,8]);line(grid,[-8,0,i*.55],[8,0,i*.55]);
    }
    for(const sign of [-1,1]){
      const z=sign*1.55;
      line(stripe,[-9,.01,z],[9,.01,z]);line(guide,[-9,.01,z+.055],[9,.01,z+.055]);
      for(let x=-8;x<8;x+=.75)line(shoulder,[x,0,z*1.48],[x+.38,0,z*1.48]);
      for(const x of [-.91,.91]){
        for(const side of [.57,.78]){
          ring(brass,a=>[x+.31*Math.cos(a),.32+.31*Math.sin(a),sign*side]);
          ring(edges,a=>[x+.18*Math.cos(a),.32+.18*Math.sin(a),sign*side]);
        }
        for(let k=0;k<10;k++){
          const a=k*Math.PI/5;
          line(edges,[x+.31*Math.cos(a),.32+.31*Math.sin(a),sign*.57],[x+.31*Math.cos(a),.32+.31*Math.sin(a),sign*.78]);
        }
      }
      line(white,[1.34,.56,sign*.26],[1.34,.56,sign*.51]);
    }
    hull([[-1.36,.53,.28,.7],[-1.1,.61,.28,.79],[-.66,.59,.28,.8],[.4,.59,.28,.76],[1.05,.56,.28,.72],[1.34,.52,.28,.61]]);
    hull([[-.93,.52,.75,.85],[-.57,.44,.76,1.15],[.25,.42,.76,1.15],[.74,.5,.73,.86]]);
    for(const y of [1.16,1.3])ring(lights,a=>[-.12+.16*Math.cos(a),y,.16*Math.sin(a)]);
    return {layers,update(t){
      moving.length=dots.length=0;
      const radius=.42+(t*1.5)%4.2;
      ring(moving,a=>[-.12+radius*Math.cos(a),.04,radius*Math.sin(a)],72);
      const angle=t*1.8;
      line(moving,[-.12,1.3,0],[4*Math.cos(angle),.03,4*Math.sin(angle)]);
      for(let j=0;j<140;j++){
        const a=angle-j*.046;
        const r=1.4+2.3*Math.abs(Math.sin(j*215.13));
        dots.push(r*Math.cos(a),.04+.12*Math.cos(8*a),r*Math.sin(a));
      }
    }};
  }

  hull([[-2.25,.08,.06,.25],[-1.25,.18,-.12,.32],[-.63,.35,-.28,.38],[.67,.38,-.28,.42],[1.25,.31,-.22,.32],[1.55,.1,-.04,.17]]);
  for(const sign of [-1,1]){
    for(const y of [.07,.17]){
      line(brass,[-.64,y,0],[.49,y,0],[-.11,y,sign*2.83],[-.63,y,sign*2.83],[-.64,y,0]);
    }
    for(let i=1;i<=12;i++){
      const z=i*.227;
      line(edges,[-.64,.07,z*sign],[-.47,.21,z*sign],[.49-z*.212,.17,z*sign],[-.64,.07,z*sign]);
    }
    line(brass,[-2.08,.14,0],[-2.32,.23,1.04*sign],[-1.84,.23,1.04*sign],[-1.49,.14,0]);
    line(brass,[-2.2,.2,.86*sign],[-2.26,.78,.86*sign],[-1.99,.78,.86*sign],[-1.71,.2,.86*sign]);
    const z=sign*1.56;
    for(const offset of [-.05,.05])line(white,[-1.48,.22,z+offset],[1.24,.22,z+offset]);
    for(const x of [-1.39,1.15]){
      line(brass,[x,.19,z],[x,.44,z]);
      ring(lights,a=>[x+.7*Math.cos(a),.45,z+.7*Math.sin(a)],40);
      ring(white,a=>[x+.09*Math.cos(a),.45,z+.09*Math.sin(a)]);
    }
  }
  function flow(x,j,influence){
    const z=(j-7)*.425,y=.25*Math.sin(j*3.6);
    const push=Math.exp(-x*x*.57)*(.25+influence*.19);
    return [x,y+(y>0?push:-push)-.16*Math.sin(x+j)*influence,z+Math.sign(z)*push*.68];
  }
  function air(x,j,influence,phase){
    const stream=flow(x,j,influence),bank=j%4;
    const down=[(bank%2?1.15:-1.39)+.56*Math.cos(j*2.7),x*.38,(bank<2?-1.56:1.56)+.52*Math.sin(j*2.7)];
    return stream.map((v,k)=>down[k]+(v-down[k])*phase);
  }
  return {layers,update(t,influence,hasModel=false,phase=0){
    if(this.phase!==phase){
      this.phase=phase;grid.length=0;
      for(let j=0;j<15;j++)for(let i=-36;i<36;i++)line(grid,air(i*.2,j,0,phase),air((i+1)*.2,j,0,phase));
      layers[0].dynamic=true;
    }
    moving.length=dots.length=0;
    if(!hasModel)for(const z of [-1.56,1.56])for(const x of [-1.39,1.15]){
      const a=t*(6-5.6*phase)*Math.sign(x*z),dx=.66*Math.cos(a),dz=.66*Math.sin(a);
      line(moving,[x-dx,.45,z-dz],[x+dx,.45,z+dz]);
    }
    for(let i=0;i<90;i++){
      const x=7-((t*2.3+i*3.741)%14);
      const point=air(x,i%15,influence,phase);
      dots.push(...point);line(moving,point,air(x+.22,i%15,influence,phase));
    }
  }};
}

// Drop-in CAD exports are optional. Fit the assembly without rewriting the
// transforms of its parts. Coordinates are Y-up with the nose facing +X.
async function loadCAD(T,url,lane){
  const response=await fetch(url);
  if(!response.ok)return null;
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength<12||new DataView(bytes).getUint32(0,true)!==0x46546c67)return null;
  const {GLTFLoader}=await import('https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js');
  const {scene}=await new GLTFLoader().parseAsync(bytes,new URL('.',response.url).href);
  const bounds=new T.Box3().setFromObject(scene);
  const size=bounds.getSize(new T.Vector3());
  const center=bounds.getCenter(new T.Vector3());
  const scale=lane?Math.min(2.8/size.x,1.7/size.z,1.7/size.y):5.65/Math.max(size.x,size.y,size.z);
  if(bounds.isEmpty()||!Number.isFinite(scale)||scale<=0)return null;
  const holder=new T.Group();
  holder.scale.setScalar(scale);
  holder.position.set(-center.x,lane?-bounds.min.y:-center.y,-center.z).multiplyScalar(scale);
  holder.add(scene);
  return holder;
}

function projectScene(canvas,threeReady){
  const lane=canvas.dataset.view==='lane',model=engineeringModel(lane);
  const ctx=canvas.getContext('2d');
  let width,height,ratio,zoom,renderer,hasModel=false,active=false,frame,last=0,t=1.2;
  let targetX=0,targetY=0,x=0,y=0;
  canvas.addEventListener('pointermove',e=>{
    const box=canvas.getBoundingClientRect();
    targetX=2*(e.clientX-box.left)/box.width-1;
    targetY=2*(e.clientY-box.top)/box.height-1;
  });
  function reset(){targetX=targetY=0}
  canvas.addEventListener('pointerleave',reset);
  canvas.addEventListener('pointercancel',reset);
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    ratio=Math.min(devicePixelRatio,1.7);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    zoom=Math.min(width/(lane?7:7.6),height/(lane?4.6:4.9));
    renderer?.resize();draw();
  }
  function fallback(pitch,yaw,offset){
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    ctx.translate(width/2,height/2-offset*zoom);
    const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.cos(pitch),q=Math.sin(pitch);
    for(const {vertices:v,size,color} of model.layers){
      ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=color;
      for(let i=0;i<v.length;i+=3){
        const u=zoom*(v[i]*c+v[i+2]*s);
        const w=zoom*(q*(v[i+2]*c-v[i]*s)-v[i+1]*p);
        if(size)ctx.fillRect(u-1,w-1,size,size);
        else if(i%6)ctx.lineTo(u,w);
        else ctx.moveTo(u,w);
      }
      if(!size)ctx.stroke();
    }
  }
  let phase=0,desired=0;
  if(!lane){
    const buttons=[...document.querySelectorAll('[data-phase]')];
    buttons.forEach((button,i)=>button.onclick=()=>{
      desired=Number(button.dataset.phase);
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      document.querySelector('#flow-caption').textContent=[
        'Hover · Lift rotors direct air downwards.',
        'Transition · Forward motion builds as the wings begin to carry lift.',
        'Forward flight · Air flows over the wings as vertical thrust decreases.'
      ][i];
      if(!active){phase=desired;draw()}
    });
  }
  function draw(){
    model.update(t,Math.hypot(x,y),hasModel,phase);
    const pitch=(lane ? .43 : .39+.22*phase)+y*.26;
    const yaw=(lane ? .7 : -.63)+x*.49+.065*Math.sin(t*.65);
    const offset=lane ? -.53 : -.1-.18*(1-phase);
    if(renderer)renderer.draw(pitch,yaw,offset);
    else fallback(pitch,yaw,offset);
  }
  function animate(now){
    if(!active)return;
    const dt=Math.min(.05,(now-last)/1000);
    last=now;t+=dt;
    const blend=1-Math.exp(-6*dt);
    phase+=(desired-phase)*blend;if(Math.abs(phase-desired)<.002)phase=desired;
    x+=(targetX-x)*blend;y+=(targetY-y)*blend;
    draw();frame=requestAnimationFrame(animate);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  // Create a context only when its card approaches the viewport.
  const load=new IntersectionObserver(async entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    load.disconnect();
    const T=await threeReady;
    if(!T)return;
    try{
      const gl=new T.WebGLRenderer({alpha:true,antialias:true});
      const scene=new T.Scene(),group=new T.Group(),camera=new T.OrthographicCamera();
      camera.position.z=24;scene.add(group);
      const bodyObjects=[];
      const buffers=model.layers.map(({vertices,color,size,dynamic,isBody})=>{
        const geometry=new T.BufferGeometry();
        const positions=new T.Float32BufferAttribute(vertices,3);
        if(dynamic)positions.setUsage(T.DynamicDrawUsage);
        geometry.setAttribute('position',positions);
        const obj=size?new T.Points(geometry,new T.PointsMaterial({color,size,sizeAttenuation:false})):
          new T.LineSegments(geometry,new T.LineBasicMaterial({color}));
        obj.frustumCulled=false;group.add(obj);
        if(isBody)bodyObjects.push(obj);
        return {positions,geometry};
      });
      renderer={
        resize(){
          gl.setPixelRatio(ratio);gl.setSize(width,height,false);
          camera.right=width/(2*zoom);camera.left=-camera.right;
          camera.top=height/(2*zoom);camera.bottom=-camera.top;
          camera.updateProjectionMatrix();
        },
        draw(pitch,yaw,offset){
          group.rotation.set(pitch,yaw,0,'XYZ');group.position.y=offset;
          model.layers.forEach(({vertices,dynamic},i)=>{
            if(dynamic){
              const {positions,geometry}=buffers[i];
              positions.array.set(vertices);
              positions.needsUpdate=true;
              geometry.setDrawRange(0,vertices.length/3);
            }
          });
          gl.render(scene,camera);
        }
      };
      gl.domElement.className='webgl-view';
      gl.domElement.setAttribute('aria-hidden','true');
      gl.domElement.addEventListener('webglcontextlost',()=>{
        renderer=null;hasModel=false;gl.domElement.remove();canvas.style.opacity='';draw();
      });
      resize();canvas.after(gl.domElement);canvas.style.opacity='0';
      if(canvas.dataset.model&&location.protocol!=='file:'){
        loadCAD(T,canvas.dataset.model,lane).then(object=>{
          if(!renderer||!object)return;
          const key=new T.DirectionalLight(0xfff4dc,2.8);
          key.position.set(3,6,5);
          scene.add(key,new T.HemisphereLight(0xe3ffff,0xa48968,2));
          group.add(object);
          bodyObjects.forEach(part=>part.visible=false);
          hasModel=true;
          canvas.setAttribute('aria-label',lane?'UAMC car with a lane scan':'VAYU drone with airflow');
          draw();
        }).catch(()=>{ /* The procedural assembly remains available. */ });
      }
    }catch(error){renderer=null;draw();console.info('Using wireframe canvas',error)}
  },{rootMargin:'240px'});
  load.observe(canvas);
  return on=>{
    if(active===on)return;
    active=on;
    if(active){last=performance.now();frame=requestAnimationFrame(animate)}
    else cancelAnimationFrame(frame);
  };
}
