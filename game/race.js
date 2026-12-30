// قوانين المركاض: بدون رسم، عشان نقدر نجربها بروحها
const RT={len:1000,period:.85,win:.17,base:16.3,prep:.95,drain:.8,easeV:1.25,easeSt:11,callGood:.5,callBad:.34,callCost:1.1,badCost:1.9,cap:2.3,decay:.52,stickV:2.4,stickT:2,stickCost:13,rival:17.52,spread:.5,week:.06};
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// وين تقوى ووين تخف كل مطية حسب طبعها (p من 0 لين 1)
const STYLE={rocket:p=>.75-1.35*p,closer:p=>p<.6?-.45:-.45+(p-.6)*3.1,steady:()=>0,burst:p=>p>.45&&p<.62?1.1:-.1,stubborn:()=>0};
const LINEAGE={musaihan:{n:'مصيحان',style:'stubborn',st:100,adj:-.10,call:1,stick:1},dhabyan:{n:'ظبيان',style:'closer',st:112,adj:.02,call:1,stick:.9},soghan:{n:'صوغان',style:'closer',st:102,adj:-.08,call:1.15,stick:.35},
 anafi:{n:'العنافي',style:'rocket',st:100,adj:-.02,call:1,stick:.8},bishari:{n:'البشاري',style:'steady',st:118,adj:.02,early:-.3,call:.98,stick:.9},
 wari:{n:'الوري',style:'steady',st:108,adj:-.02,call:1,stick:.8},usaifer:{n:'الأصيفر',style:'burst',st:104,adj:-.03,call:1,stick:.7},misk:{n:'المسك',style:'closer',st:106,adj:-.02,call:1.05,stick:.8}};
function newRace({seed=1,coat='soghan',name='سلهودة',rivals=[],prep=1,exp=0,week=1,league=false,gen=null}){
  const R=rng(seed),L0=LINEAGE[coat],G=gen||{sp:6,st:6},fx=G.fx||{},f=k=>fx[k]||0,L={...L0,adj:(L0.adj||0)+(G.sp-6)*.12+f('adj'),st:L0.st*(1+(G.st-6)*.04)*(1+f('st')),call:L0.call+f('call'),stick:Math.max(.1,L0.stick+f('stick')),early:(L0.early||0)+f('early'),late:f('late'),near:f('near'),bad:1+f('bad')},styles=['rocket','closer','steady','burst','steady'],coats=['coat1','coat4','vwari','vusaifer','vmisk'];
  const run=[{name,coat,mine:true,style:L.style,p:0,v:0,lane:3,base:RT.base+RT.prep*prep+(L.adj||0),st:L.st*(.85+.15*prep),stMax:L.st*(.85+.15*prep),boost:0,ph:0}];
  rivals.slice(0,5).forEach((n,i)=>run.push({name:n,coat:coats[i],style:styles[league?i:(i+(seed%5))%5],p:0,v:0,lane:[0,1,2,4,5][i],base:RT.rival+(R()*2-1)*RT.spread+RT.week*Math.min(week-2,16)+(league&&i===0?.1:0),ph:R()*6,boost:0}));
  return{run,me:run[0],L,t:0,beat:0,exp,sticks:0,good:0,calls:0,combo:0,stickT:0,done:false,order:[],lastCall:-9,ev:[]};
}
const beatOff=r=>{const f=r.beat%1;return Math.min(f,1-f)};
function callOut(r){ // ازقر
  if(r.done||r.me.fin)return null;r.calls++;const ok=beatOff(r)<RT.win+r.exp*.012&&r.t-r.lastCall>.4;r.lastCall=r.t;const tired=r.me.st<=0;
  if(ok){r.good++;r.combo++;r.me.st-=RT.callCost;if(!tired)r.me.boost=Math.min(RT.cap,r.me.boost+RT.callGood*r.L.call*(1+Math.min(r.combo,5)*.04))}
  else{r.combo=0;r.me.st-=RT.badCost*r.L.bad;if(!tired)r.me.boost=Math.min(RT.cap,r.me.boost+RT.callBad)}
  return ok;
}
function stick(r){ // العصا
  if(r.done||r.me.fin||r.stickT>0)return false;r.sticks++;r.stickT=RT.stickT;r.me.st-=RT.stickCost;return true;
}
function rank(r){return[...r.run].sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||b.p-a.p)}
function stepRace(r,dt,ease){
  if(r.done)return;r.t+=dt;r.beat+=dt/RT.period;r.stickT=Math.max(0,r.stickT-dt);const m=r.me;
  for(const q of r.run){
    const k=Math.min(1,q.p/RT.len);let v=q.base+STYLE[q.style](k)*(q.mine?.55:1);
    if(q.mine){
      if(k<.24)v+=r.L.early;else if(k>.72)v+=r.L.late;if(r.L.near&&r.run.some(o=>o!==q&&Math.abs(o.p-q.p)<4))v+=r.L.near;
      q.boost*=Math.pow(RT.decay,dt);if(q.boost<.01)q.boost=0;
      if(q.style==='stubborn'){const near=r.run.some(o=>o!==q&&Math.abs(o.p-q.p)<5);v+=near?.12:r.run.every(o=>o===q||o.p<q.p)?0:-.38}
      if(ease){q.st=Math.min(q.stMax,q.st+RT.easeSt*dt);v-=RT.easeV}else q.st-=RT.drain*dt;
      v+=q.boost;if(r.stickT>0)v+=RT.stickV*r.L.stick;if(q.st<=0){q.st=0;v-=2.6}
    }else{v+=Math.sin(r.t*.7+q.ph)*.25;const gap=q.p-m.p;if(q.ghost)v=q.base;else if(!m.fin)v-=Math.max(-.45,Math.min(.35,gap*.014))}
    v*=Math.min(1,.35+r.t*.3);q.v+=(v-q.v)*Math.min(1,dt*3);q.p+=q.v*dt;
    if(!q.fin&&q.p>=RT.len){q.fin=r.t-(q.p-RT.len)/q.v;r.order.push(q)}
  }
  if(r.run.every(q=>q.fin)||m.fin&&r.t>m.fin+3.2)r.done=true;
}
if(typeof module!=='undefined')module.exports={RT,newRace,stepRace,callOut,stick,rank,beatOff,LINEAGE,rng};
