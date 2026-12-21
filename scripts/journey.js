// Original procedural landscape, with scroll and pointer input.
(() => {
  const oldPages={cad:'research.html#cad',hardware:'hardware.html',uamc:'hardware.html#uamc',vayu:'hardware.html#vayu',zenith:'hardware.html#zenith',research:'research.html#research',software:'software.html', 'llm-playground':'software.html#llm-playground',awards:'about.html#awards',skills:'about.html#skills',contact:'contact.html'};
  if(oldPages[location.hash.slice(1)]){location.replace(oldPages[location.hash.slice(1)]);return}
  const root=document.querySelector('#profile');
  if(!root)return;
  const world=root.querySelector('.journey-world'), canvas=root.querySelector('canvas');
  const chapters=[...root.querySelectorAll('[data-chapter]')], stops=[...root.querySelectorAll('.journey-stops button')];
  const labels=['Mechanical research','Autonomous perception','Aerial engineering','AI systems'];
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=preference.matches, target=0, active=0, visible=true, requestRender=()=>{};
  const toggle=document.querySelector('#motion-toggle');
  function update(){
    const range=Math.max(1,root.offsetHeight-innerHeight);
    target=Math.max(0,Math.min(1,-root.getBoundingClientRect().top/range))*3;
    const index=Math.round(target);
    if(active!==index){
      active=index;
      chapters.forEach((el,i)=>{el.hidden=i!==index;el.classList.toggle('active',i===index)});
      stops.forEach((el,i)=>i===index?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current'));
      document.querySelector('#world-label').textContent=labels[index];
    }
    root.style.setProperty('--sky-offset',paused?'0px':target*14+'px');
    requestRender();
  }
  function syncMotion(){
    toggle.textContent=paused?'Play motion':'Pause motion';
    toggle.setAttribute('aria-pressed',String(paused));
    root.classList.toggle('motion-paused',paused);requestRender();
  }
  toggle.onclick=()=>{paused=!paused;syncMotion()};
  preference.addEventListener('change',()=>{paused=preference.matches;syncMotion()});
  root.querySelectorAll('[data-stop]').forEach(button=>button.addEventListener('click',()=>{
    const top=root.getBoundingClientRect().top+scrollY;
    const y=top+(root.offsetHeight-innerHeight)*Number(button.dataset.stop)/3;
    if(window.portfolioScrollTo)window.portfolioScrollTo(y,paused);
    else window.scrollTo({top:y,behavior:paused?'instant':'smooth'});
  }));
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update);syncMotion();update();
  import('https://esm.sh/three@0.180.0').then(T=>{
    let renderer;
    try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})}catch{return}
    renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
    const scene=new T.Scene();scene.fog=new T.FogExp2(0x253b50,.015);
    const camera=new T.OrthographicCamera(-10,10,10,-10,.1,180);
    scene.add(new T.HemisphereLight(0xc1e6ff,0x253047,2.2));
    const sun=new T.DirectionalLight(0xffe0b6,3.0);sun.position.set(-7,14,9);scene.add(sun);
    const rim=new T.DirectionalLight(0x68caff,2.1);rim.position.set(10,7,-8);scene.add(rim);
    const material=(color,metalness=0,roughness=.7,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.65,flatShading:true});
    const slate=material(0x344f63,.15), dark=material(0x1b2d3b,.25), silver=material(0xb4ccd5,.6,.3), gold=material(0xd3a166,.65,.32), cyan=material(0x80daeb,.25,.32,0x298fa4), black=material(0x101b27,.3), snow=material(0x8aabbc), rock=material(0x3d5869), pine=material(0x233f48), water=material(0x263f57,.35,.7);
    let seed=81;
    const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
    function mesh(geo,mat,parent,x=0,y=0,z=0){
      const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj;
    }
    const box=(p,m,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);
    const cylinder=(p,m,x,y,z,r,h,b=r,n=16)=>mesh(new T.CylinderGeometry(r,b,h,n),m,p,x,y,z);
    const ball=(p,m,x,y,z,r)=>mesh(new T.IcosahedronGeometry(r,1),m,p,x,y,z);
    function beam(p,m,a,b,width=.14){
      const v=new T.Vector3(...a),w=new T.Vector3(...b),delta=w.clone().sub(v);
      const ob=cylinder(p,m,0,0,0,width,delta.length(),width,8);
      ob.position.copy(v.add(w).multiplyScalar(.5));ob.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return ob;
    }
    const routeX=z=>Math.sin(z*.07)*2.4;
    const stations=[0,-24,-48,-72];
    // Layered terrain and a continuous road, with custom faceted mountain geometry.
    box(scene,water,0,-1.8,-36,150,1.4,155);
    const grd=new T.Group();scene.add(grd);
    for(let i=0;i<24;i++){
      const z=10-i*4, x=routeX(z);
      box(grd,slate,x,-.5,z,15,1,4.08);
      box(grd,dark,x,.015,z,2.1,.08,4.09);
      box(grd,gold,x,.067,z,.045,.025,1.4);
      for(const side of [-1,1]){
        box(grd,cyan,x+side*1.1,.07,z,.055,.04,3.96);
        const xx=x+side*(5.4+rnd()*1.5);
        if(i%2===0){
          const height=.75+rnd()*1.75;
          cylinder(grd,dark,xx,height*.25,z,.09,height*.5);
          cylinder(grd,pine,xx,height*.72,z,0,height*.82,height*.38,5);
        }
        if(i%3===0){
          const p=ball(grd,rock,xx,.23,z+1.3,.6+rnd()*.5);p.scale.set(1.3,.7,1.1);
        }
      }
    }
    for(let i=0;i<22;i++){
      const side=i%3===0?-1:1, z=18-Math.floor(i/2)*10+rnd()*9;
      const x=side*(12+rnd()*22), h=5+rnd()*13, r=7+rnd()*7;
      const geo=new T.ConeGeometry(r,h,5,1);const peak=mesh(geo,rock,scene,x,h/2-1,z);peak.rotation.y=rnd()*6.28;
      const cap=mesh(new T.ConeGeometry(r*.37,h*.37,5),snow,scene,x,h*.815-1,z);cap.rotation.y=peak.rotation.y;
    }
    const rotors=[], glowing=[];
    function station(z){
      const g=new T.Group();g.position.set(routeX(z)+3.1,.05,z);scene.add(g);
      cylinder(g,dark,0,.08,0,2.9,.18,3.08,8);
      cylinder(g,slate,0,.21,0,2.65,.18,2.8,8);
      const ring=mesh(new T.TorusGeometry(2.45,.027,6,48),cyan,g,0,.32,0);ring.rotation.x=Math.PI/2;
      for(let i=0;i<8;i++){const a=i*Math.PI/4;box(g,gold,Math.cos(a)*2.55,.35,Math.sin(a)*2.55,.17,.07,.17)}
      return g;
    }
    let p=station(stations[0]);
    cylinder(p,black,0,.55,0,.76,.5);cylinder(p,silver,0,.85,0,.6,.26);
    const joints=[[0,1,0],[-.65,2.35,0],[.9,3.3,.05],[1.55,2.7,.5]];
    for(let i=0;i<joints.length;i++){const a=joints[i];ball(p,gold,...a,.27);if(i)beam(p,silver,joints[i-1],a,.24)}
    beam(p,dark,[1.55,2.7,.5],[1.95,2.4,.6],.13);
    for(const side of [-1,1])beam(p,cyan,[1.95,2.4,.6+side*.15],[2.2,2.25,.6+side*.3],.07);
    p=station(stations[1]);
    box(p,dark,0,.7,0,2.4,.32,3.25);box(p,silver,0,1.03,-.15,2.1,.4,2.7);
    box(p,black,0,1.32,.13,1.48,.2,1.45);box(p,gold,0,1.48,.15,.75,.17,.65);
    cylinder(p,cyan,0,1.78,.12,.28,.29);
    for(const x of [-1.2,1.2])for(const z of [-1.1,1.1]){
      const wheel=cylinder(p,black,x,.62,z,.48,.36,.48,14);wheel.rotation.z=Math.PI/2;
      cylinder(p,silver,x*1.14,.62,z,.21,.13).rotation.z=Math.PI/2;
    }
    const scan=mesh(new T.TorusGeometry(1.66,.024,6,60),cyan,p,0,1.85,.12);scan.rotation.x=Math.PI/2;glowing.push(scan);
    p=station(stations[2]);const drone=new T.Group();p.add(drone);drone.position.y=1.55;
    const fuselage=ball(drone,silver,0,.24,0,1);fuselage.scale.set(.64,.45,1.65);
    box(drone,gold,0,.13,0,3.3,.13,.57);box(drone,silver,0,.18,-1.1,1.65,.12,.38);
    for(const x of [-1.5,1.5])for(const z of [-.66,.66]){
      beam(drone,dark,[x,.22,0],[x,.22,z],.08);
      cylinder(drone,dark,x,.35,z,.17,.25);
      const rotor=new T.Group();rotor.position.set(x,.5,z);drone.add(rotor);
      box(rotor,silver,0,0,0,1.26,.04,.12);box(rotor,gold,0,0,0,.12,.04,1.26);rotors.push(rotor);
      const r=mesh(new T.TorusGeometry(.68,.015,6,32),cyan,drone,x,.49,z);r.rotation.x=Math.PI/2;
    }
    p=station(stations[3]);
    for(let i=0;i<3;i++){
      const x=(i-1)*1.2;
      box(p,black,x,1.05,0,.9,1.48,.82);box(p,silver,x,1.82,0,.94,.08,.85);
      for(let j=0;j<5;j++)box(p,cyan,x, .5+j*.25,.43,.61,.045,.035);
    }
    const nodes=[[-1.65,2.65,.1],[0,3.3,-.6],[1.65,2.65,.1],[0,2.75,1.1]];
    nodes.forEach((a,i)=>{ball(p,i===1?gold:cyan,...a,.16);beam(p,cyan,a,nodes[(i+1)%nodes.length],.025)});
    let px=0,py=0,camDepth=target,frame=0,last=0;
    function resize(){
      const {width,height}=world.getBoundingClientRect();if(!width||!height)return;
      renderer.setSize(width,height,false);
      const aspect=width/height, v=aspect<1?13:13.8;
      camera.left=-v*aspect/2;camera.right=v*aspect/2;camera.top=v/2;camera.bottom=-v/2;camera.updateProjectionMatrix();
      requestRender();
    }
    function draw(time){
      frame=0;if(!visible||document.hidden)return;
      const dt=Math.min(.06,(time-(last||time))/1000);last=time;
      const wanted=paused?active:target;
      camDepth=paused?wanted:camDepth+(wanted-camDepth)*(1-Math.exp(-dt*5.5));
      const z=-24*camDepth,x=routeX(z)+3.1;
      const parallax=paused?0:1;
      camera.position.set(x+9+px*parallax,7.4+py*.6*parallax,z+10);
      camera.lookAt(x,1.12,z-.7);
      if(!paused){rotors.forEach((r,i)=>r.rotation.y+=dt*(i%2?7:-7));drone.position.y=1.55+Math.sin(time*.0015)*.15;scan.scale.setScalar(1+.08*Math.sin(time*.002))}
      renderer.render(scene,camera);
      if(!paused)frame=requestAnimationFrame(draw);
    }
    requestRender=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)};
    world.classList.add('rendered');resize();
    new ResizeObserver(resize).observe(world);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;requestRender()}else{cancelAnimationFrame(frame);frame=0}}).observe(root);
    document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0}else requestRender()});
    root.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||paused)return;px=(e.clientX/innerWidth-.5)*1.4;py=(e.clientY/innerHeight-.5)*1.4});
    root.addEventListener('pointerleave',()=>{px=0;py=0});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);visible=false;world.classList.remove('rendered')});
  }).catch(error=>console.info('Landscape fallback',error));
})();
