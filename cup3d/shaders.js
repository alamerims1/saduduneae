// Every surface is shaded from one analytic scene: a sadu rug on the sand at sunset, soft dunes behind.
// What is inside the cup is ray traced per pixel through its open mouth: coffee, ice cubes, paper wall.
export const N_ICE=13;
export const common=/*glsl*/`
precision highp float;
uniform vec3 uCupP;uniform mat3 uCupM;uniform float uTime,uLid,uWind,uGust;uniform sampler2D uRug;
const vec3 L=vec3(-.7400,.5400,-.4010);              // low sun, behind the cup and to the left
const vec3 KEY=vec3(1.62,1.13,.66),SKY=vec3(.60,.47,.40);
const vec2 RUG=vec2(19.,9.5),WD=vec2(.95,.312);      // rug half size, wind direction
const float CH=12.6,RB=2.95,RT=4.45,WL=.09,FL=.4;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float boxLight(vec3 d,vec3 c,vec3 r,vec3 u,vec2 s,float e){float k=dot(d,c);if(k<.05)return 0.;vec2 p=vec2(dot(d,r),dot(d,u))/k;
 vec2 q=smoothstep(s+e,s-e,abs(p));return q.x*q.y;}
// evening sky, seen directly and in reflections
vec3 room(vec3 d,float soft){
 float y=max(d.y,0.),sd=max(dot(d,L),0.),az=max(dot(normalize(d.xz+1e-4),normalize(L.xz)),0.);
 vec3 c=mix(vec3(.90,.47,.235),vec3(.50,.36,.32),smoothstep(0.,.45,y));
 c+=vec3(.75,.36,.10)*exp(-y*6.)*(.12+.88*az*az);
 float k=1./(1.+soft*soft*90.);
 c+=vec3(1.,.72,.40)*(5.5*k*smoothstep(.975-soft*.35,1.,sd)+.55*pow(sd,6.));
 vec3 c2=normalize(vec3(.86,.34,.38));                       // a pale card on the right, for the lid and the ice
 c+=vec3(1.,.82,.64)*.9*boxLight(d,c2,normalize(cross(vec3(0,1,0),c2)),vec3(0,1,0),vec2(.16,.9),.06+soft);
 return c;}
vec2 capAxis(vec3 p,vec3 d){ // closest approach of ray p+td to the cup axis: (distance, height fraction)
 vec3 a=uCupP,b=uCupP+uCupM*vec3(0,CH+uLid*1.4,0),u=b-a,w=a-p;float A=dot(u,u),B=dot(u,d),D=dot(u,w),E=dot(d,w);
 float den=max(A-B*B,1e-3),s=clamp((B*E-D)/den,0.,1.);vec3 q=a+u*s;float t=max(dot(q-p,d),0.);return vec2(length(q-p-d*t),s);}
// one far dune: a soft crest with a sunny side and a shaded slip face; (colour, coverage)
vec4 dune(vec3 ro,vec3 rd,float z,float hgt,float seed,float blur){
 float t=(z-ro.z)/rd.z;if(t<=0.)return vec4(0);vec3 p=ro+rd*t;
 float x=p.x*.034+seed,a=sin(x*2.1)*.5+.5,b=sin(x*4.7+1.3)*.5+.5;
 float c=hgt*(.30+.62*a*a*(3.-2.*a)+.16*b);
 float cov=smoothstep(-blur,blur,c-p.y);
 float dep=(c-p.y)/hgt,sl=cos(x*2.1)*.9+cos(x*4.7+1.3)*.25;
 float lit=smoothstep(-.35,.45,sl+dep*.95*sin(x*3.+dep*2.6)+.15*sin(dep*7.+x*5.));
 vec3 col=mix(vec3(.235,.105,.062),vec3(.80,.40,.175),lit)*(1.-.14*dep)+vec3(.42,.20,.06)*exp(-max(dep,0.)*8.)*(.25+.75*lit);
 return vec4(col,cov);}
vec3 sandAt(vec3 p,float t){ // wind ripples under a raking sun
 float f=1./(1.+t*t*.00016),w=vn(p.xz*.11)*7.+vn(p.xz*.5)*1.1,ph=dot(p.xz,vec2(1.75,.55))+w;
 float rip=cos(ph)*.5+cos(ph*2.+.6)*.16;
 vec3 alb=vec3(.74,.44,.235)*(.93+.14*vn(p.xz*13.)*f+.05*(hash(floor(p.xz*26.))-.5)*f);
 return alb*(1.+.0*t)*(1.+rip*.30*f);}
vec3 floorCol(vec3 p,float t){
 // cup shadow, softer with distance and when the cup is lifted
 vec2 c=capAxis(p,L);float R=mix(RB,RT,c.y),h=length((p-uCupP).xz);
 float bl=.10+.075*max(h-RB,0.)+max(uCupP.y,0.)*.25,sh=smoothstep(R+bl,R-bl,c.x);
 float ao=1.-.66*exp(-max(h-RB*.95,0.)*.62)*exp(-max(uCupP.y,0.)*1.1);
 float sun=.50*(1.-sh);
 vec3 col=sandAt(p,t);
 // the rug
 float s7=sin(-.10),c7=cos(-.10);vec2 q=mat2(c7,s7,-s7,c7)*(p.xz-vec2(0.,1.2));
 q.y+=.10*sin(q.x*.33+1.)+.05*sin(q.x*.9);
 vec2 e=RUG-abs(q);float lod=clamp(log2(max(t,1.)/26.),0.,6.),fine=1./(1.+t*t*.0004);
 float cord=smoothstep(.24,.12,abs(fract(q.y/.62+.12*sin(q.x*2.+floor(q.y/.62)*4.))-.5)),fr=step(e.x,0.)*step(-1.9-.5*hash(vec2(floor(q.y/.62),sign(q.x))),e.x)*step(0.,e.y)*cord;
 float on=step(0.,min(e.x,e.y));
 float edge=max(-min(e.x,e.y),0.);col*=1.-.38*exp(-edge*2.2)*(1.-on)*step(p.z,p.z+1.); // the rug's own contact shade
 if(on+fr>.5){
  vec3 g=on>.5?textureLod(uRug,q/RUG*.5+.5,lod).rgb:vec3(.80,.68,.52);
  float row=q.y/.1484,rib=abs(sin(3.14159*row)),tw=sin(q.x*21.+floor(row)*2.4+rib*1.2);
  float bump=mix(.80,(.60+.42*rib)*(.90+.12*tw),fine);
  bump*=.94+.12*vn(vec2(q.x*2.2,floor(row)*.7));                           // uneven hand-spun yarn
  float fold=vn(q*vec2(.16,.24)+2.)-.5;bump*=1.+fold*.36;
  g*=bump*1.12;
  // blown sand settling in the weave, thick along the edges
  float m=vn(p.xz*.42+7.)*.55+vn(p.xz*1.7)*.25+vn(p.xz*6.)*.12+.42*exp(-min(e.x,e.y)*1.1)+.16*exp(-max(h-RB,0.)*1.3)*vn(p.xz*1.1);
  float gr=vn(p.xz*19.)*.75+vn(p.xz*37.)*.45;
  float cover=smoothstep(.62,.86,m+(gr-.6)*.22*fine-.10*rib*fine);
  col=mix(g,col*.98,cover*.92);
  vec2 sg=p.xz*9.,si=floor(sg);float sp=step(.955-.06*vn(p.xz*.6),hash(si+4.))*smoothstep(.17,.08,length(fract(sg)-.5-(vec2(hash(si),hash(si+9.))-.5)*.6))*fine;col=mix(col,vec3(.80,.52,.29),sp*.85);
 }
 // sand sheets sliding low over the ground with the wind
 vec2 wq=vec2(dot(p.xz,WD),dot(p.xz,vec2(-WD.y,WD.x)));wq.y+=.5*sin(wq.x*.22+uWind*.5);
 float st=vn(vec2(wq.x*.20-uWind*1.35,wq.y*.95))*.65+vn(vec2(wq.x*.55-uWind*3.1,wq.y*2.6))*.35;
 float gn=vn(vec2(wq.x*7.-uWind*30.,wq.y*13.));
 float sheet=smoothstep(.50,.86,st+.10*uGust)*(.35+.65*mix(.5,gn,fine))*(.34+.5*uGust);
 col=mix(col,vec3(.86,.56,.31),clamp(sheet,0.,.75));
 return col*(KEY*sun+SKY*.80*ao);}
vec3 world(vec3 ro,vec3 rd,float soft){
 vec3 r=room(rd,soft);
 float t=rd.y<-1e-3?-ro.y/rd.y:1e5;if(t<0.)return r;vec3 p=ro+rd*t;
 vec3 far=r;
 if(rd.z<-.05&&p.z<-24.){ // layered from far to near, a little out of focus
  vec3 hz=vec3(.90,.47,.25);
  vec4 d=dune(ro,rd,-130.,6.6,2.2,.42);far=mix(far,mix(d.rgb,hz,.60),d.a);
  d=dune(ro,rd,-95.,5.6,5.9,.34);far=mix(far,mix(d.rgb,hz,.38),d.a);
  d=dune(ro,rd,-66.,5.0,.7,.26);far=mix(far,mix(d.rgb,hz,.18),d.a);
  d=dune(ro,rd,-44.,4.2,3.9,.18);far=mix(far,mix(d.rgb,hz,.05),d.a);}
 if(rd.y>=-1e-3)return far;
 if(soft>.3)return mix(far,mix(vec3(.30,.17,.095),vec3(.62,.36,.18),smoothstep(8.,14.,length(p.xz-vec2(0.,1.2)))),.9); // dull paper only needs the floor's average
 float kf=smoothstep(-43.,-26.,p.z);if(rd.z>0.)kf=1.;
 vec3 hz=mix(floorCol(p,t+soft*170.),vec3(.86,.46,.23),smoothstep(70.,200.,t));
 return mix(far,hz,kf);}
vec3 tone(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
float fres(float c,float f0){return f0+(1.-f0)*pow(clamp(1.-c,0.,1.),5.);}
`;
export const bgV=/*glsl*/`uniform mat4 uInvPV;varying vec3 vFar;void main(){vec4 p=uInvPV*vec4(position.xy,1.,1.);vFar=p.xyz/p.w;gl_Position=vec4(position.xy,1.,1.);}`;
export const bgF=common+/*glsl*/`varying vec3 vFar;void main(){vec3 d=normalize(vFar-cameraPosition);vec3 c=world(cameraPosition,d,0.);
 gl_FragColor=vec4(tone(c)+(hash(gl_FragCoord.xy)-.5)*.012,1.);}`;

export const cupV=/*glsl*/`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const cupF=common+/*glsl*/`
#define N ${N_ICE}
varying vec3 vP;
uniform vec3 uCam;uniform vec3 uIP[N],uIH[N];uniform vec4 uIQ[N];
uniform vec3 uLn;uniform float uLd,uRip;
const float RO=.26;
const vec3 SIG=vec3(.135,.60,1.65);
vec3 rq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 rqi(vec4 q,vec3 v){q.xyz=-q.xyz;return rq(q,v);}
float innerR(float y){return RB+(RT-RB)*y/CH-WL;}
float under(vec3 p){return uLd-dot(uLn,p);} // >0 in coffee
float sdIce(vec3 p,vec3 h){ // rounded box, softly melted
 vec3 q=abs(p)-(h-RO);float d=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-RO;
 if(d>.3)return d-.05;
 return d+.030*sin(p.x*3.1+h.x*40.)*sin(p.y*2.7+h.y*50.)*sin(p.z*3.3+h.z*30.)+.02*sin(p.y*5.3+p.x*2.1+h.x*90.);}
vec3 nIce(vec3 p,vec3 h){vec2 e=vec2(.02,-.02);return normalize(e.xyy*sdIce(p+e.xyy,h)+e.yyx*sdIce(p+e.yyx,h)+e.yxy*sdIce(p+e.yxy,h)+e.xxx*sdIce(p+e.xxx,h));}
vec3 W(vec3 d){return uCupM*d;}
// how much window light passes the rim and reaches p
float sunAt(vec3 p){vec3 l=L*uCupM;if(l.y<.05)return 0.;vec3 q=p+l*((CH-p.y)/l.y);return smoothstep(.45,-.45,length(q.xz)-(RT-WL));}
// light at p: window plus sky, both coloured by the coffee above it
vec3 sunIn(vec3 p){float dp=max(under(p),0.);return KEY*sunAt(p)*exp(-SIG*dp*1.5)+SKY*.95*exp(-SIG*dp*1.1)*mix(.55,1.,smoothstep(-3.,1.,p.y-uLd));}
vec3 wallCol(vec3 p){vec3 n=normalize(vec3(-p.x,.12,-p.z));float nl=p.y<FL+.02?.6:max(dot(uCupM*n,L),0.);
 float dp=max(under(p),0.);vec3 alb=vec3(.72,.61,.47)*(.95+.1*vn(vec2(atan(p.x,p.z)*40.,p.y*9.)));
 vec3 c=KEY*sunAt(p)*nl*exp(-SIG*dp*1.5)+SKY*.85*exp(-SIG*dp)*mix(.6,1.,smoothstep(CH-4.,CH,p.y));
 float wet=dp>0.?0.:exp(under(p)*7.);return alb*c*mix(vec3(1),vec3(.62,.40,.24),wet*.8);}
// what a ray that left the coffee or an ice cube sees: the studio, or the paper wall
vec3 seen(vec3 p,vec3 d,float s){if(d.y>.0){float t=(CH-p.y)/d.y;if(length(p.xz+d.xz*t)<RT-WL)return world(uCupP+uCupM*p,W(d),s);}
 float r=innerR(p.y),a=max(dot(d.xz,d.xz),1e-4),b=dot(p.xz,d.xz),t=(-b+sqrt(max(b*b-a*(dot(p.xz,p.xz)-r*r),0.)))/a;return wallCol(p+d*t);}
vec3 trace(vec3 ro,vec3 rd,bool cof){
 vec3 T=vec3(1),C=vec3(0);int skip=-1;
 for(int i=0;i<7;i++){
  // cup interior
  float k=(RT-RB)/CH,r0=RB-WL;
  float a=dot(rd.xz,rd.xz)-k*k*rd.y*rd.y,b=dot(ro.xz,rd.xz)-k*rd.y*(r0+k*ro.y),c=dot(ro.xz,ro.xz)-(r0+k*ro.y)*(r0+k*ro.y);
  float tm=1e4;int kind=0;
  float disc=b*b-a*c;if(disc>0.&&abs(a)>1e-5){float s=sqrt(disc),t1=(-b-s)/a,t2=(-b+s)/a;float lo=min(t1,t2),hi=max(t1,t2);tm=lo>1e-3?lo:hi>1e-3?hi:1e4;}
  if(rd.y<0.){float t=(FL-ro.y)/rd.y;if(t<tm){tm=max(t,0.);kind=1;}}
  if(rd.y>0.){float t=(CH-ro.y)/rd.y;if(t<tm){tm=max(t,0.);kind=2;}}
  // coffee surface
  float dn=dot(uLn,rd),tp=under(ro)/dn;
  if(abs(dn)>1e-4&&tp>1e-3&&tp<tm&&(cof?dn>0.:dn<0.)){tm=tp;kind=3;}
  // ice
  int id=-1;vec3 lp,ld;float tF=0.;
  for(int j=0;j<N;j++){if(j==skip)continue;
   vec3 o=ro-uIP[j];float bb=dot(o,rd),rr=dot(uIH[j],uIH[j]);if(dot(o,o)-bb*bb>rr)continue;
   o=rqi(uIQ[j],o);vec3 d=rqi(uIQ[j],rd),h=uIH[j]+.03,m=1./(d+sign(d)*1e-6+step(0.,-abs(d))*1e-6),n=m*o,kk=abs(m)*h;
   vec3 t1=-n-kk,t2=-n+kk;float tn=max(max(t1.x,t1.y),t1.z),tf=min(min(t2.x,t2.y),t2.z);
   if(tn>tf||tf<.01||tn>tm)continue;float t=max(tn,0.),e=1.;
   for(int s=0;s<14;s++){e=sdIce(o+d*t,uIH[j]);t+=e;if(e<.004||t>tf)break;}
   if(e<.012&&t<tm&&t<tf){tm=t;id=j;lp=o+d*t;ld=d;tF=tf-t;kind=4;}}
  if(cof){vec3 e=exp(-SIG*tm);C+=T*(1.-e)*vec3(.070,.0185,.0045)*(.35+1.2*sunIn(ro+rd*tm*.4));T*=e;}
  vec3 p=ro+rd*tm;
  if(kind==4){
   vec3 h=uIH[id],n=nIce(lp,h);vec4 q=uIQ[id];
   float f=cof?.010+.22*pow(1.-clamp(-dot(n,ld),0.,1.),4.):fres(-dot(n,ld),.03);
   vec3 rl=rq(q,reflect(ld,n));C+=T*f*(cof?seen(p,rl,.25)*sunIn(p)*.45:seen(p,rl,.03));T*=1.-f;
   vec3 d2=refract(ld,n,cof?1.012:1./1.31);if(dot(d2,d2)<.1)d2=ld;
   // march back from the far side for the exit
   vec3 m=1./(d2+sign(d2)*1e-6),t2=-m*lp+abs(m)*(h+.03);float tf=min(min(t2.x,t2.y),t2.z),t=0.,e=1.;
   for(int s=0;s<9;s++){e=sdIce(lp+d2*(tf-t),h);t+=max(e,0.);if(e<.004)break;}
   float len=max(tf-t,.02);
   // frozen-in air: a milky heart with fine needles, clear skin
   float cl=0.;for(int s=0;s<3;s++){vec3 x=lp+d2*len*(float(s)+.5)/3.;float g=smoothstep(1.05,.45,length(x/h*vec3(1.05,1.15,1.05)));cl+=g*(.10+1.5*pow(vn3(x*vec3(7.,16.,7.)+h*37.)*vn3(x*2.7+h*17.),1.3)*1.9);}
   float sc=1.-exp(-cl/3.*len*.10);
   vec3 pm=p+rq(q,d2)*len*.5;vec3 li=under(pm)>0.?sunIn(pm)*vec3(1.05,.95,.82)+.02:vec3(1.0,.93,.84);
   C+=T*sc*li*.95;T*=(1.-sc)*exp(-vec3(.03,.02,.018)*len);
   vec3 le=lp+d2*len,ne=nIce(le,h);vec3 pe=uIP[id]+rq(q,le);bool nc=under(pe)>0.;
   vec3 d3=refract(d2,-ne,nc?.985:1.31);
   if(dot(d3,d3)<.1){vec3 rf=rq(q,reflect(d2,-ne));C+=T*(nc?vec3(.30,.115,.035)*sunIn(pe):seen(pe,rf,.08)*(cof?sunIn(pe):vec3(1))*.6);T*=.45;d3=d2;}
   else{float f2=fres(dot(d3,ne),nc?.0:.022);if(!nc)C+=T*f2*seen(pe,rq(q,reflect(d2,-ne)),.1)*.6;T*=1.-f2;}
   rd=normalize(rq(q,d3));ro=pe+rd*.004;
   {float lr=length(ro.xz),mr=innerR(ro.y)-.02;if(lr>mr)ro.xz*=mr/lr;ro.y=max(ro.y,FL+.01);} // a corner pressed into the paper stays inside
   cof=nc;skip=id;
  }else if(kind==3){
   vec2 s=p.xz*1.3;float t=uTime*2.4;vec2 g=vec2(vn(s*1.7+t)-vn(s*1.7+t+9.),vn(s*1.7-t+20.)-vn(s*1.7-t+31.));
   float dw=innerR(p.y)-length(p.xz);
   vec3 n=normalize(uLn+vec3(g.x,0,g.y)*(.012+uRip*.35)-vec3(p.x,0,p.z)/length(p.xz)*.55*exp(-dw*9.));
   if(!cof){float f=fres(-dot(n,rd),.021);C+=T*f*seen(p,reflect(rd,n),.03);T*=1.-f;
    // a broken line of small bubbles against the wall
    vec2 bp=vec2(atan(p.x,p.z)*24.,dw*5.6),bi=floor(bp);float br=hash(bi+5.);vec2 bf=fract(bp)-.5;
    float q=length(bf)/mix(.25,.5,br),keep=step(hash(bi+1.7),.62-.42*bi.y)*step(.42,vn(vec2(bi.x*.16,3.)));
    if(q<1.&&bi.y<2.){float ringb=smoothstep(.45,.95,q);C+=T*keep*(vec3(.50,.27,.11)*(.18+.5*ringb)*(.3+.9*sunAt(p))+vec3(1.,.9,.75)*smoothstep(.35,.0,length(bf/mix(.25,.5,br)-vec2(-.3,.35)))*.5);T*=1.-keep*(.25+.4*ringb);}
    rd=refract(rd,n,1./1.33);cof=true;ro=p+rd*.003;
   }else{vec3 d=refract(rd,-n,1.33);if(dot(d,d)<.1){rd=reflect(rd,-n);ro=p+rd*.003;}else{rd=d;cof=false;ro=p+rd*.003;}}
   skip=-1;
  }else{
   if(kind==2){C+=T*seen(p,rd,0.);return C;}
   C+=T*wallCol(p);return C;
  }
  if(max(T.r,max(T.g,T.b))<.012)break;
 }
 return C;}
void main(){gl_FragColor=vec4(tone(trace(vP,normalize(vP-uCam),false))+(hash(gl_FragCoord.xy)-.5)*.008,1.);}`;
// printed black paper
export const paperF=common+/*glsl*/`varying vec3 vW,vN,vL;uniform sampler2D uPrint,uPrintB;uniform vec2 uPrintY;uniform float uPlain,uSwap;
float fib(vec2 p){return vn(p*vec2(7.,11.))*.45+vn(p*vec2(19.,27.))*.35+vn(p*vec2(43.,51.))*.2;}
void main(){vec3 v=normalize(vW-cameraPosition),n=normalize(vN);float ang=atan(vL.x,vL.z);
 vec3 tu=normalize(cross(vec3(0,1,0),n)),tv=cross(n,tu);vec2 s=vec2(ang*3.7,vL.y);
 float e=.02,f0=fib(s);float px=fwidth(vL.y)+length(fwidth(vL.xz));n=normalize(n-(tu*(fib(s+vec2(e,0))-f0)+tv*(fib(s+vec2(0,e))-f0))*.42*smoothstep(.10,.02,px));
 // changing the cup: the new design climbs from the base with a ragged, sandy edge
 float edge=vL.y+.9*(vn(vec2(ang*7.,vL.y*2.))-.5)+.35*(vn(vec2(ang*60.,vL.y*16.))-.5),sw=smoothstep(-.06,.06,uSwap*14.4-.9-edge);
 vec3 alb=mix(vec3(.0125,.0095,.0075),vec3(.80,.70,.56),sw);float w=(vL.y-uPrintY.x)/(uPrintY.y-uPrintY.x);
 float pr=length(vL.xz)*6.2831853;vec2 dx=vec2(length(dFdx(vL.xz))/pr,dFdx(w)),dy=vec2(length(dFdy(vL.xz))/pr,dFdy(w));
 if(uPlain<.5&&w>0.&&w<1.){vec2 q=vec2(ang/6.2831853+.5,w);alb=mix(textureGrad(uPrint,q,dx,dy).rgb,textureGrad(uPrintB,q,dx,dy).rgb,sw);}
 float ndl=max(dot(n,L),0.),f=min(fres(max(-dot(n,v),0.),.04),.14);
 float ao=mix(.35,1.,smoothstep(0.,3.,vW.y));
 // shade under the lid skirt
 ao*=mix(1.,smoothstep(12.0,10.7,vL.y)*.6+.4,uLid);float key=mix(1.,smoothstep(12.1,11.2,vL.y),uLid);
 vec3 bounce=mix(vec3(.62,.40,.24),SKY,n.y*.5+.5)*1.25;
 vec3 c=alb*(KEY*ndl*key*1.02+bounce*ao*1.05);
 c+=f*world(vW,reflect(v,normalize(vN)),.42)*.30*ao;
 // sunset catching the edge of the paper
 float eg=1.-max(-dot(normalize(vN),v),0.);c+=KEY*(.030+alb*.5)*smoothstep(.45,1.,eg)*smoothstep(-.15,.7,dot(normalize(vN),L))*1.6;
 gl_FragColor=vec4(tone(c)+(hash(gl_FragCoord.xy)-.5)*.008,1.);}`;
export const solidV=/*glsl*/`varying vec3 vW,vN,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
// moulded black polystyrene lid
export const lidF=common+/*glsl*/`varying vec3 vW,vN,vL;uniform float uHole;
void main(){vec3 v=normalize(vW-cameraPosition),n=normalize(vN);if(dot(n,v)>0.)n=-n;
 n=normalize(n+(vec3(vn(vL.xz*9.+vL.y*7.),vn(vL.zx*9.+3.),vn(vL.xy*9.+7.))-.5)*.02);
 if(uHole>.5){gl_FragColor=vec4(tone(vec3(.006,.004,.003)),1.);return;}
 float f=min(fres(-dot(n,v),.045),.45),ndl=max(dot(n,L),0.);vec3 r=reflect(v,n);
 float ao=.45+.55*smoothstep(-.5,.5,n.y);
 vec3 c=vec3(.0085,.0070,.0062)*(KEY*ndl*1.6+SKY*1.3*ao);
 c+=f*world(vW,r,.31)*ao*.75;
 c+=vec3(1.,.9,.76)*pow(max(dot(n,normalize(L-v)),0.),42.)*.13;
 gl_FragColor=vec4(tone(c)+(hash(gl_FragCoord.xy)-.5)*.008,1.);}`;
// loose grains hopping over the rug
export const sandV=/*glsl*/`attribute vec4 seed;uniform float uWind,uGust,uPx;uniform vec3 uCupP;varying float vA;varying float vB;
void main(){float sp=.55+seed.w*.9,x=mod(seed.x*44.+uWind*7.*sp,44.)-22.,z=(seed.y-.5)*30.+1.5;
 float hop=fract(seed.z*7.+uWind*(1.1+seed.w)),hi=pow(seed.z,3.)*(.35+2.6*uGust);
 vec2 W=vec2(.95,.312);vec2 p=W*x+vec2(-W.y,W.x)*z;p.y+=.35*sin(uWind*1.7+seed.z*20.);
 float y=.05+hi*4.*hop*(1.-hop);
 vec2 d=p-uCupP.xz;float r=length(d);p=uCupP.xz+d/max(r,.01)*max(r,3.25+.35*seed.w*exp(-abs(r-3.2)));   // the wind goes round the cup
 vec4 mv=modelViewMatrix*vec4(p.x,y,p.y,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=max((.045+.075*seed.w*seed.w)*uPx/-mv.z,1.);
 vA=smoothstep(22.,16.,abs(x))*(.45+.55*min(1.,.4+uGust));vB=.75+.5*seed.z;}`;
export const sandF=/*glsl*/`precision highp float;varying float vA,vB;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5)discard;
 vec3 c=mix(vec3(.86,.60,.36),vec3(1.,.86,.62),smoothstep(.2,-.35,q.x+q.y))*vB;gl_FragColor=vec4(min(c,1.),vA*smoothstep(.5,.32,r));}`;
