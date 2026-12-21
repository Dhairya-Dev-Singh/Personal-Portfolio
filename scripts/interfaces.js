// Continue the hardware trace from the same viewport crossing on desktop and mobile.
function initBus(section) {
  const line=section.querySelector('.data-line');
  const cards=[...section.querySelectorAll('.app-card')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let taps=[],pending=false,trigger;
  function paint(head){
    const fill=Math.min(1,Math.max(0,head/taps.at(-1)));
    line.style.setProperty('--fill',fill*100+'%');
    cards.forEach((card,index)=>card.classList.toggle('online',head>=taps[index]));
  }
  function update(){
    pending=false;
    if(trigger)return;
    paint(motion.matches?Infinity:innerHeight*.68-section.getBoundingClientRect().top);
  }
  function request(){
    if(!pending&&!trigger){pending=true;requestAnimationFrame(update)}
  }
  function measure(){
    taps=cards.map(card=>card.offsetTop+76);
    line.style.height=taps.at(-1)+'px';
    if(!trigger)update();
  }
  const observer=new ResizeObserver(measure);
  observer.observe(section);
  cards.forEach(card=>observer.observe(card));
  motion.addEventListener('change',request);
  addEventListener('resize',measure);
  addEventListener('scroll',request,{passive:true});
  measure();
  return {measure,useScrollTrigger(ScrollTrigger){
    removeEventListener('scroll',request);
    const sync=self=>paint(self.progress*taps.at(-1));
    trigger=ScrollTrigger.create({
      trigger:section,start:'top 68%',end:()=>'+='+taps.at(-1),
      onUpdate:sync,onRefresh:sync,invalidateOnRefresh:true
    });
  }};
}

function initMockup(group){
  const buttons=group.querySelectorAll('button[aria-controls]');
  buttons.forEach(button=>button.addEventListener('click',()=>{
    buttons.forEach(item=>{
      const active=item===button;
      item.setAttribute('aria-pressed',String(active));
      document.getElementById(item.getAttribute('aria-controls')).hidden=!active;
    });
  }));
}

function initInquiry(form){
  const send=form.querySelector('button');
  const label=send.querySelector('span');
  const status=form.querySelector('[role=status]');
  const fields=form.elements;
  for(const field of [fields.namedItem('name'),fields.namedItem('message')]){
    field.addEventListener('input',()=>field.setCustomValidity(''));
  }
  send.disabled=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(send.disabled||fields.namedItem('botcheck').checked)return;
    for(const key of ['name','message']){
      const field=fields.namedItem(key);
      field.setCustomValidity(field.value.trim()?'':'Please enter more than spaces.');
    }
    if(!form.reportValidity())return;
    const payload=new FormData(form);
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    send.disabled=true;
    form.setAttribute('aria-busy','true');
    label.textContent='Sending…';
    status.textContent='';
    try {
      const response=await fetch(form.action,{
        method:'POST',body:payload,headers:{Accept:'application/json'},signal:controller.signal
      });
      const result=await response.json();
      if(!response.ok||result.success!==true)throw new Error('Submission failed');
      // Keep edits made while the request was in flight.
      const unchanged=['name','email','message'].every(key=>fields.namedItem(key).value===payload.get(key));
      if(unchanged)form.reset();
      status.textContent='Message sent. Thank you for getting in touch.';
    } catch {
      status.textContent='Delivery could not be confirmed. Your message is still here. Try again or use the email link.';
    } finally {
      clearTimeout(timeout);
      form.removeAttribute('aria-busy');
      send.disabled=false;
      label.textContent='Send message';
    }
  });
}


document.querySelectorAll('.mockup').forEach(initMockup);
if(document.getElementById('inquiry'))initInquiry(document.getElementById('inquiry'));

// Request just the visible tab. A missing image leaves the CSS mockup intact.
const screenshots=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const screen=entry.target;
    screenshots.unobserve(screen);
    const image=new Image();
    image.alt=screen.closest('.mockup').querySelector('[aria-controls="'+screen.id+'"]').textContent+' preview';
    image.decoding='async';
    image.onload=()=>{
      screen.replaceChildren(image);
      screen.classList.add('has-preview');
    };
    image.src=screen.dataset.preview;
  }
},{rootMargin:'180px'});
document.querySelectorAll('[data-preview]').forEach(screen=>screenshots.observe(screen));
