// Ice cubes in a tapered cup, in centimetres, grams and seconds.
// Rounded boxes solved with substepped position-based dynamics. The cup is moved by the hand,
// the coffee surface is a damped pendulum (first sloshing mode), and the ice floats on it.
export const CUP={H:12.6,rb:2.95,rt:4.45,wall:.09,floor:.4,level:10.7};
export const innerR=y=>CUP.rb+(CUP.rt-CUP.rb)*y/CUP.H-CUP.wall;
const G=981,RHO=.917,ROUND=.26;
const slope=(CUP.rt-CUP.rb)/CUP.H,sn=1/Math.hypot(1,slope);

export const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qnorm=q=>{const l=1/Math.hypot(...q);q[0]*=l;q[1]*=l;q[2]*=l;q[3]*=l;return q};
export const rot=(q,v)=>{const [x,y,z,w]=q,tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);
 return [v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]};
export const conj=q=>[-q[0],-q[1],-q[2],q[3]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

// surface points of a cube: 8 corners and 12 edge midpoints
const PTS=[];
for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1])if((x===0)+(y===0)+(z===0)<2)PTS.push([x,y,z]);

export function createIce(n,rand=Math.random){
 const cubes=[];
 for(let i=0;i<n;i++){
  const h=[1.12+rand()*.2,1.06+rand()*.2,1.1+rand()*.2],m=8*h[0]*h[1]*h[2]*RHO;
  const a=i*2.4,r=1.5;
  cubes.push({h,c:h.map(v=>v-ROUND),m,im:1/m,
   ii:[3/(m*(h[1]**2+h[2]**2)),3/(m*(h[0]**2+h[2]**2)),3/(m*(h[0]**2+h[1]**2))],
   p:[Math.cos(a)*r,3.5+i*.95,Math.sin(a)*r],q:qnorm([rand()-.5,rand()-.5,rand()-.5,rand()]),
   v:[0,0,0],w:[0,0,0],sub:1});
 }
 return cubes;
}

export function createWorld(n,rand){
 const W={cubes:createIce(n,rand),
  cup:{p:[0,0,0],q:[0,0,0,1],pp:[0,0,0],pq:[0,0,0,1],v:[0,0,0]},
  up:[0,1,0],slosh:[0,0],sv:[0,0],swirl:0,energy:0,hits:[]};

 const applyPush=(b,r,n,d)=>{ // move b by d along n at offset r, sharing it with rotation; returns nothing
  const k=d;b.p[0]+=n[0]*k*b.im;b.p[1]+=n[1]*k*b.im;b.p[2]+=n[2]*k*b.im;
  const t=rot(conj(b.q),cross(r,n));const l=[t[0]*b.ii[0]*k,t[1]*b.ii[1]*k,t[2]*b.ii[2]*k],o=rot(b.q,l);
  const dq=qmul([o[0],o[1],o[2],0],b.q);b.q[0]+=.5*dq[0];b.q[1]+=.5*dq[1];b.q[2]+=.5*dq[2];b.q[3]+=.5*dq[3];qnorm(b.q)};
 const gen=(b,r,n)=>{const t=rot(conj(b.q),cross(r,n));return b.im+t[0]*t[0]*b.ii[0]+t[1]*t[1]*b.ii[1]+t[2]*t[2]*b.ii[2]};
 const velAt=(b,r)=>{const c=cross(b.w,r);return [b.v[0]+c[0],b.v[1]+c[1],b.v[2]+c[2]]};

 // cp,cq: pose of the cup at the end of this step
 W.step=(dt,cp,cq)=>{
  const cup=W.cup;
  cup.pp=cup.p;cup.pq=cup.q;cup.p=cp;cup.q=cq;
  const mid=rot(cq,[0,CUP.level,0]),midP=rot(cup.pq,[0,CUP.level,0]);
  const cv=[0,1,2].map(i=>(cp[i]+mid[i]-cup.pp[i]-midP[i])/dt);
  const acc=[0,1,2].map(i=>Math.max(-2600,Math.min(2600,(cv[i]-cup.v[i])/dt)));cup.v=cv;
  // coffee surface
  const om2=1.84*G/innerR(CUP.level),om=Math.sqrt(om2);
  for(const [k,ax] of[[0,0],[1,2]]){
   const target=-acc[ax]/G;
   W.sv[k]+=(om2*(target-W.slosh[k])-2*.085*om*W.sv[k])*dt;
   W.slosh[k]+=W.sv[k]*dt;
   if(Math.abs(W.slosh[k])>.62){W.slosh[k]=.62*Math.sign(W.slosh[k]);W.sv[k]*=-.2}
  }
  const up=(()=>{const x=-W.slosh[0],z=-W.slosh[1],l=1/Math.hypot(x,1,z);return [x*l,l,z*l]})();
  // up is the surface normal: a surface rising toward +x has its normal leaning to -x
  W.up=up;
  const axis=rot(cq,[0,1,0]),mw=[cp[0]+mid[0],cp[1]+mid[1],cp[2]+mid[2]];W.mid=mw;
  const dq=qmul(cq,conj(cup.pq)),s=dq[3]<0?-1:1,yaw=2*s*dot(dq,axis)/dt;
  W.swirl+=(yaw-W.swirl)*(1-Math.exp(-dt/.45));
  W.energy+=((Math.hypot(W.sv[0],W.sv[1])*.12+Math.hypot(...W.slosh)*.8)-W.energy)*(1-Math.exp(-dt/(.25)));

  for(const b of W.cubes){
   b.op=[...b.p];b.oq=[...b.q];
   // submerged part from the cube's own support along the surface normal
   const l=rot(conj(b.q),up),ext=Math.abs(l[0])*b.h[0]+Math.abs(l[1])*b.h[1]+Math.abs(l[2])*b.h[2];
   const d=(b.p[0]-mw[0])*up[0]+(b.p[1]-mw[1])*up[1]+(b.p[2]-mw[2])*up[2];
   const sub=Math.max(0,Math.min(1,.5-d/(2*ext*.86)));b.sub=sub;
   const add=1+.5*sub*(1/RHO),lift=G*sub/RHO/add;
   b.v[1]-=G/add*dt;b.v[0]+=up[0]*lift*dt;b.v[1]+=up[1]*lift*dt;b.v[2]+=up[2]*lift*dt;
   // drag toward the moving coffee
   const r=[b.p[0]-cp[0],b.p[1]-cp[1],b.p[2]-cp[2]],sw=cross(axis,r);
   const kv=1-Math.exp(-(.15+5.5*sub)*dt),kw=1-Math.exp(-(.3+4.5*sub)*dt);
   for(let i=0;i<3;i++){b.v[i]+=(cv[i]+sw[i]*W.swirl-b.v[i])*kv;b.w[i]+=(axis[i]*W.swirl-b.w[i])*kw}
   // righting torque: buoyancy acts where the cube is under water
   if(sub>.02&&sub<.98){const wd=[0,0,0];let c=0;for(const s of PTS){const o=rot(b.q,[s[0]*b.h[0],s[1]*b.h[1],s[2]*b.h[2]]);
     const e=d+dot(o,up);if(e<0){wd[0]+=o[0];wd[1]+=o[1];wd[2]+=o[2];c++}}
    if(c){const F=b.m*G*sub/RHO*.55/c,t=rot(conj(b.q),cross(wd,up));const wl=rot(b.q,[t[0]*F*b.ii[0]*dt,t[1]*F*b.ii[1]*dt,t[2]*F*b.ii[2]*dt]);for(let i=0;i<3;i++)b.w[i]+=wl[i]}}
   for(let i=0;i<3;i++)b.p[i]+=b.v[i]*dt;
   const wq=qmul([b.w[0],b.w[1],b.w[2],0],b.q);for(let i=0;i<4;i++)b.q[i]+=.5*dt*wq[i];qnorm(b.q);
  }

  // cube against cube
  const C=W.cubes;
  for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){
   const A=C[i],B=C[j],dx=[A.p[0]-B.p[0],A.p[1]-B.p[1],A.p[2]-B.p[2]];
   const R=Math.hypot(...A.h)+Math.hypot(...B.h);if(dot(dx,dx)>R*R)continue;
   for(const [P,Q] of[[A,B],[B,A]])for(const s of PTS){
    const r=rot(P.q,[s[0]*P.c[0],s[1]*P.c[1],s[2]*P.c[2]]);
    const l=rot(conj(Q.q),[P.p[0]+r[0]-Q.p[0],P.p[1]+r[1]-Q.p[1],P.p[2]+r[2]-Q.p[2]]);
    const q=[Math.abs(l[0])-Q.c[0],Math.abs(l[1])-Q.c[1],Math.abs(l[2])-Q.c[2]];
    const mx=Math.max(...q);if(mx>2*ROUND)continue;
    let nl,dist;
    if(mx>0){const o=q.map(v=>Math.max(v,0));dist=Math.hypot(...o);if(dist>2*ROUND)continue;nl=o.map((v,k)=>v/dist*Math.sign(l[k]||1))}
    else{dist=mx;const k=q.indexOf(mx);nl=[0,0,0];nl[k]=Math.sign(l[k]||1)}
    const pen=2*ROUND-dist;if(pen<=0)continue;
    const n=rot(Q.q,nl),rq=[P.p[0]+r[0]-n[0]*ROUND-Q.p[0],P.p[1]+r[1]-n[1]*ROUND-Q.p[1],P.p[2]+r[2]-n[2]*ROUND-Q.p[2]];
    const rel=dot(velAt(P,r),n)-dot(velAt(Q,rq),n);if(rel<-9)W.hits.push(-rel,0);
    const k=Math.min(pen,.06)*.8/(gen(P,r,n)+gen(Q,rq,n));
    applyPush(P,r,n,k);applyPush(Q,rq,n,-k);
   }
  }
  // cube against the cup
  const iq=conj(cq);
  for(const b of C)for(const s of PTS){
   let r=rot(b.q,[s[0]*b.c[0],s[1]*b.c[1],s[2]*b.c[2]]);
   const l=rot(iq,[b.p[0]+r[0]-cp[0],b.p[1]+r[1]-cp[1],b.p[2]+r[2]-cp[2]]);
   const rad=Math.hypot(l[0],l[2]);
   const push=(nl,pen)=>{const n=rot(cq,nl);const v=velAt(b,r),wc=dot(v,n)-dot(cv,n);if(wc<-9)W.hits.push(-wc,1);applyPush(b,r,n,Math.min(pen,.25)/gen(b,r,n))};
   const pw=(rad-innerR(l[1]))*sn+ROUND+.08;if(pw>0)push([-l[0]/rad*sn,slope*sn,-l[2]/rad*sn],pw);
   const pf=CUP.floor+ROUND-l[1];if(pf>0)push([0,1,0],pf);
   const pt=l[1]+ROUND-(CUP.H-.15);if(pt>0)push([0,-1,0],pt);
  }
  // velocities from what actually moved
  for(const b of C){
   for(let i=0;i<3;i++)b.v[i]=(b.p[i]-b.op[i])/dt;
   const d=qmul(b.q,conj(b.oq)),k=2/dt*(d[3]<0?-1:1);b.w=[d[0]*k,d[1]*k,d[2]*k];
   const sp=Math.hypot(...b.v);if(sp>160)b.v=b.v.map(v=>v*160/sp);
   const sw=Math.hypot(...b.w);if(sw>25)b.w=b.w.map(v=>v*25/sw);
  }
 };
 return W;
}
