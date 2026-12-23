/* Each demonstration lives in the book's document, in a scoped component. */
const motionControls={
 'smear-frame':'#go','overshoot':'#go','anticipation':'#action','stagger':'#action',
 'match-cut':'#action','follow-through':'#action','mask-wipe':'#action','easing-v3':'#act',
 'spring-v3':'#act','microinteraction-v3':'#act','shared-element-v3':'#act','hover-reveal-v3':'#act',
 'parallax-v3':'#range','scroll-reveal-v3':'#scroll','scroll-scrub-v3':'#pane'
};
class InlineDemo extends HTMLElement {
 connectedCallback() {
  const data=window.INLINE_DEMOS[this.dataset.demo];
  if (!data || this.shadowRoot) return;
  const root=this.attachShadow({mode:'open'}), paper=this.hasAttribute('data-paper');
  const key=this.dataset.demo.split('/').pop().replace(/\.html$/,'');
  const style=document.createElement('style');
  style.textContent=':host{display:block;container-type:size;isolation:isolate;position:relative;contain:layout paint style;overflow:hidden;--paper-demo-ink:var(--ink,#28251d)}.demo-body{min-width:0;min-height:100%;position:relative}'+data.css+'.demo-body{height:100%;max-height:100%;min-height:0;overflow:auto;overscroll-behavior:contain;color:var(--paper-demo-ink)!important}.demo-body,.demo-body>main,.demo-body>.spec{background:transparent!important}.motion-cue{position:absolute;bottom:6px;right:6px;z-index:5;background:var(--bg,#f3e9d1);color:var(--paper-demo-ink);font:12px/1.25 system-ui,sans-serif;border:1px solid currentColor;border-radius:4px;padding:4px 8px;cursor:pointer}';
  if(key==='overshoot')style.textContent+='\n#elastic,#linear{display:none!important}';
  if(key==='smear-frame')style.textContent+='\n#inspect{display:none!important}';
  if(['anticipation','stagger','match-cut','follow-through','mask-wipe'].includes(key))
   style.textContent+='\nlabel:has(input[type=range]),input[type=range],#reset{display:none!important}';
  const surface=document.createElement('div');surface.className='demo-body';surface.innerHTML=data.html;
  root.append(style,surface);
  if(paper) return;
  const intervals=new Set(), timeouts=new Set(), frames=new Set(), observers=new Set();
  let stopped=false;
  this.dispose=()=>{
   stopped=true;intervals.forEach(clearInterval);timeouts.forEach(clearTimeout);frames.forEach(cancelAnimationFrame);
   observers.forEach(o=>o.disconnect());
  };
  const scopedDoc={
   querySelector: root.querySelector.bind(root),querySelectorAll: root.querySelectorAll.bind(root),
   getElementById: root.getElementById.bind(root),
   createElement: document.createElement.bind(document),createElementNS: document.createElementNS.bind(document)
  };
  const scopedWindow={devicePixelRatio:window.devicePixelRatio,matchMedia:q=>q.includes('prefers-reduced-motion')?{matches:false,media:q}:window.matchMedia(q)};
  const values={
   document:scopedDoc,window:scopedWindow,
   setInterval:(fn,t,...args)=>{if(stopped)return 0;const id=setInterval(fn,t,...args);intervals.add(id);return id},
   clearInterval:id=>{intervals.delete(id);clearInterval(id)},
   setTimeout:(fn,t,...args)=>{if(stopped)return 0;const id=setTimeout((...a)=>{timeouts.delete(id);if(!stopped)fn(...a)},t,...args);timeouts.add(id);return id},
   clearTimeout:id=>{timeouts.delete(id);clearTimeout(id)},
   requestAnimationFrame:fn=>{if(stopped)return 0;const id=requestAnimationFrame(t=>{frames.delete(id);if(!stopped)fn(t)});frames.add(id);return id},
   cancelAnimationFrame:id=>{frames.delete(id);cancelAnimationFrame(id)},
   ResizeObserver:class extends ResizeObserver{constructor(fn){super(fn);observers.add(this)}},
   IntersectionObserver:class extends IntersectionObserver{constructor(fn,options={}){super(fn,{...options,root:options.root??surface});observers.add(this)}}
  };
  const scope=new Proxy(values,{
   has:(obj,k)=>typeof k==='string'&&(Object.hasOwn(obj,k)||!!root.getElementById(k)),
   get:(obj,k)=>typeof k==='string'?(Object.hasOwn(obj,k)?obj[k]:root.getElementById(k)):undefined
  });
  try {data.run(scope)} catch(error){console.error('Inline demonstration:',this.dataset.demo,error);return}
  const selector=motionControls[key],control=selector&&root.querySelector(selector);
  if(!control)return;
  const range=key==='parallax-v3', scroll=key.startsWith('scroll-');
  let manual=false, runId=0;
  const stopIntro=()=>{manual=true;runId++};
  surface.addEventListener('pointerdown',stopIntro,{passive:true});
  surface.addEventListener('wheel',stopIntro,{passive:true});
  surface.addEventListener('keydown',stopIntro);
  if(range)root.querySelector('#track')?.addEventListener('pointermove',stopIntro,{passive:true,once:true});
  if(scroll){control.tabIndex=0;control.setAttribute('aria-label','滚动查看动效')}
  const play=()=>{
   if(!range&&!scroll){control.click();if(key==='hover-reveal-v3')values.setTimeout(()=>{if(!manual)root.querySelector('#card')?.classList.remove('open')},1300);return}
   let destination=0;
   if(scroll){
    control.scrollTop=0;
    const limit=control.scrollHeight-control.clientHeight, goal=root.querySelector('#target');
    destination=key==='scroll-reveal-v3'&&goal
     ?Math.min(limit,Math.max(0,goal.getBoundingClientRect().top-control.getBoundingClientRect().top-(control.clientHeight-goal.offsetHeight)/2))
     :limit;
   }
   const id=++runId,start=performance.now();
   const draw=t=>{
    if(id!==runId)return;
    const p=Math.min(1,(t-start)/1400),q=(1-Math.cos(Math.PI*p))/2;
    if(range){control.value=50+Math.sin(2*Math.PI*q)*40;control.dispatchEvent(new Event('input',{bubbles:true}))}
    else control.scrollTop=q*destination;
    if(p<1)values.requestAnimationFrame(draw);
   };
   values.setTimeout(()=>values.requestAnimationFrame(draw),75);
  };
  if(range||scroll){
   const cue=document.createElement('button');cue.className='motion-cue';cue.type='button';
   cue.textContent=scroll?'滚动演示 ↻':'视差演示 ↻';cue.onclick=play;root.append(cue);
  }
  values.setTimeout(()=>{if(!manual)play()},575);
 }
 disconnectedCallback(){this.dispose?.()}
}
customElements.define('inline-demo',InlineDemo);
