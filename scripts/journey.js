// Original procedural landscape, with scroll and pointer input.
(() => {
  const oldPages={cad:'research.html#cad',hardware:'hardware.html',uamc:'hardware.html#uamc',vayu:'hardware.html#vayu',zenith:'hardware.html#zenith',research:'research.html#research',software:'software.html', 'llm-playground':'software.html#llm-playground',awards:'about.html#awards',skills:'about.html#skills',contact:'contact.html'};
  if(oldPages[location.hash.slice(1)]){location.replace(oldPages[location.hash.slice(1)]);return}
  const stage=document.querySelector('.bench'),canvas=document.querySelector('#bench');
  const links=[...document.querySelectorAll('.stations a')],motion=document.querySelector('#motion-toggle');
  const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
  let paused=reducedMotion.matches,requestRender=()=>{};
  function sync(){
    document.body.classList.toggle('still',paused);
    motion.textContent=paused?'Play motion':'Pause motion';
    motion.setAttribute('aria-pressed',String(paused));requestRender();
  }
  motion.onclick=()=>{paused=!paused;sync()};
  reducedMotion.addEventListener('change',()=>{paused=reducedMotion.matches;sync()});sync();
  for(let i=0;i<35;i++){
    const fleck=document.createElement('b'),size=1+Math.random()*2;
    fleck.style.cssText='left:'+100*Math.random()+'%;top:'+(25+Math.random()*80)+'%;width:'+size+'px;height:'+size+'px;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(7+Math.random()*7)+'s';
    document.querySelector('.embers').append(fleck);
  }
  async function workshop(){
    const T=await import('https://esm.sh/three@0.180.0');
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-15,15,5,-5,.1,100);
    const groups=[],stations=[0,1,2,3];
    scene.add(new T.HemisphereLight(0xffe3bd,0x314854,2.2));
    const sun=new T.DirectionalLight(0xffca82,3.3);sun.position.set(-8,9,6);scene.add(sun);
    const rim=new T.DirectionalLight(0x8ddcea,3);rim.position.set(5,4,-5);scene.add(rim);
    const material=(color,metalness=0,roughness=.7,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:.65,flatShading:true});
    const slate=material(0x493626,.15), dark=material(0x172023,.25), silver=material(0xb4ccd5,.6,.3), gold=material(0xf0b25a,.65,.32), cyan=material(0x80daeb,.25,.32,0x298fa4), black=material(0x101b27,.3), snow=material(0x8aabbc), rock=material(0x3d5869), pine=material(0x233f48), water=material(0x263f57,.35,.7);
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
    const rotors=[], glowing=[];
    function station(z){
      const g=new T.Group();g.userData.id=z;groups.push(g);scene.add(g);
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

    const desk=box(scene,material(0x261c16),0,-.36,0,31,.62,8);
    const trim=box(scene,gold,0,-.15,4,31,.07,.05);
    const lamp=new T.PointLight(0xffbe67,22,8);scene.add(lamp);
    const ray=new T.Raycaster(),mouse=new T.Vector2();
    let frame=0,active=false,focus=-1,last=0,compact=false;
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      renderer.setSize(w,h,false);compact=w/h<2;
      const width=compact?15:30,height=width*h/w;
      camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;
      camera.position.set(0,compact?26:16,compact?22:28);camera.lookAt(0,1.2,0);camera.updateProjectionMatrix();
      groups.forEach((g,i)=>g.position.set(compact?(i%2-.5)*7.4:(i-1.5)*7.5,0,compact?(i<2?-4.4:4.4):0));
      desk.scale.z=compact?2.3:1;trim.position.z=compact?9.2:4;
      requestRender();
    }
    function highlight(i){
      focus=i;canvas.style.cursor=i<0?'default':'pointer';
      links.forEach((link,k)=>link.classList.toggle('lit',i===k));requestRender();
    }
    function pick(e){
      const r=canvas.getBoundingClientRect();
      mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
      ray.setFromCamera(mouse,camera);
      let obj=ray.intersectObjects(groups,true)[0]?.object;
      while(obj&&obj.parent!==scene)obj=obj.parent;
      return obj?.userData.id??-1;
    }
    canvas.onpointermove=e=>highlight(pick(e));canvas.onpointerleave=()=>highlight(-1);
    canvas.onclick=e=>{const i=pick(e);if(i>=0)links[i].click()};
    links.forEach((a,i)=>{a.onfocus=a.onpointerenter=()=>highlight(i);a.onblur=a.onpointerleave=()=>highlight(-1)});
    function render(now){
      frame=0;if(!active||document.hidden)return;
      const dt=Math.min(.06,(now-last)/1000);last=now;
      lamp.visible=focus>=0;
      if(lamp.visible)lamp.position.copy(groups[focus].position).add(new T.Vector3(0,4,2));
      groups.forEach((g,i)=>{
        const target=focus===i?1.1:1;
        g.scale.setScalar(paused?target:g.scale.x+(target-g.scale.x)*(1-Math.exp(-10*dt)));
        g.rotation.y=[-.2,.65,-.47,.26][i]+(paused?0:Math.sin(now*.0006+i)*.14);
      });
      if(!paused){
        rotors.forEach((r,i)=>r.rotation.y+=dt*(i%2?7:-7));
        drone.position.y=1.55+Math.sin(now*.0016)*.23;
        scan.scale.setScalar(1+.12*Math.sin(now*.002));
      }
      renderer.render(scene,camera);if(!paused)requestRender();
    }
    requestRender=()=>{if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(render)};
    function palette(){
      const blue=document.documentElement.classList.contains('blueprint');
      scene.traverse(m=>{if(m.isMesh)m.material.wireframe=blue});
      desk.visible=trim.visible=!blue;requestRender();
    }
    document.addEventListener('palette',palette);palette();
    new ResizeObserver(resize).observe(canvas);resize();
    new IntersectionObserver(([entry])=>{active=entry.isIntersecting;requestRender()}).observe(canvas);
    document.addEventListener('visibilitychange',requestRender);
  }
  new IntersectionObserver(([entry],observer)=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();workshop().catch(()=>stage.classList.add('failed'));
  },{rootMargin:'500px'}).observe(stage);
})();
