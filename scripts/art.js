import * as THREE from './vendor/three.art.min.js';
import {buildShelf, album, width, height, sheets} from './art-model.js';

const canvas = document.querySelector('#shelf');
const close = document.querySelector('#close');
const status = document.querySelector('.status');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
const scene = new THREE.Scene();
scene.background = new THREE.Color('#080809');
scene.fog = new THREE.Fog(scene.background, 13, 18);
const camera = new THREE.OrthographicCamera(-5,5,5,-5,.1,40);
camera.position.z = 12;
const rack = new THREE.Group();
scene.add(rack);
rack.rotation.x=.09;
const ray = new THREE.Raycaster();


// Cache the visible face borders separately. Printed artwork never contributes to this mask.
const buffer = new THREE.WebGLRenderTarget(1,1,{samples:4});
const outlines = new THREE.WebGLRenderTarget(1,1);
const maskBackground = new THREE.Color(0);
const borders = new THREE.ShaderMaterial({
  uniforms: {pixelRatio:{value:1}},
  vertexShader: `
    varying vec2 face;
    void main(){
      face=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader: `
    varying vec2 face;
    uniform float pixelRatio;
    void main(){
      vec2 edge=min(face,1.-face);
      vec2 band=min(vec2(.095),fwidth(face)*pixelRatio*4.);
      vec2 mask=1.-smoothstep(band*.55,band,edge);
      gl_FragColor=vec4(vec3(max(mask.x,mask.y)),1.);
    }`
});
const print = new THREE.Scene();
const screen = new THREE.OrthographicCamera(-1,1,1,-1,0,2);
const shader = new THREE.ShaderMaterial({
  uniforms: {paper:{value:buffer.texture}, outlines:{value:outlines.texture},
    size:{value:new THREE.Vector2()}, seed:{value:0}},
  vertexShader: 'varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `
    varying vec2 p;
    uniform sampler2D paper;
    uniform vec2 size;
    uniform sampler2D outlines;
    uniform float seed;
    vec2 noise(vec2 cell){
      vec3 q=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973)+seed);
      q+=dot(q,q.yzx+33.33);
      return fract((q.xx+q.yz)*q.zy)*2.-1.;
    }
    vec2 stroke(vec2 xy){
      vec2 cell=floor(xy), f=smoothstep(0.,1.,fract(xy));
      return mix(mix(noise(cell),noise(cell+vec2(1,0)),f.x),
                 mix(noise(cell+vec2(0,1)),noise(cell+1.),f.x),f.y);
    }
    void main(){
      vec2 xy=p*size;
      vec2 wobble=stroke(xy/9.)*.8+stroke(xy/3.)*.35;
      vec2 delta=wobble*clamp(size.x/1200.,.48,.95)/size;
      float ink=max(texture2D(outlines,p).r,texture2D(outlines,p+delta).r);
      gl_FragColor=texture2D(paper,p+delta*ink);
      #include <colorspace_fragment>
    }`
});
print.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader));
let dirty=true;
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const span=Math.max(7.45,7.5*h/w);
  camera.top=span/2;
  camera.bottom=-camera.top;
  camera.right=span*w/h/2;
  camera.left=-camera.right;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,2400/Math.max(w,h)));
  renderer.setSize(w,h,false);
  buffer.setSize(canvas.width,canvas.height);
  outlines.setSize(canvas.width,canvas.height);
  borders.uniforms.pixelRatio.value=renderer.getPixelRatio();
  shader.uniforms.size.value.set(w,h);
  dirty=true;
}
new ResizeObserver(resize).observe(canvas);
resize();
await document.fonts.load('700 32px "Squaroll Mono"').catch(()=>{});
buildShelf(rack);
const eye=new Image();
eye.src='src/ciyouxing.svg';
await eye.decode().catch(()=>{});
const volumes=[
  {size:1.08, thickness:.59},
  {size:1, thickness:.53},
  {size:.98, thickness:.52},
  {size:1.05, thickness:.56},
  {size:1.07, thickness:.63, reader:'art_web/ciyouxing/index.html?shelf=1#index'}
];
const books=volumes.map(({size,thickness,reader},i)=>{
  const book=album(scene,i,eye);
  const x=i<2
    ? -2.83+volumes.slice(0,i).reduce((sum,v)=>sum+v.thickness,0)+thickness/2
    : 2.83-volumes.slice(i+1).reduce((sum,v)=>sum+v.thickness,0)-thickness/2;
  const point=new THREE.Vector3(x,(i<2?.19:-2.28)+size*height/2,.85-size*(width/2+.0225));
  const pose=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/2,0));

  return {...book,reader,point,size,thickness,pose,lift:0};
});
const front=new THREE.Quaternion().setFromEuler(new THREE.Euler(.065,0,0));
const mix=THREE.MathUtils.lerp;
const ease=t=>t*t*(3-2*t);
const segment=(v,a,b)=>ease(THREE.MathUtils.clamp((v-a)/(b-a),0,1));
let selected=-1, hover=-1, progress=0, page=0, animation=null;

function layout() {
  const pull=segment(progress,0,.68), open=segment(progress,.65,1);
  rack.position.z=-7*pull;
  rack.visible=pull<1;
  const scale=Math.min(camera.right*1.75/(2*width),camera.top*1.47/height);
  books.forEach(({root,hinges,binding,shade,point,size,thickness,pose,lift},i)=>{
    const active=selected===i;
    const t=active?segment(pull,.23,1):0;
    root.visible=active||rack.visible;
    root.position.copy(point);
    root.position.y+=lift*.14;
    root.position.z+=lift*.26;
    root.position.applyQuaternion(rack.quaternion);
    // Align the upright spine with the front edge of the angled shelf.
    root.position.y-=.068*size;
    if(!active) root.position.z+=rack.position.z;
    root.position.x=mix(root.position.x,open*width*scale/2,t);
    root.position.y=mix(root.position.y,0,t);
    if(active) root.position.z+=segment(pull,0,.36)*2;
    root.scale.setScalar(mix(size,scale,segment(t,.22,1)));
    root.scale.z=mix(thickness/.32,scale,t);
    root.quaternion.copy(pose).slerp(front,t);
    binding.visible=!active || open===0;
    shade.visible=false;
    // Each rigid leaf pivots at the gutter and joins the other stack in reverse depth order.
    hinges.forEach((hinge,j)=>{
      const turn=active ? (j===0?open:segment(page,j-1,j)) : 0;
      const z=.14-j*.04;
      hinge.rotation.y=-Math.PI*turn;
      const rise=Math.sin(Math.PI*turn);
      hinge.position.z=mix(z,-z,turn)+rise*.18;
      if(j>0 && j<=sheets){
        const faces=hinge.children[0].material;
        faces[4].color.setScalar(1-.42*rise);
        faces[5].color.setScalar(1-.42*rise);
        if(turn>0 && turn<1){
          const side=turn<.5?1:-1;
          shade.visible=true;
          shade.scale.x=.92-.68*rise;
          shade.position.set(-width/2+side*shade.scale.x*(width-.045)/2,0,side*z-.018);
          shade.material.opacity=.23*rise;
        }
      }
    });
  });
  renderer.setRenderTarget(buffer);
  renderer.render(scene,camera);
  const background=scene.background;
  scene.background=maskBackground;
  scene.overrideMaterial=borders;
  renderer.setRenderTarget(outlines);
  renderer.render(scene,camera);
  scene.overrideMaterial=null;
  scene.background=background;
  renderer.setRenderTarget(null);
  dirty=false;
}

function animate(duration,update,done){
  animation={start:performance.now(),duration,update,done};
}
const reader=document.querySelector('#reader');
const frameView=reader.querySelector('iframe');
function openReader(url){
  frameView.src=url;
  reader.showModal();
  frameView.onload=()=>{
    if(!reader.open) return;
    if(frameView.contentDocument?.querySelector('#return')){
      reader.classList.add('loaded');
      frameView.focus();
    }
  };
}
reader.querySelector('button').onclick=()=>reader.close();
reader.onclose=()=>{
  frameView.onload=null;
  frameView.removeAttribute('src');
  reader.classList.remove('loaded');
  requestAnimationFrame(frame);
  returnBook();
};
window.addEventListener('message',event=>{
  if(reader.open && event.source===frameView.contentWindow && event.origin===location.origin &&
     event.data==='ciyouxing:close') reader.close();
});
function select(index) {
  if(animation || index<0) return;
  selected=index;
  hover=-1;
  animate(1250,t=>progress=t,()=>{
    if(books[index].reader) return openReader(books[index].reader);
    close.hidden=false;
    status.textContent='画册已打开，左右翻页，Esc 放回书架';
  });
}
function returnBook(){
  if(animation || selected<0) return;
  close.hidden=true;
  const start=page;
  animate(1100+start*100,t=>{
    const f=start/(start+8);
    page=start ? start*(1-Math.min(1,t/f)) : 0;
    progress=1-Math.max(0,(t-f)/(1-f));
  },()=>{
    progress=page=0;
    selected=-1;
    canvas.focus({preventScroll:true});
    status.textContent='已放回书架';
  });
}
function flip(direction){
  if(animation) return;
  const from=page, to=from+direction;
  if(to<0 || to>sheets) return returnBook();
  animate(660,t=>page=mix(from,to,t),()=>{
    status.textContent='第 '+(page+1)+' / '+(sheets+1)+' 个跨页';
  });
}

function hit(event){
  const x=event.clientX/canvas.clientWidth*2-1;
  const y=1-event.clientY/canvas.clientHeight*2;
  ray.setFromCamera({x,y},camera);
  const [first]=ray.intersectObjects(books.map(book=>book.root).filter(root=>root.visible));
  if(!first) return -1;
  return books.findIndex(book=>book.root.getObjectById(first.object.id));
}
canvas.onpointermove=e=>{
  if(e.pointerType==='mouse' && selected<0 && !animation) hover=hit(e);
};
canvas.onpointerleave=()=>hover=-1;
canvas.onclick=e=>{
  if(animation) return;
  const id=hit(e);
  if(selected<0) select(id);
  else if(id===selected) flip(e.clientX<canvas.clientWidth/2?-1:1);
  else returnBook();
};
close.onclick=returnBook;
document.addEventListener('keydown',e=>{
  if(reader.open || animation || e.altKey || e.metaKey || e.ctrlKey) return;
  if(e.key==='Escape' && selected>=0) return returnBook();
  if(e.target!==canvas) return;
  const direction={ArrowRight:1,ArrowLeft:-1,ArrowUp:-2,ArrowDown:2}[e.key];
  if(direction){
    e.preventDefault();
    if(selected>=0) flip(Math.sign(direction));
    else {
      hover=hover<0?0:(hover+direction+books.length)%books.length;
      status.textContent=(hover<2?'painting ':'digital art ')+books[hover].title;
    }
  } else if(e.key==='Enter' || e.key===' '){
    e.preventDefault();
    if(selected>=0) flip(1);
    else select(Math.max(0,hover));
  }
});

let last=0, printed=-1;
function frame(now){
  if(reader.open) return;
  const dt=Math.min(60,now-last);
  last=now;
  if(animation){
    const t=THREE.MathUtils.clamp((now-animation.start)/animation.duration,0,1);
    animation.update(t);
    if(t===1){
      const {done}=animation;
      animation=null;
      done();
    }
    dirty=true;
  }
  books.forEach((book,i)=>{
    const target=hover===i?1:0;
    if(book.lift===target) return;
    book.lift=THREE.MathUtils.damp(book.lift,target,15,dt/1000);
    if(Math.abs(target-book.lift)<.002) book.lift=target;
    dirty=true;
  });
  const tick=Math.floor(now/83);
  if(dirty || printed!==tick){
    if(dirty) layout();
    if(printed!==tick) shader.uniforms.seed.value=Math.random();
    printed=tick;
    renderer.render(print,screen);
    if (!canvas.classList.contains('ready')) {
      canvas.classList.add('ready');
      window.dispatchEvent(new Event('shelf-ready'));
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

