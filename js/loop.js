/* "My AI loop": cream riso water with five cards rocking on it like docked boats.
   Built first as its own page (my-ai-loop/site), here as a section of the riso home.
   mountLoop(host, {height(), top(), onSize(h), paused(), onDrop(byHand), lead(), dot()}) fills the host element.
   onDrop runs as a drop hits the water, lead() seconds early to make up for slow speakers. fresh() asks for a drop now */
function mountLoop(host, opts){
const FRAG = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uSize;      // page size, css px
uniform float uDpr, uScale, uFrame, uDot;
uniform vec2 uRing;       // radii of the loop of cards
uniform vec2 uEye;        // where the drops land
uniform vec4 uDrop;      // falling drop: x, y, radius, opacity
uniform vec2 uPivot;      // the point the camera turns around, css px
uniform vec2 uReach;      // half size of the area the title can touch
uniform float uUnit;      // css px per unit of the 3D letter editor
uniform vec3 uZ;          // depth of my, loop, AI, in editor units
uniform float uWater;     // depth of the water plane, 0 = it stays put (tablets)
uniform mat3 uTurn;       // camera turn, undone
uniform sampler2D tSim, tArt, tPaper, tTitle, tSoft, tGrain;
uniform float uSpeck;     // size of one speck in the ink, css px, 0 = none
uniform float uSoft;      // css px per unit of the hero, for the shadows
uniform float uShade;     // how strong the shadows are
const vec3 CREAM  = vec3(1.,.976,.937);     // #fff9ef
const vec3 ORANGE = vec3(.976,.341,.110);   // orange ink in the ripple art
const vec3 VIOLET = vec3(.459,.027,.463);   // purple ink in the ripple art
const vec3 BRAND  = vec3(.447,.231,.490);   // #723b7d, frame and title

// turn an ink coverage (0 to 1) into round dots on a rotated grid
float dots(vec2 p, float turn, float cover){
  float c = clamp(cover, 0., .97), k = min(c, 1.-c), t = k*(1.57-1.14*k);
  t = c < .5 ? t : 1.-t;
  float s = sin(turn), o = cos(turn);
  vec2 g = mat2(o,-s,s,o)*p*6.28318/uDot;
  float peak = .5 + .25*(cos(g.x)+cos(g.y)), aa = 1.7/(uDot*uDpr);
  return smoothstep(-aa, aa, t-(1.-peak)) * smoothstep(0., .03, c);
}
// the three words stand at their own depths (camera at 1700)
vec3 E, D;                                                    // eye and ray, in the words' own space
vec2 hit(float z){ return (E + D*((z-E.z)/D.z)).xy; }
float print_(float z, float z0, vec3 word){ return dot(texture2D(tTitle, (uPivot + hit(z)*uUnit*1700./(1700.-z0))/uSize).rgb, word); }
// the hero letters' ink (rasterGlyph and glDrawItem in gl.js): flat purple with white specks at 42% and a wide soft shadow
vec3 face(float z0){
  vec2 at = (uPivot + hit(z0)*uUnit)/max(uSpeck,.01);
  return mix(BRAND, vec3(1.), uSpeck > 0. ? texture2D(tGrain, fract(at/192.)).a*.42 : 0.);
}
vec3 stand(float z0, vec3 word, inout float solid){
  float on = print_(z0, z0, word); solid = max(solid, on);
  return mix(vec3(1.), face(z0), on);
}
float shade(float z0, vec3 word){                             // falls down and to the right, a little behind the word
  return dot(texture2D(tSoft, (uPivot + hit(z0-70.)*uUnit*1700./(1700.-z0+70.) - vec2(30.,41.)*uSoft)/uSize).rgb, word);
}
void main(){
  vec2 at = vec2(gl_FragCoord.x, uSize.y*uDpr - gl_FragCoord.y)/uDpr, p = at;
  if(uWater < 0.){ E = uTurn*vec3(0.,0.,1700.); D = uTurn*vec3((at-uPivot)/uUnit,0.) - E; p = uPivot + hit(uWater)*uUnit*1700./(1700.-uWater); }
  vec3 sim = (texture2D(tSim, p/uSize).rgb - .50196)*2.; // 128 = flat
  vec2 slope = sim.xy; float h = sim.z;

  // the ripple art, bent by the waves; tall screens turn it upright
  vec2 q = p - slope*70.*uScale - uEye;
  q = uSize.y > uSize.x ? q.yx/(max(uSize.x/990., uRing.y/560.)*vec2(742.,495.))
                        : q/(uRing/vec2(497.,381.)*vec2(742.,495.));
  vec2 ink = texture2D(tArt, q*.5+.5).rg;        // r = orange coverage, g = purple coverage

  // light from the upper left: one flank of a wave prints lighter, the other heavier
  float wave = -dot(slope, vec2(-.6,-.8))*.75 - h*.16;
  ink += wave*vec2(1.,.8);
  float fall = uDrop.w*smoothstep(uDrop.z+1., uDrop.z-1., distance(p,uDrop.xy));
  ink = mix(ink, vec2(.8,.3), fall);

  // background fills in Figma order, bottom to top
  vec3 col = CREAM;                                                    // 1 cream
  col = mix(col, ORANGE, dots(p, radians(45.), ink.r));                     // 2 orange ink, 100%
  col = mix(col, VIOLET, dots(p, radians(15.), ink.g)*.56);                 // 3 purple ink, 56%
  col = mix(col, CREAM, min(length((p-uSize*.5)/(uSize*.5)), 1.));     // 4 radial fade to cream
  col *= mix(1., texture2D(tPaper, p/480.).r, .24);                    // 5 paper, multiply 24%

  // title, multiplied over the print, floating in the same water: back to front
  vec2 sp = at - slope*3.*uScale - uPivot;
  if(abs(sp.x) < uReach.x && abs(sp.y) < uReach.y){
    E = uTurn*vec3(0.,0.,1700.); D = uTurn*vec3(sp/uUnit,0.) - E;
    vec3 M = vec3(1.,0.,0.), L = vec3(0.,1.,0.), A = vec3(0.,0.,1.), inkc = vec3(1.);
    inkc *= (1.-uShade*shade(uZ.x,M))*(1.-uShade*shade(uZ.y,L))*(1.-uShade*shade(uZ.z,A));
    float solid = 0.;                                                    // the letters print on clean paper, so their purple is the hero's; where two cross they overprint
    inkc *= stand(uZ.x, M, solid)*stand(uZ.y, L, solid)*stand(uZ.z, A, solid);
    col = mix(col, CREAM*mix(1., texture2D(tPaper, p/480.).r, .24), solid)*inkc;
  }

  vec2 b = min(at, uSize-at);
  if(min(b.x,b.y) < uFrame) col = BRAND;
  float ed = min(gl_FragCoord.y, uSize.y*uDpr-gl_FragCoord.y)/uDpr;            // edge blend: the water melts into the page's paper above and below
  float al = smoothstep(0., uSize.y*.24, ed);
  gl_FragColor = vec4(col*al, al);
}`;
const CARDS = [
  // name, text, tag, tag offset from card centre, tag angle, desktop spot (Figma 1440 x 900), the thought shown on hover or tap (user, 2026-12-25), the text on phones where Figma has another one
  ['Evaluate','Weigh new ideas by value and difficulty, and reflect on the status of past features.','Prioritize or archive', 65.1,-71,-3.5, 450,202,
   'Not every idea<br>deserves to be built.','Weigh new ideas by value and difficulty, and reflect on how past features did.'],
  ['Plan','Set the goal and prepare resources to reduce churn during the build.','A clear direction', 16.6,60.9,-5.4, 990,202,
   'If you can’t point to what<br>good looks like, don’t<br>expect AI to.','Set the goal and prepare resources to reduce future churn during build.'],
  ['Build','Generate at least three options, then evaluate which direction works best.','A working prototype', 68.2,-53.9,4.2, 1086,515.5,
   'The more you make, the better<br>the one you end up with.'],
  ['Refine & validate','Go back and forth, validating each change until it is ready for release.','Release ready', -.2,-70.5,.6, 720,725.5,
   'AI doesn’t know what to trim, add,<br>or change. That takes a lot of<br>back and forth.'],
  ['Sync','Update design system, documentation, release documents, and Figma files.','Update shared knowledge', -14,68,-2, 354,525,
   'It all comes down to everyone<br>knowing and using the same stuff.'],
];
/* phones: the user's mobile mockup (Figma AI-loop 19:771 and 19:879, 2026-12-24), in its px (393 x 671).
   positions, sizes and depths are the user's from the 3D layer editor (2026-12-24, 21:48): what you see from straight ahead, z = depth, camera at 1700.
   cards 1 to 5: centre x, y, tag offset from the card's centre, tag angle, size, depth. 1 to 5 run clockwise from the top. Spots measured from the user's own mockup (2026-12-28 17:03, picked 17:06), overlaps included: 2 lies over 1, 5 over 4, 3 runs off the right edge */
const STACK={w:393,h:671,card:218,top:84,cards:[[144.7,128.8,-46,49,1.1,0.897,-152],[264.6,168.4,8,48,-2,0.897,-104],[393.9,318,24,-52,5.3,0.922,-64],[253.2,481.6,44,-49,-2.4,1,-14],[125,539,-22,48.5,2.7,1,8]],
  // word, ink from x to x, baseline, type size, depth for the tilt
  words:[['my',117.5,191.1,305,48,-128,'#f00'],['loop',71.8,297.4,383.7,120,-32,'#0f0'],['AI',188.9,280.1,315.1,93.1,-88,'#00f']], title:[193,330], tag:4, water:-200};
// Motion settings
const DROP_EVERY = 7;        // seconds between drops in the middle, long enough for the water to go still
const FALL = .55;            // seconds a drop takes to fall
const RIPPLE = .5;           // wave strength, for drops, clicks and the cursor wake
const WAKE = .12;            // how much the cursor stirs the water (and so the cards), 0 to 1
const SWAY = 1;              // how much the cards move, 0 to 2
const TAG = {lift:2.5, turn:.8, sway:1.2, rise:5};   // quiet on purpose (user, 2026-12-28: the earlier swing and bounce were childish). Hovering a card: its tag lifts (px) and straightens (degrees); sway = the most it trails its card (degrees); rise = how far it drifts up as it fades in (px)
const ENTER = {on:[0,.387,.718,1.11,1.11], early:.12, time:.95, sweep:95, seen:.55};   // the cards arrive on the melody's four notes, 4 and 5 together on the long one: when each note plays, how long before it a card sets off, seconds each travels, how much of the ring it travels (degrees), how much of the section must show first
const STEP = 1/120;

host.innerHTML = '<canvas aria-hidden="true"></canvas><h2 class="ttl">my AI<br>loop</h2><ol></ol><canvas class="ink" aria-hidden="true"></canvas>';
const pond = host, canvas = host.querySelector('canvas'), fleet = host.querySelector('ol'), ink = host.querySelector('.ink');
fleet.innerHTML = CARDS.map((c,i)=>`<li class="boat"><div class="shade"></div><div class="card"><h3><b>${i+1}</b>${c[0].replace('&','&amp;')}</h3><p>${c[1]}</p></div><span class="tag">${c[2]}</span></li>`).join('');
const boats = [...fleet.children].map((el,i)=>({el, shade:el.children[0], tag:el.children[2], c:CARDS[i],
  hx:0,hy:0,w:260,h:130, x:0,y:0,vx:0,vy:0, yaw:0,vyaw:0, tx:0,vtx:0, ty:0,vty:0, z:0,vz:0, t:0,vt:0, over:false,p:0,vp:0, k:1, in:0}));
// the spot on the water that shows at x, y on screen, now that the water sits deeper than the cards
function under(x,y,deepAt){
  if(!deep&&!stack)return [x,y];
  const [ax,ay]=angles().map(d=>d*Math.PI/180), cx=Math.cos(ax), sx=Math.sin(ax), cy=Math.cos(ay), sy=Math.sin(ay), u=stack||title.size/160, [ox,oy]=core(), wz=deepAt??(stack?STACK.water:DEPTH.water);
  const X=(x-ox)/u, Y=(y-oy)/u, e=[-cx*sy*1700,sx*1700,cx*cy*1700], d=[cy*X+sx*sy*Y-e[0], cx*Y-e[1], sy*X-sx*cy*Y-e[2]];
  const k=(wz-e[2])/d[2], g=u*1700/(1700-wz); return [ox+(e[0]+d[0]*k)*g, oy+(e[1]+d[1]*k)*g];
}
const core=()=>stack?[stackAt[0]+STACK.w/2*stack,stackAt[1]+STACK.h/2*stack]:[W/2,H/2];   // the point everything turns around
const soft=(v,m)=>m*Math.tanh(v/m);                          // eases into a limit instead of hitting it
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- layout: always a loop, wide or tall ---------- */
let W=0,H=0,mid=[0,0],eye=[0,0],ring=[1,1],scale=1,title={},dpr=1,berth=26,stack=0,stackAt=[0,0];             // stack: phones, screen px per mockup px (0 = another layout). berth: furthest a card drifts sideways, px
function layout(){
  W = pond.clientWidth; const vh = opts.height();
  berth = 26; const tall = W < 820 || W < vh*.95, phone = tall && W < 600;
  pond.classList.toggle('ring',tall); pond.classList.toggle('phone',phone);
  pond.style.height='';
  deep=!tall; stack=0; close(true);
  boats.forEach((b,i)=>{ b.el.querySelector('.card p').textContent=phone&&b.c[9]||b.c[1]; b.el.style.zIndex=phone?[4,5,6,8,9][i]:9-i; if(phone){ b.el.tabIndex=0; b.el.setAttribute('role','button'); } else { b.el.removeAttribute('tabindex'); b.el.removeAttribute('role'); } });
  if(phone){
    const u=stack=Math.min(W/STACK.w,1.25), k=Math.max(u,.94);
    berth=9; H=Math.max(vh,STACK.h*u); const x0=(W-STACK.w*u)/2; let y0=(H-STACK.h*u)/2;
    const short=opts.top()-12-(y0+STACK.top*u); if(short>0){ y0+=short; H=Math.max(H,y0+(STACK.h-40)*u); }   // the first card stays clear of the nav
    stackAt=[x0,y0];
    boats.forEach((b,i)=>{ const c=STACK.cards[i]; b.el.style.width=STACK.card+'px'; b.k=k*c[5]; b.w=STACK.card*b.k; b.h=b.el.offsetHeight*b.k;
      b.hx=i===2?W-(STACK.w-c[0])*u:x0+c[0]*u; b.hy=y0+c[1]*u; b.tag0=[c[2],c[3],c[4]]; });
    const size=104*u; scale=clamp(size/160,.5,1); title={x:x0+STACK.title[0]*u,y:y0+STACK.title[1]*u,size};
    mid=[title.x,title.y]; ring=[W*.46,245*u]; eye=[W/2,title.y+size*.2];
  } else if(!tall){
    H = Math.max(vh, 560);
    const sx=W/1440, sy=H/900, s=Math.min(sx,sy), k=clamp(s,.86,1.35);
    const out=Math.min(sx*.45+s*.55, s*1.21);   // how far the cards spread. On very wide windows it stops here, so cards 5 and 3 keep a clear margin to the paper's edge and 1 and 2 stay near the title (user, 2026-12-30)
    for(const b of boats){ b.el.style.width='260px'; b.k=k; b.w=260*k; b.h=b.el.offsetHeight*k;
      b.hx=720*sx+(b.c[6]-720)*out; b.hy=b.c[7]*sy;
      b.tag0=[b.c[3],b.c[4],b.c[5]]; }
    // keep cards clear of the frame on short screens
    boats[3].hy=Math.min(boats[3].hy, H-24-boats[3].h/2);
    scale=s; mid=[W/2, 442*sy]; ring=[497*(sx*.45+s*.55), 346*sy];
    title={x:W/2, y:mid[1], size:160*s}; eye=[W/2,H/2];
  } else {
    const pad=36, gap=24;
    const cw=Math.min(270,(W-2*pad-gap)/2);
    for(const b of boats){ b.el.style.width=cw+'px'; b.k=1; b.w=cw; b.h=b.el.offsetHeight; }
    const top=Math.max(boats[0].h,boats[1].h), low=Math.max(boats[2].h,boats[4].h), end=boats[3].h;
    const tw=Math.min(W*.62,560), full=tw/430*160;      // title set in 430 units at 160px
    const edge=56, head=Math.max(edge,opts.top()), g=44, fixed=head+edge+top+low+end+g*3;
    const size=clamp((vh-fixed)/1.72, full*.62, full);
    H=Math.max(vh, fixed+size*1.72);
    const spare=(H-fixed-size*1.72)/4;                             // share out extra height
    const y1=head+spare*.6+top/2, y3=y1+top/2+g+spare+size*1.72+g+spare+low/2, y4=y3+low/2+g+spare*.8+end/2;
    const far=W/2-pad-cw/2, near=Math.max(cw/2+gap/2, far*.86);
    const spots=[[-near,y1],[near,y1],[far,y3],[0,y4],[-far,y3]];
    boats.forEach((b,i)=>{ b.hx=W/2+spots[i][0]; b.hy=spots[i][1];
      const tagW=b.tag.offsetWidth, room=Math.max(0,b.w/2-tagW/2+14);
      b.tag0=[clamp(i===3?-b.c[3]:b.c[3],-room,room), Math.sign(b.c[4])*(b.h/2+7), b.c[5]*(i==2?.55:1)]; });
    scale=clamp(size/160,.5,1);
    mid=[W/2,(y1+y4)/2]; ring=[Math.max(far+cw*.18,W*.36),(y4-y1)/2];
    title={x:W/2, y:(y1+top/2+y3-low/2)/2, size}; eye=[W/2,title.y+size*.2];
  }
  pond.style.height=H+'px';
  dpr=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(6.5e6/(W*H))));   // cap the pixels on very large screens
  if(opts.onSize)opts.onSize(H);
  canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr);
  makeSea(); drawTitle();
}

/* ---------- water: a real wave simulation, shared by the picture and the cards ---------- */
let nx,ny,dx,now_,prev,damp,pix,c2,speed,sources=[],clock=0,nextDrop=.4,falling=null,busyUntil=0;
function makeSea(){
  dx=Math.max(4.5,Math.sqrt(W*H/36000)); nx=Math.ceil(W/dx)+1; ny=Math.ceil(H/dx)+1;
  now_=new Float32Array(nx*ny); prev=new Float32Array(nx*ny); damp=new Float32Array(nx*ny); pix=new Uint8Array(nx*ny*4);
  speed=clamp(Math.hypot(W,H)*.16,165,300); c2=(speed*STEP/dx)**2;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){           // edges soak waves up instead of bouncing them
    const e=Math.min(i,j,nx-1-i,ny-1-j)/9; damp[j*nx+i]=.998-(e<1?.09*(1-e)**2:0);
  }
  sources=[];
}
function push(x,y,r,a){                                  // press on the surface
  const ci=x/dx, cj=y/dx, R=Math.max(1.6,r/dx), n=Math.ceil(R*2.4);
  for(let j=Math.max(1,Math.floor(cj-n));j<=Math.min(ny-2,cj+n);j++)for(let i=Math.max(1,Math.floor(ci-n));i<=Math.min(nx-2,ci+n);i++){
    const d=((i-ci)**2+(j-cj)**2)/(R*R); now_[j*nx+i]+=a*Math.exp(-d);
  }
}
function stir(secs){ busyUntil=Math.max(busyUntil,clock+secs); }   // how long until these rings have left the page
function drop(x,y,a=1){ sources.push({x,y,a:a*RIPPLE,t:0}); stir(1.4+Math.hypot(Math.max(x,W-x),Math.max(y,H-y))/speed); if(sources.length>14)sources.shift(); }
function seaStep(){
  const L=clamp(74*Math.sqrt(scale),50,80), f=speed/L;   // ring spacing in px
  for(const s of sources){ s.t+=STEP;
    push(s.x,s.y,L*.2,-s.a*.16*Math.sin(6.283*f*s.t)*Math.exp(-s.t*2.2));      // fine rings you see
    push(s.x,s.y,L*.85,-s.a*.0032*Math.sin(6.283*f*.3*s.t)*Math.exp(-s.t*2.2));  // long swell the cards feel
  }
  sources=sources.filter(s=>s.t<2.2);
  const calm=clock>busyUntil?.975:1;                      // rings gone: flatten what is left
  for(let j=1;j<ny-1;j++){ let k=j*nx+1;
    for(let i=1;i<nx-1;i++,k++){
      const u=now_[k], lap=now_[k-1]+now_[k+1]+now_[k-nx]+now_[k+nx]-4*u;
      prev[k]=(u+(u-prev[k])*damp[k]+c2*lap)*(1-(1-damp[k])*.4)*calm;
    }
  }
  if(calm<1)for(let k=0;k<now_.length;k++)now_[k]*=calm;
  [now_,prev]=[prev,now_];
}
function height(x,y){
  const i=clamp(x/dx,0,nx-1.01), j=clamp(y/dx,0,ny-1.01), a=i|0, b=j|0, u=i-a, v=j-b, k=b*nx+a;
  return (now_[k]*(1-u)+now_[k+1]*u)*(1-v)+(now_[k+nx]*(1-u)+now_[k+nx+1]*u)*v;
}

/* ---------- cards: hulls on moorings ---------- */
function sail(dt){
  const shove=(berth<10?380:850)*SWAY;                     // gentler where the cards sit close together
  for(const b of boats){
    const cx=b.hx+b.x+(b.wx||0), cy=b.hy+b.y+(b.wy||0), ox=b.w*.36, oy=b.h*.36;
    const tl=height(cx-ox,cy-oy),tr=height(cx+ox,cy-oy),bl=height(cx-ox,cy+oy),br=height(cx+ox,cy+oy),m=height(cx,cy);
    const sx=(tr+br-tl-bl)/2, sy=(bl+br-tl-tr)/2, lift=(tl+tr+bl+br+2*m)/6, twist=(tl+br-tr-bl)/2;
    // waves shove the hull downhill; the mooring line draws it home, slowly
    const ax=-sx*shove-b.x*3.4-b.vx*.75, ay=-sy*shove-b.y*3.4-b.vy*.75;
    b.vx+=ax*dt; b.vy+=ay*dt; b.x+=b.vx*dt; b.y+=b.vy*dt;
    // tied at the side facing the loop, so sideways drift swings the far end
    const ux=(mid[0]-b.hx), uy=(mid[1]-b.hy), ul=Math.hypot(ux,uy)||1;
    const swing=(ax*uy-ay*ux)/ul;
    b.vyaw+=((swing*.22+twist*shove*.2)*SWAY-b.yaw*5-b.vyaw*.95)*dt; b.yaw+=b.vyaw*dt;
    b.vtx+=((-sy*46*SWAY-b.tx)*26-b.vtx*3)*dt; b.tx+=b.vtx*dt;
    b.vty+=((sx*46*SWAY-b.ty)*26-b.vty*3)*dt; b.ty+=b.vty*dt;
    b.vz+=((lift*SWAY-b.z)*30-b.vz*3.4)*dt; b.z+=b.vz*dt;
    // the tag trails its card a touch and settles without swinging back
    b.vt+=(-(b.vyaw*.6)-ax*.02-b.t*30-b.vt*11)*dt; b.t+=b.vt*dt;
    // pointed at: the tag eases up slightly, no bounce. The page sets over while the card's thought shows
    b.vp+=(((b.over?1:0)-b.p)*70-b.vp*16.8)*dt; b.p+=b.vp*dt;
  }
}
// "loop" is Libre Bodoni Bold Italic, "my" and "AI" Montserrat Bold (the user's Figma, 2026-12-28)
const wordFont=(word,f)=>word==='loop'?`italic 700 ${f}px "Libre Bodoni", serif`:`700 ${f}px Montserrat, sans-serif`, track=word=>word==='loop'?.02:.04;
const FLOAT=[90,150,70,130,100];                          // tablets: how high each card sits over the water, px
/* wide screens: the user's own depths from the 3D letter editor (2026-12-24, 17:51). x, y = centre from the middle of the page, z = depth,
   in the editor's px (type 160, camera at 1700). Phones and tablets keep the earlier arrangement in drawTitle */
const DEPTH={words:[['my',-48.4,-54.7,-20,'#f00',72],['loop',-10.9,25.4,-80,'#0f0',200],['AI',96.0,-127.3,-140,'#00f',160]],water:-560,cards:[-40,-40,-30,-20,-30],tag:20};
let open=null;                                             // the card in the spotlight
let deep=false;                                            // true on wide screens, set by layout()
function place(){
  const [ax,ay]=angles(), rad=Math.PI/180, sx=Math.sin(ax*rad), sy=Math.sin(ay*rad);
  const wd=deep||!!stack, u=stack||title.size/160, [ox,oy]=core(), lift=stack?STACK.tag:DEPTH.tag*u, cx=Math.cos(ax*rad), cy=Math.cos(ay*rad), lean=wd?1:.6;
  for(const [i,b] of boats.entries()){
    let px,py,q=1,tx=0,ty=0; const at=along(b);
    if(wd){                                                // the card's centre at its depth, turned by the camera and seen from 1700
      const zc=stack?STACK.cards[i][6]:DEPTH.cards[i], n=(1700-zc)/1700;   // sizes and spots are as seen from the front, so they grow with the distance
      const X=(at.x-ox)*n, Y=(at.y-oy)*n, D=zc*u, z1=-X*sy+D*cy; q=1700*u/(1700*u-(Y*sx+z1*cx));
      px=ox+(X*cy+D*sy)*q; py=oy+(Y*cx-z1*sx)*q; q*=n; const g=under(px,py); b.wx=g[0]-b.hx; b.wy=g[1]-b.hy; tx=lift*sy; ty=-lift*sx;
    } else { const Z=FLOAT[i]*b.k; px=at.x+Z*sy; py=at.y-Z*sx; b.wx=b.wy=0; }   // slides with its height
    const z=soft(b.z,1), k=b.k*q*(1+z*.05)*at.size, yaw=soft(b.yaw,5)+at.turn;
    b.el.style.opacity=at.show; b.el.style.pointerEvents=at.show?'':'none';
    b.at=[px+soft(b.x,berth),py+soft(b.y,berth*1.5),yaw,k];
    b.el.style.transform=`translate(${(px+soft(b.x,berth)).toFixed(2)}px,${(py+soft(b.y,berth*1.5)).toFixed(2)}px) translate(-50%,-50%) perspective(900px) rotateX(${(soft(b.tx,11)+ax*lean).toFixed(3)}deg) rotateY(${(soft(b.ty,11)+ay*lean).toFixed(3)}deg) rotate(${yaw.toFixed(3)}deg) scale(${k.toFixed(4)})`;
    b.shade.style.transform=`translate(${(-soft(b.ty,11)*.5).toFixed(2)}px,${(z*12+soft(b.tx,11)*.4).toFixed(2)}px)`;
    b.shade.style.opacity=clamp(1-z*.35,.5,1).toFixed(3);
    const t=b.tag0, out=-TAG.lift*b.p+(1-at.tag)*TAG.rise; b.tag.style.opacity=at.tag;
    b.tag.style.transform=`translate(-50%,-50%) translate(${(t[0]+tx).toFixed(2)}px,${(t[1]+ty+out).toFixed(2)}px) rotate(${(t[2]+soft(b.t,TAG.sway)-Math.sign(t[2])*TAG.turn*b.p).toFixed(3)}deg)`;
  }
  if(stack)inkPlace(ax,ay);
}

/* phones: "loop" prints over the Build card, as in the mockup. The letters live in the water's canvas, under the cards,
   so a flat copy turns with them on top and is cut to the card's outline */
function inkDraw(){
  ink.hidden=!stack; if(!stack)return;
  ink.width=W*dpr; ink.height=Math.ceil(title.size*1.5*dpr); ink.style.cssText=`width:${W}px;height:${ink.height/dpr}px;top:${title.y-title.size*.4}px`;
  const x=ink.getContext('2d'); x.scale(dpr,dpr); x.translate(0,-(title.y-title.size*.4)); x.fillStyle='#723b7d'; word(x,STACK.words[1]);
  if(opts.grain){ const k=unit(); x.globalCompositeOperation='source-atop'; x.globalAlpha=.42; x.scale(k,k); x.fillStyle=x.createPattern(opts.grain(),'repeat'); x.fillRect(0,0,W/k,H/k); }   // same specks as on the water
}
function inkPlace(ax,ay){
  ink.style.opacity=boats[2].el.style.opacity;
  const b=boats[2], top=title.y-title.size*.4, f=1700*stack, z=STACK.words[1][5]*stack, n=1-z/f, rad=Math.PI/180;
  ink.style.transformOrigin=`${pivot[0]}px ${pivot[1]-top}px`; ink.style.transform=`perspective(${f}px) rotateX(${ax}deg) rotateY(${ay}deg) translateZ(${z}px) scale(${n})`;
  // the card's corners on screen, taken back to the plane of the letters
  const [cx,cy,yaw,k]=b.at, c=Math.cos(yaw*rad), s=Math.sin(yaw*rad), hw=STACK.card/2*k, hh=b.h/2*k/b.k, M=new DOMMatrix().rotateAxisAngle(1,0,0,ax).rotateAxisAngle(0,1,0,ay);
  const turn=new DOMMatrix().rotateAxisAngle(1,0,0,soft(b.tx,11)+ax).rotateAxisAngle(0,1,0,soft(b.ty,11)+ay);
  ink.style.clipPath='polygon('+[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([x,y])=>{
    const p=turn.transformPoint({x:x*c-y*s,y:x*s+y*c}), q=900/(900-p.z), X=cx+p.x*q-pivot[0], Y=cy+p.y*q-pivot[1];
    const a=n*(M.m11+X*M.m13/f), d=n*(M.m21+X*M.m23/f), e=n*(M.m12+Y*M.m13/f), g=n*(M.m22+Y*M.m23/f), P=X-z*(M.m31+X*M.m33/f), Q=Y-z*(M.m32+Y*M.m33/f), D=a*g-d*e;
    return `${((P*g-d*Q)/D+pivot[0]).toFixed(2)}px ${((a*Q-e*P)/D+pivot[1]-top).toFixed(2)}px`; }).join()+')';
}

/* ---------- the entrance (user, 2026-12-25): cards 1 to 5 come in one at a time, each riding around the ring into its spot ---------- */
let since=null, tune=null;                                              // seconds since the first card set off, null = waiting for the section to show, Infinity = all in
function enter(dt){
  if(since===Infinity)return;
  if(since===null){ const r=pond.getBoundingClientRect(), shown=Math.min(r.bottom,innerHeight)-Math.max(r.top,0); if(shown<Math.min(H,innerHeight)*ENTER.seen)return; since=-ENTER.early-dt; tune=opts.phrase&&opts.phrase(); }
  const heard=tune?tune():null; if(heard===null){ tune=null; since=Math.max(since,-ENTER.early)+dt; } else since=heard;   // without sound: the same rhythm, right away
  boats.forEach((b,i)=>b.in=clamp((since-ENTER.on[i]+ENTER.early)/ENTER.time,0,1));
  if(boats[4].in===1)since=Infinity;
}
function allIn(){ since=Infinity; for(const b of boats)b.in=1; }
// where a card is on its way in: around the ring in reading order (clockwise), slowing down as it docks
function along(b){
  if(b.in===1)return {x:b.hx,y:b.hy,turn:0,size:1,show:1,tag:1};
  const [rx,ry]=ring, X=(b.hx-mid[0])/rx, Y=(b.hy-mid[1])/ry, r=Math.hypot(X,Y), way=1, go=1-(1-b.in)**3, left=1-go;
  const a=Math.atan2(Y,X)-way*left*ENTER.sweep*Math.PI/180, far=r+(Math.max(r,1)-r)*Math.min(1,left*1.6), tag=clamp((b.in-.5)/.5,0,1);
  return {x:mid[0]+Math.cos(a)*far*rx, y:mid[1]+Math.sin(a)*far*ry, turn:-way*left*14, size:1-left*.18, show:clamp(b.in/.3,0,1), tag:tag*tag*(3-2*tag)};
}

/* ---------- drawing ---------- */
const gl=canvas.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});
let U={},tex={},ready=false;
function texture(unit,wrap){
  const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
  return unit;
}
function setupGL(){
  gl.getExtension('OES_standard_derivatives');
  const sh=(type,src)=>{ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(pr,'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const n of ['uSize','uDpr','uScale','uFrame','uDot','uRing','uEye','uDrop','tSim','tArt','tPaper','tTitle','tSoft','uPivot','uReach','uUnit','uTurn','uZ','uWater','tGrain','uSpeck','uSoft','uShade'])U[n]=gl.getUniformLocation(pr,n);
  tex.sim=texture(0,gl.CLAMP_TO_EDGE); tex.art=texture(1,gl.CLAMP_TO_EDGE); tex.paper=texture(2,gl.REPEAT); tex.title=texture(3,gl.CLAMP_TO_EDGE); tex.soft=texture(4,gl.CLAMP_TO_EDGE); tex.grain=texture(5,gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.tSim,0); gl.uniform1i(U.tArt,1); gl.uniform1i(U.tPaper,2); gl.uniform1i(U.tTitle,3); gl.uniform1i(U.tSoft,4); gl.uniform1i(U.tGrain,5); if(opts.grain)upload(5,opts.grain());
}
function upload(unit,src){ gl.activeTexture(gl.TEXTURE0+unit); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); }
function word(x,[text,from,to,base,type]){                // one word of the mockup's title: its ink runs from x to x on its baseline
  const f=type*stack; x.font=wordFont(text,f); x.textBaseline='alphabetic';
  let a=0; const at=[...text].map((c,i)=>{ const here=a, n=text[i+1]; a+=n?x.measureText(c+n).width-x.measureText(n).width:0; return here; }), n=text.length-1;
  const l=x.measureText(text[0]).actualBoundingBoxLeft, r=x.measureText(text[n]).actualBoundingBoxRight, gap=((to-from)*stack-(at[n]+r+l))/n;
  [...text].forEach((c,i)=>x.fillText(c,stackAt[0]+from*stack+l+at[i]+gap*i,stackAt[1]+base*stack));
}
const unit=()=>opts.unit?opts.unit():scale;               // css px per unit of the hero, so ink and shadows are its size
function blur(x,w,h,sigma){                              // three box blurs, close to the hero's gaussian one
  const im=x.getImageData(0,0,w,h), d=im.data, r=Math.max(1,Math.round((Math.sqrt(4*sigma*sigma+1)-1)/2)), n=2*r+1, line=new Float32Array(Math.max(w,h));
  const run=(at,step,len)=>{ let s=0; for(let i=-r;i<=r;i++)s+=i>=0&&i<len?d[at+i*step]:0;
    for(let i=0;i<len;i++){ line[i]=s/n; s+=(i+r+1<len?d[at+(i+r+1)*step]:0)-(i-r>=0?d[at+(i-r)*step]:0); }
    for(let i=0;i<len;i++)d[at+i*step]=line[i]; };
  for(let k=0;k<3;k++)for(let ch=0;ch<3;ch++){ for(let j=0;j<h;j++)run(j*w*4+ch,4,w); for(let i=0;i<w;i++)run(i*4+ch,w*4,h); }
  x.putImageData(im,0,0);
}
let inkMap=null;
// is this point of the window on the purple title? Each word is tested at its own depth, so it follows the tilt; 6 px around the letters count too
function titleAt(cx,cy){ if(!inkMap)return false; const r=pond.getBoundingClientRect(), z=deep?DEPTH.words.map(w=>w[3]):stack?STACK.words.map(w=>w[5]):[0,0,0], {k,w,h,d}=inkMap;
  return z.some((wz,i)=>{ const [X,Y]=under(cx-r.left,cy-r.top,wz); return [[0,0],[6,0],[-6,0],[0,6],[0,-6]].some(([a,b])=>{ const x=Math.round((X+a)*k), y=Math.round((Y+b)*k); return x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+i]>90; }); }); }
function drawTitle(){
  if(stack)pivot=core(); inkDraw();
  if(!ready)return;
  const c=document.createElement('canvas'); c.width=canvas.width; c.height=canvas.height;
  const x=c.getContext('2d'), s=title.size/160;
  x.scale(dpr,dpr); x.fillStyle='#000'; x.fillRect(0,0,W,H); x.globalCompositeOperation='lighter';   // each word in its own colour channel
  x.textBaseline='alphabetic';
  const wd=deep;
  if(wd) for(const [word,X,Y,z,ch,size] of DEPTH.words){        // each word's ink centred on its spot, size = how big it looks (Figma)
    const q=1700/(1700-z), f=size*s; x.fillStyle=ch; x.font=wordFont(word,f);
    let a=0,l=1e9,rr=-1e9,up=-1e9,dn=-1e9; const at=[...word].map((c,i)=>{ const m=x.measureText(c), n=word[i+1], here=a;
      l=Math.min(l,a-m.actualBoundingBoxLeft); rr=Math.max(rr,a+m.actualBoundingBoxRight); up=Math.max(up,m.actualBoundingBoxAscent); dn=Math.max(dn,m.actualBoundingBoxDescent);
      a+=(n?x.measureText(c+n).width-x.measureText(n).width:m.width)-track(word)*f; return here; });
    const x0=W/2+X*s*q-(l+rr)/2, y0=H/2+Y*s*q+(up-dn)/2; [...word].forEach((c,i)=>x.fillText(c,x0+at[i],y0));
  }
  // phones and tablets: the lockup from the 3D letter editor (user, 2026-12-24) seen from straight above: sizes and spots now as in Figma (2026-12-28).
  // [word, centre x, y, how big it looks], measured from the middle of the loop (ink centre on phones)
  const inRing=pond.classList.contains('ring'), ox=inRing?6.5:0, oy=inRing?18:0;
  if(stack) for(const w of STACK.words){ x.fillStyle=w[6]; word(x,w); }
  else if(!wd) for(const [word,wx,wy,k,ch] of [['my',-46.9,-117.4,.45,'#f00'],['loop',3.1,6.6,1.25,'#0f0'],['AI',97.2,-107.4,1,'#00f']]){ x.fillStyle=ch;
    const f=title.size*k; x.font=wordFont(word,f);
    const adv=[...word].map((ch,i)=>(i<word.length-1?x.measureText(ch+word[i+1]).width-x.measureText(word[i+1]).width:x.measureText(ch).width)-track(word)*f);
    let px=title.x+(wx-ox)*s-adv.reduce((a,b)=>a+b)/2;
    [...word].forEach((l,i)=>{ x.fillText(l,px,title.y+(wy+oy)*s+.3585*title.size); px+=adv[i]; });
  }
  upload(3,c);
  const k=Math.min(1,480/W), m=document.createElement('canvas'); m.width=Math.ceil(W*k); m.height=Math.ceil(H*k); const mx=m.getContext('2d',{willReadFrequently:true}); mx.drawImage(c,0,0,m.width,m.height);
  inkMap={k,w:m.width,h:m.height,d:mx.getImageData(0,0,m.width,m.height).data};   // small copy of the letters, for titleAt
  const q=document.createElement('canvas'); q.width=Math.max(2,Math.round(W/9)); q.height=Math.max(2,Math.round(H/9));   // a small copy is soft enough for the shadows
  const y=q.getContext('2d'); y.imageSmoothingQuality='high'; y.drawImage(c,0,0,q.width,q.height); blur(y,q.width,q.height,34*unit()/9); upload(4,q);
  if(!stack)pivot=wd?[W/2,H/2]:[title.x+(24-ox)*s, title.y+(oy-17.6)*s];
}
function paint(){
  if(!ready)return;
  const gx=dx/8;                                          // slope gain, so 1 = a steep little wave
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const k=j*nx+i, o=k*4, l=i?now_[k-1]:0, r=i<nx-1?now_[k+1]:0, u=j?now_[k-nx]:0, d=j<ny-1?now_[k+nx]:0;
    pix[o]=clamp(128.5+(r-l)*127/gx,0,255); pix[o+1]=clamp(128.5+(d-u)*127/gx,0,255); pix[o+2]=clamp(128.5+now_[k]*127,0,255); pix[o+3]=255;
  }
  gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nx,ny,0,gl.RGBA,gl.UNSIGNED_BYTE,pix);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.uniform2f(U.uSize,W,H); gl.uniform1f(U.uDpr,dpr); gl.uniform1f(U.uScale,scale);
  gl.uniform1f(U.uFrame,0);
  gl.uniform1f(U.uDot,opts.dot?opts.dot():W<600?5:5.78);   // the home page passes the latte's dot size
  gl.uniform2f(U.uEye,...eye); gl.uniform2f(U.uRing,...ring);
  if(falling){ const q=falling.t/FALL; gl.uniform4f(U.uDrop,falling.x,falling.y,(20-15*q*q)*Math.max(scale,.6),clamp(q*3,0,1)); }
  else gl.uniform4f(U.uDrop,0,0,0,0);
  const [ax,ay]=angles().map(d=>d*Math.PI/180), cx=Math.cos(ax), sx=Math.sin(ax), cy=Math.cos(ay), sy=Math.sin(ay);
  gl.uniformMatrix3fv(U.uTurn,false,[cy,0,sy, sx*sy,cx,-sx*cy, -cx*sy,sx,cx*cy]);      // columns of the inverse of rotateX(ax) rotateY(ay)
  gl.uniform2f(U.uPivot,...pivot);
  { const mag=clamp(Math.hypot(cam.x,cam.y)*(W<600?.85:1)*1.4,0,1);   // the hero's numbers
    gl.uniform1f(U.uSpeck,opts.grain?unit():0); gl.uniform1f(U.uSoft,unit()); gl.uniform1f(U.uShade,.07+.1*mag); }
  if(deep){ gl.uniform1f(U.uUnit,title.size/160); gl.uniform1f(U.uWater,DEPTH.water); gl.uniform3f(U.uZ,...DEPTH.words.map(w=>w[3])); gl.uniform2f(U.uReach,title.size*2.8,title.size*2); }
  else if(stack){ gl.uniform1f(U.uUnit,stack); gl.uniform1f(U.uWater,STACK.water); gl.uniform3f(U.uZ,...STACK.words.map(w=>w[5])); gl.uniform2f(U.uReach,title.size*1.75,title.size*1.35); }
  else { gl.uniform1f(U.uUnit,title.size/376); gl.uniform1f(U.uWater,0); gl.uniform3f(U.uZ,-425,0,283); gl.uniform2f(U.uReach,title.size*1.75,title.size*1.35); }
  gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ---------- time ---------- */
/* ---------- the camera: the hero's (10 degrees left and right, 4 up and down), from the mouse or the tilt of a phone ---------- */
let pivot=[0,0]; const cam={x:0,y:0};                    // -1 to 1 each way
function look(){ const c=opts.cam(); cam.x=c.x; cam.y=c.y; }                 // the home page's own camera
const angles=()=>{ const a=W<600?.85:1; return [cam.y*4*a,-cam.x*10*a]; };   // [up and down, left and right], degrees

let hitAt=-9,left=0,last=0,raf=0,seen=false,loaded=false;
function advance(dt){
  clock+=dt; left+=dt; enter(dt);
  const beat=opts.beat&&!still.matches?opts.beat():null;   // seconds until the next chord is heard: the drop leaves in time to land on it
  if(!falling&&(beat===null?clock>nextDrop:beat<=FALL&&beat>FALL-.3&&clock-hitAt>1)){ falling={x:eye[0]+(Math.random()-.5)*60*scale, y:eye[1]+(Math.random()-.5)*50*scale, t:0, rung:false}; }
  if(falling&&!falling.rung&&falling.t+dt>FALL-(opts.lead?opts.lead():0)){ falling.rung=true; if(opts.onDrop)opts.onDrop(false); }
  if(falling) falling.t=beat===null?falling.t+dt:beat>FALL+.3?FALL+1:FALL-beat;
  if(falling&&falling.t>FALL){ hitAt=clock; drop(falling.x,falling.y,1); falling=null; nextDrop=clock+DROP_EVERY; }
  while(left>=STEP){ seaStep(); sail(STEP); left-=STEP; }
}
function frame(t){
  raf=0; if(!seen)return;
  const dt=Math.min(.05,(t-last)/1000||0); last=t;
  if(open){ look(); lean(); }                             // the water waits under the purple
  else if(!opts.paused||!opts.paused()){ look(); advance(dt); place(); paint(); }
  raf=requestAnimationFrame(frame);
}
function rest(){                                         // reduced motion: one still print with a ring in it
  allIn();
  for(let i=0;i<110;i++)advance(1/60);
  for(const b of boats)Object.assign(b,{x:0,y:0,yaw:0,tx:0,ty:0,z:0,t:0});
  falling=null; place(); paint();
}
function show(on){                                       // called as the section enters and leaves the screen
  seen=on; if(!loaded||!on)return;
  if(still.matches){ rest(); return; }
  if(!raf){ last=performance.now(); nextDrop=Math.min(nextDrop,clock+.6); raf=requestAnimationFrame(frame); }
}

/* ---------- phones: tap a card to put it in the spotlight, tap the purple to put it back ---------- */
const spotEl=document.createElement('div'); spotEl.id='spot'; spotEl.hidden=true; spotEl.setAttribute('role','dialog'); spotEl.setAttribute('aria-modal','true'); spotEl.tabIndex=-1;
document.body.append(spotEl);
const EASE='cubic-bezier(.3,.9,.25,1)';
function away(b){ const r=pond.getBoundingClientRect(), [x,y,yaw,k]=b.at; return `translate(${r.left+x}px,${r.top+y}px) translate(-50%,-50%) rotate(${yaw}deg) scale(${k})`; }
function lean(){ const [ax,ay]=angles(); open.in.style.transform=`perspective(900px) rotateX(${ax*2}deg) rotateY(${ay*2}deg)`; }
function spotlight(b){
  if(open||!b.at)return;
  const fly=document.createElement('div'), inn=b.el.cloneNode(true); fly.className='fly'; inn.className='boat'; inn.removeAttribute('style'); inn.removeAttribute('role'); inn.removeAttribute('tabindex');
  inn.querySelector('.shade').removeAttribute('style'); inn.style.width=STACK.card+'px'; const t=b.tag0; inn.querySelector('.tag').style.transform=`translate(-50%,-50%) translate(${t[0]}px,${t[1]}px) rotate(${t[2]}deg)`;
  const say=document.createElement('p'); say.className='say'; say.innerHTML=b.c[8];
  fly.append(inn); spotEl.replaceChildren(fly,say); spotEl.setAttribute('aria-label',b.c[0]); spotEl.hidden=false;
  open={b,fly,in:inn,y:scrollY}; b.el.style.visibility='hidden'; was=null; falling=null;
  say.style.top=innerHeight/2+b.el.offsetHeight/2*Math.max(stack,.94)+34+'px';
  const home=`translate(${innerWidth/2}px,${innerHeight/2}px) translate(-50%,-50%) scale(${Math.max(stack,.94)})`; fly.style.transform=home;
  spotEl.getBoundingClientRect(); spotEl.classList.add('on');
  if(!still.matches)fly.animate([{transform:away(b)},{transform:home}],{duration:520,easing:EASE});
  spotEl.focus({preventScroll:true});
}
function close(now){
  if(!open||(open.leaving&&!now))return; const o=open;
  const done=()=>{ if(open!==o)return; open=null; o.b.el.style.visibility=''; spotEl.hidden=true; spotEl.replaceChildren(); nextDrop=Math.max(nextDrop,clock+1.5); };
  spotEl.classList.remove('on'); if(now===true||still.matches){ done(); return; }
  o.leaving=true; o.b.el.focus({preventScroll:true});
  const a=o.fly.animate([{transform:o.fly.style.transform},{transform:away(o.b)}],{duration:380,easing:EASE,fill:'forwards'}); a.onfinish=done; setTimeout(done,600);
}
spotEl.addEventListener('click',e=>{ if(open&&!e.target.closest('.fly'))close(); });
addEventListener('scroll',()=>{ if(open&&Math.abs(scrollY-open.y)>24)close(); },{passive:true});
addEventListener('keydown',e=>{ if(open&&e.key==='Escape'){ e.stopPropagation(); close(); } else if(stack&&!open&&(e.key==='Enter'||e.key===' ')){ const b=boats.find(b=>b.el===document.activeElement); if(b){ e.preventDefault(); allIn(); place(); spotlight(b); } } },true);

/* ---------- touch the water ---------- */
if(still.matches)allIn();
let was=null;
const spot=e=>{ const r=pond.getBoundingClientRect(); return under(e.clientX-r.left,e.clientY-r.top); };
pond.addEventListener('click',e=>{ const b=stack&&boats.find(b=>b.el.contains(e.target)); if(b){ if(b.in>.5)spotlight(b); return; } if(!still.matches){ const [x,y]=spot(e); drop(x,y,.8); if(opts.onDrop)opts.onDrop(true); } });
pond.addEventListener('pointermove',e=>{
  if(still.matches)return;
  const [x,y]=spot(e);
  if(was&&e.timeStamp-was[2]<120){
    const d=Math.hypot(x-was[0],y-was[1]), a=Math.min(d,40)*.0035*WAKE*RIPPLE, n=Math.min(8,Math.ceil(d/14));
    for(let i=1;i<=n;i++)push(was[0]+(x-was[0])*i/n,was[1]+(y-was[1])*i/n,13,-a/Math.sqrt(n));
  }
  if(was)stir(1.8);
  was=[x,y,e.timeStamp];
});
pond.addEventListener('pointerleave',()=>was=null);

const image=src=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=src; });
let pics;
function loadGL(){ setupGL(); upload(1,pics[0]); upload(2,pics[1]); ready=true; pond.classList.add('gl'); }
canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); ready=false; pond.classList.remove('gl'); });
canvas.addEventListener('webglcontextrestored',()=>{ loadGL(); drawTitle(); });

async function load(){
  await Promise.race([Promise.all([document.fonts.load('700 160px Montserrat','myAI'),document.fonts.load('italic 700 160px "Libre Bodoni"','loop'),document.fonts.load('400 14px Montserrat')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
  layout(); place();
  try{ pics=await Promise.all([image('img/loop-water.webp'),image('img/loop-paper.jpg')]); if(gl){ loadGL(); drawTitle(); } }
  catch(err){ console.warn('loop: plain background',err); }
  loaded=true; paint(); show(seen);
}
function refit(){ layout(); place(); if(still.matches&&loaded)rest(); else paint(); }
layout(); place(); load();
new IntersectionObserver(es=>show(es[es.length-1].isIntersecting)).observe(pond);
return {enter(){ since=tune=null; for(const b of boats)b.in=0; }, fresh(){ if(!falling&&clock-hitAt>2.5)nextDrop=Math.min(nextDrop,clock+.15); }, cam,refit,advance,place,paint,boats,drop,show,titleAt};
}
