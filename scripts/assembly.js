// Model space is a 1000-unit square, with +Z pointing out of the package.
function createAssembly() {
  const host = document.querySelector('.model');
  const fallback = document.querySelector('#package');
  const board = document.querySelector('#board'), signals = document.querySelector('#signals');
  let seed = 15;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tau = Math.PI * 2, gold = '#ffb45c', cyan = '#00f5d4';
  const state = {wire:false, depth:0, x:0, y:0, paused:matchMedia('(prefers-reduced-motion: reduce)').matches};
  let width,height,cx,cy,scale,ratio,paths,webgl,elapsed=0,px=0,py=0;
  const canvas = (size) => {
    const c=document.createElement('canvas');
    c.width=c.height=size;
    return c;
  };
  function line(c,pts,color,w=1) {
    c.beginPath();
    for(const [x,y] of pts) c.lineTo(x,y);
    c.strokeStyle=color;
    c.lineWidth=w;
    c.stroke();
  }
  function dot(c,x,y,r,color) {
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function glow(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    dot(c,x,y,r,g);
  }
  function metal(c,s,colors) {
    const g=c.createLinearGradient(-s,-s,s,s);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  // Print the substrate and brushed heat spreader once, including silk screen and vias.
  function surface(kind,wire) {
    const tex=canvas(1536), c=tex.getContext('2d');
    c.scale(1.5,1.5);c.translate(512,512);
    const lid=kind==='lid';
    const foil=metal(c,500,['#8c4a23','#ffd399','#b46c39','#ffe5ba','#d68a49']);
    c.beginPath();c.roundRect(-512,-512,1024,1024,36);c.clip();
    c.fillStyle=wire?'#09231f':metal(c,450,lid?['#505453','#24292a','#101516','#292c2e','#141819']:['#162a24','#09110f','#20332e']);
    c.fillRect(-512,-512,1024,1024);
    for(let i=0;i<12500;i++){
      const x=rand()*1024-512,y=rand()*1024-512;
      c.fillStyle=rand()>.48?'#ffffff0a':'#0000001c';
      c.fillRect(x,y,rand()*100,.7);
    }
    if(wire) for(let x=-512;x<=512;x+=32){
      line(c,[[x,-512],[x,512]],'#00f5d466');
      line(c,[[-512,x],[512,x]],'#00f5d466');
      line(c,[[x-512,-512],[x+512,512]],'#00f5d426');
    }
    for(const [inset,w,col] of [[3,8,'#93978c'],[10,8,'#0a0c0e'],[21,4,foil],[32,1,foil]]){
      c.strokeStyle=wire?cyan:col;c.lineWidth=w;
      c.beginPath();c.roundRect(inset-512,inset-512,1024-inset*2,1024-inset*2,Math.max(5,36-inset));c.stroke();
    }
    for(let side=0;side<4;side++){
      c.rotate(Math.PI/2);
      if(!lid) {
        for(let i=0;i<48;i++){
          let x=(i-23.5)*18;
          line(c,[[x,480],[x,430],[x*.84,350],[x*.84,278]],i%4?'#af793e':cyan,3);
          c.fillStyle=foil;c.fillRect(x-5,454,10,28);
          dot(c,x,441,5,'#edbd79');dot(c,x,441,2,'#171712');
        }
        dot(c,-448,448,24,foil);dot(c,-448,448,16,'#050907');
      } else {
        line(c,[[-451,-393],[-451,-451],[-393,-451]],foil,4);
        for(let i=0;i<11;i++) c.fillStyle=foil,c.fillRect(25*i-125,-460,4,i===5?17:7);
      }
    }
    if(lid) {
      const ink=wire?cyan:foil;
      c.fillStyle=ink;
      c.save();c.transform(1,0,-.19,1,0,-12);
      const d=new Path2D('M0 -94H133L192 -35V36L134 94H0V-26H48V49H112L143 18V-16L110 -49H0Z');
      c.translate(-306,0);c.fill(d);c.translate(211,0);c.fill(d);c.translate(210,0);
      c.fill(new Path2D('M187 -94V-49H55V-23H156L190 10V61L155 94H0V49H135V22H35L0 -12V-60L36 -94Z'));
      c.restore();
      c.textAlign='center';c.font='500 29px Menlo,monospace';c.fillText('D D S  –  0 1     / /     R E V  2 . 6',0,174);
      c.fill(new Path2D('M-419 419v-62l62 62Z'));
      for(let i=0;i<40;i++)c.fillRect(242+i*4,384,rand()*3+1,34);
      dot(c,-402,-402,15,'#070a09');dot(c,-402,-402,9,ink);
    }
    return tex;
  }
  const maps=['base','lid'].map(k=>[surface(k,false),surface(k,true)]);
  // Width, bottom, height, side finish, optional screen print.
  const layers=[
    [606,-126,13,0],[624,-113,5,1],[624,-108,17,0],[624,-91,4,1,0],
    [532,-78,24,0],[531,-54,6,2],[528,-48,16,0],[517,-32,9,1],
    [509,-23,47,0],[505,24,6,1],[500,30,10,0],[498,40,4,2],
    [497,44,15,0],[493,59,6,1],[486,65,29,0,1]
  ];
  const pins=[];
  for(let side=0;side<4;side++) for(let i=-15.5;i<=15.5;i++){
    const a=side*Math.PI/2, x=i*15;
    for(const [y,z,length,h] of [[260,-6,28,9],[272,-38,8,62],[286,-70,36,9],[300,-79,9,16]]){
      pins.push([x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z,side%2?length:8,side%2?8:length,h]);
    }
  }
  function project(x,y,z,a,b) {
    return [x*Math.cos(a)-y*Math.sin(a),(x*Math.sin(a)+y*Math.cos(a))*Math.cos(b)-z*Math.sin(b)];
  }
  // Orthographic canvas renderer shares the same artwork and dimensions as WebGL.
  function paint(a,b,lift) {
    const c=fallback.getContext('2d'), k=fallback.width/1000;
    c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,1000,1000);c.translate(500,500+lift);
    const foil=metal(c,350,['#834522','#ffc983','#9f5624','#ffdd99','#985120','#fff1ba','#ab5a2d']);
    const edge=metal(c,300,['#151b1a','#474b4c','#0a0d0c','#313333','#070b0a']);
    const colors=state.wire?['#0b2320',cyan,cyan]:[edge,foil,cyan];
    for(const [s,z,h,finish,map] of layers){
      const r=s/2;
      const corners=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,y])=>project(x,y,z+h,a,b));
      for(let j=0;j<4;j++){
        const [x,y]=corners[j],[u,v]=corners[(j+1)%4];
        if(u>x)continue;
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(u,v+h*Math.sin(b)+1);c.lineTo(x,y+h*Math.sin(b)+1);c.closePath();
        c.fillStyle=colors[finish];c.fill();
        if(finish===2){c.shadowColor=cyan;c.shadowBlur=15;c.fill();c.shadowBlur=0}
        if(state.wire){c.strokeStyle=cyan;c.stroke()}
      }
      c.save();c.translate(0,-(z+h)*Math.sin(b));c.scale(1,Math.cos(b));c.rotate(a);
      if(map!==undefined)c.drawImage(maps[map][+state.wire],-r,-r,s,s);
      else {c.fillStyle=colors[finish];c.fillRect(-r,-r,s,s)}
      c.restore();
    }
    for(let side=0;side<2;side++)for(let i=-15.5;i<=15.5;i++){
      const path=[[247,-2],[273,-2],[273,-67],[303,-67],[303,-86]].map(([v,z])=>project(side?v:i*15,side?i*15:v,z,a,b));
      line(c,path,'#241409',10);line(c,path,colors[1],7);line(c,path.slice(0,2),'#fff0bb',3);
      line(c,path.slice(2,4),'#ffe1a0',3);
    }
  }
  function drawBoard(){
    const c=board.getContext('2d');
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,width,height);
    c.translate(cx,cy);c.scale(scale,scale);
    glow(c,0,0,570,'#b66f243b');glow(c,25,170,390,'#00f5d41f');
    paths=[];seed=3212;
    for(let side=0;side<4;side++) for(let i=-21;i<=21;i++){
      const angle=.59+side*Math.PI/2;
      const start=i*14, end=340+rand()*750;
      const bend=345+(21-Math.abs(i))*9+Math.floor(rand()*3)*55;
      const out=start*1.75;
      const route=[[start,266],[start,317],[start*1.12,355],[start*1.12,bend+35],[out,bend+35+Math.abs(out-start*1.12)],[out,Math.max(end,bend+230)]];
      if(rand()<.28)route.splice(3+Math.floor(rand()*3));
      const pts=route.map(([x,y])=>project(x,y,-154,angle,.87));
      const active=rand()>.79, color=rand()>.79?cyan:gold;
      line(c,pts,active?color+'aa':'#bb783951',active?1.65:1.25);
      const [x,y]=pts.at(-1);
      dot(c,x,y,active?5:4,active?color:'#926333');dot(c,x,y,2.5,'#0b0f0e');
      if(active){
        glow(c,x,y,18,color+'55');
        paths.push({pts,color,speed:rand()*.2+.12,offset:rand()});
      }
    }
    // Contact pads and fine component outlines between signal buses.
    for(let i=0;i<110;i++){
      const x=rand()*1360-680,y=rand()*1080-540;
      c.save();c.translate(x,y);c.scale(1,.65);c.rotate(.59+(i%2)*Math.PI/2);
      c.fillStyle='#0b100f';c.strokeStyle='#745835';c.lineWidth=1;
      c.fillRect(-11,-6,22,12);c.strokeRect(-11,-6,22,12);
      c.fillStyle='#b4874c';c.fillRect(-11,-6,4,12);c.fillRect(7,-6,4,12);c.restore();
    }
    glow(c,0,65,430,'#000000ed');
  }
  function travel(){
    const c=signals.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,width,height);
    c.translate(cx,cy);c.scale(scale,scale);
    for(const {pts,color,speed,offset} of paths){
      const t=(elapsed*speed+offset)%1*(pts.length-1),j=Math.floor(t);
      const [u,v]=pts[j],[p,q]=pts[j+1],x=u+(p-u)*(t-j),y=v+(q-v)*(t-j);
      glow(c,x,y,22,color+'80');dot(c,x,y,3,color);dot(c,x,y,1.6,'#fffde9');
    }
  }
  function resize(){
    const box=board.getBoundingClientRect(), rect=host.getBoundingClientRect();
    width=box.width;height=box.height;cx=rect.left-box.left+rect.width/2;cy=rect.top-box.top+rect.height/2;
    scale=rect.width/1000;ratio=Math.min(devicePixelRatio,1.65);
    for(const el of [board,signals]){el.width=width*ratio;el.height=height*ratio}
    fallback.width=fallback.height=Math.round(rect.width*ratio);
    webgl?.resize(fallback.width);
    drawBoard();render(0);
  }
  function render(dt){
    if(!state.paused){
      elapsed+=dt;
      const blend=1-Math.exp(-dt*5);
      px+=(state.x-px)*blend;py+=(state.y-py)*blend;
    }
    const a=.59+px*.19+Math.sin(elapsed*.43)*.025+state.depth*.72;
    const b=.87+py*.15+Math.sin(elapsed*.61)*.025-state.depth*.35;
    const lift=Math.sin(elapsed*1.13)*8-state.depth*55;
    if(webgl)webgl.draw(a,b,lift);
    else paint(a,b,lift);
    travel();
  }
  resize();
  new ResizeObserver(resize).observe(board.parentNode);
  addEventListener('pointermove',e=>{
    state.x=e.clientX/innerWidth*2-1;state.y=e.clientY/innerHeight*2-1;
  },{passive:true});
  let last=0,visible=true;
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(host);
  function tick(now){
    const delta=now-last;
    if(visible&&!state.paused&&delta>=(webgl?0:32)){
      render(Math.min(delta/1000,.06));last=now;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  state.redraw=()=>render(0);
  state.connect=async function(T,anime){
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-500,500,500,-500,1,3000);
    camera.position.z=1500;
    const group=new T.Group();scene.add(group);
    const light=(x,y,z,color,intensity)=>{
      const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);return l;
    };
    scene.add(new T.HemisphereLight(0xffffff,0xb09782,1.55));
    light(-2,4,5,0xffedd5,1.35);light(1,-3,1,0xffcb95,2.6);
    const rim=light(3,2,2,0x64fff4,1.3);
    const glint=light(0,4,-.7,0xffebca,.65);
    const finishes=[0x292c2d,0xf4a75b,0x00f5d4].map((color,i)=>new T.MeshStandardMaterial({
      color,roughness:i===1?.29:.42,metalness:i===2?0:.58,emissive:i===2?0x00f5d4:0
    }));
    const prints=maps.map(pair=>pair.map(source=>{
      const map=new T.CanvasTexture(source);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      // A grazing reflection across the lid follows the light and camera.
      return new T.MeshStandardMaterial({map,roughness:.38,metalness:.24,alphaTest:.45});
    }));
    const wire=new T.MeshBasicMaterial({wireframe:true,color:0x00dcbc});
    const parts=[];
    for(const [s,z,h,finish,map] of layers){
      const shape=new T.Shape(),r=s/2,k=12;
      shape.moveTo(-r+k,-r);shape.lineTo(r-k,-r);shape.lineTo(r,-r+k);shape.lineTo(r,r-k);
      shape.lineTo(r-k,r);shape.lineTo(-r+k,r);shape.lineTo(-r,r-k);shape.lineTo(-r,-r+k);shape.closePath();
      const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:h,bevelThickness:1,bevelSize:1,bevelSegments:2}),finishes[finish]);
      mesh.position.z=z;group.add(mesh);parts.push([mesh,mesh.material,wire]);
      if(map!==undefined){
        const face=new T.Mesh(new T.PlaneGeometry(s,s),prints[map][0]);
        face.position.z=z+h+1.2;group.add(face);parts.push([face,...prints[map]]);
      }
    }
    const leads=new T.InstancedMesh(new T.BoxGeometry(),finishes[1],pins.length);
    const dummy=new T.Object3D();
    pins.forEach(([x,y,z,w,d,h],i)=>{
      dummy.position.set(x,y,z);dummy.scale.set(w,d,h);dummy.updateMatrix();leads.setMatrixAt(i,dummy.matrix);
    });
    group.add(leads);parts.push([leads,leads.material,wire]);
    webgl={
      resize:size=>renderer.setSize(size,size,false),
      draw(a,b,lift){
        group.rotation.set(-b,0,-a,'XYZ');group.position.y=-lift;
        camera.position.x=px*12;camera.position.y=-py*9;
        rim.intensity=.55+state.depth*2+px*.25;
        glint.position.x=px*2+Math.sin(elapsed*.55)*1.2;
        for(const [mesh,normal,outline] of parts)mesh.material=state.wire?outline:normal;
        renderer.render(scene,camera);
      }
    };
    webgl.resize(fallback.width);render(0);
    host.append(renderer.domElement);fallback.hidden=true;
    renderer.domElement.addEventListener('webglcontextlost',()=>{
      webgl=null;renderer.domElement.remove();fallback.hidden=false;render(0);
    });
    if(anime&&!state.paused)anime.animate(group,{scale:[.95,1],duration:950,ease:'out(3)'});
  };
  return state;
}
