import * as THREE from './vendor/three.art.min.js';

const black = '#101010', white = '#fffefa';
const random = Math.random;
const tau = 2 * Math.PI;

// Draw the line twice with independent pressure and small deviations.
function ink(c, x, y, u, v, weight = 4, shake = 2) {
  const n = Math.ceil(Math.hypot(u-x, v-y) / 28);
  for (let pass = 0; pass < 2; pass++) {
    c.beginPath();
    c.lineWidth = weight * (pass ? .45 : 1);
    for (let i = 0; i <= n; i++) {
      c.lineTo(x + (u-x)*i/n + (random()-.5)*shake*2, y + (v-y)*i/n + (random()-.5)*shake*2);
    }
    c.stroke();
  }
}

function oval(c, x, y, a, b, angle = 0, fill = true) {
  c.beginPath();
  c.ellipse(x,y,a,b,angle,0,tau);
  if (fill) c.fill();
  else c.stroke();
}

function hatch(c, w, h) {
  for (let x = -h; x < w; x += 11 + random()*7) {
    ink(c, x, h, x+h*.65, 0, 1.6, 2);
  }
}

function texture(w, h, color, draw, border = 6) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(8, Math.round(w*300));
  canvas.height = Math.max(8, Math.round(h*300));
  const c = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  c.fillStyle = color;
  c.fillRect(0,0,W,H);
  c.fillStyle = c.strokeStyle = black;
  c.save();
  draw?.(c,W,H);
  c.restore();
  if (border) {
    for (const x of [3,W-3]) ink(c,x,0,x,H,border,3);
    for (const y of [3,H-3]) ink(c,0,y,W,y,border,3);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshBasicMaterial({map});
}

function box(parent, w,h,d, x,y,z, materials) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), materials);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

export function buildShelf(parent) {
  const plain = new THREE.MeshBasicMaterial({color: white});
  function board(w,h,d,x,y,label) {
    const front = texture(w,h,white,(c,W,H) => {
      if (label) {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = 'bold 63px "Squaroll Mono", monospace';
        c.shadowColor = '#aaa';
        c.shadowOffsetY = 3;
        c.fillText(label,W/2,H/2-2);
      }
      for (const end of [0,W]) {
        c.save();
        c.translate(end,0);
        if (end) c.scale(-1,1);
        for (let i=0;i<8;i++) ink(c,i*11,H,i*11+random()*36,H-random()*28,2);
        if (w > h) {
          c.lineWidth=4;
          oval(c,44,H/2,9,9,0,false);
          ink(c,38,H/2+6,50,H/2-6,3);
          ink(c,110,13,180+random()*180,13,1.7);
        }
        c.restore();
      }
    },8);
    const side = texture(d,h,'#dededb',hatch);
    const top = texture(w,d,white,(c,W,H)=>{
      for(let x=0;x<W;x+=18) ink(c,x,0,x+38,random()*60,2);
    });
    box(parent,w,h,d,x,y,0,[side,side,top,plain,front,plain]);
  }
  board(6.1,.18,1.78,0,2.56);
  board(6.1,.34,1.78,0,.02,'painting');
  board(6.1,.34,1.78,0,-2.45,'digital art');
  for(const x of [-2.94,2.94]) {
    board(.22,2.28,1.78,x,1.33);
    board(.22,2.13,1.78,x,-1.215);
  }
}

function illustration(c, id) {
  c.lineWidth=5;
  if (id === 0) {
    // A cut-paper flower with two brush leaves.
    ink(c,3,20,-28,190,9,4);
    oval(c,-46,106,57,18,.65);
    oval(c,34,80,53,17,-.71);
    for(let i=0;i<9;i++){
      const a=i*tau/9;
      oval(c,Math.cos(a)*64,-48+Math.sin(a)*64,60+random()*12,30,a);
    }
    c.fillStyle=white;
    oval(c,0,-48,34,33);
    for(let i=0;i<24;i++) {
      c.fillStyle=black;
      const a=random()*tau, r=random()*26;
      oval(c,r*Math.cos(a),-48+r*Math.sin(a),2,3);
    }
  } else if (id === 1) {
    // Moon and layered ridgelines.
    oval(c,42,-68,80,80);
    for(let j=0;j<3;j++){
      c.fillStyle=j%2?black:white;
      c.beginPath();
      c.moveTo(-200,190);
      for(let i=-200;i<=200;i+=5) c.lineTo(i,28+j*55+Math.sin(i*.019+j*4)*46+Math.sin(i*.06)*8+random()*9);
      c.lineTo(200,190);
      c.fill();
    }
    c.fillStyle=white;
    for(let i=0;i<48;i++) oval(c,random()*350-175,-185+random()*133,2,2);
  } else if (id === 2) {
    c.rotate(-.55);
    c.lineWidth=3.4;
    for(let i=0;i<44;i++){
      const a=i*tau/44;
      oval(c,Math.cos(a)*110,Math.sin(a)*65,60,48,a,false);
    }
  } else {
    const rows=['00100000100','00010001000','00111111100','01111111110','11100100111','11111111111','10111111101','10100000101','00011011000'];
    rows.forEach((row,j)=>[...row].forEach((p,i)=>{
      if(p==='1') c.fillRect((i-5.5)*24,(j-4.5)*24,25,25);
    }));
    for (const [x,y] of [[-135,-143],[96,144],[143,-93]]) {
      c.fillRect(x-18,y-5,36,10);
      c.fillRect(x-5,y-18,10,36);
    }
  }
}

export const width = 1.5, height = 1.86, sheets = 6;
export function album(parent,id,eye) {
  const root = new THREE.Group();
  parent.add(root);
  const number=id===4?'03':'0'+(id%2+1);
  const dark = id===1 || id===2;
  const paper = dark ? black : white;
  const pen = dark ? white : black;
  const cover = texture(width,height,paper,(c,W,H)=>{
    c.strokeStyle=c.fillStyle=pen;
    for (const x of [11,40,W-10]) ink(c,x,8,x,H-8,4);
    for (const y of [10,H-10]) ink(c,10,y,W-10,y,4);
    if(id===4){
      c.textAlign='center';
      c.font='bold 80px sans-serif';
      c.fillText('词有形',W/2+15,142);
      c.font='bold 26px sans-serif';
      c.fillText('网页视觉词典',W/2+15,204);
      if(eye.naturalWidth) c.drawImage(eye,76,245,326,210);
      return;
    }
    c.font='bold 32px "Squaroll Mono", monospace';
    c.fillText(number,65,60);
    ink(c,64,74,W-34,74,3);
    ink(c,64,H-62,W-34,H-62,3);
    for(let x=W-107;x<W-32;x+=7) ink(c,x,H-50,x,H-28,random()*5,1);
    c.translate(W/2+17,H/2+6);
    illustration(c,id);
  });
  const back = texture(width,height,paper);
  const edge = new THREE.MeshBasicMaterial({color: black});
  const inside = texture(width,height,'#f2f1eb',null,4);
  const leaf = texture(width-.045,height-.08,white,(c,W,H)=>{
    const shadow=c.createLinearGradient(0,0,50,0);
    shadow.addColorStop(0,'#cccac4');
    shadow.addColorStop(1,'#fffefa');
    c.fillStyle=shadow;
    c.fillRect(0,0,50,H);
  },2);
  const reverse = leaf.clone();
  reverse.map = leaf.map.clone();
  reverse.map.repeat.x = -1;
  reverse.map.offset.x = 1;
  const cut = new THREE.MeshBasicMaterial({color:0xdeddd8});
  const title=['flora','luna','torus','pixel','词有形'][id];
  const spine = texture(.55,height,paper,(c,W,H)=>{
    c.fillStyle=c.strokeStyle=pen;
    for (const x of [10,W-10]) ink(c,x,8,x,H-8,4);
    for (const y of [10,126,H-92,H-11]) ink(c,9,y,W-9,y,5);
    c.save();
    c.translate(W/2,68);
    if(id===4){
      if(eye.naturalWidth) c.drawImage(eye,-62,-40,124,80);
    } else {
      c.scale(.26,.26);
      illustration(c,id);
    }
    c.restore();
    c.textAlign='center';
    c.font='bold 50px "Squaroll Mono", monospace';
    c.fillText(number,W/2,H-34);
    if(id===4){
      c.font='bold 82px sans-serif';
      c.textBaseline='middle';
      [...title].forEach((char,i)=>c.fillText(char,W/2,194+i*105));
      return;
    }
    c.translate(W/2,(H+34)/2);
    c.rotate(Math.PI/2);
    c.font='bold 88px "Squaroll Mono", monospace';
    c.fillText(title,0,30);
  });
  const binding=box(root,.045,height,.32,-width/2,0,0,[edge,spine,edge,edge,edge,edge]);
  const hinges=[];
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(width-.045,height-.08),
    new THREE.MeshBasicMaterial({color:0x171715,transparent:true,depthWrite:false})
  );
  root.add(shade);
  shade.visible=false;
  for(let i=0;i<sheets+2;i++) {
    const hinge=new THREE.Group();
    root.add(hinge);
    hinges.push(hinge);
    hinge.position.set(-width/2,0,.14-i*.04);
    if(i===0 || i===sheets+1){
      box(hinge,width,height,.038,width/2,0,0,[edge,edge,edge,edge,i?inside:cover,i?back:inside]);
    } else {
      box(hinge,width-.045,height-.08,.038,(width-.045)/2,0,0,
        [cut,cut,cut,cut,leaf.clone(),reverse.clone()]);
    }
  }
  return {root,hinges,binding,shade,title};
}

