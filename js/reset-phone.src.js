/* Ester phone animation — readable source of js/reset-phone.js (used by reset-phone.html).
   It is bundled into a plain script so the page also works when opened straight from the folder (file://),
   where browsers block ES modules. After editing, rebuild (needs Node):
   npm i --no-save three@0.170.0 esbuild && npx esbuild js/reset-phone.src.js --bundle --format=iife --minify --legal-comments=inline --outfile=js/reset-phone.js */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
{
const W=960,H=1200,canvas=document.getElementById('gl'),S=window.ESTER_STAGE;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
r.setClearColor(0x000000,0);
// The canvas fills the whole frame; the camera is shifted so the stage lands where reset.html put it.
const cam=new THREE.PerspectiveCamera(30,W/H,.1,100);cam.position.set(0,0,10);
let iw=1,ih=1,sc=1;
function res(){iw=Math.max(1,innerWidth);ih=Math.max(1,innerHeight);sc=S.w/W;
 // retina sharpness, but keep a very large frame to about 6 million pixels
 r.setPixelRatio(Math.max(.5,Math.min(2,devicePixelRatio||1,Math.sqrt(6e6/(iw*ih)))));r.setSize(iw,ih,false);
 cam.setViewOffset(S.w,S.w*H/W,-S.x,-S.y,iw,ih);cam.updateProjectionMatrix()}
res();addEventListener('resize',res);addEventListener('esterstage',res);
r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.42;

const key=new THREE.DirectionalLight(0xfff3e8,2.9);key.position.set(-3,5,6);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});key.shadow.bias=-.0004;key.shadow.normalBias=.03;
scene.add(key,new THREE.HemisphereLight(0xfff1e4,0x7a3420,.55));
const rim=new THREE.DirectionalLight(0xff9a62,1.3);rim.position.set(4,-1.5,-4);scene.add(rim);

// crinkled clay surface
const tc=document.createElement('canvas');tc.width=tc.height=512;const g=tc.getContext('2d');
g.fillStyle='#808080';g.fillRect(0,0,512,512);
const blob=(x,y,rr,v,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,`rgba(${v},${v},${v},${a})`);gr.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)};
for(let i=0;i<900;i++)blob(Math.random()*512,Math.random()*512,10+Math.random()*24,Math.random()<.5?0:255,.06);
for(let i=0;i<5200;i++)blob(Math.random()*512,Math.random()*512,2+Math.random()*7,Math.random()<.5?0:255,.11);
g.lineCap='round';
for(let i=0;i<700;i++){const x=Math.random()*512,y=Math.random()*512,a=Math.random()*Math.PI,l=4+Math.random()*16,dk=Math.random()<.6;
 g.strokeStyle=dk?'rgba(0,0,0,.13)':'rgba(255,255,255,.1)';g.lineWidth=.8+Math.random()*1.6;g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo(x+Math.cos(a+.6)*l*.6,y+Math.sin(a+.6)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
const im=g.getImageData(0,0,512,512);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-.5)*22;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}g.putImageData(im,0,0);
const tex=new THREE.CanvasTexture(tc);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1/190,1/190);
const mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5,metalness:0,bumpMap:tex,bumpScale:1.7});
function paint(geo,stops){
 geo.computeBoundingBox();const bb=geo.boundingBox,pos=geo.attributes.position,col=new Float32Array(pos.count*3);
 const cs=stops.map(([t,h])=>[t,new THREE.Color(h)]),c=new THREE.Color();
 for(let i=0;i<pos.count;i++){const t=(pos.getY(i)-bb.min.y)/(bb.max.y-bb.min.y||1);
  let k=0;while(k<cs.length-2&&t>cs[k+1][0])k++;const [t0,c0]=cs[k],[t1,c1]=cs[k+1];
  c.copy(c0).lerp(c1,Math.min(1,Math.max(0,(t-t0)/(t1-t0))));col.set([c.r,c.g,c.b],i*3)}
 geo.setAttribute('color',new THREE.BufferAttribute(col,3));return geo;
}
const HEAD=[[0,'#5e3529'],[.25,'#83502f'],[.5,'#ad6c3e'],[.75,'#c9936a'],[1,'#d8b293']];
const LEG=[[0,'#4f2e26'],[.55,'#80502f'],[1,'#a06c45']];
const BALL=[[0,'#2e1712'],[.5,'#93603d'],[1,'#dcc0a8']];
const SC=1/210,D=165;
const ex={depth:D,bevelEnabled:true,bevelThickness:6,bevelSize:6,bevelSegments:4,curveSegments:28};
function rr(s,x,y,w,h,r){s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y)}
function mesh(shape,cx,cy,stops){const geo=new THREE.ExtrudeGeometry(shape,ex);geo.translate(-cx,-cy,-D/2);paint(geo,stops);
 const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.scale.set(SC,SC,SC*1.3);return m}
const b=6,hs=new THREE.Shape();
hs.moveTo(12+b,b);hs.lineTo(248-b,b);hs.lineTo(312-b,60);hs.quadraticCurveTo(318-b,66,317-b,76);
hs.lineTo(292-b,222);hs.quadraticCurveTo(286-b,265-b,240,265-b);hs.lineTo(12+b,265-b);hs.quadraticCurveTo(b,265-b,b,253-b);hs.lineTo(b,12+b);hs.quadraticCurveTo(b,b,12+b,b);
const hole=new THREE.Path();hole.absarc(218,139,35+b,0,Math.PI*2,true);hs.holes.push(hole);
const l1=new THREE.Shape();rr(l1,b,b,145-2*b,130-2*b,10);
const l2=new THREE.Shape();{const x=b,y=b,w=155-2*b,h=130-2*b,R=72;l2.moveTo(x+8,y);l2.lineTo(x+w-8,y);l2.quadraticCurveTo(x+w,y,x+w,y+8);l2.lineTo(x+w,y+h-R);l2.absarc(x+w-R,y+h-R,R,0,Math.PI/2,false);l2.lineTo(x+8,y+h);l2.quadraticCurveTo(x,y+h,x,y+h-8);l2.lineTo(x,y+8);l2.quadraticCurveTo(x,y,x+8,y)}

const rig=new THREE.Group(),body=new THREE.Group();rig.add(body);scene.add(rig);
const P=(x,y)=>new THREE.Vector3((x-190)*SC,(y-65)*SC,0);
const headPiv=new THREE.Group();headPiv.position.copy(P(14,4));body.add(headPiv);headPiv.add(mesh(hs,14,4,HEAD));
const leg1G=new THREE.Group();leg1G.position.copy(P(72,-70));leg1G.add(mesh(l1,72,65,LEG));body.add(leg1G);
const leg2G=new THREE.Group();leg2G.position.copy(P(237,-70));leg2G.add(mesh(l2,77,65,LEG));body.add(leg2G);
const ballTex=tex.clone();ballTex.needsUpdate=true;ballTex.repeat.set(1,110/190);
const ballMat=mat.clone();ballMat.bumpMap=ballTex;
const ball=new THREE.Mesh(paint(new THREE.SphereGeometry(35*SC,96,64),BALL),ballMat);ball.castShadow=true;
const ballG=new THREE.Group();ballG.add(ball);body.add(ballG);

// springs: every channel chases a target and overshoots a little
const sp=(k,d,x=0)=>({x,v:0,t:x,k,d});
function step(c,dt){const n=Math.ceil(dt/.004),h=dt/n;for(let i=0;i<n;i++){c.v+=(c.k*(c.t-c.x)-c.d*c.v)*h;c.x+=c.v*h}}
const Z5=[0,0,0,0,0,0];
const parts=[
 {name:'H',g:headPiv,rest:headPiv.position.clone(),wob:0},
 {name:'L1',g:leg1G,rest:leg1G.position.clone(),wob:1.7},
 {name:'L2',g:leg2G,rest:leg2G.position.clone(),wob:3.1},
 {name:'B',g:ballG,rest:P(372,139),wob:4.4},
];
parts.forEach(q=>{q.c=Z5.map((_,i)=>i===1?sp(170,27):i===2?sp(120,23):sp(170,14))});
const G={yaw:sp(55,10.5),pitch:sp(55,10.5),scale:sp(38,10,.62),rigY:sp(38,10,.42),k:sp(70,16),sq:sp(260,16)};

// keyframes (seconds): targets switch at each time and the springs do the in-betweens
const ZERO={H:Z5,L1:Z5,L2:Z5,B:Z5};
const KF=[
 [0.00,{...ZERO,yaw:0,pitch:0,scale:.62,rigY:.42,k:0,sq:0}],
 [0.40,{L2:[.42,0,.14,0,0,.18],H:[0,.06,0,0,0,.04]}],
 [0.75,{L1:[-.28,-.06,-.12,0,0,-.1],L2:[.62,-.04,.14,0,0,-.22],H:[.03,.09,0,0,0,.1]}],
 [1.10,{L1:[-.05,-.32,-.12,0,0,.35],L2:[.3,-.08,.14,0,0,0],H:[0,.03,0,0,0,-.08]}],
 [1.45,{L1:[-.36,-.46,-.12,.2,0,.7],L2:[.5,-.02,.14,0,0,.1],H:[0,.07,0,0,0,.12]}],
 [1.80,{L1:[-.2,-.1,-.12,0,0,0],L2:[.08,-.02,.14,0,0,0],H:[0,.03,0,0,0,0]}],
 [2.15,{L1:[.1,-.06,-.12,0,0,-.15],L2:[.55,-.05,.14,0,0,.25],H:[.04,.1,0,0,0,.14]}],
 [2.50,{L1:[-.45,-.35,-.12,0,0,.5],L2:[.25,-.1,.14,0,0,-.3],H:[0,.04,0,0,0,-.06]}],
 [2.85,{...ZERO}],
 [3.25,{sq:1.1}],
 [3.55,{sq:-.7,yaw:-.85,pitch:.1,scale:1.05,rigY:.16,k:1,
   H:[.22,.8,.85,.35,-.5,.15],L1:[-.68,-1.1,.75,.7,.5,0],L2:[.95,-1.05,.6,-.4,.8,.55],B:[1,.15,.5,0,0,0]}],
 [3.85,{sq:0}],
 [5.60,{...ZERO,yaw:0,pitch:0,scale:.62,rigY:.42}],
 [6.30,{k:0}],
 [6.55,{sq:.7}],[6.80,{sq:0}],
 [7.60,{H:[0,.05,0,0,0,.07]}],[8.00,{H:Z5}],
];
const T=9;
function targets(t){const o={};for(const [kt,v] of KF){if(kt>t)break;Object.assign(o,v)}return o}

// screen rectangle in stage px: the canvas is clipped to it while Ester is inside the phone
const SCR={x:283.5,y:174,w:393,h:852,r:56};
function clip(k){k=Math.min(1,Math.max(0,k));const q=1-k;
 const x=S.x+SCR.x*sc,y=S.y+SCR.y*sc,w=SCR.w*sc,h=SCR.h*sc;
 canvas.style.clipPath=k>.999?'none':`inset(${y*q}px ${(iw-x-w)*q}px ${(ih-y-h)*q}px ${x*q}px round ${SCR.r*sc*q}px)`;
 canvas.style.filter=k>.01?`drop-shadow(${22*k*sc}px ${34*k*sc}px ${28*k*sc}px rgba(40,14,8,${.32*k}))`:'none'}

function tick(t,dt){
 const o=targets(t);
 for(const k in G)if(o[k]!==undefined)G[k].t=o[k];
 parts.forEach(q=>{const v=o[q.name]||Z5;q.c.forEach((c,i)=>{c.t=v[i]})});
 for(const k in G)step(G[k],dt);parts.forEach(q=>q.c.forEach(c=>step(c,dt)));
 if(G.k.x<.5){for(const q of parts){const y=q.c[1];if((q.name==='L1'||q.name==='L2')&&y.x>.02){y.x=.02;if(y.v>0)y.v=0}if(q.name==='H'&&y.x<0){y.x=0;if(y.v<0)y.v=0}}}
}
function draw(now){
 const out=Math.min(1,Math.max(0,G.k.x)),f=reduce?0:out,idle=reduce?0:1-out;
 rig.scale.setScalar(G.scale.x);rig.position.set(0,G.rigY.x+Math.sin(now*1.7)*.02*idle,0);
 body.rotation.set(G.pitch.x,G.yaw.x+Math.sin(now*.5)*.05*idle,0);
 const s=Math.max(-1.2,Math.min(1.2,G.sq.x))*.07;body.scale.set(1+s,1-s*1.3,1+s);
 parts.forEach(q=>{const c=q.c;
  q.g.position.copy(q.rest);q.g.position.x+=c[0].x+Math.sin(now*.9+q.wob)*.05*f;q.g.position.y+=c[1].x+Math.sin(now*1.25+q.wob)*.07*f;q.g.position.z+=c[2].x;
  q.g.rotation.set(c[3].x+Math.sin(now*.6+q.wob)*.08*f,c[4].x+Math.sin(now*.5+q.wob)*.1*f,c[5].x)});
 ballG.position.y+=Math.sin(now*2.1)*.03*idle;
 clip(G.k.x);r.render(scene,cam);
}

let playing=!reduce,t=0,last=performance.now();
document.getElementById('msg').remove();
function reset(){for(const k in G){G[k].x=G[k].t=KF[0][1][k];G[k].v=0}parts.forEach(q=>q.c.forEach(c=>{c.x=c.t=c.v=0}));t=0}
function seek(to){reset();while(t<to){const d=Math.min(1/120,to-t);tick(t,d);t+=d}}
function loop(ms){
 const dt=Math.min(.05,(ms-last)/1000);last=ms;
 if(playing){t+=dt;if(t>=T)t-=T;tick(t,dt)}
 draw(ms/1000);requestAnimationFrame(loop)}
reset();if(reduce)seek(4.6);
requestAnimationFrame(loop);
}
