import * as THREE from 'three';
import {CUP,createWorld,rot,conj,qmul} from './physics.js';
import {N_ICE,common,bgV,bgF,cupV,cupF,solidV,lidF,paperF,sandV,sandF} from './shaders.js';

// Two pages use this file: cup3d.html (the cup alone, with its own buttons) and the home page,
// marked data-cup="site", which drives the cup through the exported `cup`.
const SITE=document.documentElement.dataset.cup==='site';
const $=i=>document.getElementById(i)||document.createElement('i'); // controls the home page does not have
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const asset=f=>new URL(f,import.meta.url).href;
const saved=window.claude?.hot?.data||{};
const st={lid:saved.lid??true,top:saved.top??false,sound:saved.sound??!SITE,yaw:saved.yaw??0};
const fail=m=>{$('load').classList.remove('done');$('load').textContent=m};

/* ---------- renderer ---------- */
const canvas=$('c');
let R;try{R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:SITE,powerPreference:'high-performance'})}catch(e){fail('جهازك ما يشغّل الـ3D، جرّب متصفح ثاني');throw e}
R.outputColorSpace=THREE.LinearSRGBColorSpace; // the shaders write display values themselves
R.toneMapping=THREE.NoToneMapping;R.autoClear=false;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,1,400);
const shared={uCupP:{value:new THREE.Vector3()},uCupM:{value:new THREE.Matrix3()},uTime:{value:0},uLid:{value:1},uWind:{value:3},uGust:{value:0},uRug:{value:null}};
const mat=(v,f,u={},o={})=>new THREE.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:{...shared,...u},...o});

const bgU={uInvPV:{value:new THREE.Matrix4()}};
const bgG=new THREE.BufferGeometry();bgG.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const bg=new THREE.Mesh(bgG,mat(bgV,bgF,bgU,{depthTest:false,depthWrite:false}));bg.frustumCulled=false;bg.renderOrder=-1;S.add(bg);

/* ---------- cup ---------- */
const cup=new THREE.Group();S.add(cup);
const PRINT_Y=[1.0,12.5],outerR=y=>CUP.rb+(CUP.rt-CUP.rb)*y/CUP.H;
const cupU={uCam:{value:new THREE.Vector3()},uIP:{value:[]},uIH:{value:[]},uIQ:{value:[]},uLn:{value:new THREE.Vector3(0,1,0)},uLd:{value:CUP.level},uRip:{value:0}};
// the open mouth: everything inside is traced from this disc
{const g=new THREE.CircleGeometry(CUP.rt-.085,128);g.rotateX(-Math.PI/2);g.translate(0,CUP.H,0);cup.add(new THREE.Mesh(g,mat(cupV,cupF,cupU)))}
const paperU={uPrint:{value:null},uPrintB:{value:null},uSwap:{value:0},uPrintY:{value:new THREE.Vector2(...PRINT_Y)},uPlain:{value:0}};
{const V=a=>a.map(p=>new THREE.Vector2(...p)),m=mat(solidV,paperF,paperU),plain=mat(solidV,paperF,{...paperU,uPlain:{value:1}});
 const wall=[];for(let i=0;i<=24;i++){const y=1.0+(CUP.H-1.0)*i/24;wall.push([outerR(y),y])}
 cup.add(new THREE.Mesh(new THREE.LatheGeometry(V(wall),200),m));
 cup.add(new THREE.Mesh(new THREE.LatheGeometry(V([[0,.12],[2.6,.12],[2.72,.02],[2.80,0],[2.87,.03],[2.90,.1],[2.96,.96]]),160),plain));
 cup.add(new THREE.Mesh(new THREE.LatheGeometry(V([[2.93,1.02],[3.02,.955],[3.055,.965],[outerR(1.0),1.0]]),160),plain));
 const rim=new THREE.Mesh(new THREE.TorusGeometry(CUP.rt+.035,.135,16,180),plain);rim.rotation.x=Math.PI/2;rim.position.y=CUP.H-.01;
 rim.geometry.rotateX(Math.PI/2);rim.rotation.x=0;cup.add(rim)}

/* ---------- black lid, shaped like the white one in the reference ---------- */
const lid=new THREE.Group();cup.add(lid);
{const m=mat(solidV,lidF,{uHole:{value:0}},{side:THREE.DoubleSide}),hole=mat(solidV,lidF,{uHole:{value:1}},{side:THREE.DoubleSide});
 // profile from the skirt up: rolled edge, wide shoulder, tall sloped wall, rounded lip
 const P=[[4.50,-.62],[4.66,-.66],[4.77,-.56],[4.80,-.36],[4.79,-.10],[4.76,.12],[4.68,.26],[4.52,.33],[4.38,.36],[4.30,.42],[4.25,.56],[4.19,.90],[4.12,1.30],[4.07,1.56],[4.00,1.68],[3.88,1.73],[3.72,1.73]].map(p=>new THREE.Vector2(...p));
 const prof=new THREE.SplineCurve(P).getPoints(90),top=1.73,SEG=400,RINGS=110;
 for(let i=1;i<=RINGS;i++)prof.push(new THREE.Vector2(3.72*(1-i/RINGS)+.0005,top));
 const g=new THREE.LatheGeometry(prof,SEG),p=g.attributes.position,ss=THREE.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(y<top-.004||r>3.73)continue;
  // sip side (-z) stays high like the reference; the rest is a shallow moon-shaped well
  const well=ss(3.62-r,0,.30)*ss(z+1.85-.06*x*x,0,.62);
  const nose=.55*Math.exp(-(x*x/2.6+(z+1.05)**2/.55));                // soft bridge into the well
  const ring=.05*Math.exp(-(((r-1.75)/.07)**2))*well;                  // moulded ring
  p.setY(i,y-.62*well*(1-Math.min(.8,nose))+ring)}
 g.computeVertexNormals();
 {const n=g.attributes.normal,rows=prof.length;for(let j=0;j<rows;j++){const a=j,b=SEG*rows+j,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
 const shell=new THREE.Mesh(g,m);lid.add(shell);
 const slot=(w,r,y,z,mt,h)=>{const s=new THREE.Shape(),k=w/2;s.absarc(k,0,r,-Math.PI/2,Math.PI/2);s.absarc(-k,0,r,Math.PI/2,Math.PI*1.5);
  const e=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:mt===m,bevelSize:.035,bevelThickness:.03,bevelSegments:4,curveSegments:20});e.rotateX(-Math.PI/2);const o=new THREE.Mesh(e,mt);o.position.set(0,y,z);lid.add(o)};
 slot(.62,.27,top-.02,-2.75,m,.035);slot(.62,.18,top+.02,-2.75,hole,.03);
 const vent=new THREE.Mesh(new THREE.CircleGeometry(.055,20),hole);vent.rotation.x=-Math.PI/2;vent.position.set(0,top-.60,2.5);lid.add(vent)}

/* ---------- print: the approved black cup artwork, logo and line ---------- */
const img=new Image();img.src=asset('band.webp');
const fonts=Promise.race([Promise.all([document.fonts.load('200px Marcellus','SADUNE'),document.fonts.load('700 200px "Noto Kufi Arabic"','قهوتك زاهبة')]),new Promise(r=>setTimeout(r,5000))]);
const imgB=new Image();
// the woven rust line under the camels: diamonds between two rules
function creamBand(g,W,top,bot,k){const h=bot-top,n=36,s=W/n,m=(top+bot)/2,a=h*.40;g.save();g.fillStyle=g.strokeStyle='#8E3A28';g.lineWidth=.05*k;
 g.fillRect(0,top-.05*k,W,.07*k);g.fillRect(0,bot-.02*k,W,.07*k);
 const dia=(x,q)=>{g.beginPath();g.moveTo(x,m-a*q);g.lineTo(x+s*.40*q,m);g.lineTo(x,m+a*q);g.lineTo(x-s*.40*q,m);g.closePath()};
 for(let i=0;i<=n;i++){const x=i*s;dia(x,.86);g.stroke();dia(x,.42);g.fill();for(const d of[-1,1]){g.beginPath();g.moveTo(x+s/2-s*.34,m+d*a);g.lineTo(x+s/2+s*.34,m+d*a);g.lineTo(x+s/2,m+d*a*.28);g.fill()}}
 g.restore()}
function drawPrint(light){ // light = the cream cup
 const W=Math.min(SITE&&matchMedia('(pointer: coarse)').matches?3072:4096,R.capabilities.maxTextureSize),mid=CUP.rb+(CUP.rt-CUP.rb)*(PRINT_Y[0]+PRINT_Y[1])/2/CUP.H,ppc=W/(2*Math.PI*mid),H=Math.round((PRINT_Y[1]-PRINT_Y[0])*ppc);
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const k=ppc,Y=y=>H-(y-PRINT_Y[0])*k,cream=light?'#2C1C14':'#EEE5D3',ground=light?'#EADFCB':'#1b1613';
 g.fillStyle=ground;g.fillRect(0,0,W,H);
 const n=4,tw=W/n,art=light?imgB:img,th=tw*art.height/art.width*.98,y0=Y(light?3.05:1.4)-th;
 if(light)g.globalCompositeOperation='multiply';
 for(let i=0;i<n;i++)g.drawImage(art,Math.floor(i*tw),y0,Math.ceil(tw)+1,th);
 g.globalCompositeOperation='source-over';
 if(light)creamBand(g,W,Y(2.75),Y(1.75),k);
 // SADU ◆ DUNE, front
 const cy=Y(9.45);g.fillStyle=g.strokeStyle=cream;g.lineWidth=.045*k;g.lineJoin='round';g.textBaseline='middle';g.font=`${1.30*k}px Marcellus, serif`;const sp=.05*k;
 const wid=w=>[...w].reduce((a,ch)=>a+g.measureText(ch).width+sp,-sp),a=wid('SADU'),b=wid('DUNE'),gap=.80*k,T=a+gap+b;let x=W/2-T/2;
 const put=w=>{for(const ch of w){g.fillText(ch,x,cy);g.strokeText(ch,x,cy);x+=g.measureText(ch).width+sp}x-=sp};
 g.textAlign='left';put('SADU');const dx=x+gap/2,d=.17*k;g.fillStyle='#B23A22';g.beginPath();g.moveTo(dx,cy-d);g.lineTo(dx+d,cy);g.lineTo(dx,cy+d);g.lineTo(dx-d,cy);g.fill();
 g.fillStyle=cream;x+=gap;put('DUNE');
 // قهوتك زاهبة, back (on the seam)
 g.direction='rtl';g.textAlign='center';g.font=`700 ${1.12*k}px "Noto Kufi Arabic", sans-serif`;for(const s of[0,W])g.fillText('قهوتك زاهبة',s,Y(9.6));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());t.minFilter=THREE.LinearMipmapLinearFilter;return t}

/* ---------- the rug: woven cell by cell in the brand colours ---------- */
function drawRug(){
 const C=8,NX=256,NY=128,c=document.createElement('canvas');c.width=NX*C;c.height=NY*C;const g=c.getContext('2d');
 const CR=[206,182,144],BR=[50,30,20],CA=[122,78,50],RU=[132,40,24];
 const cell=(i,j)=>{const m=j<NY/2?NY/2-1-j:j-NY/2; // rows counted from the middle line
  if(m<8){const d=Math.abs((i%16)-8)+m;return d<3?CR:d<5?BR:CA}
  if(m<11)return BR;if(m<12)return CR;if(m<14)return RU;if(m<15)return CR;if(m<16)return BR;
  if(m<43){const d=Math.abs((i%32)-16)+Math.abs(m-29),k=Math.abs(((i+16)%32)-16)+Math.min(m-15,43-m);
   if(d<=2)return CA;if(d<=5)return RU;if(d<=8)return BR;if(d<=10)return CR;if(d<=12)return BR;return k<=3?CA:BR}
  if(m<44)return CR;if(m<47)return CA;if(m<48)return CR;
  if(m<54)return Math.abs((i%12)-6)<m-47.5?CA:BR;
  if(m<56)return BR;return m<62?CA:BR};
 let s=5;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let j=0;j<NY;j++){const row=.95+rn()*.10;for(let i=0;i<NX;i++){const k=row*(.95+rn()*.10),q=cell(i,j);g.fillStyle=`rgb(${q.map(v=>Math.min(255,v*k)|0)})`;g.fillRect(i*C,j*C,C,C)}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;return t}
shared.uRug.value=drawRug();

/* ---------- drifting grains ---------- */
const sandU={uPx:{value:1}};let grains;
{const n=1300,a=new Float32Array(n*4),g=new THREE.BufferGeometry();for(let i=0;i<a.length;i++)a[i]=Math.random();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('seed',new THREE.BufferAttribute(a,4));
 const p=new THREE.Points(g,mat(sandV,sandF,sandU,{transparent:true,depthWrite:false}));p.frustumCulled=false;p.renderOrder=5;S.add(grains=p)}

/* ---------- physics + hand ---------- */
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const W=createWorld(N_ICE,rnd),H=1/240;
const spring=(x=0)=>({x,v:0,t:x});
const h={yaw:spring(st.yaw),px:spring(),pz:spring(),tx:spring(),tz:spring(),up:spring()};
const go=(s,w,dt)=>{s.v+=((s.t-s.x)*w*w-2*w*.92*s.v)*dt;s.x+=s.v*dt};
let shakeT=-1,held=false,spin=0;
const q3=(ax,a)=>{const s=Math.sin(a/2);return [ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(a/2)]};
function hand(dt){
 let sx=0,sr=0;
 if(shakeT>=0){shakeT+=dt;const D=1.35,e=Math.min(1,shakeT*5)*Math.min(1,Math.max(0,(D-shakeT)*4)),a=Math.sin(shakeT*2*Math.PI*2.7);sx=1.3*a*e;sr=-.13*a*e;if(shakeT>D)shakeT=-1}
 const busy=held||shakeT>=0;
 h.up.t=busy?.55:0;
 const kx=h.px.t,kr=h.tz.t;h.px.t=kx+sx;h.tz.t=kr+sr;
 if(!held&&spin)h.yaw.t+=spin*dt,spin*=Math.exp(-dt*2.2);
 go(h.yaw,swapK!==swapT&&!held?6:18,dt);go(h.px,busy?24:13,dt);go(h.pz,13,dt);go(h.tx,held?18:12,dt);go(h.tz,busy?22:12,dt);go(h.up,held?14:10,dt);
 h.px.t=kx;h.tz.t=kr;
 const lean=Math.max(-.2,Math.min(.2,-h.px.v*.006));
 const tilt=qmul(q3([0,0,1],h.tz.x+lean),q3([1,0,0],h.tx.x)),q=qmul(tilt,q3([0,1,0],h.yaw.x));
 const ax=rot(tilt,[0,1,0]),c=5.2,low=CUP.rb*Math.sqrt(Math.max(0,1-ax[1]*ax[1]));
 return [[h.px.x-ax[0]*c,Math.max(0,h.up.x)+low,h.pz.x-ax[2]*c],q];
}
function step(){const [p,q]=hand(H);W.step(H,p,q)}
const REST=[[1.634,5.98,0.659,-0.295,-0.555,0.579,0.52],[0.539,5.068,-1.594,0.017,-0.717,-0.678,0.162],[-1.555,7.02,-1.058,-0.052,-0.076,0.152,0.984],[-1.006,5.451,1.574,-0.016,0.664,-0.73,0.159],[-1.54,7.626,1.369,-0.162,0.73,0.664,-0.013],[1.167,7.625,-1.64,0.51,-0.438,0.433,0.601],[1.198,7.953,1.843,0.045,0.424,0.183,0.886],[-1.467,9.699,-1.412,-0.721,0.064,0.69,0.02],[2.416,9.629,0.215,0.261,0.456,0.072,0.848],[-2.025,9.9,1.157,-0.121,0.634,0.052,0.762],[1.217,9.956,-2.356,-0.33,0.296,-0.675,0.589],[0.241,9.937,2.424,0.187,-0.74,0.007,0.646],[-1.622,9.866,-1.654,-0.828,0.42,-0.202,0.311]];
W.cubes.forEach((b,i)=>{b.p=REST[i].slice(0,3);b.q=REST[i].slice(3)});st.yaw=0; // the ice starts already settled, so opening the page costs nothing
W.hits.length=0;

/* ---------- sound: ice on ice, ice on plastic ---------- */
let ac=null,lastHit=0,noise;
function wake(){if(!st.sound)return;try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();const n=ac.sampleRate*.08|0;noise=ac.createBuffer(1,n,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2}if(ac.state!=='running')ac.resume()}catch(e){ac=null}}
function clink(speed,wall){const t=ac.currentTime,v=Math.min(1,(speed-7)/55)**1.3*.22;if(v<.004)return;
 const out=ac.createGain();out.gain.value=v;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=wall?3200:7000;out.connect(lp).connect(ac.destination);
 const f=(wall?1250:2500)*(1+Math.random()*.55);
 for(const [k,a,d] of[[1,1,.055],[1.63,.55,.04],[2.71,.3,.025]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(a*.5,t);g.gain.exponentialRampToValueAtTime(.0005,t+d*(wall?.8:1.4));o.connect(g).connect(out);o.start(t);o.stop(t+.12)}
 const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type='bandpass';b.frequency.value=wall?900:2600;b.Q.value=.8;g.gain.value=wall?1.1:.5;s.connect(b).connect(g).connect(out);s.start(t)}
function hits(now){const a=W.hits;if(a.length&&st.sound&&ac?.state==='running'&&now-lastHit>38){let m=0,k=0;for(let i=0;i<a.length;i+=2)if(a[i]>m){m=a[i];k=a[i+1]}clink(m,k);lastHit=now}a.length=0}

/* ---------- touch ---------- */
const ptr=new Map();let sx=0,sy=0,lx=0,lt=0,vx=0,pinch=0,zoom=1,zoomT=1;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);wake();$('hint').classList.add('hide');
 if(ptr.size===1){held=true;spin=vx=0;sx=lx=e.clientX;sy=e.clientY;lt=e.timeStamp}else pinch=gap()});
const gap=()=>{const [a,b]=[...ptr.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
canvas.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size>1){if(SITE)return;const g=gap();if(pinch>0)zoomT=lim(zoomT*g/pinch,.8,2.1);pinch=g;return}
 const u=Math.min(innerWidth,520),dx=e.clientX-lx,dt=Math.max(1,e.timeStamp-lt);lx=e.clientX;lt=e.timeStamp;
 h.yaw.t+=dx/u*4.2;vx+=(dx/u*4.2/dt*1000-vx)*.35;
 h.px.t=1.9*Math.tanh((e.clientX-sx)/u*1.7);
 const ty=(e.clientY-sy)/u*1.5;h.tx.t=lim(ty,-.28,st.lid?.5:.30)});
const end=e=>{if(!ptr.delete(e.pointerId))return;if(ptr.size===1){const [p]=ptr.values();sx=lx=p[0];sy=p[1];return}
 if(!ptr.size){held=false;h.px.t=0;h.tx.t=0;spin=e.timeStamp-lt<80?lim(vx,-7,7):0;wake();save()}};
canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
if(!SITE)canvas.addEventListener('wheel',e=>{e.preventDefault();zoomT=lim(zoomT*Math.exp(-e.deltaY*.0012),.8,2.1)},{passive:false});
let keyT=0;canvas.addEventListener('keydown',e=>{const k=e.key;if(k==='ArrowLeft')h.yaw.t-=.35;else if(k==='ArrowRight')h.yaw.t+=.35;else if(k==='ArrowDown'||k==='ArrowUp'){h.tx.t=k==='ArrowDown'?.34:-.25;clearTimeout(keyT);keyT=setTimeout(()=>h.tx.t=0,500)}else if(k===' ')shake();else return;e.preventDefault()});

function shake(){wake();if(shakeT<0)shakeT=0;$('hint').classList.add('hide')}
$('bShake').onclick=shake;
$('bTurn').onclick=()=>{wake();spin=0;const k=Math.round(h.yaw.t/Math.PI)+1;h.yaw.t=k*Math.PI;save()};
let touched=false;$('bLid').onclick=()=>{wake();touched=true;st.lid=!st.lid;sync()};
$('bTop').onclick=()=>{wake();st.top=!st.top;if(st.top)st.lid=false;touched=true;sync()};
$('snd').onclick=()=>{st.sound=!st.sound;wake();sync()};
const save=()=>window.claude?.hot?.snapshot?.(()=>({lid:st.lid,top:st.top,sound:st.sound,yaw:h.yaw.t%(2*Math.PI)}));
function sync(){$('bLid').setAttribute('aria-pressed',!st.lid);$('bLid').textContent=st.lid?'شلّ الغطا':'ركّب الغطا';$('bTop').setAttribute('aria-pressed',st.top);$('snd').setAttribute('aria-pressed',st.sound);save()}
sync();

/* ---------- frame ---------- */
let swapT=0,swapK=0,lidK=st.lid?0:1,elev=st.top?1.12:.44,dpr=Math.min(devicePixelRatio||1,2),sum=0,cnt=0,before=0,prev=0,locked=false;
let ready=false,vw=1,vh=1,shift=[0,0],shiftT=[0,0];
const size=()=>{vw=canvas.clientWidth||innerWidth;vh=canvas.clientHeight||innerHeight;sandU.uPx.value=vh*dpr/(2*Math.tan(cam.fov*Math.PI/360));
 R.setPixelRatio(dpr);R.setSize(vw,vh,false);cam.aspect=vw/vh;cam.updateProjectionMatrix();if(ready){place(1e-4);R.render(S,cam)}};
const v3=new THREE.Vector3(),m4=new THREE.Matrix4(),tq=new THREE.Quaternion();
for(let i=0;i<N_ICE;i++){cupU.uIP.value.push(new THREE.Vector3());cupU.uIQ.value.push(new THREE.Vector4());cupU.uIH.value.push(new THREE.Vector3(...W.cubes[i].h))}
function place(dt){
 const e=1-Math.exp(-dt*(reduce?60:4.2));
 lidK+=((st.lid?0:1)-lidK)*(1-Math.exp(-dt*(reduce?60:3.4)));if(Math.abs(lidK-(st.lid?0:1))<.0015)lidK=st.lid?0:1;
 if(swapK!==swapT){const d=dt/(reduce?.01:1.1);swapK=swapT>swapK?Math.min(swapT,swapK+d):Math.max(swapT,swapK-d)}paperU.uSwap.value=swapK*swapK*(3-2*swapK);
 elev+=(((st.top?1.12:st.lid?.44:.62))-elev)*e;zoom+=(zoomT-zoom)*Math.min(1,dt*10);
 cup.position.set(...W.cup.p);cup.quaternion.set(...W.cup.q);cup.updateMatrixWorld();
 // the lid lifts straight up and out of the frame
 const o=lidK*lidK;lid.position.set(0,CUP.H+o*24,0);lid.rotation.set(-lidK*.5,0,lidK*.35);lid.visible=lidK<.97;
 shared.uCupP.value.copy(cup.position);shared.uCupM.value.setFromMatrix4(m4.makeRotationFromQuaternion(cup.quaternion));shared.uLid.value=1-Math.min(1,lidK*6);
 const iq=conj(W.cup.q);
 W.cubes.forEach((b,i)=>{const l=rot(iq,[b.p[0]-W.cup.p[0],b.p[1]-W.cup.p[1],b.p[2]-W.cup.p[2]]),q=qmul(iq,b.q);cupU.uIP.value[i].set(...l);cupU.uIQ.value[i].set(...q)});
 const n=rot(iq,W.up);cupU.uLn.value.set(...n);cupU.uLd.value=n[1]*CUP.level;cupU.uRip.value=Math.min(.5,W.energy);
 // far enough for the cup to fit either way; looking a little above it leaves room for the dunes
 const k=Math.max(0,Math.min(1,(elev-.44)/.68)),dist=Math.max(34,17.4/cam.aspect)/zoom,ty=6.2;
 cam.position.set(0,ty+Math.sin(elev)*dist,Math.cos(elev)*dist);for(const i of[0,1])shift[i]+=(shiftT[i]-shift[i])*e;
 if(SITE)cam.setViewOffset(vw,vh,shift[0],shift[1],vw,vh);
 cam.lookAt(0,ty+(1-k)*3.4/zoom-k*.6,0);cam.updateMatrixWorld();
 cupU.uCam.value.copy(cup.worldToLocal(v3.copy(cam.position)));
 bgU.uInvPV.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();
}
let last=0,acc=0,gust=0,playing=true;
function advance(dt){acc=Math.min(acc+dt,.05);while(acc>=H){step();acc-=H}shared.uTime.value+=dt;
 // the breeze never stops; shaking or dragging the cup stirs the sand up
 const g=Math.min(1,Math.hypot(W.cup.v[0],W.cup.v[2])/26);gust+=(g-gust)*(1-Math.exp(-dt*(g>gust?9:1.1)));
 shared.uGust.value=gust;shared.uWind.value+=dt*(reduce?.0:.16+.55*gust)}
function frame(now){
 const raw=(now-last)/1000,dt=Math.min(.05,raw||.016);last=now;
 // Keep it smooth: lower the pixel count only if that really makes frames faster
 // (a phone in low power mode is capped at 30 a second whatever we do).
 if(raw>0&&raw<.25&&!locked){sum+=raw;if(++cnt===45){const avg=sum/cnt;sum=cnt=0;
  if(before&&avg>before*.88){dpr=prev;locked=true;size()}
  else if(avg>.0225&&dpr>1.1){before=avg;prev=dpr;dpr=Math.max(1.1,dpr*.8);size()}else before=0}}
 advance(dt);hits(now);place(dt);R.render(S,cam);
}
const run=()=>{if(!ready||window.__hold)return;const on=playing&&!document.hidden;last=performance.now();R.setAnimationLoop(on?frame:null);
 if(on&&!SITE&&!touched&&saved.lid==null){touched=true;setTimeout(()=>{if(st.lid&&!held){st.lid=false;sync()}},1500)}};
// the cream cup is fetched and drawn only when someone asks for it
let creamReady=null,want='camels',turned=0;
const needCream=()=>creamReady||(creamReady=(imgB.src=asset('cream.webp'),Promise.all([imgB.decode(),fonts])).then(()=>{paperU.uPrintB.value=drawPrint(true);R.initTexture(paperU.uPrintB.value)}).catch(e=>{creamReady=null;throw e}));
async function design(name){want=name;if(name==='cream')await needCream();if(want!==name)return;const t=name==='cream'?1:0;if(t===swapT)return;swapT=t;spin=0;if(!reduce)h.yaw.t+=(++turned%2?1:-1)*2*Math.PI}
// what the home page may do with the cup
export const cup3d={
 lid(on){st.lid=on},shake,design,prepare:needCream,
 face(back){const b=back?Math.PI:0,k=2*Math.PI;spin=0;h.yaw.t=b+k*Math.round((h.yaw.t-b)/k)},
 shift(x,y){shiftT=[x,y]}, // move the picture by this many pixels: left, up
 // the home page shows the cup alone, floating over the page, and ties it to the scroll
 float(on){bg.visible=grains.visible=!on;R.autoClear=on;R.setClearColor(0,0)},
 turn(d){h.yaw.t+=d},swap(v){swapK=swapT=v},zoom(z){zoomT=z},
 play(on){if(on!==playing){playing=on;run()}}};
window.sadu={design,get swap(){return swapK},set swap(v){swapK=swapT=v},W,h,st,advance,place,R,S,cam,shake,sync,size,set(o){if('zoom'in o)zoom=zoomT=o.zoom;if('elev'in o)elev=o.elev;if('lidK'in o)lidK=o.lidK;if('held'in o)held=o.held},
 async shot(){place(1e-4);R.render(S,cam);return canvas.toDataURL('image/jpeg',.93)}};
export const loaded=Promise.all([img.decode(),fonts]).then(async()=>{paperU.uPrint.value=drawPrint();size();place(1);await R.compileAsync(S,cam);
 R.render(S,cam);ready=true;new ResizeObserver(size).observe(canvas);$('load').classList.add('done');run();window.__ready=true});
loaded.catch(e=>{console.error(e);fail('ما قدرنا نحمّل الكوب، حدّث الصفحة')});
document.addEventListener('visibilitychange',run);
