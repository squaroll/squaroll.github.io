const G=[
 ["style","风格",["minimalism","flat-design","brutalism","editorial","terminal-ui","skeuomorphism","glassmorphism","retro-futurism","op-art"]],
 ["graphics","图形",["contact-sheet","cut-paper","misregistration","stippling","halftone","gouache-tooth","technical-cutaway"]],
 ["material","质感",["frosted-glass","translucency","anisotropic-sheen","iridescence","emboss","noise-overlay","film-grain"]],
 ["color","色彩",["tonal-palette","accent-color","duotone","mesh-gradient","soft-shadow"]],
 ["type","排印",["type-scale","oversized-type","letter-spacing","measure","text-balance","fluid-type","baseline-grid","hanging-punctuation","optical-alignment","tabular-numerals","drop-cap","runaround","concrete-poetry"]],
 ["layout","布局",["hierarchy","focal-point","contrast","negative-space","asymmetry","swiss-grid","bento-grid","masonry","split-screen","full-bleed","sticky-sidebar"]],
 ["motion","动效",["easing","spring","anticipation","overshoot","follow-through","smear-frame","stagger","mask-wipe","match-cut","shared-element","parallax","scroll-reveal","scroll-scrub"]],
 ["component","组件",["tabs","segmented-control","breadcrumb","stepper","accordion","carousel","command-palette","modal","drawer","popover","tooltip","toast","segmented-input","detent-slider","scrubber","comparison-slider","split-flap"]],
 ["state","交互",["microinteraction","hover-reveal","loading-state","skeleton","empty-state","validation","optimistic-ui","undo"]],
 ["responsive","适配",["mobile-first","breakpoint","adaptive-layout","safe-area","touch-target"]]
];
const spreadCache=new Map();
let warmTicket=0;
const original=[...window.ENTRIES,...window.VOLUME2_ENTRIES,...window.VIBE_ENTRIES];
const byId=new Map(original.map(e=>[e.id,e]));
const E=G.flatMap(([k,name,ids])=>ids.map(id=>byId.get(id)));
let pages,tocCount,wordStart,last,capacity;
function paginate(){
 const h=document.querySelector('#stage').clientHeight, w=innerWidth;
 const padTop=w<=580||innerHeight<=510?10:Math.min(48,Math.max(14,w*.03));
 const mast=Math.max(30,Math.min(64,w*.05));
 const available=h-padTop-mast-75;
 const rowH=w<=580?29:Math.min(47,Math.max(33,h*.047));
 spreadCache.clear();
 capacity=Math.max(4,Math.floor(available/rowH));
 pages=[[]];let room=capacity;
 for(const [j,[k,name]] of G.entries()){
  const fresh=()=>{pages.push([]);room=capacity};
  const heading=more=>{pages.at(-1).push({head:String.fromCharCode(65+j)+'　'+name+(more?' · 续':'')});room--};
  if(room<2)fresh();heading(false);
  for(const e of E.filter(v=>v.cat===k)){if(!room){fresh();heading(true)}pages.at(-1).push(e);room--}
 }
 tocCount=Math.ceil(pages.length/2);wordStart=tocCount+1;last=wordStart+E.length-1;
 document.documentElement.style.setProperty('--slots',capacity);
}
paginate();
const stage=document.querySelector('#stage'),prev=document.querySelector('#prev'),next=document.querySelector('#next'),status=document.querySelector('#state'),dialog=document.querySelector('dialog');
let current=0,busy=false,pending=null,previewOwner=null;
const html=s=>String(s||'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const pad=n=>String(n).padStart(2,'0');
const path=i=>i===0?'cover':i<=tocCount?(i===1?'index':'index/'+i):'word/'+E[i-wordStart].id;
const pageNo=i=>2*i-1;
const image=(s,t)=>'<img src="'+html(s)+'" alt="'+html(t)+'">';
const icon='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const leaf=(side,i,tag,content,e)=>'<article class="leaf '+side+(e?' entry-context':' contents-leaf')+'" '+(e?'style="--bg:'+e.bg+';--ink:'+e.ink+';--accent:'+e.accent+'"':'')+'><div class="running"><span>词有形</span><span>'+tag+'</span></div>'+content+'<span class="folio">'+pad(pageNo(i)+(side==='right'?1:0))+'</span></article>';
const prompt=(k,title,text)=>'<section class="prompt-section"><div class="prompt-title"><h2>'+title+'</h2><button class="copy" data-copy="'+k+'" title="复制'+title+'" aria-label="复制'+title+'">'+icon+'</button></div><p>'+html(text)+'</p></section>';
function cover(){
 return '<button class="cover" data-go="1" aria-label="打开词有形目录"><span><small>FORM INDEX</small><b>词有形</b><strong>网页视觉词典</strong><img src="eye.svg" alt=""><em>翻开词典</em></span></button>'
}
function toc(items){return '<div class="toc">'+(items||[]).map(e=>{if(e.head)return '<h2 class="group">'+html(e.head)+'</h2>';const n=E.indexOf(e)+wordStart;return '<button class="row" data-go="'+n+'" data-preview="'+html(e.images[0].src)+'" data-caption="'+html(e.zh)+'" aria-label="'+html(e.zh)+'，第 '+pageNo(n)+' 页"><span class="word">'+html(e.zh)+'</span><span class="dotfill"></span><span>'+pad(pageNo(n))+'</span></button>'}).join('')+'</div>'}
function spread(i){
 if(i<=tocCount)return leaf('left',i,'CONTENTS','<h1 class="toc-title">目录</h1>'+toc(pages[(i-1)*2]))+leaf('right',i,'CONTENTS','<div class="toc-title toc-quiet" aria-hidden="true">'+pad(i)+' / '+pad(tocCount)+'</div>'+toc(pages[(i-1)*2+1]));
 const e=E[i-wordStart],k=G.find(g=>g[0]===e.cat)[1];
 const a='<div class="entry-mast"><h1 class="entry-title">'+html(e.zh)+'</h1><p class="entry-en">'+html(e.en)+'</p></div><p class="prose">'+html(e.meaning)+'</p><div class="prompt">'+prompt('short','简短提示词',e.shortPrompt)+prompt('long','详细提示词',e.longPrompt)+'</div>';
 const example=window.INLINE_DEMOS[e.demo]
  ?'<inline-demo aria-label="'+html(e.zh)+'案例展示" data-demo="'+html(e.demo)+'"></inline-demo>'
  :'<figure class="entry-plate"><img src="'+html(e.images[0].src)+'" decoding="async" alt="'+html(e.zh)+'示意图"></figure>';
 const b='<h2 class="spec-label">案例展示</h2>'+example;
 return (e.themeCSS?'<style>'+e.themeCSS+'</style>':'')+leaf('left',i,k,a,e)+leaf('right',i,k,b,e)
}
const hover=document.createElement('figure');hover.className='hover-plate';hover.setAttribute('aria-hidden','true');document.body.append(hover);
let hx=0,hy=0,frame=0,wThumb=0,hThumb=0;
function track(x,y){
 hx=x;hy=y;if(frame)return;
 frame=requestAnimationFrame(()=>{frame=0;
  const xx=Math.max(12,Math.min(innerWidth-wThumb-12,hx-wThumb*.5)),yy=hy>hThumb+35?hy-hThumb-23:Math.min(innerHeight-hThumb-12,hy+23);
  hover.style.transform='translate3d('+xx+'px,'+yy+'px,0)';
 });
}
const images=new Map();
function loadThumb(src){
 if(images.has(src))return images.get(src);
 const img=new Image();img.alt='';img.src=src;
 const entry={img,ready:false};
 entry.done=img.decode().then(()=>{entry.ready=true},()=>{images.delete(src)});
 images.set(src,entry);return entry;
}
function warmThumbs(root){
 root.querySelectorAll('.row[data-preview]').forEach(r=>loadThumb(r.dataset.preview));
}
function showPreview(row,x,y){
 if(busy||!row?.dataset.preview)return;
 track(x,y);
 if(previewOwner===row)return;
 previewOwner=row;wThumb=hover.offsetWidth;hThumb=hover.offsetHeight;track(x,y);
 const entry=loadThumb(row.dataset.preview);
 const paint=()=>{if(previewOwner!==row||busy||!entry.ready)return;
  hover.replaceChildren(entry.img);hover.classList.add('visible');
 };
 if(entry.ready)paint();
 else{hover.classList.remove('visible');hover.replaceChildren();entry.done.then(paint)}
}
function hidePreview(){hover.classList.remove('visible');previewOwner=null}
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=e.target.closest('.row[data-preview]');if(b)showPreview(b,e.clientX,e.clientY);else hidePreview()},{passive:true});
stage.addEventListener('pointerleave',hidePreview);
stage.addEventListener('focusin',e=>{if(e.target.matches('[data-preview]:focus-visible')){const r=e.target.getBoundingClientRect();showPreview(e.target,r.left+r.width/2,r.top)}});
stage.addEventListener('focusout',hidePreview);
let resizeTimer;
window.addEventListener('resize',()=>{hidePreview();clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(busy)return;paginate();draw(fromHash())},100)});
function prepare(i){
 if(i<0||i>last||spreadCache.has(i))return;
 const t=document.createElement('template');
 t.innerHTML=i===0?cover():'<div class="open" id="book">'+spread(i)+'</div>';
 spreadCache.set(i,t);
 const example=t.content.querySelector('.entry-plate img');
 if(example)loadThumb(example.getAttribute('src'));

}
function warmNeighbors(i){
 const ticket=++warmTicket;
 const run=()=>{if(ticket!==warmTicket||i!==current)return;
  for(const k of spreadCache.keys())if(Math.abs(i-k)>2)spreadCache.delete(k);
  prepare(i+1);prepare(i-1);
 };
 if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:150});else setTimeout(run,32);
}
function materialize(i){
 prepare(i);
 return spreadCache.get(i).content.cloneNode(true);
}
function draw(i,staged){
 hidePreview();
 if(staged)stage.querySelector('.turn-prior')?.remove();
 else stage.replaceChildren(materialize(i));
 warmThumbs(stage);
 current=i;prev.disabled=i===0;next.disabled=i===last;
 status.value=i===0?'封面':pad(pageNo(i))+'　/　'+pad(pageNo(i)+1);
 warmNeighbors(i);
}
function flip(i){
 if(i===current&&!busy)return;if(busy){pending=i;return}
 hidePreview();busy=true;const old=current,forward=i>old;
 let staged=false;
 const finish=()=>{
   draw(i,staged);busy=false;
   if(pending!==null){const n=pending;pending=null;if(n!==current)flip(n)}
 };
 if(old===0){stage.querySelector('.cover').classList.add('unlock');stage.querySelector('.cover').addEventListener('animationend',finish,{once:true});return}
 if(i===0){finish();return}
 const oldBook=stage.querySelector('#book'), moving=forward?'.right':'.left', stationary=forward?'.left':'.right';
 const target=materialize(i), book=target.querySelector('#book');
 const front=oldBook.querySelector(moving).cloneNode(true), back=book.querySelector(stationary).cloneNode(true);
 function paperCase(node){node.querySelector('inline-demo')?.setAttribute('data-paper','')}
 paperCase(front);paperCase(back);
 front.inert=back.inert=true;back.classList.add('reverse');
 const motion=document.createElement('div');motion.className='page-turn '+(forward?'forward':'back');motion.setAttribute('aria-hidden','true');motion.append(front,back);
 const still=oldBook.querySelector(stationary).cloneNode(true);
 paperCase(still);still.inert=true;still.classList.add('turn-prior');still.setAttribute('aria-hidden','true');
 stage.replaceChildren(target);
 book.append(still,motion);
 warmThumbs(book);
 staged=true;
 motion.addEventListener('animationend',()=>{motion.remove();finish()},{once:true});
}
function fromHash(){
 let hash;try{hash=decodeURIComponent(location.hash.slice(1))}catch{return 0}
 if(/^index(?:\/\d+)?$/.test(hash))return Math.min(tocCount,+hash.split('/')[1]||1);
 if(hash.startsWith('word/')){const ix=E.findIndex(e=>e.id===hash.split('/')[1]);return ix===-1?1:wordStart+ix}
 if(hash.startsWith('lab'))return 1;
 return 0
}
function go(x){const i=Math.max(0,Math.min(last,+x));if(!Number.isFinite(i)||(!busy&&i===current))return;if(parent!==window && location.search.includes('shelf')) location.replace('#'+path(i));else location.hash=path(i)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.inert||b.closest('.page-turn')||(busy&&stage.contains(b)))return;
 if(b.hasAttribute('data-go'))go(b.dataset.go);
 if(b.hasAttribute('data-copy')){
  const s=E[current-wordStart]?.[b.dataset.copy+'Prompt'];if(!s)return;
  const done=()=>{b.classList.add('copied');b.title='已复制';status.value='已复制提示词';setTimeout(()=>{b.classList.remove('copied');b.title=b.getAttribute('aria-label');if(b.isConnected)status.value=pad(pageNo(current))+'　/　'+pad(pageNo(current)+1)},1200)};
  if(navigator.clipboard)navigator.clipboard.writeText(s).then(done,()=>showCopy(s));else showCopy(s)
 }
});
function showCopy(s){dialog.querySelector('img').removeAttribute('src');dialog.querySelector('p').textContent=s;dialog.showModal()}
document.querySelector('#close').onclick=()=>dialog.close();
prev.onclick=()=>go(current-1);next.onclick=()=>go(current+1);
window.onhashchange=()=>flip(fromHash());
document.addEventListener('keydown',e=>{if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.composedPath().some(node=>node instanceof HTMLElement&&node.matches("inline-demo,input,textarea,select,[contenteditable]")))return;if(e.key==='ArrowRight')go(current+1);if(e.key==='ArrowLeft')go(current-1)});
draw(fromHash());
