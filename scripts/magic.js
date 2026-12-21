(() => {
  'use strict';
  const panel = document.querySelector('#soundtrack');
  const key = document.querySelector('.music-key');
  const find = id => panel.querySelector('#' + id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => !reduce.matches && !document.body.classList.contains('still');
  const read = (name, fallback, session = false) => {
    try {
      const saved = (session ? sessionStorage : localStorage).getItem('dds-' + name);
      return saved === null ? fallback : JSON.parse(saved);
    } catch { return fallback; }
  };
  const save = (name, value, session = false) => {
    try { (session ? sessionStorage : localStorage).setItem('dds-' + name, JSON.stringify(value)); } catch {}
  };
  const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
  const play = icon('M6 4v16l14-8z'), pause = icon('M8 5v14M16 5v14');
  const volume = (id, title) => '<label class="level">' + title +
    '<input type="range" min="0" max="100" id="' + id + '" aria-label="' + title + ' volume"><output for="' + id + '"></output></label>';
  panel.innerHTML = `
    <div class="sound-top">
      <button id="album" aria-label="Inspect the star" title="Inspect the star">✦</button>
      <strong>Hedwig’s Theme</strong>
      <button id="transport" aria-label="Play music" disabled>${play}</button>
      <button id="mixer" aria-label="Show volume controls" aria-controls="mix" aria-expanded="false">${icon('M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3M13 4h4v4h-4zM7 10h4v4H7zM13 16h4v4h-4z')}</button>
      <button id="dismiss-sound" title="Pause and close" aria-label="Pause and close player">${icon('M6 6l12 12M18 6 6 18')}</button>
    </div>
    <div class="film"><div id="score"></div></div>
    <div id="mix" hidden>
      ${volume('music-level','Music')}${volume('wand-level','Wand')}
      <div class="sound-foot"><button id="silence">Mute all</button><button id="rewind">Restart</button><button id="repeat" aria-pressed="true">Loop on</button></div>
      <div class="sound-info"><span id="play-state" role="status">Connecting…</span><a href="https://www.youtube.com/watch?v=WUiI5aQcTow" target="_blank" rel="noopener">YouTube ↗</a></div>
    </div>`;
  const prefs = () => ({music:32, wand:36, muted:false, loop:true, ...read('mix', {})});
  let mix = prefs(), wanted = read('playing', true, true);
  const transport = find('transport'), music = find('music-level'), effects = find('wand-level');
  let ctx, swishBus, noise;
  function unlock(e) {
    if (!e.isTrusted || !window.AudioContext && !window.webkitAudioContext) return;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      swishBus = ctx.createGain(); swishBus.connect(ctx.destination);
      swishBus.gain.value = mix.muted ? 0 : mix.wand / 100;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  for (const type of ['pointerdown','touchend','keydown','click']) {
    document.addEventListener(type, unlock, {capture:true, passive:true});
  }
  let player, ready = false, playing = false, fade, loading = false, attempted = false;
  let started = false, failed = false, position = read('position',0,true);
  function volumeUI() {
    music.value = mix.music; effects.value = mix.wand;
    for (const slider of [music,effects]) slider.nextElementSibling.value = slider.value + '%';
    find('silence').textContent = mix.muted ? 'Unmute all' : 'Mute all';
    find('repeat').setAttribute('aria-pressed', String(mix.loop));
    find('repeat').textContent = mix.loop ? 'Loop on' : 'Loop off';
    if (ctx) swishBus.gain.setTargetAtTime(mix.muted ? 0 : mix.wand / 100, ctx.currentTime,.012);
    key.classList.toggle('playing', playing && !mix.muted && mix.music > 0);
    key.classList.toggle('quiet', mix.muted);
    save('mix', mix);
  }
  function state(active, text) {
    playing = active;
    if (!playing) clearInterval(fade);
    const label = playing ? 'Pause music' : 'Play music';
    transport.setAttribute('aria-label',label);
    transport.title = label;
    transport.innerHTML = playing ? pause : play;
    find('play-state').textContent = text;
    volumeUI();
  }
  function swell() {
    clearInterval(fade);
    if (mix.muted) return;
    const start = performance.now(), duration = started || position ? 900 : 5000;
    started = true;
    fade = setInterval(() => {
      const t = Math.min(1, (performance.now()-start)/duration);
      player.setVolume(Math.max(mix.music ? 1 : 0, Math.round(mix.music*t*t*(3-2*t))));
      if (t >= 1) clearInterval(fade);
    },80);
  }
  function start() {
    if (!ready || panel.hidden) return;
    wanted = true; save('playing',true,true);
    if (mix.muted) player.mute();
    else { player.setVolume(mix.music ? 1 : 0); player.unMute(); }
    player.playVideo();
  }
  function mixer(open) {
    find('mix').hidden = !open;
    find('mixer').setAttribute('aria-expanded', String(open));
    find('mixer').setAttribute('aria-label',open?'Hide volume controls':'Show volume controls');
    panel.classList.toggle('expanded',open);
    key.setAttribute('aria-expanded',String(open));
  }
  function toggle(open) {
    if (!open && ready) player.pauseVideo();
    panel.hidden = !open;
    mixer(open);
    if (open) loadVideo();
  }
  function stop(close) {
    wanted = false; save('playing',false,true);
    if (ready) player.pauseVideo();
    state(false,'Paused');
    if (close) { toggle(false); key.focus({preventScroll:true}); }
  }
  function autoplay() {
    if (!wanted || !ready || attempted || document.hidden || panel.hidden) return;
    const cover = document.querySelector('.veil');
    if (cover?.matches('.waiting,.arriving,.leaving')) return;
    attempted = true;
    start();
  }
  function blocked() {
    state(false,'Press play to start');
    if (find('mix').hidden) { panel.hidden = true; key.classList.add('needs-play'); }
  }
  function unavailable() {
    failed = true; state(false,'Player unavailable');
    if (find('mix').hidden) panel.hidden = true;
  }
  function loadVideo() {
    if (loading) return;
    loading = true;
    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player('score',{
        host:'https://www.youtube-nocookie.com',
        videoId:'WUiI5aQcTow', width:'100%', height:'100%',
        playerVars:{playsinline:1,origin:location.origin,start:Math.floor(position),controls:1},
        events:{
          onReady() {
            ready = true; failed = false;
            player.getIframe().title = 'Hedwig’s Theme on YouTube';
            transport.disabled = false;
            player.setVolume(mix.music ? 1 : 0);
            if (mix.muted) player.mute();
            state(false,'Ready');
            autoplay();
          },
          onAutoplayBlocked:blocked, onError:unavailable,
          onStateChange({data}) {
            if (data === 1) {
              if (panel.hidden) { player.pauseVideo(); return; }
              attempted = true; wanted = true; save('playing',true,true);
              key.classList.remove('needs-play');
              if (!playing) swell();
              state(true,'Now playing');
            } else if (data === 2) {
              state(false,'Paused');
              if (!panel.hidden && !document.hidden) { wanted = false; save('playing',false,true); }
            } else if (data === 0) {
              position = 0; save('position',0,true);
              if (mix.loop && !panel.hidden) { player.seekTo(0,true); player.playVideo(); }
              else stop(false);
            }
          }
        }
      });
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = unavailable;
    document.head.append(script);
    setTimeout(()=>{ if(!ready) unavailable(); },12000);
  }
  transport.onclick = () => playing ? stop(false) : start();
  find('rewind').onclick = () => { if (ready) { player.seekTo(0,true); start(); if (playing) swell(); } };
  music.oninput = () => {
    clearInterval(fade); mix.music = +music.value; volumeUI();
    if (ready) { player.setVolume(mix.music); if (!mix.muted) player.unMute(); }
  };
  effects.oninput = () => { mix.wand = +effects.value; volumeUI(); };
  effects.onchange = () => swish();
  find('repeat').onclick = () => { mix.loop = !mix.loop; volumeUI(); };
  find('silence').onclick = () => {
    clearInterval(fade); mix.muted = !mix.muted; volumeUI();
    if (ready) {
      if (mix.muted) player.mute();
      else { player.setVolume(mix.music); player.unMute(); }
    }
  };
  key.onclick = () => {
    if (!panel.hidden && !find('mix').hidden) { mixer(false); return; }
    const resume = panel.hidden && wanted;
    toggle(true);
    if (resume) start();
    find('mixer').focus({preventScroll:true});
  };
  find('mixer').onclick = () => mixer(find('mix').hidden);
  find('dismiss-sound').onclick = () => stop(true);
  document.addEventListener('keydown', e=>{
    if (e.key==='Escape' && !panel.hidden && !document.querySelector('dialog[open]')) stop(true);
  });
  document.addEventListener('visibilitychange',autoplay);
  new MutationObserver(autoplay).observe(document.querySelector('.veil'),{attributes:true,attributeFilter:['class']});
  addEventListener('pagehide',()=>{
    if (ready && !failed) {
      const time = player.getCurrentTime();
      if (time>0) save('position', time, true);
      panel.hidden = true; player.pauseVideo();
    }
    clearInterval(fade);
  });
  addEventListener('pageshow',e=>{
    if(!e.persisted) return;
    position=read('position',0,true); wanted=read('playing',true,true);
    mix=prefs(); volumeUI(); attempted=false; playing=false;
    panel.hidden=!wanted; mixer(false);
    if (wanted) { loadVideo(); if (ready) player.seekTo(position,false); autoplay(); }
  });
  volumeUI();
  if (wanted) { panel.hidden=false; loadVideo(); }
  // A narrow, descending band of air with two very short glass harmonics.
  let last = -1000;
  function swish(charm = false) {
    if (!ctx || mix.muted || !mix.wand || (!charm && performance.now() - last < 95)) return;
    last = performance.now();
    if (!noise) {
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .38), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i=0; i<samples.length; i++) samples[i] = 2*Math.random()-1;
    }
    const now = ctx.currentTime, air = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain();
    air.buffer = noise;
    filter.type = 'bandpass'; filter.Q.value = 1.65;
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(3500 + Math.random()*900, now+.075);
    filter.frequency.exponentialRampToValueAtTime(330, now+.32);
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(.48, now+.066);
    env.gain.exponentialRampToValueAtTime(.0001, now+.35);
    air.connect(filter).connect(env).connect(swishBus); air.start(now);
    (charm ? [784,1175,1568,2349] : [1568,2349]).forEach((hz,i) => {
      const tone = ctx.createOscillator(), bell = ctx.createGain();
      const at = now + .07 + i * (charm ? .084 : .03);
      tone.frequency.value = hz;
      bell.gain.setValueAtTime(0, at);
      bell.gain.linearRampToValueAtTime(charm ? .065 : .018, at+.012);
      bell.gain.exponentialRampToValueAtTime(.0001, at+(charm ? .7 : .25));
      tone.connect(bell).connect(swishBus); tone.start(at); tone.stop(at+.8);
    });
  }
  const layer = document.createElement('div'), notice = document.createElement('div');
  layer.id = 'wand-fx'; layer.ariaHidden = 'true';
  notice.id = 'incantation'; notice.setAttribute('role','status');
  document.body.append(layer, notice);
  const light = document.createElement('i'); light.id = 'wand-light'; layer.append(light);
  function point(x,y) { light.style.transform = 'translate3d('+x+'px,'+y+'px,0)'; }
  point(innerWidth/2,innerHeight/2);
  function particle(kind,x,y,frames,duration,delay=0) {
    if (!motion() || !Element.prototype.animate || layer.childElementCount > 65) return;
    const bit = document.createElement('i');
    bit.className = kind;
    bit.style.left = x+'px'; bit.style.top = y+'px';
    layer.append(bit);
    bit.animate(frames,{duration,delay,easing:'ease-out',fill:'both'}).onfinish=()=>bit.remove();
  }
  let lastSpark = 0;
  document.addEventListener('pointermove', e=>{
    point(e.clientX,e.clientY);
    if (e.pointerType!=='mouse' || performance.now()-lastSpark < 52 || !motion() || e.target.closest('input,textarea')) return;
    lastSpark = performance.now();
    particle('stardust', e.clientX, e.clientY, [{opacity:.82},{opacity:0,transform:'translateY(12px) scale(.15)'}],410);
  }, {passive:true});
  document.addEventListener('click', e=>{
    if (!e.isTrusted || e.target.closest('input,textarea,select,[contenteditable],#silence,#transport,#album')) return;
    swish();
    if (!e.detail || !motion()) return;
    const x=e.clientX,y=e.clientY;
    point(x,y);
    for(let i=0;i<10;i++) {
      const angle=i*Math.PI/5, r=21+Math.random()*34;
      particle('stardust cast',x,y,[{opacity:1,transform:'scale(.4)'},{opacity:0,transform:'translate('+r*Math.cos(angle)+'px,'+(r*Math.sin(angle)+8)+'px) rotate(135deg) scale(1.25)'}],380+Math.random()*260);
    }
  },true);
  const secrets = {
    lumos: ['Lumos', 'Your wand has found its light.'],
    nox: ['Nox', 'The night sky returns.'],
    alohomora: ['Alohomora', 'A hidden passage opens. Try “Mischief managed”.'],
    mischiefmanaged: ['Mischief managed', 'Someone left a trail through the observatory.']
  };
  let timer;
  function cast(id) {
    const [spell, result] = secrets[id];
    document.querySelector('#catalog[open]')?.close();
    mixer(false);
    swish(true);
    notice.replaceChildren();
    const title=document.createElement('strong');
    title.textContent='✦ '+spell+' ✦';
    notice.append(title,document.createTextNode(result));
    notice.classList.add('shown');
    clearTimeout(timer); timer=setTimeout(()=>notice.classList.remove('shown'),3800);
    if (id==='lumos' || id==='nox') layer.classList.toggle('lit',id==='lumos');
    if (id==='alohomora') {
      for(let i=0;i<18;i++) {
        const a=i*Math.PI/9;
        particle('keyhole-star',innerWidth/2,innerHeight/2,[
          {opacity:0,transform:'scale(.1)'},{opacity:1,offset:.32},
          {opacity:0,transform:'translate('+Math.cos(a)*165+'px,'+Math.sin(a)*165+'px) rotate(180deg)'}],1250,i*24);
      }
    }
    if (id==='mischiefmanaged') {
      for(let i=0;i<17;i++){
        const x=.16*innerWidth + .65*innerWidth*i/16 + 22*Math.sin(i*.65);
        const y=.86*innerHeight - .65*innerHeight*i/16 + (i%2?10:-10);
        particle('footprint',x,y,[{opacity:0},{opacity:.94,offset:.14},{opacity:.94,offset:.54},{opacity:0}],1500,142*i);
      }
    }
  }
  find('album').onclick = () => cast(layer.classList.contains('lit') ? 'nox':'lumos');
  let phrase='',stamp=0;
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.target.closest('input,textarea,select,[contenteditable]')) return;
    if (e.key==='Escape') layer.classList.remove('lit');
    if (!/^[a-z]$/i.test(e.key)) return;
    if (performance.now()-stamp>2100) phrase='';
    stamp=performance.now(); phrase=(phrase+e.key.toLowerCase()).slice(-20);
    const id=Object.keys(secrets).find(name=>phrase.endsWith(name));
    if (id) { phrase=''; cast(id); }
  });
  document.addEventListener('submit',e=>{
    if (!e.target.matches('#catalog form')) return;
    const phrase=e.target.querySelector('input').value.toLowerCase().replace(/\s/g,'');
    if (!Object.hasOwn(secrets,phrase)) return;
    e.preventDefault();e.stopPropagation();cast(phrase);
  },true);
})();

