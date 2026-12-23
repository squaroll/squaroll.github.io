const $ = s => document.querySelector(s);
const art = document.body.classList.contains('art');
const canvas = $('canvas');
const gl = canvas.getContext('webgl2',{alpha:true,antialias:art});
const params=art?[.45,.50]:[.68,.37];
let hovering=0,touchStrength=0;

let drag, yaw=0, pitch=0, mx=0, my=0;
let x=0,y=0,rx=0,ry=0,time=0,last=0;
let elapsed=0,scroll=0,offset=0;
const title=$('h1');
let letterSize=parseFloat(getComputedStyle(title).fontSize);
new ResizeObserver(()=>{letterSize=parseFloat(getComputedStyle(title).fontSize)}).observe(title);
const portals=[...document.querySelectorAll('.collections a')];
const galleries=[...document.querySelectorAll('.gallery')];
const projects=[...document.querySelectorAll('.lab article')];
const collections=$('.collections');
const reveal=$('#reveal');
const linkFocus=new Float32Array(2);
let current=-1,openAmount=0,stage=0,stageTarget=0,settle;
let revealed=false,unfold=0,hideTimer;

function showCollections(show){
  clearTimeout(hideTimer);
  hideTimer=null;
  if(show && current>=0)return;
  if(!show) collections.classList.remove("ready");
  revealed=show;
  $('.collections').inert=!show;
  reveal.setAttribute('aria-expanded',show);
  document.body.classList.toggle('revealed',show);
}

function galleryRoute(){
  const previous=current;
  current=galleries.findIndex(section=>'#'+section.id===location.hash);
  document.body.classList.toggle('exhibiting',current>=0);
  reveal.disabled=current>=0;
  showCollections(false);
  galleries.forEach((section,i)=>section.hidden=i!==current);
  if(current>=0) galleries[current].querySelector('h2').focus({preventScroll:true});
  else if(previous>=0) reveal.focus({preventScroll:true});
}
if(art){
  reveal.onpointerenter=e=>{
    if(e.pointerType==='mouse' && !drag) showCollections(true);
  };
  reveal.onclick=()=>showCollections(true);
  reveal.onkeydown=e=>{
    if(e.key==='Tab'&&!e.shiftKey)showCollections(true);
  };
  addEventListener('pointermove',e=>{
    if(!revealed||e.pointerType!=='mouse')return;
    if(e.target===reveal||e.target.closest('.collections')){
      clearTimeout(hideTimer);
      hideTimer=null;
    }else if(!hideTimer){
      hideTimer=setTimeout(()=>showCollections(false),440);
    }
  });
  addEventListener('pointerdown',e=>{
    if(revealed && !e.target.closest('#reveal,.collections'))showCollections(false);
  });
  addEventListener('focusin',e=>{
    if(revealed && !e.target.closest('#reveal,.collections'))showCollections(false);
  });
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && revealed){
      showCollections(false);
      reveal.focus({preventScroll:true});
    }
  });
  document.documentElement.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse' && !$('.collections').matches(':focus-within'))showCollections(false);
  });
  addEventListener('hashchange',galleryRoute);
  galleryRoute();
}

function advance(delta){
  scroll+=delta;
  if(!projects.length)return;
  stageTarget=Math.max(0,Math.min(projects.length,stageTarget+delta*2));
  clearTimeout(settle);
  settle=setTimeout(()=>stageTarget=Math.round(stageTarget),160);
}
addEventListener('keydown',e=>{
  if(e.key==='Escape' && !e.target.closest('.terminal-disclosure') && current>=0 && $('.terminal-links').hidden) location.hash='art';
  if(!projects.length||e.altKey||e.metaKey||e.ctrlKey)return;
  if(['ArrowDown','PageDown'].includes(e.key))advance(.5);
  if(['ArrowUp','PageUp'].includes(e.key))advance(-.5);
});
function titleScatter(){
  return Math.max(0,1-elapsed/1.45,Math.min(1,stage));
}
function animateScene(ease,dt){
  touchStrength+=(hovering-touchStrength)*ease;
  if(art){
    unfold=Math.max(0,Math.min(1,unfold+dt*(revealed ? .60 : -1.07)));
    collections.classList.toggle('ready',revealed && unfold>.66);
    openAmount+=((current>=0?1:0)-openAmount)*ease;
    portals.forEach((link,i)=>{
      const active=revealed && link.matches(':hover,:focus-visible');
      linkFocus[i]+=((active?1:0)-linkFocus[i])*ease;
    });
    return;
  }
  stage+=(stageTarget-stage)*ease;
  const scatter=titleScatter();
  if(!titleReady) title.style.setProperty('--ink',Math.max(0,1-scatter*2.6)*.48);
  projects.forEach((article,i)=>{
    const distance=i+1-stage;
    article.hidden=Math.abs(distance)>=.98;
    article.inert=Math.abs(distance)>.5;
    article.style.opacity=Math.max(0,1-Math.abs(distance)*1.9);
    article.style.transform='translateY('+distance*38+'vh)';
  });
}

window.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  e.preventDefault();
  const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*[1,32,innerHeight][e.deltaMode];
  advance(delta/innerHeight);
},{passive:false});
canvas.onpointerdown=e=>{
  e.currentTarget.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'};
};
canvas.onpointermove=e=>{
  hovering=1;
  mx=e.clientX/innerWidth-.5;
  my=e.clientY/innerHeight-.5;
  if(!drag)return;
  yaw+=(e.clientX-drag.x)/innerWidth;
  const dy=(e.clientY-drag.y)/innerHeight;
  if(drag.touch) advance(-dy);
  else pitch+=dy;
  drag.x=e.clientX;
  drag.y=e.clientY;
};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onpointerleave=()=>{hovering=0; if(!art) mx=my=0};

if(art){
  reveal.onpointerdown=canvas.onpointerdown;
  reveal.onpointermove=canvas.onpointermove;
  reveal.onlostpointercapture=canvas.onlostpointercapture;
}

const common=`#version 300 es
precision highp float;
uniform vec3 w;
uniform vec2 size,mouse,param,turn;
uniform float t,count,dpr;
`;

// A single triangle covers the viewport, including ultrawide and portrait screens.
const screen=common+`
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0,1);
}`;
const clouds=common+`
uniform sampler2D noiseMap;
out vec4 color;
float mist(vec2 p){
  float sum=0.,gain=.55;
  for(int i=0;i<5;i++){
    sum+=gain*(texture(noiseMap,p/256.).r-.5);
    p=mat2(1.62,1.24,-1.24,1.62)*p+vec2(1.2,t*.054);
    gain*=.49;
  }
  return sum;
}
uniform sampler2D word;
uniform float exhibit,letterSize;
uniform float unfold;
uniform vec2 linkFocus;
uniform sampler2D labels;
void main(){
  vec2 uv=gl_FragCoord.xy/size;
  vec2 ratio=size/min(size.x,size.y);
  vec2 p=(uv-.5)*ratio;
  // Far layers barely shift. The foreground tracks the pointer with more depth.
  vec2 parallax=mouse*.042;
  float clock=t;
  vec2 drift=p-turn*.38-parallax*.35;
  vec2 flow=vec2(mist(drift*1.5+clock),mist(drift*1.6-clock+5.));
  vec2 q=p-.12*sin(turn)-parallax+flow*(.55+.6*param.x);
  float veil=mist(2.3*q+vec2(-clock,clock*.6));
  float haze=mist((q-parallax*.5)*3.4+vec2(clock,13.));
  float a=q.y-.28*q.x+.53*veil+.12*sin(4.*q.x-clock);
  float b=q.y+.44*q.x+.45*haze-.16*cos(q.x*3.+clock);
  float c=length(q+vec2(.22,.15))+.38*veil-.55;
  float f=.68*a+.20*b+.12*c;
  vec3 cool=mat3(vec3(.23,.33,1.),vec3(.015,.63,.71),vec3(.47,.18,.89))*w;
  vec3 warm=mat3(vec3(1.,.36,.54),vec3(1.,.57,.21),vec3(.99,.24,.67))*w;
  vec3 sky=mat3(vec3(.41,.91,1.),vec3(.68,1.,.65),vec3(.44,.74,1.))*w;
  vec3 light=vec3(1.,.93,.82);
  vec3 col=mix(cool,sky,smoothstep(.01,.54,f+.32*haze));
  col=mix(col,warm,smoothstep(-.08,.24,-f+.14*veil));
  col=mix(col,light,smoothstep(.21,.58,-f-.22*haze));
  // Backlit layers with diffuse edges and fine frosted grain.
  float fold=f+.14*sin(5.*q.x+clock)+.23*haze;
  col=mix(col,light,.61*exp(-abs(fold)*9.));
  col=mix(col,mix(sky,vec3(1.),.58),.56*smoothstep(.02,.15,veil-f*.45));
  col+=.105*exp(-abs(fold+.055)*85.)+.08*haze;
  col=mix(col,vec3(.99,.96,1.),exhibit*.45);
  // Only the lettering is advected. The cloud field above is left untouched.
  vec2 st=(uv-.5)*size/letterSize*vec2(1.,-1.);
  if(abs(st.x)<1.75 && abs(st.y)<1.32 && exhibit<.999){
    float split=smoothstep(0.,.95,unfold);
    vec2 wind=flow*.072+vec2(haze,veil)*.085;
    wind.y+=.018*sin(st.x*6.-clock*4.);
    vec2 paper=st+wind;
    // Backtrace an expanding sheet of pigment. The same noise that folds
    // the clouds pulls some portions ahead while neighbouring folds cling.
    float radius=length(paper);
    // A broad horizontal transition keeps the narrow middle stem intact.
    vec2 direction=vec2(tanh(paper.x*1.85),tanh(paper.y*6.));
    direction/=max(1.,length(direction));
    float strand=mist(paper*2.6+flow*.7-clock*.25);
    float drag=clamp(.89+strand*.52+veil*.36,.55,1.25);
    float travel=split*drag;
    // Move the contours out without magnifying the strokes.
    vec2 torn=paper-direction*travel*vec2(.61,.46);
    torn.x+=.65*travel*paper.x*exp(-6.*paper.x*paper.x);
    torn+=travel*(flow*.34+vec2(veil,haze)*.26);
    float opening=smoothstep(-.03,.12,radius-travel*.62+.11*strand);
    vec2 glyph=torn/vec2(2.,1.25)+.5;
    float cloud=textureLod(word,glyph,5.15).a;
    float misty=textureLod(word,glyph,5.95).a;
    float soft=textureLod(word,glyph+vec2(veil,haze)*.033,4.2).a;
    float ink=.52*cloud+.23*misty+.25*soft;
    // Compensate for tangential stretching nearest the centre of the r.
    float pull=travel/max(radius,.16);
    float thinning=smoothstep(.08,.86,pull);
    ink*=1.-thinning*smoothstep(.06,.44,split)*(.48+.25*strand);
    float edge=ink+ink*(1.-ink)*(.75*veil+.54*haze);
    float rim=exp(-abs(edge-.42)*8.)+.48*exp(-abs(edge-.18)*19.);
    vec3 pigment=mix(cool,warm,smoothstep(-.19,.26,veil-.38*st.y+.21*sin(clock*2.+st.x*4.)));
    pigment=mix(pigment,sky,.23+.18*sin(clock*2.+st.x*6.+haze));
    float lightness=dot(col,vec3(.213,.715,.072));
    pigment=mix(pigment,light,.28*(1.-smoothstep(.32,.7,lightness)));
    vec3 vapor=mix(col,pigment,.82*ink+.13*misty);
    vapor=mix(vapor,light,rim*.53+.18*misty);
    float dissolve=smoothstep(.39,1.,unfold+.24*strand+.16*veil);
    float fade=(1.-smoothstep(.76,.98,unfold))*(1.-dissolve*split);
    float margin=1.-smoothstep(1.05,1.30,max(abs(st.y),abs(st.x)*.74));
    float visibility=(1.-exhibit)*fade*margin*mix(1.,opening,smoothstep(.0,.20,split));
    col=mix(col,vapor,smoothstep(.0,.12,ink)*visibility);

    // Both labels share the cloud palette. Broad mip levels diffuse light
    // inside each stroke before the highlight reaches its centre.
    float appear=smoothstep(.48,.92,unfold)*(1.-exhibit);
    if(appear>0. && abs(st.x)<1. && abs(st.y)<.46){
      float row=step(0.,st.y);
      float focus=mix(linkFocus.x,linkFocus.y,row);
      vec2 local=st/.32;
      local.y-=(row-.5)*1.32;
      float sway=sin(5.*local.x-clock*8.+row*2.);
      local.y+=(.048*sway+.055*veil+.018*sin(12.*local.x+clock*6.))*(1.-focus*.83);
      local.x+=.018*sin(7.*local.y+clock*4.);
      vec2 coord=vec2(local.x/6.+.5,(clamp(local.y/1.5,-.49,.49)+.5+row)*.5);
      float mask=textureLod(labels,coord,2.65).a;
      float body=textureLod(labels,coord,3.55).a;
      float fog=textureLod(labels,coord,5.2).a;
      float coverage=.48*mask+.37*body+.15*fog;
      float border=exp(-abs(coverage-.39)*7.)+.38*exp(-abs(coverage-.19)*14.);
      float bloom=smoothstep(.0,1.,focus*1.5-.5*body);
      vec3 dye=mix(cool,warm,smoothstep(-.34,.34,veil-.32*st.y+.19*sin(clock*2.+st.x*4.)));
      dye=mix(dye,sky,.25+.12*sin(clock*2.+st.x*6.+haze));
      dye=mix(dye,light,.28*(1.-smoothstep(.32,.7,lightness)));
      vec3 lit=mix(col,dye,.81*coverage+.13*fog);
      lit=mix(lit,light,.46*border+.14*fog);
      lit=mix(lit,mix(light,sky,.19),bloom*coverage*.84);
      col=mix(col,lit,appear*smoothstep(.0,.12,coverage));
      col+=appear*focus*fog*.115*light;
    }
  }
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  color=vec4(col+(grain-.5)*.082,1.);
}`;
function noiseTexture(){
  const values=new Uint8Array(256*256);
  let seed=83;
  for(let i=0;i<values.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    values[i]=seed>>>24;
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,values);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
}
const count=innerWidth<700?65536:196608;
// Sample a font mask on the GPU to assemble the title from the wave.
const titleCols=360,titleRows=240;
let titleReady=false;
function linkTexture(program){
  gl.uniform1i(gl.getUniformLocation(program,'labels'),2);
  const texture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const font='400 256px Mist';
  document.fonts.load(font,'painting digital art').then(()=>{
    const sheet=document.createElement('canvas');
    sheet.width=1536;
    sheet.height=768;
    const ctx=sheet.getContext('2d');
    ctx.font=font;
    portals.forEach((link,i)=>{
      const text=link.textContent;
      const b=ctx.measureText(text);
      ctx.fillText(text,(sheet.width+b.actualBoundingBoxLeft-b.actualBoundingBoxRight)/2,
        192+i*384+(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2);
    });
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);
    gl.generateMipmap(gl.TEXTURE_2D);
    document.body.classList.add('labels-drawn');
  });
}
function titleTexture(program){
  gl.uniform1i(gl.getUniformLocation(program,'word'),1);
  gl.activeTexture(gl.TEXTURE1);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const font='400 768px '+getComputedStyle(title).fontFamily;
  const text=title.textContent;
  document.fonts.load(font,text).then(()=>{
    const bitmap=document.createElement('canvas');
    bitmap.width=art?1536:1382;
    bitmap.height=art?960:922;
    const ctx=bitmap.getContext('2d');
    ctx.font=font;
    const b=ctx.measureText(text);
    ctx.fillText(text,(bitmap.width+b.actualBoundingBoxLeft-b.actualBoundingBoxRight)/2,
      (bitmap.height+b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    document.body.classList.add('immersive');
    titleReady=true;
  });
}
const particles=common+`
uniform sampler2D word;
uniform float scatter,letterSize,touchStrength;
out vec4 tint;
float hash(float v){
  uint x=uint(v)*747796405u+2891336453u;
  x=((x>>((x>>28u)+4u))^x)*277803737u;
  return float((x>>22u)^x)/4294967296.;
}
void main(){
  float i=float(gl_VertexID),seed=hash(i),rand=hash(i+155.);
  if(i>=count){
    // Each row travels through the glyph mask at its own speed.
    float j=i-count,row=floor(j/360.);
    float speed=.065+.045*hash(row)+.017*sin(row*.21);
    vec2 uv=vec2(fract((mod(j,360.)+seed)/360.+t*speed+hash(row)+turn.x*.13),
                 (row+.5)/240.);
    float grain=hash(i+370.);
    float edge=textureLod(word,uv,5.4).a;
    float ink=textureLod(word,uv,2.9).a;
    float density=mix(ink,edge,.27);
    if(density<.025){
      gl_Position=vec4(-2.,0.,0.,1.);
      gl_PointSize=1.;
      return;
    }

    vec2 local=(uv-.5)*vec2(1.8,-1.2);
    float current=local.x*6.5-t*1.24-turn.x*2.;
    float swell=sin(current+local.y*2.6)+.44*sin(1.73*current-local.y*4.);
    float crest=.62+.31*cos(local.y*53.+swell*3.5+sin(8.*local.x+local.y*9.-t)+t*1.6+turn.y);
    float pulse=pow(.5+.5*sin(current+local.y*4.),4.);
    float loose=pow(grain,8.)*(.2+.8*pulse)+(.25+.55*pulse)*(1.-edge);
    vec2 delta=local-mouse*size/letterSize;
    float wake=touchStrength*exp(-dot(delta,delta)*24.);
    local+=wake*(delta*.36+vec2(-delta.y,delta.x)*.27);
    local.y+=.021*swell+.006*sin(current*2.+uv.y*14.);
    local.x+=.012*cos(current*.7-local.y*6.);
    local+=vec2(seed-.5,rand-.5)*(.008+loose*.19+wake*.055);
    local.x+=loose*.089-.008;
    vec2 p=local*2.*letterSize/size;
    float dissolve=smoothstep(.0,1.,scatter*(1.1+seed*.7));
    p.x+=(seed-.5)*2.7*dissolve;
    p.y=mix(p.y,.5*sin(p.x*6.-t+rand)+.27*cos(seed*5.+t),dissolve);
    gl_Position=vec4(p,0.,1.);

    vec3 ice=mix(vec3(.15,.44,.96),vec3(.8,.95,1.),crest);
    float ember=smoothstep(.65,.96,pulse)*smoothstep(.32,.89,hash(row));
    vec3 color=mix(ice,vec3(1.,.28,.055),ember);
    gl_PointSize=max(dpr*1.17,letterSize/130.)*(.85+.78*seed+.21*crest);
    tint=vec4(color,density*(.37+.46*crest+.19*pulse)*(.49+rand)*(1.-scatter));
    return;
  }
  float cols=count/256.;
  float u=mod(i,cols)/cols, v=floor(i/cols)/256.;
  float z=fract(v+t*.008);
  float aspect=size.x/size.y;
  float X=(u-.5)*2.55;
  // All wave terms share the same travelling coordinate.
  float s=X*min(aspect,1.8)+.45-turn.x-t*.068;
  float d=z*6.+turn.y;
  float phase=1.+.12*sin(t*.31);
  float wave=sin(s*3.+phase+d*.63)+cos(s*2.-phase*1.7+param.y*5.+d*.4);
  float signal=wave*(.22+.32*param.x)+.38*cos(d*2.+s*2.+phase)+.16*sin(d*6.);
  vec2 p=vec2(X,signal);
  float dust=step(.95,seed);
  p=mix(p,vec2(u*2.-1.,z*2.-1.),dust);
  p+=(vec2(seed,rand)-.5)*.005;
  vec2 diff=p-2.*mouse;
  float dist=length(diff*vec2(aspect,1.));
  float impulse=exp(-dist*dist*5.);
  p+=diff*impulse*(.55+.18*sin(17.*dist-t*3.));
  gl_Position=vec4(p,0,1);
  float ridge=sin(s*2.7+d*.63-phase)+.55*cos(s*4.-d+phase)+.32*sin(7.*s+d*2.);
  float crest=.5+.5*cos(d*9.+ridge*2.-phase);
  float glow=pow(crest,6.);
  float hot=smoothstep(.53,1.26,wave);
  vec3 col=mix(vec3(.10,.38,1.),vec3(.67,.93,1.),crest);
  col=mix(col,vec3(1.,.21,.035),hot);
  float fade=smoothstep(0.,.12,z)*(1.-smoothstep(.88,1.,z));
  float light=(.14+.44*glow+.23*hot+.58*impulse)*(.45+rand)*fade;
  gl_PointSize=clamp(size.x/cols,1.55*dpr,3.*dpr)*(.65+z+rand*.55+glow*.43);
  // Reduce glare where the background crests cross the lettering.
  vec2 region=p*size/letterSize/vec2(1.68,1.12);
  float behind=1.-smoothstep(.54,1.36,length(region));
  tint=vec4(col,mix(light,.35*rand*fade,dust)*(1.-.8*behind*(1.-scatter)));

}`;
const glow=common+`
in vec4 tint;
out vec4 color;
void main(){
  vec2 d=gl_PointCoord-.5;
  color=vec4(tint.rgb,tint.a*exp(-16.*dot(d,d)));
}`;

function renderer(){
  const program=gl.createProgram();
  function compile(type,source){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  compile(gl.VERTEX_SHADER,art?screen:particles);
  compile(gl.FRAGMENT_SHADER,art?clouds:glow);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=Object.fromEntries('w size mouse param turn t count dpr exhibit letterSize scatter touchStrength unfold linkFocus'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]));
  let draw;
  if(art){noiseTexture();linkTexture(program);draw=()=>gl.drawArrays(gl.TRIANGLES,0,3)}
  else{

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
    draw=()=>gl.drawArrays(gl.POINTS,0,count+(titleReady?titleCols*titleRows:0));
  }
  titleTexture(program);
  return (weights,params,dpr)=>{
    const {width,height}=canvas;
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc.letterSize,letterSize*dpr);
    if(art){
      gl.uniform1f(loc.exhibit,openAmount);
    }else{
      gl.uniform1f(loc.scatter,titleScatter());
    }
    gl.uniform1f(loc.touchStrength,touchStrength);
    gl.uniform1f(loc.unfold,unfold);
    gl.uniform2fv(loc.linkFocus,linkFocus);
    gl.uniform3fv(loc.w,weights);
    gl.uniform2fv(loc.param,params);
    gl.uniform2f(loc.size,width,height);

    gl.uniform2f(loc.turn,art?rx:rx*2+offset,art?-ry:ry*2);
    gl.uniform2f(loc.mouse,x,-y);
    gl.uniform1f(loc.t,time);

    gl.uniform1f(loc.count,count);
    gl.uniform1f(loc.dpr,dpr);
    draw();
  };
}

function fallback(){
  const ctx=canvas.getContext('2d');
  return (w,p)=>{
    const {width,height}=canvas;
    ctx.clearRect(0,0,width,height);
    for(let i=0;i<(art?15:6500);i++){
      const a=i*2.4+rx+time*2;
      const u=(.5+.67*Math.cos(a*.73)+x*.04)*width;
      const v=(.5+(.32+.37*p[0])*Math.sin(a+ry+u/width*5)+y*.04)*height;
      const hue=210+130*Math.sin(i+w[2]*2+w[1]*4);
      if(art){
        const g=ctx.createRadialGradient(u,v,0,u,v,width*.85);
        g.addColorStop(0,'hsla('+hue+',95%,72%,.75)');
        g.addColorStop(1,'transparent');
        ctx.fillStyle=g;
        ctx.fillRect(0,0,width,height);
      }else{
        const z=i/6500;
        const X=(i*.618034)%1;
        const s=(2*X-1)*Math.min(width/height,1.8)-time*.068-offset-rx*2;
        const wave=Math.sin(3*s+z*5)+Math.cos(2*s+z*2+p[1]*5);
        ctx.fillStyle=wave>.8?'#ff6927':'#7cbcff';
        ctx.fillRect(X*width,(.5-wave*(.1+.1*p[0])+.12*Math.sin(z*18+ry))*height,2,2);
      }
    }
  };
}
let render=gl?renderer():fallback();
function frame(now){
  const dt=Math.min(.06,(now-last)/1000);
  last=now;

  const ease=1-Math.exp(-dt*6);
  const follow=1-Math.exp(-dt*(art?2.6:9));
  x+=((art&&!hovering?0:mx)-x)*follow;
  y+=((art&&!hovering?0:my)-y)*follow;
  rx+=(yaw-rx)*ease;ry+=(pitch-ry)*ease;
  offset+=(scroll-offset)*ease;
  elapsed+=dt;
  animateScene(ease,dt);
  // Cycle independently of cloud speed, allowing smooth colour scrubbing.
  const angle=elapsed*Math.PI/45+offset*1.5;
  const blend=[0,1,2].map(i=>(1+Math.cos(angle-i*2*Math.PI/3))**3);
  const sum=blend[0]+blend[1]+blend[2];
  const w=blend.map(value=>value/sum);
  time+=dt*(art ? .045+.12*params[1] : 1);
  const dpr=Math.min(devicePixelRatio,2,Math.sqrt(3200000/(innerWidth*innerHeight)));
  const width=Math.round(innerWidth*dpr),height=Math.round(innerHeight*dpr);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  render(w,params,dpr);
  requestAnimationFrame(frame);
}
canvas.onwebglcontextlost=e=>e.preventDefault();
canvas.onwebglcontextrestored=()=>{render=renderer()};
requestAnimationFrame(frame);
