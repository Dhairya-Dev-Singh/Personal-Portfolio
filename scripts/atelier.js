(() => {
  const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const html=document.documentElement;
  const theme=one('.theme-key');
  function setTheme(){
    const on=html.classList.contains('blueprint');
    theme.setAttribute('aria-pressed',String(on));
    theme.title=on?'Return to candlelight':'Blueprint mode';
    try{localStorage.setItem('dds-theme',on?'blueprint':'night')}catch{}
    document.dispatchEvent(new Event('palette'));
  }
  theme.onclick=()=>{html.classList.toggle('blueprint');setTheme()};setTheme();

  // Static index keeps search instant even when CDN dependencies are unavailable.
  const index=[
    ['Engineering laboratory','index.html#lab','3d workshop home'],
    ['UAMC Autonomous Car','hardware.html#uamc','opencv esp32 lane tracking computer vision techfest robotics semifinalist IIT Bombay'],
    ['Project VAYU','hardware.html#vayu','vtol airflow drone cargo simulator flight freecad openfoam paraview'],
    ['Zenith','hardware.html#zenith','rescue drone ROS 2 Jetson YOLO GNSS CubePilot smart india hackathon'],
    ['Human Bionic Arm','research.html#bionic-arm','3d hand ACCBI assistive robotics'],
    ['CAD & mechanical design','research.html#cad','exploded bearing Autodesk Fusion simulation CFD'],
    ['R&D lab','research.html#research','hexapod startup vision'],
    ['LLM Playground','software.html#llm-playground','ai prompts groq'],
    ['LLM Pipeline Explorer','software.html#pipeline','ai embeddings tokenization'],
    ['Patels','software.html#patels','android Kotlin Firebase Compose b2b inventory'],
    ['Freelance web & automation','software.html#freelance','morbido solar car detailing python reportlab certificates'],
    ['Milestones','about.html#timeline','events timeline sanrakshan IIT guwahati UDGAM 2027 national youth parliament 2026 ambassador IIM lucknow'],
    ['Awards & leadership','about.html#awards','achievements Yugaantar robo soccer 2nd place techfest semifinalist MUN From First Timer to Floor Leader author codeforces Hacktoberfest event hosting Build Bengaluru Sakura Quest'],
    ['Technical skills','about.html#skills','Python kotlin HTML CSS opencv ros 2 yolo arduino NVIDIA jetson cubepilot gnss autodesk fusion freecad openfoam paraview firebase git github web3forms reportlab communication speaking leadership'],
    ['About Dhairya','about.html','education university college Newton School of Technology Bengaluru'],
    ['Contact','contact.html#contact','email phone linkedin github letter internships freelance availability'],
    ['Résumé','assets/Dhairya-Dev-Singh-Resume.pdf','resume cv download']
  ];
  const dialog=document.createElement('dialog');dialog.id='catalog';dialog.setAttribute('aria-label','Engineering terminal');
  dialog.setAttribute('data-lenis-prevent','');
  dialog.innerHTML='<form method="dialog"><input type="search" aria-label="Search portfolio" placeholder="Search projects, skills, awards…" autocomplete="off"><button type="button" aria-label="Close search">×</button></form><div id="results"></div><p>↑ ↓ Select &nbsp; · &nbsp; Enter to open &nbsp; · &nbsp; Esc to close</p>';
  document.body.append(dialog);
  const input=dialog.querySelector('input'),results=one('#results');
  let current=0;
  function highlight(n){
    const links=[...results.children];if(!links.length)return;
    current=(n+links.length)%links.length;
    links.forEach((a,i)=>a.classList.toggle('selected',i===current));
    links[current].scrollIntoView({block:'nearest'});
  }
  function search(){
    const words=input.value.toLowerCase().trim().split(/\s+/);
    results.replaceChildren();
    for(const [title,url,keywords] of index){
      if(!words.every(w=>(title+' '+url+' '+keywords).toLowerCase().includes(w)))continue;
      const link=document.createElement('a');link.href=url;link.textContent=title;
      const page=document.createElement('small');page.textContent=url.split('.')[0].replace('index','home').replace('assets/Dhairya-Dev-Singh-Resume','PDF')+' ↗';
      link.append(page);link.onclick=()=>dialog.close();results.append(link);
    }
    if(!results.children.length)results.textContent='No matches. Try “drone” or “CAD”.';
    highlight(0);
  }
  function openSearch(){
    if(dialog.open){dialog.close();return}
    dialog.showModal();input.value='';input.focus();search();
  }
  one('.search-key').onclick=openSearch;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();results.children[current]?.click()};
  input.oninput=search;
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
    if(dialog.open&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();highlight(current+(e.key==='ArrowUp'?-1:1))}
  });

  addEventListener('pageshow',e=>{
    if(e.persisted){
      try{html.classList.toggle('blueprint',localStorage.getItem('dds-theme')==='blueprint');setTheme()}catch{}
    }
  });

  if(one('#timeline')){
    const events=all('.recognition li'),years=all('[data-year]');
    function display(btn){
      years.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
      const chronicle=one('.chronicle');chronicle.replaceChildren();
      const chosen=events.filter(item=>{
        const t=item.textContent;
        return btn.dataset.year===(t.includes('2026')?'2026':t.includes('UDGAM')?'2027':'other');
      });
      chosen.forEach((item,i)=>{
        const detail=document.createElement('details'),summary=document.createElement('summary'),desc=document.createElement('p');
        summary.textContent=['Yugaantar Robo Soccer','UAMC · IIT Bombay','Model United Nations handbook','National Youth Parliament','Codeforces','UDGAM · IIT Guwahati','Sanrakshan · IIM Lucknow','Event hosting','Hacktoberfest'][events.indexOf(item)];
        desc.textContent=item.querySelector('strong').firstChild.textContent+' — '+item.textContent.replace(item.querySelector('strong').textContent,'');

        if(desc.textContent.includes('UDGAM'))desc.textContent+=' · Current ambassador for the 2027 edition.';
        detail.append(summary,desc);detail.open=i===0;chronicle.append(detail);
      });
    }
    years.forEach(b=>b.onclick=()=>display(b));display(years[0]);
  }
  if(one('#separate')){
    const slider=one('#separate'),parts=all('#drawing path'),note=one('#part-note'),auto=one('#auto-cad');
    let manual=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function separate(){
      const value=Number(slider.value)/100;
      const positions=[-65,-65,50,50,-6,-6];
      parts.forEach((part,i)=>part.setAttribute('transform','translate(0 '+(positions[i]*(value*2.45-.7))+')'));
      note.textContent=value<.25?'The assembled bearing supports a rotating shaft.':value<.64?'The upper flange locates the bearing and secures it with bolts.':'The inner ring supports the shaft. The lower flange seats the assembly against its mounting surface.';
      auto.setAttribute('aria-pressed',String(!manual));auto.textContent=manual?'Follow scroll':'Following scroll';
    }
    function scrollCAD(){
      if(!manual){const r=one('#cad article').getBoundingClientRect();slider.value=Math.round(100*(innerHeight*.8-r.top)/(innerHeight*.56));}
      separate();
    }
    slider.oninput=()=>{manual=true;separate()};
    auto.onclick=()=>{manual=!manual;scrollCAD()};
    addEventListener('scroll',scrollCAD,{passive:true});addEventListener('resize',scrollCAD);scrollCAD();
  }
})();
