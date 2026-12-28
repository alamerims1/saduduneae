// راعي البوش: اليوم الأول. الرسم من atlas.png، والقوانين في race.js
{
const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAMES=['الشاهينية','مياسة','سلهودة','التماس','الجزيرة','الوثبة','سودة','غنيمة','الشندقة','سيادة','الحذرة','ناصية','هدوء','الكايدة','نخوة','السولعية','الشرود','عصرية','مذهلة','الشبلة'];
const COATS={anafi:['أبيض، طويل الريول','أسرع وحدة أول الشوط'],bishari:['رمادي وعوده قوي','قوية وما تتعب'],musaihan:['أحمر غامج','عنيدة، تحب تلصق في خصمها'],dhabyan:['أصفر فاتح على بياض','لحّاقة، ونفَسها طويل'],soghan:['أصفر مايل للحمرة','لحّاقة، وتحب الصوت'],wari:['أحمر ووبره طويل','ثابتة من أول الشوط لين آخره'],usaifer:['أصفر على أبيض','لها دفعة قوية في نص الشوط'],misk:['بين الأصفر والأشقر','لحّاقة، من مصيحان ويا ظبيان']};
const FIRST=['musaihan','dhabyan','soghan'];
const PAGES={
  water:['الماي','البوش يقدر يشرب فوق 100 لتر في مرة وحدة. الخشم الناشف علامة إنها عطشانة.'],
  feed:['العلف','الشعير الوايد يحمّض الكرش ويمرضها. البرسيم هو الأساس، والشعير بقدر.'],
  foot:['الخف','الخف لين ويوسع على الرمل، عشان كذي ما تغوص. وحصاة صغيرة تعرّجها.'],
  walk:['المشية','المطية تمشي اليد والريل من نفس الصوب سوا. راقبها وهي وراك.'],
  robot:['الراكب الآلي','الراكب آلي، والمضمر يزقر على مطيته من السيارة وهو عدال الميدان.'],
  batan:['العصا في البطان','إذا فازت والعصا ما تحركت، الناموس دبل والسمعة دبل.'],
  market:['السوق','الأسعار تتبدل كل أسبوع. الشاطر يشتري الرخيص ويخزنه.'],
  pens:['الشبوك','المدني اللي لقحت، والعزف اللي ولدها معزول عنها، والقحر اللي تتريا، والفنايش اللي ما سوين شي في السباق.'],
  calf:['الحوار','حليب أمه يكبره. يفجون الشبك العصر، يشرب ويرد مكانه.'],
  saffron:['الزعفران','المطية الفايزة يزعفرون راسها ورقبتها. هذي علامة الناموس.']};
const TINT=[[0,.46,.48,.78],[260,.56,.58,.84],[300,.88,.83,.92],[350,1,.95,.90],[440,1,1,1],[900,1,.99,.95],[1040,1,.89,.74],[1100,.95,.74,.70],[1150,.64,.58,.80],[1200,.50,.51,.80],[1440,.46,.48,.78]];
// البضاعة: السرعة، النفَس، الهضم
const FOOD={bar:['شعير',40,2,0,-1.5,'سرعة، بس ثقيل على الكرش'],jat:['جت أخضر',25,0,1,2,'خفيف ويريح الهضم'],date:['تمر',60,1.5,1,-.5,'طاقة سريعة'],conc:['علف السباق',120,3,1.5,-2,'قوي، والزايد منه يعوّر'],milk:['حليب بوش',35,0,1.5,1,'يقوي النفَس'],honey:['عسل',150,1,2,0,'نفَس طويل'],ghee:['سمن',90,.5,2,-1,'نفَس، بس دسم'],salt:['ملح',15,0,.8,.5,'يخليها تشرب زين']};
const GEAR={khitam:['خطام سدو',300,'تسمعك أسرع: الإيقاع أسهل'],shidad:['شداد خفيف',450,'أخف على ظهرها: أسرع شوي'],remote:['ريموت يديد',600,'صوتك يوصل أوضح: الإيقاع أسهل']};
const CARE={massage:['مساج وشاش',100,'يريح العضل لين المركاض'],blood:['فحص دم',150,'تدخل الميدان وإنت مطمن']};
const TRUCK={azba:[846,592],wagan:[925,362],souq:[280,384],vets:[115,480],get maghas(){const o=S?.fm?.mv.truck||[0,0];return[140+o[0],702+o[1]]}};
const market=()=>S.map==='wagan'?[770,566]:S.map==='souq'?[404,334]:TRUCK[S.map]||toward('azba'),wild=()=>['hara','barr','waha','old','khal','karin','quaa','ain'].includes(S.map);
const QUESTS=[
  {id:'coffee',t:280,q:'اشرب قهوتك عند دلّول',at:[214,262]},
  {id:'check',t:305,q:()=>`افحص ${S.name}`,at:()=>[cam.x,cam.y+8]},
  {id:'water',t:320,q:()=>S.carry==='w'?`صب الماي في الحوض ${S.water}/${pails()}`:`عب السطل من التانكي ${S.water}/${pails()}`,at:()=>S.carry==='w'?[553,300]:[425,212]},
  {id:'lost',t:300,q:()=>S.lead?'ردها الشبك':`${S.name} طلعت من الشبك! اتبع الأثر`,at:()=>S.lead?[705,340]:LOST[Math.min(S.flag,LOST.length-1)]},
  {id:'storm',t:310,q:()=>`الغبار ياي! لم أغراضك ${S.flag}/5 · ${Math.max(0,Math.ceil(ev.t))}`,at:()=>{const o=ev.items.filter(o=>!o.got).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];return o?[o.x,o.y]:[S.x,S.y]}},
  {id:'fetch',t:310,any:1,q:()=>S.map==='wagan'?`شل ${S.name} من عند الحديقة`:`${S.name} وصلت الوقن! روح ييبها`,at:()=>S.map==='wagan'?[555,318]:TRUCK[S.map]},
  {id:'guests',t:300,q:()=>`ناس يايين يشجعونك. سلّم عليهم ${S.flag}/3`,at:()=>{const o=GUESTS.find(o=>!ev.met.includes(o[0]));return o?[o[1],o[2]]:[S.x,S.y]}},
  {id:'farm',t:330,any:1,q:()=>FQ().t,at:()=>S.map==='maghas'?FQ().at:TRUCK[S.map]},
  {id:'market',t:345,any:1,q:'العلف خلص. خزّن علف من السوق',at:()=>market()},
  {id:'feed',t:430,q:()=>S.carry==='f'?'ود العلف الحوض الثاني':'جهز العلف من الرف',at:()=>S.carry==='f'?[846,300]:[84,440]},
  {id:'train',t:480,q:()=>S.lead?`امش وياها على الأعلام ${S.flag}/${TRAIN.length}`+(S.week>1?` · ${Math.floor(ev.t)}/35`:''):`قود ${S.name} للتضمير`,at:()=>S.lead?TRAIN[S.flag]:[cam.x,cam.y+8]},
  {id:'drive',t:900,q:'اركب السيارة، المركاض العصر',at:[846,592]},
  {id:'home',t:1150,q:'سولف ويا يدّوه',at:[124,268]},
  {id:'sleep',t:1260,q:'ادخل الخيمة وارقد',at:[150,192]}];
const LOST=[[705,430],[560,560],[380,610],[220,660],[110,726]];
const GUESTS=[['rival',340,350,'rocket'],['worker',430,430,'bean'],['arbab',330,500,'arbab']];
// كل أسبوع شغلته غير، والباجي على حبّوب
const PLAN={1:['check','water','market','feed','train'],2:['lost','feed'],3:['feed','train'],4:['check','feed'],5:['storm','feed'],6:['fetch','feed'],7:['feed','train'],8:['guests','feed']};
// من الموسم الثاني: العزبتين ورا بعض، أسبوع هني وأسبوع ماغص
const PLAN2={1:['lost','feed'],2:['guests','feed','train'],3:['farm','feed','train'],4:['check','feed'],5:['farm','feed'],6:['storm','feed'],7:['farm','feed'],8:['fetch','feed']};
// من الموسم الثالث: كل موسم ترتيبه غير
const PLANS={};const planX=n=>{if(PLANS[n])return PLANS[n];const R=rng(n*613+5),P={};let last='';for(let w=1;w<9;w++){const E=['lost','guests','storm','fetch','farm','check'].filter(e=>e!==last),e=E[Math.floor(R()*E.length)];last=e;P[w]=e==='check'?['check','feed','train']:R()<.4?[e,'feed','train']:[e,'feed']}return PLANS[n]=P};
const plan=()=>(S.season>2?planX(S.season):S.season>1?PLAN2:PLAN)[S.week];
const MGEN=['قهوتك زاهبة. واليوم شكله زين.','قوم، الفنيان الأول يبرد.','زدت لك تمرتين. لا تخبر حد.','الضو شابة من بدري، وأنا أترياك.','يوم يديد، ودلة يديدة.','سمعت المطايا قبل ما تطلع الشمس. متحمسات.','اشرب على مهلك. الباجي يلحق.','اليوم القهوة أثقل شوي. بتحتاجها.','بلوم حط وردة عدال فنيانك.','حلمت إنكم فزتوا. ما بقول الباجي.'],MEV={lost:'الشبك... حد فتحه في الليل. ولا هي فتحته بروحها؟',guests:'اليوم عندنا ضيوف. خلنا نلم المكان.',storm:'الهوا من الجنوب. ثبت أغراضك.',fetch:'يقولون شافوا مطية تتمشى صوب الوقن...',farm:'ماغص يسألون عنك. مر عليهم.',check:'شيك عليها قبل كل شي. مشيتها مب مثل أمس.'};
const mornX=()=>[['dallah',MGEN[(S.season*8+S.week)%MGEN.length]],['bean',MEV[plan()[0]]]];
const byWorker=id=>S.worker&&!(id==='farm'&&!S.fSeen)&&(id==='check'||id==='water'||id==='feed'&&S.fed||id==='farm'&&!due());
const inPlan=id=>!byWorker(id)&&(['coffee','drive','home','sleep'].includes(id)||plan().includes(id)||id==='lost'&&S.esc||id==='farm'&&S.farm&&(!S.fSeen||!!due(),S.fSeen));
const abs=()=>(S.season-1)*8+S.week+(S.brk?1:0),unlock=()=>{if(S.season>1||S.week>=3)S.farm=true;if(S.herd.some(c=>c.name==='العودة'))S.elder=S.fSeen=true;if(S.herd.some(c=>c.keep))S.farm=S.fSeen=true;setFm();refarm()};
const ev={t:0,items:[],met:[],t0:0};
const fresh=()=>({v:1,coat:'',name:'',week:1,quest:0,clock:280,en:35,money:500,rep:0,exp:0,gear:0,trust:0,water:0,flag:0,feedQ:0,inv:{bar:1},own:[],debt:DEBT,pts:0,table:{},card:false,season:1,swords:0,sym:[],log:[],letters:0,help:false,refused:0,gift:false,care:[],fuel:6,sv:3,kid:0,herd:[],act:0,nid:1,sex:'f',brk:0,farm:false,milkW:0,lg:null,rel:{},gst:null,mem:{},hd:{},tp:{},xp:{tr:0,bd:0,rc:0},pk:{},dog:'',dgd:'',dgn:0,nw:[],nwn:0,dn:[],fol:'',sy:null,rl:[],fg:null,jb:{},oldB:0,ds:0,k0:0,rdn:0,rd:0,ride:0,ss:{},well3:0,dope:0,fine:0,dq:0,dpn:0,shz:0,shw:0,shn:0,kc:'',kw:[],kv:0,th:null,we:[],adv:0,thx:0,worker:false,wAsk:false,iss:{},ail:'',esc:false,bred:0,map:'azba',carry:'',lead:false,watered:false,fed:false,checked:false,trained:false,pages:[],best:0,wins:0,x:214,y:300,last:0});
let S=fresh(),mode='load',VW=300,VH=560,scale=3,dpr=1,T=0,paused=false;
const img={},cam={x:680,y:300,f:0,wk:0,state:'idle',tx:680,ty:300,trail:[]},pl={vx:0,vy:0,dir:'front',flip:0,ph:0,moving:false};
let joy=null,parts=[],near=null,race=null,view={x:0,y:0},rx=0,rs={},busy=false;

// ---------- حفظ
const KEY='azbati.save.v1';let trial=false;
const cur=()=>S.herd.find(c=>c.id===S.act),team=()=>S.herd.filter(c=>c.team);
function sync(){if(S.herd.length){const L=S.lns=S.lns||[];for(const c of S.herd)if(c.ln&&!L.includes(c.ln))L.push(c.ln)}const c=cur();if(c)c.trust=S.trust;saw()}
function useCam(id){sync();const c=S.herd.find(q=>q.id===id);if(!c)return;Object.assign(S,{act:id,coat:c.coat,name:c.name,sex:c.sex,trust:c.trust})}
function addCam(o){const c=mkCam(S.nid++,o);c.ln=c.ln||lnOf(c);S.herd.push(c);return c}
function firstCam(){if(!S.herd.length){const c=addCam({coat:S.coat,name:S.name,trust:S.trust,team:true,wins:S.wins||0});S.act=c.id}}
const freeNames=x=>(x==='m'?MALES:x==='c'?COWS:NAMES).filter(n=>!S.herd.some(c=>c.name===n)&&!(S.lg||[]).includes(n));
function save(){sync();if(trial||!S.herd.length)return;S.t=Date.now();const j=seal(JSON.stringify(S));put_(KEY,j);put_(KEY+'.k','1');CL.next=j;cloudSoon()}
// ---------- الحفظ: على الجهاز، وفي حساب اللاعب عشان ما يضيع إذا مسح المتصفح
const mem_={},get_=k=>{try{return localStorage.getItem(k)??mem_[k]??null}catch(e){return mem_[k]??null}},put_=(k,v)=>{mem_[k]=v;try{localStorage.setItem(k,v)}catch(e){}},del_=k=>{delete mem_[k];try{localStorage.removeItem(k)}catch(e){}};
const zh=t=>{let a=2166136261,b=5381;t='رمل'+t.length+t+'سدو';for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c^(a>>>13)}return((a>>>0).toString(36)+(b>>>0).toString(36))},ZR=/,"z":"([0-9a-z]+)"}$/,bare=j=>j.replace(ZR,'}'),seal=j=>{const o=bare(j);return o.slice(0,-1)+',"z":"'+zh(o)+'"}'},fair=j=>{const m=j&&j.match(ZR);return m?m[1]===zh(bare(j)):get_(KEY+'.k')!=='1'};
let cheat=0;function rdSave(){const j=get_(KEY);if(!j)return j;if(fair(j)){put_(KEY+'.ok',seal(j));return bare(j)}cheat=1;const o=get_(KEY+'.ok');if(o&&o.match(ZR)&&fair(o)){put_(KEY,o);return bare(o)}return bare(j)}
const CL={st:'wait',ref:null,next:null,sent:null,old:null,run:false,tm:0,at:0},stamp=j=>{try{const s=JSON.parse(j);return s?.herd?.length||s?.name?s.t||1:0}catch(e){return 0}};
async function cloudStart(){
  if(!window.claude?.use){CL.st='local';return}
  const t=setTimeout(()=>{if(CL.st==='wait'){CL.st='slow';if(mode==='title')title()}},10000);
  try{const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]),id=db&&user&&await user.id();if(!id){clearTimeout(t);CL.st='local';if(mode==='title')title();return}
    const ref=db.doc('data/users/'+id+'/azba');let snap=null;for(let i=0;i<4&&!snap;i++){try{const q=await ref.get();if(q.exists||!q.metadata?.fromCache)snap=q;else await wait(1500)}catch(e){if(i>2)throw e;await wait(1200+Math.random()*800)}}
    clearTimeout(t);if(!snap){CL.st='slow';if(mode==='title')title();return}
    const D=snap.exists?snap.data():{},a=D.cur||null,mine=get_(KEY),playing=mode!=='title'&&mode!=='load';CL.ref=ref;CL.sent=a;CL.old=D.old||null;CL.st='ok';
    if(a&&playing&&S.t0){put_(KEY+'.old',a);toast('لقيت عزبتك المحفوظة. سكر اللعبة وافتحها، وبتلقاها في البداية',3600)}
    else if(a&&stamp(a)>stamp(mine))put_(KEY,seal(a));if(D.old&&!get_(KEY+'.old'))put_(KEY+'.old',D.old);
    if(stamp(get_(KEY))>stamp(a)){CL.next=get_(KEY);cloudSoon(0)}if(mode==='title')title()
  }catch(e){clearTimeout(t);CL.st='slow';if(mode==='title')title()}}
// كتابة وحدة في المرة، وما نكتب إلا إذا تغير شي
function cloudSoon(ms){if(CL.st!=='ok'||CL.tm&&ms!==0)return;clearTimeout(CL.tm);CL.tm=setTimeout(cloudPut,ms??Math.max(1500,6000-(Date.now()-CL.at)))}
async function cloudPut(){CL.tm=0;if(CL.run||CL.st!=='ok'||!CL.next||CL.next===CL.sent)return;CL.run=true;const j=CL.next,o=get_(KEY+'.old');try{await CL.ref.set({cur:j,old:o||'',t:Date.now()});CL.sent=j;CL.at=Date.now();CL.bad=0}catch(e){CL.bad=(CL.bad||0)+1;if(e?.code==='invalid_argument'||e?.code==='revoked'||e?.code==='not_granted'||CL.bad>5)CL.st='local'}CL.run=false;if(CL.st==='ok'&&CL.next!==CL.sent)cloudSoon(CL.bad?4000*CL.bad:undefined)}
const saveNote=()=>({wait:'أدور على عزبتك المحفوظة...',ok:'تقدمك محفوظ في حسابك',slow:'ما وصلت لحسابك. إذا عندك عزبة قبل، سكر اللعبة وافتحها مرة ثانية',local:'تقدمك محفوظ على هالجهاز بس'})[CL.st];

function load(){try{const s=JSON.parse(rdSave());if(s&&s.v===1&&COATS[s.coat]&&(NAMES.includes(s.name)||MALES.includes(s.name)||COWS.includes(s.name)||s.name==='العودة'||s.kid)){const o=Object.assign(fresh(),s);if(!s.dn&&!s.kid)o.dn=QUESTS.slice(0,s.quest||0).map(q=>q.id);o.ride=0;for(const c of o.herd){c.ln=c.ln||lnOf(c);if(c.preg)c.preg.ln=c.preg.ln||lnOf(c.preg)}for(const k in MYL)delete MYL[k];Object.assign(MYL,o.myl||{});if(!s.xp){const d=s.kid?s.fm?.day||1:17;o.xp={tr:Math.min(120,d*6),bd:Math.min(120,(s.fm?.b?.length||0)*10),rc:s.kid?0:Math.min(140,((s.season||1)*8-8+(s.week||1))*12)}}if((s.sv||1)<3){Object.assign(o,{sv:3,week:1,quest:0,clock:280,water:0,watered:false,fed:false,checked:false,trained:false,care:[],feedQ:0,carry:'',intro:true})}if(o.kid&&!o.fm){const c=o.herd.find(c=>c.keep&&!c.cow);o.kid=1;o.fm=Object.assign(newFm(),c?{b:ALLB.filter(g=>!['truck','qohr','mnk','shade','x1','x2'].includes(g)),day:8}:{});if(c){c.calf=true;o.act=c.id}else o.herd.forEach(c=>c.preg&&(c.preg.due=0));o.lead=false;o.fm.old=1}if(o.kid&&o.fm.v!==2){const h=o.herd.some(c=>c.keep&&!c.cow),D=[0,1,2,4,6,7,9,10,13,15,16];o.fm.day=h?Math.max(4,D[Math.min(10,o.fm.day)]):Math.min(3,o.fm.day);o.fm.st=o.fm.n=0;o.lead=false;o.carry=''}if(o.fm)o.fm.v=2;if(o.kid&&o.fm&&o.fm.lv!==3&&(o.fm.lv!==2||[2,17].includes(o.fm.day))){o.fm.ord=o.fm.nn=null;o.fm.n=0;o.fm.st=o.fm.day===3&&o.herd.some(c=>c.keep&&!c.cow)?2:0;o.lead=false;o.carry=''}if(o.fm)o.fm.lv=3;o.map=o.brk||o.kid?'maghas':'azba';return o}}catch(e){}return null}
// ---------- الشاشة
const LK='azbati.land';
// وضع الشاشة: l بالعرض، p بالطول. التلفون الواقف تنلف عليه اللعبة، والكمبيوتر تنحط فيه لوحة عريضة في النص
let scrM='l';try{if(localStorage.getItem(LK)==='p')scrM='p'}catch(e){}
const touchy=matchMedia('(pointer:coarse)').matches,tall=()=>scrM==='l'&&innerHeight>innerWidth,boxed=()=>document.documentElement.classList.contains('wide'),boxH=()=>Math.min(innerHeight,Math.round(innerWidth*.7)),boxY=()=>boxed()?Math.round((innerHeight-boxH())/2):0;
const turned=()=>document.documentElement.classList.contains('turn'),GW=()=>turned()?innerHeight:innerWidth,GH=()=>turned()?innerWidth:boxed()?boxH():innerHeight,EXX=e=>turned()?e.clientY:e.clientX,EY=e=>turned()?innerWidth-e.clientX:e.clientY-boxY();
const botOf=e=>{let y=e.offsetHeight;for(;e&&e!==document.body;e=e.offsetParent)y+=e.offsetTop;return y};
function layout(){const d=document.documentElement;d.classList.toggle('turn',tall()&&touchy);d.classList.toggle('wide',tall()&&!touchy);const w=GW(),h=GH();d.classList.toggle('port',h>w);d.classList.toggle('land',w>h&&h<=520);d.style.setProperty('--vw',w/100+'px');const b=document.body.style;if(turned()){b.width=w+'px';b.height=h+'px';b.transform=`translateX(${innerWidth}px) rotate(90deg)`}else if(boxed()){b.width=w+'px';b.height=h+'px';b.transform=`translateY(${boxY()}px)`}else b.width=b.height=b.transform='';
}
// زوم المكان: باصبعين على الشاشة، أو عجلة الماوس، أو + و −. السباق والمشاهد ما يتغير قياسها
const ZM={z:1,on:false,b:1,P:new Map(),d0:0,z0:1,go:false,tm:0};try{const z=+localStorage.getItem('azbati.zoom');if(z>=.5&&z<=2.5)ZM.z=z}catch(e){}
function zScale(w,h){const W=WORLD[S.map]||WORLD.azba,lo=Math.max(.6,w/ZM.b/(W.w*1.3),h/ZM.b/(W.h*1.15));ZM.lo=Math.min(1,lo);ZM.z=Math.min(2.5,ZM.z);const v=ZM.b*Math.max(ZM.lo,ZM.z),n=Math.round(v);return n&&Math.abs(v-n)<.1?n:v}
function zoomTo(z){z=clamp(z,ZM.lo||.6,2.5);if(Math.abs(z-1)<.05)z=1;if(z===ZM.z||mode!=='azba')return;ZM.z=z;size();snapCam();clearTimeout(ZM.tm);ZM.tm=setTimeout(()=>{try{localStorage.setItem('azbati.zoom',z.toFixed(3))}catch(e){}},400)}
const zD=()=>{const[a,b]=[...ZM.P.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
function zDown(e){if(e.pointerType==='mouse')return false;ZM.P.set(e.pointerId,[e.clientX,e.clientY]);if(ZM.P.size===2){ZM.d0=zD();ZM.z0=Math.max(ZM.lo||0,ZM.z);ZM.go=false}return ZM.P.size>1}
function zMove(e){if(!ZM.P.has(e.pointerId))return false;ZM.P.set(e.pointerId,[e.clientX,e.clientY]);if(ZM.P.size!==2||busy)return false;const d=zD();if(!ZM.go){if(Math.abs(d-ZM.d0)<14)return false;ZM.go=true;ZM.d0=d;joyEnd()}zoomTo(ZM.z0*d/ZM.d0);return true}
const zUp=e=>{ZM.P.delete(e.pointerId);if(ZM.P.size<2)ZM.go=false};
addEventListener('pointerup',zUp);addEventListener('pointercancel',zUp);addEventListener('blur',()=>ZM.P.clear());
addEventListener('gesturestart',e=>e.preventDefault());
function size(){layout();
  dpr=Math.min(4,window.devicePixelRatio||1);const w=GW()*dpr,h=GH()*dpr;scale=Math.max(1,Math.round(Math.min(w,h)/380));ZM.b=scale;ZM.on=mode==='azba';if(ZM.on)scale=zScale(w,h);
  VW=Math.ceil(w/scale);VH=Math.ceil(h/scale);cv.width=VW;cv.height=VH;cv.style.width=VW*scale/dpr+'px';cv.style.height=VH*scale/dpr+'px';g.imageSmoothingEnabled=false;
}
addEventListener('resize',size);
function spr(n,x,y,flip,c=g){const a=ATLAS[n];if(!a)return;x=Math.round(x);y=Math.round(y);
  if(flip){c.save();c.translate(x+a[2],y);c.scale(-1,1);c.drawImage(img.atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);c.restore()}else c.drawImage(img.atlas,a[0],a[1],a[2],a[3],x,y,a[2],a[3])}
const foot=(n,x,b,flip)=>spr(n,x-ATLAS[n][2]/2,b-ATLAS[n][3],flip); // يرسم من عند الريل
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wait=ms=>new Promise(r=>setTimeout(r,ms));
// ---------- واجهة
// القعود ذكر: نعدل الكلام عليه
const GX=['ارتوت>ارتوى','طلعت>طلع','خذت>خذ','ياية>ياي','تتسلل>يتسلل','تعبت>تعب','تحركت>تحرك','ارتاحت>ارتاح','رفعت>رفع','عدّت>عدّى','وصلت>وصل','ركبت>ركب','ما قصرت>ما قصر','تتلفت>يتلفت','مشيتها حلوة وخفيفة. خلها ترتاح>مشيته حلوة وخفيفة. خله يرتاح','شوفوها! الأولى!>شوفوه! الأول!','كيف تسمع>كيف يسمع'].map(q=>q.split('>'));
const GP=['قربتي، قربتي!>قربت، قربت!','عدّتها! >عدّاه! ','انتبهي يا>انتبه يا','ردت مكانها. تعلقت فيك>رد مكانه. تعلق فيك','وداه لها>وداه له','سمعت اسمها>سمعت اسمه','ردها الشبك>رده الشبك','روح ييبها>روح ييبه','تبا ماي>يبا ماي','سوتها مرة ثانية! شافوها>سواها مرة ثانية! شافوه','الورقة تقول لا تبيعها>الورقة تقول لا تبيعه','لا تبيعها لين تسمع اسمها>لا تبيعه لين تسمع اسمه','ركّب علفها>ركّب علفه','على كرشها>على كرشه','عطها>عطه','غيّرها>غيّرها','زقرت عليها>زقرت عليه','خلص نفَسها>خلص نفَسه','هدّها شوي>هدّه شوي','العلف ثقّلها>العلف ثقّله','تم عندها نفَس>تم عنده نفَس','تدفعها أكثر>تدفعه أكثر','فازت والعصا>فاز والعصا','فازت، بس>فاز، بس','في خفها حصاة وتعرج>في خفه حصاة ويعرج','عينها فيها رمل>عينه فيها رمل','عضلها مشدود>عضله مشدود','سليمة، بس تعبانة>سليم، بس تعبان','سليمة وتاكل>سليم وياكل','عطشانة وتبا>عطشان ويبا','شربانة زين>شربان زين','سليمة من راسها لخفها>سليم من راسه لخفه','لحقنا عليها. لو ركضت جذي تعورت>لحقنا عليه. لو ركض جذي تعور','تمشي عدل>يمشي عدل','ثقيل عليها، بتركض وكرشها>ثقيل عليه، بيركض وكرشه','ما عطيتها. الحين خلها تمشي وتفتح نفَسها>ما عطيته. الحين خله يمشي ويفتح نفَسه','يدفعها وما يتعبها>يدفعه وما يتعبه','«هدّها» وخله مضغوط، ترد تتنفس>«هدّه» وخله مضغوط، يرد يتنفس','كرشها ثقيل، بس سليمة>كرشه ثقيل، بس سليم','سليمة ومرتبة>سليم ومرتب','نفَسها أطول>نفَسه أطول','وفي نفَسها>وفي نفَسه','روح افحصها>روح افحصه'].map(q=>q.split('>'));
const gx=t=>LNG.g(t,gxA(t));
function gxA(t){if(S.sex!=='m'||!t)return t;for(const[a,b]of GX)t=t.replaceAll(S.name+' '+a,S.name+' '+b);for(const[a,b]of GP)t=t.replaceAll(a,b);return t}
function toast(t,ms=1500){const e=$('toast');e.textContent=gx(t);e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms)}
async function fade(txt='',hold=500){const f=$('fade');f.textContent=txt;f.style.opacity=1;await wait(300);await wait(hold*.7);return async()=>{f.style.opacity=0;await wait(calm?0:300)}}
function flash(){if(calm)return;const f=$('flash');f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='';f.style.opacity=0}))}
const WHO={bean:['حبّوب','bean'],dallah:['دلّول','dallah'],yaddoh:['يدّوه','yaddoh'],bloom:['بلوم','bloom'],arbab:['الأرباب','arbab'],me:['إنت','man_front_0']};
function face(c,n){const a=ATLAS[n],x=c.getContext('2d'),w=c.width;x.imageSmoothingEnabled=false;x.clearRect(0,0,w,w);const s=Math.min(a[2],a[3],46),k=w/s;x.drawImage(img.atlas,a[0]+(a[2]-s)/2,a[1],s,s,0,0,s*k,s*k)}
let dlgNext=null;
function say(lines){ // [[من، كلام]]
  busy=true;joyEnd();
  return new Promise(res=>{let i=0;const show=()=>{if(i>=lines.length){$('dlg').hidden=true;dlgNext=null;busy=false;res();return}
    const[w,t]=lines[i++];$('dWho').textContent=WHO[w][0];const W=LNG.w(gx(t)),e=$('dTxt'),my=i;let n=0;face($('dPic'),WHO[w][1]);$('dlg').hidden=false;Snd.tap();if(calm){e.textContent=W.join(LNG.j);return}
    const put=k=>{n=k;e.innerHTML='';e.append(W.slice(0,n).join(LNG.j)+LNG.j);const r=document.createElement('span');r.className='un';r.textContent=W.slice(n).join(LNG.j);e.append(r)};put(1);Snd.voice?.(w);tm=setInterval(()=>{if(n>=W.length){clearInterval(tm);tm=0;return}put(n+1);if(n%2)Snd.voice?.(w)},58);fin=()=>{clearInterval(tm);tm=0;put(W.length)}};
    let tm=0,fin=null;dlgNext=()=>tm?fin():show();show()});
}
$('dlg').addEventListener('pointerdown',e=>{e.preventDefault();dlgNext&&dlgNext()});
let downT=0;addEventListener('pointerdown',()=>downT=performance.now(),true);
// كلام يخص مطية غير مطيتك: ما يتغير على جنس مطيتك
const RAW='<!--G-->';
function modal(html){const m=$('modal');$('toast').classList.remove('on');modal.t=performance.now();m.innerHTML=html.startsWith(RAW)?LNG.html(html):html.split(/(<!--g-->[^]*?<!--\/g-->)/).map((t,i)=>i%2?LNG.html(t):LNG.code==='ar'?gxA(t):LNG.html(t,gxA)).join('');m.hidden=false;m.scrollTop=0;busy=true;joyEnd();return m}
function closeModal(){$('modal').hidden=true;$('modal').innerHTML='';busy=false}
const tapOn=(e,f)=>e.addEventListener('click',ev=>{ev.preventDefault();if(ev.detail&&downT<(modal.t||0))return; // اللمسة اللي فتحت القائمة ما تشتري منها
  Snd.on();f(ev)});
function learn(id){if(S.pages.includes(id))return;S.pages.push(id);toast('صفحة يديدة في الدفتر: '+PAGES[id][0],1900);save()}
function hud(){
  mini();  const c=Math.floor(S.clock),h=Math.floor(c/60),m=c%60,h12=(h+11)%12+1,part=c<330?'الفجر':c<720?'الصبح':c<900?'الظهر':c<1080?'العصر':c<1170?'المغرب':'الليل';
  $('hClock').textContent=`${h12}:${String(m).padStart(2,'0')}`;$('hDay').textContent=part+' · '+(!S.kid?`${kind()==='week'?'أسبوع':KIND[kind()]} ${S.week}/8`:S.kid?`اليوم ${cal()}`:'');$('hEn').style.width=S.en+'%';$('hMoney').textContent=S.money+' د';
  const q=hudQ(),K0=S.kid?stp()[0]:'',R=S.map==='maghas'&&(!S.kid||K0==='build'||K0==='clean')&&!ev.med?S.fm:null;$('bRide').hidden=!S.ride&&!canRide();$('bRide').textContent=S.ride?'انزل':'اركب مطيتك';const tk=tasks().map(([k,a])=>[k,a]).find(([k,a])=>a.k!=='res'||S.map==='maghas');$('res').hidden=!R&&!tk;if(!R&&tk)$('res').textContent=ready(tk[1])?`رد على ${FOLK[tk[0]].n}، خلصت مهمته`:tq(tk[1]);if(R)$('res').textContent=RK.map(k=>`${RES[k]} ${R.res[k]}`).join(' · ');
  const nx=R&&!S.kid&&q&&!q.any&&!q.hide&&ALLB.find(g=>!built(g)&&!wip(g)&&BLD[g].late);
  $('hQuest').textContent=q?gx(nx?`عمّر ${BLD[nx].n}: ${cost(BLD[nx].r)}`:S.map!=='azba'&&!q.any?'العزبة تترياك، ارجع متى ما تبا':typeof q.q==='function'?q.q():q.q):'';
}
const curQ=()=>ev.med?MEDQ:S.kid?lifeQ():S.brk?BREAK[S.brk-1]:QUESTS[S.quest];
const quest=()=>curQ()?.id;
const wk=()=>S.week,need=()=>S.week<7?100:200;
const kind=()=>(S.week===4||S.week===7)&&S.pts>=need()?'fest':S.week===8&&S.card?'final':'week';
const KIND={week:'المركاض الأسبوعي',fest:'المهرجان',final:'الختامي'};
const pails=()=>1;
const league=()=>{if(S.lg)return S.lg;const R=rng(S.season*4177+NAMES.indexOf(S.name)),pool=NAMES.filter(n=>n!==S.name&&!S.herd.some(c=>c.name===n)),o=[];while(o.length<5)o.push(pool.splice(Math.floor(R()*pool.length),1)[0]);if(S.kn&&!o.includes(S.kn)&&!S.herd.some(c=>c.name===S.kn))o[4]=S.kn;return S.lg=o};
const chal=()=>CHAL[(S.week+S.season*2)%CHAL.length];
WHO.rocket=['راعي الصواريخ','rival'];
// سؤال باختيارين داخل القصة
function ask(who,t,a,b){return new Promise(r=>{const m=modal(`<div class="sheet"><h2>${WHO[who][0]}</h2><p>${t}</p><button class="go" id="q0">${a}</button><button class="go sec" id="q1">${b}</button></div>`);tapOn($('q0'),()=>{closeModal();r(0)});tapOn($('q1'),()=>{closeModal();r(1)})})}
const stock=()=>Object.values(S.inv).reduce((a,b)=>a+b,0);
const BAG=3,weeksN=()=>{const n=Math.floor(stock()/3);return n<1?'ما يكفي أسبوع':n===1?'يكفيك أسبوع':n===2?'يكفيك أسبوعين':n<11?`يكفيك ${n} أسابيع`:`يكفيك ${n} أسبوع`}; // الكيس ثلاث حصص، والأسبوع ثلاث حصص
function next(){const q0=quest(),G0={check:['tr',6],water:['tr',6],feed:['tr',8],train:['rc',12],lost:['tr',10],storm:['bd',10]}[q0];if(G0)gain(...G0);const D=QI('drive');S.dn=S.dn||[];if(q0&&!S.dn.includes(q0))S.dn.push(q0);S.flag=0;if(S.quest<D)S.quest=0;S.quest++;
  while(S.quest<QUESTS.length){const id=quest();if(!(S.quest<D&&S.dn.includes(id))&&(id==='market'?stock()<3&&plan().includes('feed')&&!S.fed:inPlan(id)))break;S.quest++}
  if(S.week>1||S.season>1)S.watered=S.checked=S.trained=true;begin();const q=QUESTS[S.quest];if(q)S.clock=Math.max(S.clock,q.t);Snd.ok(3);hud();save()}
// بداية كل حدث
function begin(){const q=quest();ev.t0=T;
  if(q==='lost'){S.lead=false;[cam.x,cam.y]=LOST[4];cam.x+=30;cam.state='idle';cam.f=false}
  if(q==='storm'){ev.t=45;ev.items=[['bucket_e',330,420],['bale',250,700],['sack1',600,640],['lantern',420,560],['tray',860,700]].map(a=>({n:a[0],x:a[1],y:a[2],got:false}));Snd.wind&&Snd.wind()}
  if(q==='guests')ev.met=[];
  if(q==='train')ev.t=0}
function stepEvent(dt){const q=quest();if(busy||S.map!=='azba')return;
  if(q==='lost'&&!S.lead&&S.flag<4&&Math.hypot(S.x-LOST[S.flag][0],S.y-LOST[S.flag][1])<52){S.flag++;Snd.ok(S.flag)}
  if(q==='lost'&&S.lead&&Math.hypot(S.x-705,S.y-330)<46){S.lead=false;cam.state='home';S.trust=Math.min(10,S.trust+2);toast('ردت مكانها. تعلقت فيك أكثر');next()}
  if(q==='train'&&S.lead)ev.t+=dt;
  if(q==='storm'){ev.t-=dt;for(const o of ev.items)if(!o.got){o.x=Math.max(30,o.x-dt*5);if(Math.hypot(S.x-o.x,S.y-o.y)<36){o.got=true;S.flag++;S.money+=40;Snd.coin();toast('+40 د',700)}}
    if(Math.random()<.9)parts.push({k:'s',x:view.x+VW+10,y:view.y+Math.random()*VH,vx:-420-Math.random()*200,vy:20,l:1.4,z:1+Math.floor(Math.random()*3)});
    if(S.flag>=5||ev.t<=0){toast(S.flag>=5?'لميتهن كلهن قبل الغبار!':`لحقت على ${S.flag} من 5`);next()}}}
const HI={rival:()=>[['rocket',S.help?'علفك عطاها عمر يديد. ييت أشكرك.':'ييت أشوف منو بيقدر عليّ اليوم.']],worker:()=>[['bean','عيال الوقن كلهم يايين يشوفونك.']],arbab:()=>[['arbab','سطر وسطر، قريت دفتر جدّك كله. باجي آخر صفحة.']]};
async function greet(o){ev.met.push(o[0]);await say(HI[o[0]]());S.flag++;S.trust=Math.min(10,S.trust+1);hud();if(S.flag>=3)next()}
async function fetchHer(){busy=true;joyEnd();Snd.grunt();toast(`${S.name} ركبت السيارة`);await wait(500);S.watered=true;next();cam.x=680;cam.y=300;cam.state='idle';travel('azba','العزبة',S.coat)}
// ---------- أفعال العزبة
const near2=(x,y,r)=>Math.hypot(S.x-x,(S.y-y)*1.2)<r;
// الشغل بأي ترتيب: وين ما توقف، تسوي اللي عنده
function chore(q){const A=[];
  if(q==='check'&&near2(cam.x,cam.y,104))A.push(['افحص',inspect]);
  if(q==='water'){if(S.carry!=='w'&&near2(425,204,58))A.push(['عب',fill]);if(S.carry==='w'&&near2(553,290,62))A.push(['صب',pour])}
  if(q==='feed'){if(S.carry!=='f'&&near2(84,430,62))A.push(['العلف',feed]);if(S.carry==='f'&&near2(846,290,62))A.push(['حط',putFeed])}
  if((q==='train'||q==='lost'&&S.flag>3)&&!S.lead&&near2(cam.x,cam.y,104))A.push(['قودها',lead]);return A}
function actions(){if(ev.sc)return wardAct();if(ev.tf)return tfAct();if(wild())return wildActs();return syAct()||sideAct()||acts0()||extraAct()}
function acts0(){
  const q=quest(),A=[];
  if(S.map==='maghas')return farmActs(q);
  if(S.map!=='azba'){if(q==='fetch'&&S.map==='wagan'&&near2(555,318,70))return['شلها',fetchHer];for(const[x,y,r,l,f]of PLACE[S.map].spots)if(near2(x,y,r))A.push([l,f,Math.hypot(S.x-x,S.y-y)]);A.sort((a,b)=>a[2]-b[2]);if(!A.length&&near2(...TRUCK[S.map],128))A.push(['اركب',openMap]);return A[0]||null}
  if(near2(214,262,46)&&(q==='coffee'||S.en<88))A.push(['قهوة',coffee]);
  A.push(...chore(q));if(!A.length&&!S.carry&&!S.lead)for(const id of pend()){const c=chore(id)[0];if(c){A.push([c[0],()=>{focusQ(id);c[1]()}]);break}}
  if(q==='guests')for(const o of GUESTS)if(!ev.met.includes(o[0])&&near2(o[1],o[2],52))A.push(['سلّم',()=>greet(o)]);
  if(S.quest>0&&!S.carry&&!S.lead&&near2(846,584,132))A.push(['اركب',openMap]);
  if(q==='home'&&near2(124,262,64))A.push(['سولف',tale]);
  if(q==='sleep'&&near2(150,186,64))A.push(['ارقد',sleep]);
  if(!A.length&&q!=='sleep'){const b=bedAct();if(b)A.push(b)}
  if(!A.length)for(const[k,x,y]of troubles())if(near2(x,y,k==='ail'?96:64)){A.push([k==='ail'?'عالجها':'صلّح',()=>mend(k)]);break}
  if(!A.length&&near2(cam.x,cam.y,80)&&cam.state==='idle')A.push(['امسح',pet]);
  if(!A.length||ev.med){const k=folkActs();if(k)return k}
  if(!A.length){const k=coreAct()||dogAct();if(k)return k}
  return A[0]||null;
}
async function coffee(){
  Snd.pour();S.en=100;hud();
  if(quest()!=='coffee'){toast('ردت طاقتك');return}
  if(team().length>1)await pickRunner();
  await say(S.season>2?mornX():(S.season>1?MORN2:MORN)[S.week](S.name,kind()!=='week',!!due()));
  if(S.season===1&&S.week===2)await offer(3000,'سمعت إن الدين ثقيل. بعني المطية بثلاثة آلاف، ونرتاح.');
  if(S.season===1&&S.week===5){const c=await ask('rocket','مطيتي ما تاكل، والبيطري بعيد. عندك علف زين؟ بدفع لك عقب.','عطه من علفك','مب شغلي');
    if(c===0){const k=Object.keys(S.inv).find(k=>S.inv[k]>0);if(k)S.inv[k]--;else S.money=Math.max(0,S.money-60);S.help=true;S.trust=Math.min(10,S.trust+2);await say([['rocket','...ما بنساها لك.'],['bean','جدّك كان بيسوي نفس الشي.']])}else await say([['rocket','مثل ما توقعت.']]);
    if(S.debt>0)await offer(S.debt+1500,`آخر كلام. المطية مقابل الدين كله، وفوقه 1500 لك.`)}
  await morning();next();save();
}
async function offer(n,t){
  const c=await ask('arbab',t,'ما أبيعها','بعتها');
  if(c===1){await say([['arbab','بهالسهولة؟'],['arbab','جدّك كان بيطردني من العزبة. خذ مطيتك، ما أباها من حد يبيعها.'],['bean','لا تعيدها. الورقة تقول لا تبيعها.']]);S.trust=Math.max(0,S.trust-4)}
  else{S.refused++;S.trust=Math.min(10,S.trust+1);await say([['arbab','...زين.'],['bean','شفته؟ كأنه ابتسم.']])}save();
}
// ---------- العامل والتقرير: شو ناقص، شو تعبان، شو خربان
const WAGE=200;WHO.wrk=['العامل','worker'];
const FIX={robot:['الراكب الآلي','البطارية طايحة. صوتك ما يوصل زين','شغال ومشحون',120,[84,430]],fence:['الشبك','خشبة مكسورة. ممكن المطية تطلع','مسكر ومضبوط',80,[640,404]],tank:['التانكي','يسرب، والماي ناقص','فل وما يسرب',60,[425,212]]};
const AIL={foot:'في خفها حصاة وتعرج شوي',eye:'عينها فيها رمل وتدمع',tired:'عضلها مشدود من المركاض'},CURE=60;const cure=()=>lv('saeed')>1?0:pk('tr',2,1)?30:CURE;
function newIssues(){S.iss={};S.ail='';if(S.season===1&&S.week<2)return;const R=rng(S.season*719+S.week*37+S.pts);for(const k in FIX)if(R()<.27&&!(k==='fence'&&plan().includes('lost')))S.iss[k]=1;if(R()<.36)S.ail=['foot','eye','tired'][Math.floor(R()*3)]}
function autoFeed(){if(S.fed||!stock())return;const have={...S.inv},mix=[];for(const k of S.mix||[])if(have[k]>0){have[k]--;mix.push(k)}while(mix.length<3){const k=Object.keys(have).filter(k=>have[k]>0).sort((a,b)=>mixOf([...mix,b]).q-mixOf([...mix,a]).q)[0];if(!k)break;have[k]--;mix.push(k)}
  for(const k of mix)S.inv[k]--;const q=mixOf(mix);S.feedQ=Math.min(.9,q.q);S.dg=q.dg;S.fed=true}
function work(){S.watered=S.checked=true;S.water=1;autoFeed()}
async function hire(){if(S.money<WAGE){Snd.bad();toast('فلوسك ما تكفي راتبه');return}S.money-=WAGE;S.worker=S.wAsk=true;Snd.coin();work();hud();save();await say([['wrk','السلام عليكم. من اليوم الماي والعلف عليّ، والتقرير عندك كل صباح.']]);await report();if(byWorker(quest())||quest()==='market'&&S.fed)next()}
async function morning(){
  await wkEv();
  if(S.thx){S.thx=0;const n=200+S.season*50;S.money+=n;Snd.coin();await say([['dheif','تذكرني؟ أنا اللي شربت قهوتك. هذي أمانة لك من هلي.'],['bean',`${n} د! شفت؟ القهوة ما تضيع.`]])}
  if(S.money<80){const k=['nawaf','suhail','mubarak','khalfan'].find(k=>lv(k)>1)||'bean';{S.money+=300;Snd.coin();await say([[k,'سمعت إنك ضايق. خذ 300 د، وبينا ما في حساب.']])}}
  if(!S.worker){if(!S.wAsk&&(S.week>1||S.season>1)&&S.money>=WAGE){S.wAsk=true;const c=await ask('bean',`الشغل كثر عليك. أعرف عامل شاطر، يسقي ويعلف ويشيك عنك، ويعطيك تقرير كل يوم. راتبه ${WAGE} د في الأسبوع.`,'وظّفه','أشتغل بروحي');if(c===0)await hire();else await say([['bean','على راحتك. إذا غيرت رايك كلمني.']])}return}
  if(S.money<WAGE){S.worker=false;await say([['wrk','ما وصلني راتبي هالأسبوع. إذا تيسرت كلمني.']]);return}
  S.money-=WAGE;work();if(calves().length&&plan().includes('farm')){S.milkW=S.week;for(const c of calves())c.care++}hud();await report()}
const fixAll=()=>Object.keys(S.iss).reduce((a,k)=>a+FIX[k][3],0)+(S.ail?cure():0);
function report(){return new Promise(done=>{const draw=()=>{
  const W=S.worker,row=(ok,t,d,b='')=>`<div class="rrow ${ok?'ok':'no'}"><i>${ok?'✓':'!'}</i><div><b>${t}</b><small>${d}</small></div>${b}</div>`,btn=(k,c)=>`<button class="card" data-f="${k}">${c} د</button>`,bag=['jat','conc','bar'].reduce((a,k)=>a+Math.round(price(k,FOOD[k][1])*2.2/5)*5,0),all=fixAll();
  const m=modal(`<div class="sheet"><h2>${W?'تقرير العامل':'حال العزبة'}</h2><p>${W?`${S.week===1?'أول':'هذا'} شغل اليوم. فلوسك ${S.money} د.`:'ما عندك عامل، فالشغل كله عليك. واللي عليه علامة ! روح له وصلحه بإيدك ببلاش.'}</p>
   ${W?row(true,'الماي','سقيتهم من الفجر')+row(S.fed&&stock()>2,'العلف',(S.fed?`علفتهم. والباجي ${weeksN()}`:'ما عندنا شي نعلفهم'),stock()<=2?btn('buy',bag):''):''}
   ${row(!S.ail,S.name,S.ail?AIL[S.ail]:(cur()?.tired||0)>45?'سليمة، بس تعبانة من كثر الركض':'سليمة وتاكل زين',S.ail&&W?btn('ail',cure()):'')}
   ${team().filter(c=>c.id!==S.act).map(c=>row(c.tired<=45,c.name,c.tired>45?'يبا له أسبوع راحة':'مرتاح وجاهز')).join('')}
   ${Object.keys(FIX).map(k=>row(!S.iss[k],FIX[k][0],S.iss[k]?FIX[k][1]:FIX[k][2],S.iss[k]&&W?btn(k,FIX[k][3]):'')).join('')}
   ${S.farm?row(!due(),'ماغص',due()?`${due().name} بتولد! لازم تروح بنفسك`:calves().length?(W?'الحيران شربوا، والباعر طيبين':'الحيران يبون حليبهم'):'الباعر طيبين'):''}
   ${S.debt>0?row(false,'دين العزبة',`باجي ${S.debt} د للأرباب. تسدد متى ما تبا`,`<button class="card" id="rD">سدد ${Math.min(500,S.debt)}</button>`):''}
   ${W&&all?`<button class="go sec" id="rA">صلّح الكل · ${all} د</button>`:''}<button class="go" id="rX">${W?'زين، مشكور':'زين'}</button><button class="go sec" id="rW">${W?'وقّف العامل':`وظّف عامل · ${WAGE} د في الأسبوع`}</button></div>`);
  const can=c=>{if(c>S.money){Snd.bad();toast('فلوسك ما تكفي',1000);return false}S.money-=c;Snd.coin();return true};
  m.querySelectorAll('[data-f]').forEach(b=>tapOn(b,()=>{const k=b.dataset.f,c=k==='buy'?bag:k==='ail'?cure():FIX[k][3];if(!can(c))return;if(k==='buy'){inv({jat:3,conc:3,bar:3});if(S.feedQ<.6)S.fed=false;autoFeed()}else if(k==='ail')S.ail='';else delete S.iss[k];hud();save();draw()}));
  if(S.debt>0)tapOn($('rD'),async()=>{if(!pay(500))return;if(S.debt>0)return draw();closeModal();await cleared();draw()});
  if(W&&all)tapOn($('rA'),()=>{if(!can(all))return;S.iss={};S.ail='';hud();save();draw()});
  tapOn($('rX'),()=>{closeModal();done()});
  tapOn($('rW'),async()=>{closeModal();if(W){S.worker=false;save();await say([['wrk','تم. إذا احتجتني أنا قريب.']])}else await hire();done()})};draw()})}
async function mend(k){busy=true;joyEnd();for(let i=0;i<3;i++){Snd.clank();for(let j=0;j<5;j++)parts.push({k:'c',c:'#d9b25f',x:S.x+Math.random()*30-15,y:S.y-30,vx:Math.random()*50-25,vy:-40*Math.random(),l:.5});await wait(260)}busy=false;S.en=Math.max(0,S.en-14);if(k==='ail')S.ail='';else delete S.iss[k];Snd.ok(2);toast(k==='ail'?`${S.name} ارتاحت`:`${FIX[k][0]} رد مثل أول`);hud();save()}
const troubles=()=>S.map==='azba'&&S.quest>0?[...Object.keys(S.iss).map(k=>[k,...FIX[k][4]]),...(S.ail&&!S.lead&&quest()!=='check'&&quest()!=='lost'&&quest()!=='fetch'?[['ail',cam.x,cam.y+8]]:[])]:[];
function pet(){if(pet.d!==S.week)gain('tr',4);S.trust=Math.min(10,S.trust+(pet.d===S.week?0:pk('tr',2,0)?2:1));pet.d=S.week;Snd.grunt();for(let i=0;i<5;i++)parts.push({k:'h',x:cam.x+40*(cam.f?-1:1)+Math.random()*16-8,y:cam.y-88,vx:0,vy:-14-Math.random()*8,l:1.2});toast(`${S.name} ارتاحت لك`)}
function drawBig(c,coat){const a=ATLAS['big_'+coat],x=c.getContext('2d');c.width=a[2];c.height=a[3];x.imageSmoothingEnabled=false;x.fillStyle='#d8a970';x.fillRect(0,0,a[2],a[3]);x.fillStyle='#c08f58';x.fillRect(0,a[3]-14,a[2],14);x.drawImage(img.atlas,...a,0,0,a[2],a[3])}
function inspect(){
  const bad=S.week===1&&S.season===1?'foot':S.ail==='tired'?'none':S.ail||'none',dry=S.week===1&&S.season===1||(S.week+S.season)%4===0;S.ail='';
  const R={nose:['الخشم',dry?'ناشف. عطشانة وتبا ماي.':'رطب. شربانة زين، ما فيها شي.'],eye:[mf('عينه','عينها'),bad==='eye'?'فيها رمل. غسلناها بماي نظيف.':'صافية وتلمع. زينة.'],foot:['الخف',bad==='foot'?'فيه حصاة صغيرة! شلناها، والحين تمشي عدل.':'سليم ولين.']};
  const m=modal(`<div class="sheet"><h2>فحص ${S.name}</h2><p id="iT">اضغط على كل مكان وشوف شو فيه.</p><canvas id="iC"></canvas><div class="cards three" style="margin-top:12px"><button class="card" data-k="nose">الخشم</button><button class="card" data-k="eye">${mf('عينه','عينها')}</button><button class="card" data-k="foot">الخف</button></div><button class="go" id="iG" hidden>تم الفحص</button></div>`);
  drawBig($('iC'),S.coat);const seen=new Set(),spot={nose:[.895,.21],eye:[.82,.145],foot:[.545,.915]};
  m.querySelectorAll('.card').forEach(b=>tapOn(b,()=>{const k=b.dataset.k,c=$('iC'),x=c.getContext('2d');seen.add(k);b.classList.add('sel');$('iT').textContent=R[k][0]+': '+R[k][1];
    drawBig(c,S.coat);x.strokeStyle='#a83c28';x.lineWidth=3;x.strokeRect(c.width*spot[k][0]-13,c.height*spot[k][1]-13,26,26);x.strokeStyle='#fff8ec';x.lineWidth=1;x.strokeRect(c.width*spot[k][0]-15.5,c.height*spot[k][1]-15.5,31,31);
    Snd.ok(seen.size-1);if(k==='foot')learn('foot');if(seen.size===3)$('iG').hidden=false}));
  tapOn($('iG'),async()=>{closeModal();S.checked=true;S.trust=Math.min(10,S.trust+1);await say([['bean',dry?'شفت خشمها؟ ناشف. تبا ماي قبل العلف.':bad!=='none'?'زين لحقنا عليها. لو ركضت جذي تعورت.':'سليمة من راسها لخفها. يلا نكمل.']]);learn('water');next()});
}
// يمشي بروحه لين المكان الصح ويلف صوب الشغلة
function glide(x,y,flip){return new Promise(r=>{pl.auto={x,y,t:1.1,done(){pl.auto=null;pl.vx=pl.vy=0;pl.dir='side';pl.flip=flip;r()}}})}
async function fill(){busy=true;joyEnd();await glide(438,212,false);S.carry='w';pl.act='fill';Snd.water(1.1);
  for(let i=0;i<26;i++){for(let k=0;k<3;k++)parts.push({k:'w',x:463+Math.random()*3-1,y:158+Math.random()*16,vx:0,vy:60,l:.2});if(i>8&&Math.random()<.5)parts.push({k:'w',x:463,y:178,vx:Math.random()*50-25,vy:-26,l:.3});await wait(42)}
  pl.act='';busy=false;Snd.clank();hud()}
async function pour(){busy=true;joyEnd();await glide(526,276,false);pl.act='pour0';await wait(170);pl.act='pour';Snd.water(.8);fxAdd('splash',562,268,{d:.35});
  for(let i=0;i<18;i++){for(let k=0;k<4;k++)parts.push({k:'w',x:556+Math.random()*7,y:238+Math.random()*5,vx:10+Math.random()*16,vy:30,l:.16});if(i>3)parts.push({k:'w',x:562+Math.random()*10,y:246,vx:Math.random()*70-35,vy:-34-Math.random()*20,l:.42});await wait(38)}
  pl.act='pour0';await wait(130);pl.act='';S.carry='';S.water++;busy=false;goEat(608,292,1);
  if(S.water>=pails()){S.watered=true;await wait(700);toast(`${S.name} ارتوت`);next()}else{Snd.ok(1);hud();save()}}
const mixOf=L=>{let a=0,b=0,c=0;for(const k of L){a+=FOOD[k][2];b+=FOOD[k][3];c+=FOOD[k][4]}return{sp:a,st:b,dg:c,q:clamp((a+b)*.16+(c<0?c*.3:0),.1,1.25)}};
function icon(k,c){const x=c.getContext('2d');c.width=70;c.height=68;x.drawImage(img.icons,...ICON[k],0,0,70,68)}
const icons=m=>m.querySelectorAll('canvas[data-i]').forEach(c=>icon(c.dataset.i,c));
function feed(){
  if(!stock())S.inv.jat=1;const mix=[];for(const k of S.mix||[])if(mix.filter(x=>x===k).length<(S.inv[k]||0))mix.push(k);const same=mix.length===(S.mix||[]).length&&mix.length>0;
  const m=modal(`<div class="sheet"><h2>ركّب علفها</h2><p>${same?'هذي خلطة الأسبوع اللي طاف. عطها على طول، ولا غيّرها.':'لين ثلاث حصص. وازن بين القوة والهضم.'}<br>العلف ${weeksN()}.</p><div class="goods">${Object.keys(FOOD).filter(k=>S.inv[k]).map(k=>`<button class="card" data-k="${k}"><canvas data-i="${k}"></canvas>${FOOD[k][0]}<small></small></button>`).join('')}</div><div class="bars"><span>السرعة</span><div class="bar"><i id="b0"></i></div><span>النفَس</span><div class="bar"><i id="b1"></i></div><span>الهضم</span><div class="bar"><i id="b2"></i></div></div><p id="mT" style="margin:10px 0 0"></p><button class="go" id="mG">عطها</button><button class="go sec" id="mX">بعدين</button></div>`);icons(m);
  const up=()=>{const r=mixOf(mix);$('b0').style.width=clamp(r.sp/6*100,0,100)+'%';$('b1').style.width=clamp(r.st/5*100,0,100)+'%';$('b2').style.width=clamp(50+r.dg*12,4,100)+'%';$('b2').style.filter=r.dg<-1.4?'hue-rotate(-20deg) saturate(2)':'';
    m.querySelectorAll('[data-k]').forEach(b=>{const n=mix.filter(x=>x===b.dataset.k).length;b.classList.toggle('sel',n>0);b.querySelector('small').textContent=`عندك ${S.inv[b.dataset.k]-n}`+(n?` · حطيت ${n}`:'')});
    $('mT').textContent=!mix.length?'اضغط على العلف عشان تحطه.':r.dg<-1.4?'ثقيل على كرشها! خففه بجت.':r.q>=1?'خلطة مضبوطة!':r.q>.6?'زينة، وفيها مجال أحسن.':'خفيفة شوي.'};up();
  m.querySelectorAll('[data-k]').forEach(b=>tapOn(b,()=>{const k=b.dataset.k,n=mix.filter(x=>x===k).length;if(mix.length>=3||n>=S.inv[k]){if(n)for(let i=mix.length-1;i>=0;i--)if(mix[i]===k)mix.splice(i,1);Snd.tap()}else{mix.push(k);Snd.hay()}up()}));
  tapOn($('mX'),closeModal);
  tapOn($('mG'),async()=>{if(!mix.length){Snd.bad();return}S.mix=[...mix];for(const k of mix)S.inv[k]--;S.feedQ=mixOf(mix).q;S.dg=mixOf(mix).dg;closeModal();if(S.week>1||S.season>1){S.fed=true;goEat(790,292,0);Snd.hay();toast(S.dg<-1.4?'ثقيل على كرشها! زيد الجت المرة الياية':S.feedQ>=1?'خلطة مضبوطة!':'زين. حبّوب وداه لها');next();return}
    busy=true;pl.dir='side';pl.flip=true;S.carry='f';pl.act='fill';Snd.hay();for(let i=0;i<12;i++)parts.push({k:'c',c:'#d9b25f',x:S.x-22+Math.random()*10-5,y:S.y-34,vx:Math.random()*30-15,vy:-40*Math.random(),l:.5});await wait(650);pl.act='';busy=false;hud()});
}
async function putFeed(){busy=true;joyEnd();await glide(820,276,false);pl.act='pour0';await wait(170);pl.act='pour';Snd.hay();for(let i=0;i<14;i++){for(let k=0;k<3;k++)parts.push({k:'c',c:['#d9b25f','#b9893f','#6e8a3a'][k],x:850+Math.random()*8,y:238,vx:10+Math.random()*26,vy:12,l:.24});await wait(36)}
  pl.act='';S.carry='';S.fed=true;goEat(790,292,0);await wait(900);await say([['bean',S.dg<-1.4?'وايد ثقيل عليها، بتركض وكرشها تعبان. المرة الياية زيد الجت.':S.feedQ>=1?'خلطة مضبوطة! بتشوف فرقها في الميدان.':'زين ما عطيتها. الحين خلها تمشي وتفتح نفَسها.']]);learn('feed');next()}
function goEat(x,y,f){cam.state='go';cam.tx=x;cam.ty=y;cam.eatF=f}
async function lead(){S.lead=true;if(quest()==='train')S.flag=0;ev.t=0;cam.state='follow';cam.trail=[];Snd.grunt();toast('امش وهي بتتبعك',1600);hud()}
async function trained(){
  const fast=S.week>1&&ev.t<35;S.lead=false;if(fast){S.money+=150;S.trust=Math.min(10,S.trust+2);toast('أسرع من 35 ثانية! +150 د')}S.trained=true;cam.state='home';learn('walk');await say([['bean',`${S.name} مشيتها حلوة وخفيفة. خلها ترتاح لين العصر.`]]);
  busy=true;const done=await fade('ارتاحت المطية لين العصر',500);cam.x=680;cam.y=300;cam.state='idle';S.x=700;S.y=600;S.en=Math.min(100,S.en+30);next();await done();busy=false}
// ---------- الخريطة والدرب
let dr=0,cargo='';
const LOC=[['azba',.655,.232,0,''],['souq',.80,.176,1,'العدة والتضمير · علف أغلى'],['wagan',.19,.141,2,'الناس والسوق · علف أرخص'],['vets',.118,.074,2,'العلاج والآليات'],['maghas',.55,.584,1,'التربية والتعمير'],['race',.80,.534,1,'']];
function openMap(){
  const can=k=>k!==S.map&&(k!=='maghas'||S.farm)&&!((S.kid||S.brk)&&k==='azba')&&!(S.map==='khal'&&k==='maghas')&&(k!=='race'||!S.kid&&!S.brk&&quest()==='drive'&&S.map==='azba');
  const N={azba:'العزبة',souq:'سوق حمران',wagan:'الوقن',vets:'البياطرة',maghas:'ماغص',race:'الدورة',karin:'الكرين',quaa:'القوع',ain:'العين'};
  const m=modal(`<div class="sheet"><h2>وين بتروح؟</h2><p>${S.map==='khal'?'خلفان: وين ما تبا يا جار، أوصلك.':`البترول ${S.fuel}/8`}</p><div id="wm"><img src="world.png" alt="خريطة الوقن وحمران وماغص">${LOC.filter(l=>l[0]!=='maghas'||S.farm).map(l=>`<i style="left:${l[1]*100}%;top:${l[2]*100}%" class="${l[0]===S.map?'me':''}"></i>`).join('')}</div><div class="cards" style="margin-top:12px">${LOC.filter(l=>can(l[0])).map(l=>`<button class="card ${l[0]==='race'||quest()==='market'&&l[0]==='wagan'||quest()==='farm'&&l[0]==='maghas'?'sel':''}" data-l="${l[0]}">${N[l[0]]}<small>${l[0]==='karin'&&!kL()?'مقفل · ادخل أول ثلاثة في مركاض':l[0]==='karin'&&kReady()?'<b class="up">باب يديد يترياك!</b>':l[0]==='karin'&&rareWk()?'<b class="up">سلالة نادرة اليوم!</b>':l[4]||(l[0]==='race'?dwrN()+' · '+FL().p:'السباق ومطيتك')}${wants(l[0])?'<br><b>! ربعك يترونك</b>':''}</small></button>`).join('')}</div><button class="go sec" id="wx">سكر</button></div>`);
  tapOn($('wx'),closeModal);m.querySelectorAll('[data-l]').forEach(b=>tapOn(b,async()=>{if(b.dataset.l==='karin'&&!kL()){Snd.bad();toast('ادخل أول ثلاثة في مركاض، ويفتح لك الكرين',2000);return}closeModal();if(b.dataset.l==='race'&&!await raceGate())return;travel(b.dataset.l,N[b.dataset.l])}));
}
async function travel(to,name,carry=''){
  busy=true;joyEnd();const rid=S.kid||S.map==='khal',need=rid?0:Math.max(1,LOC.find(l=>l[0]===(to==='azba'?S.map:to))?.[3]||1);let note='';S.ride=0;ev.wj=ev.lj=ev.ds=null;
  if(S.fuel<need){const c=Math.min(S.money,60);S.money-=c;S.fuel=need;note=`خلص البترول! حبّوب عبا لك بـ${c} د`}S.fuel-=need;
  if(to==='race')name=FL().n;const d=await shut('',100);cargo=to==='race'?S.coat:carry;mode='drive';dr=0;parts=[];show('');Snd.engine(to==='race'?3:2.2);await d();toast(note||'الدرب ل'+name.replace(/^ال/,'ل'),2400);await Promise.race([wait(calm?900:to==='race'?2600:1700),new Promise(r=>addEventListener('pointerdown',r,{once:true}))]); // ضغطة تختصر الدرب
  
  if(to==='race'){const e=await shut(FL().p+' · '+FL().n,900);setupRace();await e();gate();return}
  const e=await shut(name,500);S.map=to;const lim=S.quest<QUESTS.findIndex(q=>q.id==='drive')?890:quest()==='drive'?930:1300;S.clock=Math.max(S.clock,Math.min(S.clock+need*15,lim));
  ev.med=null;[S.x,S.y]={azba:[770,606],wagan:[925,376],souq:[176,362],vets:[232,446],maghas:[262,690],karin:[935,690],quaa:[300,800],ain:[250,756]}[to];pl.vx=pl.vy=0;pl.dir='front';reach(to);unstick();snapCam();parts=[];mode='azba';show('azba');hud();save();await e();busy=false;
  if(!S.seen)S.seen=[];if(!S.seen.includes(to)&&HELLO[to]){S.seen.push(to);save();await say(HELLO[to])}
}
const HELLO={wagan:[['bean','هذي الوقن. سوق الطعام جدامك، والبترول والدكاكين فوق، وبيتكم يسار.']],souq:[['bean','سوق حمران، عدال المضمار. قريب من العزبة، بس أسعاره أغلى شوي.']],vets:[['bean','هني البياطرة. كل محل وله شغلة. اللي يخص المركاض: المضمار والسبوق.']]};
const price=(k,b)=>{const r=rng(S.week*77+k.charCodeAt(0)*13+k.length)();return Math.max(5,Math.round((b*(.8+r*.45)+(S.map==='souq'?10:0))/5)*5)};
function shop(title,line,kind){
  const SRC={food:FOOD,gear:GEAR,care:CARE}[kind.t];
  const has=k=>kind.t==='gear'?S.own.includes(k):kind.t==='care'?S.care.includes(k):false;
  const cost=k=>kind.t==='food'?Math.round(price(k,FOOD[k][1])*2*(S.map==='wagan'?[1,.9,.82,.72][lv('nawaf')]:1)/5)*5:kind.t==='gear'&&k!=='remote'?Math.round(SRC[k][1]*[1,.85,.75,.6][lv('mubarak')]):k==='massage'?[100,70,40,0][lv('rashid')]:SRC[k][1];
  const m=modal(`<div class="sheet"><h2>${title}</h2><p>${line}${kind.t==='food'?'<br>الكيس ثلاث حصص، والأسبوع يبا ثلاث. خزّن قد ما تبا.':''}</p><p class="cash">فلوسك: <b id="sM"></b><span id="sW"></span></p><div class="goods">${kind.k.map(k=>`<button class="card" data-k="${k}"><canvas data-i="${k}"></canvas>${SRC[k][0]}<b class="pr"></b><small>${SRC[k][kind.t==='food'?5:2]}</small></button>`).join('')}</div><button class="go" id="sX">خلصت</button></div>`);icons(m);
  const up=()=>{$('sM').textContent=S.money+' د';if(kind.t==='food')$('sW').textContent=` · علفك ${weeksN()}`;m.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,h=has(k);b.classList.toggle('sel',h);b.querySelector('.pr').textContent=h?'عندك':cost(k)+' د'+(kind.t==='food'&&S.inv[k]?` · عندك ${S.inv[k]} حصص`:'')})};up();
  m.querySelectorAll('[data-k]').forEach(b=>tapOn(b,()=>{const k=b.dataset.k,c=cost(k);if(has(k))return;if(c>S.money){Snd.bad();toast('فلوسك ما تكفي',1000);return}
    S.money-=c;if(kind.t==='food')S.inv[k]=(S.inv[k]||0)+BAG;else if(kind.t==='gear')S.own.push(k);else S.care.push(k);Snd.coin();up();hud();save()}));
  tapOn($('sX'),()=>{closeModal();if(kind.t==='food'){learn('market');if(quest()==='market'&&stock()>2){next();toast(`علفك ${weeksN()}. رد العزبة`)}}});
}
const foodShop=()=>{if(pend().includes('market'))focusQ('market');shop('سوق الطعام',cheap(),{t:'food',k:Object.keys(FOOD)})};
function cheap(){const k=Object.keys(FOOD).sort((a,b)=>price(a,FOOD[a][1])/FOOD[a][1]-price(b,FOOD[b][1])/FOOD[b][1]);return `${FOOD[k[0]][0]} اليوم رخيص، و${FOOD[k.at(-1)][0]} غالي.`}
const gearShop=()=>shop('عدة الهجن','تشتريها مرة وتتم عندك.',{t:'gear',k:['khitam','shidad']});
const kiosk=async()=>{Snd.pour();S.en=100;hud();await say([['dallah','يا مرحبا. قهوتك زاهبة، وهاي ضيافة سدو دون.']])};
const store=async()=>{S.en=Math.min(100,S.en+40);Snd.ok(2);hud();toast('ماي بارد. ردت طاقتك شوي')};
const petrol=async()=>{const n=8-S.fuel,c=n*10;if(!n)return toast('التانكي فل');if(S.money<c)return toast('فلوسك ما تكفي');S.money-=c;S.fuel=8;Snd.water(.7);hud();save();toast(`عبيت البترول بـ${c} د`)};
const talk=L=>()=>say(L[(talk.i=(talk.i||0)+1)%L.length]);
WHO.arb=['الأرباب','arbab'];WHO.old=['شيبة السوق','rival'];
const PLACE={azba:{n:'العزبة'},maghas:{n:'عزبة الباعر',spots:[]},
 wagan:{n:'الوقن',spots:[[770,566,74,'بو نواف',()=>meet('nawaf',foodShop,'السوق')],[935,552,46,'قهوة',kiosk],[996,618,40,'الأرباب',()=>meet('arbab')],[1086,552,50,'الخياط',()=>meet('nadheer')],[1036,300,56,'الدكان',store],[1200,296,56,'العدة',gearShop],[812,284,70,'بترول',petrol],[106,296,56,'المسيد',talk([[['bean','تقبل الله. الحين نكمل شغلنا.']]])],[485,254,52,'بلوم',()=>meet('bloom')],[420,576,54,'يدّوه',()=>meet('yaddoh')],[155,574,56,'ارتاح',async()=>{const d=await fade('ارتحت في البيت',500);S.en=100;S.clock=Math.min(S.clock+30,Math.max(S.clock,890));hud();await d()}]]},
 souq:{n:'سوق حمران',spots:[[96,330,46,'الدكان',store],[250,326,48,'مبارك',()=>meet('mubarak',gearShop,'العدة')],[404,326,46,'العلف',()=>foodShop()],[548,330,40,'قهوة',kiosk],[552,390,40,'الأرباب',()=>meet('arbab')],[416,384,40,'حبّوب',()=>meet('bean')]]},
 vets:{n:'البياطرة',spots:[[122,398,48,'راشد',()=>meet('rashid',()=>shop('بيطري المضمار','عضلها مشدود من التضمير. نريحه؟',{t:'care',k:['massage']}),'العلاج')],[280,402,48,'السبوق',()=>shop('بيطري السبوق','فحص قبل الشوط يطمن قلبك.',{t:'care',k:['blood']})],[430,398,48,'سعيد',()=>meet('saeed')],[588,402,48,'الآليات',()=>shop('سوق الآليات','الراكب الآلي يبا ريموت زين.',{t:'gear',k:['remote']})]]}};
// ---------- المركاض
const prep=()=>clamp(.18+(S.checked?.12:0)+(S.watered&&!S.iss.tank?.2:0)+S.feedQ*.24+(S.trained?.2:0)+S.trust*(.01+(cur()?fxOf(cur()).trust:0))+S.gear*.03-(S.ail?.08:0)-(cur()?.tired||0)*.0035+(S.care.includes('massage')?.07:0)+(S.care.includes('blood')?.05:0)+(S.own.includes('shidad')?.06:0)+(S.adv||0)+Math.max(0,lv('suhail')-1)*.05+xl('rc')*.012+(pk('rc',2,1)?.04:0)+(pk('rc',4,0)?.05:0),0,1.27);
const level=k=>1+(S.week-1)*.55+{week:0,fest:2.2,final:2.9}[k]+(S.season>1?3.4+(S.season-2)*1.2:0);
function setupRace(o){
  if(o){race=o.mk();race.kind='week';race.bestCombo=0}else{const k=kind(),q=SQ();RT.len=cur()?lenOf(cur(),k):650;RT.period=[.85,.84,.82,.8,.85,.8,.78,.76][S.week-1];
  race=mkRace(cur()||mkCam(0,{coat:S.coat,name:S.name}),{k,r:q.r,seed:S.week*131+S.season*977+S.last*17+3,prep:prep()+(S.dope===abs()?.3:0)+(S.gift?.08:0)+(k==='final'&&S.help?.05:0),exp:Math.max(-1,S.exp-(S.iss.robot?2:0))+(S.own.includes('khitam')?1.2:0)+(lv('suhail')?.6:0)+(pk('rc',2,0)?.8:0)+(S.own.includes('remote')?1.6:0)});race.kind=k;race.bestCombo=0}
  Snd.load('vo');mode='race';rs={go:false,said:new Set(),sayT:0,lead:null,pos:0,slow:1,ease:false,tapT:0};show('race');$('say').textContent='';$('count').textContent='';$('hint').textContent='';$('rBtns').hidden=true;
  const col={coat1:'#b97a45',coat4:'#5f3b28',vwari:'#ab4526',vusaifer:'#efdcb0',vmisk:'#c39256',anafi:'#f6f1e6',bishari:'#877a6c',wari:'#ab4526',usaifer:'#efdcb0',misk:'#c39256',musaihan:'#6f3c27',dhabyan:'#e6cc98',soghan:'#cf8f48'};
  $('rDots').innerHTML=race.run.map(q=>`<i class="${q.mine?'me':''}" style="background:${col[q.coat]}"></i>`).join('');emHud();raceHud();
}
async function gateTalk(){
  const G=S.season===1&&GATE[S.week]?GATE[S.week](S.name,S.wins,race.kind!=='week',S.help,S.debt):[];if(G.length)await say(G);
  if(race.kind!=='week'){flash();toast(KIND[race.kind],1500);await wait(900)}
  if(S.season===1&&S.week===1)await say([['arbab','ورقة المطية؟ الماي، العلف، الخف. خلني أشوف.'],['arbab',S.dg<-1.4?'كرشها ثقيل، بس سليمة. مقبول، ولا تعيدها.':'سليمة ومرتبة. مقبول.']]);Snd.stamp();toast('مقبول',900);learn('robot');await say([['bean',`تحدي اليوم: ${chal()[0]}. وله 200 د.`]]);
  if(S.week===1&&S.season===1)await say([['bean','اضغط «ازقر» يوم الحلقة توصل الزر. الزقر على الإيقاع يدفعها وما يتعبها.'],['bean','وإذا النفَس نزل اضغط «هدّها» وخله مضغوط، ترد تتنفس. والعصا؟ خلها في البطان أحسن.']]);
  toast(`${dwrN()} · شوط ${shN(cur())}`,2600);if(race.kind==='week'&&SQ().r==='blood'&&catW()&&catHit())toast(`شوط ${catT()}: جايزته زيادة 30% اليوم`,2600);
  if(S.season>1||S.week>1){S.quI=S.quI||0;const d=S.du||{w:0,l:0};if(!S.quI){S.quI=1;await say(QSAY.first())}else if(S.week%2===0||race.kind!=='week')await say(QSAY[d.w>d.l?'up':d.w<d.l?'dn':'eq']())}
  if(!S.krt&&!(S.season===1&&S.week===1)){S.krt=1;await say([['awad','السلام عليكم. أنا عوض، من الكرين. هجننا اليوم معاكم في الشوط.'],['bean','أهل الكرين ما يون إلا وعندهم شي قوي. انتبه للخط الأخير.']])}else if(S.kn&&S.knD!==S.kn&&league().includes(S.kn)){S.knD=S.kn;await say([['tayeb',`شايف ${S.kn}؟ البعتها لي! الليلة بتركض ضدك.`]])}
}
async function gate(){
  if(race.duel){if(race.duel.say)await say(race.duel.say)}else if(!rs.re)await gateTalk();
  if(!rs.re&&!race.duel)await lineup();busy=true;$('rBtns').hidden=false;for(const n of['3','2','1']){$('count').textContent=n;Snd.tone?.();Snd.tap();await wait(480)}
  $('count').textContent='';Snd.horn();rs.go=true;busy=false;Snd.drums(true);Snd.cheer(1.6,.16);line(race.duel?race.duel.go:race.kind==='final'?`الختامي! انطلقت! ${S.name} من عزبة راعي ${OLD}!`:race.kind==='fest'?`المهرجان! انطلقت الهجن! والبطاقة تنتظر!`:`انطلقت هجن ${FL().n}! ${S.name} في شوط ${clsN(cur())}!`,2.6,race.kind==='final'?'final':race.kind==='fest'?'fest':'go',1);$('hint').textContent=S.week===1&&!race.duel?'ازقر على الإيقاع':'';
}
function line(t,d=2,v,big){if(v)Snd.say(v,big);const e=$('say');e.textContent=gx(t);e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');rs.sayT=d}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function commentary(){
  const o=rank(race),m=race.me,pos=o.indexOf(m)+1,L=o[0],left=RT.len-m.p,once=(k,t,d,v,big)=>{if(rs.said.has(k))return false;rs.said.add(k);line(t,d,v,big);return true},N=S.name;
  if(m.fin)return;
  if(left<120&&once('last',pos===1?`${N}! ${N}! قربتي، قربتي!`:`آخر الأمتار! يلا يا ${N}، يلا!`,2.6,'last',1))return;
  if(rs.sayT>0)return;
  if(L===race.run[5]&&L.p>140&&once('krn',S.kn===L.name?`${L.name}! كانت في عزبة راعي ${N}، واليوم تنافسه!`:`هجن الكرين جدام! ${L.name} بتضمير عوض!`,2.4))return;
  if(race.kind==='final'&&L.p>RT.len*.6&&once('sword',`السيف جدامهم! منو بياخذه؟`,2,'sword'))return;
  if(L===race.run[4]&&L.p>160&&once('quaa',`${L.name}! راعي القوع طار!`,2.2,'quaa'))return;
  if(L===race.run[1]&&!race.duel&&L.p>90&&once('rkt',`${L.name} طارت! راعي الصواريخ كعادته!`,2.2))return;
  if(left<300&&once('300',`باجي 300 متر! ${pos<3?`${N} في المقدمة!`:`وين ${N}؟ وين ${N}؟`}`,2.2,'m300'))return;
  if(m.st<12&&left>100&&once('tired'+Math.floor(m.p/250),`${N} تعبت! وين النفَس؟`,1.8,'tired'))return;
  if(pos<rs.pos){line(pos===1?pick([`${N}! ${N} خذت المقدمة!`,`شوفوا ${N} شوفوها! الأولى!`]):pick([`${N} ياية! ${N} ياية من ورا!`,`${N} تتسلل! المركز ${pos}!`,`عدّتها! ${N} عدّت ${o[pos]?.name}!`]),2,pos===1?'lead':pick(['come','pass']));rs.pos=pos;return}
  if(pos>rs.pos&&rs.pos){line(pick([`${o[pos-2]?.name} عدّت ${N}!`,`انتبهي يا ${N}! ${o[pos-2]?.name} ياية!`]),2,'watch');rs.pos=pos;return}
  if(L!==rs.lead){rs.lead=L;line(`${L.name}! ${L.name} في المقدمة!`,2);return}
  if(o[1]&&L.p-o[1].p<1.5&&once('head'+Math.floor(L.p/300),`راس براس! ${L.name} و${o[1].name}!`,2,'neck'))return;
  if(race.combo>=6&&once('combo'+Math.floor(m.p/330),`شوفوا ${N} كيف تسمع الصوت!`,2,'beat'))return;
  if(L.p>RT.len/2&&once('half',`نص المركاض، و${L.name} الأولى!`,2,'half'))return;
}
function raceHud(){const o=rank(race),m=race.me,p=o.indexOf(m)+1;$('rPos').textContent='المركز '+p;$('rName').textContent=`${S.name} · ${LINEAGE[S.coat].n}`;const st=$('rSt');st.style.width=m.st/m.stMax*100+'%';st.className=m.st<28?'low':'';$('bEase').classList.toggle('need',rs.go&&!rs.ease&&m.st<32&&RT.len-m.p>110);
  [...$('rDots').children].forEach((e,i)=>e.style.right=(100-Math.min(1,race.run[i].p/RT.len)*100)+'%')}
function onCall(e){e.preventDefault();if(!rs.go||race.me.fin)return;Snd.on();const ok=callOut(race);race.bestCombo=Math.max(race.bestCombo,race.combo);if(ok)rs.pk=T;const b=$('bCall');Snd.call(ok);b.classList.remove('good','bad');b.classList.add(ok?'good':'bad');clearTimeout(rs.bt);rs.bt=setTimeout(()=>b.classList.remove('good','bad'),190);
  if(ok&&race.combo>=3)$('hint').textContent='على الإيقاع ×'+race.combo;else if(!ok)$('hint').textContent=race.good<4?'ترياها لين توصل الحلقة':''}
$('bCall').addEventListener('pointerdown',onCall);
$('bStick').addEventListener('pointerdown',e=>{e.preventDefault();if(!rs.go||!stick(race))return;Snd.whip();$('hint').textContent=race.sticks===1?'راح بونس البطان':'خف عليها!';S.trust=Math.max(0,S.trust-1);line(`العصا! ${S.name} تحركت!`,1.5,'stick')});
// الآيفون يرد الصوت بعد مكالمة أو قفل الشاشة يوم يرتفع الصبع، مب يوم ينزل
addEventListener('pointerup',()=>Snd.wake(),true);
const ez=v=>e=>{e.preventDefault();rs.ease=v;$('bEase').classList.toggle('on',v)};
$('bEase').addEventListener('pointerdown',ez(true));for(const k of['pointerup','pointercancel','pointerleave'])$('bEase').addEventListener(k,ez(false));
// النتيجة انحسبت: لو تسكرت اللعبة قبل ما ياخذ الجايزة، يرد العزبة وما ينعاد السباق
function raceHome(){S.quest=QI('home');S.clock=1160;S.x=700;S.y=600;S.carry='';S.map='azba'}
async function finish(){
  rs.over=true;rs.go=false;rs.ease=false;Snd.drums(false);const pos=rank(race).indexOf(race.me)+1,clean=race.sticks===0;$('rBtns').hidden=true;$('hint').textContent='';Snd.crowd(.95,0);if(await photo(pos))await wait(200);if(race.duel)return sprintEnd(race.duel,pos);if(await retry(pos))return;setTimeout(()=>Snd.crowd(-1),2600);if(await dopeTest(pos))return;
  const K=race.kind,PT=[0,100,60,40,20,20,5],ord=rank(race),mul=K==='week'?1:2;ord.forEach((q,i)=>{if(q.mine)S.pts+=PT[i+1]*mul;else S.table[q.name]=(S.table[q.name]||0)+PT[i+1]*mul});
  const R0={pos,sticks:race.sticks,best:race.bestCombo,st:race.me.st/race.me.stMax,beatRocket:ord.indexOf(race.me)<ord.indexOf(race.run[1])};race.won=chal()[1](R0);race.newCard=K==='fest'&&pos<4&&!S.card;if(race.newCard)S.card=true;if(K==='final'&&pos===1){S.swords++;S.log.push([S.name,S.season])}
  {const c=cur();if(c){c.runs++;if(pos<4)c.top=true;if(pos===1)c.wins++;if(team().length>1)for(const o of team())o.tired=clamp(o.tired+(o===c?Math.round(32*(1+fxOf(c).tire)):-45),0,100);if(pos===1&&c.dam){S.bred++;S.bredN=c.name}}}
  tally('race',pos,clean);S.last=pos;if(pos===1||pos>3)news(pos===1?'race1':'race4');S.best=S.best?Math.min(S.best,pos):pos;const base=[0,100,60,40,20,20,5][pos]*(clean&&pos===1?2:1),cash0=Math.round(cashOf(K,pos)*RND[SQ().r].m/10)*10,cash=cash0+(race.won?200:0)+(race.cat=K==='week'&&SQ().r==='blood'&&catHit()?Math.round(cash0*.03)*10:0);
  if(pos===1){S.wins++;line(K==='final'?`السيف! السيف لراعي ${S.name}! رد السيف لعزبته!`:`${S.name}! ${S.name}! الناموس! الناموس لراعي ${S.name}!`,9,K==='final'?'swordw':'win',1);Snd.cheer(4,.3);flash();await wait(900);const d=await fade('',50);mode='win';show('');rs.t0=T;rs.sword=K==='final';parts=[];Snd.win();await d();flash();Feel.hit('large');
    await wait(900);if(clean){toast('العصا في البطان! دبل ناموس',2000);Snd.ok(5);await wait(1400);if(!S.pages.includes('batan'))S.pages.push('batan')}learn('saffron');await wait(900)}
  else{line(pos<4?`المركز ${pos}! ${S.name} ما قصرت!`:`خلص المركاض! ${rank(race)[0].name} الأولى!`,5,pos<4?'good':'end',1);pos<4?Snd.cheer(2,.2):Snd.lose();await wait(1300)}
  S.rep+=base;S.money+=cash;dwrDone(pos,ord,K);if(K==='final')await finale(pos);raceHome();save();reward(pos,base,cash,clean);
}
function why(pos){const r=race,acc=r.calls?r.good/r.calls:0,w=[];if(r.calls<12)w.push('ما زقرت عليها وايد. ازقر أكثر على الإيقاع.');else if(acc<.55)w.push('الزقر كان برا الإيقاع. ترياها لين الحلقة توصل الزر.');if(r.me.st<5)w.push('خلص نفَسها قبل الخط. هدّها شوي في النص.');if(S.dg<-1.4)w.push('العلف ثقّلها. زيد الجت المرة الياية.');if(r.me.st>45)w.push('تم عندها نفَس وايد. كان تقدر تدفعها أكثر.');return w[0]||'قريبة وايد! المرة الياية لك.'}
// كل مركز له جايزته الثابتة. المهرجان دبل، والختامي له رموزه
const inv=(o)=>{for(const k in o)S.inv[k]=(S.inv[k]||0)+o[k]};
const PRIZE=[0,
 {cash:1500,t:'وتختار هدية',f(){}},
 {cash:900,t:'عدة: نفَسها أطول',f(){S.gear=Math.min(4,S.gear+1)}},
 {cash:600,t:'كيسين علف سباق',f(){inv({conc:6})}},
 {cash:400,t:'كيس تمر وكيس جت',f(){inv({date:3,jat:3})}},
 {cash:250,t:'حزمتين جت',f(){inv({jat:6})}},
 {cash:150,t:'خبرة: الإيقاع أسهل',f(){S.exp=Math.min(5,S.exp+.5)}}];
const SYM={1:'السيف',2:'الخنجر',3:'الشلفة'},ORD=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس'];
const cashOf=(k,p)=>Math.round(PRIZE[p].cash*(k==='final'?3:k==='fest'?2:1)*(1+lv('nadheer')*.05+(pk('rc',4,1)?.1:0))/10)*10;
const prizeText=(k,p)=>(k==='final'&&SYM[p]?SYM[p]+' · ':k==='fest'&&p<4&&!S.card?'بطاقة الختامي · ':'')+PRIZE[p].t;
const prizeTable=(k,mine)=>`<table class="prize">${[1,2,3,4,5,6].map(p=>`<tr class="${p===mine?'me':''}"><td>${ORD[p]}</td><td>${prizeText(k,p)}</td><td>${cashOf(k,p)} د</td></tr>`).join('')}</table>`;
function reward(pos,base,cash,clean){
  gain('rc',10+(7-pos)*3);PRIZE[pos].f();if(race.kind==='final'&&SYM[pos])S.sym.push([SYM[pos],S.season]);save();
  const R=[['فلوس','500 د زيادة',()=>S.money+=500],['عدة','نفَسها أطول',()=>S.gear=Math.min(4,S.gear+1)],['خبرة','الإيقاع أسهل عليك',()=>S.exp=Math.min(5,S.exp+1)]],one=pos===1;
  const m=modal(`<div class="sheet"><h2>${race.kind==='final'&&one?'السيف لك!':one?'الناموس لك!':'المركز '+ORD[pos]}</h2><p>${one?(clean?'فازت والعصا في البطان. السمعة دبل.':'فازت، بس العصا تحركت. المرة الياية خلها في البطان.'):why(pos)}</p>${dwrH()}${prizeTable(race.kind,pos)}${race.cat?`<p class="tick">شوط ${catT()}، ومطيتك منهم: +${race.cat} د</p>`:''}${race.won?'<p class="tick">والتحدي عليك: +200 د</p>':''}${one&&cur()?.dam?'<p class="tick">وهذا إنتاج عزبتك! ربيته حوار، واليوم فاز.</p>':''}${race.newCard?'<p class="tick">بطاقة الختامي انكتبت باسم '+S.name+'!</p>':''}${one?`<p>هدية الأول، اختار وحدة:</p><div class="cards three">${R.map((r,i)=>`<button class="card" data-i="${i}">${r[0]}<small>${r[1]}</small></button>`).join('')}</div>`:'<button class="go" data-i="0">خذتها</button>'}</div>`);
  m.querySelectorAll('[data-i]').forEach(b=>tapOn(b,async()=>{if(m.dataset.done)return;m.dataset.done=1;b.classList.add('sel');if(one)R[b.dataset.i][2]();Snd.ok(5);await wait(250);delete m.dataset.done;closeModal();busy=true;
    raceHome();cam.x=680;cam.y=300;cam.state='idle';snapCam();save();const d=await fade('رديتوا العزبة',500);mode='azba';race=null;parts=[];show('azba');hud();await d();busy=false}));
}
async function finale(pos){
  if(pos===1?S.swords>1:S.season>1){if(pos===1)await say([['arbab','مرة ثانية؟ بديت أشك إن الريح ما راحت من هني.']]);return}
  if(S.sy?.i>6)await say([['dheif','وقفت ويا أخوي في نفس المكان اللي كان جدّك يوقف فيه. وصحنا باسم مطيتك لين بح صوتنا.']]);
  if(pos===1)await say([['arbab','جدّك عطاني كل شي وما قال لحد. واليوم أقولها أنا، جدام الكل.'],['arbab',`هالسيف سيف عزبة راعي ${OLD}. وراعيها رد.`],['rocket',S.help?'والله تستاهل. من قلب.':'...تستاهل.'],['yaddoh',`سمعت اسمها يا وليدي. سمعت ${S.name} في الختامي.`]]);
  else await say([['arbab',`المركز ${pos} في الختامي. جدّك أول مرة طلع السادس.`],['yaddoh',`سمعت اسم ${S.name} في الختامي. الورقة كملت.`],['bean','بس السيف بعده هناك. الموسم الياي.']]);
}
async function tale(){
  await stampTale();
  const w=S.last===1;await say([['yaddoh',w?`سمعت صياحهم من هني! ${S.name} رفعت راسنا.`:S.last<4?'قريبة. والقريب ياي.':'لا تضيق صدرك. البوش يعلم الصبر قبل السبق.']]);
  if(S.season===1&&S.letters<Math.min(S.week,LETTERS.length)){while(S.letters<Math.min(S.week,LETTERS.length)){const i=S.letters++;await say([['yaddoh',i?'وهاي ورقة ثانية من الصندوق.':'لقيت هالورقة في صندوق جدّك. كان يكتب وما يخلي حد يقرا.']]);await letter(i)}if(S.week===6)await say([['yaddoh','...كنت أدري. وما قلت لحد ثلاثين سنة.']])}
  else await say([['yaddoh',pick(['قبل كنا نعرف المطية من أثر خفها على الرمل. الأثر ما ينسى.','اللي يصبح على مطيته قبل قهوته، يصبّح عليه الناموس.','السدو اللي على ظهرها نسجته خيط خيط. وكذي الناموس، يوم يوم.'])]]);
  next();
}
function letter(i){Snd.hay();return new Promise(r=>{const m=modal(`<div class="sheet paper"><small>ورقة جدّك ${i+1} من ${LETTERS.length}</small><p>${LETTERS[i]}</p><button class="go" id="lt">طويتها</button></div>`);tapOn($('lt'),()=>{closeModal();r()})})}
function pay(n){n=Math.min(n,S.debt,S.money);if(n<=0){Snd.bad();toast('فلوسك ما تكفي',1000);return false}S.money-=n;S.debt-=n;Snd.coin();save();hud();return true}
async function cleared(){if(S.gift)return;S.gift=true;save();await say([['arbab','سديت الدين كله؟'],['arbab','خذ هذا. شداد جدّك. كان عندي أمانة.'],['bean','شداد خفيف وقديم. مطيتك بتركض فيه أسرع.']])}
// لوحة المشوار: وين أنا وشو الياي
function goals(){
  if(busy)return;const T=[[S.name,S.pts,1],...league().map((n,i)=>[n,S.table[n]||0,0,OWNERS[i]])].sort((a,b)=>b[1]-a[1]),k=kind();
  const node=i=>{const c=i<S.week?'done':i===S.week?'now':'',t=i===8?'ختامي':i===4||i===7?'مهرجان':i;return`<i class="${c} ${i===8||i===4||i===7?'bigN':''}">${t}</i>`};
  const row=(ok,t,sub,v)=>`<div class="goal ${ok?'ok':''}"><b>${ok?'✓ ':''}${t}</b><small>${sub}</small><div class="bar"><i style="width:${clamp(v*100,0,100)}%"></i></div></div>`;
  const m=modal(`<div class="sheet"><h2>المشوار · الموسم ${S.season}</h2><p>${S.herd.some(c=>c.keep)?'«لا تبيع حوارها لين تسمع اسمه في الختامي.»':'«لا تبيعها لين تسمع اسمها في الختامي.»'}</p><div class="road">${[1,2,3,4,5,6,7,8].map(node).join('')}</div>
   ${row(S.debt<=0,'سد دين العزبة',S.debt>0?`باجي ${S.debt} د للأرباب`:'العزبة لك، ورد لك شداد جدّك',1-S.debt/DEBT)}${S.debt>0?`<div class="pay"><button class="card" id="p5">سدد 500</button><button class="card" id="pA">سدد اللي أقدر</button></div>`:''}
   ${row(S.card,'خذ بطاقة الختامي',S.card?`مكتوبة باسم ${S.name}`:S.week>7?'راحت هالموسم':`نقاطك ${S.pts}. المهرجان ${S.week<=4?'الأسبوع 4 يبا 100':'الأسبوع 7 يبا 200'}، وتطلع من أول ثلاثة`,S.card?1:S.pts/need())}
   ${S.farm?row(S.bred>0,'فوز من إنتاجك',S.bred?`${S.bredN} تربية عزبتك`:'فز بحوار مولود في عزبة الباعر',S.bred?1:S.herd.some(c=>c.dam)?.5:.1):''}
   ${row(S.swords>0,'رد السيف لعزبة جدّك',S.swords?`عندك ${S.sym.map(x=>x[0]).join('، ')}`:'اختم الموسم الأول في الختامي',S.swords?1:S.week/16)}
   <button class="go sec" id="gD">دفتر الميادين · ${stpN()} من 7</button><p class="tick">${dwrN()} · إنت والقوع هالموسم: ${duT()}</p><h2 style="font-size:27px;margin-top:14px">جوايز ${KIND[k]}</h2>${prizeTable(k,0)}<h2 style="font-size:27px;margin-top:14px">ترتيب الموسم</h2><table>${T.map((t,i)=>`<tr class="${t[2]?'me':''}"><td>${i+1}</td><td>${t[0]}</td><td>${t[2]?'إنت':t[3]}</td><td>${t[1]}</td></tr>`).join('')}</table>
   <h2 style="font-size:27px;margin-top:14px">درع العزب</h2><table>${azT().map((t,i)=>`<tr class="${t[2]?'me':''}"><td>${i+1}</td><td>${t[0]}</td><td>${Math.round(t[1])}</td></tr>`).join('')}</table><p style="margin:12px 0 0">تحدي الأسبوع: ${chal()[0]}</p><button class="go" id="gx">يلا نكمل</button></div>`);
  tapOn($('gx'),closeModal);tapOn($('gD'),()=>{closeModal();daftar()});const done=async()=>{closeModal();if(S.debt<=0)await cleared();else goals()};
  if(S.debt>0){tapOn($('p5'),()=>pay(500)&&done());tapOn($('pA'),()=>pay(S.debt)&&done())}
}
// تشويقة الأسبوع الياي، وأقرب هدف لك
const TEASE={lost:'سمعت حركة عند الشبك... باجر نشوف.',storm:'ريحة غبار في الهوا. الأسبوع الياي مب عادي.',fetch:'حد من عيال الوقن يقول شاف مطية تتمشى بروحها...',guests:'ناس يسألون عن عزبتك. يمكن ييون.',farm:'راعي ماغص يباك. يقول ضروري.',train:'أقدر أخليها تكسر وقتها في التضمير. تبا تجرب؟'};
function tease(){const w=S.week+1,p=(S.season>2?planX(S.season):S.season>1?PLAN2:PLAN)[w]||[],k=['lost','storm','fetch','guests','farm','train'].find(k=>p.includes(k)),N=[];
  if(S.season===1&&S.letters<LETTERS.length&&w<=7)N.push(`باجي ${LETTERS.length-S.letters} من ورق جدّك.`);
  const o=[...league()].map(n=>[n,S.table[n]||0]).filter(q=>q[1]>=S.pts).sort((a,b)=>a[1]-b[1])[0];if(o)N.push(`${o[0]} جدامك ب${o[1]-S.pts+1} نقطة بس.`);
  if(S.debt>0&&S.debt<=1500)N.push(`باجي ${S.debt} د وينسد الدين.`);return `<p class="tick">${k?TEASE[k]:''}${N.length?'<br>'+N.slice(0,2).join(' '):''}</p>`}
const saw=()=>{S.album=S.album||[];for(const c of S.herd)if(!S.album.includes(c.coat))S.album.push(c.coat)};
async function sleep(){
  if(tfDue())await thieves();
  busy=true;Snd.tap();const d=await fade('تصبح على خير',900),end=S.week>=8;
  if(end)modal(`<div class="sheet"><h2>خلص الموسم ${S.season}</h2><p>نقاطك: ${S.pts} · الناموس: ${S.wins}<br>${seasonEnd()}<br>${S.swords?`السيف في عزبتك. وانكتب في السجل: ${S.log.map(l=>l[0]).at(-1)}، من سلالة ${OLD}.`:S.card?'وصلت الختامي وسمعوا اسمها. والسيف يترياك.':'ما وصلنا الختامي، بس العزبة قامت والضو شابة.'}</p><p>${S.debt>0?`الأرباب: باجي ${S.debt} د. خلها دين شرف، تسده على مهلك.`:'الدين انسد والعزبة لك.'}</p><p>الحين فترة الراحة. نرتب الحلال في عزبة الباعر، وعقبها الموسم الياي.</p><button class="go" id="nx">يلا ماغص</button></div>`);
  else modal(`<div class="sheet"><h2>خلص الأسبوع ${S.week}</h2><p>المركاض: ${!S.last?'ما ركضنا، وارتاحت المطية':S.last===1?'الناموس':'المركز '+S.last} · نقاطك: ${S.pts}<br>فلوسك: ${S.money} د · الدين: ${S.debt} د</p><p>${S.week===3?(S.pts>=100?'باجر المهرجان، ونقاطك تدخلك!':`يبالك 100 نقطة للمهرجان وعندك ${S.pts}.`):S.week===6?(S.pts>=200?'المهرجان الثاني باجر، ونقاطك تدخلك!':`المهرجان الثاني يبا 200 نقطة وعندك ${S.pts}.`):S.week===7?(S.card?'الأسبوع الياي الختامي.':'بدون بطاقة، بس الموسم الياي ياي.'):S.week<3?`باجي ${4-S.week} أسابيع على المهرجان.`:'كل نقطة تقربك من الختامي.'}</p>${tease()}<button class="go" id="nx">الأسبوع الياي</button></div>`);
  await d();
  tapOn($('nx'),()=>{if(end){closeModal();S.quest=QUESTS.length;startBreak();return}nextWeek()})}
function nextWeek(end=false){const k={};for(const f of['coat','name','money','rep','exp','gear','trust','pages','best','wins','last','inv','own','fuel','seen','debt','pts','table','card','season','swords','sym','log','letters','help','refused','gift','herd','act','nid','sex','farm','lg','bred','bredN','mix','sold','worker','wAsk','album','albumP','fSeen','elder','fm','rel','thx','mem','hd','tp','xp','pk','dog','dgd','dgn','nw','nwn','fol','sy','rl','jb','oldB','ds','k0','rdn','rd','ss','well3','fine','dq','dpn','shn','kc','kw','kv','th','we','kl','dl','cf','sl','sat','hz','kn','knD','krt','lns','nks','myl','br','aw','bsh','krS','sh','shz','stp','bt','du','az','nst','dwi','stI','fsI','quI','mzw','se','seT'])k[f]=S[f];
    if(end)Object.assign(k,{du:null,az:null,season:S.season+1,pts:0,table:{},card:false,lg:null});const esc=!!S.iss.fence;S=Object.assign(fresh(),k,{week:end?1:S.week+1,esc});unlock();newIssues();newGuest();for(const[k,a]of tasks())if(!ready(a)&&abs()-a.s>=3){const q=RL(k);q.a=null;q.i++;q.fail=1;q.p=Math.max(0,q.p-8)}cam.x=680;cam.y=300;cam.state='idle';closeModal();save();hud();toast(end?`الموسم ${S.season}`:S.esc?'الشبك المكسور انفتح! المطية طلعت':'صباح الخير');
}
function book(){if(busy)return;saw();const L=Object.keys(LINEAGE),full=L.every(k=>S.album.includes(k));if(full&&!S.albumP){S.albumP=true;S.money+=3000;Snd.win();hud();save()}
  const m=modal(`<div class="sheet"><h2>دفتر العزبة</h2><h2 style="font-size:27px">ألبوم السلالات · ${S.album.length} من ${L.length}</h2><p>${full?'كملت الألبوم! خذت 3000 د.':'اشتر أو ربّ وحدة من كل سلالة، ولك 3000 د.'}</p><div class="alb">${L.map(k=>`<div class="card"><canvas data-l="${k}" class="${S.album.includes(k)?'':'no'}"></canvas>${S.album.includes(k)?LINEAGE[k].n:'؟'}</div>`).join('')}</div><p>${S.pages.length} من ${Object.keys(PAGES).length} صفحات. كل شغلة تعلمك شي.</p><button class="go" id="bNs">دفتر الأنساب · ${(S.nks||[]).length} من ${Object.keys(NICK).length+Object.keys(CLASH).length} أسرار</button><button class="go sec" id="bRb">ربعك ومهامهم</button><div class="cards">${Object.entries(PAGES).map(([k,p])=>`<div class="card" style="${S.pages.includes(k)?'':'opacity:.5'}">${S.pages.includes(k)?p[0]:'؟'}<small>${S.pages.includes(k)?p[1]:'ما انفتحت بعدها'}</small></div>`).join('')}${(S.rl||[]).length?`<h2 style="font-size:27px;margin-top:14px">أمانات جدّك · ${S.rl.length} من ${RELICS.length}</h2><div class="cards">${RELICS.filter(r=>S.rl.includes(r[0])).map(r=>`<div class="card paper">${r[1]}<small>${r[4]}</small></div>`).join('')}</div>`:''}${S.letters?`<h2 style="font-size:27px;margin-top:14px">ورق جدّك</h2><div class="cards">${LETTERS.slice(0,S.letters).map(t=>`<div class="card paper">${t}</div>`).join('')}</div>`:''}</div><button class="go" id="bx">سكر الدفتر</button></div>`);m.querySelectorAll('canvas[data-l]').forEach(k=>camPic({coat:k.dataset.l},k));tapOn($('bx'),closeModal);tapOn($('bRb'),()=>rabaa());tapOn($('bNs'),()=>nasabBook())}
tapOn($('bGoal'),goals);tapOn($('bArr'),()=>edOn());tapOn($('eOk'),()=>edOff());tapOn($('eAdd'),()=>edAdd());tapOn($('eDel'),()=>edDel());tapOn($('bRep'),async()=>{if(busy||S.brk)return;await report();if(S.quest>0&&(byWorker(quest())||quest()==='market'&&S.fed))next()});tapOn($('bBook'),book);tapOn($('bVol'),()=>volume());tapOn($('bLang'),()=>langs());tapOn($('bScr'),()=>screenS());
// ---------- عزبة الباعر
const BREAK=[
 {id:'b1',any:1,q:'سلّم على الأرباب',at:[262,340]},
 {id:'b2',any:1,q:()=>{const c=due();return c?`${c.name} بتولد! روح لها المداني`:'شوف الحلال'},at:()=>spotOf(due())||[190,372]},
 {id:'b3',any:1,q:'رتب حلالك ويا حبّوب',at:[190,372]},
 {id:'b4',any:1,q:()=>`اركب، وابدا الموسم ${S.season+1}`,at:()=>TRUCK.maghas}];
const CAP=()=>16+(built('x1')?8:0)+(built('x2')?8:0);
function spots(){let xn=0;const XS=[...(built('x1')?SLOT.x1:[]),...(built('x2')?SLOT.x2:[])];const n={},o=[];for(const c of S.herd){const p=penOf(c,S.herd);if(p==='team'&&!S.brk||S.kid&&c.id===S.act)continue;if(S.kid&&S.act&&c.id===1){o.push([c,...(built('cal')?[760,556]:[700,416]),p]);continue}const k=n[p]=(n[p]??-1)+1,a=SLOT[p][k%SLOT[p].length];if(k>=SLOT[p].length&&p!=='cal'&&p!=='azf'&&XS[xn]){const z=XS[xn++];o.push([c,z[0],z[1],p]);continue}o.push([c,a[0]+(k>=4?16:0),a[1]+(k>=4?-14:0),p])}return o}
const spotOf=c=>{const s=c&&spots().find(s=>s[0]===c);return s?[s[1],s[2]]:null};
const dueAt=c=>c.preg.due??(c.preg.s?c.preg.s*8+5:0);
const due=()=>S.herd.find(c=>c.preg&&dueAt(c)<=abs()&&!(S.kid&&S.fm.day<3)),calves=()=>S.herd.filter(c=>c.calf);
// شو تبا ماغص هالأسبوع
function FQ(){const go=S.map==='maghas',d=due();if(!S.fSeen)return{k:'open',t:go?'سولف ويا حبّوب':'عزبة الباعر انفتحت في ماغص! روح شوفها',at:[190,372]};if(d)return{k:'birth',t:go?`${d.name} بتولد! روح لها المداني`:`${d.name} بتولد! روح ماغص`,at:spotOf(d)};if(calves().length)return{k:'milk',t:go?'فج الشبك للحيران يشربون':'الحيران يترونك في ماغص',at:[520,540]};return{k:'water',t:go?'شيك على الماي عند التانكي':'مر على الباعر في ماغص',at:AT('tank')}}
function farmActs(q){if(S.kid)return lifeActs();const A=[],f=q==='farm'?FQ():null;
  if(q==='b1'&&near2(262,340,64))A.push(['سلّم',meetArbab,0]);
  const d=due();if(d&&q!=='b1'&&S.fSeen){const p=spotOf(d);if(near2(p[0],p[1],78))A.push(['ساعدها',()=>birth(d),1])}
  if(calves().length&&S.milkW!==(S.brk?9:S.week)&&q!=='b1'&&near2(520,540,74))A.push(['فج الشبك',milk,2]);
  if(f?.k==='water'&&near2(...AT('tank'),64))A.push(['عب',async()=>{busy=true;joyEnd();Snd.water(1);for(const c of S.herd)if(!c.team)c.trust=Math.min(10,c.trust+1);await wait(700);busy=false;toast('الحياض فل، والباعر ارتاحوا');next()},2]);
  if(f?.k==='open'&&near2(190,372,64))A.push(['سولف',async()=>{await say(FARM0);S.fSeen=true;learn('pens');next();farmBoard()},0]);
  if(q!=='b1'&&near2(190,372,56))A.push(['الحلال',()=>farmBoard(),3]);
  if(q!=='b1'&&near2(615,776,74)&&built('mnk'))A.push(['المناخ',()=>mnakh(),3]);
  if(near2(...TRUCK.maghas,128)){if(q==='b4')A.push(['اركب',goSeason,4]);else if(!S.brk)A.push(['اركب',openMap,4])}
  if(!A.length){const x=fixActs();if(x)A.push([...x,5])}
  if(!A.length)for(const[c,x,y]of spots())if(near2(x,y,62)){A.push([c.sex==='m'?'شوفه':'شوفها',()=>camCard(c),6]);break}
  return A[0]||null}
async function meetArbab(){S.farm=S.elder=S.fSeen=true;await say(FARM1(S.swords>0));addCam({cow:true,name:'العودة',coat:S.coat,sp:7,st:7.4,trust:3,preg:{coat:S.coat==='dhabyan'?'musaihan':'dhabyan',sp:7,st:7,name:'بعير راعي الشمال'}});S.brk=2;Snd.ok(3);learn('pens');save()}
const sexN=c=>c.bull?'بعير':c.cow?(c.preg?'مدني':'ناقة'):c.sex==='m'?(c.calf?'حوار':'قعود'):c.calf?'حوار':c.dam||c.runs||c.team?'بكرة':'ناقة';
const SX=c=>c.sex==='m'?'قعود':'بكرة';
function camPic(c,k){const n=(S.kid&&c.id===S.act?KP[stage()]:c.calf?'k_':c.team?'c_':c.bull?'b_':'n_')+c.coat+'_stand',a=ATLAS[n],x=k.getContext('2d');k.width=a[2]+8;k.height=a[3]+6;x.imageSmoothingEnabled=false;x.fillStyle='#d8a970';x.fillRect(0,0,k.width,k.height);x.fillStyle='#c08f58';x.fillRect(0,k.height-9,k.width,9);x.drawImage(img.atlas,...a,4,2,a[2],a[3])}
const pics=m=>m.querySelectorAll('canvas[data-c]').forEach(k=>camPic(S.herd.find(c=>c.id==k.dataset.c)||sale[+k.dataset.c.slice(1)],k));let sale=[];
let gene=c=>`<div class="bars"><span>السرعة</span><div class="bar"><i style="width:${c.sp*10}%"></i></div><span>النفَس</span><div class="bar"><i style="width:${c.st*10}%"></i></div></div>`;
const weeksT=n=>n===1?'أسبوع':n===2?'أسبوعين':n+' أسابيع';
const status=c=>{const p=penOf(c,S.herd);return c.calf?`في الحيران · يكبر ${c.ready<=S.season+1?'الموسم الياي':'عقب موسم'}`:p==='team'?(S.brk?'في فريق الموسم':'في حمران')+(c.tired>45?' · تعبان':''):`في ${PEN[p]}`+(p==='mad'?(dueAt(c)<=abs()?' · بتولد الحين':` · تولد عقب ${weeksT(dueAt(c)-abs())}`):'')};
async function birth(d){
  busy=true;joyEnd();await say([['bean',`${d.name} بدت. خلك عدالها ولا تعلي صوتك.`]]);busy=true;const e=await fade('اصبر عليها...',1500),b=born(d,{...d.preg,id:d.preg.id},Math.random,S.br||0),nkN=b.nk&&seenNick(b.nk);if(S.kid)Object.assign(b,{sp:6,st:6,gift:false,keep:true,l2:null});delete d.preg;d.cow=true;if(!S.kid){if(lv('saeed')>2&&!b.gift&&Math.random()<.13){b.gift=true;b.sp=cl10(b.sp+1);b.st=cl10(b.st+1)}if(pk('tr',4,0)){b.sp=cl10(b.sp+.4);b.st=cl10(b.st+.4)}if(lv('khalfan')>2){b.sp=cl10(b.sp+.3);b.st=cl10(b.st+.3)}}
  const c=addCam({...b,name:'',calf:true,ready:S.season+(S.brk||S.week>5?2:1)});S.br=S.kid?0:b.gift?0:(S.br||0)+1;S.lns=[...new Set([...(S.lns||[]),c.ln])];Snd.win();flash();Feel.hit('large');if(b.gift)setTimeout(()=>Snd.cheer(2.2,.2),500);for(let i=0;i<(b.gift?80:40);i++)parts.push({k:'c',x:S.x+Math.random()*200-100,y:S.y-90-Math.random()*60,vx:Math.random()*60-30,vy:-30*Math.random(),l:1.8,z:3,c:['#a83c28','#fbeccd','#44706c'][i%3]});
  const N=freeNames(c.sex).sort(()=>Math.random()-.5).slice(0,6);let name='';
  const m=modal(`<div class="sheet"><h2>${c.sex==='m'?'يا لك قعود!':'يت لك بكرة!'}</h2><p>${c.sex==='m'?'يسابق يوم يكبر. وإذا ارتاح في ماغص، يصير فحل لنوقك ببلاش.':'تسابق يوم تكبر. وعقب السباق تييب لك حيران من سلالتها.'}</p><canvas class="cpic" data-c="${c.id}"></canvas><p style="margin:10px 0 4px">${LINEAGE[c.coat].n} · أمه ${d.name}، وأبوه ${c.sireN}</p>${c.gift?`<p class="rarew">${c.sex==='m'?'نادر! يت فيه الدموم كلها':'نادرة! يت فيها الدموم كلها'}</p>`:''}${b.nk?`<p class="${NICK[b.nk]?'up':'dn'}">${nkN?'اكتشاف! ':''}${NICK[b.nk]?'الدمين متوافقين: ':'الدمين ما تفاهموا: '}${NICK[b.nk]||CLASH[b.nk]}</p>`:''}${gene(c)}${S.kid?'':treeH(c.pd)}<p style="margin:12px 0 0">شو بتسميه؟</p><div class="names">${N.map(n=>`<button class="card" data-n="${n}">${n}</button>`).join('')}</div><button class="go" id="bG">تبارك الله</button></div>`);
  pics(m);await e();m.querySelectorAll('[data-n]').forEach(b=>tapOn(b,()=>{name=b.dataset.n;Snd.tap();m.querySelectorAll('[data-n]').forEach(q=>q.classList.toggle('sel',q===b))}));c.name=N[0];
  await new Promise(r=>tapOn($('bG'),()=>{if(!name){Snd.bad();toast('اختار اسمه أول');return}c.name=name;closeModal();r()}));
  Snd.ok(5);learn('calf');news('birth',c.name);if(S.kid){Object.assign(S,{act:c.id,coat:c.coat,name:c.name,sex:c.sex,trust:0});[S.x,S.y]=[520,420];const M=MOM();cam.x=M[0]-70;cam.y=M[1]+4;cam.f=false;cam.path=[];cam.state="idle";cam.wt=6;snapCam();step();return}
  if(S.brk===2&&!due())S.brk=3;else if(quest()==='farm')next();save();hud()}
// يفج الشبك: الحيران يركضون لأمهاتهم ويردون
async function milk(){busy=true;joyEnd();S.milkW=S.brk?9:S.week;ev.milk=T;Snd.grunt();for(const c of calves())c.care+=lv('saeed')?2:1;await wait(4600);for(let i=0;i<8;i++)parts.push({k:'h',x:620+Math.random()*220,y:510+Math.random()*30,vx:0,vy:-14,l:1.2});await wait(2300);busy=false;ev.milk=0;toast('شبعوا وردوا مكانهم. بيكبرون أقوى',2000);S.trust=Math.min(10,S.trust+.5);learn('calf');if(quest()==='farm')next();save()}
// ---------- البداية: تربي الحوار بإيدك لين يوصل حمران
// ---------- ماغص تتعمر: كل شي مقفل لين تصلحه بإيدك
const RES={wood:'خشب',bush:'ليف',rock:'حجر',iron:'حديد'},RK=Object.keys(RES);
const BLD={
 tank:{n:'التانكي',at:[250,250],r:{iron:6,wood:4},d:'ماي لك وللبوش'},
 mad:{n:'شبك المداني',at:[825,366],r:{wood:14,bush:4},d:'الناقة تولد في أمان'},
 fire:{n:'الضو والزولية',at:[150,322],r:{rock:8},d:'القهوة ترد لك طاقتك'},
 tent:{n:'بيت الشعر',at:[138,222],r:{bush:14,wood:8},d:'يحميكم من الغبار'},
 cal:{n:'الحيران والعزف',at:[410,656],r:{wood:16,bush:8},d:'مكان الحوار، وعداله أمه'},
 rack:{n:'رف العلف',at:[84,474],r:{wood:12,iron:4},d:'علف مرتب ما يخرب'},
 truck:{n:'سيارة جدّك',at:[146,712],r:{iron:18},d:'تفتح لك درب حمران'},
 shade:{n:'العريش',at:[620,614],r:{wood:10,bush:16},d:'فيّ للعزف وعيالهن',after:'cal'},
 qohr:{n:'شبك القحر والفنايش',at:[510,366],r:{wood:24,rock:12},cash:500,d:'يفتح سوق البوش: تشتري وتبيع',late:1},
 mnk:{n:'المناخ',at:[615,712],r:{wood:26,rock:16},cash:800,d:'تنوّخ قحورك وتولد في عزبتك',late:1,after:'qohr'},
 x1:{n:'شبك الركاب',at:[452,990],r:{wood:30,rock:18},cash:1500,d:'العزبة تكبر: مكان حق 8 زيادة',late:1,after:'qohr'},
 x2:{n:'شبك العز',at:[786,990],r:{wood:36,rock:20,iron:12},cash:3500,d:'العزبة تكبر أكثر: 8 بعد',late:1,after:'x1'}};
const ALLB=Object.keys(BLD),MOVE=['tent','tank','fire','rack','truck'];
const DECOR={palm1:['نخلة',{bush:4},22],ghaf:['غافة',{bush:6},22],rug:['زولية',{bush:4}],cush1:['تكية',{bush:2}],lantern:['فانوس',{iron:2}],flag0:['علم',{wood:2}],bale:['حزمة جت',{bush:2},40],hen1:['دياية',{wood:4}],dog:['سلوقي',{wood:8}]};
const newFm=()=>({b:[],res:{wood:0,bush:0,rock:0,iron:0},mv:{},dec:[],v:2,deb:[],day:1,st:0,n:0,w:0,lv:3});
const SLOW=['mad','tent','cal','rack','truck','shade','qohr','mnk'],wip=g=>S.fm?.wip?.find(q=>q.g===g);
const built=g=>!S.fm||S.fm.b.includes(g),off=g=>S.fm?.mv[g]||[0,0],AT=g=>{const a=BLD[g].at,o=off(g);return[a[0]+o[0],a[1]+o[1]]},YAD=()=>{const o=off('fire');return[96+o[0],286+o[1]]};
function setFm(){if(!S.fm)S.fm=Object.assign(newFm(),{b:ALLB.filter(g=>g!=='x1'&&g!=='x2')})}
function refarm(){const W=WORLD.maghas,o=[];for(const q of MAPD.maghas.objs){if(q.g&&!built(q.g)||q.r&&built(q.r))continue;const d=q.g?off(q.g):[0,0];o.push(d[0]||d[1]?{...q,x:q.x+d[0],b:q.b+d[1],z:q.z!=null?q.z+d[1]:q.z,s:q.s&&[q.s[0]+d[0],q.s[1]+d[1],q.s[2],q.s[3]]}:q)}
  for(const c of S.fm?.dec||[]){const a=ATLAS[c.n],w=DECOR[c.n][2];o.push({n:c.n,a:1,c,x:c.x-a[2]/2,b:c.y,z:c.n==='rug'?c.y-44:null,s:w?[c.x-w/2,c.y-10,w,10]:null})}
  W.objs=o;W.solid=o.filter(q=>q.s).map(q=>q.s)}
// الخردة المرمية: كل نوع يعطيك شي
const over=(a,b,m=0)=>a[0]<b[0]+b[2]+m&&a[0]+a[2]+m>b[0]&&a[1]<b[1]+b[3]+m&&a[1]+a[3]+m>b[1];
let SOL=null;const allSol=()=>SOL=SOL||MAPD.maghas.objs.filter(o=>o.s).map(o=>o.s);
function spawn(t){const f=S.fm;for(let i=0;i<60;i++){const x=Math.round(30+Math.random()*890),y=Math.round(110+Math.random()*840),r=[x-20,y-12,40,14];if(allSol().some(s=>over(r,s,14))||WORLD.maghas.solid.some(s=>over(r,s,14))||f.deb.some(d=>Math.hypot(d[2]-x,d[3]-y)<46)||Math.hypot(x-190,y-372)<50||Math.hypot(x-S.x,y-S.y)<40)continue;f.deb.push([t,Math.random()<.5?0:1,x,y]);return}}
function litter(n){const f=S.fm,want=ALLB.filter(g=>!built(g)&&!wip(g)).slice(0,3),W=[];for(const g of want)for(const k in BLD[g].r)W.push(k,k);for(let i=0;i<n&&f.deb.length<46;i++)spawn(Math.random()<.7&&W.length?pick(W):pick(RK))}
const left=k=>S.fm.deb.filter(d=>d[0]===k).length*PICK;
const PICK=3,HEAVY={rock:1,iron:1},hvOff=()=>{const f=T/.85%1;return Math.min(f,1-f)};
const debNear=(r,K)=>{if(S.map!=='maghas'||busy||ED||!S.fm||S.carry||S.lead||ev.tf||ev.hr||S.kid&&stepping)return null;const d=nearDeb(K);return d&&Math.hypot(d[2]-S.x,(d[3]-S.y)*1.2)<r?d:null};
function debAct(r){const d=debNear(r);return d&&['شل',()=>{if(!HEAVY[d[0]]){S.en=Math.max(0,S.en-1);popMe();return pickUp(d)}const on=hvOff()<.2;S.en=Math.max(0,S.en-2);if(on||d[4]||xl('bd')>2){pickUp(d);if(on){Feel.hit('small');toast(`على الإيقاع! +${got(d[0])} ${RES[d[0]]}`,900)}return}
  d[4]=1;popMe();Snd.clank();for(let i=0;i<6;i++)parts.push({k:'s',x:d[2],y:d[3]-4,vx:Math.random()*70-35,vy:-24*Math.random(),l:.5,z:3});toast('تحركت! ضربة ثانية',900);hud()}]}
// الحلقة تصغر على القطعة الثقيلة: اضغط يوم توصلها
function drawHeavy(){const d=debNear(60,['rock','iron']);if(!d)return;const f=T/.85%1,r=13+(1-f)*17,ok=hvOff()<.2;g.lineWidth=2;g.strokeStyle=ok?'#fbeccd':'#c98a4b';g.beginPath();g.ellipse(d[2],d[3]-7,13,10,0,0,7);g.stroke();g.globalAlpha=.75;g.beginPath();g.ellipse(d[2],d[3]-7,r,r*.77,0,0,7);g.stroke();g.globalAlpha=1}
const got=k=>PICK+(HEAVY[k]?1:0)+(xl('bd')>1?1:0)+(pk('bd',2,0)?1:0)+(k==='iron'&&pk('bd',2,1)?1:0);
// إذا شغلك اليوم التجميع، «شل» قبل غيرها يوم تكون فوق القطعة
const debJob=()=>{if(!S.kid||!S.fm)return true;const q=stp();return q[0]==='clean'||q[0]==='build'&&lack(q[1]).length>0};
function lack(g){const r=BLD[g].r;return Object.keys(r).filter(k=>S.fm.res[k]<r[k])}
const nearDeb=k=>S.fm.deb.filter(d=>!k||k.includes(d[0])).sort((a,b)=>Math.hypot(a[2]-S.x,a[3]-S.y)-Math.hypot(b[2]-S.x,b[3]-S.y))[0];
function pickUp(d){popMe();const f=S.fm,C={wood:'#8a5a34',bush:'#d8b46a',rock:'#b9ad9b',iron:'#9a5a38'}[d[0]];for(let i=0;i<9;i++)parts.push({k:'c',x:d[2]+Math.random()*24-12,y:d[3]-8,vx:Math.random()*90-45,vy:-50*Math.random()-10,l:.6,c:C,z:2+Math.floor(Math.random()*2)});
  d[0]==='bush'||d[0]==='wood'?Snd.hay():Snd.clank();
  f.deb.splice(f.deb.indexOf(d),1);const z=got(d[0]);f.res[d[0]]+=z;gain('bd',4);tally('clean');Snd.ok(2);if(Math.random()<.07){S.money+=50;Snd.coin();toast('لقيت 50 د تحتها!',1300)}else toast(`+${z} ${RES[d[0]]}`,650);if(S.kid&&stp()[0]==='clean'){f.n++;if(f.n>=stp()[1])step()}hud();save()}
const cost=(r,c)=>Object.keys(r).map(k=>`${RES[k]} ${Math.min(S.fm.res[k],r[k])}/${r[k]}`).join(' · ')+(c?` · ${c} د`:'');
const cashB=B=>Math.round((B.cash||0)*(pk('bd',4,1)?.5:1));
function buildCard(g){if(wip(g)){toast(`${BLD[g].n} تحت الشغل`);return}const B=BLD[g],no=B.late&&S.kid?'تنفتح عقب ما توصل حمران وتركض أول مركاض.':B.after&&!built(B.after)?`صلّح ${BLD[B.after].n} أول.`:'',ok=!no&&!lack(g).length&&S.money>=cashB(B);
  const m=modal(`<div class="sheet"><h2>${B.n} · مقفل</h2><p>${B.d}.</p><p class="tick">${no||cost(B.r,cashB(B))}</p>${no?'':`<p>${ok?'كل شي عندك.':'الخشب والليف بضغطة. والحديد والحجر ثقال، يبالهن ضغطتين.'}</p>`}${ok?'<button class="go" id="bB">ابن</button>':''}<button class="go sec" id="kx">زين</button></div>`);tapOn($('kx'),closeModal);if(ok)tapOn($('bB'),()=>{closeModal();build(g)})}
async function build(g){const B=BLD[g],f=S.fm;busy=true;joyEnd();for(const k in B.r)f.res[k]-=B.r[k];S.money-=cashB(B);gain('bd',12);hud();const[x,y]=AT(g);
  for(let i=0;i<4;i++){Snd.clank();Snd.hay();for(let k=0;k<9;k++)parts.push({k:'s',x:x+Math.random()*120-60,y:y-20-Math.random()*50,vx:Math.random()*60-30,vy:-20*Math.random(),l:.7,z:3+Math.floor(Math.random()*3)});await wait(300)}
  if(SLOW.includes(g)&&!S.brk&&!pk('bd',4,0)){(f.wip=f.wip||[]).push({g,w:per()});busy=false;Snd.ok(4);toast(`بدا الشغل في ${B.n}. ${S.kid?'يزهب باجر':'يزهب الأسبوع الياي'}`,2400);save();if(S.kid&&stp()[0]==='build'&&stp()[1]===g)step();return}
  f.b.push(g);news('built',BLD[g].n);refarm();unstick();flash();Feel.hit('medium');Snd.win();fxAdd('land',x,y+4);fxAdd('star',x,y-70,{l:1.8,r:20});for(let i=0;i<30;i++)parts.push({k:'c',x:x+Math.random()*180-90,y:y-70-Math.random()*40,vx:Math.random()*60-30,vy:-40*Math.random(),l:1.4,z:3,c:['#a83c28','#fbeccd','#44706c'][i%3]});
  if(g==='cal'&&S.kid&&cur())[cam.x,cam.y]=[410,570],cam.path=[],cam.state='idle';busy=false;toast(`زهّبنا ${B.n}! ${B.d}`,2200);save();if(S.kid&&stp()[0]==='build'&&stp()[1]===g)step()}
// اللي بديته أمس يزهب اليوم
function finishWip(){const f=S.fm,D=(f.wip||[]).filter(q=>q.w!==per()).map(q=>q.g);if(!D.length)return '';f.b.push(...D);D.forEach(g=>news('built',BLD[g].n));f.wip=f.wip.filter(q=>q.w===per());refarm();return D.map(g=>BLD[g].n).join('، ')}
function unstick(){for(let r=0;r<90;r+=6)for(let a=0;a<12;a++){const x=S.x+Math.cos(a/12*6.283)*r,y=S.y+Math.sin(a/12*6.283)*r;if(!hit(x,y)){S.x=x;S.y=y;return}}}
// ---------- تعيش وياه يوم بيوم
const nPos=id=>NP[id]?.m===S.map?[NP[id].x,NP[id].y]:id==='bean'?HOMEB:YAD();
const mf=(m,f)=>S.sex==='m'?m:f,N_=()=>S.name;
const LIFE=[null,
 [['say',()=>[['bean','وصلت؟ أنا حبّوب، كنت ويا جدّك. وهذي ماغص... أو اللي باجي منها.'],['bean','سنين محد دخلها. الشبوك طايحة، والتانكي ميّل، والرمل دافن كل شي.'],['bean','بس شوف منو وياك: السحابة، آخر ناقة من حلال جدّك. وبطنها فيها حوار.'],['bean','يلا نشمّر. الخشب والليف خفاف. والحديد ثقيل: ضغطتين، ولا وحدة إذا ضبطت الحلقة.']]],['clean',3],['build','tank'],['cow'],['say',()=>[['bean',`شربت! أول ماي في ماغص من سنين.`],['bean',`ارتاح شوي، ولا تمشى في العزبة. كل خشبة تمر عليها تنفعنا باجر.`]]],['sleep']],
 [['say',()=>[['bean',`السحابة تدور وترد مكانها. قربت، بس مب اليوم.`],['bean',`نزهّب لها شبك، ومعلم البناء بيكمله في الليل.`],['bean',`وفي سالفة ثانية... ثلاث ديايات فالتات في العزبة. منو يابهن؟ محد يدري!`]]],['build','mad'],['hens'],['sleep']],
 [['say',()=>[['bean',`قم قم! من الفير وهي ما وقفت على ريولها. اليوم!`],['bean',`الشبك زهب في وقته. روح لها بهدوء.`]]],['birth'],['say',()=>[['bean',mf(`شوف ${N_()}! يحاول يوقف... طاح... ووقف!`,`شوف ${N_()}! تحاول توقف... طاحت... ووقفت!`)],['bean',mf(`وده لأمه. أول حليب أهم شي في عمره.`,`ودها لأمها. أول حليب أهم شي في عمرها.`)]]],['need','milk'],['sleep']],
 [['say',()=>[['yaddoh','سمعت إن ماغص رد فيها صوت، ما قدرت أيلس في البيت.'],['yaddoh','سو لي ضو يا وليدي، وتعال أسولف لك.']]],['build','fire'],['yad'],['beat'],['sleep']],
 [['say',()=>[['bean',`حد يلوّح لك من الشبك الشرقي. هذا خلفان، جارنا.`],['bean',`الجار قبل الدار. روح سلم عليه.`]]],['meet','khalfan'],['build','tent'],['need','name'],['sleep']],
 [['say',()=>[['bean',mf(`${N_()} كبر شوي، وصار شيطان. من الصبح يناقز!`,`${N_()} كبرت شوي، وصارت شيطانة. من الصبح تناقز!`)]]],['need','play'],['gather'],['sleep']],
 [['say',()=>[['bean',`الهوا ساكن وايد اليوم. ما يعيبني.`],['bean',mf(`خلنا نبدا مكان ينام فيه، قبل ما يتبدل الجو.`,`خلنا نبدا مكان تنام فيه، قبل ما يتبدل الجو.`)]]],['build','cal'],['need','water'],['sleep']],
 [['say',()=>[['bean',`شوف السما من صوب الجنوب. صفرا.`],['bean',`كمّل شغلك بسرعة، وخلك قريب من ${N_()}.`]]],['storm'],['need','clean'],['sleep']],
 [['say',()=>[['bean',`عدّت على خير. وشوف شو طلع الغبار من تحت الرمل: خطام جدّك!`],['bean',mf(`خل ${N_()} يتعود عليه. امش جدامه على مهلك.`,`خل ${N_()} تتعود عليه. امش جدامها على مهلك.`)]]],['need','lead'],['athr'],['sleep']],
 [['say',()=>[['bean',mf(`صار يشم العلف ويا أمه. يبا يذوق، بس العلف على الرمل يخرب.`,`صارت تشم العلف ويا أمها. تبا تذوق، بس العلف على الرمل يخرب.`)]]],['build','rack'],['yad'],['sleep']],
 [['say',()=>[['bean',`الرف زهب. أول وجبة علف اليوم.`]]],['need','eat'],['need','hide'],['sleep']],
 [['say',()=>[['bean',mf(`${N_()} مب في مكانه! لقيت الشبك مفتوح.`,`${N_()} مب في مكانها! لقيت الشبك مفتوح.`)],['bean',`الأثر بعده يديد. اتبعه.`]]],['seek'],['say',()=>[['bean',mf(`كان يبا يشوف وين تطلع الشمس. مثل الريح بالضبط.`,`كانت تبا تشوف وين تطلع الشمس. مثل الريح بالضبط.`)]]],['need','milk'],['sleep']],
 [['say',()=>[['yaddoh',mf('كبر وايد. حان وقت الفطام، وهذا يوم صعب على الاثنين.','كبرت وايد. حان وقت الفطام، وهذا يوم صعب على الثنتين.')]]],['wean'],['need','play'],['sleep']],
 [['say',()=>[['bean',mf(`أمه تناديه من ورا الشبك، وهو يسوي عمره ما يسمع. كبر.`,`أمها تناديها من ورا الشبك، وهي تسوي عمرها ما تسمع. كبرت.`)]]],['need','lead',1],['beat','bean'],['sleep']],
 [['say',()=>[['bean',mf(`أمس بالليل شفت ${N_()} يركض بروحه تحت القمر. ما وقف.`,`أمس بالليل شفت ${N_()} تركض بروحها تحت القمر. ما وقفت.`)],['bean',mf(`تعال نشوف شو عنده.`,`تعال نشوف شو عندها.`)]]],['need','run'],['say',()=>[['bean',`...هذي مشية الريح. نفسها. ما أغلط فيها.`]]],['sleep']],
 [['say',()=>[['bean',`سيارة جدّك واقفة من عشرين سنة. يبالها حديد وايد وليلة شغل.`]]],['build','truck'],['need','run'],['yad'],['sleep']],
 [['say',()=>[['bean',mf(`${N_()} ما عاد حوار. ماغص صغرت عليه.`,`${N_()} ما عادت حوار. ماغص صغرت عليها.`)],['yaddoh','جدّك وداهم حمران بهالسيارة. شغلها يا وليدي.']]],['cow'],['go']]];
const stp=()=>{const L=LIFE[S.fm.day],i=Math.min(S.fm.st,L.length-1);return L[S.fm.ord?.[i]??i]};
const stage=()=>{const d=S.fm?.day||9;return d<6?0:d<9?1:d<12?2:d<15?3:4},KP=['k_','k1_','k2_','k3_','j_'];
const HOME=()=>built('cal')?[410,570]:[600,408],inPen=()=>cam.x>300&&cam.x<520&&cam.y>462&&cam.y<634;
const MOM=()=>spotOf(S.herd[0])||[700,416];
function homeWay(){const P=[];if(!built('cal'))return cam.y>450?[[262,690],[262,400],HOME()]:[HOME()];if(inPen())return[HOME()];if(cam.y<450)P.push([262,400],[262,690]);else if(cam.x>520&&cam.y<634)return[[520,540],HOME()];P.push([410,690],[410,612],HOME());return P}
function walkTo(P,v,cb){cam.path=P;cam.pv=v;cam.pcb=cb;cam.state='path'}
const ROUTE={lead:[[410,700],[262,690],[262,396],[560,396]],lead1:[[700,700],[262,690],[262,396],[880,396],[400,396]],run:[[860,694],[320,694],[860,694],[320,694]]};
const way=()=>{const s=stp();return s[0]==='need'?s[1]==='run'?ROUTE.run:s[1]==='lead'?ROUTE[s[2]?'lead1':'lead']:null:null};
let ld=0; // حالة اللعب والطلعة
const NQ={name:()=>`علّم ${N_()} ${mf('اسمه','اسمها')} ${S.fm.n}/3 · ${Math.hypot(S.x-cam.x,S.y-cam.y)<150?'ابعد شوي':'ازقر!'}`,hide:()=>{const d=Math.hypot(S.x-cam.x,S.y-cam.y);return S.fm.n?`غميضة! وين ${N_()}؟ · ${d<120?'حار حار!':d<230?'دافي':d<360?'بارد':'ثلج'}`:`${N_()} ${mf('يبا يلعب غميضة','تبا تلعب غميضة')}`},milk:()=>S.fm.n?`${N_()} ${mf('يشرب. خله على راحته','تشرب. خلها على راحتها')}`:`ود ${N_()} لأمه`,play:()=>S.fm.n?`${mf('الحقه! مسكته','الحقها! مسكتها')} ${S.fm.n-1}/5`:`العب ويا ${N_()}`,clean:()=>`نظف ${mf('وبره','وبرها')} ${S.fm.n}/2`,eat:()=>S.carry==='f'?`عط ${N_()} الجت`:'خذ جت من عند الرف',water:()=>S.carry==='w'?`سق ${N_()}`:'عب ماي من التانكي',lead:()=>S.lead?`امش ويا ${N_()} على الأعلام ${S.flag}/${way().length}`:`حط الخطام على ${N_()}`,run:()=>S.lead?`اركضوا سوا! ${S.flag}/${way().length} · ${ev.t.toFixed(1)}`:S.fm.day>15?`اكسر وقتك ويا ${N_()}`:`أول ركضة ويا ${N_()}`};
function lifeQ(){const s=stp(),f=S.fm,k=s[0],C=[cam.x,cam.y];let q='',at=nPos('bean'),h=62;
  if(k==='say'){q='سولف ويا حبّوب'}
  if(k==='clean'){const d=nearDeb();q=`شل الخردة ${f.n}/${s[1]}`;if(d)at=[d[2],d[3]];h=40}
  if(k==='build'){const L=lack(s[1]);if(L.length){const d=nearDeb(L);q=`${BLD[s[1]].n}: ${L.map(x=>`${RES[x]} ${f.res[x]}/${BLD[s[1]].r[x]}`).join(' · ')}`;if(d)at=[d[2],d[3]];h=40}else{q=`ابن ${BLD[s[1]].n}`;at=AT(s[1])}}
  if(k==='cow'){q=S.carry==='w'?'سق السحابة':'عب ماي من التانكي';at=S.carry==='w'?MOM():AT('tank');h=S.carry==='w'?110:62}
  if(k==='birth'){q='السحابة بتولد! روح لها';at=MOM();h=110}
  if(k==='need'){q=NQ[s[1]]();at=C;h=104;if(s[1]==='eat'&&S.carry!=='f')at=AT('rack'),h=70;if(s[1]==='water'&&S.carry!=='w')at=AT('tank'),h=70;if(S.lead)at=way()[Math.min(S.flag,way().length-1)],h=74}
  if(k==='gather'){const o=(f.gt||[])[0];q=`يمّع فراش ${N_()} قبل ما يطير ${3-(f.gt?.length??3)}/3`;at=o||nPos('bean');h=44}
  if(k==='hens'){const L=ev.hd===f.day&&ev.hn||[],h0=[...L].sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];q=`امسك الديايات الفالتات ${f.n}/3 · الحقها لين تتعب`;if(h0)at=[h0.x,h0.y];h=34}
  if(k==='beat'){q=s[1]?'حبّوب يبا يغني الشلة':'يدّوه عندها شلة حق الحوار';at=nPos(s[1]||'yaddoh')}
  if(k==='athr'){q='في أثر يديد على الرمل. شوفه';at=[262,560];h=40}
  if(k==='yad'){q='يدّوه تترياك عند الضو';at=nPos('yaddoh')}
  if(k==='storm'){q=S.lead?`دخّل ${N_()} بيت الشعر! ${Math.ceil(ev.t)}`:`الغبار ياي! امسك ${N_()} · ${Math.ceil(ev.t)}`;at=S.lead?AT('tent'):C;h=S.lead?62:90}
  if(k==='meet'){q=`سلّم على ${FOLK[s[1]].n}`;at=FSPOT[s[1]].slice(1);h=84}
  if(k==='seek'){q=`اتبع الأثر من الحيران، ودوّر ${N_()}`;at=C;h=90}
  if(k==='wean'){q='الفطام. كلم حبّوب'}
  if(k==='go'){q=`اركب، وود ${N_()} حمران`;at=TRUCK.maghas}
  if(k==='sleep'){q=S.clock<1080?'خلصت شغلك. الدنيا مفتوحة لك':'الليل دخل. ارقد متى ما تبا';at=AT('tent')}
  return{id:'life',any:1,hide:k==='seek'&&T-ev.t0<25||k==='need'&&s[1]==='hide'&&f.n,q:()=>q,at:()=>at,h}}
const hearts=(n=6,x=cam.x,y=cam.y-60)=>{for(let i=0;i<n;i++)parts.push({k:'h',x:x-20+Math.random()*40,y:y-Math.random()*20,vx:0,vy:-16-Math.random()*8,l:1.2})};
function fed(){const c=cur();c.care++;gain(['lead','run'].includes(stp()[1])?'rc':'tr',10);S.trust=Math.min(8,S.trust+.4+xl('tr')*.04);hearts();Snd.ok(4);step()}
let stepping=false;
async function step(){const f=S.fm,L=LIFE[f.day];if(stepping)return;stepping=true;f.st++;f.n=0;ld=0;S.flag=0;await settleStep();stepping=false}
async function settleStep(){const f=S.fm;for(;;){const s=stp();if(s[0]==='say'){save();hud();await wait(500);await say(s[1]());f.st++;continue}if(s[0]==='build'&&(built(s[1])||wip(s[1]))){f.st++;continue}break}
  prepK()}
function prepK(){const f=S.fm,s=stp();if(s[0]==='build')for(const k of lack(s[1]))for(let i=0;i<20&&S.fm.res[k]+left(k)<BLD[s[1]].r[k];i++)spawn(k);if(s[0]==='clean')while(f.deb.length<s[1])litter(2);if(s[0]==='seek'){ev.t0=T;cam.path=[];cam.state='lost';[cam.x,cam.y]=[[700,850],[70,890],[850,694]][S.nid%3]}if(s[0]==='gather'&&(!f.gt?.length||f.gd!==f.day)){f.gd=f.day;f.gt=gatherAt()};if(s[0]==='storm'){ev.t=50;Snd.wind&&Snd.wind()}save();hud()}
function gatherAt(){const O=[];for(let i=0;i<400&&O.length<3;i++){const x=40+Math.random()*880,y=90+Math.random()*840;if(!hit(x,y)&&O.every(o=>Math.hypot(o[0]-x,o[1]-y)>200)&&route([262,430],[x,y]))O.push([Math.round(x),Math.round(y)])}return O.length?O:[[262,560]]}
function hideGo(){const C=[[70,890],[850,694],[700,694],[70,560],[850,396],[262,900],[600,694]].filter(p=>Math.hypot(p[0]-S.x,p[1]-S.y)>300&&!hit(...p)&&route([S.x,S.y],p)),p=pick(C.length?C:[[262,694]]);cam.path=[];cam.state='lost';[cam.x,cam.y]=p}
const cal=()=>S.fm?.cal||S.fm?.day||1;
async function bed(){if(tfDue())await thieves();busy=true;joyEnd();const f=S.fm,o=stage(),dn=stp()[0]==='sleep',d=await fade('تصبح على خير',700);f.cal=cal()+1;f.n=0;if(dn){f.day++;f.st=0;f.ord=null;f.nn=null;f.d0=f.cal;newGuest()}else S.gst=null;S.flag=0;S.en=100;S.clock=385;S.lead=false;S.carry='';const D=finishWip();litter(3);if(sky_()==='rain')for(let i=0;i<4;i++)spawn('bush');if(cur()){cam.path=[];cam.state='idle';[cam.x,cam.y]=HOME()}[S.x,S.y]=AT('tent');S.y+=14;unstick();pl.dir='front';snapCam();parts=[];if(Math.random()<.35){$('fade').textContent=DREAMS[f.cal%DREAMS.length];await Promise.race([wait(2600),new Promise(r=>addEventListener('pointerdown',r,{once:true}))])}$('fade').textContent=`اليوم ${f.cal}`;await wait(800);hud();save();await d();busy=false;if(D){flash();Snd.win();toast(`زهب: ${D}!`,2400);await wait(1500)}
  if(cur()&&stage()>o){hearts(10);Snd.ok(5);toast(mf(`${N_()} كبر!`,`${N_()} كبرت!`),1800)}stepping=true;await settleStep();stepping=false}
function dart(){const Y=built('cal')?694:396,P=[];if(inPen())P.push([410,612],[410,Y]);let x=0;for(let i=0;i<20;i++){x=300+Math.random()*580;if(Math.abs(x-S.x)>190)break}P.push([x,Y+Math.random()*24-12]);ev.cool=T+1.3;Snd.grunt();walkTo(P,146)}
function takeRope(){S.lead=true;S.flag=0;cam.path=[];cam.state='follow';cam.trail=[];Snd.grunt();if(stp()[1]==='run')ev.t=0;hud()}
function drop(){S.lead=false;walkTo(homeWay(),110)}
function lifeActs(){const r=lifeCore();if(r)return r;if(r===null)return null;const f=S.fm,C=near2(cam.x,cam.y,64)&&cur(),k=stp()[0],tn=!built('tent')&&(wip('tent')||lack('tent').length)?bedAct():null;
  return altK()||tn||fixActs()||bedAct()||(C&&!S.lead&&k!=='need'?['امسح',()=>{hearts(3);Snd.grunt();cam.path=[];cam.state='idle';cam.wt=4;if(f.pet!==cal()){f.pet=cal();gain('tr',2);S.trust=Math.min(8,S.trust+(pk('tr',2,0)?.6:.3))}}]:null)}
function lifeCore(){const s=stp(),f=S.fm,k=s[0],C=near2(cam.x,cam.y,64)&&cur();
  if(stepping||k==='need'&&s[1]==='play'&&f.n)return null;
  if((k==='cow'||k==='need'&&s[1]==='water')&&S.carry!=='w'&&near2(...AT('tank'),64))return['عب',fillB];
  if(k==='cow'&&S.carry==='w'&&near2(...MOM(),84))return['اسقها',async()=>{S.carry='';Snd.slosh();const M=MOM();hearts(6,M[0],M[1]-90);S.herd[0].trust++;step()}];
  if(k==='birth'&&near2(...MOM(),84))return['ساعدها',()=>birth(S.herd[0])];
  if(k==='yad'&&near2(...nPos('yaddoh'),70))return['سولف',async()=>{Snd.pour();S.en=100;await say(YADT[S.fm.day<9?0:S.fm.day<15?1:2]);step()}];
  {const a=newActs();if(a)return a}
  if(k==='wean'&&near2(...nPos('bean'),64))return['سولف',wean];
  if(k==='go'&&near2(...TRUCK.maghas,128))return['اركب',toHamran];
  if(k==='meet'&&near2(FSPOT[s[1]][1],FSPOT[s[1]][2],60))return['سلّم',async()=>{await meet(s[1]);step()}];
  if(k==='seek'&&C)return[mf('لقيته','لقيتها'),()=>{hearts(9);Snd.grunt();S.trust=Math.min(8,S.trust+.5);walkTo(homeWay(),100);step()}];
  if(k==='storm'&&!S.lead&&C)return['امسك',takeRope];
  if(k==='gather'){const o=(f.gt||[]).find(o=>near2(o[0],o[1],46));if(o)return['خذها',()=>{f.gt.splice(f.gt.indexOf(o),1);Snd.hay();gain('bd',2);for(let i=0;i<8;i++)parts.push({k:'c',x:o[0],y:o[1]-10,vx:Math.random()*60-30,vy:-40*Math.random(),l:.7,c:'#d8b46a'});if(!f.gt.length){toast(mf('فراش حوارك صار ناعم','فراش حوارتك صار ناعم'));hearts();step()}else hud()}]}
  if(k==='need'){const w=s[1],D=Math.hypot(S.x-cam.x,S.y-cam.y);
    if(w==='name'&&D>150&&cam.state!=='path')return['ازقر',()=>{Snd.call(1);toast(`${N_()}!`,700);walkTo(route([cam.x,cam.y],[S.x,S.y])||[[S.x,S.y]],170,()=>{hearts(4);Snd.grunt();f.n++;if(f.n>2)fed();hud()})}];
    if(w==='hide'){if(!f.n){if(C)return['العب',async()=>{f.n=1;busy=true;const d=await fade('عد لين عشرة...',900);hideGo();await d();busy=false;hud()}]}else if(D<70)return[mf('لقيته!','لقيتها!'),()=>{hearts(9);Snd.ok(5);walkTo(route([cam.x,cam.y],homeWay().at(-1))||homeWay(),110);fed()}];return undefined}
    if(w==='eat'&&S.carry!=='f'&&near2(...AT('rack'),64))return['خذ جت',()=>{S.carry='f';Snd.hay();hud()}];
    if(C&&!S.lead){
      if(w==='milk'&&!f.n)return['وده',()=>{f.n=1;const M=MOM(),P=[[M[0]-34,M[1]+3]];if(inPen())P.unshift([520,540]);walkTo(P,86,()=>{cam.f=false;cam.state='suck';cam.et=6});hud()}];
      if(w==='play'&&!f.n)return['العب',()=>{f.n=1;dart();hud()}];
      if(w==='clean')return[mf('نظفه','نظفها'),()=>{f.n++;Snd.hay();cam.path=[];cam.state='idle';cam.wt=3;for(let i=0;i<12;i++)parts.push({k:'c',x:cam.x+Math.random()*60-30,y:cam.y-40,vx:Math.random()*70-35,vy:-30*Math.random(),l:.7,c:pick(['#d8b46a','#f0cd9b'])});hearts(2);if(f.n>=2)fed();hud()}];
      if(w==='eat'&&S.carry==='f')return['عطه',()=>{S.carry='';Snd.hay();fed()}];
      if(w==='water'&&S.carry==='w')return['اسقه',()=>{S.carry='';Snd.slosh();fed()}];
      if((w==='lead'||w==='run'))return[w==='run'?'يلا':'امسك',takeRope]}}
  if(k==='build'&&!lack(s[1]).length&&near2(...AT(s[1]),76))return['ابن',()=>build(s[1])];
  return undefined}
// التنظيف والبناء ينفعون في أي وقت
function fixActs(){if(S.lead)return null;const k=folkActs()||(S.carry||ev.med?null:coreAct());if(k&&!(built('fire')&&S.en<60&&near2(150+off('fire')[0],310+off('fire')[1],70)))return k;if(ev.med)return null;
  if(built('fire')&&S.en<85&&near2(150+off('fire')[0],310+off('fire')[1],70))return['قهوة',()=>{Snd.pour();S.en=100;hud();toast('ردت طاقتك')}];
  for(const g of ALLB)if(!built(g)&&!wip(g)&&near2(...AT(g),56))return[BLD[g].late&&S.kid?'مقفل':'ابن',()=>buildCard(g)];return dogAct()}
async function fillB(){busy=true;joyEnd();Snd.water(.8);const[x,y]=AT('tank');fxAdd('splash',x,y+4,{d:.2});for(let i=0;i<12;i++){parts.push({k:'w',x:x+Math.random()*8-4,y:y-42+Math.random()*10,vx:0,vy:50,l:.3});await wait(45)}S.carry='w';busy=false;hud()}
function stepKid(dt){if(!S.kid||!S.fm)return;if(!busy)S.clock=Math.min(1290,S.clock+dt*1.7);if(S.map!=='maghas')return;if(!cur())return;const s=stp(),f=S.fm,w=s[1];
  if(cam.state==='suck'){if(Math.random()<.04)hearts(1);if((cam.et-=dt)<0){walkTo(homeWay(),80);if(w==='milk'&&f.n)fed()}}
  if(cam.state==='idle'&&!(s[0]==='need'&&(w==='play'&&f.n||w==='name'))){cam.wt=(cam.wt??2)-dt;if(cam.wt<0){cam.wt=2.5+Math.random()*4;const h=HOME(),same=built('cal')?S.x>310&&S.x<510&&S.y>480&&S.y<624:S.y>350&&S.y<440,d=Math.hypot(S.x-cam.x,S.y-cam.y);if(same&&S.trust>1&&d<260&&d>60)walkTo([[S.x+(cam.x>S.x?46:-46),S.y]],96,()=>{hearts(1);cam.f=cam.x>S.x});else walkTo([[h[0]+Math.random()*90-45,h[1]+Math.random()*40-20]],34)}}
  if(busy)return;
  if(s[0]==='need'&&w==='play'&&f.n&&T>(ev.cool||0)&&Math.hypot(S.x-cam.x,S.y-cam.y)<50&&!inPen()){f.n++;hearts(5);Snd.ok(f.n);if(f.n>5){f.n=5;walkTo(homeWay(),110);fed()}else dart();hud()}
  if(s[0]==='storm'){ev.t-=dt;if(Math.random()<.9)parts.push({k:'s',x:view.x+VW+10,y:view.y+Math.random()*VH,vx:-420-Math.random()*200,vy:20,l:1.4,z:1+Math.floor(Math.random()*3)});const a=AT('tent'),ok=S.lead&&Math.hypot(S.x-a[0],S.y-a[1])<64;if(ok||ev.t<=0){S.lead=false;cam.path=[];cam.state='idle';cam.wt=9;if(ok)S.trust=Math.min(8,S.trust+1);const n=ok;step();say([['bean',n?mf('دخلتوا قبل ما يوصل! ونام وراسه على ريلك.','دخلتوا قبل ما يوصل! ونامت وراسها على ريلك.'):mf('لحقنا الغبار. تغبر شوي، بس طيب.','لحقنا الغبار. تغبرت شوي، بس طيبة.')]])}}
  if(s[0]==='need'&&S.lead){const R=way();if(w==='run')ev.t+=dt;const p=R[S.flag];if(p&&Math.hypot(S.x-p[0],S.y-p[1])<50){S.flag++;Snd.ok(S.flag);for(let i=0;i<8;i++)parts.push({k:'c',x:p[0],y:p[1]-40,vx:Math.random()*80-40,vy:-60*Math.random(),l:.7});hud();
    if(S.flag>=R.length){if(w==='run'){const c=cur(),t=ev.t,g=t<20?.2:t<26?.1:.05;c.sp=cl10(c.sp+g);toast(`${t.toFixed(1)} ثانية! ${t<20?mf('هذا طيّار','هذي طيّارة'):'بداية زينة'}`,2200);Snd.cheer(1.6,.16)}drop();fed()}}}}
async function wean(){const c=cur(),O=[['حليب أمه زيادة','نفَس أطول',()=>c.st=6.5],['تمر وشعير','سرعة أكثر',()=>c.sp=6.4],['جت ومشي وياك','تعلق وثقة فيك',()=>S.trust=Math.min(10,S.trust+3)]];
  await say([['bean',mf('شو نعطيه بدل الحليب؟ هذا يتم وياه طول عمره.','شو نعطيها بدل الحليب؟ هذا يتم وياها طول عمرها.')]]);
  const m=modal(`<div class="sheet"><h2>فطام ${S.name}</h2><canvas class="cpic" data-c="${c.id}"></canvas>${O.map((o,i)=>`<button class="card" style="width:100%;margin-top:8px" data-w="${i}">${o[0]}<small>${o[1]}</small></button>`).join('')}</div>`);pics(m);
  await new Promise(r=>m.querySelectorAll('[data-w]').forEach(b=>tapOn(b,()=>{O[b.dataset.w][2]();Snd.ok(4);closeModal();r()})));step()}
// ---------- الربع: ساعدني وأساعدك. كل واحد له مكان ومهام وولاء
const LV=['غريب','معرفة','ربيع','عضيد'],LVP=[0,25,55,85];
const FOLK={
 khalfan:{n:'خلفان',w:'جارك في ماغص',m:'maghas',like:['wood','jat'],perk:['يعطيك خشب وليف يوم تطلب مساعدة','بعيره ينوّخ على نوقك ببلاش','يحضر الولادات، وحيرانك أقوى'],
  help:['خشب وليف من عنده',()=>{S.fm.res.wood+=6;S.fm.res.bush+=4}],hi:['حياك يا جار. الباب اللي بينا مفتوح.','بوشك وبوشي يشربون من نفس الهوا.','جدّك كان يسلم علينا كل فير.'],
  T:[{k:'find',t:'حوار من حيراني ضايع من أمس. سمعت صوته صوب شبوككم. تدوره لي؟',q:'دوّر حوار خلفان الضايع في ماغص'},{k:'res',r:{wood:6},t:'الهوا طيّح شبكي. عندك خشب زايد؟'},{k:'clean',n:3,t:'الخردة اللي عند الدرب تخوف بوشي. تشلها عني؟',q:'شل الخردة من ماغص'},{k:'inv',r:{jat:2},t:'الجت خلص عليّ، والنوق يوعانة. عندك شوي؟',big:1}]},
 suhail:{n:'سهيل',w:'جارك المضمر في حمران',m:'azba',like:['date','conc'],perk:['يعلمك الإيقاع: الزقر أسهل','يمشّي مطيتك وياه: نشاط أكثر','يضمر لك مثل مطيته'],
  help:['يريّح فريقك كله',()=>{for(const c of team())c.tired=Math.max(0,c.tired-50);S.trust=Math.min(10,S.trust+1)}],hi:['حمران تعرف اللي يقوم قبل الشمس.','شفت مشيتها اليوم. زينة.','المضمر الشاطر يسمع نفَس مطيته.'],
  T:[{k:'race',pos:3,t:'قلت للكل إنك بتدخل أول ثلاثة هالأسبوع. لا تفشلني!',q:'ادخل أول ثلاثة في المركاض'},{k:'to',to:'mubarak',i:'الخطام المقطوع',t:'هالخطام انقطع عليّ. توصله لمبارك في سوق حمران يصلحه؟'},{k:'stick',pos:4,t:'أقول للكل إن مطيتك تركض بدون عصا. توريهم؟',q:'ادخل أول أربعة والعصا في البطان'},{k:'inv',r:{conc:2},t:'علف السباق خلص والمركاض قريب. تسلفني؟'}]},
 mubarak:{n:'مبارك',w:'راعي العدة في سوق حمران',m:'souq',like:['iron','bar'],perk:['خصم 15% على العدة','خصم 25% على العدة','خصم 40% على العدة'],
  help:['حديد من المحل',()=>{S.fm.res.iron+=8}],hi:['العدة الزينة نص السباق.','كل خطام هني له سالفة.'],
  T:[{k:'res',r:{iron:6},t:'أبا حديد حق الحلق. الخردة اللي عندك في ماغص تنفعني.'},{k:'to',to:'rashid',i:'ميزان الدكتور',t:'ميزان الدكتور راشد صلحته. توصله البياطرة؟'},{k:'race',pos:3,t:'ركّب من عدتي وادخل أول ثلاثة. هذي أحسن دعاية!',q:'ادخل أول ثلاثة في المركاض'}]},
 nawaf:{n:'بو نواف',w:'راعي سوق الطعام في الوقن',m:'wagan',like:['bush','honey'],perk:['خصم 10% على العلف','خصم 18% على العلف','خصم 28% على العلف'],
  help:['كيس جت وكيس شعير',()=>inv({jat:3,bar:3})],hi:['اليوم يت شحنة يديدة.','ناقتك تاكل أحسن مني!'],
  T:[{k:'to',to:'khalfan',i:'كيس خلفان',t:'خلفان طلب كيس ونسيه عندي. توصله ماغص؟'},{k:'res',r:{bush:6},t:'أبا ليف أربط فيه الأكياس. عندكم في ماغص وايد.'},{k:'to',to:'saeed',i:'حليب الحيران',t:'الدكتور سعيد يتريا حليب حق حوار مريض. توصله؟'}]},
 nadheer:{n:'نذير',w:'خياط الوقن',m:'wagan',like:['bush','date'],perk:['جوايزك تزيد 5%','جوايزك تزيد 10%','جوايزك تزيد 15%'],
  help:['200 د سلف بدون ردة',()=>{S.money+=200}],hi:['الكندورة المكوية تفتح لك أبواب.','مقاسك محفوظ عندي.'],
  T:[{k:'res',r:{bush:4},t:'أسوي سدو حق شداد، وناقصني ليف.'},{k:'to',to:'suhail',i:'كندورة سهيل',t:'كندورة سهيل زهبت. توصلها حمران؟'},{k:'race',pos:2,t:'البس من عندي، وادخل أول مركزين جدام الناس!',q:'ادخل أول مركزين في المركاض'}]},
 rashid:{n:'الدكتور راشد',w:'بيطري المضمار',m:'vets',like:['honey','ghee'],perk:['المساج بـ70 د','المساج بـ40 د','المساج ببلاش'],
  help:['يعالج المطية ويريحها',()=>{S.ail='';const c=cur();if(c)c.tired=Math.max(0,c.tired-70)}],hi:['العضل يتكلم، بس يبا اللي يسمعه.','الراحة نص التضمير.'],
  T:[{k:'inv',r:{honey:1},t:'أبا عسل أصلي حق خلطة. تييب لي؟'},{k:'to',to:'suhail',i:'دهن العضل',t:'هالدهن حق مطية سهيل. توصله حمران؟'},{k:'res',r:{wood:4},t:'الكرسي اللي برا انكسر. عندك خشب؟'}]},
 saeed:{n:'الدكتور سعيد',w:'بيطري الحيران',m:'vets',like:['milk','jat'],perk:['حيرانك يكبرون أقوى','علاج المطية ببلاش','فرصة الحوار الموهوب أكبر'],
  help:['يطمن على حيرانك كلهم',()=>{for(const c of calves())c.care+=2}],hi:['الحوار أول شهر يبا عين ما تنام.','ييبهم لي كل ما كبروا شوي.'],
  T:[{k:'to',to:'khalfan',i:'دوا الحوار',t:'خلفان عنده حوار تعبان. توصل له الدوا في ماغص؟'},{k:'inv',r:{milk:1},t:'عندي حوار يتيم، وناقصني حليب بوش.'},{k:'res',r:{rock:4},t:'أبا حجر أسد فيه طرف الشبك.'}]}};
for(const k in FOLK)WHO[k]=[FOLK[k].n,'p_'+k];
const RL=id=>{S.rel=S.rel||{};return S.rel[id]=S.rel[id]||{p:0,i:0,o:'',g:'',d:'',h:-99,a:null}},lv=id=>{const p=S.rel?.[id]?.p||0;return p>=85?3:p>=55?2:p>=25?1:0};
const per=()=>S.kid?'d'+cal():'w'+abs(),perN=()=>S.kid?cal()-60:abs();
const itemN=k=>RES[k]||FOOD[k][0],haveOf=k=>RES[k]?S.fm.res[k]:S.inv[k]||0,take=(k,n)=>{RES[k]?S.fm.res[k]-=n:S.inv[k]-=n};
function like(id,n){const r=RL(id),o=lv(id);r.p=clamp(r.p+n,0,100);const l=lv(id);if(l>o){Snd.win();flash();lvUp();r.up=l}else if(n>0)Snd.ok(3)}
const tasks=()=>Object.keys(S.rel||{}).filter(k=>S.rel[k].a).map(k=>[k,S.rel[k].a]);
const tq=a=>a.k==='to'?`وصّل ${a.i} ل${FOLK[a.to].n.replace(/^ال/,'ل')}`:a.k==='res'||a.k==='inv'?`ييب ${Object.keys(a.r).map(k=>`${itemN(k)} ${Math.min(haveOf(k),a.r[k])}/${a.r[k]}`).join('، ')}`:a.k==='clean'?`${a.q} ${Math.min(a.c||0,a.n)}/${a.n}`:a.q;
const ready=a=>a.k==='res'||a.k==='inv'?Object.keys(a.r).every(k=>haveOf(k)>=a.r[k]):a.k==='clean'?(a.c||0)>=a.n:!!a.ok;
const wants=m=>tasks().some(([k,a])=>a.k==='to'?FOLK[a.to].m===m&&!a.ok:FOLK[k].m===m&&ready(a));
function tally(kind,pos,clean){for(const[k,a]of tasks()){if(kind==='clean'&&a.k==='clean'){a.c=(a.c||0)+1;if(a.c===a.n)toast(`خلصت مهمة ${FOLK[k].n}. روح له`,1800)}if(kind==='race'&&!a.ok&&(a.k==='race'&&pos<=a.pos||a.k==='stick'&&pos<=a.pos&&clean))a.ok=1}}
async function prizeT(k,a){const r=RL(k),cash=150+lv(k)*50;r.a=null;r.i++;r.o=per();S.money+=cash;Snd.coin();like(k,12);hud();save();await say([[k,pick([`ما قصرت. هذي ${cash} د، والباجي دين عليّ.`,`كفو! خذ ${cash} د، وإذا احتجت شي أنا موجود.`])]])}
function rabaa(){const m=modal(`<div class="sheet"><h2>ربعك</h2><p>ساعدهم ويساعدونك. وكل مكان وله شغله.</p>${Object.keys(FOLK).filter(k=>!S.kid||RL(k).met||k==='khalfan'||k==='bean'||k==='yaddoh'&&S.fm.day>3).map(k=>{const f=FOLK[k],r=RL(k);return`<div class="hrow"><canvas width="60" height="60" data-w="${k}"></canvas><div><b>${r.met?f.n:'؟'}</b><small>${f.w} · ${lvn(k,lv(k))}${r.a?`<br><span class="tick">${ready(r.a)?'خلصت! روح له':tq(r.a)}</span>`:''}</small><div class="bar"><i style="width:${r.p}%"></i></div>${r.met?f.perk.map((p,i)=>i<lv(k)?`<small class="tick">✓ ${p}</small>`:'').join(''):''}</div></div>`}).join('')}<button class="go" id="kx">زين</button></div>`);m.querySelectorAll('[data-w]').forEach(c=>face(c,WHO[c.dataset.w][1]));tapOn($('kx'),closeModal)}
const FSPOT={khalfan:['maghas',896,412],suhail:['azba',450,604]},fOn=k=>S.map===FSPOT[k][0]&&(k==='khalfan'?!S.kid||S.fm.day>4:S.quest>0&&!['storm','lost'].includes(QUESTS[S.quest]?.id));
// ---------- الضيوف: منهم اللي ينصحك صح، ومنهم اللي يخرب
Object.assign(WHO,{lisan:['بو لسان','p_lisan'],mesbah:['الشيبة مصبّح','p_mesbah'],tajer:['تاجر دوّار','p_tajer'],fudul:['فضولي','p_fudul'],dheif:['ضيف من بعيد','p_dheif']});
const ADV={lisan:[['ليلة المركاض عطها شعير لين تقول بس! تطير طيران.','الشعير الوايد يحمّض الكرش.'],['يوم السباق لا تسقيها. تخف وتسبق الكل!','العطشان ما يركض. الماي أول شي.'],['لا تهدّها أبد. ازقر ازقر لين الخط!','النفَس يخلص قبل الخط إذا ما هدّيتها.']],
 mesbah:[['مشّها قبل ما تحتر الشمس. الفير له بركة.','كلامه صح. الفير أحسن وقت.'],['في نص الميدان هدّها، وخل النفَس لآخره.','كل المضمرين يقولون نفس الكلام.'],['الجت ليلة المركاض يريح بطنها.','الجت خفيف على الكرش.']]};
const ADK={lisan:['افصله عن أمه من أول يوم. يطلع قوي!','ما ينفصل الحوار عن أمه بهالسرعة.'],mesbah:['سولف له كل صبح. الحوار يحفظ الصوت قبل الشكل.','جدّك كان يسوي جذي بالضبط.']};
const GAT=()=>S.map==='azba'?[330,440]:S.map==='maghas'?[246,476]:null;
function newGuest(){S.gst=null;if(S.kid){S.gst={6:'mesbah',9:'fudul',11:'dheif',13:'tajer',14:'lisan'}[S.fm.day]||null;return}if(S.brk||S.season===1&&S.week<2)return;S.gst=['lisan','fudul','mesbah','tajer','dheif'][(abs()*3+S.season)%5]}
const hintBy=()=>S.map==='azba'&&lv('suhail')>1?'suhail':S.map==='maghas'&&lv('khalfan')>1?'khalfan':'';
async function hostGuest(){const k=S.gst,H=hintBy(),bad=k==='lisan'||k==='fudul',R=rng(abs()*31+(S.kid?S.fm.day:0)+7);if(H&&k!=='dheif')await say([[H,k==='tajer'?'إذا ما خلاك تفتح الكيس، لا تشتري منه.':bad?'انتبه من هذا. كلامه وايد وفعله خراب.':'هذا اسمع منه. يعرف البوش.']]);S.gst=null;
  if(k==='lisan'||k==='mesbah'){const a=S.kid?ADK[k]:pick(ADV[k]),c=await ask(k,`«${a[0]}»`,'بسمع كلامك','ما أظن'),yes=c===0,good=k==='mesbah';const o=cur();
    if(yes){if(good){S.adv=.05;S.trust=Math.min(10,S.trust+1)}else{S.adv=-.08;S.trust=Math.max(0,S.trust-1)}}else if(!good)S.trust=Math.min(10,S.trust+.5);
    await say([['bean',(good?(yes?'':'يمكن كان لازم نسمع. '):yes?'لا تسمع كلام كل من مر! ':'زين ما سمعت كلامه. ')+a[1]]]);if(good&&yes)toast('المطية ارتاحت أكثر');}
  if(k==='tajer'){const real=R()<.5,c=await ask(k,`علف سباق أصلي، كيسين بـ120 د بس! ${real?'افتح الكيس وشوف بعينك.':'بس لا تفتحه الحين، يخرب.'}`,'اشتريته بـ120 د','ما أبا');
    if(c===0){if(S.money<120)await say([[k,'وين فلوسك؟ ضيعت وقتي.']]);else{S.money-=120;if(real){inv({conc:6});Snd.coin();await say([['bean','نظيف! وفرنا نص السعر.']])}else{Snd.bad();await say([['bean','فوق علف، وتحت رمل! ضحك علينا.'],['bean','اللي ما يخليك تفتح الكيس، لا تشتري منه.']])}}}else await say([['bean',real?'كان شكله زين. ما عليه.':'أحسن. شفت الرمل يطيح من الكيس؟']])}
  if(k==='dheif'){const c=await ask(k,'دربي طويل، والشمس تعبتني. عندكم فنيان قهوة؟','حياك، البيت بيتك','مشغول اليوم');if(c===0){Snd.pour();S.rep+=15;S.trust=Math.min(10,S.trust+.5);S.thx=1;await say([['dheif','بيض الله ويهك. ما أنسى هالقهوة.'],['yaddoh','الضيف رزق يا وليدي.']])}else await say([['dheif','ما عليه. الله يعينك.'],['yaddoh','جدّك ما رد ضيف في حياته...']])}
  if(k==='fudul'){await say([['fudul','ما شاء الله! بس بشوف العزبة شوي... شو هذا الزر؟'],['bean','لا تخليه! هذا وين ما يحط إيده يخرب. الحقه!']]);const g=GAT();ev.med={x:g[0],y:g[1],i:0,n:0,m:S.map,P:S.map==='azba'?[[640,430],[96,466],[425,226]]:[AT('rack'),[262,690],[470,396]].map(p=>[p[0],p[1]])}}
  hud();save()}
function stepFolk(dt){const m=ev.med;if(m&&S.map!==m.m)ev.med=null;else if(m&&!busy){const p=m.P[m.i],a=p[0]-m.x,b=p[1]-m.y,d=Math.hypot(a,b);if(d<5){m.i++;m.n++;Snd.bad();for(let i=0;i<10;i++)parts.push({k:'s',x:m.x+Math.random()*40-20,y:m.y-20,vx:Math.random()*60-30,vy:-20,l:.8,z:3});
    if(S.map==='azba'){const k=['fence',null,'tank'][m.n-1];if(k){S.iss[k]=1;toast(k==='fence'?'كسر خشبة من الشبك!':'فتح التانكي وخلاه!')}else{const f=Object.keys(S.inv).find(k=>S.inv[k]>0);if(f)S.inv[f]--;toast('كب من العلف!')}}else{litter(3);toast('كب الخردة في كل مكان!')}
    if(m.i>=m.P.length){ev.med=null;say([['fudul','يلا، عندي موعد. عزبتكم حلوة!'],['bean','...الحين نحن نصلح وراه.']])}save()}else{m.x+=a/d*84*dt;m.y+=b/d*84*dt;m.f=a<0}}}
function folkActs(){if(S.lead)return null;const m=ev.med;if(m)return near2(m.x,m.y,62)?['وقفه',async()=>{const n=m.n;ev.med=null;S.money+=60;Snd.coin();hud();await say([['fudul','زين زين، ما بلمس شي! خذ 60 د حق الإزعاج.'],['bean',n?'لحقنا على الباجي.':'لحقته قبل ما يخرب شي!']])}]:null;
  if(S.carry)return null;const g=GAT();if(S.gst&&g&&near2(g[0],g[1],56))return['استقبله',hostGuest];
  for(const[k,a]of tasks())if(a.k==='find'&&!a.ok&&S.map==='maghas'&&near2(a.x,a.y,56))return['امسكه',()=>{a.ok=1;Snd.grunt();for(let i=0;i<6;i++)parts.push({k:'h',x:a.x-20+Math.random()*40,y:a.y-50,vx:0,vy:-16,l:1.2});toast('لقيته! روح بشّر خلفان',2000);hud();save()}];
  const dd=99;for(const k in FSPOT)if(fOn(k)&&near2(FSPOT[k][1],FSPOT[k][2],54)&&!(dd<44&&dd<Math.hypot(FSPOT[k][1]-S.x,FSPOT[k][2]-S.y)))return[FOLK[k].n.split(' ').pop(),()=>meet(k)];return null}
function drawFolk(F,shad){const g=GAT(),b=Math.round(Math.sin(T*4)*2),bang=(x,y)=>F('bang',x+4,y-80+b,0,y+1);if(S.gst&&g){shad(g[0],g[1],14);F('p_'+S.gst,g[0],g[1]+(Math.sin(T*2)>0?1:0));bang(...g)}
  if(ev.med){const m=ev.med;shad(m.x,m.y,14);F('p_fudul',m.x,m.y-(busy?0:Math.abs(Math.round(Math.sin(T*11)*3))),m.f)}
  for(const k in FSPOT)if(fOn(k)){const[,x,y]=FSPOT[k],r=S.rel?.[k];shad(x,y,14);F('p_'+k,x,y);if(!r||r.a?r&&ready(r.a):r.o!==per())bang(x,y);else if(!r)bang(x,y)}
  for(const[,a]of tasks())if(a.k==='find'&&S.map==='maghas'){const x=a.ok?860:a.x,y=a.ok?420:a.y;shad(x,y,17);F('k_wari_'+(Math.sin(T*2)>0?'stand2':'stand'),x,y,!a.ok)}}
const MEDQ={id:'med',any:1,h:92,q:'وقف الفضولي قبل ما يخرب!',at:()=>[ev.med.x,ev.med.y]};
// ---------- وضع الترتيب: تشل وتحط على ذوقك
let ED=null;const NOGO=[[296,146,644,204],[296,436,644,204],[296,716,644,226],[160,352,62,30]];
const wpt=e=>{const u=scale/dpr;return[(EXX(e)-(GW()-VW*u)/2)/u+view.x,(EY(e)-(GH()-VH*u)/2)/u+view.y]};
function edOn(){if(busy||S.lead||ED)return;joyEnd();busy=true;ED={sel:null,drag:null};document.body.classList.add('ed');$('edit').hidden=false;edBar();toast('اسحب أي غرض وحطه وين ما تبا. واسحب الأرض عشان تتحرك',2600)}
function edOff(){ED=null;busy=false;document.body.classList.remove('ed');$('edit').hidden=true;refarm();unstick();save();hud()}
function edBar(){$('eDel').hidden=!(ED.sel&&ED.sel.c)}
const objsOf=s=>WORLD.maghas.objs.filter(o=>s.c?o.c===s.c:o.g===s.g);
function boxOf(s){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const o of objsOf(s)){const t=o.a?ATLAS[o.n]:WORLD.maghas.at[o.n];a=Math.min(a,o.x);b=Math.min(b,o.b-t[3]);c=Math.max(c,o.x+t[2]);d=Math.max(d,o.b)}return[a,b,c-a,d-b]}
function baseOf(s){const R=objsOf(s).filter(o=>o.s).map(o=>o.s);if(R.length)return R;const b=boxOf(s);return s.g==='fire'?[[b[0]-24,b[1]+4,b[2]+34,b[3]-2]]:[[b[0]+3,b[1]+b[3]-12,b[2]-6,11]]}
function edHit(x,y){const L=[...MOVE.filter(built).map(g=>({g})),...S.fm.dec.map(c=>({c}))].map(s=>[s,boxOf(s)]).filter(([,b])=>x>b[0]-8&&x<b[0]+b[2]+8&&y>b[1]-8&&y<b[1]+b[3]+8);L.sort((a,b)=>(a[0].c?.n==='rug')-(b[0].c?.n==='rug')||a[1][2]*a[1][3]-b[1][2]*b[1][3]);return L[0]?.[0]||null}
const pos=s=>s.c?[s.c.x,s.c.y]:[...off(s.g)],put=(s,p)=>{if(s.c)[s.c.x,s.c.y]=p;else S.fm.mv[s.g]=p;refarm()};
// يقبل المكان إذا ما فوق شي، والدرب يتم مفتوح لكل مكان
function fits(s){const mine=new Set(objsOf(s)),B=baseOf(s),flat=s.c&&!DECOR[s.c.n][2];
  if(B.some(b=>b[0]<12||b[1]<62||b[0]+b[2]>948||b[1]+b[3]>972||NOGO.some(n=>over(b,n))))return false;
  const home=s.g&&!off(s.g)[0]&&!off(s.g)[1];
  if(!flat&&(WORLD.maghas.objs.some(o=>!mine.has(o)&&o.s&&!(home&&!o.a&&!(o.g&&(off(o.g)[0]||off(o.g)[1])))&&B.some(b=>over(b,o.s,4)))||B.some(b=>over(b,[S.x-10,S.y-6,20,10]))))return false;
  if(!flat&&!home&&s.g!=='fire'&&built('fire')&&B.some(b=>over(b,baseOf({g:'fire'})[0])))return false;
  return flat||open()}
function open(){const W=60,H=62,ok=new Uint8Array(W*H),f=(i,j)=>!hit(i*16+8,j*16+8),Q=[],go=(x,y)=>{let b=-1,m=1e9;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=Math.hypot(i*16+8-x,j*16+8-y);if(d<44&&d<m&&f(i,j)){m=d;b=j*W+i}}return b},K=[[190,392],[262,400],[262,690],[410,694],[405,366],[825,366],[615,712],YAD(),TRUCK.maghas,AT('tent'),AT('tank'),AT('rack')].map(p=>go(...p));if(K.includes(-1))return false;
  Q.push(K[0]);ok[K[0]]=1;while(Q.length){const q=Q.pop(),i=q%W,j=(q-i)/W;for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(a>=0&&b>=0&&a<W&&b<H&&!ok[b*W+a]&&f(a,b)){ok[b*W+a]=1;Q.push(b*W+a)}}return K.every(k=>ok[k])}
function edDown(e){Snd.on();const[x,y]=wpt(e),s=edHit(x,y);ED.id=e.pointerId;ED.sel=s;if(s){Snd.tap();ED.drag={p0:pos(s),x,y}}else ED.pan={x:EXX(e),y:EY(e),vx:view.x,vy:view.y};edBar()}
function edMove(e){if(e.pointerId!==ED.id)return;const u=scale/dpr;if(ED.drag){const[x,y]=wpt(e),d=ED.drag,q=v=>Math.round(v/4)*4;ED.cx=EXX(e);ED.cy=EY(e);put(ED.sel,[d.p0[0]+q(x-d.x),d.p0[1]+q(y-d.y)]);ED.ok=fits(ED.sel)}else if(ED.pan){const W=WORLD.maghas;view.x=clamp(ED.pan.vx-(EXX(e)-ED.pan.x)/u,Math.min(0,W.w-VW),Math.max(0,W.w-VW));view.y=clamp(ED.pan.vy-(EY(e)-ED.pan.y)/u,Math.min(0,W.h-VH),Math.max(0,W.h-VH)+70)}}
function edUp(e){if(e.pointerId!==ED.id)return;if(ED.drag){if(fits(ED.sel)){Snd.ok(1);save()}else{Snd.bad();put(ED.sel,ED.drag.p0);toast('ما يصير هني، يسد الدرب ولا فوق غرض',1300)}}ED.drag=ED.pan=null;ED.ok=true}
function edAdd(){const R=S.fm.res,m=modal(`<div class="sheet"><h2>زيّن عزبتك</h2><p>عندك: ${RK.map(k=>`${RES[k]} ${R[k]}`).join(' · ')}</p><div class="goods">${Object.keys(DECOR).filter(k=>!DECOR[k][3]||S.fm.free?.[k]).map(k=>`<button class="card" data-d="${k}" ${!S.fm.free?.[k]&&Object.keys(DECOR[k][1]).some(r=>R[r]<DECOR[k][1][r])?'disabled style="opacity:.45"':''}><canvas></canvas>${DECOR[k][0]}<small>${S.fm.free?.[k]?`<span class="tick">هدية ×${S.fm.free[k]}</span>`:Object.keys(DECOR[k][1]).map(r=>`${RES[r]} ${DECOR[k][1][r]}`).join(' ')}</small></button>`).join('')}</div><button class="go sec" id="kx">ارجع</button></div>`);
  m.querySelectorAll('[data-d]').forEach(b=>{const k=b.dataset.d,a=ATLAS[k],c=b.querySelector('canvas'),x=c.getContext('2d'),z=Math.max(a[2],a[3]*1.03);c.width=z;c.height=Math.round(z/1.03);x.imageSmoothingEnabled=false;x.drawImage(img.atlas,...a,(z-a[2])/2,c.height-a[3],a[2],a[3]);tapOn(b,()=>{if(S.fm.dec.length>=40){toast('يكفي زينة!');return}
    const it={n:k,x:0,y:0},s={c:it};S.fm.dec.push(it);let ok=false;const cx=view.x+VW/2,cy=view.y+VH/2;for(let r=0;r<620&&!ok;r+=20)for(let i=0;i<14&&!ok;i++){it.x=Math.round((cx+Math.cos(i/14*6.283)*r)/4)*4;it.y=Math.round((cy+Math.sin(i/14*6.283)*r)/4)*4;refarm();ok=fits(s)}
    if(!ok){S.fm.dec.pop();refarm();toast('ما في مكان');return}if(S.fm.free?.[k]){S.fm.free[k]--;it.g=1}else for(const r in DECOR[k][1])R[r]-=DECOR[k][1][r];closeModal();busy=true;ED.sel=s;view.x=clamp(it.x-VW/2,0,Math.max(0,960-VW));view.y=clamp(it.y-VH/2,0,Math.max(0,980-VH));edBar();Snd.ok(3);save();hud();toast('اسحبها وين ما تبا')})});tapOn($('kx'),()=>{closeModal();busy=true})}
function edDel(){const c=ED.sel?.c;if(!c)return;S.fm.dec.splice(S.fm.dec.indexOf(c),1);if(c.g)free(c.n,1);else for(const r in DECOR[c.n][1])S.fm.res[r]+=DECOR[c.n][1][r];ED.sel=null;refarm();edBar();Snd.hay();save();hud()}
async function toHamran(){const c=cur();c.by=1-2;S.adv=0;S.gst=null;c.calf=false;cam.path=[];S.carry='';c.team=true;S.k0=Math.max(20,cal());S.fol='';S.kid=0;S.lead=false;S.farm=S.fSeen=true;S.brk=0;S.quest=0;S.lg=null;S.fuel=8;cam.x=680;cam.y=300;cam.state='idle';await travel('azba','حمران',S.coat);S.clock=280;S.x=700;S.y=606;S.en=60;show('azba');hud();save();
  await say([['bean',`هذي حمران، عزبة الركاب. وهني ${S.name} بيتعلم الركض.`.replace('بيتعلم',S.sex==='m'?'بيتعلم':'بتتعلم')],['bean','دلّول يترياك بالقهوة عند الضو. واليوم العصر أول مركاض!'],['bean','وزر «المشوار» يوريك وين وصلت وشو باجي عليك.']])}
// دفتر الحلال: منو يركض، ومنو يرتاح، والبيع
const keepsake=c=>c.keep||c.id===1||c.name==='العودة';
function farmBoard(keep){
  const up=S.season+1,max=teamMax(up),B=!!S.brk,H=[...S.herd].sort((a,b)=>b.team-a.team||a.calf-b.calf||!!b.preg-!!a.preg),n=team().length;
  const m=modal(`<div class="sheet"><h2>حلالك · ${H.length} من ${CAP()}</h2><p>${B?`فريق الموسم ${up}: <b>${n} من ${max}</b>. اللي يركض يروح حمران، والباجي يرتاح هني.`:`فلوسك ${S.money} د. فريق السباق يتبدل عقب الختامي.`}</p><div class="two"><button class="card" id="hs">سوق البوش</button><button class="card" id="hm">المناخ</button></div>${H.map(c=>`<div class="hrow ${c.team?'on':''}"><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${sexN(c)} · ${LINEAGE[c.coat].n}<br>${status(c)}${c.preg?`<br>ناخ عليها ${c.preg.name}`:''}${c.calf||c.team?'':`<br>قيمتها ${worth(c)} د`}</small>${gene(c)}</div><div class="hb">${B&&canRun(c,S.herd)?`<button class="card ${c.team?'sel':''}" data-t="${c.id}">${c.team?'ريّح':'ركّض'}</button>`:''}${c.calf||c.team||keepsake(c)||penOf(c,S.herd)==='azf'?'':`<button class="card" data-v="${c.id}">بيع</button>`}</div></div>`).join('')}<button class="go" id="hx">${B?'خلصت الترتيب':'زين'}</button></div>`);pics(m);if(typeof keep==='number')m.scrollTop=keep;
  m.querySelectorAll('[data-t]').forEach(b=>tapOn(b,()=>{const c=S.herd.find(q=>q.id==b.dataset.t);if(!c.team&&n>=max){Snd.bad();toast(max===1?'مكان واحد بس':`الموسم ${up} فيه ${max} بس. ريّح وحدة أول`);return}c.team=!c.team;Snd.grunt();save();farmBoard(m.scrollTop)}));
  m.querySelectorAll('[data-v]').forEach(b=>tapOn(b,()=>{const c=S.herd.find(q=>q.id==b.dataset.v),y=m.scrollTop;sellCam(c,'tajer',()=>farmBoard(y),0,pk('tr',4,1)?.05:0)}));m.querySelectorAll('.hrow canvas[data-c]').forEach(q=>q.addEventListener('click',()=>{const y=m.scrollTop,c=S.herd.find(k=>k.id==q.dataset.c);if(c)camCard(c,()=>farmBoard(y))}));
  for(const[i,g,f]of[['hs','qohr',()=>camMarket()],['hm','mnk',()=>mnakh()]]){$(i).classList.toggle('lock',!built(g));tapOn($(i),()=>built(g)?f():buildCard(g))}
  tapOn($('hx'),()=>{if(B&&!team().length){Snd.bad();toast('اختار وحدة تركض على الأقل');return}closeModal();if(S.brk===3){S.brk=4;Snd.ok(3)}save();hud()})}
// المناخ: تختار البعير، وعقبها القحور
const MN_MAX=3,COWAT=[[620,850],[740,850],[860,850]];
function mnakh(bi=-1,sel=[]){
  const now=abs(),own=S.herd.filter(c=>c.sex==='m'&&!c.calf&&!c.team).map(c=>({...c,fee:0,own:1,rest:c.mn===now})),L=[...own,...studs(S.season,rng(S.season*53+7)).filter(q=>kL()||q.name!=='فحل الكرين').map((q,i)=>!i&&lv('khalfan')>1?{...q,fee:0}:q),...emStuds()],b=L[bi],Q=S.herd.filter(c=>canBreed(c,S.herd)),str=x=>Math.round(pow(x)*10);
  const m=modal(`<div class="sheet"><h2>المناخ</h2><p>${b?`${b.name} · قوته ${str(b)} من 100. اختار لين ${MN_MAX} قحور.`:'كل ما قوي البعير، زادت فرصة تلقح، وغلت الناقة، وطلع حوارها أقوى.'} فلوسك ${S.money} د.</p>
   ${b&&sel.length?fore_(S.herd.find(c=>c.id===sel.at(-1)),b).h:''}${b&&Q.length?`<button class="go" id="mn">نوّخ ${sel.length?`· ${sel.length*b.fee} د`:''}</button>`:''}${b?(Q.map(c=>{const K=b.own&&kin(c,b)||closeK(c,b),v=worth(c),F=K?0:forecast(c,b,S.br||0);return`<button class="card hrow ${sel.includes(c.id)?'on sel':''}" data-q="${c.id}" ${K?'disabled':''}><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${K?'قرايب، ما يصير':`${LINEAGE[c.coat].n} · ${lnLab(c)} · ${bloodN(c)}<br>فرصة النادر <b>${PCT(F.rare)}</b> · تلقح ${PCT(luckOf(b,c))}`}</small></div></button>`}).join('')||'<p>ما عندك قحور جاهزة. اشتر من سوق البوش، ولا ريّح بكرة عقب الموسم.</p>'):L.map((x,i)=>`<button class="card hrow" data-u="${i}" ${x.rest?'disabled':''}><canvas data-c="u${i}"></canvas><div><b>${x.name}</b><small>${LINEAGE[x.coat].n} · ${x.rest?'تعب هالأسبوع':x.own?'من عزبتك، ببلاش':x.fee+' د على كل ناقة'}</small><div class="bars"><span>قوته</span><div class="bar"><i style="width:${str(x)}%"></i></div></div>${chips(x)}<small>أقويا في نسبه: ${'◆'.repeat(strongN(x.pd))||'ما في'}</small></div></button>`).join('')}
   ${b?'<button class="go sec" id="mb">بعير ثاني</button>':''}<button class="go sec" id="kx">سكر</button></div>`);
  sale=L.map(x=>({...x,bull:true}));pics(m);tapOn($('kx'),closeModal);if(b)tapOn($('mb'),()=>mnakh());
  m.querySelectorAll('[data-u]').forEach(e=>tapOn(e,()=>{Snd.grunt();mnakh(+e.dataset.u)}));
  m.querySelectorAll('[data-q]').forEach(e=>tapOn(e,()=>{const id=+e.dataset.q;if(!sel.includes(id)&&sel.length>=MN_MAX){Snd.bad();toast(`لين ${MN_MAX} بس`);return}Snd.tap();mnakh(bi,sel.includes(id)?sel.filter(q=>q!==id):[...sel,id])}));
  if($('mn'))tapOn($('mn'),()=>{const cost=sel.length*b.fee;if(!sel.length){Snd.bad();toast('اختار ناقة أول');return}if(S.herd.length+S.herd.filter(c=>c.preg).length+sel.length>CAP()){Snd.bad();toast('الشبوك ما تشل حيران زيادة. بيع شوي');return}if(cost>S.money){Snd.bad();toast('فلوسك ما تكفي',1000);return}S.money-=cost;if(cost)Snd.coin();nawwakh(b,sel.map(id=>S.herd.find(c=>c.id===id)))})}
async function nawwakh(b,C){
  closeModal();busy=true;joyEnd();const e=await fade('المناخ',250);S.map='maghas';S.x=520;S.y=800;pl.dir='side';pl.flip=false;view.x=clamp(700-VW/2,0,Math.max(0,960-VW));ev.mn={t:T,b,C};await e();Snd.grunt();
  for(let i=0;i<C.length;i++){await wait(1500);for(let k=0;k<7;k++)parts.push({k:'h',x:COWAT[i][0]-30+Math.random()*50,y:COWAT[i][1]-80,vx:0,vy:-16-Math.random()*8,l:1.2});Snd.grunt();await wait(500)}
  await wait(500);const own=S.herd.find(c=>c.id===b.id),R=C.map(c=>{const ok=Math.random()<luckOf(b,c),v0=worth(c);if(ok)c.preg={id:b.id,name:b.name,coat:b.coat,sp:b.sp,st:b.st,ln:lnOf(b),l2:b.l2,b:b.b||0,pd:b.pd,gift:b.gift,due:abs()+3};return[c,ok,v0]});if(own)own.mn=abs();ev.mn=null;save();const w=R.filter(q=>q[1]).length;w?Snd.win():Snd.lose();
  const m=modal(`<div class="sheet"><h2>${w?(w===C.length&&w>1?'لقحن كلهن!':'مبروك!'):'ما لقحت هالمرة'}</h2>${R.map(([c,ok,v0])=>`<div class="rrow ${ok?'ok':'no'}"><i>${ok?'✓':'!'}</i><div><b>${c.name}</b><small>${ok?`صارت مدني، وتولد عقب 3 أسابيع. قيمتها من ${v0} د صارت ${worth(c)} د`:'ما لقحت. نوّخها الأسبوع الياي'}</small></div></div>`).join('')}<button class="go" id="kx">زين</button></div>`);
  await new Promise(r=>tapOn($('kx'),()=>{closeModal();r()}));hud()}
function camMarket(keep){
  const P=Math.floor(abs()/2);sale=market2(S.season,abs(),rng(P*917+5),k=>k==='c'?COWS:k==='m'?MALES:NAMES).map((o,i)=>({...o,key:P+'-'+i})).filter(o=>!(S.sold||[]).includes(o.key)&&(!o.preg||o.preg.due>=abs()));
  for(const o of sale)if(S.herd.some(c=>c.name===o.name)||(S.lg||[]).includes(o.name))o.name=freeNames(o.cow?'c':o.sex).find(n=>!sale.some(q=>q.name===n))||o.name;
  const KN={cow:'قحر',mad:'مدني',run:'حق السباق',bull:'بعير'};
  const m=modal(`<div class="sheet"><h2>سوق البوش</h2><p>فلوسك ${S.money} د. السوق يتبدل كل أسبوعين. ساومهم!</p>${sale.map((o,i)=>`<div class="hrow"><canvas data-c="s${i}"></canvas><div><b>${o.name}</b><small>${KN[o.kind]}${o.kind==='run'?` · ${SX(o)}`:''} · ${LINEAGE[o.coat].n} ${demT(o.coat)}${o.preg?`<br>ناخ عليها ${o.preg.name}، قوته ${Math.round(pow(o.preg)*10)}<br>تولد عقب ${weeksT(Math.max(1,o.preg.due-abs()))}`:o.kind==='run'?'<br>يركض من الموسم الياي':o.kind==='bull'?'<br>ينوّخ على قحورك ببلاش':''}</small>${gene(o)}</div><div class="hb"><button class="card" data-o="${i}">سوم<small>${R50(o.cost*dem(o.coat))} د</small></button>${o.pd?`<button class="card" data-n="${i}">نسبها</button>`:''}</div></div>`).join('')||'<p>خلص السوق. تعال عقب أسبوع.</p>'}<button class="go sec" id="kx">ارجع</button></div>`);
  pics(m);if(keep)m.scrollTop=keep;tapOn($('kx'),()=>farmBoard());m.querySelectorAll('[data-o]').forEach(b=>tapOn(b,()=>{const y=m.scrollTop;buyCam(sale[b.dataset.o],'tajer',()=>camMarket(y),0)}));m.querySelectorAll('[data-n]').forEach(b=>tapOn(b,()=>{const y=m.scrollTop;camCard(sale[b.dataset.n],()=>camMarket(y))}))}
async function startBreak(){
  busy=true;firstCam();sync();unlock();const first=!S.elder,G=ageHerd(S.herd,S.season),bad=S.herd.filter(c=>c.team&&c.flop>=2);S.milkW=0;S.brk=1;S.brk=first?1:due()?2:3;S.quest=QUESTS.length;S.clock=430;S.en=100;S.map='maghas';[S.x,S.y]=[262,690];S.carry='';S.lead=false;pl.dir='front';if(!trial)save();
  const d=await fade(first?'ماغص · عزبة الباعر':'فترة الراحة · ماغص',900);snapCam();parts=[];mode='azba';show('azba');hud();await d();busy=false;
  if(first)await say([['bean','وصلنا ماغص. هني نرتاح بين المواسم ونربي.'],['bean','الأرباب سبقنا. يترياك عند الخيمة.']]);
  else{for(const c of G)await say([['bean',`${c.name} كبر! من اليوم ${SX(c)}، ويقدر يركض الموسم الياي.`]]);for(const c of bad)await say([['bean',`${c.name} موسمين ما سوت شي. خلها ترتاح في الفنايش، يمكن حوارها هو اللي يفوز.`]]);if(!G.length&&!bad.length)await say([['bean','الباعر كلهم طيبين. رتب حلالك على مهلك.']])}
}
async function goSeason(){busy=true;joyEnd();const T0=team();S.brk=0;if(!T0.some(c=>c.id===S.act))useCam(T0[0].id);const d=await fade(`الموسم ${S.season+1}`,900);S.farm=true;nextWeek(true);S.map='azba';snapCam();mode='azba';show('azba');hud();save();await d();busy=false;await say([['bean',team().length>1?`عندنا ${team().length===2?'ثنتين':'ثلاث'} هالموسم. كل أسبوع تختار منو يركض ومنو يرتاح.`:'موسم يديد. وماغص على الخريطة، مر عليهم بين فترة وفترة.']]);if(trial)toast('هذي تجربة، ما تنحفظ',2600)}
function pickRunner(){return new Promise(r=>{const m=modal(`<div class="sheet"><h2>منو يركض هالأسبوع؟</h2><p>${catW()&&kind()==='week'?`<b class="up">شوط ${catT()}: ال${catW()} جايزتها زيادة 30%.</b><br>`:''}اللي يركض كل أسبوع يتعب ويبطي. ريّحه أسبوع ويرد.</p>${team().map(c=>`<button class="card hrow" data-p="${c.id}"><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${ageN(c)} · ${CLS[ci(c)].k} كم · ${LINEAGE[c.coat].n}</small><small>${COATS[c.coat][1]}</small>${gene(c)}<div class="bars"><span>نشاطه</span><div class="bar"><i style="width:${100-c.tired}%"></i></div></div></div></button>`).join('')}</div>`);pics(m);m.querySelectorAll('[data-p]').forEach(b=>tapOn(b,()=>{useCam(+b.dataset.p);Snd.grunt();closeModal();save();hud();r()}))})}
function drawFarm(F,shad){
  const Z=spots(),k=ev.milk?T-ev.milk:0,go=k?clamp(k<2?k/1.8:k>4.9?1-(k-4.9)/1.8:1,0,1):0;
  if(built('fire')){const o=off('fire');F('fire',214+o[0],308+o[1],Math.floor(T*7)%2)}
  for(const d of S.fm?.deb||[]){shad(d[2],d[3],17);F(`d_${d[0]}${d[1]}`,d[2]+(d[4]?Math.round(Math.sin(T*3)):0),d[3])}
  for(const q of S.fm?.wip||[]){const a=AT(q.g);shad(a[0]+34,a[1],14);F('worker',a[0]+34,a[1]-(Math.sin(T*7)>0?1:0));F('d_wood0',a[0]-8,a[1]+2);if(Math.random()<.03)parts.push({k:'s',x:a[0]+14,y:a[1]-18,vx:Math.random()*30-15,vy:-14,l:.6,z:2})}
  if(S.kid&&cur()){const p=KP[stage()],n=p+S.coat+'_',s=stp();shad(cam.x,cam.y,18+stage()*3);const fr=n+(cam.mv?'w'+Math.floor(cam.wk*1.3)%(stage()>3?8:4):Math.sin(T*(cam.state==='suck'?7:1.3))>.2?'stand2':'stand');F(fr,cam.x,cam.y,cam.f);
    const b=s[0]==='storm'?'lead':s[0]==='need'&&!S.lead&&!(s[1]==='play'&&S.fm.n)&&!(s[1]==='milk'&&S.fm.n)?{run:'lead',name:'play',hide:S.fm.n?0:'play'}[s[1]]??s[1]:0;if(b)F('b_'+b,cam.x+(cam.f?-22:22),cam.y-ATLAS[fr][3]+Math.round(Math.sin(T*3)*2),0,cam.y+2)}
  if(S.kid&&stp()[0]==='gather')for(const o of S.fm.gt||[]){shad(o[0],o[1],14);F('bale',o[0]+Math.round(Math.sin(T*3+o[0])),o[1]);}
  if(S.kid&&cur()&&stp()[0]==='seek'){const P=[[410,600],[410,694],[262,694],[cam.x,cam.y>700?cam.y:694],[cam.x,cam.y]];if(cam.x>300)P.splice(2,1);g.fillStyle='#8a5830';for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],L=Math.hypot(c-a,d-b);for(let k=0;k<L-20;k+=15){const t=k/L,o=(k/15)%2?4:-4;g.fillRect(Math.round(a+(c-a)*t+(a===c?o:0)),Math.round(b+(d-b)*t+(a===c?0:o)),4,3)}}}
  if(S.lead&&way())way().forEach((f,i)=>{if(i>=S.flag)F(i===S.flag?'flag0':'flag1',f[0],f[1])});
  if(S.brk&&S.brk<4&&S.season===1){shad(262,340,14);F('arbab',262,342)}
  if(ev.mn){const M=ev.mn,t=T-M.t,i=Math.min(M.C.length-1,Math.floor(t/2)),a=i?COWAT[i-1][0]-62:390,to=COWAT[i][0]-62,k=clamp((t-i*2)/1.2,0,1);const bx=lerp(a,to,k);M.C.forEach((c,j)=>{shad(COWAT[j][0],COWAT[j][1],40);F(`s_${c.coat}`+(Math.sin(T*1.3+j)>0?'_2':''),COWAT[j][0],COWAT[j][1])});shad(bx,862,40);F(`b_${M.b.coat}_`+(k<1?'w'+Math.floor(T*7)%4:Math.sin(T*2)>0?'stand2':'stand'),bx,862)}
  for(const[c,x,y,p]of Z){if(ev.mn&&(ev.mn.C.includes(c)||ev.mn.b.id===c.id))continue;let X=x,Y=y,f=c.id%2,n=p==='team'?'c_':c.bull||p==='mnk'?'b_':'n_';const s=Math.sin(T*(.8+c.id%3*.15)+c.id*2);
    if(p==='cal'){n='k_';const M=Z.find(q=>q[0].id===c.dam),tx=M?M[1]-34:640,ty=M?M[2]+3:580;if(go>0&&go<1){const mid=[520,540],a=go*2;X=a<1?lerp(x,mid[0],a):lerp(mid[0],tx,a-1);Y=a<1?lerp(y,mid[1],a):lerp(mid[1],ty,a-1);f=k>3;shad(X,Y,17);F(`k_${c.coat}_w${Math.floor(T*9+c.id)%4}`,X,Y,f);continue}if(go===1){X=tx;Y=ty;f=0}else X+=Math.round(Math.sin(T*.5+c.id)*6);shad(X,Y,17);F(`k_${c.coat}_`+(s>0||go===1&&Math.sin(T*6)>0?'stand2':'stand'),X,Y,f);continue}
    shad(X,Y,32);F(n+c.coat+'_'+(p!=='team'&&p!=='mnk'&&s>.75?'eat':s>0?'stand2':'stand'),X,Y,f)}
  const d=due();if(d&&!(S.kid&&S.fm.day<3)){const p=spotOf(d);if(Math.sin(T*5)>-.4)F('bang',p[0]+34,p[1]-92+Math.round(Math.sin(T*4)*2),0,p[1]+1)}
}
// ---------- البداية
function show(w){document.body.classList.toggle('low',w==='');$('hud').hidden=w!=='azba';$('tools').hidden=w!=='azba';$('mini').hidden=true;MM.t=0;$('mnu').hidden=true;if(w==='azba')dotMenu();$('bRep').hidden=!!(S.brk||S.kid);$('bGoal').hidden=!!S.kid;$('bArr').hidden=S.map!=='maghas';$('bEase').textContent=S.sex==='m'?'هدّه':'هدّها';$('stick').hidden=w!=='azba';$('act').hidden=true;$('race').hidden=w!=='race'}
const old=()=>{try{return JSON.parse(get_(KEY+'.old'))}catch(e){return null}};
function title(){
  mode='title';show('');const s=load();
  const m=modal(`<div class="sheet"><h2>راعي البوش</h2><p>عزبة جدّك، وناقة وحدة، وحوار تربيه لين الختامي.</p>${s?`<button class="go" id="tc">كمّل ويا ${s.name||'السحابة'} · ${s.season>1?`الموسم ${s.season} · `:''}${s.kid?'اليوم '+(s.fm.cal||s.fm.day):s.brk?'فترة الراحة':'الأسبوع '+s.week}</button>`:''}${CL.st==='wait'&&!s?'':`<button class="go ${s?'sec':''}" id="tn">${s?'ابدا من يديد':'ابدا'}</button>`}${old()?`<button class="go sec" id="to">رد لعزبتك القديمة · ${old().name||'السحابة'}</button>`:''}<button class="go sec" id="ts">مسرح الشخصيات${shwNew()?` · عرض يديد`:""}</button>${s||CL.st==="wait"?"":`<button class="go sec" id="tv">عندي كود حفظ</button>`}${window.RABAA&&s?`<button class="go sec" id="to_">قول رايك</button>`:""}<small class="nx" style="margin-top:10px">${saveNote()}</small>${LNG.row()}${scrRow()}<small class="nx">لعبة من كوفي سدو دون</small></div>`);layout();lngOn(m);scrOn(m);if($('to_'))tapOn($('to_'),opinion);if($('ts'))tapOn($('ts'),()=>shwMenu(1));if($('tv'))tapOn($('tv'),()=>moveS('title'));
  m.style.background='#2b181040';m.style.placeItems='end center';
  const cl=()=>{m.style.background='';m.style.placeItems=''};
  if(old())tapOn($('to'),()=>{const q=JSON.parse(get_(KEY+'.old')),n=get_(KEY);delete q.z;q.t=Date.now();put_(KEY,seal(JSON.stringify(q)));n?put_(KEY+'.old',n):del_(KEY+'.old');CL.next=get_(KEY);cloudSoon(0);title()});
  if(s)tapOn($('tc'),async()=>{cl();S=s;S.lead=false;S.carry='';S.flag=0;if(S.intro){delete S.intro;save();closeModal();await scenes([...INTRO,...INTRO2(S.name)])}start()});if($('tn'))tapOn($('tn'),async()=>{if(s&&!$('tn').dataset.ok){$('tn').dataset.ok=1;$('tn').textContent='متأكد؟ اضغط مرة ثانية';return}cl();closeModal();await scenes(INTRO);mode='title';choose()});
}
// مشاهد القصة: صورة وكلام، ضغطة تكمل
async function scenes(L){
  busy=true;$('modal').hidden=true;$('modal').innerHTML='';show('');mode='scene';rs.t0=T;rs.sword=false;
  for(const[k,t]of L){rs.scene=k;const e=$('scene');e.hidden=false;e.firstElementChild.textContent=t;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');const t1=performance.now();await new Promise(r=>e.onpointerdown=ev=>{ev.preventDefault();if(performance.now()-t1<450)return;Snd.on();Snd.tap();r()})}
  $('scene').hidden=true;
}
function drawScene(){
  if(rs.scene==='stage')return drawStage();
  if(rs.scene==='win'){drawWin();g.globalCompositeOperation='color';g.fillStyle='#b98a5a';g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over';g.fillStyle='#2b181040';g.fillRect(0,0,VW,VH);return}
  const top=Math.round(VH*.52);sky(top);tile(img.dune1,T*2,top-74);tile(img.dune2,T*4,top-42);g.fillStyle='#d5a36c';g.fillRect(0,top,VW,VH);
  if(rs.scene==='night'){spr('tent',VW/2-120,top-70);spr('tank',VW/2+96,top-20);for(let x=0;x<VW;x+=ATLAS.rail[2]-4)spr('rail',x,top+70);spr('stone1',60,top+130);spr('tuft1',VW-90,top+120)}
  else{const n=`c_${S.coat}_`+(Math.sin(T*1.1)>.3?'stand2':'stand');g.fillStyle='#5a301c55';g.beginPath();g.ellipse(VW/2,top+66,44,9,0,0,7);g.fill();myFoot(n,VW/2,top+70);foot('man_side_s'+(Math.sin(T*2)>0?1:0),VW/2+78,top+80,true)}
  g.globalCompositeOperation='multiply';g.fillStyle=rs.scene==='night'?'#53548a':'#e0a08a';g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over';
}
// ما فيه اختيار في البداية: ناقة جدّك وحدة، والباجي حظك
async function choose(){
  try{const o=get_(KEY);if(stamp(o))put_(KEY+'.old',o)}catch(e){}
  const coat=pick(FIRST),sire=pick(FIRST.filter(k=>k!==coat));S=fresh();Object.assign(S,{t0:CL.st==='slow'||CL.st==='wait'?1:0,coat,kid:1,fm:newFm(),map:'maghas',clock:385,en:100,farm:true,fSeen:true});refarm();for(const[k,n]of[['wood',15],['bush',10],['rock',6],['iron',9]])for(let i=0;i<n;i++)spawn(k);
  addCam({coat,name:'السحابة',cow:true,keep:true,sp:6.4,st:6.6,preg:{coat:sire,name:'بعير جدّك',sp:6.5,st:6.5,due:0}});await scenes(INTRO2());save();start(true);
}
async function start(first){firstCam();unlock();if(S.kid){[S.x,S.y]=first?[262,560]:[262,430];cam.path=[]}else if(S.brk){[S.x,S.y]=[262,690]}else S.map='azba';navigator.storage?.persist?.().catch(()=>{});closeModal();busy=true;const d=await fade(first?'ماغص · الصبح':'',first?900:200);[cam.x,cam.y]=S.kid?HOME():[680,300];cam.state='idle';parts=[];snapCam();mode='azba';show('azba');hud();await d();busy=false;if(S.kid){if(first)await say([['bean','صباح الخير! حرك إبهامك على يسار الشاشة عشان تمشي.']]);stepping=true;await settleStep();stepping=false}}
// ---------- التحكم
const keys={};
function joyEnd(){joy=null;const k=$('stick');k.style.cssText='';k.firstElementChild.style.transform='';}
cv.addEventListener('wheel',e=>{e.preventDefault();if(!busy)zoomTo(Math.max(ZM.lo||0,ZM.z)*Math.exp(-clamp(e.deltaY,-120,120)*.0015))},{passive:false});
addEventListener('keydown',e=>{if(busy||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;const k={'+':1.15,'=':1.15,'-':1/1.15,'0':0}[e.key];if(k!==undefined)zoomTo(k?Math.max(ZM.lo||0,ZM.z)*k:1)});
cv.addEventListener('pointerdown',e=>{e.preventDefault();const two=mode==='azba'&&zDown(e);if(ED)return two?0:edDown(e);Snd.on();if(two||mode!=='azba'||busy)return;joy={id:e.pointerId,x:EXX(e),y:EY(e),dx:0,dy:0};const k=$('stick');k.style.left=clamp(EXX(e)-62,4,GW()-128)+'px';k.style.top=clamp(EY(e)-62,4,GH()-128)+'px';k.style.bottom='auto'});
addEventListener('pointermove',e=>{if(zMove(e))return;if(ED)return edMove(e);if(!joy||e.pointerId!==joy.id)return;let x=EXX(e)-joy.x,y=EY(e)-joy.y,d=Math.hypot(x,y),m=Math.min(1,44/(d||1));joy.dx=x*m/44;joy.dy=y*m/44;$('stick').firstElementChild.style.transform=`translate(${x*m}px,${y*m}px)`});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(ED)return edUp(e);if(joy&&e.pointerId===joy.id)joyEnd()});
$('act').addEventListener('pointerdown',e=>{e.preventDefault();Snd.on();if(!busy&&near){Snd.tap();near[1]()}});
addEventListener('keydown',e=>{keys[e.key]=1;if(e.repeat)return;if(e.key===' '||e.key==='Enter'){if(dlgNext){e.preventDefault();dlgNext()}else if(mode==='race'){e.preventDefault();onCall(e)}else if(mode==='azba'&&!busy&&near){e.preventDefault();near[1]()}}if(e.key==='Shift'&&mode==='race')rs.ease=true});
addEventListener('keyup',e=>{delete keys[e.key];if(e.key==='Shift')rs.ease=false});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{paused=document.hidden;Snd.sleep(paused);if(document.hidden&&(mode==='azba'||mode==='race')){if(mode==='azba'&&!ED&&S.herd.length)save();cloudSoon(0)}Snd.drums(!paused&&mode==='race'&&rs.go);if(!paused)prev=0;joyEnd();rs.ease=false;$('bEase').classList.remove('on')});
// ---------- حركة العزبة
const WORLD={azba:{w:960,h:800,objs:AZBA,top:70}};
for(const k in MAPD)WORLD[k]={w:MAPD[k].w,h:MAPD[k].h,objs:MAPD[k].objs,at:MAPD[k].at,top:58};
for(const k in WORLD)WORLD[k].solid=WORLD[k].objs.filter(o=>o.s).map(o=>o.s);
const hit=(x,y)=>{const W=WORLD[S.map];return x<14||x>W.w-14||y<W.top||y>W.h-8||W.solid.some(r=>x+9>r[0]&&x-9<r[0]+r[2]&&y+3>r[1]&&y-5<r[1]+r[3])||(S.map==='azba'&&!S.lead&&Math.abs(x-cam.x)<40&&Math.abs(y-cam.y)<7&&Math.abs(S.y-cam.y)>=7)};
function camGoal(){const W=WORLD[S.map];return[VW>=W.w?(W.w-VW)/2:clamp(S.x+pl.vx*.22-VW/2,0,W.w-VW),VH>=W.h?(W.h-VH)/2:clamp(S.y-34+pl.vy*.16-VH*.47,0,W.h-VH)]}
function snapCam(){[view.x,view.y]=camGoal()}
function stepAzba(dt){
  let dx=joy?joy.dx:0,dy=joy?joy.dy:0;if(!busy){if(keys.ArrowLeft)dx=-1;if(keys.ArrowRight)dx=1;if(keys.ArrowUp)dy=-1;if(keys.ArrowDown)dy=1}else dx=dy=0;
  let m=Math.hypot(dx,dy);if(m<.16)dx=dy=m=0;else{const n=Math.min(1,m);dx*=n/m;dy*=n/m}
  const top=S.ride?286:(S.en>0?164:104)*(S.carry?.84:1);let tx=dx*top,ty=dy*top*.88;
  if(pl.auto){const A=pl.auto,a=A.x-S.x,b=A.y-S.y,d=Math.hypot(a,b);A.t-=dt;if(d<3||A.t<0){S.x=A.x;S.y=A.y;A.done();tx=ty=0}else{tx=a/d*Math.min(96,d*9+16);ty=b/d*Math.min(96,d*9+16)}}
  const k=1-Math.exp(-dt*(m||pl.auto?13:17));pl.vx+=(tx-pl.vx)*k;pl.vy+=(ty-pl.vy)*k;const v=Math.hypot(pl.vx,pl.vy);pl.moving=v>13;
  if(v>2){const x=S.x+pl.vx*dt,y=S.y+pl.vy*dt;// لو لمس زاوية ينزلق عنها بدل ما يوقف
    const slip=(ax,to)=>{for(let d=2;d<15;d+=2)for(const q of[d,-d])if(!(ax?hit(to,S.y+q):hit(S.x+q,to))){const n=Math.sign(q)*Math.min(Math.abs(q),70*dt);if(ax){if(!hit(S.x,S.y+n))S.y+=n}else if(!hit(S.x+n,S.y))S.x+=n;return}};
    if(pl.auto||!hit(x,S.y))S.x=x;else{if(Math.abs(pl.vx)>Math.abs(pl.vy)*2)slip(1,x);pl.vx*=.6}if(pl.auto||!hit(S.x,y))S.y=y;else{if(Math.abs(pl.vy)>Math.abs(pl.vx)*2)slip(0,y);pl.vy*=.6}}
  if(pl.moving){const ax=Math.abs(pl.vx),ay=Math.abs(pl.vy);if(ax>ay*(pl.dir==='side'?.7:1.05)){pl.dir='side';pl.flip=pl.vx<0}else pl.dir=pl.vy<0?'back':'front';
    const o=Math.floor(pl.ph);pl.ph+=v*dt/(S.carry?6.6:7.6);const n=Math.floor(pl.ph);if(n!==o&&n%4===2){Snd.stepS(S.map==='azba'||S.map==='maghas'||S.y>400);parts.push({k:'d',x:S.x-3,y:S.y,vx:-pl.vx*.12,vy:-7,l:.38,z:2},{k:'d',x:S.x+3,y:S.y-1,vx:-pl.vx*.08,vy:-4,l:.3,z:1});if(S.carry==='w'){Snd.slosh();for(let i=0;i<2;i++)parts.push({k:'w',x:S.x+(pl.dir==='side'?0:pl.dir==='back'?14:14)+Math.random()*8-4,y:S.y-22,vx:Math.random()*30-15,vy:-22,l:.36})}}
    if(!S.ride)S.en=Math.max(0,S.en-dt*(S.kid?.08:.15)*v/164);if(!S.kid)S.clock=Math.max(S.clock,Math.min(S.clock+dt*.5,(S.brk||S.kid?1300:S.quest<QI('drive')?890:S.quest===QI('drive')?930:1300)-1))}else pl.ph=0;
  const G=ED?[view.x,view.y]:camGoal(),c=1-Math.exp(-dt*7);view.x+=(G[0]-view.x)*c;view.y+=(G[1]-view.y)*c;
  // المطية
  const go=(x,y,v)=>{const a=x-cam.x,b=y-cam.y,d=Math.hypot(a,b);if(d<3)return true;const k=Math.min(d,v*dt)/d;cam.x+=a*k;cam.y+=b*k;if(Math.abs(a)>2)cam.f=a<0;cam.wk+=v*dt/7.5;cam.mv=true;return false};cam.mv=false;
  if(cam.state==='go'&&go(cam.tx,cam.ty,84)){cam.state='eat';cam.f=cam.eatF;cam.et=4}
  if(cam.state==='eat'&&(cam.et-=dt)<0){cam.state='idle'}
  if(cam.state==='follow'){const L=cam.trail,l=L[L.length-1];if(!l||Math.hypot(l[0]-S.x,l[1]-S.y)>7)L.push([S.x,S.y]);
    for(let i=L.length-1;i>0;i--)if(Math.hypot(L[i][0]-cam.x,L[i][1]-cam.y)<34){L.splice(0,i);break} // إذا لفيت ورديت، تقص الدرب وتلحقك
    const d=Math.hypot(S.x-cam.x,S.y-cam.y);if(d>74&&L.length){if(go(L[0][0],L[0][1],d>104?235:165))L.shift()}
    if(!busy&&S.lead&&quest()==='train'){const f=TRAIN[S.flag];if(f&&Math.hypot(S.x-f[0],S.y-f[1])<44){S.flag++;Snd.ok(S.flag-1);for(let i=0;i<8;i++)parts.push({k:'c',x:f[0],y:f[1]-40,vx:Math.random()*80-40,vy:-60*Math.random(),l:.7});hud();if(S.flag>=TRAIN.length)trained()}}}
  if(cam.state==='home')go(680,300,90);
  if(cam.state==='path'){const p=cam.path[0];if(!p||go(p[0],p[1],cam.pv))cam.path.shift();if(!cam.path.length){cam.state='idle';const f=cam.pcb;cam.pcb=null;f&&f()}}
  if(busy||S.ride&&false)near=null;else{near=!ev.tf&&debJob()&&debAct(26)||actions()||debAct(48);stepExit();kChk()}const b=$('act');if(near){b.textContent=near[0];b.hidden=false;b.classList.add('on')}else b.hidden=true;
}
function tint(){let a=TINT[0],b=TINT[1];for(let i=1;i<TINT.length;i++)if(S.clock<TINT[i][0]){a=TINT[i-1];b=TINT[i];break}const t=clamp((S.clock-a[0])/(b[0]-a[0]),0,1);return[1,2,3].map(i=>lerp(a[i],b[i],t))}
function glow(x,y,r,c){for(let i=4;i>0;i--){g.fillStyle=c;g.globalAlpha=.085;g.beginPath();g.ellipse(Math.round(x),Math.round(y),r*i/4,r*.72*i/4,0,0,7);g.fill()}g.globalAlpha=1}
const animals=[['c_calm',640,196,0],['c_calm2',800,226,1],['',560,330,0],['',850,340,1]],pets=[{n:'hen1',x:220,y:392,h:220},{n:'hen2',x:250,y:404,h:250}];
// برا حدود المكان يوم تبعّد: الرمل يكمل كأنه مراية، ويغمق شوي شوي
function drawEdge(m,X,Y,Z){const W=m.width,H=m.height;for(const a of[-1,0,1])for(const b of[-1,0,1]){if(!a&&!b)continue;g.save();g.translate(-X+(a?(a<0?0:2*W):0),-Y+(b?(b<0?0:2*H):0));g.scale(a?-1:1,b?-1:1);g.drawImage(m,0,0);g.restore()}
  const E=(x0,y0,x1,y1,...R)=>{const G=g.createLinearGradient(x0,y0,x1,y1);G.addColorStop(0,'#6e422900');G.addColorStop(1,'#6e4229e6');g.fillStyle=G;g.fillRect(...R)};
  if(X<0)E(-X,0,0,0,0,0,-X,VH);if(X+VW>W)E(W-X,0,VW,0,W-X,0,VW,VH);if(Y<0)E(0,-Y,0,0,0,0,VW,-Y);if(Y+VH>H)E(0,H-Y,0,VH,0,H-Y,VW,VH)}
function drawAzba(){
  const Z=WORLD[S.map],here=S.map==='azba',X=Math.round(view.x)+Feel.x,Y=Math.round(view.y)+Feel.y;
  g.fillStyle='#cf9a64';g.fillRect(0,0,VW,VH);g.drawImage(img['m_'+S.map]||img.azba,-X,-Y);if(X<0||Y<0||X+VW>Z.w||Y+VH>Z.h)drawEdge(img['m_'+S.map]||img.azba,X,Y,Z);g.save();g.translate(-X,-Y);drawWadi();drawFeet(X,Y);drawPud(X,Y);
  const D=[],q=quest(),bob=Math.sin(T*2.2)>0?1:0;
  const At=Z.at||ATLAS,sheet=here?img.atlas:img['m_'+S.map+'_a'];
  for(const o of Z.objs)if(o.n!=='_'){const a=o.a?ATLAS[o.n]:At[o.n],sh=o.a?img.atlas:sheet;if(o.x+a[2]>X&&o.x<X+VW&&o.b>Y&&o.b-a[3]<Y+VH){const alive=!here&&a[3]>37&&a[3]<92&&a[2]>18&&a[2]<62&&!calm?(Math.sin(T*2+o.x)>.3?1:0):0;if(S.map==='maghas'&&o.s&&(o.g||o.a)&&o.n!=='rug'){g.fillStyle='#5a301c3a';g.fillRect(o.s[0]-5,o.b-5,o.s[2]+2,8)}D.push([o.z??o.b,()=>g.drawImage(sh,a[0],a[1],a[2],a[3],o.x,o.b-a[3]+alive,a[2],a[3]-alive)])}}
  const F=(n,x,b,f,z)=>D.push([z??b,()=>{n==='fire'&&fxOk()?fxDraw('fire',calm?0:Math.floor(T*10)%30,x,b-5):foot(n,x,b,f)}]),shad=(x,y,w)=>{g.fillStyle='#5a301c55';g.beginPath();g.ellipse(Math.round(x),Math.round(y-2),w,w*.26,0,0,7);g.fill()};
  if(here){F('fire',250,258,Math.floor(T*7)%2);
  const mates=team().filter(c=>c.id!==S.act);for(const[i,[n,x,y,f]]of animals.entries())if(mates[i]){shad(x,y,30);F(`c_${mates[i].coat}_`+(Math.sin(T*.9+x)>.2?'stand2':'stand'),x,y,f)}else if(n){shad(x,y,26);F(n+(Math.sin(T*.9+x)>.2?'_2':''),x,y,f)}
  for(const p of pets){p.x+=((p.h+Math.sin(T*.4+p.h)*26)-p.x)*.02;shad(p.x,p.y,9);F(p.n,p.x,p.y,Math.cos(T*.4+p.h)<0)}
  F(S.water>0||S.watered?'trough_w':'trough_e',553,262);F(S.fed?'trough_f':'trough_fe',846,262);
  if(S.lead&&q==='train')TRAIN.forEach((f,i)=>{if(i>=S.flag)F(i===S.flag?'flag0':'flag1',f[0],f[1])});
  if(q!=='fetch'){shad(cam.x,cam.y,38);const cn=`c_${S.coat}_`+(cam.mv?'w'+Math.floor(cam.wk)%8:cam.state==='eat'?(Math.sin(T*5)>0?'eat':'eat2'):Math.sin(T*1.1)>.35?'stand2':'stand');D.push([cam.y,()=>myFoot(cn,cam.x,cam.y,cam.f)])}}
  if(here)for(const[k,x,y]of troubles())F('bang',x+(k==='ail'?26:0),y-(k==='ail'?104:62)+Math.round(Math.sin(T*4+x)*2),0,790);
  if(S.worker&&here){shad(560,250,14);F('worker',560,250+0)}
  if(S.map==='maghas')drawFarm(F,shad);drawFolk(F,shad);drawNP(F,shad);drawDog(F,shad);drawBirds(D);drawLive(D,F,shad,X,Y);drawEm(D,F,shad);drawPlaces(D,F,shad,X);drawNat(D);
  if(here&&q==='lost'&&!S.lead){g.fillStyle='#9a6638';for(let i=0;i<4;i++){const[a,b]=LOST[i],[c,d]=LOST[i+1],L=Math.hypot(c-a,d-b);for(let k=0;k<L;k+=17){const t=k/L,o=(k/17)%2?4:-4;g.fillRect(Math.round(a+(c-a)*t+o*.6),Math.round(b+(d-b)*t+o),4,2);g.fillRect(Math.round(a+(c-a)*t+o*.6+1),Math.round(b+(d-b)*t+o-1),2,1)}}}
  if(here&&q==='storm')for(const o of ev.items)if(!o.got){shad(o.x,o.y,11);F(o.n,o.x+Math.sin(T*9+o.y)*1.4,o.y)}
  if(here&&q==='guests')for(const o of GUESTS){shad(o[1],o[2],14);F(o[0],o[1],o[2])}
  if(S.map==='wagan'&&q==='fetch'){shad(555,318,38);D.push([318,()=>myFoot(`c_${S.coat}_`+(Math.sin(T*3)>0?'eat':'eat2'),555,318,1)])}
  if(S.map==='souq')[['r_coat1_',452,0],['r_usaifer_',470,150],['r_wari_',440,330]].forEach(([n,b,o])=>{const x=((T*215+o)%1500)-170;if(x>X-140&&x<X+VW+20){F(n+Math.floor(T*13+o)%6,x+60,b);if(Math.random()<.4)parts.push({k:'s',x:x+20,y:b-4,vx:-60,vy:-10*Math.random(),l:.45,z:3})}});
  if(S.map==='wagan'){const x=((T*120)%2300)-200;F('truck',x,43,0,43)}
  shad(S.x,S.y,S.ride?36:13);const tg='man'+(S.carry||''),pn=pl.act?'man'+(S.carry||'w')+'_'+pl.act:pl.moving?`${tg}_${pl.dir}_${Math.floor(pl.ph)%8}`:pl.dir!=='back'&&T%3.7<.13?`${tg}_${pl.dir}_b`:`${tg}_${pl.dir}_s${Math.sin(T*2.4)>.2?1:0}`;
  D.push([S.y+.1,()=>{if(!S.ride)return squash(S.x,S.y+4,()=>foot(pn,S.x,S.y+4,(pl.dir==='side'||pl.act)&&pl.flip));rideDraw(S.x,S.y+4,pl.flip,pl.moving,Math.floor(T*11)%8)}]);
  if(S.lead)D.push([Math.max(cam.y,S.y)+.2,()=>{const kz=S.kid?[.52,.55,.6,.68,.73][stage()]:1,a=cam.x+(cam.f?-50:50)*kz,b=cam.y-78*kz,h=S.x+(pl.flip?-10:10),k=S.y-28;g.strokeStyle='#7d4c2d';g.lineWidth=2;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+h)/2,Math.max(b,k)+14,h,k);g.stroke()}]);
  D.sort((a,b)=>a[0]-b[0]);for(const d of D)d[1]();drawParts();
  if(ED&&ED.sel){const b=boxOf(ED.sel);g.strokeStyle=ED.ok===false?'#c23f26':'#fff8ec';g.lineWidth=2;g.setLineDash([6,4]);g.strokeRect(Math.round(b[0])-4,Math.round(b[1])-4,b[2]+8,b[3]+8);g.setLineDash([])}else if(ED)for(const q of[...MOVE.filter(built).map(q=>({g:q})),...S.fm.dec.map(c=>({c}))]){const b=boxOf(q);g.strokeStyle='#fff8ec80';g.lineWidth=1;g.strokeRect(Math.round(b[0])-2.5,Math.round(b[1])-2.5,b[2]+5,b[3]+5)}
  const t=tint();g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${t.map(v=>Math.round(v*255))})`;g.fillRect(X,Y,VW,VH);
  const dark=1-(t[0]+t[1]+t[2])/3;const fz=S.map==='maghas'&&built('fire'),fo=off('fire');if(dark>.12&&(here||fz||ev.lit)){g.globalCompositeOperation='lighter';const fl=1+Math.sin(T*9)*.03,p=clamp(dark*2.2,0,1);g.save();for(const[x,y,r]of ev.lit?[[...ev.lit,120*fl]]:fz?[[214+fo[0],296+fo[1],150*fl]]:[[250,244,150*fl],[64,258,74]]){for(let i=12;i>0;i--){g.globalAlpha=.046*p;g.fillStyle='#ff9a3c';g.beginPath();g.ellipse(x,y,r*i/12,r*.74*i/12,0,0,7);g.fill()}}g.restore()}
  g.globalCompositeOperation='source-over';if(!ED){drawHeavy();drawFx();drawSky(X,Y);drawScare(X,Y)}
  g.restore();
}
// السهم فوق كل القوائم: يوقف على الشغلة، وإذا بعيدة يوقف عند طرف الشاشة ويأشر صوبها
function placeArrow(){
  const e=$('arr'),Q=mode==='azba'&&!busy?hudQ():null,at=Q&&aim();if(!at){e.hidden=true;return}
  const q=Q.id,[tx,ty]=at,tr=TRUCK[S.map]||[-1,-1],isT=tx===tr[0]&&ty===tr[1];
  const h=isT?100:(q==='check'||q==='train'&&!S.lead)?112:q==='train'?74:q==='market'?96:Q.h||62,u=scale/dpr,ox=(GW()-VW*u)/2,oy=(GH()-VH*u)/2;
  const px=(tx-view.x)*u+ox,py=(ty-h-view.y)*u+oy,by=(ty-30-view.y)*u+oy,T0=botOf($('quest'))+34,x0=GW()>GH()?110:44,x1=GW()-44,y1=GH()-(GW()>GH()?60:190);
  const ax=clamp(px,x0,x1),ay=clamp(py,ax>GW()-150?Math.max(T0,botOf($('mini'))+38):ax<112?Math.max(T0,botOf($('tools'))+38):T0,ax>GW()-160&&!$('act').hidden?GH()-(GW()>GH()?150:230):y1),on=Math.abs(px-ax)<2&&(Math.abs(py-ay)<2||by>ay+26&&by<GH()-40),an=on?0:Math.atan2(by-ay,px-ax)-Math.PI/2,b=Math.sin(T*5.5)*5;
  e.hidden=false;e.classList.toggle('edge',!on);e.style.transform=`translate(${ax}px,${ay}px) rotate(${an}rad) translateY(${b}px)`;
}
function drawParts(){for(const p of parts){g.globalAlpha=clamp(p.l*3,0,1);g.fillStyle={d:'#f0cd9b',w:'#9cc7c4',h:'#cc5c40',c:p.c||'#fbeccd',s:'#f1d3a2'}[p.k];const x=Math.round(p.x),y=Math.round(p.y);if(p.k==='h'){g.fillRect(x,y,3,3);g.fillRect(x+4,y,3,3);g.fillRect(x,y+3,7,2);g.fillRect(x+2,y+5,3,2)}else{const s=p.z||2;g.fillRect(x,y,s,s)}}g.globalAlpha=1}
function stepParts(dt){for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k==='w'||p.k==='c')p.vy+=130*dt;p.l-=dt}if(parts.length>260)parts.splice(0,parts.length-260);parts=parts.filter(p=>p.l>0)}
// ---------- مؤثرات البيكسل: من مكتبة pixelfx (MIT, © 2026 Patch, © 2026 Hugo Duprez)، مرسومة جاهزة في fx.png
// إذا الصورة ما وصلت، اللعبة تمشي بدونها
const FX={"fire":{"w":71,"h":88,"ox":37,"oy":83,"fps":10,"loop":1,"c":[0,0,72,0,144,0,216,0,288,0,360,0,432,0,504,0,576,0,648,0,720,0,792,0,864,0,936,0,0,89,72,89,144,89,216,89,288,89,360,89,432,89,504,89,576,89,648,89,720,89,792,89,864,89,936,89,0,178,72,178]},"hof":{"w":43,"h":89,"ox":22,"oy":85,"fps":12,"loop":1,"c":[144,178,188,178,232,178,276,178,320,178,364,178,408,178,452,178,496,178,540,178,584,178,628,178,672,178,716,178,760,178,804,178,848,178,892,178,936,178,980,178,0,268,44,268,88,268,132,268,176,268,220,268,264,268,308,268,352,268]},"poof":{"w":81,"h":70,"ox":36,"oy":61,"fps":15,"loop":0,"c":[396,268,478,268,560,268,642,268,724,268,806,268,888,268,0,358,82,358,164,358,246,358,328,358,410,358,492,358,574,358,656,358,738,358,820,358,902,358,0,429,82,429,164,429,246,429,328,429,410,429]},"conf":{"w":141,"h":82,"ox":70,"oy":81,"fps":12,"loop":0,"c":[492,429,634,429,776,429,0,512,142,512,284,512,426,512,568,512,710,512,852,512,0,595,142,595,284,595,426,595,568,595,710,595,852,595,0,678,142,678,284,678,426,678,568,678,710,678,852,678,0,761,142,761,284,761,426,761,568,761,710,761,852,761,0,844,142,844,284,844,426,844,568,844,710,844,852,844,0,927,142,927,284,927,426,927]},"ex":{"w":50,"h":38,"ox":25,"oy":80,"fps":15,"loop":0,"c":[568,927,619,927,670,927,721,927,772,927,823,927,874,927,925,927,0,1010,51,1010,102,1010,153,1010,204,1010,255,1010,306,1010,357,1010,408,1010,459,1010,510,1010,561,1010,612,1010,663,1010]},"hit":{"w":92,"h":57,"ox":8,"oy":55,"fps":15,"loop":0,"c":[714,1010,807,1010,900,1010,0,1068,93,1068,186,1068,279,1068,372,1068,465,1068]},"coin":{"w":70,"h":77,"ox":32,"oy":76,"fps":15,"loop":0,"c":[558,1068,629,1068,700,1068,771,1068,842,1068,913,1068,0,1146,71,1146,142,1146,213,1146,284,1146,355,1146,426,1146,497,1146,568,1146,639,1146,710,1146,781,1146,852,1146,923,1146,0,1224]},"spin":{"w":28,"h":29,"ox":13,"oy":27,"fps":10,"loop":1,"c":[71,1224,100,1224,129,1224,158,1224,187,1224,216,1224,245,1224,274,1224,303,1224,332,1224,361,1224,390,1224,419,1224,448,1224,477,1224,506,1224]}},fxI=new Image();let fxs=[],fxS=null,fxM=0;const hz={s:0,t:0};fxI.src='fx.png';
// الدفعة الثانية في fx2.png (s:1)
Object.assign(FX,{"splash":{"w":126,"h":66,"ox":66,"oy":53,"fps":12.0,"loop":0,"s":1,"c":[949,904,1076,904,1203,904,1330,904,1457,904,1584,904,1711,904,1838,904,0,976,127,976,254,976,381,976,508,976,635,976,762,976,889,976,1016,976,1143,976]},"pick":{"w":70,"h":77,"ox":32,"oy":76,"fps":12.0,"loop":0,"s":1,"c":[1296,740,1367,740,1438,740,1509,740,1580,740,1651,740,1722,740,1793,740,1864,740,1935,740,0,826,71,826,142,826]},"land":{"w":135,"h":40,"ox":69,"oy":27,"fps":12.0,"loop":0,"s":1,"c":[1274,1106,1410,1106,1546,1106,1682,1106,1818,1106,0,1167,136,1167,272,1167,408,1167,544,1167,680,1167,816,1167,952,1167,1088,1167]},"fwork":{"w":176,"h":183,"ox":89,"oy":56,"fps":12.0,"loop":0,"s":1,"c":[0,0,177,0,354,0,531,0,708,0,885,0,1062,0,1239,0,1416,0,1593,0,1770,0,0,184,177,184,354,184,531,184,708,184,885,184,1062,184,1239,184,1416,184,1593,184,1770,184,0,368,177,368,354,368,531,368]},"fly":{"w":52,"h":30,"ox":26.4,"oy":15.399999999999999,"fps":6.0,"loop":1,"s":1,"c":[1224,1167,1277,1167,1330,1167,1383,1167,1436,1167,1489,1167,1542,1167,1595,1167,1648,1167,1701,1167,1754,1167,1807,1167,1860,1167,1913,1167,1966,1167,0,1208,53,1208,106,1208,159,1208]},"snake":{"w":85,"h":17,"ox":41,"oy":15,"fps":6.0,"loop":1,"s":1,"c":[212,1208,298,1208,384,1208,470,1208,556,1208,642,1208,728,1208,814,1208,900,1208,986,1208,1072,1208,1158,1208,1244,1208,1330,1208,1416,1208]},"wisp":{"w":107,"h":85,"ox":54,"oy":81,"fps":6.0,"loop":1,"s":1,"c":[1188,646,1296,646,1404,646,1512,646,1620,646,1728,646,1836,646,0,740,108,740,216,740,324,740,432,740,540,740,648,740,756,740,864,740,972,740,1080,740,1188,740]},"ghost":{"w":54,"h":77,"ox":27,"oy":65,"fps":6.0,"loop":1,"s":1,"c":[213,826,268,826,323,826,378,826,433,826,488,826,543,826,598,826,653,826,708,826,763,826,818,826,873,826,928,826,983,826,1038,826,1093,826,1148,826]},"bat":{"w":97,"h":60,"ox":52,"oy":27,"fps":12.0,"loop":1,"s":1,"c":[448,1043,546,1043,644,1043,742,1043,840,1043,938,1043,1036,1043,1134,1043,1232,1043,1330,1043,1428,1043,1526,1043,1624,1043,1722,1043,1820,1043,1918,1043,0,1106,98,1106,196,1106,294,1106,392,1106,490,1106,588,1106,686,1106,784,1106,882,1106,980,1106,1078,1106,1176,1106]},"tend":{"w":131,"h":93,"ox":61,"oy":72,"fps":12.0,"loop":0,"s":1,"c":[708,368,840,368,972,368,1104,368,1236,368,1368,368,1500,368,1632,368,1764,368,1896,368,0,552,132,552,264,552,396,552,528,552,660,552,792,552,924,552,1056,552,1188,552,1320,552,1452,552,1584,552,1716,552,1848,552,0,646,132,646,264,646,396,646,528,646,660,646,792,646,924,646,1056,646]},"star":{"w":63,"h":62,"ox":32,"oy":55,"fps":12.0,"loop":1,"s":1,"c":[1270,976,1334,976,1398,976,1462,976,1526,976,1590,976,1654,976,1718,976,1782,976,1846,976,1910,976,1974,976,0,1043,64,1043,128,1043,192,1043,256,1043,320,1043,384,1043]},"fount":{"w":72,"h":71,"ox":36,"oy":71,"fps":12.0,"loop":1,"s":1,"c":[1203,826,1276,826,1349,826,1422,826,1495,826,1568,826,1641,826,1714,826,1787,826,1860,826,1933,826,0,904,73,904,146,904,219,904,292,904,365,904,438,904,511,904,584,904,657,904,730,904,803,904,876,904]}});
const fxJ=new Image();fxJ.src='fx2.png';
const fxOk=()=>fxI.complete&&fxI.naturalWidth>0,fxS2=()=>fxJ.complete&&fxJ.naturalWidth>0;
function fxDraw(k,i,x,y){const a=FX[k];if(a.s&&!fxS2())return;g.drawImage(a.s?fxJ:fxI,a.c[i*2],a.c[i*2+1],a.w,a.h,Math.round(x)-a.ox,Math.round(y)-a.oy,a.w,a.h)}
// o: d تأخير، l مدة المؤثر اللي يعيد، f يلحق حد، r يرتفع
function fxAdd(k,x,y,o={}){if(calm||!fxOk())return;if(fxs.length>11)fxs.shift();fxs.push({k,x,y,...o,t:T+(o.d||0),m:S.map})}
function drawFx(){fxs=fxs.filter(e=>{const a=FX[e.k],n=a.c.length/2,t=T-e.t,L=e.l||n/a.fps;return e.m===S.map&&t<L&&!(e.f&&(e.f.out||e.f.m==='flee'))});
  for(const e of fxs){const a=FX[e.k],n=a.c.length/2,t=T-e.t;if(t<0)continue;if(e.l)g.globalAlpha=clamp(Math.min(t*4,(e.l-t)*3),0,1);fxDraw(e.k,Math.floor(t*a.fps)%n,e.f?e.f.x:e.x,(e.f?e.f.y:0)+e.y-(e.r?e.r*(1-Math.pow(1-t/e.l,2)):0));g.globalAlpha=1}}
// لمعة الفلوس: تترياك لين تسكر القايمة والكلام
function stepFx(){if(!S)return;if(S!==fxS){fxS=S;fxM=S.money}else if(S.money<fxM)fxM=S.money;else if(S.money>fxM&&mode==='azba'&&!busy&&$('modal').hidden&&$('dlg').hidden){fxM=S.money;fxAdd('coin',S.x,S.y-66);fxAdd('spin',S.x,S.y-62,{l:1.1,r:26})}}
// دايرة تسكر وتفتح بين الأماكن
const irC=document.createElement('canvas');irC.setAttribute('aria-hidden','true');irC.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:29;pointer-events:none;image-rendering:pixelated';irC.hidden=true;$('fade').before(irC);
function iris(open,ms){const w=irC.width=Math.ceil(GW()/4),h=irC.height=Math.ceil(GH()/4),x=irC.getContext('2d'),u=scale/dpr,on=mode==='azba',cx=on?clamp(((S.x-view.x)*u+(GW()-VW*u)/2)/4,0,w):w/2,cy=on?clamp(((S.y-34-view.y)*u+(GH()-VH*u)/2)/4,0,h):h/2,M=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))+2,t0=performance.now();
  irC.hidden=false;let end=0;const put=k=>{const r=M*k;x.fillStyle='#2b1810';x.fillRect(0,0,w,h);for(let y=0;y<h;y++){const d=r*r-(y+.5-cy)**2;if(d>0){const q=Math.round(Math.sqrt(d));x.clearRect(Math.round(cx)-q,y,q*2,1)}}};
  const go=()=>{if(end)return;const k=clamp((performance.now()-t0)/ms,0,1);put(open?k*k:1-k*k);if(k<1)requestAnimationFrame(go)};go();
  return wait(ms+30).then(()=>{end=1;if(open)irC.hidden=true;else put(0)})}
const fadeNow=v=>{const f=$('fade');f.style.transition='none';f.style.opacity=v;f.offsetWidth;f.style.transition=''};
async function shut(txt='',hold=500){if(calm)return fade(txt,hold);await iris(0,300);$('fade').textContent=txt;fadeNow(1);await wait(hold*.7);return async()=>{iris(1,340);fadeNow(0);await wait(300)}}
// ---------- رسم الميدان والدرب
const tile=(im,off,y)=>{const w=im.width;let x=-((off%w)+w)%w;for(x=Math.round(x);x<VW;x+=w)g.drawImage(im,x,Math.round(y))};
function sky(h){for(let x=0;x<VW;x+=640)g.drawImage(img.sky,x,h-220);if(h>220){g.fillStyle='#7fb0b4';g.fillRect(0,0,VW,h-219)}g.fillStyle='#fff3d2';g.beginPath();g.arc(Math.round(VW*.2),Math.round(h*.52),15,0,7);g.fill()}
function drawRace(){
  const m=race.me,PX=17,top=Math.round(VH*(VW>VH?.42:.40)),lane=Math.min(31,(VH*(VW>VH?.46:.36))/6),mx=VW*(VW>VH?.36:.30),camP=m.p*PX+rx,sx=q=>q*PX-camP+mx;
  sky(top);tile(img.dune1,camP*.05,top-78);{const b=race.duel?.bg||FL().bg;if(b!=='dune')tile(backOf(b),camP*.08,top-138)}tile(img.dune2,camP*.12,top-46);
  for(let i=0;i<4;i++){const x=((i*430-camP*.35)%1720+1720)%1720-160;if(x<VW)spr('stand',x,top-66)}
  for(let i=0;i<7;i++){const x=((i*190+60-camP*.35)%1330+1330)%1330-100;if(x<VW)spr('palm'+i%3,x,top-ATLAS['palm'+i%3][3]+3)}
  g.fillStyle='#b78a5c';g.fillRect(0,top-10,VW,14);for(let i=0;i<3;i++){const x=((i*160+T*6*(i%2?1:-1))%(VW+160)+VW+160)%(VW+160)-80;spr('car'+i%2,x,top-29+Math.round(Math.sin(T*12+i)))}
  for(let x=0,o=((camP%640)+640)%640;x<VW+640;x+=640)g.drawImage(img.track,Math.round(x-o),top+4);
  if(VH-top>300){g.fillStyle='#e2b980';g.fillRect(0,top+303,VW,VH);for(let x=0,o=((camP%640)+640)%640;x<VW+640;x+=640)g.drawImage(img.track,0,8,640,290,Math.round(x-o),top+300,640,290)}
  crowdRow(sx,top);tile(img.rail,camP,top-8);
  const post=p=>{const x=sx(p)+40;if(x>-60&&x<VW+60){for(let y=0;y<lane*6+40;y+=8)for(let k=0;k<2;k++){g.fillStyle=(y/8+k)%2?'#2b1810':'#fff8ec';g.fillRect(Math.round(x-(y)*.25)+k*7,top+12+y,7,8)}spr('post',x-10,top+14-150)}};post(0);post(RT.len);
  for(let d=100;d<RT.len;d+=100){const x=sx(d)+40;if(x>-20&&x<VW+20){g.fillStyle='#fff8ec';g.fillRect(Math.round(x),top-14,3,16)}}
  [...race.run].sort((a,b)=>a.lane-b.lane).forEach(q=>{const x=sx(q.p),y=top+46+q.lane*lane;if(x<-140||x>VW+90)return;const f=rs.go||q.v>1?Math.floor(q.p*.62+q.lane*1.7)%6:0,b=(f%3===1)?-2:0,x0=Math.round(x-60);
    g.fillStyle='#5a301c55';g.beginPath();g.ellipse(x0+50,y-5,38,7,0,0,7);g.fill();
    if(q.ghost)g.globalAlpha=.5;if(q.mine&&(S.em||kOn()))mineR(q.coat,f,x0,y-ATLAS[`r_${q.coat}_0`][3]+7+b);else spr(`r_${q.coat}_${f}`,x0,y-ATLAS[`r_${q.coat}_0`][3]+7+b);
    g.globalAlpha=1;if(q.v>5&&Math.random()<.55)parts.push({k:'s',x:x0+20,y:y-3-Math.random()*6,vx:-60-Math.random()*60,vy:-14*Math.random(),l:.45,z:2+Math.floor(Math.random()*4)});
    if(q.mine)spr('arrow',x0+38,y-96+Math.round(Math.sin(T*6)*2))});
  drawParts();raceFx(top,sx,lane);
  const tn=race.kind==='final'?'#ffc79a':race.kind==='fest'?'#ffe6c4':['','','#fff1dc','','#ecd2a0','#ffe9d0','',''][S.week-1];
  if(tn){g.globalCompositeOperation='multiply';g.fillStyle=tn;g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over'}
  if(S.week===5&&Math.random()<.8)parts.push({k:'s',x:VW+5,y:Math.random()*VH,vx:-380,vy:12,l:1.3,z:2});
}
function drawDrive(){const top=Math.round(VH*.52),o=dr*170;sky(top);tile(img.dune1,o*.12,top-70);tile(img.dune2,o*.3,top-40);g.fillStyle='#d5a36c';g.fillRect(0,top,VW,VH);for(let i=0;i<5;i++){const x=((i*170-o*.6)%850+850)%850-100;spr(i%2?'palm'+i%3:'ghaf',x,top-ATLAS[i%2?'palm'+i%3:'ghaf'][3]+12)}
  g.fillStyle='#4a4038';g.fillRect(0,top+30,VW,64);g.fillStyle='#f1d9a0';g.fillRect(0,top+29,VW,2);g.fillRect(0,top+94,VW,2);g.fillStyle='#e9dcc0';for(let i=-1;i<VW/44+1;i++)g.fillRect(Math.round(i*44+44-(o%44)),top+61,22,3);
  const t=cargo?'truck_'+cargo:'truck',x=VW/2-85+Math.sin(dr)*8,y=top+88-ATLAS[t][3]+(Math.sin(T*22)>0?1:0);g.fillStyle='#0003';g.beginPath();g.ellipse(x+85,top+86,82,6,0,0,7);g.fill();spr(t,x,y);if(Math.random()<.5)parts.push({k:'s',x:x,y:top+82,vx:-70,vy:-12,l:.5,z:3});drawParts();
  for(let i=0;i<3;i++){const x2=((i*260-o*1.4)%780+780)%780-60;spr('tuft'+i,x2,top+112)}}
function drawWin(){
  const t=T-rs.t0,hy=Math.round(VH*.56);const C=['#3a1e2c','#5c2a2e','#8a3b2c','#b9532f','#dc7a3c','#f0a254'];C.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,Math.floor(i*hy/6),VW,Math.ceil(hy/6)+1)});
  g.save();g.translate(VW/2,hy-40);g.globalAlpha=.22;g.fillStyle='#ffe08a';for(let i=0;i<14;i++){g.rotate(Math.PI/7);const a=calm?0:t*.12;g.save();g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(VH,-36);g.lineTo(VH,36);g.fill();g.restore()}g.restore();
  for(let r=0;r<2;r++)for(let i=0;i<Math.ceil(VW/22)+1;i++)spr('crowd'+(i*5+r*2)%6,i*22-10+r*9,hy-26+r*14-(calm?0:Math.abs(Math.sin(t*6+i*1.7+r))*5));
  g.fillStyle='#cf9a64';g.fillRect(0,hy+26,VW,VH);g.fillStyle='#a83c28';g.fillRect(0,hy+52,VW,26);g.fillStyle='#7d2a1c';g.fillRect(0,hy+78,VW,8);for(let x=0;x<VW;x+=12){g.fillStyle='#fbeccd';g.fillRect(x+4,hy+62,4,4)}
  const n='win_'+(S.coat||'musaihan'),a=ATLAS[n],k=calm?0:Math.abs(Math.sin(t*4))*3;spr(n,VW/2-a[2]/2,hy+74-a[3]-Math.round(k*.4));
  foot('man_front_0',VW/2-104,hy+92-Math.round(k*2));foot('bean',VW/2-62,hy+100-Math.round(k*3));foot('dallah',VW/2+66,hy+98-Math.round(Math.abs(Math.sin(t*4+1))*7*(calm?0:1)));foot('yaddoh',VW/2+104,hy+100);
  if(rs.sword){const a=ATLAS.sword,b=calm?0:Math.round(Math.sin(t*2)*3);g.globalAlpha=.3;g.fillStyle='#ffe6b0';g.beginPath();g.arc(VW/2,hy-150+b,46,0,7);g.fill();g.globalAlpha=1;spr('sword',VW/2-a[2]/2,hy-150-a[3]/2+b)}
  if(!calm&&Math.random()<.8)parts.push({k:'c',x:Math.random()*VW,y:-6,vx:Math.random()*30-15,vy:20,l:3,z:3,c:['#a83c28','#fbeccd','#44706c','#cda257'][Math.floor(Math.random()*4)]});drawParts();
  if(!calm&&fxS2()){for(const[x,y,d]of[[.2,.3,.1],[.8,.26,1.1],[.38,.2,2.2],[.64,.32,3]]){const a=FX.fwork,i=Math.floor(((t-d)%4.4)*a.fps);if(t>d&&i>=0&&i<a.c.length/2)fxDraw('fwork',i,VW*x,VH*y)}}
  if(!calm&&fxOk())for(const[x,d]of[[.28,.2],[.74,1.5]]){const a=FX.conf,i=Math.floor(((t-d)%3.6)*a.fps);if(t>d&&i<34)g.drawImage(fxI,a.c[i*2],a.c[i*2+1],a.w,a.h,Math.round(VW*x)-a.ox*2,hy+98-a.oy*2,a.w*2,a.h*2)}
}
function drawTitle(){const top=Math.round(VH*.46);sky(top);tile(img.dune1,T*5,top-74);tile(img.dune2,T*11,top-42);g.fillStyle='#d5a36c';g.fillRect(0,top,VW,VH);for(let x=0,o=(T*34)%640;x<VW+640;x+=640)g.drawImage(img.track,Math.round(x-o),top);
  FIRST.forEach((c,i)=>{const x=VW*.5-60+(i-1)*84,y=top+40+i*22;g.fillStyle='#5a301c55';g.beginPath();g.ellipse(x+62,y-3,38,7,0,0,7);g.fill();spr(`c_${c}_w${Math.floor(T*8+i*2)%8}`,x,y-ATLAS[`c_${c}_w0`][3]+4)});g.fillStyle='#2b181066';g.fillRect(0,0,VW,VH)}
// ---------- العزبة الحية: كلام يتذكر، وناس تتحرك، وجو، وسلوقي، ومهارات
WHO.dogx=['السلوقي','dog'];
const CORE={
 yaddoh:{n:'يدّوه',w:'حافظة سدو العزبة',like:['date','honey'],perk:['زولية سدو من إيدها','تكيتين لبيت الشعر','1500 د من صندوقها القديم'],give:[()=>free('rug',1),()=>free('cush1',2),()=>{S.money+=1500;Snd.coin()}]},
 bean:{n:'حبّوب',w:'يدك اليمين في الشغل',like:['iron','wood'],perk:['8 خشب و4 حديد خشّهن لك','يعلمك تشل أسرع: خبرة تعمير','12 حديد من مخزنه السري'],give:[()=>{S.fm.res.wood+=8;S.fm.res.iron+=4},()=>gain('bd',45),()=>S.fm.res.iron+=12]},
 dallah:{n:'دلّول',w:'راعي القهوة عند الضو',like:['date','bush'],perk:['تكيتين حق المجلس','4 تمر من كيس الضيوف','فانوسين يضوّون المجلس'],give:[()=>free('cush1',2),()=>inv({date:4}),()=>free('lantern',2)]},
 bloom:{n:'بلوم',w:'أصغر واحد وأكبر ضحكة',like:['bush','honey'],perk:['نخلة زرعها بإيده','غافة ونخلة','علمين مرسومين باسم مطيتك'],give:[()=>free('palm1',1),()=>{free('ghaf',1);free('palm1',1)},()=>free('flag0',2)]},
 arbab:{n:'الأرباب',w:'حافظ الأمانة، وما يحب المجاملة',like:['conc','date'],perk:['«مقبول». وهذي منه وايد','يخصم 200 د من الدين','كتاب عن التضمير: خبرة سباق'],give:[()=>0,()=>S.debt=Math.max(0,S.debt-200),()=>gain('rc',80)]}};
for(const k in CORE){FOLK[k]={T:[],help:null,hi:[],m:'',core:1,...CORE[k]};WHO[k]=[CORE[k].n,k]}
function free(k,n){S.fm.free=S.fm.free||{};S.fm.free[k]=(S.fm.free[k]||0)+n}
const dayN=()=>S.kid?cal():(S.k0||20)+abs();
const ctx=id=>({k:!!S.kid,d:dayN(),h:S.clock,w:sky_(),st:S.kid?stage():9,l:S.last,s:S.season,wk:S.week,n:S.name||'السحابة',m:S.sex==='m',b:built,v:lv(id),q:i=>S.mem?.[i],debt:S.debt,lt:S.letters,dog:S.dog,wip:!!S.fm?.wip?.length});
const txt=(t,c)=>typeof t==='function'?t(c):t,okc=(f,c)=>!f||!!f(c);
// الكلام ما ينعاد: الخبر اليديد أول، وعقبه سطر ما سمعته. وإذا خلص اللي عنده، سكتة حلوة بدل التكرار
const AGAIN=14;
function news(k,n=''){S.nw=[...(S.nw||[]).slice(-7),{k,n,d:dayN(),i:S.nwn=(S.nwn||0)+1}]}
function lineOf(id){const c=ctx(id),H=S.hd[id]=S.hd[id]&&!Array.isArray(S.hd[id])?S.hd[id]:{},D=dayN();
  for(const w of[...(S.nw||[])].reverse()){const P=NEWS[w.k]?.[id],u='n'+w.i;if(!P||H[u]||D-w.d>3)continue;const j=P.findIndex((_,j)=>H[w.k+j]===undefined);H[u]=D;if(j<0)continue;H[w.k+j]=D;return P[j](w.n)}
  const L=TALK[id].l,ok=L.map((q,i)=>i).filter(i=>okc(L[i][0],c)&&(H[i]===undefined||D-H[i]>=AGAIN)),nw=ok.filter(i=>H[i]===undefined),O=nw.length?nw:ok,sp=O.filter(i=>L[i][0]);if(!O.length)return null;
  const i=sp.length&&Math.random()<.75?pick(sp):pick(O);H[i]=D;return txt(L[i][1],c)}
const TALKS=3,LVC=['رفيج','غالي','قريب من القلب','عضيد'],lvn=(id,l)=>(FOLK[id].core?LVC:LV)[l],fm_=(id,m,f)=>id==='yaddoh'?f:m;
function chatLine(id){const r=RL(id);if(r.cd!==per()){r.cd=per();r.cn=0}if(r.cn>=TALKS)return null;r.cn++;if(r.cn===2)like(id,1);const t=lineOf(id);if(!t)r.cn=TALKS;return t}
const quietOf=id=>{const Q=QUIET[id]||['مشغول الحين، بس ابتسم لك.','يهز راسه لك ويكمل شغله.'];return`<i>${Q[(dayN()+id.length)%Q.length]}</i>`};
const topics=id=>{const c=ctx(id);return(TALK[id].t||[]).filter(t=>lv(id)>=(t.v||0)&&okc(t.i,c)&&(S.tp[t.id]?.n||0)<t.p.length)};
function choice(who,t,O){return new Promise(r=>{const m=modal(`<div class="sheet"><div class="who"><canvas width="60" height="60" id="fP"></canvas><h2>${WHO[who][0]}</h2></div><p>«${t}»</p>${O.map((o,i)=>`<button class="go ${i?'sec':''}" id="q${i}">${o}</button>`).join('')}</div>`);face($('fP'),WHO[who][1]);O.forEach((o,i)=>tapOn($('q'+i),()=>{closeModal();r(i)}))})}
async function askQ(id){const c=ctx(id),r=RL(id),a=(TALK[id].a||[]).find(a=>S.mem[a.id]===undefined&&dayN()>=(a.d||0));if(!a||dayN()-(r.qd??-9)<2)return;r.qd=dayN();const i=await choice(id,txt(a.q,c),a.o.map(o=>o[0]));S.mem[a.id]=i;like(id,a.o[i][1]);save();await say([[id,txt(a.o[i][2],c)]])}
async function meet(id,shopF,shopN){
  const f=FOLK[id],r=RL(id);busy=true;joyEnd();
  for(const[k,a]of tasks())if(a.k==='to'&&a.to===id&&!a.ok){a.ok=1;like(id,5);await say([[id,`${a.i}؟ وصلت في وقتها. سلم لي على ${FOLK[k].n}.`]]);await prizeT(k,a)}
  if(!r.met){r.met=1;if(!f.core)await say([[id,`السلام عليكم. أنا ${f.n}، ${f.w}.`],[id,'اللي يوقف وياي، ما أنساه.']])}
  if(r.fail){r.fail=0;await say([[id,'وعدتني وما ييت. ما عليه، بس ما نسيتها.']])}
  if(r.d!==per()){r.d=per();like(id,2);await askQ(id)}save();card_(id,shopF,shopN,chatLine(id))}
function card_(id,shopF,shopN,line){
  const f=FOLK[id],r=RL(id),l=lv(id),fresh_=r.i<f.T.length||S.kid&&r.i<3,L=f.T.filter(t=>!(S.kid&&(t.big||t.k!=='find'&&t.k!=='res'&&t.k!=='clean'))),T0=r.a||(L.length&&(fresh_?L[r.i%L.length]:jobOf(id,r))),offer=T0&&!r.a&&r.o!==per()&&(fresh_||(perN()+id.length)%2===0),go=r.a&&ready(r.a),hw=perN()-r.h,P=topics(id),left=TALKS-(r.cd===per()?r.cn:0);
  if(r.up){const u=r.up;r.up=0;if(f.give&&(r.gv||0)<u){for(let i=(r.gv||0);i<u;i++)f.give[i]();r.gv=u}const p=f.perk[u-1];hud();save();setTimeout(()=>toast(`صرت ${lvn(id,u)} عند ${f.n}! ${p}`,2800),60)}
  const m=modal(`<div class="sheet talk"><div class="who"><canvas width="60" height="60" id="fP"></canvas><div><h2>${f.n}</h2><small>${f.w}</small><div class="lvl"><b>${lvn(id,l)}</b><div class="bar"><i style="width:${r.p}%"></i></div></div></div></div>
   <p class="spk" id="fL">${line||(offer?T0.t:quietOf(id))}</p>
   ${go?`<button class="go" id="fD">سلّمه: ${r.a.i||tq(r.a)}</button>`:r.a?`<p class="tick">${tq(r.a)}</p>`:offer?`<button class="go" id="fY">${line?`يباك في خدمة: «${T0.t}»`:'تم، عليّ'}</button>`:''}
   <div class="acts">${left>0?`<button class="card hot" id="fC">${fm_(id,'سولف وياه','سولف وياها')}</button>`:''}${P.map(t=>{const q=S.tp[t.id]||{n:0},w=q.d===per();return`<button class="card ${w?'lock':''}" data-t="${t.id}">${t.n}<small>${w?'يكمل لك المرة الياية':q.n?`كمّل السالفة ${q.n+1}/${t.p.length}`:'سالفة يديدة'}</small></button>`}).join('')}
   ${id==='bean'?`<button class="card" id="fN">شو أسوي الحين؟</button>${!S.kid&&!S.worker&&S.quest>0&&!S.brk?`<button class="card" id="fW">أبا عامل<small>${WAGE} د في الأسبوع</small></button>`:''}`:''}${shopF?`<button class="card" id="fS">${shopN}</button>`:''}
   <button class="card" id="fG" ${r.g===per()?'disabled':''}>${r.g===per()?'وصلت هديتك':fm_(id,'عطه هدية','عطها هدية')}</button>${f.help?`<button class="card ${l<1||hw<2?'lock':''}" id="fH">اطلب مساعدة</button>`:''}</div>
   <small class="nx">${l<3?`عقبها: ${f.perk[l]}`:'ما بينكم إلا المعزة'}</small><button class="go sec" id="kx">فمان الله</button></div>`);
  if(m.querySelector('#fY'))m.querySelector('#fY').style.fontSize='23px';
  face($('fP'),WHO[id][1]);const re=t=>card_(id,shopF,shopN,t);if(line)Snd.voice?.(id);
  tapOn($('kx'),()=>{closeModal();save()});if(shopF)tapOn($('fS'),()=>{closeModal();shopF()});
  if($('fC'))tapOn($('fC'),()=>{const t=chatLine(id);save();re(t)});
  m.querySelectorAll('[data-t]').forEach(b=>tapOn(b,async()=>{const t=TALK[id].t.find(t=>t.id===b.dataset.t),q=S.tp[t.id]=S.tp[t.id]||{n:0};if(q.d===per()){Snd.bad();toast(`باجي السالفة ${S.kid?'باجر':'الأسبوع الياي'}`,1300);return}const part=t.p[q.n++];q.d=per();closeModal();await say(part.map(x=>[id,txt(x,ctx(id))]));like(id,q.n>=t.p.length?4:2);if(q.n>=t.p.length)toast(`عرفت سالفة «${t.n}» كاملة`,1700);save();re('')}));
  if($('fN'))tapOn($('fN'),async()=>{closeModal();await say([['bean',hintNow()]])});
  if($('fW'))tapOn($('fW'),async()=>{closeModal();await hire()});
  if(go)tapOn($('fD'),async()=>{const a=r.a;closeModal();if(a.r)for(const k in a.r)take(k,a.r[k]);await prizeT(id,a);re('مشكور! ما قصرت.')});
  if(offer)tapOn($('fY'),()=>{const T=T0;r.a={...T,s:abs(),t:0};if(T.k==='find'){spawn('wood');const d=S.fm.deb.pop();[r.a.x,r.a.y]=d?[d[2],d[3]]:[620,690]}Snd.ok(2);hud();save();re('كفو. أترياك.');toast('انكتبت في دفترك')});
  tapOn($('fG'),()=>{const K=[...RK.filter(k=>S.fm.res[k]>=2),...Object.keys(FOOD).filter(k=>S.inv[k]>0)];if(!K.length){Snd.bad();toast('ما عندك شي تهديه');return}
    const g=modal(`<div class="sheet"><h2>شو تهدي ${f.n}؟</h2><p>كل واحد وله ذوقه. جرب وشوف.</p><div class="cards">${K.map(k=>`<button class="card" data-g="${k}">${itemN(k)}<small>عندك ${haveOf(k)}${r.lk?.includes(k)?' · يحبه':''}</small></button>`).join('')}</div><button class="go sec" id="kx">ارجع</button></div>`);tapOn($('kx'),()=>re(''));
    g.querySelectorAll('[data-g]').forEach(b=>tapOn(b,()=>{const k=b.dataset.g,lk=f.like.includes(k);take(k,RES[k]?2:1);r.g=per();if(lk){r.lk=r.lk||[];if(!r.lk.includes(k))r.lk.push(k)}like(id,lk?7:3);hearts(lk?7:3,S.x,S.y-50);hud();save();re(lk?`${itemN(k)}؟ كيف عرفت؟ هذا أكثر شي أحبه!`:'مشكور. ما قصرت.')}))});
  if($('fH'))tapOn($('fH'),()=>{if(l<1){Snd.bad();toast('توه ما يعرفك زين. ساعده أول');return}if(hw<2){Snd.bad();toast('توه ساعدك. خله يرتاح شوي');return}r.h=perN();f.help[1]();hud();save();re(`إنت تامر. ${f.help[0]}.`)})}
function jobOf(id,r){const R=rng(r.i*131+id.length*17+id.charCodeAt(1)),k=RK[Math.floor(R()*4)],n=4+Math.floor(R()*3)*2,J=JOBS[k];return{k:'res',r:{[k]:n},t:J[Math.floor(R()*J.length)](n)}}
function hintNow(){if(S.kid){const s=stp();return s[0]==='sleep'?'خلصنا اليوم. تمشى شوي ولا سولف ويا الربع، والخيمة تترياك.':`${curQ().q()}. وأنا وراك.`}
  const h={coffee:'دلّول عند الضو، روح له.',check:'اقرب من المطية واضغط افحص.',water:'التانكي الأزرق بين الخيمة والشبك.',market:'اركب السيارة وروح الوقن أو سوق حمران، وخذ علف.',feed:'الرف والعلف تحت، يسار العزبة.',train:'قودها على الدرب، ومر على الأعلام كلها.',drive:'السيارة على اليمين.',home:'يدّوه تترياك على الزولية.',sleep:'الخيمة فوق. تصبح على خير.'};return h[quest()]||'الله يوفقك.'}
// ---------- يمشون ويا الوقت: كل واحد وله درب
const NP={},HOMEB=[190,372];
function spotNow(id){const h=S.clock,m=S.map;
  if(m==='maghas'){if(!S.kid)return id==='bean'?HOMEB:id==='yaddoh'?YAD():null;const s=stp(),w=S.fm.wip?.[0];
    if(id==='bean'){if(s[0]==='wean'||s[0]==='beat'&&s[1]||s[0]==='say')return HOMEB;if(w)return[AT(w.g)[0]+(w.g==='tent'?70:62),AT(w.g)[1]+22];return h<470?HOMEB:h<610?[330,398]:h<760?[262,560]:h<900?[600,400]:h<1060?[262,690]:HOMEB}
    if(id==='yaddoh')return S.fm.day<4?null:s[0]==='yad'||s[0]==='beat'?YAD():h<520?YAD():h<680?[290,398]:h<840?YAD():h<960?[262,452]:YAD();return null}
  if(m==='azba'){const q=quest();if(id==='bean')return{check:[590,330],water:[470,262],feed:[130,474],train:[540,560]}[q]||[262,318];
    if(id==='bloom')return q==='drive'?[740,610]:q==='guests'||q==='storm'?[470,300]:[[470,300],[420,430],[560,520],[520,316]][Math.floor(T/22)%4];
    if(id==='yaddoh')return[112,250];if(id==='dallah')return[210,250]}
  return null}
// درب ذكي يلف حوالين الشبوك
function route(a,b){const W=Math.ceil(WORLD[S.map].w/16),H=Math.ceil(WORLD[S.map].h/16),ok=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&!hit(i*16+8,j*16+8),near_=(x,y)=>{let r=-1,m=1e9;for(let j=Math.max(0,(y>>4)-3);j<=(y>>4)+3;j++)for(let i=Math.max(0,(x>>4)-3);i<=(x>>4)+3;i++){const d=Math.hypot(i*16+8-x,j*16+8-y);if(d<m&&ok(i,j)){m=d;r=j*W+i}}return r};
  const s=near_(a[0],a[1]),t=near_(b[0],b[1]);if(s<0||t<0)return[b];const P=new Int32Array(W*H).fill(-1),Q=[s];P[s]=s;for(let k=0;k<Q.length&&P[t]<0;k++){const q=Q[k],i=q%W,j=(q-i)/W;for(const[x,y]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(ok(x,y)&&P[y*W+x]<0){P[y*W+x]=q;Q.push(y*W+x)}}
  if(P[t]<0)return null;const R=[b];for(let q=t;q!==s;q=P[q])R.unshift([q%W*16+8,Math.floor(q/W)*16+8]);
  const clear=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/8);for(let k=1;k<n;k++)if(hit(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n))return false;return true},O=[];let p=a;while(R.length){let k=R.length-1;while(k>0&&!clear(p,R[k]))k--;p=R[k];O.push(p);R.splice(0,k+1)}return O}
const FAST={bean:70,yaddoh:34,bloom:62,dallah:40};
function stepNP(dt){for(const id of['bean','yaddoh','bloom','dallah']){const t=spotNow(id);let n=NP[id];if(!t){delete NP[id];continue}
    if(!n||n.m!==S.map||n.kid!==S.kid){NP[id]={x:t[0],y:t[1],tx:t[0],ty:t[1],m:S.map,kid:S.kid,P:[],mv:0,f:0};continue}
    if(n.tx!==t[0]||n.ty!==t[1]){n.tx=t[0];n.ty=t[1];n.P=route([n.x,n.y],t);if(!n.P){n.x=t[0];n.y=t[1];n.P=[]}}
    const p=n.P[0];n.mv=0;if(!p||busy&&mode==='azba'&&Math.hypot(S.x-n.x,S.y-n.y)<70)continue;const a=p[0]-n.x,b=p[1]-n.y,d=Math.hypot(a,b);if(d<2){n.P.shift();continue}if(Math.hypot(S.x-n.x,S.y-n.y)<30&&!n.P[1])continue;const k=Math.min(d,FAST[id]*dt)/d;n.x+=a*k;n.y+=b*k;n.mv=1;if(Math.abs(a)>2)n.f=a<0?1:0}}
function drawNP(F,shad){if(S.map==='maghas'&&built('fire'))for(let i=0;i<2;i++){const a=T*.3+i*2.4,x=92+i*34+Math.sin(a)*24,y=446+i*16;shad(x,y,8);F(i?'hen2':'hen1',x,y-(Math.sin(T*5+i)>.8?1:0),Math.cos(a)<0)}for(const id in NP){const n=NP[id];if(n.m!==S.map)continue;shad(n.x,n.y,14);const b=n.mv?Math.abs(Math.round(Math.sin(T*10)*2)):Math.sin(T*2.1+id.length)>.55?1:0;F(id,n.x,n.y+2-b,n.f,n.y+2)}}
// كل اللي تقدر تسولف وياهم الحين
const STAND={wagan:[['nawaf',770,566],['arbab',996,618],['nadheer',1086,552],['bloom',485,254],['yaddoh',420,576]],souq:[['mubarak',250,326],['arbab',552,390],['bean',416,384]],vets:[['rashid',122,398],['saeed',430,398]]};
function people(){const L=[...(STAND[S.map]||[])];if(wild())for(const w of WST[S.map]())L.push(w.slice(0,3));for(const a of LIV.A)L.push([a.id,a.x,a.y]);for(const id in NP)if(NP[id].m===S.map)L.push([id,NP[id].x,NP[id].y]);for(const k in FSPOT)if(fOn(k))L.push([k,FSPOT[k][1],FSPOT[k][2]]);return L.map(p=>[...p,Math.hypot(p[1]-S.x,p[2]-S.y)]).sort((a,b)=>a[3]-b[3])}
function coreAct(){for(const[id,x,y,d]of people())if(FOLK[id]?.core&&near2(x,y,46)&&(S.map==='azba'||S.map==='maghas')){if(id==='bean'&&S.map==='maghas'&&!S.kid)continue;return[FOLK[id].n,()=>meet(id)]}return null}
// ---------- كلمات تطلع فوق روسهم وإنت مار
const BK={t:0,g:1,id:'',cd:{},u:{},x:0,y:0};
function stepBark(dt){if(ev.tf||ev.hr){BK.t=0;return}if(BK.t>0){BK.t-=dt;BK.g=1.5;return}if(busy||(BK.g-=dt)>0)return;
  const p=people()[0];if(!p||p[3]>96||(BK.cd[p[0]]||0)>T)return;const c=ctx(p[0]),U=BK.u[p[0]]=BK.u[p[0]]||{},L=((TALK[p[0]]||TALK.wkr).bark||[]).filter(b=>okc(b[0],c)&&!(dayN()-U[b[1]]<4)),sp=L.filter(b=>b[0]);if(!L.length)return;const b=sp.length&&Math.random()<.6?pick(sp):pick(L);U[b[1]]=dayN();
  BK.cd[p[0]]=T+70+Math.random()*40;BK.id=p[0];BK.t=2.8;$('bark').textContent=gx(txt(b[1],c))}
function placeBark(){const e=$('bark'),on=mode==='azba'&&!ev.sc&&BK.t>0&&!busy&&!ED,p=on&&people().find(q=>q[0]===BK.id);if(!p){if(!e.hidden)e.hidden=true;if(mode!=='azba')BK.t=0;return}const u=scale/dpr,ox=(GW()-VW*u)/2,oy=(GH()-VH*u)/2,x=clamp((p[1]-view.x)*u+ox,84,GW()-84),y=(p[2]-58-view.y)*u+oy;e.hidden=y<150;e.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`}
// ---------- الجو
const KSKY=[0,'sun','fog','sun','cloud','wind','rain','cloud','wind','sun','fog','rain','sun','cloud','sun','sun','fog','sun'],SKYN={sun:'صحو',fog:'ضباب',rain:'مطر',wind:'هوا',cloud:'غيم'};
function sky_(){if(S.kid)return!S.fm.d0||S.fm.d0===cal()?KSKY[S.fm.day]||'sun':['sun','cloud','sun','rain','fog','sun'][cal()%6];const q=quest();if(q==='storm')return'wind';const r=rng(S.season*811+S.week*97+(S.brk?5:0))();const w=r<.42?'sun':r<.58?'fog':r<.72?'rain':r<.87?'cloud':'wind';return w}
const isWet=()=>{const h=S.clock,w=sky_();return w==='rain'&&(h<560||h>700&&h<900||h>1010)};
// ---------- أثر الريول على الرمل، يختفي شوي شوي، والمطر يمسحه أسرع
const FEET=[];let ftM='',ftC=[0,0],ftN=0,brT=2,ftP=[0,0],ftQ=1;
const sandy=(x,y)=>!['souq','vets','wagan'].includes(S.map)||y>400;
function step1(x,y,k,a){if(!sandy(x,y)||inPud(x,y))return;FEET.push([Math.round(x),Math.round(y),k,T,Math.abs(Math.cos(a))>.7?1:0]);if(FEET.length>150)FEET.shift()}
function stepFeet(dt){if(ftM!==S.map){ftM=S.map;FEET.length=0;ftC=[cam.x,cam.y];ftP=[S.x,S.y]}
  if(!S.ride){const a=S.x-ftP[0],b=S.y-ftP[1],d=Math.hypot(a,b);if(d>60)ftP=[S.x,S.y];else if(d>11){const n=Math.atan2(b,a),o=(ftQ=-ftQ)*3;step1(S.x-Math.sin(n)*o,S.y+2+Math.cos(n)*o*.6,0,n);ftP=[S.x,S.y]}}
  const a=cam.x-ftC[0],b=cam.y-ftC[1],d=Math.hypot(a,b);if(d>90)ftC=[cam.x,cam.y];else if(d>(S.kid?11:17)&&['azba','maghas','barr'].includes(S.map)){const n=Math.atan2(b,a),o=(++ftN%2?1:-1)*(S.kid?3:6);step1(cam.x-Math.sin(n)*o,cam.y+Math.cos(n)*o*.6,S.kid?1:2,n);ftC=[cam.x,cam.y]}
  // نفَس المطية يبان في برد الفير
  if(!calm&&(S.clock<400||S.clock>1290)&&S.map==='azba'&&!busy&&(brT-=dt)<0){brT=2.6+Math.random()*1.6;const f=cam.f?-1:1;for(let i=0;i<5;i++)parts.push({k:'c',c:'#e8edf2',x:cam.x+f*(56+i*2),y:cam.y-76+Math.random()*4,vx:f*(10+Math.random()*12),vy:-34-Math.random()*8,l:.5,z:2})}}
function drawFeet(X,Y){const life=isWet()?3:11;for(const[x,y,k,t,h]of FEET){const q=1-(T-t)/life;if(q<=0||x<X||x>X+VW||y<Y||y>Y+VH)continue;g.globalAlpha=Math.min(1,q*1.6)*.6;g.fillStyle='#74452a';if(!k)h?g.fillRect(x-3,y,5,2):g.fillRect(x-1,y-2,3,4);else{const w=k+1;g.fillRect(x-w-1,y-1,w,k+2);g.fillRect(x+1,y-1,w,k+2)}}g.globalAlpha=1}
// موجات رمل واطية يوم الهوا قوي
function drawWind(X,Y){g.fillStyle='#e2b67c';g.globalAlpha=.12+Math.sin(T*.7)*.04;g.fillRect(X,Y,VW,VH);const n=calm?5:20;for(let i=0;i<n;i++){const L=70+i*37%90,v=calm?40:190+i*29%150,x=X+VW-((T*v+i*211)%(VW+L*2)),y0=Y+(i*61+Math.floor((T*v+i*211)/(VW+L*2))*83)%VH;g.fillStyle=i%3?'#fff3d6':'#a86c3c';for(let k=0;k<L;k+=6){const e=Math.sin(k/L*3.14);g.globalAlpha=(i%3?.85:.45)*e;g.fillRect(Math.round(x+k),Math.round(y0+Math.sin(k*.06+T*4+i)*4),6,i%3===1?2:i%3?1:2)}}g.globalAlpha=1}
// الفير والمغرب: خيوط ضو مايلة، وضباب واطي على الرمل أول الصبح
function drawDawn(X,Y,w){const h=S.clock;if(w==='rain'||w==='wind')return;const a=clamp(Math.min((h-296)/30,(430-h)/50),0,1),b=clamp(Math.min((h-985)/40,(1105-h)/40),0,1),k=Math.max(a,b);if(k&&w!=='fog'){g.fillStyle=a>b?'#ffe9c0':'#ffc98a';for(let i=0;i<4;i++){const x=X+i*VW*.34-VW*.15+Math.sin(T*.12+i*2)*14,W=26+i*17%30,s=a>b?-VH*.42:VH*.42;g.globalAlpha=(.075+Math.sin(T*.5+i*1.7)*.025)*k;g.beginPath();g.moveTo(x,Y);g.lineTo(x+W,Y);g.lineTo(x+W*1.7+s+VW*.2,Y+VH);g.lineTo(x+s+VW*.2-W*.5,Y+VH);g.fill()}}
  const m=clamp(Math.min((h-250)/30,(400-h)/60),0,1);if(m&&w!=='fog'){g.fillStyle='#f4ead9';for(let i=0;i<6;i++){g.globalAlpha=.06*m;g.beginPath();g.ellipse(X+((i*173+T*(5+i))%(VW+240))-120,Y-(Y*.5%90)+i*VH/5,110+i*9,12+i%3*5,0,0,7);g.fill()}}g.globalAlpha=1}
// ---------- المطر: برك مرسومة مرة وحدة وتنحط جاهزة، فما تثقل. مواضعها من سيد اليوم
const RN={w:0,m:'',L:[],bolt:9,fl:-9,th:0,st:0},PUD=[[46,15],[34,11],[25,8]].map(([w,h],k)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d'),r=rng(k*37+5),b=[...Array(4)].map(()=>[(r()-.5)*w*.7,(r()-.5)*h*.6,.5+r()*.28]);
  const inP=(i,j,m)=>b.some(([a,d,q])=>((i-w-a)/(w*q*m))**2+((j-h-d)/(h*q*m))**2<1);
  for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++){if(!inP(i,j,1))continue;const e=!inP(i,j-1,.9),up=!inP(i,j-3,.9);x.fillStyle=!inP(i,j,.9)?'#83583c':e||up?'#54596f':(i+j*3)%23<5&&j%4===1?'#b9c8d2':'#7c8ba0';x.fillRect(i,j,1,1)}return c});
function puddles(){const k=S.map+(S.kid?S.fm.day:S.season*9+S.week);if(RN.m===k)return RN.L;RN.m=k;RN.L=[];const W=WORLD[S.map],r=rng(k.length*71+k.charCodeAt(1)*13+k.charCodeAt(k.length-1)*7);
  for(let n=0;n<220&&RN.L.length<W.w*W.h/62000;n++){const z=Math.floor(r()*3),[w,h]=[[46,15],[34,11],[25,8]][z],x=60+r()*(W.w-120),y=150+r()*(W.h-220);if([[0,0],[-w,0],[w,0],[0,-h],[0,h]].some(([a,b])=>hit(x+a,y+b))||RN.L.some(q=>Math.hypot(q[0]-x,(q[1]-y)*2)<130))continue;RN.L.push([Math.round(x),Math.round(y),z,w,h])}return RN.L}
const inPud=(x,y)=>RN.w>.45&&RN.L.find(q=>((x-q[0])/(q[3]*.62))**2+((y-q[1])/(q[4]*.62))**2<1);
function stepRain(dt){const on=isWet();RN.w=clamp(RN.w+(on?dt/6:-dt/45),0,1);if(!RN.w)return;puddles();
  if(pl.moving&&T-RN.st>.24&&inPud(S.x,S.y)){RN.st=T;Snd.slosh();if(!calm)for(let i=0;i<7;i++)parts.push({k:'c',x:S.x+Math.random()*16-8,y:S.y-1,vx:Math.random()*80-40,vy:-34-Math.random()*34,l:.36,z:2,c:i%2?'#c9d6df':'#8fa0b4'})}
  if(!on)return;if((RN.bolt-=dt)<0){RN.bolt=16+Math.random()*16;RN.fl=T;RN.th=T+1.1+Math.random()*1.4}if(RN.th&&T>RN.th){RN.th=0;Snd.thunder()}}
// على الأرض، تحت الكل: البرك ودواير القطرات فيها
function drawPud(X,Y){if(RN.w<.05)return;const on=isWet();for(const[x,y,z,w,h]of puddles()){if(x+w<X||x-w>X+VW||y+h<Y||y-h>Y+VH)continue;g.globalAlpha=clamp(RN.w*1.1,0,1)*.82;g.drawImage(PUD[z],x-w,y-h);if(!on)continue;
    g.strokeStyle='#dbe6ea';g.lineWidth=1;for(let i=0;i<3-z*.5;i++){const t=T*1.5+i*.41+x*.013,q=t%1,n=Math.floor(t)*7+i*3;g.globalAlpha=.75*(1-q);g.beginPath();g.ellipse(x+(n*17%w-w/2)*.7,y+(n*11%h-h/2)*.6,1+q*8,.6+q*3.2,0,0,7);g.stroke()}}g.globalAlpha=1}
// فوق الكل: طبقتين مطر، ورشة وين تنزل القطرة، وبرق خفيف
function drawRain(X,Y){if(!isWet())return;const k=clamp(RN.w*3,.35,1),A=VW*VH/170000;g.fillStyle='#4a4668';g.globalAlpha=.3*k;g.fillRect(X,Y,VW,VH);
  for(const[n,len,sp,al,wd]of[[calm?20:70,7,390,.42,1],[calm?12:44,15,640,.75,1]]){g.globalAlpha=al*k;g.strokeStyle='#dbe6ea';g.lineWidth=wd;g.beginPath();for(let i=0;i<n*A;i++){const h=VH+30,t=T*sp*(1+i%5*.05)+i*71.3,y=t%h-15,x=((i*53.7+Math.floor(t/h)*97-y*.16)%VW+VW)%VW;g.moveTo(Math.round(X+x)+.5,Math.round(Y+y));g.lineTo(Math.round(X+x-len*.16)+.5,Math.round(Y+y+len))}g.stroke()}
  g.fillStyle='#e6eef0';for(let i=0;i<(calm?8:34)*A;i++){const t=T*3.1+i*.37,q=t%1,n=Math.floor(t)*31+i*97,x=Math.round(X+n*53%VW),y=Math.round(Y+n*89%VH),f=q*3|0;g.globalAlpha=(.8-q*.5)*k;if(!f)g.fillRect(x,y-3,1,3);else if(f<2){g.fillRect(x-2,y-2,1,2);g.fillRect(x+2,y-2,1,2);g.fillRect(x-1,y,3,1)}else{g.fillRect(x-4,y-1,1,1);g.fillRect(x+4,y-1,1,1);g.fillRect(x-2,y,5,1)}}
  const b=T-RN.fl;if(!calm&&b<.5){g.globalAlpha=.3*(b<.07?1:b<.13?.25:1-(b-.13)/.37)*(b<.13?1:.7);g.fillStyle='#e9eefc';g.fillRect(X,Y,VW,VH)}g.globalAlpha=1}
function drawSky(X,Y){const w=sky_(),h=S.clock;
  if(w==='fog'&&h<660){const k=clamp((660-h)/160,0,1);for(let i=0;i<7;i++){g.globalAlpha=.075*k;g.fillStyle='#fff3df';const y=Y+((i*97+40)%VH),x=X-60+Math.sin(T*.09+i*1.9)*50;for(let j=0;j<3;j++){g.beginPath();g.ellipse(x+j*VW*.45+(i%2)*60,y,VW*.42,44+i*5,0,0,7);g.fill()}}g.globalAlpha=.13*k;g.fillRect(X,Y,VW,VH);g.globalAlpha=1}
  if(w==='cloud'||w==='rain'){g.fillStyle='#3a2a3c';for(let i=0;i<4;i++){g.globalAlpha=.09;const x=((T*9+i*330)%1500)-240,y=130+i*230;for(const[a,b,r]of[[0,0,110],[80,20,86],[-76,16,72]]){g.beginPath();g.ellipse(x+a,y+b,r,r*.5,0,0,7);g.fill()}}g.globalAlpha=1}
  drawRain(X,Y);
  drawDawn(X,Y,w);if(w==='wind')drawWind(X,Y);
  if(w==='wind'&&!calm&&Math.random()<.3)parts.push({k:'s',x:X+VW+8,y:Y+Math.random()*VH,vx:-230-Math.random()*130,vy:8,l:1.6,z:1+Math.floor(Math.random()*2)})}
// ---------- طيور تطير يوم تقرب، وفراش عند الضو، ودياي يدوّر
const BD=[];let bdT=0;
function stepBirds(dt){if(BD.m!==S.map){BD.length=0;BD.m=S.map;bdT=1}
  if(!BD.length&&(bdT-=dt)<0&&S.clock>330&&S.clock<1080&&!isWet()){bdT=14+Math.random()*16;const W=WORLD[S.map];for(let k=0;k<20;k++){const x=60+Math.random()*(W.w-120),y=120+Math.random()*(W.h-200),d=Math.hypot(x-S.x,y-S.y);if(d>120&&d<330&&!hit(x,y)){const n=3+Math.floor(Math.random()*4);for(let i=0;i<n;i++)BD.push({x:x+Math.random()*54-27,y:y+Math.random()*34-17,f:Math.random()<.5,s:Math.random()*9,fly:0,c:Math.random()<.3});break}}}
  let go=BD.some(b=>!b.fly&&Math.hypot(b.x-S.x,b.y-S.y)<62);for(const b of BD){if(go&&!b.fly){b.fly=.01;b.vx=(b.x>S.x?1:-1)*(70+Math.random()*50);b.w=Math.random()*.25;b.z=0}if(b.fly){if((b.w-=dt)<0){b.fly+=dt;b.x+=b.vx*dt;b.z+=(60+b.fly*40)*dt;b.f=b.vx<0}}else if(Math.random()<.008){b.x+=b.f?-4:4;if(Math.random()<.4)b.f=!b.f}}
  if(go)Snd.flap?.();for(let i=BD.length;i--;)if(BD[i].fly>3.4||!BD[i].fly&&Math.hypot(BD[i].x-S.x,BD[i].y-S.y)>520)BD.splice(i,1)}
function drawBirds(D){for(const b of BD)D.push([b.fly?2000:b.y,()=>{const x=Math.round(b.x),y=Math.round(b.y-(b.z||0)),s=b.f?-1:1,R=(a,c,w,h,k)=>{g.fillStyle=k;g.fillRect(s>0?x+a:x-a-w,y+c,w,h)},A=b.c?'#efe2cc':'#8d7a6c',B=b.c?'#cdb99c':'#5f4d44';if(b.fly&&b.w<0){const u=Math.sin(T*26+b.s)>0;R(-3,-4,6,3,A);R(3,-5,2,2,A);R(5,-4,1,1,'#c9764a');u?R(-2,-9,3,5,B):R(-3,-2,4,3,B);return}
    g.fillStyle='#5a301c44';g.fillRect(x-3,y,7,1);const p=Math.sin(T*3+b.s*5)>.55;R(-4,-5,6,4,A);R(-6,-4,3,2,B);R(-2,-4,3,2,B);p?(R(2,-3,2,2,A),R(4,-1,1,1,'#c9764a')):(R(2,-7,2,3,A),R(4,-6,1,1,'#c9764a'));R(-1,-1,1,1,'#a83c28');R(1,-1,1,1,'#a83c28')}]);
  const f=S.map==='maghas'?built('fire')&&[214+off('fire')[0],296+off('fire')[1]]:S.map==='azba'?[250,244]:null;if(f&&(S.clock>1100||S.clock<330))D.push([1999,()=>{for(let i=0;i<5;i++){const a=T*(1.3+i*.3)+i*2;g.fillStyle='#fbeccd';g.fillRect(Math.round(f[0]+Math.cos(a)*(16+i*5)),Math.round(f[1]-26+Math.sin(a*1.7)*14),Math.sin(T*18+i)>0?2:1,1)}}])}
// ---------- السلوقي: يعرفك، ويرابعك، ويحفر لك
const DG={x:300,y:640,f:0,m:'',ph:0,sit:0,run:0},DOGS=['شهاب','برق','ذيب','صقّار','سهم','طيّار'];
const dogOn=()=>S.dog?S.map==='azba'||S.map==='maghas'||wild():S.map==='maghas'&&S.kid&&S.fm.day>5||S.map==='azba';
function stepDog(dt){if(!dogOn())return;if(DG.m!==S.map||DG.has!==!!S.dog&&!DG.has){const was=DG.m===S.map;DG.m=S.map;DG.has=!!S.dog;if(!was){[DG.x,DG.y]=S.dog?[S.x+34,S.y+8]:S.map==='azba'?[300,372]:[262,640];if(hit(DG.x,DG.y))[DG.x,DG.y]=[S.x,S.y+2]}DG.P=[]}
  DG.run=0;if(!S.dog)return;const d=Math.hypot(S.x-DG.x,S.y-DG.y);if(d>620){DG.x=S.x+20;DG.y=S.y;return}
  if(d<(DG.go?44:92)){DG.go=0;DG.P=[];DG.sit+=dt;return}DG.go=1;DG.sit=0;if((DG.rt=(DG.rt||0)-dt)<0||!DG.P?.length){DG.rt=.6;DG.P=route([DG.x,DG.y],[S.x,S.y])||[[S.x,S.y]]}
  const p=DG.P[0],a=p[0]-DG.x,b=p[1]-DG.y,L=Math.hypot(a,b);if(L<4){DG.P.shift();return}const v=S.ride?300:d>170?215:140,k=Math.min(L,v*dt)/L;DG.x+=a*k;DG.y+=b*k;DG.run=v>150?2:1;if(Math.abs(a)>2)DG.f=a<0?1:0}
function drawDog(F,shad){if(!dogOn()||!DG.m)return;shad(DG.x,DG.y,10);const b=DG.run?Math.abs(Math.round(Math.sin(T*13)*(DG.run+1))):Math.sin(T*3)>.7?1:0;F('dog',DG.x,DG.y+1-b,DG.f,DG.y+1);if(!S.dog)F('bang',DG.x+4,DG.y-34+Math.round(Math.sin(T*4)*2),0,DG.y+2)}
function dogAct(){if(!dogOn()||!near2(DG.x,DG.y,34))return null;if(!S.dog)return S.map==='azba'&&!S.quest?null:['تعال',async()=>{await say([['bean','هذا السلوقي يدور حوالين العزبة من أيام. ما يخلي حد يقرب منه.'],['bean','...بس شوفه كيف يطالعك. جنه يعرفك.']]);const L=[...DOGS].sort(()=>Math.random()-.5).slice(0,4),i=await choice('dogx','شو بتسميه؟',L);S.dog=L[i];news('dog',S.dog);Snd.bark?.();hearts(9,DG.x,DG.y-26);save();toast(`${S.dog} صار وياك!`,2000)}];
  return[S.dog,()=>{Snd.bark?.();hearts(4,DG.x,DG.y-24);if(S.dgd!==per()){S.dgd=per();S.dgn=(S.dgn||0)+1;const k=pick(RK),c=S.dgn%4===0;if(c){S.money+=40;Snd.coin()}else S.fm.res[k]+=2;toast(c?`${S.dog} حفر ولقى 40 د!`:`${S.dog} ياب لك 2 ${RES[k]}`,1700);hud();save()}}]}
// ---------- المهارات: تكبر بالشغل نفسه
const XPL=[0,30,80,150,240,360],SK={
 tr:['التربية','رضاعة ومسح وماي وعلف','كل رعاية تزيد الثقة أكثر',{2:[['إيد حنونة','المسح يعطي ضعف الثقة'],['طبيب البيت','علاجك بنص السعر']],4:[['حليب مبارك','حيرانك يطلعون أقوى'],['راعي الحلال','تبيع البوش بـ10% زيادة']]}],
 bd:['التعمير','تنظيف وبناء','تتعب أقل، وتلقى زيادة في الخردة',{2:[['إيد قوية','تطلع لك زيادة من كل قطعة'],['عين الصقر','حديد زيادة من كل خردة']],4:[['معلم سريع','البناء يخلص في يومه'],['مفاوض','البناء بنص الفلوس']]}],
 rc:['التضمير','تضمير وركض ومركاض','مطيتك تدخل الميدان أجهز',{2:[['أذن المضمر','الإيقاع أسهل عليك'],['نفَس طويل','تجهيز المطية يزيد']],4:[['أول 100 متر','تجهيز المطية يزيد أكثر'],['سمعة زينة','جوايز الفلوس 10% زيادة']]}]};
const xl=k=>{const x=S.xp?.[k]||0;let l=0;while(l<5&&x>=XPL[l+1])l++;return l},pk=(k,l,i)=>S.pk?.[k+l]===i;
function gain(k,n){S.xp=S.xp||{tr:0,bd:0,rc:0};const o=xl(k);S.xp[k]+=n;const l=xl(k);if(l>o)setTimeout(()=>{Snd.win();lvUp();toast(`${SK[k][0]} · المستوى ${l}!${SK[k][3][l]?' افتح القايمة واختار':''}`,2600);dotMenu()},900)}
const picks=()=>Object.keys(SK).flatMap(k=>[2,4].filter(l=>xl(k)>=l&&S.pk[k+l]===undefined).map(l=>[k,l]));
function dotMenu(){const n=picks().length;$('bMenu').classList.toggle('dot',!!n);$('bSkill').classList.toggle('dot',!!n)}
function skills(){const m=modal(`<div class="sheet"><h2>مهاراتك</h2><p>تكبر من شغلك نفسه. ما تنشرى.</p>${Object.keys(SK).map(k=>{const s=SK[k],l=xl(k),x=S.xp[k],a=XPL[l],b=XPL[l+1];return`<div class="goal ${l>4?'ok':''}"><b>${s[0]} · ${l}</b><small>${s[1]}<br>${s[2]}</small><div class="bar"><i style="width:${b?(x-a)/(b-a)*100:100}%"></i></div>${[2,4].map(v=>{const o=S.pk[k+v];return l<v?`<small>المستوى ${v}: ${s[3][v].map(q=>q[0]).join(' ولا ')}</small>`:o===undefined?`<div class="two" style="margin:8px 0 0">${s[3][v].map((q,i)=>`<button class="card hot" data-p="${k}${v}${i}">${q[0]}<small>${q[1]}</small></button>`).join('')}</div>`:`<small class="tick">✓ ${s[3][v][o][0]}: ${s[3][v][o][1]}</small>`}).join('')}</div>`}).join('')}<button class="go" id="kx">زين</button></div>`);
  tapOn($('kx'),closeModal);m.querySelectorAll('[data-p]').forEach(b=>tapOn(b,()=>{const p=b.dataset.p;S.pk[p.slice(0,3)]=+p[3];Snd.ok(5);save();dotMenu();skills()}))}
// ---------- القايمة: زر واحد بدل الزحمة
// مستوى الصوت: عشر درجات لكل نوع، وزر يسكر الكل
// لغة الكتابة: نحفظ أول، وعقبها اللعبة تفتح باللغة اليديدة
const lngOn=m=>m.querySelectorAll('[data-lang]').forEach(b=>tapOn(b,()=>{const k=b.dataset.lang;if(k===LNG.code)return;if(mode!=='title')save();LNG.set(k)}));
function langs(){const m=modal(`<div class="sheet"><h2>لغة الكتابة</h2>${LNG.row()}<p>الإنجليزي والصيني كتابة بس. الصوت عربي.</p><button class="go" id="kx">ارجع</button></div>`);lngOn(m);tapOn($('kx'),closeModal)}
// اختيار وضع الشاشة، وملء الشاشة إذا الجهاز يسمح
const fullOk=()=>document.fullscreenEnabled&&!!document.documentElement.requestFullscreen,
 scrRow=()=>`<div class="lng two_"><button class="card ${scrM==='l'?'on':''}" data-sc="l">بالعرض</button><button class="card ${scrM==='p'?'on':''}" data-sc="p">بالطول</button></div>`;
function scrOn(m){m.querySelectorAll('[data-sc]').forEach(b=>tapOn(b,()=>{scrM=b.dataset.sc;put_(LK,scrM);window.APP?.orient(scrM);m.querySelectorAll('[data-sc]').forEach(q=>q.classList.toggle('on',q===b));Snd.tap();size();if(mode==='azba')snapCam()}))}
async function fullS(){try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen({navigationUI:'hide'});if(scrM==='l')await screen.orientation?.lock?.('landscape')}}catch(e){}size()}
function screenS(){const m=modal(`<div class="sheet"><h2>الشاشة</h2>${scrRow()}<p>بالعرض أوسع وأحلى للسباق. بالطول تلعبها بإيد وحدة.</p>${fullOk()?'<button class="go sec" id="kf">ملء الشاشة</button>':''}<button class="go" id="kx">ارجع</button></div>`);scrOn(m);if($('kf'))tapOn($('kf'),fullS);tapOn($('kx'),closeModal)}
function volume(){
  const R=[['m','الموسيقى'],['s','المؤثرات والجمهور'],['v','المعلق وصوت يدّوه']];
  const m=modal(`<div class="sheet"><h2>الصوت</h2>${R.map(([k,n])=>`<div class="vl" data-k="${k}"><b>${n}</b><div><button class="card" data-d="-1" aria-label="وطّ ${n}">−</button><div class="vb">${Array.from({length:10},(_,i)=>`<button data-i="${i+1}" aria-label="${n} ${i+1}"></button>`).join('')}</div><button class="card" data-d="1" aria-label="علّ ${n}">+</button></div></div>`).join('')}<div class="vm"><button class="go sec" id="vA"></button><button class="go" id="vX">تم</button></div></div>`);
  const dr=()=>{m.querySelectorAll('.vl').forEach(e=>e.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('on',!Snd.muted&&+b.dataset.i<=Snd.vol(e.dataset.k))));$('vA').textContent=Snd.muted?'شغّل الصوت':'سكّت الكل'};
  const set=(k,v)=>{if(Snd.muted)Snd.toggle();Snd.vol(k,v);dr();if(k==='s')Snd.ok(2);if(k==='v'){Snd.load('vo');Snd.say('good',true)}};
  m.querySelectorAll('.vl').forEach(e=>{const k=e.dataset.k;e.querySelectorAll('[data-d]').forEach(b=>tapOn(b,()=>set(k,Snd.vol(k)+ +b.dataset.d)));e.querySelectorAll('[data-i]').forEach(b=>tapOn(b,()=>set(k,+b.dataset.i)))});
  tapOn($('vA'),()=>{Snd.toggle();dr()});tapOn($('vX'),()=>{closeModal();if(mode==='title')title()});dr()}
function menuOpen(v){const e=$('mnu');if(v&&busy)return;e.hidden=!v;if(v){$('toast').classList.remove('on');busy=true;joyEnd();Snd.tap();}else busy=false}
tapOn($('bMenu'),()=>menuOpen(true));$('mnu').addEventListener('click',()=>menuOpen(false),true);tapOn($('bFolk'),()=>rabaa());tapOn($('bSkill'),()=>skills());
// سر الشبك الفاضي، وأمانات جدّك، والغطاوي، والأحلام
TALK.mesbah={bark:[[0,'السلام عليكم يا ولد الريح'],[c=>c.h>900&&c.h<1080,'العصر في الواحة ما ينباع'],[c=>c.w==='rain','يا الله زد وبارك'],[0,'الفلج يسلم عليك']],
 l:[[0,'هالفلج أقدم من كل اللي تعرفهم. وبعده يمشي بدون ما حد يدزه.'],[0,'النخلة ما تعطيك في أول سنة. ولا الناس.'],[0,'يلست هني يوم كنت أصغر منك. الظل نفسه، بس أنا تغيرت.'],[c=>c.w==='rain','اليوم الفلج بيمتلي. وباجر الفقع بيطلع في البر. تذكر كلامي.'],[c=>c.w==='fog','الضباب يخلي الواحة تنسى إنها في وسط الرمل.'],[c=>c.h<600,'رطب الفير أحلى. الندى يسويه.'],[c=>c.h>1080,'الليل للواحة، والنهار للناس.'],[c=>c.dog,c=>`${c.dog} شرب من الفلج وقال شكراً. أنا سمعته.`],[0,'كنت دلّال قوافل. أعرف كل طوي بين هني والبحر باسمها.'],[0,'اللي يستعيل على الطلع ياكله مر.'],[c=>!c.k&&c.l===1,'وصلني خبر الناموس قبل ما يوصلك إنت.'],[c=>c.k,c=>`يقولون عندك ${c.n}. ييبه يوم يكبر يشرب من هالماي.`]],
 t:[{id:'rih',n:'الريح',p:[['الريح؟ شفتها مرة وحدة. كانت تمشي بروحها في نص الليل، ومحد وراها.','ما خافت مني. وقفت تشرب، وطالعتني، وكملت دربها.'],['سألت جدّك: كيف تخليها طليقة؟ قال: ما أمسكها بحبل. أمسكها بوعد.'],['آخر مرة شفتها كانت رايحة صوب شبك الجيران. وعقبها... ما شفت جدّك يضحك مثل قبل. بس كان ينام مرتاح.']]},{id:'flj',n:'الفلج',p:[['يوم ينقطع الماي، ينزلون الرجال تحت الأرض ويدورون عليه بشمعة.','جدّك نزل مرة، وطلع عقب يومين. وفي إيده ماي ووردة.'],['من يومها وأنا أقول: اللي يصبر في الظلمة، الماي يعرف دربه له.']]}],
 a:[{id:'m1',q:'إذا ضعت في البر، تمشي ولا توقف؟',o:[['أمشي',2,'زين. بس اختار اتجاه واحد ولا تغيره.'],['أوقف وأفكر',3,'ها! هذا جواب اللي رد البيت.']]}]};
const RELICS=[
 ['dalla','دلة مكسورة الخشم','maghas',[560,404],'هذي دلتنا الأولى! طاحت من جدّك يوم سمع إنه بيصير أبو. صب القهوة على ريوله وضحك.'],
 ['ring','خاتم فضة','barr',[210,520],'دوّرته سنة كاملة. قال لي إنه في السوق، وطلع إنه ضيعه وهو يدوّر لي ورد في البر.'],
 ['flute','ناي قصب','barr',[1060,300],'ما كان يعرف يعزف. بس الريح كانت تيي يوم يعزف، فقال الناس إنه ساحر.'],
 ['coin','روبية قديمة','wagan',[640,470],'أول روبية كسبها من المركاض. قال ما بصرفها، لين نصرف منها شي ما ينشرى.'],
 ['knife','مقبض خنجر','barr',[540,880],'نصه عندنا ونصه الثاني عند راعي الشبك الفاضي. كسروه نصين يوم تعاهدوا.'],
 ['bell','جرس مطية','old',[330,600],'...هذا جرس الريح. يوم سمعت صوته آخر مرة كان في نص الليل، ورايح بعيد.'],
 ['tablet','لوح كتابة','waha',[690,590],'علم فيه عيال الجيران يكتبون. الكبير كان خطه حلو. والصغير كان يرسم بوش بس.'],
 ['cup','فنيان بلا إيد','souq',[470,378],'فنيان الضيف الأخير. كل ليلة كان يصب فنيان زيادة، ويقول: يمكن ييي.'],
 ['rope','حبل معقود سبع عقد','barr',[330,640],'كل عقدة موسم. والسابعة ما كملها. وقف وقال: يكفي.'],
 ['photo','صورة باهتة','vets',[330,520],'جدّك، وراعي الشبك، وولدين. شوف كيف الكبير واقف جدام أخوه الصغير. يحميه من المصور!'],
 ['seed','نواة في صرة','waha',[280,300],'نخلة يابها من المدينة. قال بنزرعها يوم يردون أهل الشبك. وما ردوا.'],
 ['key','مفتاح صدي','old',[600,470],'مفتاح شبكهم. كان معلق عدال باب بيتنا ثلاثين سنة. وأنا أتحراه ضاع.']];
const RREW={3:['200 د من يدّوه، وقالت: «كمّل. قلبي يباه.»',()=>{S.money+=200}],6:['زوليتين من سدوها القديم',()=>free('rug',2)],9:['خبرة تربية وتعمير من دفتر جدّك',()=>{gain('tr',60);gain('bd',60)}],12:['1500 د، وورقة ما شافها حد',()=>{S.money+=1500}]};
const LASTL='إذا يمعت هالأشياء كلها، يعني دورت عليّ أكثر من ما دورت على السيف. هذا اللي كنت أباه. البيت مب الجدران والشبوك. البيت حد يترياك، وحد تترياه.';
const RIDD=[['شي كل ما خذت منه كبر؟',['الحفرة','الرمل','الدين']],['له سنون وما يعض؟',['المشط','الحوار الصغير','المنشار']],['يمشي بلا ريول، ويبكي بلا عيون؟',['الغيمة','الفلج','الظل']],['بيت بلا باب ولا دريشة؟',['البيضة','بيت الشعر','الطوي']],['أخضر في الشجر، أسود في السوق، وأحمر في الفنيان؟',['الشاي','القهوة','الهيل']],['أخوين يشوفون كل شي، وما يشوفون بعض؟',['العيون','النجوم','الجيران']],['شي لك، والناس يستخدمونه أكثر منك؟',['اسمك','بيتك','سيارتك']],['يدخل الماي وما يبتل؟',['الظل','السمج','الحبل']],['كل ما عاشت قصرت؟',['الشمعة','النخلة','الناقة']],['يركض وراك في النهار، ويرقد قبلك في الليل؟',['ظلك','السلوقي','حبّوب']],['تشيله بإيد وحدة، وما تقدر تفره بعيد؟',['الريشة','الحجر','الحبل']],['ينكسر وما يطيح، وثاني يطيح وما ينكسر؟',['الفير والليل','الفنيان والدلة','الشبك والحجر']]];
const DREAMS=['حلمت بمطية بيضا تمشي على الرمل، وما تخلي أثر.','حلمت إن التانكي فل نجوم، وحبّوب يغرف منها.','سمعت في نومك صوت جرس بعيد. يوم قمت، ما كان في حد.','حلمت بجدّك يالس عند الضو. ما قال شي. بس وسّع لك مكان.','حلمت إن كل الشبوك مفتوحة، ومحد طلع.','حلمت بولدين يركضون ورا حوار. واحد منهم التفت لك.','حلمت بميدان فاضي، وصوت ناس وايد.','حلمت إن الرمل بحر، والمطايا تعوم فيه.','نمت بدون أحلام. أحياناً هذا أحسن حلم.','حلمت بيدّوه وهي صغيرة، تركض وفي إيدها خيط أحمر.','حلمت إن الأرباب يضحك. قمت وإنت خايف.','حلمت بباب في وسط البر. دقيت عليه، ورد عليك صوتك.'];
// فصول السر: وين، ومتى، وشو يصير. f = اختياراتك
const TALE=[
 {h:'يقولون بالليل تنشاف أشياء من العزبة. اسهر فيها وشوف',auto:1,
  run:async()=>{await say([['bean','شش... شوف هناك. صوب البر.'],['bean','ضو! ضو صغير في شبك الجيران. هالشبك فاضي من ثلاثين سنة.'],['bean','أنا؟ لا لا. أنا بحرس العزبة. من هني. من ورا التانكي.']]);toast('سالفة يديدة: سر الشبك الفاضي',2600)}},
 {h:'ضو يطلع في شبك الجيران بالليل. روح شوفه عقب المغرب',map:'old',at:[338,346],night:1,l:'اقرب',
  run:async f=>{await say([['me','الحوض فل ماي. وماي يديد، بعده بارد.'],['me','والرمل حوله مكنوس. حد يعتني بشبك ما فيه شي.']]);ev.gh=T;const c=await choice('me','تسمع خطوات ورا الخيمة القديمة...',['بمشي ورا الصوت','بوقف وبسكت']);f.a=c;
   if(!c)await say([['me','ركضت ورا الصوت... الخطوات أسرع منك.'],['me','ما تم إلا فانوس مطفي، بعده حار. وعليه نقشة سدو تعرفها.']]);else await say([['me','طلع ريال من ورا الخيمة. مسح على العمود المكسور، جنه يمسح على راس مطية.'],['me','همس بشي ما سمعته، ومشى. وعلى كتفه سدو تعرف نقشته.']]);ev.gh=0;await say([['me','نقشة يدّوه.']])}},
 {h:'النقشة اللي شفتها من شغل يدّوه. اسألها',who:'yaddoh',l:'اسألها',
  run:async f=>{await say([['me','يدّوه... منو كان ساكن في شبك الجيران؟'],['yaddoh','...'],['yaddoh','الخيط انقطع. ثلاثين سنة أغزل، وعمره ما انقطع في إيدي.']]);const c=await choice('yaddoh','خل هالسالفة يا وليدي. مب كل باب ينفتح.',['لازم أعرف','على راحتج يا يدّوه']);f.b=c;
   if(!c){await say([['yaddoh','عنيد مثله. زين، اسمع.'],['yaddoh','كان لهم ولدين. الكبير شل هم البيت، والصغير شل ذنب ما سواه.']])}else{like('yaddoh',6);await say([['yaddoh','...تدري شو؟ جدّك كان يقول نفس الكلمة. على راحتج.'],['yaddoh','كان لهم ولدين. الكبير شل هم البيت، والصغير طلع في ليلة وما رد.']])}
   await say([['yaddoh','السدو سويته له قبل ما يروح. قلت له: عشان تعرف درب البيت.'],['yaddoh','إذا حد شافه، بيكون الشيبة مصبّح في الواحة. ما يفوته حد.']])}},
 {h:'مصبّح في الواحة شاف واحد غريب. روح الواحة في النهار',map:'waha',at:[610,520],day:1,l:'السلام',sp:'p_dheif',
  run:async f=>{await say([['dheif','وعليكم السلام. إنت راعي عزبة الريح.'],['me','وإنت راعي الضو.'],['dheif','...يدّوه بعدها حية؟ الحمدلله.'],['dheif','أبوي كان يقول: الشبك اللي فيه ماي ما يموت. فكل ليلة أحط ماي. وأروح قبل الفير.'],['dheif','يوم طاح أبوي، كنت أنا اللي ناسي الشبك مفتوح ذيك الليلة. نص البوش ضاع بسبتي.'],['dheif','أخوي قال للناس إنه هو. وأنا... شردت. خليته يشل اسمي على كتفه.']]);
   f.c=await choice('dheif','أخوي ما يدري إني رديت. لا تخبره. مب الحين.',['وعد، ما بقول','أخوك له حق يعرف']);await say(f.c?[['dheif','أدري. أدري إن له حق.'],['dheif','بس عطني لين أقدر أحط عيني في عينه.']]:[['dheif','كلمة رجال. مثل كلمة جدّك.'],['dheif','وإذا ضاقت عليك يوم في البر، بتلقاني قريب.']]);S.sy.d=dayN()}},
 {h:'السما ثقيلة فوق البر. حد لازم يشيك على الوادي',map:'barr',at:[760,430],wait:1,l:'الوادي',
  run:async()=>{await say([['me','الأرض تهتز. وصوت ياي من بعيد...'],['dheif','الوادي نازل! في حيران واقفة في نص المجرى!'],['dheif','أنا من صوب، وإنت من صوب. يلا!']]);await flood()}},
 {h:'خلنا نعمر شبك الجيران. يبا خشب 20 وليف 10 وحجر 8',map:'old',at:[460,300],l:'عمّر',need:{wood:20,bush:10,rock:8},
  run:async f=>{busy=true;for(let i=0;i<5;i++){Snd.clank();Snd.hay();for(let k=0;k<12;k++)parts.push({k:'s',x:250+Math.random()*430,y:250+Math.random()*20,vx:Math.random()*60-30,vy:-20,l:.8,z:4});await wait(320)}S.oldB=1;oldFix();unstick();flash();Snd.win();gain('bd',40);busy=false;await say([['dheif','...'],['dheif','آخر مرة شفت هالشبك واقف كنت أطول من الحوض بشبر.'],['bean','أنا بنيت الصوب اليسار. لا تتساند عليه الحين.'],['dheif','باجي شي واحد. وهذا ما ينبني بالخشب.']])}},
 {h:'الأخوين. بس كل شي في وقته: لازم الأرباب يقول اللي عنده أول',map:'old',at:[460,380],night:1,wait:1,cond:()=>S.letters>6||S.season>1,l:'ادخل',sp:'arbab',
  run:async f=>{await say([['arbab','منو اللي عمر هالشبك؟ ومنو حط فيه ماي؟'],['arbab','كنت أمر من هني كل سنة. وأقول: باجر بشيله من الخريطة. وما أقدر.']]);ev.br=1;
   await say(f.c?[['arbab','قلت لي إن له حق يعرف... لا، ما قلتها. بس عينك قالتها من أسابيع.']]:[['arbab','كنت تدري. وسكتّ. ليش؟'],['me','لأني وعدت.'],['arbab','...جدّك كان بيسوي نفس الشي.']]);
   await say([['dheif','السلام عليك يا خوي.'],['arbab','...'],['dheif','أنا اللي نسيت الشبك مفتوح. ثلاثين سنة وأنا أبا أقولها.'],['arbab','أدري.'],['dheif','تدري؟'],['arbab','كنت صاحي. شفتك تنساه. وقلت أنا، عشان يزعلون مني أنا. إنت كنت صغير.'],['arbab','ما زعلت لأنك نسيت الشبك. زعلت لأنك نسيت الدرب.']]);
   const c=await choice('me','الاثنين ساكتين. والضو قربت تنطفي.',['حط خشبة في الضو','خلهم بروحهم']);f.g=c;await say(c?[['me','مشيت بهدوء. وعند الدرب سمعت صوت ما سمعته قبل.'],['me','الأرباب يضحك.']]:[['me','حطيت خشبة، وصبيت ثلاث فناييل.'],['arbab','القهوة... زينة.'],['dheif','تبكي؟'],['arbab','غبار.']]);
   S.debt=Math.max(0,S.debt-1500);like('arbab',30);free('lantern',3);flash();Snd.win();hearts(12,460,330);
   if(S.herd.length<CAP()-1){const n=freeNames('f')[0];addCam({coat:'musaihan',name:n,sex:'f',sp:7.8,st:7.8,calf:true,ready:S.season+1});await say([['arbab',`هذي ${n}. آخر وحدة من عيال الريح عندنا. كانت أمانة، والحين ردت.`],['arbab','ومن الدين، شل 1500. وهذي مب مجاملة. هذا حساب.']])}else await say([['arbab','ومن الدين، شل 1500. وهذي مب مجاملة. هذا حساب.']]);
   await say([['yaddoh','شفت ضوين في شبك الجيران الليلة. ضوين.'],['yaddoh','الحين أقدر أكمل السدو اللي وقفت فيه من ثلاثين سنة.']])}},
 {h:'خلصت السالفة. الشبك الفاضي ما عاد فاضي',end:1}];
Object.assign(NEWS,{relic:{yaddoh:[n=>`${n}! كنت أتحرى الرمل خذه حق عمره.`,n=>`حطيت ${n} عدال فراشي. نمت زين.`],bean:[n=>`${n}؟ دورت عليها سنين! كنت واقف فوقها.`]},flood:{yaddoh:[()=>'سمعت عن الوادي. عمرك لا تركض صوب الماي مرة ثانية. ...وأنا فخورة فيك.'],khalfan:[()=>'الحيران اللي طلعتهم من الوادي، واحد منهم من حلالي. دين في رقبتي.'],mesbah:[()=>'الوادي ما ينزل إلا إذا حد يحتاج درس. منو كان يحتاجه؟']},ride:{mesbah:[()=>'شفتك راكب في البر. جلستك مثل جلسة جدّك، بس ظهرك أحسن.']}});
// ---------- العالم المفتوح: تمشي وين ما تبا، وكل مكان فيه شي
Object.assign(PLACE,{hara:{n:'حارة العزب',spots:[]},barr:{n:'البر',spots:[]},waha:{n:'الواحة',spots:[]},old:{n:'شبك الجيران',spots:[]},khal:{n:'عزبة خلفان',spots:[]}});
const EX={
 azba:[['e',470,710,'hara',[36,502]]],
 hara:[['w',420,580,'azba',[926,640]],['n',500,660,'souq',[40,376]],['s',380,900,'barr',[600,96]]],
 souq:[['w',306,392,'hara',[600,100]]],
 barr:[['n',420,780,'hara',[620,900]],['e',420,680,'maghas',[36,694]],['w',500,800,'waha',[822,524]],['s',300,580,'old',[430,96]]],
 maghas:[['w',630,900,'barr',[1240,536]],['e',638,716,'khal',[36,480]]],
 khal:[['w',400,560,'maghas',[944,686]]],
 waha:[['e',380,660,'barr',[40,640]]],
 old:[['n',300,560,'barr',[430,960]]]};
const SGN={barr:0,waha:1,azba:2,maghas:3,old:4,hara:5,khal:6,souq:7},SGP={azba:[[930,478]],hara:[[46,466],[486,150],[720,890]],souq:[[52,388]],barr:[[770,120],[1214,470],[60,560],[560,944]],maghas:[[34,630],[948,640]],khal:[[40,440]],waha:[[800,460]],old:[[540,130]]};
const edgeP=x=>{const W=WORLD[S.map],m=(x[1]+x[2])/2;return x[0]==='e'?[W.w-26,m]:x[0]==='w'?[26,m]:x[0]==='n'?[m,W.top+16]:[m,W.h-24]};
// وين الباب اللي يوديني هناك
function toward(m){if(S.map===m)return null;const Q=[[S.map,null]],seen=new Set([S.map]);for(const[a,f]of Q)for(const x of EX[a]||[]){if(seen.has(x[3])||(S.kid||S.brk)&&x[3]==='azba')continue;seen.add(x[3]);const n=f||x;if(x[3]===m)return edgeP(n);Q.push([x[3],n])}
  if(TRUCK[S.map])return TRUCK[S.map];return toward(S.kid||S.brk?'khal':'azba')}
const homeM=()=>S.kid||S.brk?'maghas':'azba',QI=id=>QUESTS.findIndex(q=>q.id===id);
function aim(){const Q=hudQ();if(!Q||Q.hide)return null;const id=Q.id,tm=id==='med'?null:Q.m||(S.kid||S.brk?'maghas':id==='farm'&&S.map!=='azba'?'maghas':(id==='fetch'||id==='market')&&!wild()?null:'azba');if(tm&&tm!==S.map)return toward(tm);return typeof Q.at==='function'?Q.at():Q.at}
function hudQ(){const t=S.fol==='sy'&&syOpen()&&tl();if(ev.tf)return tfQ();if(ev.hr)return{id:'hr',m:'barr',any:1,h:80,q:`سباق بني حوف ${ev.hr.i}/${HR.length} · هو ${ev.hr.k}/${HR.length}`,at:HR[Math.min(ev.hr.i,HR.length-1)]};if(ev.med)return MEDQ;if(ev.fl)return{id:'fl',m:'barr',any:1,q:`طلّع الحيران من الوادي! ${ev.fl.C.filter(c=>c.ok).length}/${ev.fl.C.length} · ${Math.max(0,Math.ceil(ev.fl.t))}`,at:()=>{const c=ev.fl.C.filter(c=>!c.ok).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];return c?[c.x,c.y]:[S.x,S.y]}};
  if(ev.sc){const q=ev.sc;return{id:'sc',m:S.map,any:1,h:40,hide:q.k==='ward'?q.ph!==1:!q.to||q.k==='find',q:q.ph===1?'شب النار قبل ما يرد':RULE[q.k],at:()=>q.ph===1?q.f:q.to||[S.x,S.y]}}
  if(ev.gt)return{id:'gt',m:ev.gt.m,any:1,h:34,q:`${ev.gt.q||'لم العذوق'} ${ev.gt.k}/${ev.gt.P.length} · ${Math.max(0,Math.ceil(ev.gt.t))}`,at:()=>{const c=ev.gt.P.filter(c=>!c.ok).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];return c?[c.x,c.y]:[S.x,S.y]}};
  if(ev.ds)return{id:'ds',m:'hara',any:1,q:`سباق ريول ${ev.ds.i}/${DASH.length} · ${ev.ds.t.toFixed(1)}`,at:DASH[ev.ds.i]};if(ev.lj)return{id:'lj',m:'hara',any:1,h:96,q:'راقب مشي مطايا سهيل، ووقف عند اللي تعرج',at:[305,330]};
  if(ev.wj)return{id:'wj',m:'khal',any:1,q:S.carry==='w'?'صب الماي في حوض خلفان':`عب الماي من تانكي خلفان ${ev.wj.n}/2`,at:S.carry==='w'?[417,236]:[300,246]};
  if(S.fol==='ks')return{id:'ks',any:1,m:'hara',h:96,q:'مر على كشك «سدو دون» في حارة العزب',at:()=>kskAt};
  if(S.fol==='st')return{id:'st',any:1,m:'hara',h:112,q:'روح المسرح في حارة العزب',at:()=>stgAt};
  const sk=sFol();if(sk){const t=sT(sk);return{id:'ss',any:1,m:sMap(t),h:t.who||t.sp?80:34,q:t.h+(t.pts?` ${sF(sk).p||0}/${t.pts.length}`:''),at:()=>sPos(sk)}}
  if(S.fine&&!S.kid&&!S.brk&&quest()==='drive'&&S.fol!=='free'&&!t)return{id:'ban',m:'azba',any:1,h:100,q:`موقوف عن المركاض. المخالفة ${S.fine} د`,at:()=>TRUCK.azba};
  if(t)return{id:'sy',any:1,m:t.who?homeM():t.map,h:80,q:t.h,at:t.who?()=>nPos(t.who):t.at};if(S.fol==='free')return{id:'free',hide:1,q:'تمشى على راحتك. اضغط هني إذا تبا شغل'};return curQ()}
let xT=0;
function stepExit(){if(busy||T<xT||ED)return;const W=WORLD[S.map];for(const x of EX[S.map]||[]){const a=x[0]==='e'||x[0]==='w'?S.y:S.x,o={e:S.x>W.w-18&&pl.vx>8,w:S.x<18&&pl.vx<-8,n:S.y<W.top+5&&pl.vy<-8,s:S.y>W.h-12&&pl.vy>8}[x[0]];if(!o||a<x[1]||a>x[2])continue;xT=T+1.6;
    const no=ev.sc?'مب الحين. كمل اللي بديته':S.lead?`${S.name} وياك. ${S.kid?mf('رده مكانه أول','ردها مكانها أول'):'ردها الشبك أول'}`:ev.tf?'الحرامية في العزبة!':ev.hr?'كمل السباق أول!':ev.fl?'الحيران في الوادي!':S.kid&&S.map==='maghas'&&stp()[0]==='storm'?'الغبار ياي! مب وقت الطلعة':x[3]==='azba'&&S.kid?mf('بوابة حمران مقفلة. بتفتحها يوم يكبر حوارك','بوابة حمران مقفلة. بتفتحها يوم تكبر حوارتك'):x[3]==='karin'&&!kL()?'درب الكرين يفتح يوم تدخل أول ثلاثة في مركاض':x[3]==='azba'&&S.brk?'فترة راحة. حمران تفتح الموسم الياي':quest()==='storm'&&S.map==='azba'?'لم أغراضك قبل الغبار!':'';
    if(no){Snd.bad();toast(no,1900);S.x+=x[0]==='e'?-16:x[0]==='w'?16:0;S.y+=x[0]==='s'?-16:x[0]==='n'?16:0;pl.vx=pl.vy=0;return}goMap(x[3],x[4]);return}}
async function goMap(to,p){busy=true;const j=joy;const f=$('fade');f.textContent='';if(calm){f.style.opacity=1;await wait(190)}else await iris(0,200);S.map=to;S.carry='';ev.ds=ev.lj=ev.wj=null;[S.x,S.y]=p;if(!wild())S.ride=0;reach(to);unstick();snapCam();parts=[];show('azba');hud();save();if(calm){f.style.opacity=0;await wait(170)}else await iris(1,220);busy=false;joy=j&&joy===j?j:joy;
  toast(PLACE[to].n,1300);if(!S.seen)S.seen=[];if(!S.seen.includes(to)&&HELLO[to]){S.seen.push(to);save();await wait(250);if(!busy)await say(HELLO[to])}}
function reach(to){if(to==='old')oldFix();if(to==='maghas'){setFm();refarm();const D=finishWip();if(D)setTimeout(()=>{flash();Feel.hit('medium');Snd.win();toast(`زهب: ${D}`,2600)},1500);if(!S.kid&&S.fm.w!==abs()){S.fm.w=abs();if(ALLB.some(g=>!built(g)))litter(12)}if(pend().includes('farm'))focusQ('farm')}LIV.m='';forage()}
Object.assign(HELLO,{hara:[['me','حارة العزب. سهيل يسار، والصواريخ في النص، وعزبة الأرباب آخر الدرب.'],['me','كل باب هني وراه سالفة. خلني أسلم عليهم.']],barr:[['me','البر. من هني تروح وين ما تبا: ماغص شرق، الواحة غرب، وشبك الجيران جنوب.'],['me','في شي يلمع في الرمل... يبا له حفر.']],waha:[['me','ماي وظل وسط الرمل كله. وفي شيبة يالس عند العريش.']],old:[['me','شبك الجيران. فاضي من قبل ما أنولد.']],khal:[['me','عزبة خلفان. زرع أخضر وبوش شبعانة. وسيارته توصل أي مكان.']]});
// ---------- ترتيب الشغل على كيفك
const BARR=['say','birth','storm','seek','wean','go','sleep'],canDo=s=>s[0]==='cow'||s[0]==='need'&&s[1]==='water'?built('tank'):s[0]==='yad'||s[0]==='beat'&&!s[1]?built('fire')||wip('fire'):true;
const freeN=()=>{const s=stp();return!stepping&&!S.lead&&!S.carry&&!BARR.includes(s[0])&&(!S.fm.n||s[0]==='clean')};
function blockK(){if(!S.kid||!S.fm||!freeN())return[];const f=S.fm,L=LIFE[f.day],o=[];for(let j=f.st+1;j<L.length;j++){const s=L[f.ord?.[j]??j];if(BARR.includes(s[0]))break;if(canDo(s)&&!(s[0]==='build'&&(built(s[1])||wip(s[1]))))o.push(j)}return o}
function swapK(j){const f=S.fm,L=LIFE[f.day];f.ord=f.ord||L.map((_,i)=>i);f.nn=f.nn||{};f.nn[f.ord[f.st]]=f.n;[f.ord[f.st],f.ord[j]]=[f.ord[j],f.ord[f.st]];f.n=f.nn[f.ord[f.st]]||0}
function altK(){for(const j of blockK()){const s=LIFE[S.fm.day][S.fm.ord?.[j]??j];if(s[0]==='clean'||s[0]==='gather'||['hens','beat','athr'].includes(s[0])||s[0]==='need'&&['hide','play','name'].includes(s[1]))continue;const f=S.fm,o=f.ord&&[...f.ord],n=f.n,nn=f.nn&&{...f.nn};swapK(j);const a=lifeCore();f.ord=o;f.n=n;f.nn=nn;if(a)return[a[0],()=>{swapK(j);prepK();hud();lifeCore()?.[1]()}]}return null}
const EVQ=['lost','storm','fetch'],CH=['check','water','farm','market','feed','train'];
function pend(){if(S.kid||S.brk||!S.quest||S.quest>=QI('drive')||EVQ.includes(quest()))return[];return CH.filter(id=>id!==quest()&&!(S.dn||[]).includes(id)&&(id==='market'?stock()<3&&plan().includes('feed')&&!S.fed:inPlan(id)))}
function focusQ(id){if(quest()===id)return;S.quest=QI(id);S.flag=0;S.fol='';begin();hud();save()}
const LN={check:'افحص المطية',water:'سق المطية',farm:'مر على ماغص',market:'اشتر علف',feed:'علّف المطية',train:'التضمير',drive:'المركاض'};
const kName=s=>{const k=s[0];return k==='clean'?'شل الخردة':k==='build'?`ابن ${BLD[s[1]].n}`:k==='cow'?'سق السحابة':k==='yad'?'سوالف يدّوه':k==='hens'?'امسك الديايات':k==='beat'?'الشلة':k==='athr'?'الأثر الغريب':k==='gather'?'يمّع الفراش':k==='meet'?`سلّم على ${FOLK[s[1]].n}`:k==='need'?{milk:'رضاعة',play:'لعب',clean:'نظف الوبر',eat:'أول علف',water:'ماي',lead:'مشي بالخطام',run:'ركضة',name:mf('علمه اسمه','علمها اسمها'),hide:'غميضة'}[s[1]]:''};
function planner(){if(busy)return;Snd.tap();const R=[],add=(t,d,f,on,ok)=>R.push([t,d,f,on,ok]),q=curQ(),main=S.fol!=='sy'&&S.fol!=='free'&&S.fol!=='ks'&&S.fol!=='st'&&!sFol();
  if(q)add(q.id==='life'?(typeof q.q==='function'?q.q():q.q):LN[q.id]||(typeof q.q==='function'?q.q():q.q),'',()=>{S.fol=''},main);
  for(const j of blockK()){const s=LIFE[S.fm.day][S.fm.ord?.[j]??j];add(kName(s),'',()=>{S.fol='';swapK(j);prepK()},0)}
  for(const id of pend())add(LN[id],id==='farm'?'الباعر يترونك':id==='market'?'العلف قرب يخلص':'',()=>focusQ(id),0);
  if(!S.kid&&!S.brk&&S.quest&&S.quest<QI('drive')&&!EVQ.includes(quest()))add('المركاض','تقدر تركض الحين، والباجي يفوتك',()=>{S.fol='';early()},0);
  if(S.fine)add(`ادفع المخالفة · باجي ${S.fine} د`,'ما تركض لين تخلصها. تقدر تدفع على دفعات',()=>payFine(),0);
  if(syOpen())add('سر الشبك الفاضي',tl().h,()=>{S.fol='sy'},S.fol==='sy');
  for(const k of sKeys)if(sOpen(k)&&(sF(k).i||sF(k).go||wild()||!S.kid||S.fm.day>5))add(`${SIDE[k].n} · ${SIDE[k].w}`,`${sT(k).h} · الفصل ${sF(k).i+1} من ${SIDE[k].ch.length}`,()=>{S.fol='ss:'+k},sFol()===k);
  if((S.seen||[]).includes('hara'))add('كشك «سدو دون»','قهوة، وكلمة الأسبوع',()=>{S.fol='ks'},S.fol==='ks');
  if((S.seen||[]).includes('hara'))add('مسرح الحارة',shwNew()?`عرض يديد: ${WHO[shwNew()][0]}`:'عروض الشخصيات',()=>{S.fol='st'},S.fol==='st');
  add('تمشى بروحك','بدون سهم ولا شغل',()=>{S.fol='free'},S.fol==='free');
  const D=S.kid?LIFE[S.fm.day].slice(0,0).concat((S.fm.ord||LIFE[S.fm.day].map((_,i)=>i)).slice(0,S.fm.st).map(i=>LIFE[S.fm.day][i])).map(kName).filter(Boolean):CH.filter(id=>(S.dn||[]).includes(id)).map(id=>LN[id]);
  const m=modal(`<div class="sheet"><h2>شو تبا تسوي؟</h2><p>اختار اللي يعيبك، بأي ترتيب.</p><div class="cards">${R.map((r,i)=>`<button class="card ${r[3]?'sel':''}" data-r="${i}">${r[0]}${r[1]?`<small>${r[1]}</small>`:''}</button>`).join('')}</div>${D.length?`<p class="tick" style="margin:12px 0 0">خلصت: ${D.join('، ')}</p>`:''}<button class="go sec" id="kx">ارجع</button></div>`);
  tapOn($('kx'),closeModal);m.querySelectorAll('[data-r]').forEach(b=>tapOn(b,()=>{closeModal();R[b.dataset.r][2]();Snd.ok(1);hud();save()}))}
$('quest').addEventListener('click',planner);
async function early(){const n=pend().length+1,c=await ask('bean',`باجي ${n===1?'شغلة ما خلصت':'شغل ما خلص'}. نركض الحين؟ ${S.fed?'':'وهي ما كلت، بتدخل الميدان أضعف.'}`,'يلا المركاض','بخلص شغلي');if(c===0){S.quest=QI('drive');S.flag=0;S.clock=Math.max(S.clock,890);hud();save();toast('اركب السيارة',1500)}}
// ---------- النوم: متى ما تبا
function rest(){const kid=S.kid,h=S.clock,O=[],und=kid&&stp()[0]!=='sleep',az=S.map==='azba',nap=async(t,m)=>{const d=await fade(t,500);S.en=100;S.clock=m;hud();save();await d();busy=false};
  if(kid&&stp()[0]==='storm'){toast('الغبار ياي! مب وقت النوم');return}
  if(kid)O.push(['نام لين الصبح',und?'اللي ما خلص يكمل باجر، ما يضيع شي':'يوم يديد يترياك',()=>bed()]);
  if(az&&!S.brk&&S.quest<=QI('drive')&&S.quest>0&&!EVQ.includes(quest()))O.push(['خلص الأسبوع بدون مركاض','ما تاخذ نقاط ولا جايزة، بس ترتاح',()=>{S.last=0;for(const c of team())c.tired=Math.max(0,c.tired-60);sleep()}]);
  const cap=kid?1290:S.quest<QI('drive')?885:S.quest===QI('drive')?925:1290;
  if(h<cap-60)O.push(['غفوة','ترد طاقتك كلها',()=>nap('غفوة...',Math.min(cap,h+90))]);else O.push(['ارتاح شوي','ترد طاقتك كلها',()=>nap('...',h)]);
  if(kid&&h<1080)O.push(['لين المغرب','في الليل تطلع أشياء ما تشوفها في النهار',()=>nap('غابت الشمس',1135)]);
  const m=modal(`<div class="sheet"><h2>بيت الشعر</h2><div class="cards">${O.map((o,i)=>`<button class="card" data-r="${i}">${o[0]}<small>${o[1]}</small></button>`).join('')}</div><button class="go sec" id="kx">مب الحين</button></div>`);tapOn($('kx'),closeModal);m.querySelectorAll('[data-r]').forEach(b=>tapOn(b,()=>{closeModal();O[b.dataset.r][2]()}))}
const bedAct=()=>S.carry||S.lead?null:S.map==='azba'?S.quest>0&&near2(150,186,58)?['ارتاح',rest]:null:S.map==='maghas'&&near2(...AT('tent'),70)?['ارتاح',rest]:null;
// ---------- شو في الدرب: حطب وفقع ورطب، يتبدل كل يوم
let FR=[];const FT={hatab:['حطب',()=>{S.fm.res.wood+=3;return'+3 خشب'}],hash:['ليف',()=>{S.fm.res.bush+=3;return'+3 ليف'}],rutab:['رطب',()=>{inv({date:1});return'رطب! زاد عندك التمر'}],asal:['عسل سمر',()=>{inv({honey:1});return'عسل سمر! بو نواف وراشد يحبونه'}],fag:['فقع',()=>{const n=50+Math.floor(Math.random()*5)*10;S.money+=n;Snd.coin();return`فقع! سوى لك ${n} د`}]};
function forage(){FR=[];if(!wild())return;const D=dayN(),R=rng(D*131+S.map.charCodeAt(0)*17+S.map.length),W=WORLD[S.map],n={barr:9,waha:6,old:3,khal:3,hara:5,quaa:5,ain:6}[S.map],K={barr:['hatab','hatab','hash','asal'],waha:['rutab','rutab','hash','hatab'],old:['hatab','hash'],khal:['hash','rutab'],hara:['hatab','hash'],quaa:['hatab','hash','fag'],ain:['rutab','rutab','hash']}[S.map],wet=['rain','fog'].includes(sky_());if(!S.fg||S.fg.d!==D)S.fg={d:D,k:[]};
  for(let i=0;i<n;i++)for(let t=0;t<12;t++){const x=Math.round(50+R()*(W.w-100)),y=Math.round(W.top+50+R()*(W.h-W.top-90)),k=S.map==='barr'&&(wet||R()<.2)&&R()<.6?'fag':K[Math.floor(R()*K.length)];if(hit(x,y)||WORLD[S.map].solid.some(r=>x>r[0]-26&&x<r[0]+r[2]+26&&y>r[1]-20&&y<r[1]+r[3]+26))continue;const key=S.map+i;if(!S.fg.k.includes(key))FR.push({x,y,k,key});break}}
function forAct(){const o=FR.find(o=>near2(o.x,o.y,40));return o?['خذه',()=>{FR.splice(FR.indexOf(o),1);S.fg.k.push(o.key);fxAdd('pick',o.x,o.y+6);Snd.hay();for(let i=0;i<8;i++)parts.push({k:'c',x:o.x,y:o.y-8,vx:Math.random()*60-30,vy:-40*Math.random(),l:.6,c:'#d8b46a'});toast(FT[o.k][1](),1200);Snd.ok(2);hud();save()}]:null}
const relAt=()=>RELICS.find(r=>r[2]===S.map&&!(S.rl||[]).includes(r[0])&&near2(...r[3],44)&&!(r[2]==='maghas'&&S.kid&&S.fm.day<3));
function relAct(){const r=relAt();return r?['احفر',()=>dig(r)]:null}
async function dig(r){busy=true;joyEnd();for(let i=0;i<4;i++){Snd.hay();if(i%2===0)fxAdd('land',r[3][0],r[3][1]);for(let k=0;k<9;k++)parts.push({k:'c',x:r[3][0]+Math.random()*20-10,y:r[3][1]-4,vx:Math.random()*80-40,vy:-70*Math.random(),l:.6,c:k%2?'#d8a970':'#b98a58',z:3});await wait(260)}
  busy=false;S.rl=[...(S.rl||[]),r[0]];fxAdd('pick',r[3][0],r[3][1]);const n=S.rl.length,w=RREW[n];if(w)w[1]();gain('bd',4);news('relic',r[1]);Snd.win();flash();save();hud();
  const m=modal(`<div class="sheet paper"><small>من أمانات جدّك · ${n} من ${RELICS.length}</small><h2>${r[1]}</h2><p>«${r[4]}»</p>${w?`<p><b>${w[0]}</b></p>`:''}${n===RELICS.length?`<p>${LASTL}</p>`:''}<button class="go" id="kx">حطه في الدفتر</button></div>`);tapOn($('kx'),closeModal)}
// ---------- أهل الأماكن
Object.assign(CORE,{rocket:{n:'راعي الصواريخ',w:'خصمك في الميدان، وجارك في الحارة',like:['conc','iron'],perk:['يعترف إن مطيتك زينة','10 حديد من ورشته','كيسين علف سباق'],give:[()=>0,()=>S.fm.res.iron+=10,()=>inv({conc:6})]},mesbah:{n:'مصبّح',w:'حارس فلج الواحة',like:['honey','date'],perk:['6 تمر من نخل الواحة','خبرة تربية من أيام القوافل','نخلتين حق عزبتك'],give:[()=>inv({date:6}),()=>gain('tr',50),()=>free('palm1',2)]}});
for(const k of['rocket','mesbah'])FOLK[k]={T:[],help:null,hi:[],m:'',core:1,...CORE[k]};
TALK.rocket={bark:[[0,'لا تلمس السيارة!'],[c=>c.l===1&&!c.k,'مرة وحدة. مرة وحدة بس!'],[0,'صاروخ واحد. اثنين. ثلاثة...']],
 l:[[c=>c.k,'سمعت عندك حوار. خله ياكل زين، أبا خصم يستاهل.'],[c=>c.k,'السحابة؟ أعرفها. أبوي كان يقول لا تسابق حلالها.'],[c=>!c.k&&c.l===1,'فزت؟ زين. لا تتعود.'],[c=>!c.k&&c.l>3,'شفت مركزك. ما ضحكت. يعني... ضحكت شوي.'],[0,'مطاياي أسماؤها كلها صواريخ. أسرع وحدة ما سميتها بعدني.'],[0,'الناس تتحرى إني ما أخاف. ليلة المركاض ما أنام.'],[0,'أبوي كان يغسل المطية بإيده. أنا عندي ثلاث عمال. وبعدها تحبه هو أكثر.'],[c=>c.w==='rain','المطر يخرب الميدان. ويصلح كل شي ثاني.'],[c=>c.v>1,'لو ما كنت خصمي، كنت أحسن ربيع.'],[c=>c.h>1080,'بالليل أيلس أسمع صوت أكلهن. لا تخبر حد.'],[0,'تبا تعرف سري؟ أنا بعد ما أعرفه.']],
 t:[{id:'rk1',n:'أبوه',p:[['أبوي وجدّك كانوا يتسابقون كل موسم. خمس مرات فاز جدّك، وخمس أبوي.','المرة 11 ما ركضوها. أبوي مرض.'],['جدّك ياب له مطيته لين باب المستشفى. ومشى وياها جدام الدريشة.','أبوي قال: خلاص، هو فاز. وضحك. وآخر ضحكة كانت هذيك.'],['عشان جذي أبا أغلبك. مب عشان الفوز. عشان ينكتب المركاض 11.']]}],
 a:[{id:'r1',q:'لو خسرت وإنت أحسن مني، شو بتقول؟',o:[['أبارك لك',3,'...ما توقعت. ولا عرفت شو أرد.'],['أعيد السباق',2,'هذا كلام راعي ناموس!']]}]};
Object.assign(QUIET,{rocket:['يلمع بابه، ويطالعك من طرف عينه.','يعد مطاياه وما يبا يغلط.'],mesbah:['مغمض عيونه، ويسمع الماي.','يرسم على الرمل درب ما تعرفه.']});
for(const[i,L]of[['السلام عليكم','الجو زين اليوم','ياي من السوق، زحمة!'],['حياك الله','شفت بوش في البر، ما شاء الله','وين رايح؟'],['الله بالخير','يقولون في فقع عقب المطر','تعبت من المشي!']].entries())TALK['wk'+i]={l:[],bark:L.map(t=>[0,t])};
const jbOk=k=>(S.jb||{})[k]!==per(),jbDo=k=>{S.jb={...(S.jb||{}),[k]:per()}},busyJ=(k,id)=>jbOk(k)?0:(say([[id,'خلصنا اليوم. تعال مرة ثانية.']]),1);
const QZ=[['العصر، والمطية عطشانة والمركاض عقب ساعة. شو تسوي؟',['أسقيها شوي شوي','أخليها عطشانة','سطل كامل مرة وحدة'],0],['مطيتك تعرج. أول شي؟',['أرفع خفها وأشوفه','أركضها لين يروح','أزيد علفها'],0],['الشعير الوايد يسوي شو؟',['يحمّض الكرش','يطوّل الوبر','يزيد النوم'],0],['نفَسها نزل في نص الميدان؟',['أهدّها لين ترد','أضربها','أزقر أسرع'],0],['الحوار توه مولود. أهم شي؟',['حليب أمه','خطام','تصوير'],0],['متى أحسن وقت للتضمير؟',['الفير','الظهر','عقب العشا'],0]];
async function quiz(){if(busyJ('ar','arbab'))return;jbDo('ar');const R=rng(dayN()*7+3),q=QZ[Math.floor(R()*QZ.length)],o=[0,1,2].sort(()=>R()-.5),c=await choice('arbab',q[0],o.map(i=>q[1][i]));if(o[c]===q[2]){Snd.ok(5);like('arbab',4);if(S.debt>0){S.debt=Math.max(0,S.debt-100);await say([['arbab','مقبول. شلت 100 د من الدين.']]);if(!S.debt)await cleared()}else{S.money+=100;await say([['arbab','مقبول. هذي 100 د.']])}}else{Snd.stamp?.();await say([['arbab',`مرفوض. الجواب: ${q[1][q[2]]}.`]])}hud();save()}
async function riddle(){if(busyJ('rd','mesbah'))return;jbDo('rd');const i=(S.rdn=(S.rdn||0)+1)-1,q=RIDD[i%RIDD.length],R=rng(i*31+dayN()),o=[0,1,2].sort(()=>R()-.5),c=await choice('mesbah',q[0],o.map(j=>q[1][j]));if(!o[c]){Snd.ok(5);inv({date:2});like('mesbah',5);if(i%4===3)inv({honey:1});await say([['mesbah',i%4===3?'صح! وهذا عسل من سمرة ما يعرف مكانها إلا أنا.':'صح! خذ هالرطب. تعال باجر، عندي أصعب.']])}else await say([['mesbah',`لا. ${q[1][0]}! فكر فيها وإنت ماشي.`]]);hud();save()}
const DASH=[[1000,504],[1300,560],[1060,610],[650,600],[830,452]];
async function dash(){if(!jbOk('ds')){busyJ('ds','rocket');return}await say([['rocket',S.ds?`رقمك ${S.ds.toFixed(1)} ثانية. أقدر أسويه وأنا نايم.`:'سباق ريول؟ خمس أعلام، وأبا أقل من 13 ثانية.']]);S.ride=0;[S.x,S.y]=[830,470];pl.vx=pl.vy=0;busy=true;for(const n of['3','2','1']){toast(n,420);Snd.tap();await wait(480)}busy=false;Snd.horn?.();ev.ds={i:0,t:0}}
function stepDash(dt){const d=ev.ds;if(!d||busy)return;d.t+=dt;const p=DASH[d.i];if(Math.hypot(S.x-p[0],S.y-p[1])<42){d.i++;fxAdd('pick',p[0],p[1]);Snd.ok(d.i);for(let i=0;i<8;i++)parts.push({k:'c',x:p[0],y:p[1]-40,vx:Math.random()*80-40,vy:-60*Math.random(),l:.7})}if(d.i>=DASH.length||d.t>30){const t=d.t,w=t<13,b=w&&(!S.ds||t<S.ds);ev.ds=null;jbDo('ds');if(b)S.ds=t;if(w){S.money+=b?150:100;Snd.win();like('rocket',5);hearts(6,S.x,S.y-40)}else Snd.bad();save();say([['rocket',w?(b?`${t.toFixed(1)}؟! الساعة خربانة. خذ 150 د.`:`${t.toFixed(1)}. زين، 100 د. بس رقمك القديم أحسن.`):`${t.toFixed(1)} ثانية. حتى التيس أسرع. تعال مرة ثانية.`]])}}
async function limp(){if(busyJ('lj','suhail'))return;await say([['suhail','وحدة من مطاياي مشيتها ما تعيبني. بس أي وحدة؟'],['suhail','لا تطالع الراس. طالع الخف وهي تمشي. ووقف عندها.']]);LIV.H.filter(h=>h.g===0).forEach(h=>h.bad=0);const L=LIV.H.filter(h=>h.g===0&&h.k!=='k_');pick(L).bad=1;ev.lj={n:0}}
async function limpAt(h){if(h.bad){ev.lj=null;h.bad=0;jbDo('lj');S.money+=150;gain('tr',8);like('suhail',6);Snd.win();hearts(8,h.x,h.y-60);save();hud();await say([['suhail','هي هذي! وشوف، حصاة صغيرة. عينك عين مضمر. خذ 150 د.']])}else{ev.lj.n++;Snd.bad();if(ev.lj.n>2){ev.lj=null;jbDo('lj');for(const q of LIV.H)q.bad=0;await say([['suhail','لا، مب هذي. ما عليه، العين تتعلم. تعال مرة ثانية.']])}else toast('هذي سليمة. راقب زين',1300)}}
async function waterJ(){if(busyJ('wj','khalfan'))return;await say([['khalfan','العامل ما يا اليوم، والبوش عطشانة. تعاوني؟ سطلين بس من التانكي للحوض.']]);ev.wj={n:0}}
async function waterD(){S.carry='';Snd.slosh();fxAdd('splash',417,212);for(let i=0;i<14;i++)parts.push({k:'w',x:417+Math.random()*30-15,y:206,vx:Math.random()*60-30,vy:-30*Math.random(),l:.4});if(++ev.wj.n>1){ev.wj=null;jbDo('wj');inv({milk:2});S.fm.res.bush+=4;like('khalfan',6);gain('tr',6);save();hud();await say([['khalfan','ما قصرت يا جار. هذا حليب من عندها، وليف زيادة.']])}else hud()}
const WST={hara:()=>[['suhail',330,440,()=>meet('suhail',limp,'عندك شغل؟')],['rocket',870,440,()=>meet('rocket',dash,'سباق ريول')],...(S.brk===1?[]:[['arbab',1330,446,()=>meet('arbab',quiz,'اختبرني')]])],khal:()=>[['khalfan',190,340,()=>meet('khalfan',waterJ,'تبا معاونة؟')]],waha:()=>[['mesbah',250,512,()=>meet('mesbah',riddle,'غطوة اليوم')]],barr:()=>[],old:()=>[]};
function wildActs(){if(ev.fl){const c=ev.fl.C.find(c=>!c.ok&&near2(c.x,c.y,52));return c?['طلعه',()=>{c.ok=1;Snd.grunt();hearts(5,c.x,c.y-40)}]:null}if(ev.ds||ev.hr)return null;const s=hofAct()||syAct()||sideAct()||shAct()||stgAct();if(s)return s;
  if(ev.wj){if(S.carry!=='w'&&near2(300,240,60))return['عب',async()=>{busy=true;joyEnd();Snd.water(.8);await wait(500);S.carry='w';busy=false;hud()}];if(S.carry==='w'&&near2(417,232,66))return['صب',waterD]}if(S.carry)return null;
  for(const[id,x,y,f]of WST[S.map]())if(near2(x,y,50))return[FOLK[id].b||FOLK[id].n.split(' ').pop(),f];
  const r=relAct()||placeAct()||forAct();if(r)return r;if(S.map==='khal'&&near2(724,476,110))return['وصلني',openMap];if(S.map==='karin'&&near2(935,656,112))return['اركب',openMap];if(S.map==='karin'&&near2(966,806,58)&&S.en<92)return['اشرب',()=>{Snd.water(.5);S.en=100;hud();toast('ماي بارد. ردت طاقتك')}];
  if(S.map==='barr'&&near2(690,476,62)||S.map==='hara'&&near2(468,646,62)||S.well3&&S.map==='khal'&&near2(334,566,62)){if(S.en<92)return['اشرب',()=>{Snd.water(.5);S.en=100;hud();toast('ماي بارد. ردت طاقتك')}]}
  if((S.map==='hara'&&near2(824,694,60)||S.map==='waha'&&near2(236,478,40))&&(S.en<60))return['ارتاح',async()=>{const d=await fade('ارتحت في الظل',500);S.en=100;S.clock=Math.min(S.kid?1290:Math.max(S.clock,885),S.clock+30);hud();await d();busy=false}];
  const h=LIV.H.find(h=>near2(h.x,h.y,52));if(h)return ev.lj&&h.g===0?['هذي؟',()=>limpAt(h)]:h.pt?null:[h.bull?'امسحه':'امسحها',()=>{h.pt=1;hearts(5,h.x,h.y-60);Snd.grunt();h.w=3;h.mv=0}];return null}
function extraAct(){if(S.lead||S.carry||ev.med)return null;return relAct()}
// ---------- الحياة: بوش ترعى، وناس تمشي، وقافلة، وسيارات
const LIV={m:'',H:[],A:[],C:null,V:null,vt:3},HB={hara:[[[130,230,480,370],['musaihan','soghan','dhabyan','misk']],[[680,230,980,370],['wari','usaifer','soghan','musaihan']],[[1130,220,1480,380],['misk','dhabyan','usaifer','wari']]],khal:[[[350,230,800,360],['dhabyan','soghan','misk','musaihan','usaifer']]],barr:[[[60,560,420,780],['soghan','dhabyan','misk']],[[900,320,1200,430],['musaihan','wari','soghan']]],waha:[[[560,520,800,640],['misk','dhabyan']]],old:[]},AG={wagan:['rival','worker','p_tajer'],souq:['worker','rival'],vets:['worker'],hara:['worker','p_fudul','worker'],khal:['worker'],waha:['p_tajer'],barr:['worker'],old:[]};
function live(){LIV.m=S.map;LIV.H=[];LIV.A=[];LIV.C=null;LIV.V=null;LIV.vt=2;const b=HB[S.map];if(b)b.forEach(([B,C],g)=>C.forEach((c,i)=>{const k=i===C.length-1&&S.map!=='hara'?'k_':i%2?'j_':'b_';LIV.H.push({g,B,c,k,x:lerp(B[0],B[2],(i+.5)/C.length),y:lerp(B[1],B[3],.3+.5*(i%2)),w:1+i*.7,mv:0,f:i%2,ph:0,s:Math.random()*9})}));
  for(const[i,n]of(AG[S.map]||[]).entries()){for(let t=0;t<40;t++){const W=WORLD[S.map],x=60+Math.random()*(W.w-120),y=W.top+80+Math.random()*(W.h-W.top-140);if(!hit(x,y)){LIV.A.push({id:'wk'+i,n,x,y,P:[],w:Math.random()*2,f:0,mv:0});break}}}
  if(S.map==='barr')LIV.C={x:-260,y:640}}
function stepLive(dt){if(LIV.m!==S.map)live();const W=WORLD[S.map];
  for(const h of LIV.H){if(!h.mv){if((h.w-=dt)<0){h.mv=1;h.tx=lerp(h.B[0],h.B[2],Math.random());h.ty=lerp(h.B[1],h.B[3],Math.random())}continue}const a=h.tx-h.x,b=h.ty-h.y,d=Math.hypot(a,b);if(d<4){h.mv=0;h.w=ev.lj?.6+Math.random():2+Math.random()*7;continue}const v=(h.bad?20:30)*dt/d;h.x+=a*v;h.y+=b*v;h.ph+=dt*(h.bad?3.4:5);if(Math.abs(a)>2)h.f=a<0?1:0}
  for(const a of LIV.A){if(Math.hypot(S.x-a.x,S.y-a.y)<44){a.mv=0;a.f=S.x<a.x?1:0;continue}if(!a.P.length){a.mv=0;if((a.w-=dt)<0){a.w=1+Math.random()*3;for(let t=0;t<8;t++){const x=a.x+Math.random()*520-260,y=a.y+Math.random()*360-180;if(x>40&&x<W.w-40&&y>W.top+40&&y<W.h-30&&!hit(x,y)){a.P=route([a.x,a.y],[x,y])||[];break}}}continue}const p=a.P[0],x=p[0]-a.x,y=p[1]-a.y,d=Math.hypot(x,y);if(d<3){a.P.shift();continue}a.mv=1;a.x+=x/d*46*dt;a.y+=y/d*46*dt;if(Math.abs(x)>2)a.f=x<0?1:0}
  if(LIV.C){const c=LIV.C;c.x+=26*dt;if(c.x>W.w+320)c.x=-700}
  if(S.map==='hara'){if(!LIV.V){if((LIV.vt-=dt)<0){const l=Math.random()<.5;LIV.V={x:l?-200:W.w+200,d:l?1:-1,c:pick(['truck','truck_soghan','truck_dhabyan'])}}}else{const v=LIV.V,n=Math.abs(v.x-S.x)<150&&Math.abs(S.y-516)<34&&(S.x-v.x)*v.d>0;v.s=lerp(v.s??150,n?0:150,.06);v.x+=v.d*v.s*dt;if(v.s>40&&Math.random()<.3)parts.push({k:'s',x:v.x-v.d*70,y:516,vx:-v.d*40,vy:-14*Math.random(),l:.8,z:3});if(n&&!v.h){v.h=1;Snd.horn?.()}if(v.x<-260||v.x>W.w+260){LIV.V=null;LIV.vt=9+Math.random()*12}}}
  stepScare(dt);stepGt(dt);stepDash(dt);stepFlood(dt);if(!ev.tf&&!ev.hr)stepTale();stepTf(dt);stepHof(dt);if(S.kid&&S.fm&&stp()[0]==='hens')stepHens(dt)}
function drawLive(D,F,shad,X,Y){
  for(const h of LIV.H){if(h.x<X-90||h.x>X+VW+90)continue;const a=h.k==='k_',n=h.k==='b_'?4:h.k==='j_'?8:4,l=h.bad&&h.mv&&Math.floor(h.ph)%4<2?3:0,s=Math.sin(T*.9+h.s);shad(h.x,h.y,a?17:30);F(h.k+h.c+'_'+(h.mv?'w'+Math.floor(h.ph)%n:s>.1?'stand2':'stand'),h.x,h.y+l,h.f,h.y)}
  for(const a of LIV.A){shad(a.x,a.y,14);F(a.n,a.x,a.y+2-(a.mv?Math.abs(Math.round(Math.sin(T*9)*2)):0),a.f,a.y+2)}
  if(LIV.C)for(let i=0;i<3;i++){const x=LIV.C.x-i*118,y=646+Math.sin(i)*5;if(x>X-100&&x<X+VW+100){shad(x,y,34);F(`c_${['soghan','dhabyan','musaihan'][i]}_w${Math.floor(T*5+i*2)%8}`,x,y)}}if(LIV.C){const x=LIV.C.x+84;shad(x,652,14);F('p_mubarak',x,652-Math.abs(Math.round(Math.sin(T*8)*2)),0,652)}
  if(LIV.V)F(LIV.V.c,LIV.V.x,520,LIV.V.d<0,518);
  if(wild())for(const[id,x,y]of WST[S.map]()){shad(x,y,14);F(id==='rocket'?'rival':WHO[id][1],x,y+(Math.sin(T*2.1+x)>.4?1:0),0,y)}
  (SGP[S.map]||[]).forEach(([x,y],i)=>D.push([y,()=>{g.fillStyle='#5a301c44';g.fillRect(x-10,y-2,20,3);g.drawImage(img.signs,SGN[EX[S.map][i][3]]*130,0,130,58,x-65,y-57,130,58)}]));
  for(const o of FR){const x=Math.round(o.x),y=Math.round(o.y);D.push([y,()=>{const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)};R(-9,-1,18,2,'#5a301c40');if(o.k==='hatab'){R(-9,-6,18,4,'#2b1810');R(-8,-5,16,2,'#8a5a34');R(-6,-10,14,4,'#2b1810');R(-5,-9,12,2,'#a87246')}else if(o.k==='hash'){for(const[a,h]of[[-6,8],[-3,11],[0,9],[3,12],[6,7]]){R(a-1,-h,3,h,'#4d4a22');R(a,-h+1,1,h-1,'#b9b26a')}}else if(o.k==='rutab'){for(const[a,b]of[[-6,-4],[-1,-5],[4,-4],[-3,-9],[2,-9]]){R(a-1,b-1,6,6,'#2b1810');R(a,b,4,4,'#b5562e');R(a,b,2,1,'#f0b483')}}else if(o.k==='asal'){R(-6,-13,12,13,'#2b1810');R(-5,-12,10,11,'#d98a32');R(-5,-12,10,3,'#fbeccd');R(-3,-7,3,4,'#f5c06a')}else{R(-7,-7,14,8,'#2b1810');R(-6,-6,12,6,'#d9b48c');R(-4,-6,4,2,'#f1dcbc');R(-10,1,20,1,'#a87246')}const s=(T*1.4+x*.1)%3;if(s<.5){R(5,-15,1,5,'#fff8ec');R(3,-13,5,1,'#fff8ec')}}])}
  for(const r of RELICS)if(r[2]===S.map&&!(S.rl||[]).includes(r[0])&&!(r[2]==='maghas'&&S.kid&&S.fm.day<3)){const[x,y]=r[3],d=Math.hypot(S.x-x,S.y-y);if(d<230){g.fillStyle='#8a5830';g.fillRect(x-8,y-2,16,2);g.fillRect(x-5,y-5,3,2);g.fillRect(x+3,y-4,4,2);const s=(T*1.2+x)%1.6;if(s<.7)D.push([1998,()=>{const h=Math.round(Math.sin(s/.7*3.14)*5);g.fillStyle='#fff8ec';g.fillRect(x-h,y-10,h*2+1,1);g.fillRect(x,y-10-h,1,h*2+1)}]);if(S.dog&&d<170)F('bang',DG.x+4,DG.y-34+Math.round(Math.sin(T*6)*2),0,DG.y+2)}}
  if(S.map==='old'){const lit=S.clock>1100&&(syOpen()&&tl()===TALE[1]||S.sy?.i>1);if(lit){F('lantern',470,300);ev.lit=[470,290]}else ev.lit=null}else ev.lit=null;
  drawSide(D,F,shad);drawNew(F,shad);drawTf(F,shad);drawHof(F,shad,(z,f)=>D.push([z,f]));drawShan(F,shad);drawKsk(F,shad);drawStg(F,shad);drawKarin(F,shad);
  if(ev.gh){F('p_dheif',140,276-Math.round((T-ev.gh)*4));}
  const t=syOpen()&&tl();if(t&&t.map===S.map&&t.at){const ok=(!t.night||S.clock>=1110)&&(!t.day||S.clock<1110);if(t.sp&&ok){shad(t.at[0],t.at[1],14);F(t.sp,...t.at)}if(ok&&!ev.sy)F('bang',t.at[0]+4,t.at[1]-(t.sp?82:44)+Math.round(Math.sin(T*4)*2),0,t.at[1]+1)}
  if(ev.br){shad(410,386,14);F('p_dheif',410,386)}
  if(S.map==='barr'){if(ev.fl)for(const c of ev.fl.C){const k=c.ok?Math.min(1,c.k=(c.k||0)+.02):0,x=c.x+(c.up?.[0]||-60)*k,y=c.y+(c.up?.[1]||74)*k;shad(x,y,17);F(`k_${c.c}_`+(k&&k<1?'w'+Math.floor(T*9)%4:'stand'),x,y);if(!c.ok)F('bang',x+4,y-46+Math.round(Math.sin(T*6)*3),0,y+1)}
    if(ev.fl&&S.sy?.i===4){const c=ev.fl.C.at(-1);F('p_dheif',c.x+40,c.y+40)}}}
const WAD=[[-20,300],[180,340],[380,300],[560,360],[700,470],[860,560],[1010,700],[1130,860],[1180,1020]];
function drawWadi(){if(S.map!=='barr')return;const w=ev.wat?clamp((T-ev.wat)/2.4,0,1):0;if(w>0){const n=Math.ceil(w*(WAD.length-1));g.lineCap='round';g.lineJoin='round';for(const[k,c]of[[46,'#7d5a3c'],[38,'#8f7350'],[24,'#a58c66']]){g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(...WAD[0]);for(let i=1;i<=n;i++)g.lineTo(...WAD[i]);g.stroke()}g.fillStyle='#e6d8b8';for(let i=0;i<n*9;i++){const s=(i*.113+T*.35)%n,a=WAD[Math.floor(s)],b=WAD[Math.floor(s)+1],t=s%1;g.fillRect(Math.round(lerp(a[0],b[0],t)),Math.round(lerp(a[1],b[1],t)+(i%5-2)*7),7,1)}}
  else if(S.sy?.i>4){for(let i=1;i<WAD.length-1;i++){const[x,y]=WAD[i];g.fillStyle='#6f8f86';g.beginPath();g.ellipse(x,y,22+i%3*8,8,0,0,7);g.fill();g.fillStyle='#a9d0c6';g.fillRect(x-8,y-2,10,1);for(let k=0;k<7;k++){g.fillStyle=k%2?'#6f8a3a':'#8fae4e';g.fillRect(x-40+k*13,y+(k%2?12:-14),2,6)}}}}
function flood(){return new Promise(res=>{S.ride=0;ev.fl={t:28,res,C:[['soghan',520,350,-40,-70],['misk',740,500,70,-60],['dhabyan',900,596,-60,70],['musaihan',1070,770,-80,40]].map(([c,x,y,a,b])=>({c,x,y,up:[a,b],ok:0}))};Snd.wind&&Snd.wind()})}
function stepFlood(dt){const f=ev.fl;if(!f||busy)return;f.t-=dt;if(Math.random()<.5)parts.push({k:'s',x:view.x+Math.random()*VW,y:view.y-4,vx:-40,vy:120,l:1,z:1});if(f.t<12&&!f.C.at(-1).ok){f.C.at(-1).ok=1;toast('الغريب طلّع واحد!',1200)}if(!f.end&&(f.C.every(c=>c.ok)||f.t<=0)){f.end=1;const n=f.C.filter(c=>c.ok).length;(async()=>{busy=true;joyEnd();for(const c of f.C)c.ok=1;await wait(700);ev.wat=T;Snd.water(3);if(!calm)for(let i=0;i<14;i++){view.x+=i%2?4:-4;await wait(50)}await wait(2300);busy=false;news('flood');like('khalfan',8);S.money+=200;Snd.coin();
  await say([['me','مر الماي من جدامك بصوت ما يشبه الماي. يشبه ألف مطية.'],['dheif',n>3?'كلهم. طلعوا كلهم.':'لحقنا على الباجي أنا وإنت. كلهم طيبين.'],['dheif','ذيك الليلة ما كان حد من الصوب الثاني. اليوم كان في حد.'],['me','200 د من خلفان، راعي الحيران.']]);ev.fl=null;ev.wat=0;hud();f.res()})()}}
// ---------- السر: فصول تنفتح بمكانها ووقتها
const tl=()=>TALE[(S.sy=S.sy||{i:0}).i];
function syOpen(){const t=tl(),f=S.sy;if(!t||t.end)return false;if(t.wait&&dayN()<=(f.d??-9))return false;if(t.cond&&!t.cond())return false;if(t.auto)return !S.kid||S.fm.day>2;if(t.who&&S.kid&&S.fm.day<4)return false;return true}
function syAct(){if(S.carry||S.lead||ev.sy||!syOpen())return null;const t=tl();if(t.auto)return null;if(t.who){const p=people().find(p=>p[0]===t.who);return p&&near2(p[1],p[2],54)&&!(S.kid&&['yad','beat'].includes(stp()[0]))?[t.l,runTale]:null}
  if(t.map!==S.map||!near2(...t.at,60))return null;if(t.night&&S.clock<1110)return S.kid||S.quest>QI('drive')||S.brk?['ترقب',async()=>{const d=await fade('ترييت لين دخل الليل',700);S.clock=Math.max(S.clock,1140);S.en=100;hud();save();await d();busy=false}]:['شوف',()=>toast('ما في شي في النهار. تعال عقب المركاض بالليل',2200)];if(t.day&&S.clock>=1110)return null;
  if(t.need){const L=Object.keys(t.need).filter(k=>S.fm.res[k]<t.need[k]);if(L.length)return[t.l,()=>{Snd.bad();toast('ناقصك '+L.map(k=>`${RES[k]} ${S.fm.res[k]}/${t.need[k]}`).join('، '),2400)}]}return[t.l,runTale]}
async function runTale(){const t=tl();if(ev.sy)return;ev.sy=1;joyEnd();if(t.need)for(const k in t.need)S.fm.res[k]-=t.need[k];try{await t.run(S.sy)}finally{ev.sy=0;ev.br=0;ev.gh=0}S.sy.i++;S.sy.d=dayN();const n=tl();S.fol=syOpen()&&!n.end?'sy':'';hud();save();if(n?.end)toast(n.h,2600);else if(n)setTimeout(()=>toast(`السالفة: ${n.h}`,3200),700)}
function stepTale(){const t=tl();if(!t?.auto||busy||ev.sy||S.lead||S.carry||S.clock<1105||!(S.map==='maghas'||S.map==='azba')||S.kid&&['storm','birth','seek'].includes(stp()[0])||stepping||!syOpen())return;runTale()}
function oldFix(){const W=WORLD.old;W.objs=MAPD.old.objs.filter(q=>S.oldB?!q.r:!q.g);W.solid=W.objs.filter(o=>o.s).map(o=>o.s)}
// ---------- تركب مطيتك في البر
const canRide=()=>wild()&&!S.kid&&!S.brk&&!!cur()&&!S.carry&&!ev.fl&&!ev.ds&&!EVQ.includes(quest());
function rideT(){if(busy)return;if(S.ride){S.ride=0;Snd.grunt();unstick()}else if(canRide()){S.ride=1;fxAdd('land',S.x,S.y+2);Snd.grunt();for(let i=0;i<8;i++)parts.push({k:'d',x:S.x+Math.random()*50-25,y:S.y,vx:Math.random()*40-20,vy:-10,l:.5,z:3});if(!S.rd){S.rd=1;news('ride')}}hud()}
$('bRide').addEventListener('click',()=>{if(mode==='azba')rideT()});
// ---------- الخريطة: وين أنا، ووين أقدر أروح
const WM={azba:[.655,.232],souq:[.80,.176],wagan:[.19,.141],vets:[.118,.074],maghas:[.55,.584],hara:[.60,.316],barr:[.50,.436],waha:[.33,.422],old:[.44,.527],khal:[.68,.605]},DIR={e:'شرق',w:'غرب',n:'شمال',s:'جنوب'};
function mapV(){const N=k=>k==='azba'?'عزبتك في حمران':PLACE[k].n,m=modal(`<div class="sheet"><h2>إنت في ${N(S.map)}</h2><div id="wm"><img src="world.png" alt="خريطة الأماكن">${Object.keys(WM).map(k=>`<i style="left:${WM[k][0]*100}%;top:${WM[k][1]*100}%" class="${k===S.map?'me':['hara','barr','waha','old','khal','karin','quaa','ain'].includes(k)?'':'off'}">${['hara','barr','waha','old','khal','karin','quaa','ain'].includes(k)?`<u>${N(k)}</u>`:''}</i>`).join('')}</div><h2 style="font-size:26px;margin-top:14px">على ريولك</h2>${(EX[S.map]||[]).map(x=>`<div class="rrow ok dir"><i>${DIR[x[0]]}</i><div><b>${N(x[3])}</b><small>${x[3]==='azba'&&(S.kid||S.brk)?'مقفلة الحين':''}</small></div></div>`).join('')||'<p>هالمكان توصله السيارة بس.</p>'}<p style="margin-top:12px">الوقن والبياطرة بالسيارة${S.kid?'، وخلفان يوصلك':''}.</p><p class="tick">أمانات جدّك: ${(S.rl||[]).length} من ${RELICS.length}${['باجي في هالمكان: '+RELICS.filter(r=>r[2]===S.map&&!(S.rl||[]).includes(r[0])).length].map(t=>' · '+t)}</p><button class="go" id="kx">زين</button></div>`);tapOn($('kx'),closeModal)}
tapOn($('bMap'),()=>mapV());
// ---------- قصص الجيران: كل واحد له سالفة من أربع فصول، واختيارك يتم وياه
Object.assign(WHO,{abu:['بو راعي الصواريخ','p_lisan'],qaf:['راعي القافلة','p_tajer']});
const SIDE={
suhail:{n:'الخطوة الأخيرة',w:'سهيل',from:()=>!S.kid||S.fm.day>4,ch:[
 {h:'سهيل عنده راية مطوية ما يفتحها. اسأله عنها',map:'hara',who:'suhail',l:'الراية؟',
  run:async f=>{await say([['me','سهيل، شو سالفة هالراية؟ كل يوم أشوفها مطوية.'],['suhail','محد يسألني عنها. يسألون عن الرايات المفتوحة بس.'],['suhail','قبل ست سنين. الختامي. كنت الأول، وباجي مئة متر.'],['suhail','وسمعت نفَس البرق يتبدل. من «هه» لين «هاه».']]);
   f.a=await choice('suhail','لو كنت مكاني، والناموس جدامك بمئة متر؟',['أكمل، باجي شوي','أوقف']);
   await say(f.a?[['suhail','...قلتها بدون ما تفكر.'],['suhail','أنا فكرت. ثانية وحدة. وهالثانية بعدها تلاحقني.']]:[['suhail','كلهم يقولون جذي. وأبوي قالها جدام الناس.']]);
   await say([['suhail','وقفت. نزلته يمشي، والمركاض كله يضحك. وصلنا الأخير، على ريولنا.'],['suhail','البرق الحين طليق في البر. من يومها ما رحت له.'],['suhail','أخاف ما يعرفني. وأخاف أكثر إنه يعرفني.']])}},
 {h:'دوّر على البرق في البر. اتبع أثره وشوف كيف حاله',map:'barr',l:'شوف',pts:[[520,900,'أثر خف كبير. خطوته طويلة وعدلة. ما يعرج.'],[420,800,'شعر أشقر على جذع الغافة. حد يحك ظهره هني كل يوم.'],[250,860,'هذا هو. البرق.']],an:['big',250,860],
  run:async f=>{await say([['me','واقف بهدوء، وعلى رقبته خطام قديم مقصوص.'],['me','صحته أحسن من نص مطايا الميدان.']]);f.b=await choice('me','البرق يطالعك، ويتريا.',['خذ الخطام لسهيل','خله، وخبر سهيل بس']);await say(f.b?[['me','مسحت على رقبته، وخليت الخطام مكانه. هذا مب لي.']]:[['me','فكيت الخطام بشويش. ما تحرك، جنه يدري لمنو.']])}},
 {h:'خبر سهيل عن البرق',map:'hara',who:'suhail',l:'لقيته',
  run:async f=>{await say(f.b?[['me','لقيته. يحك ظهره على الغافة كل يوم.'],['suhail','كان يسويها على سيارتي... ما صلحت الباب للحين.'],['suhail','والخطام؟'],['me','بعده عليه.']]:[['suhail','هذا الخطام أنا قصيته ذيك الليلة. قلت له: روح، ما عليك مني.'],['suhail','ما راح. تم واقف لين الفير. أنا اللي رحت.']]);await say([['suhail','باجر بروح له. تعال وياي.'],['suhail','ما أباك تسوي شي. بس لا تخليني أرد من نص الدرب.']]);like('suhail',6)}},
 {h:'سهيل يترياك في البر، عدال البرق',map:'barr',at:[330,870],sp:'p_suhail',an:['big',250,860],wait:1,l:'سهيل',
  run:async f=>{await say([['suhail','من هني أشوفه. بس ريولي ما تمشي.']]);f.c=await choice('me','بينه وبين البرق ثلاثين خطوة، وست سنين.',['امش وياه','قول له: ناده']);
   await say(f.c?[['suhail','هدّي... هدّي...'],['me','رفع البرق راسه. ما ركض. مشى له خطوة خطوة، مثل ذاك اليوم.']]:[['me','مشيتوا ثلاثين خطوة. محد عدها إلا سهيل.'],['suhail','...تسعة وعشرين. ثلاثين.']]);
   hearts(10,270,790);Snd.grunt();await say([['me','حط البرق راسه على كتف سهيل. نفس المكان.'],['suhail','ست سنين أقول إني خسرت الختامي.'],['suhail',f.a?'وإنت قلتها من أول يوم: أوقف. ليتني سمعتها من حد قبل.':'والصدق إني ما خسرت شي. أنا وصلت وياه.'],['suhail','تعال. بعلمك شي في النفَس ما علمته حد.']]);
   gain('tr',80);S.trust=Math.min(10,S.trust+1);like('suhail',22);flash();Snd.win();toast('خبرة تضمير من سهيل، والراية انفتحت في حارته',2800)}}]},
khalfan:{n:'الطوي الثالث',w:'خلفان',from:()=>!S.kid||S.fm.day>6,ch:[
 {h:'خلفان واقف عند زرعه وساكت. شوف شو فيه',map:'khal',who:'khalfan',l:'شو فيك؟',
  run:async f=>{await say([['khalfan','الطوي بينشف. والزرع بيلحقه، وعقبه البوش.'],['khalfan','أبوي وجدّك حفروا مكانين. كل واحد قال: مكاني أنا. وطلع الماي في مكان ثالث.'],['khalfan','سكروه يوم وصل ماي البلدية، ونسيناه. الحين أباه، ومحد يذكر وينه.']]);f.a=await choice('khalfan','يقولون عليه ثلاث حجار، على كل وحدة خط. تدور وياي؟',['بدوره لك','وليش ما تدوره إنت؟']);await say(f.a?[['khalfan','دورت. ثلاث ليالي. عيوني ما عادت تشوف الخطوط.'],['khalfan','وما بغيت حد يعرف.']]:[['khalfan','جدّك كان بيقول نفس الكلمة. وبيروح قبل ما أخلص فنياني.']])}},
 {h:'دوّر على الحجار الثلاث في عزبة خلفان',map:'khal',l:'شوف',pts:[[200,640,'حجر عليه خط واحد. حفرة أبوه. رمل ناشف.'],[480,700,'خطين. حفرة جدّك. وبعد ناشفة. طلعوا الاثنين غلطانين.'],[330,560,'ثلاث خطوط. والرمل تحته بارد ورطب.']],
  run:async f=>{await say([['me','وتحت الحجر قوطي صدي، وفيه ورقة بخط جدّك.'],['me','«الطوي الثالث في أرض عزبة الريح.» يعني الماي لي أنا.']]);f.b=await choice('me','خلفان يطالعك من بعيد. ما شاف الورقة.',['قول له الحقيقة','خش الورقة في مخباك']);await say(f.b?[['me','الورقة خفيفة. بس مخباك صار ثقيل.']]:[['me','لوحت له بالورقة. وقف مكانه شوي، وعقب ياك يمشي.']])}},
 {h:'كلم خلفان عن الماي',map:'khal',who:'khalfan',l:'الماي',
  run:async f=>{await say(f.b?[['khalfan','لقيت المكان؟ زين. ليش تطالع الأرض وإنت تسولف؟'],['me','...'],['khalfan','أبوي كان يقول في ورقة. من ثلاثين سنة أتريا حد يقول لي عنها.'],['me','طلعتها من مخباك، وحطيتها في إيده.'],['khalfan','الحين نقدر نسولف.']]:[['khalfan','يعني أبوي سقى زرعه من مايكم، وجدّك ما قال ولا كلمة.'],['me','ولا كتبها إلا في ورقة تحت حجر.']]);
   f.c=await choice('khalfan','الحق حق. قول، كيف تباها؟',['نشرب سوا، مثل قبل','تدفع لي 800 د حق الماي']);
   if(f.c){S.money+=800;Snd.coin();like('khalfan',-8);await say([['khalfan','حقك. وما بزعل.'],['khalfan','بس عقب اليوم، يوم أبا أمر عليك الفير... بدق الباب أول.']])}else{like('khalfan',16);await say([['khalfan','...جدّك ما راح مكان. جدّك واقف جدامي.']])}}},
 {h:'احفر الطوي الثالث ويا خلفان. يبا خشب 12 وحجر 10',map:'khal',at:[330,560],wait:1,need:{wood:12,rock:10},l:'احفر',
  run:async f=>{busy=true;for(let i=0;i<6;i++){Snd.clank();for(let k=0;k<10;k++)parts.push({k:'s',x:310+Math.random()*50,y:556,vx:Math.random()*70-35,vy:-40,l:.8,z:3});await wait(300)}busy=false;S.well3=1;Snd.water(1.5);for(let k=0;k<26;k++)parts.push({k:'w',x:334,y:530,vx:Math.random()*90-45,vy:-70-Math.random()*50,l:1});
   await say([['khalfan','على ثلاث. واحد... اثنين...'],['me','الماي ما تريا ثلاث.'],['khalfan',f.c?'الماي ما يعرف الورق ولا الفلوس. يطلع للكل.':'بكتب على الحجر اسمين. اسمك أول، لأنك أصغر وبتعيش أكثر.'],['khalfan',f.c?'هاك. 800 صارت 400. النص حق فنيان بيننا، إذا تبا.':'وولدي سألني اليوم كيف نحفر طوي. ولدي مال المكتب!']]);
   if(f.c){f.d=await choice('khalfan','ها؟ نرد مثل قبل؟',['خذ الـ400، ونشرب سوا','الحساب حساب']);if(!f.d){S.money=Math.max(0,S.money-400);like('khalfan',18);await say([['khalfan','باجر الفير بمر عليك. ما بدق الباب.']])}}else like('khalfan',10);
   gain('bd',70);inv({jat:4});flash();Snd.win();toast('الطوي الثالث صار يشتغل: اشرب منه وترد طاقتك، و4 جت من خلفان',3200)}}]},
mesbah:{n:'رسالة تأخرت',w:'مصبّح',from:()=>!S.kid||S.fm.day>5,ch:[
 {h:'مصبّح يطالع ظرف قديم كل يوم. اسأله عنه',map:'waha',who:'mesbah',l:'الظرف؟',
  run:async f=>{await say([['mesbah','هذي أمانة. عمرها خمسين سنة.'],['mesbah','واحد من القافلة عطاني إياها. قال: وصلها لأختي في ماغص. وكمل دربه صوب البحر.'],['mesbah','وصلت ماغص، وشفتها تضحك عند الطوي. قلت: باجر. خلها تضحك اليوم.']]);f.a=await choice('mesbah','وباجر صار خمسين سنة.',['ومنو أخته؟','كان لازم تعطيها']);
   await say([...(f.a?[['mesbah','أدري. قلتها لعمري كل ليلة، وكل ليلة رديت: باجر.'],['me','ومنو هي؟']]:[]),['mesbah','اللي تسميها إنت... يدّوه.'],['mesbah','خذها. أنا ريولي توصل ماغص. بس عيني ما توصل عينها.']])}},
 {h:'الظرف انفتح طرفه من الهوا. وقف عند الطوي في البر',map:'barr',at:[640,520],l:'الظرف',
  run:async f=>{f.b=await choice('me','الورقة طالعة من الظرف، والخط واضح.',['اقراها','سكر الظرف']);await say(f.b?[['me','سكرته بإيدك، وكملت دربك. في أشياء مب لك.']]:[['me','«وصلت البحر. الماي وايد، ومحد يقدر يشربه. ضحكت، وذكرتج.»'],['me','وقفت عند هالسطر. الباجي مب لك.']])}},
 {h:'عط يدّوه الرسالة',who:'yaddoh',l:'الرسالة',
  run:async f=>{await say([['yaddoh','...هذا خط خوي.'],['yaddoh',f.b?'الظرف مفتوح، وما قريتها. أدري. اللي يقرا يطالعني بشفقة.':'قريتها. لا تقول لا، عيونك قالت. ما عليه، لو أنا مكانك قريتها.'],['yaddoh','«إذا ما رديت، لا تترييني عند الطوي. اضحكي وايد. أنا أسمعج من هني.»'],['yaddoh','خمسين سنة أتحراه نساني.']]);f.c=await choice('yaddoh','منو اللي كانت عنده؟',['مصبّح. وكان خايف','ما أقدر أقول']);
   await say(f.c?[['yaddoh','ما تقول؟ زين. اللي يحفظ السر، السر يحفظه.'],['yaddoh','بس الورقة فيها ريحة فلج.']]:[['yaddoh','مصبّح... كان ييي كل شهر، يشرب ماي، ويروح بدون ما يقول شي.'],['yaddoh','كنت أتحراه عطشان.']]);like('yaddoh',8)}},
 {h:'يدّوه راحت الواحة بروحها. الحقها',map:'waha',at:[330,560],sp:'yaddoh',wait:1,l:'اقرب',
  run:async f=>{await say([['yaddoh','خمسين سنة يا مصبّح.'],['mesbah','كل يوم قلت باجر.'],['yaddoh','لو عطيتني إياها ذاك اليوم، كنت بصيح سنة كاملة.'],['yaddoh','بدالها، عطيتني خمسين سنة أضحك عند الطوي. مثل ما هو بغى.'],['mesbah','يعني سامحتيني؟'],['yaddoh','لا. بس صب القهوة.']]);
   f.d=await choice('me','مصبّح إيده ترجف على الدلة.',['صبها عنه','خله يصبها']);await say(f.d?[['me','طاح نص القهوة على الرمل. محد قال شي.'],['mesbah','...خمسين سنة وأنا أتدرب على هالفنيان.']]:[['me','ثلاث فناييل. الثالث محد شربه. حطته يدّوه صوب البحر.']]);hearts(8,300,480);
   await say([['me','وضحكت. نفس الضحكة اللي خلته يقول باجر.']]);like('mesbah',24);like('yaddoh',12);free('rug',2);inv({honey:2});flash();Snd.win();toast('زوليتين من سدو يدّوه حق عزبتك، وعسلين من مصبّح',3000)}}]},
rocket:{n:'الكرسي الفاضي',w:'الصواريخ',from:()=>!S.kid||S.fm.day>8,ch:[
 {h:'راعي الصواريخ عنده كاس بدون اسم. اسأله عنه',map:'hara',who:'rocket',l:'الكاس؟',
  run:async f=>{await say([['rocket','أربعين كاس. عدهم إذا تبا. الناس تيي تتصور وياهم.'],['me','وهذا ليش ما عليه اسم؟'],['rocket','لا تلمسه!']]);f.a=await choice('rocket','...قلت لك لا تلمسه.',['آسف','كاس منو؟']);
   await say([...(f.a?[]:[['rocket','لا، ما عليه. محد يعتذر لي. ما أعرف شو أقول.']]),['rocket','أول كاس فزت فيه. قلت بكتب عليه يوم ييي أبوي يشوفني أركض.'],['rocket','كل سباق أحط له كرسي في الصف الأول. تسع سنين، والكرسي فاضي.'],['rocket','ولا تخبر حد. وبعدني بفوز عليك.']])}},
 {h:'بو راعي الصواريخ ييلس في الواحة. سلم عليه',map:'waha',at:[540,560],sp:'p_lisan',l:'السلام',
  run:async f=>{await say([['me','إنت أبو راعي الصواريخ؟ ولدك يترياك كل سباق.'],['abu','أدري. أنا أكون هناك.'],['me','هناك؟ الكرسي فاضي!'],['abu','ورا السياج. من بعيد. أحط الغترة على ويهي عشان ما يعرفني.'],['abu','يوم كان صغير خسر، وقلت له: اللي ييي الثاني ما ييلس على سفرتي.'],['abu','قلتها مرة وحدة. ومن يومها وهو يركض مني أنا، مب من المطايا.']]);
   f.b=await choice('abu','شو أقول له الحين؟',['قول له إنك تشوف كل سباق','الكلمة إنت قلتها، إنت تشيلها']);
   await say(f.b?[['abu','صدقت. وهذي أصعب من الختامي.'],['abu','بس خذ له هذي. خله يعرف قبل ما أييه.']]:[['abu','ما بيصدق. خذ له هذي، الورق ما يكذب.']]);await say([['me','ربطة تذاكر قديمة. تسع سنين، ما ناقصة ولا وحدة.']])}},
 {h:'عط راعي الصواريخ التذاكر',map:'hara',who:'rocket',l:'التذاكر',
  run:async f=>{await say([['rocket','تذاكر؟ عندي بدالها ألف.'],['rocket','...هذي السباق اللي طحت فيه جدام الكل.'],['rocket','كان هني؟ ذاك اليوم؟'],['me','وكل يوم.'],['rocket','كنت أركض عشان ييي. وهو كان يشوفني أركض.']]);f.c=await choice('rocket','إنت شاطر في هالأشياء. قول لي شو أسوي.',['اعزمه، والكرسي مكانه','روح له إنت']);await say(f.c?[['rocket','أروح؟ أنا؟ على ريولي؟'],['rocket','...زين. بس السيارة بتكون وراي. احتياط.']]:[['rocket','وإذا ما ياه؟ ...لا ترد. بحط الكرسي.']]);like('rocket',6)}},
 {h:'في كرسي زايد في حارة العزب اليوم. روح شوف',map:'hara',at:[930,470],sp:'p_lisan',wait:1,l:'اقرب',
  run:async f=>{await say([['abu',f.c?'ياني يمشي. ولدي اللي ما ينزل من السيارة، ياني يمشي.':'وين أيلس؟'],['rocket',f.c?'تعورت ريولي. لا تكبر السالفة.':'الكرسي مكانه من تسع سنين.'],['abu','في كلمة قلتها يوم كنت صغير...'],['rocket','أدري أي كلمة.'],['abu','أبا أشيلها.']]);f.d=await choice('me','راعي الصواريخ ساكت، ويطالعك.',['أشر له على الكاس','اسكت، وخله يتكلم']);
   await say([...(f.d?[['rocket','...السفرة زاهبة يا بوي. الأول والثاني والأخير، كلهم ييلسون.']]:[['me','يابه، وحطه في إيد أبوه.'],['rocket','ما كتبت عليه شي. كنت أترياك تقول لي شو أكتب.']]),['abu','اكتب: «ولدي». بس.']]);hearts(10,900,400);
   await say([['rocket','شو تطالع؟ غبار.'],['rocket','وباجر بفوز عليك. لا تتحرى إني تغيرت.'],['me','بس حط لك كرسي. عدال كرسي أبوه.']]);S.money+=600;Snd.coin();gain('rc',70);like('rocket',26);flash();Snd.win();toast('600 د من راعي الصواريخ، وخبرة ميدان. وصار لك كرسي في الصف الأول',3200)}}]},
bean:{n:'فنيان',w:'حبّوب',from:()=>!S.kid||S.fm.day>7,ch:[
 {h:'حليب ناقص من العزبة، وحبّوب يصفر. اسأله',who:'bean',l:'الحليب؟',
  run:async f=>{await say([['bean','حليب؟ أي حليب؟ منو قال حليب؟ أنا ما قلت حليب.'],['me','ما سألتك بعدني.'],['bean','زين. لأني ما عندي أي شي في الواحة.']]);f.a=await choice('bean','ولا تروح الواحة. ما فيها شي. وايد ما فيها شي.',['زين، ما بروح','حبّوب... شو في الواحة؟']);await say(f.a?[['bean','ماي! ونخل! وشي ثالث نسيته! عندي شغل، مع السلامة!']]:[['bean','أشوف فيك إنك بتروح.'],['bean','بس امش بشويش.']])}},
 {h:'اتبع أثر حبّوب في الواحة',map:'waha',l:'شوف',pts:[[680,560,'أثر ريول صغيرة وايد. وعدالها أثر خف أصغر.'],[560,610,'سطل فاضي، ومكتوب عليه: «مب حليب».'],[330,690,'حوار صغير راقد، ولابس غترة حبّوب.']],an:['k1_dhabyan_',330,690],
  run:async f=>{ev.sb=[380,690];await say([['bean','زين زين! لا تصرخ. راقد.'],['bean','اسمه فنيان. لقيته بروحه عقب الغبار، يرجف. فعطيته غترتي.'],['bean','كنت بخبرك. كل يوم كنت بخبرك. بس خفت تقول: ما عندنا مكان.']]);f.b=await choice('bean','عندنا مكان؟ هو صغير. قد كيس قهوة.',['لازم ندور أمه','عندنا مكان']);await say(f.b?[['bean','عندنا مكان! سمعت يا فنيان؟ عندنا...'],['bean','...بس هو كل ليلة ينادي. مب عليّ أنا. ينادي أمه.'],['bean','نسأل خلفان. بس نسأل.']]:[['bean','أدري. أدري من أول يوم.'],['bean','خلفان يعرف كل القوافل. اسأله إنت. أنا بتم هني شوي.']])}},
 {h:'اسأل خلفان عن قافلة ضاع منها حوار',map:'khal',who:'khalfan',l:'حوار ضايع',
  run:async f=>{await say([['khalfan','قافلة؟ مرت وحدة يوم الغبار. وراعيها رد يدور ليلتين.'],['khalfan','بيمرون البر باجر بالليل. ومعاهم ناقة ما تاكل.']]);f.c=await choice('khalfan','وحبّوب... كيف حاله؟',['تعلق فيه وايد','يقول إنه بخير']);await say(f.c?[['khalfan','يعني لا.']]:[['khalfan','الصغير يعلم الصغير. وهذا أصعب درس.']])}},
 {h:'القافلة تمر الليلة. حبّوب وفنيان يتريون في البر',map:'barr',at:[560,620],sp:'bean',an:['k1_dhabyan_',610,626],an2:['big',760,640],wait:1,night:1,l:'حبّوب',
  run:async f=>{await say([['bean','هذيج أمه. شوف كيف رفعت راسها من بعيد.'],['bean','فنيان... يلا. روح.'],['bean','روح! أنا عندي شغل. عندي وايد شغل!']]);f.d=await choice('me','فنيان واقف، يطالع حبّوب ويطالع أمه.',['امسك إيد حبّوب','خله بروحه وياه شوي']);
   await say(f.d?[['me','رحت بعيد شوي. وسمعت حبّوب يقول له شي في أذنه.'],['me','ما قال لك شو. ولا سألته.']]:[['bean','إيدك كبيرة.'],['bean','لا تهدها.']]);
   await say([['me','مشى فنيان عشر خطوات، ووقف. ورد يركض.'],['me','حط الغترة عند ريول حبّوب. وعقب لحق أمه.'],['bean','رد لي الغترة.'],['bean','عشان ما أبرد.'],['qaf','كل ما مرينا من هني، بنييبه يسلم عليك. كلمة رجال.'],['bean','سمعت؟ بييني. عندي ضيف. لازم أبني له شي!']]);
   S.money+=200;Snd.coin();gain('bd',50);like('bean',22);hearts(10,600,560);flash();Snd.win();toast('200 د من راعي القافلة. وفنيان بيزور عزبتك كل ثلاث أيام',3000)}}]}};
const sF=k=>(S.ss=S.ss||{})[k]=S.ss[k]||{i:0,p:0},sT=k=>SIDE[k].ch[sF(k).i],sMap=t=>t.map||homeM(),sKeys=Object.keys(SIDE);
function sOpen(k){const t=sT(k),f=sF(k),w=t?.who;if(!t||S.kid&&S.fm.day<4||S.brk&&w==='bean'||!f.i&&!SIDE[k].from()||t.wait&&dayN()<=(f.d??-9))return false;if(w&&!FOLK[w].core&&!S.rel?.[w]?.met&&SIDE[k].w!=='خروفة')return false;return true}
const sPos=k=>{const t=sT(k);if(t.pts)return t.pts[Math.min(sF(k).p||0,t.pts.length-1)];if(t.at)return t.at;const p=people().find(p=>p[0]===t.who);return p?[p[1],p[2]]:nPos(t.who)};
const sFree=()=>!(S.kid&&S.map==='maghas'&&['say','birth','storm','seek','go','yad','meet','beat','athr'].includes(stp()[0]))&&!(S.map==='azba'&&!S.kid&&(quest()==='coffee'||EVQ.includes(quest())));
function sideAct(){if(S.carry||S.lead||ev.sy||ev.fl||ev.ds||ev.lj||ev.wj||ev.med||!sFree())return null;
  for(const k of sKeys){if(!sOpen(k))continue;const t=sT(k);if(sMap(t)!==S.map)continue;if(t.who&&!people().some(p=>p[0]===t.who))continue;const[x,y]=sPos(k);if(!near2(x,y,t.who?52:58))continue;
    if(t.night&&S.clock<1110)return['ترقب',async()=>{const d=await fade('ترييتوا لين دخل الليل',700);S.clock=Math.max(S.clock,1140);S.en=100;hud();save();await d();busy=false}];
    if(t.noon&&(S.clock<600||S.clock>1080))return S.clock<600?['تريا الظهر',async()=>{const d=await fade('القايلة',700);S.clock=690;S.en=100;hud();save();await d();busy=false}]:['القايلة',()=>toast('ما تطلع إلا وقت الظهر. تعال الدورة الياية من وقت',2400)];
    if(t.need){const L=Object.keys(t.need).filter(r=>S.fm.res[r]<t.need[r]);if(L.length)return[t.l,()=>{Snd.bad();toast('ناقصك '+L.map(r=>`${RES[r]} ${S.fm.res[r]}/${t.need[r]}`).join('، '),2400)}]}
    return[t.l,()=>runSide(k)]}return null}
async function runSide(k){const t=sT(k),f=sF(k);if(ev.sy)return;ev.sy=1;joyEnd();if(!f.i&&!f.go){f.go=1;Snd.ok(3);toast(`سالفة يديدة: ${SIDE[k].n}`,2200)}
  try{if(t.pts){const q=t.pts[f.p||0];await say([['me',q[2]]]);f.p=(f.p||0)+1;Snd.ok(2);if(f.p<t.pts.length){S.fol='ss:'+k;return}}
    if(t.need)for(const r in t.need)S.fm.res[r]-=t.need[r];await t.run(f);f.i++;f.p=0;f.d=dayN();const n=sT(k);S.fol=n&&sOpen(k)?'ss:'+k:'';if(n)setTimeout(()=>toast(n.wait?`${SIDE[k].n}: تكمل السالفة باجر`:n.h,3000),n.wait?600:700)}
  finally{ev.sy=0;ev.sb=0;hud();save()}}
const sFol=()=>{const k=(S.fol||'').startsWith('ss:')&&S.fol.slice(3);return k&&SIDE[k]&&sOpen(k)?k:null};
// علامة فوق صاحب السالفة، والأثر، والضيوف
function drawSide(D,F,shad){const b=Math.round(Math.sin(T*4)*2);
  const beast=(q,go)=>{const[n,x,y]=q,s=Math.sin(T*1.1+x)>.2?'stand2':'stand';shad(x,y,n==='big'?34:15);F(n==='big'?(x>700?'n_dhabyan_':'b_dhabyan_')+s:n+s,x,y,1)};
  for(const k of sKeys){if(!sOpen(k))continue;const t=sT(k),f=sF(k);if(sMap(t)!==S.map)continue;const ok=!t.night||S.clock>=1110;if(t.an&&(!t.pts||(f.p||0)>=t.pts.length-1))beast(t.an);if(t.an2&&ok)beast(t.an2);
    if(t.sp){shad(t.at[0],t.at[1],14);F(t.sp,...t.at)}
    if(t.pts)for(let i=0;i<=Math.min(f.p||0,t.pts.length-1);i++){const[x,y]=t.pts[i],p=t.pts[i-1];if(k!=='khalfan'&&p&&i<=(f.p||0)){g.fillStyle='#8a5830';const L=Math.hypot(x-p[0],y-p[1]);for(let q=12;q<L-14;q+=16){const u=q/L,o=(q/16)%2?4:-4;g.fillRect(Math.round(lerp(p[0],x,u)+o*.6),Math.round(lerp(p[1],y,u)+o),4,2);g.fillRect(Math.round(lerp(p[0],x,u)+o*.6+1),Math.round(lerp(p[1],y,u)+o-1),2,1)}}
      if(k==='khalfan')D.push([y-1,()=>{g.fillStyle='#2b1810';g.fillRect(x-10,y-13,20,13);g.fillStyle='#c9b08c';g.fillRect(x-9,y-12,18,11);g.fillStyle='#e6d3b0';g.fillRect(x-9,y-12,18,3);g.fillStyle='#7c2f20';for(let j=0;j<=i;j++)g.fillRect(x-6+j*5,y-9,2,6)}])}
    if(ev.sy||busy||!sFree())continue;const[x,y]=sPos(k);if(!t.who||people().some(p=>p[0]===t.who))F('bang',x+4,y-(t.who||t.sp?82:t.an&&t.pts&&(f.p||0)>=t.pts.length-1?96:t.need?30:26)+b,0,y+1)}
  if(ev.sb){shad(...ev.sb,9);F('bean',...ev.sb)}
  const st=S.ss||{};if(st.suhail?.i>3&&S.map==='hara')D.push([402,()=>{const x=252,w=Math.round(Math.sin(T*3)*2);g.fillStyle='#2b1810';g.fillRect(x,318,4,84);g.fillRect(x+4,318,38,22+w);g.fillStyle='#a83c28';g.fillRect(x+4,320,36,18+w);g.fillStyle='#fbeccd';for(let i=0;i<4;i++)g.fillRect(x+9+i*8,327+(i%2?w:0),4,4)}]);
  if(st.suhail?.i>3&&S.map==='barr')beast(['big',250,860]);
  if(st.rocket?.i>3&&S.map==='hara'){shad(930,470,14);F('p_lisan',930,470)}
  if(S.well3&&S.map==='khal')D.push([562,()=>{const o=WORLD.barr.objs.find(o=>o.n==='barr14'),a=WORLD.barr.at.barr14;if(a)g.drawImage(img.m_barr_a,a[0],a[1],a[2],a[3],334-a[2]/2,562-a[3],a[2],a[3])}]);
  if(st.bean?.i>3&&S.map===homeM()&&dayN()%3===0){const p=nPos('bean');if(p){shad(p[0]+44,p[1]+4,16);F('k1_dhabyan_'+(Math.sin(T*2)>0?'stand2':'stand'),p[0]+44,p[1]+4)}}}
// عقب السالفة، كلامهم يتغير
const sD=k=>(S.ss?.[k]?.i||0)>3;
TALK.suhail.l.push([()=>sD('suhail'),'أمر على البرق كل خميس. يسابقني لين الغافة، وأخليه يفوز. ...أحياناً هو يخليني.'],[()=>sD('suhail'),'سألوني اليوم عن الراية. قلت لهم: هذي حق الأخير اللي وصل صح.']);
TALK.khalfan.l.push([()=>sD('khalfan')&&!S.ss.khalfan.c,'الطوي عليه اسمين. وكل حد يمر يسأل: منو الثاني؟ وأقول: الأول.'],[()=>sD('khalfan')&&S.ss.khalfan.c,'الماي زين. والحساب مضبوط. بس تعال اشرب، ما بكتبها.']);
TALK.mesbah.l.push([()=>sD('mesbah'),'يدّوه تيي كل جمعة، تقول إن قهوتي خايسة. وتشرب ثلاث.'],[()=>sD('mesbah'),'تعلمت شي متأخر: باجر كلمة ثقيلة. لا تشلها خمسين سنة.']);
TALK.rocket.l.push([()=>sD('rocket'),'أبوي يعلم عمالي كيف يغسلون المطية. طرد اثنين. أحسن أسبوع في حياتي.'],[()=>sD('rocket'),'كرسيك في الصف الأول. لا تتأخر، بحطه حق الدلة.']);
TALK.bean.l.push([()=>sD('bean'),'بنيت حق فنيان مظلة. طلعت قدي أنا. بنام فيها لين ييي.'],[()=>sD('bean'),'غترتي للحين فيها ريحة حليب. ما بغسلها. أسبوعين بس.']);
TALK.yaddoh.l.push([()=>sD('mesbah'),'الرسالة تحت مخدتي. حفظتها، بس أحب أشوف كيف يكتب حرف الحا.'],[()=>sD('bean'),'حبّوب كبر شوي. لا تقول له، بيقيس عمره على العمود.']);
// ---------- راعي الشنطة: يبيع بالدس، والفحص ما يرحم. ما نقول شو فيها ولا كيف تنعطى، لأن الدرس في الخسارة
WHO.shan=['راعي الشنطة','p_shan'];WHO.lajna=['دكتور الفحص','p_rashid'];
const SHP=[1128,330],FINE=[3000,5000,8000],shOn=()=>S.map==='barr'&&!S.kid&&!S.brk&&S.week>1&&S.quest>0&&S.quest<=QI('drive')&&S.shz!==S.season&&S.dope!==abs()&&S.shw!==abs()&&!S.fine&&(S.week%2===0||S.last>3);
function shAct(){return shOn()&&near2(...SHP,54)&&!S.lead&&!S.carry?['منو هذا؟',shMeet]:null}
async function shMeet(){busy=true;joyEnd();const first=!S.shn;S.shn=(S.shn||0)+1;
  await say(first?[['shan','بسسس. لا ترفع صوتك.'],['shan','شفت مطيتك. زينة. بس الزينات وايد، والأول واحد.'],['shan','عندي شنطة. تعطيها منها قبل المركاض، وتطير. ولا تسأل شو فيها، أنا ما أسأل.']]:[['shan','رديت؟ كلهم يردون.'],['shan','نفس الشنطة. ونفس السعر. ونفس القاعدة: إنت ما تعرفني.']]);
  const c=await choice('shan','500 د. ومحد بيدري.',['وإذا انمسكت؟','ما أباها. حلالي مب للبيع','بلغ عليه لجنة السباق']);
  if(c===2){S.shz=S.season;S.money+=400;Snd.coin();S.rep+=60;Snd.win();flash();save();hud();await say([['shan','لحظة، لحظة! نتفاهم!'],['lajna','ندور عليه من موسمين. كم مطية تعبت بسبته.'],['lajna','400 د مكافأة. والسمعة هذي ما تنشرى من شنطة.']]);news('snitch');return}
  if(c===1){S.shw=abs();save();await say([['shan','بتشوفون منو الأول.'],['me','شل شنطته ومشى. والبر رد نظيف.']]);S.trust=Math.min(10,S.trust+.3);return}
  const f=FINE[Math.min(S.dq||0,2)],d=await choice('shan',`تنمسك؟ ينلغي مركزك، وغرامة ${f} د، وما تركض لين تدفعها. ومطيتك بتتعب. بس هذا إذا انمسكت.`,['خلاص، ما أباها','هاك الـ500']);
  if(d===0){S.shw=abs();save();await say([['shan','خواف. ...أو عاقل. ما عدت أفرق.']]);return}
  if(S.money<500){Snd.bad();await say([['shan','ما عندك 500؟ ليش تضيع وقتي؟']]);return}
  S.money-=500;Snd.coin();S.dope=abs();save();hud();await say([['shan','ما شفتني.'],['me','الشنطة خفيفة. بس إيدك اللي شلتها ثقلت.']]);toast('مطيتك أسرع هالأسبوع بس. ولجنة الفحص عند خط النهاية',3000)}
const skipWeek=()=>{S.last=0;for(const c of team())c.tired=Math.max(0,c.tired-60);sleep()};
// قبل المركاض: موقوف؟ أو حبّوب لاحظ شي؟
async function raceGate(){
  if(S.fine){const c=await choice('lajna',`اسمك موقوف. باجي عليك ${S.fine} د مخالفة. تدفع الحين؟`,[S.money>=S.fine?`ادفع ${S.fine} د`:`ادفع اللي عندك: ${S.money} د`,'خلص الأسبوع بدون مركاض','بيمع فلوسها أول']);if(c===0){payFine();return !S.fine}if(c===1)skipWeek();return false}
  if(!await entry())return false;
  if(S.dope===abs()&&ev.dk!==abs()){ev.dk=abs();const c=await choice('bean','ليش قلبها يدق جذي وهي واقفة؟ وعيونها... إنت عطيتها شي؟',['نكنسل المركاض، وتبات عندي','هي بخير. نركض']);if(c===0){S.dope=0;S.trust=Math.min(10,S.trust+.5);like('bean',5);await say([['bean','زين. بيلس عندها الليلة. الناموس ما يطير.']]);skipWeek();return false}await say([['bean','...زين. إنت راعيها.']])}
  return true}
function payFine(){const n=Math.min(S.money,S.fine);if(!n){Snd.bad();toast('ما عندك فلوس',1400);return}S.money-=n;S.fine-=n;Snd.coin();save();hud();if(S.fine)toast(`باجي ${S.fine} د وترد الميدان`,2200);else{Snd.win();toast('خلصت المخالفة. الميدان مفتوح لك',2400)}}
// الفحص عقب المركاض. يرد «صح» إذا انمسك
async function dopeTest(pos){if(S.dope!==abs())return false;const n=S.dpn=(S.dpn||0)+1,p=race.kind==='final'?1:Math.min(.95,.5+n*.12+(pos===1?.15:0)+(race.kind==='fest'?.12:0));S.dope=0;const c=cur();if(c)c.tired=clamp((c.tired||0)+45,0,100);S.trust=Math.max(0,S.trust-2);
  if(Math.random()>p){setTimeout(()=>toast('عدّى الفحص. بس مطيتك تعبانة، وما طالعتك وإنت تمسح عليها',3200),2600);return false}
  const f=FINE[Math.min(S.dq||0,2)];S.dq=(S.dq||0)+1;S.fine=f;S.rep=Math.max(0,S.rep-150);S.last=0;race.run.filter(q=>!q.mine).sort((a,b)=>b.p-a.p).forEach((q,i)=>{S.table[q.name]=(S.table[q.name]||0)+[100,60,40,20,20][i]*(race.kind==='week'?1:2)});news('dope');save();
  Snd.lose();show('');await wait(700);await say([['lajna',`${S.name}؟ تعال شوي. العينة طلعت مب نظيفة.`],['lajna',pos===1?'نزلوا الراية. الناموس مب لكم اليوم.':`مركزك ${pos} انلغى.`],['lajna',`المخالفة ${f} د. وما تدخل الميدان لين آخر درهم.`],['suhail',S.dq>1?'مرة ثانية؟ ما عندي كلام.':'لو قلت لي، كنت ضمرتها وياك ببلاش.'],['me',mf('حط راسه على كتفك. ما يدري شو صار.','حطت راسها على كتفك. ما تدري شو صار.')]]);
  busy=true;S.quest=QUESTS.findIndex(q=>q.id==='home');S.clock=1160;S.x=700;S.y=600;cam.x=680;cam.y=300;cam.state='idle';S.carry='';S.map='azba';snapCam();save();const d=await fade('رديتوا العزبة، ومحد تكلم في السيارة',900);mode='azba';race=null;parts=[];show('azba');hud();await d();busy=false;return true}
function drawShan(F,shad){if(!shOn())return;const[x,y]=SHP;shad(x,y,14);F('p_shan',x,y+(Math.sin(T*1.6)>.6?1:0),S.x<x);if(ev.ps!==abs()&&!busy&&Math.hypot(S.x-x,S.y-y)<150){ev.ps=abs();Snd.ok(1);toast('«بسسس... تعال هني»',1800)}}
Object.assign(NEWS,{dope:{yaddoh:[()=>'سمعت. ما بقول شي. جدّك خسر موسم كامل، وعمره ما نزل راسه.',()=>'مرة ثانية يا وليدي؟ السدو إذا انغزل بخيط خايس، ينقطع في الشتا.'],bean:[()=>'يلست عندها الليل كله. كل ما غمضت عيونها، غمضت عيوني.'],khalfan:[()=>'الناس تسولف. أنا قلت لهم: غلط، وبيتعلم. لا تكذبني.'],rocket:[()=>'أنا أفوز عليك وإنت نظيف. لا تاخذ مني هالمتعة.'],arbab:[()=>'كتبت اسمك في السجل بالقلم الرصاص. باجي عليك تمسحه.']},snitch:{yaddoh:[()=>'بلغت عليه؟ جدّك كان بيسوي نفس الشي، بس بصوت أعلى.'],suhail:[()=>'راعي الشنطة راح! الميدان اليوم ريحته رمل بس.'],rocket:[()=>'كان يمر عليّ كل أسبوع. وكل أسبوع أطرده بالسيارة.']}});
TALK.rocket.l.push([c=>!c.k&&S.shz!==S.season,'في واحد يوقف ورا غافة في شرق البر. إذا قال لك بسسس، كمل دربك.']);
TALK.rashid.l.push([c=>!c.k&&S.shz!==S.season,'الشنطة تعطيها أسبوع، وتاخذ منها موسم. شفتها وايد في عيادتي.']);
// ملابس غامقة لراعي الشنطة من رسمة موجودة
function mkShan(){const a=ATLAS.p_fudul,A=img.atlas,c=document.createElement('canvas');c.width=A.width;c.height=A.height+a[3]+2;const x=c.getContext('2d');x.drawImage(A,0,0);const t=document.createElement('canvas');t.width=a[2];t.height=a[3];const y=t.getContext('2d');y.drawImage(A,...a,0,0,a[2],a[3]);const I=y.getImageData(0,0,a[2],a[3]),d=I.data,h=Math.round(a[3]*.36);for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=Math.floor(i/4/a[2]),l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,skin=r<h&&d[i]>d[i+2]*1.35&&l>.25&&l<.8;if(!skin){d[i]=28+l*70;d[i+1]=24+l*62;d[i+2]=30+l*66}}y.putImageData(I,0,0);const by=a[3]-22;y.fillStyle='#2b1810';y.fillRect(a[2]-13,by,12,11);y.fillStyle='#6b3a22';y.fillRect(a[2]-12,by+1,10,9);y.fillStyle='#c9955c';y.fillRect(a[2]-8,by+3,2,2);x.drawImage(t,0,A.height+1);ATLAS.p_shan=[0,A.height+1,a[2],a[3]];img.atlas=c}
// ---------- كشك «سدو دون»: فنيان يرد طاقتك، وكلمة الأسبوع اللي تنكتب في الكوفي
const KSK=[985,772],kskAt=[1052,790],KW=["1yu6c20ut5ucq","1s44jve1kqkqcb","p17oht19t1z6m","tv5pxw1g20uyt","opkg0p1u82k28","w4sqh2r0cpv7","3g2upls4ls5j","1ske55s185vu88","16vaeyw18q8gsx","10zcad31j77sag","1glwnpf1ctp5e0","1eaiadmlu7ft8"];
WORLD.hara.solid.push([KSK[0]-46,KSK[1]-22,92,20]);
const kNorm=t=>t.replace(/[\u064b-\u065f\u0640\u200b-\u200f\s]/g,'').replace(/[أإآ]/g,'ا').replace(/ة$/,'ه').replace(/ى$/,'ي');
// جايزة كل كلمة بالدور. كلها زينة ومونة، ولا وحدة تفوزك في المركاض
const KRW=[['فانوسين لعزبتك',()=>free('lantern',2)],['300 د، ضيافة الكشك',()=>{S.money+=300;Snd.coin()}],['تكيتين حق المجلس',()=>free('cush1',2)],['6 تمر وعسل سمر',()=>inv({date:6,honey:1})],['نخلة لعزبتك',()=>free('palm1',1)],['زولية سدو',()=>free('rug',1)]];
const KTL=['كل حبة لها دربها. وأحلاهن اللي ما استعجلت.','النار الهادية تطلع الطعم. نفس التضمير.','شم قبل ما تشرب. نص الفنيان في الريحة.','جدّك كان يشربها واقف. عينه على البوش.','اليوم الطحنة ناعمة شوي. لا تخبر دلّول.','الفنيان الزين يخلص قبل السالفة.'];
WST.hara=(o=>()=>[...o(),['bean',...kskAt,kskMeet]])(WST.hara);
HELLO.hara.push(['me','وعقب الدرب جنوب، في كشك قهوة. ريحته واصلة هني.']);
async function kskMeet(){busy=true;joyEnd();if(S.fol==='ks')S.fol='';if(!S.kv){S.kv=1;save();await say([['bean','حياك في كشك «سدو دون»!'],['bean','فتحته عشان اللي يمشي في الحارة ما يرد تعبان.']])}
  const c=await choice('bean','شو تبا؟',['فنيان قهوة','عندي كلمة الأسبوع','بس مار أسلم']);
  if(c===2){await say([['bean',KTL[dayN()%KTL.length]]]);return}
  if(c===1)return kWord();
  if(S.kc===per()){await say([['bean','شربت فنيانك اليوم. الزايد يطير النوم. تعال مرة ثانية.']]);return}
  busy=true;Snd.pour();await wait(700);S.kc=per();S.en=100;like('bean',2);hearts(5,S.x,S.y-40);hud();save();await say([['bean','قهوتك زاهبة.'],['bean',KTL[(dayN()+1)%KTL.length]]]);toast('ردت طاقتك كلها',1500)}
function kWord(){const m=modal(`<div class="sheet"><h2>كلمة الأسبوع</h2><p>كلمة سر من كوفي «سدو دون». كل كلمة لها هدية، وتنفع مرة وحدة.</p><input id="kIn" dir="rtl" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="اكتب الكلمة"><p id="kMs" role="status">${(S.kw||[]).length?`فتحت ${S.kw.length} من ${KW.length}`:''}</p><button class="go" id="kOk">افتح الهدية</button><button class="go sec" id="kx">ارجع</button></div>`),e=$('kIn');
  const bad=t=>{$('kMs').textContent=t;Snd.bad()};
  const go=()=>{const v=kNorm(e.value);if(!v)return bad('اكتب الكلمة أول');const i=KW.indexOf(zh('كشك'+v));S.kw=S.kw||[];if(i<0)return bad('مب هذي. شوف الكلمة في الكوفي وجرب');if(S.kw.includes(i))return bad('هالكلمة فتحتها قبل');
    const r=KRW[S.kw.length%KRW.length];S.kw.push(i);e.blur();closeModal();r[1]();like('bean',4);Snd.win();flash();save();hud();say([['bean','صح! شكلك مريت علينا.'],['bean',`هديتك: ${r[0]}. ${/عزبتك|تكيت|زولية/.test(r[0])?'تحصلها في التعمير.':'بالعافية.'}`]])};
  for(const t of['keydown','keyup'])e.addEventListener(t,v=>{v.stopPropagation();if(t==='keydown'&&v.key==='Enter'){v.preventDefault();go()}});
  tapOn($('kOk'),go);tapOn($('kx'),()=>{e.blur();closeModal()})}
function drawKsk(F,shad){if(S.map!=='hara')return;const[x,y]=KSK;shad(x,y-4,50);F("sdkiosk",x,y)}
// الكشك مرسوم بالكود على ألوان البراند
function mkKiosk(){const A=img.atlas,c=document.createElement('canvas'),W=100,H=104;c.width=Math.max(A.width,W);c.height=A.height+H+2;const x=c.getContext('2d');x.drawImage(A,0,0);const Y=A.height+1,r=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(a,Y+b,w,h)};
  const ink='#2b1810',br='#5a3422',mid='#7a4a2e',car='#c08a55',cr='#f0dfc2',ru='#a4502c';
  r(ink,6,24,88,78);r(mid,8,26,84,74); // الجدار
  for(let i=0;i<6;i++)r(br,8,32+i*12,84,1);
  r(ink,16,42,68,28);r('#3a2216',18,44,64,24); // الشباك
  r(car,18,52,64,1);for(const[a,q]of[[22,cr],[29,ru],[36,cr],[62,car],[69,cr],[76,ru]]){r(q,a,47,4,5)}
  r(ink,42,54,16,14);r(car,44,56,12,12);r(cr,46,58,8,3);r(br,49,62,2,4); // مكينة
  r('#e8d3b0aa',24,60,2,4);r('#e8d3b0aa',26,57,2,3);r(cr,22,64,6,4);
  r(ink,10,68,80,8);r(car,12,69,76,5);r('#d9a873',12,69,76,1); // الطاولة
  r(br,14,78,72,16); // نقشة سدو
  for(let i=0;i<9;i++){const a=14+i*8;r(cr,a+3,80,2,2);r(cr,a+2,82,4,2);r(cr,a+1,84,6,2);r(ru,a+3,84,2,2);r(cr,a+2,86,4,2);r(cr,a+3,88,2,2)}r(ru,14,78,72,1);r(ru,14,92,72,2);
  r(ink,2,22,96,20);for(let i=0;i<8;i++){const q=i%2?cr:ru,a=4+i*11.5|0;r(q,a,24,12,13);r(q,a+2,37,8,3)}r('#00000022',4,34,92,2); // المظلة
  r(ink,14,0,72,24);r(cr,16,2,68,20);r(car,16,20,68,2); // اللوحة
  const t=document.createElement('canvas');t.width=64;t.height=18;const z=t.getContext('2d',{willReadFrequently:true});z.font='500 19px Handjet';z.textAlign='center';z.textBaseline='middle';z.direction='rtl';z.fillStyle=br;z.fillText('سدو دون',32,8);const I=z.getImageData(0,0,64,18);for(let i=3;i<I.data.length;i+=4)I.data[i]=I.data[i]>95?255:0;z.putImageData(I,0,0);x.drawImage(t,18,Y+3);
  ATLAS.sdkiosk=[0,Y,W,H-1];img.atlas=c}
// ---------- مسرح الحارة: كل شخصية لها عرض، وينفتح في يومه. المواعيد من on.json في نسخة الموقع
const STG=[985,634],stgAt=[985,656];
WORLD.hara.solid.push([STG[0]-64,STG[1]-26,128,22]);
const SHW={bean:{n:'الصبّة العالية',w:'يصب القهوة من فوق المسرح'},dallah:{n:'السالفة القصيرة',w:'خمس دقايق بس، يقول'},yaddoh:{n:'ما كلتوا شي',w:'محد يطلع من عرضها يوعان'},arbab:{n:'العرض المرفوض',w:'حتى الستارة ما عيبته'},bloom:{n:'واحد بالمية',w:'كرتون وصل العنوان الغلط'}},SHK=Object.keys(SHW),SHO=['الأول','الثاني','الثالث','الرابع','الخامس'];
const shwT=k=>{const d=(window.RSHOWS||{})[k];return d?Date.parse(d):0},shwOn=k=>!(shwT(k)>Date.now()),shwGet=()=>{try{return JSON.parse(get_('azbati.shows'))||[]}catch(e){return[]}},shwNew=()=>SHK.find(k=>shwOn(k)&&!shwGet().includes(k)),shwDay=k=>new Date(shwT(k)).toLocaleDateString(LNG.date,{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Dubai'});
HELLO.hara.push(['me','وجدام الكشك مسرح صغير! خلني أشوف منو عليه.']);
const stgAct=()=>S.map==='hara'&&near2(...stgAt,46)&&!S.lead&&!S.carry?['المسرح',()=>{if(S.fol==='st')S.fol='';shwMenu()}]:null;
function shwMenu(from){const seen=shwGet(),m=modal(`<div class="sheet"><h2>مسرح الحارة</h2><p>كل شخصية لها عرض، وينفتح في يومه.</p><div class="cards stg">${SHK.map((k,i)=>`<button class="card${shwOn(k)?'':' lk'}" data-k="${k}"${shwOn(k)?'':' disabled'}><canvas width="60" height="60"></canvas><span>${shwOn(k)?WHO[k][0]+': '+SHW[k].n:'العرض '+SHO[i]}<small>${shwOn(k)?seen.includes(k)?'شفته. عيده':SHW[k].w:'يوصل '+shwDay(k)}</small></span></button>`).join('')}</div><button class="go sec" id="kx">ارجع</button></div>`);
  for(const b of m.querySelectorAll('[data-k]')){face(b.firstElementChild,WHO[b.dataset.k][1]);tapOn(b,()=>shwRun(b.dataset.k,from))}tapOn($('kx'),()=>{closeModal();if(from)title()})}
let SH=null;const crowdS={};
function shwSay(...L){return say(L.map(t=>Array.isArray(t)?t:[SH.k,t])).then(()=>{busy=true})}
function shwDo(a){SH.a=a;SH.at=T}
const shwTap=(t,s)=>{const e=$('scene');e.hidden=false;e.firstElementChild.textContent=t;e.lastElementChild.textContent=s;return e};
async function shwRun(k,from){closeModal();busy=true;joyEnd();let d=await fade('',300);show('');rs.scene='stage';mode='scene';SH={k,c:0,cT:0,a:'',at:T,t:T,P:[],x:0,n:0,cl:0,st:[],bat:1,box:k==='bloom'?1:0};await d();
  const e=shwTap(`${WHO[k][0]}: ${SHW[k].n}`,'اضغط يبدا العرض'),t0=performance.now();await new Promise(r=>e.onpointerdown=v=>{v.preventDefault();if(performance.now()-t0>400){Snd.on();r()}});e.hidden=true;
  Snd.cheer(1.2,.12);SH.cT=1;await wait(calm?200:1000);await SHOWS[k]();shwDo('bow');Snd.cheer(3,.2);
  // التصفيق على اللاعب: كل ضغطة ترمي حب
  shwTap(k==='yaddoh'?'صفّق لها!':'صفّق له!','اضغط وايد');await new Promise(r=>{const end=setTimeout(r,6500);e.onpointerdown=v=>{v.preventDefault();SH.cl++;Snd.ok(Math.min(5,SH.cl/2|0));for(let i=0;i<5;i++)SH.P.push({q:'bean',x:Math.random()*VW,y:VH*.72,vx:Math.random()*80-40,vy:-260-Math.random()*200,l:2});if(SH.cl>=10){clearTimeout(end);setTimeout(r,500)}}});
  e.hidden=true;e.lastElementChild.textContent='اضغط تكمل';SH.cT=0;await wait(calm?200:900);
  const seen=shwGet();if(!seen.includes(k)){seen.push(k);put_('azbati.shows',JSON.stringify(seen))}d=await fade('',200);SH=null;rs.scene='';
  if(from){mode='title';title();await d();shwMenu(from);return}
  mode='azba';show('azba');hud();await d();busy=false;if(FOLK[k])like(k,3);if(!(S.sh||[]).includes(k)){S.sh=[...(S.sh||[]),k];S.money+=100;Snd.coin();toast('نصيبك من التذاكر: 100 د',1800)}hud();save()}
const SHOWS={
 async bean(){await shwSay('مساكم الله بالخير! أنا حبّوب.','الناس تصب القهوة من شبر. أنا أصبها من فوق المسرح.');shwDo('pour');for(let i=0;i<3;i++){Snd.pour();await wait(600)}
  await shwSay('شفتوا؟ ولا نقطة برا!');shwDo('flood');Snd.water(1.4);await wait(1500);await shwSay('...لحظة.','منو قال للفنيان يوقف؟','عادي. اللي يبا قهوة يشرب، واللي يبا يسبح يسبح.');shwDo('juggle');Snd.ok(4);await wait(900);await shwSay('قهوتك زاهبة.')},
 async dallah(){await shwSay('أنا دلّول. بقولكم سالفة قصيرة. خمس دقايق.');shwDo('tale');Snd.voice('dallah');await wait(1500);await shwSay('...وهذا كله كان يوم الأحد. نرد ليوم السبت.');shwDo('tale2');await wait(1900);await shwSay('المهم، قام يدّي وطالع الناقة، والناقة طالعته.','وهني تبدا السالفة.');shwDo('sleep');for(let i=0;i<3;i++){Snd.voice('khalfan');await wait(420)}await shwSay('ليش راقدين؟','هذي بس المقدمة!');shwDo('boil');Snd.bad();Snd.horn();await wait(800);await shwSay('زين زين. باجي السالفة باجر. وعقب باجر.')},
 async yaddoh(){await shwSay('منو اللي سوى العرض قبل العشا؟','محد يتم يوعان وأنا واقفة.');for(let i=0;i<3;i++){shwDo('serve');shwPlate(4);Snd.ok(i);await wait(450)}await shwSay('هذا صحن. وهذا صحن. وهذا عشان الصحن الأول.','شبعتوا؟',['bean','شبعنا يدّوه! والله شبعنا!'],'...','ما كلتوا شي.');shwDo('rain');for(let i=0;i<6;i++){shwPlate(7);Snd.clank();await wait(230)}await shwSay('والباجي حطوه في كيس. لا أشوف حد طالع وإيده فاضية.')},
 async arbab(){await shwSay('قبل لا أبدا: هذا العرض فيه خمس أخطا.');await shwStamp('الستارة.',-.26,-.62);await shwStamp('الليت.',.28,-.84);await shwStamp('والجمهور. ليش يالسين؟',.29,-.3);await shwSay('والحين سكوت. بقرا كتاب مهم.');shwDo('read');for(const n of[660,880,660,990,1320]){for(const q of[1,2])Snd.ok(n/220-1|0);await wait(230)}await shwSay(['bean','يا أرباب، الكتاب يطلع صوت لعبة!'],'هذا صوت التفكير.');shwDo('win');Snd.win();await wait(900);await shwSay('...فزت. قصدي خلصت الصفحة.','العرض مقبول. لا تعيدونها.')},
 async bloom(){shwDo('shake');for(let i=0;i<4;i++){Snd.clank();await wait(260)}await shwSay(['bean','كرتون؟ منو طالب كرتون؟'],['yaddoh','هذا يوعان. أسمع بطنه.']);shwDo('open');SH.box=2;Snd.hay();for(let i=0;i<14;i++)SH.P.push({q:'bit',x:VW/2,y:VH*.45,vx:Math.random()*260-130,vy:-120-Math.random()*200,l:1.4});await wait(700);
  await shwSay('مرحباً. أنا بلوم. روبوت لتحضير القهوة.','البطارية: واحد بالمية.',['yaddoh','قلت لكم يوعان.']);for(const b of[35,70,100]){shwDo('feed');await wait(420);SH.bat=b;Snd.ok(b/30|0);await wait(330)}Snd.coin();shwDo('full');await shwSay('تِنغ! مية بالمية.','العيش يشحن. لازم أخبر الشركة.','هذي مب الشعبية اليديدة... صح؟',['yaddoh','اقلط.']);shwDo('dance');Snd.ok(5);await wait(1000);await shwSay('العنوان غلط. بس العيش صح.')}
};
async function shwStamp(t,x,y){await shwSay(t);SH.st.push([x,y,T]);Snd.stamp();shwDo('stamp');flash();await wait(500)}
function shwPlate(n){for(let i=0;i<n;i++)SH.P.push({q:'dish',x:VW/2+(SH.a==='rain'?(Math.random()-.5)*VW:0),y:SH.a==='rain'?-10-Math.random()*60:VH*.4,vx:(Math.random()-.5)*(SH.a==='rain'?60:VW*.9),vy:SH.a==='rain'?60:-230-Math.random()*130,l:2.4})}
const big=(n,x,b,k,f,sx=1,sy=1)=>{const a=ATLAS[n];g.save();g.translate(Math.round(x),Math.round(b));g.scale(k*sx*(f?-1:1),k*sy);g.drawImage(img.atlas,a[0],a[1],a[2],a[3],-Math.round(a[2]/2),-a[3],a[2],a[3]);g.restore()};
function dish(x,y,k=2){g.fillStyle='#2b1810';g.fillRect(x-9*k,y-k,18*k,3*k);g.fillStyle='#fbeccd';g.fillRect(x-8*k,y-k,16*k,2*k);g.fillStyle='#fff8ec';g.fillRect(x-5*k,y-4*k,10*k,3*k);g.fillStyle='#c08a55';g.fillRect(x-3*k,y-5*k,5*k,2*k)}
function drawStage(){const H=SH;if(!H)return;const dt=Math.min(.05,Math.max(0,T-H.t));H.t=T;H.c+=(H.cT-H.c)*Math.min(1,dt*4.5);if(H.cT&&H.c>.985)H.c=1;const a=T-H.at,land=VW>VH,k=(land?2:3)+(H.k==='dallah'?1:0),fy=Math.round(VH*(land?.6:.54)),cx=VW/2,wv=calm?0:1,A=H.a,R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},hw=Math.min(VW/2,land?300:VW/2),L=cx-hw,W=hw*2,top=Math.round(fy-(land?200:330));
  R('#1d100a',0,0,VW,VH);g.save();g.beginPath();g.rect(L,top,W,fy-top+40);g.clip();
  // الخلفية: سما وكثبان مرسومة على قماش، تتغير ويا السالفة
  const night=A==='tale'||A==='tale2'?(Math.sin(a*4-1.5)+1)/2:A==='sleep'?1:0;R('#e8b87e',L,top,W,fy-top);R('#efcb98',L,top+(fy-top)*.35,W,(fy-top)*.3);for(const[d,q,y,h]of[[90,'#d49a62',.62,.12],[130,'#bf7f4b',.74,.1],[70,'#a5683b',.87,.07]]){g.fillStyle=q;g.beginPath();g.moveTo(L,fy);for(let x=0;x<=W;x+=4)g.lineTo(L+x,Math.round(top+(fy-top)*(y-h*Math.sin(x/d+y*9)*.5)));g.lineTo(L+W,fy);g.fill()}
  if(night){g.globalAlpha=night*.62;R('#2a1b3a',L,top,W,fy-top);g.globalAlpha=1}
  if(A==='tale'||A==='tale2'||A==='sleep'){const s=a*4%6.28,mx=x=>L+W*(.5-.42*Math.cos(x)),my=x=>top+(fy-top)*(.6-.42*Math.sin(x));for(const[o,q]of[[0,'#fff3d2'],[3.14,'#dcd3ea']]){const u=(A==='sleep'?1.2+(o?0:3.14):s+o)%6.28;if(u<3.14){g.fillStyle=q;g.beginPath();g.arc(Math.round(mx(u)),Math.round(my(u)),14,0,7);g.fill()}}}
  if(H.k==='yaddoh')for(let i=0;i<W/18;i++)for(let j=0;j<2;j++){const x=L+i*18,y=top+(land?46:72)+j*14;R(i%2?'#a4502c':'#5a3422',x,y,18,12);R('#f0dfc2',x+7,y+3,4,6);R('#f0dfc2',x+5,y+5,8,2)}
  if(H.k==='bean')big('sdkiosk',L+W*.2,fy-6,land?1:1.5|0||1);if(H.k==='arbab')for(let r=0;r<4;r++){const y=top+(fy-top)*(.3+r*.17);for(let i=0;i<W/11;i++)if((i*7+r*3)%9)R(['#a4502c','#5a3422','#c08a55','#7a4a2e','#f0dfc2'][(i*3+r)%5],L+i*11,y-22-(i*5+r)%7,9,22+(i*5+r)%7);R('#3a2216',L,y,W,5)}
  if(H.k==='dallah'){big('tent',L+W*.18,fy-4,1);big('fire',L+W*.8,fy-2,land?1:2,(T*7|0)%2)}
  // خشب المسرح
  R('#7a4a2e',L,fy,W,60);for(let i=0;i<W/34;i++)R('#5a3422',L+i*34,fy,2,60);R('#c08a55',L,fy,W,3);
  // الضو
  g.globalCompositeOperation='lighter';g.globalAlpha=.13;g.fillStyle='#ffd9a0';g.beginPath();g.moveTo(cx-16,top);g.lineTo(cx+16,top);g.lineTo(cx+100,fy+16);g.lineTo(cx-100,fy+16);g.fill();g.beginPath();g.ellipse(cx,fy+14,100,14,0,0,7);g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over';
  // النجم
  const n=WHO[H.k][1],base=fy+16;let y=base,x=cx,sx=1,sy=1+(wv?Math.sin(T*3)*.012:0),f=0,hide=0;const jump=wv*Math.abs(Math.sin(a*8));
  if(A==='pour'||A==='flood'){const up=Math.min(1,a*1.6);y=base-(land?64:110)*(A==='flood'?1:up);x=cx-30*(land?1:1.3);const px=x+30*(land?1:1.3),py=y-14*k,gy=base-9;R('#5a3422',x-40,y,80,6);R('#3a2216',x-34,y+6,5,base-y);R('#3a2216',x+29,y+6,5,base-y);if(up>=1||A==='flood')for(let q=py;q<gy;q+=3)R((q/3|0)%2?'#4b2412':'#6e3a1e',px+(wv*Math.sin(q*.06+T*9)*1.4),q,5,3);R('#2b1810',px-11,gy-2,27,15);R('#fff8ec',px-9,gy,23,11);R('#a4502c',px-9,gy+4,23,3);if(A==='flood'){const w=Math.min(hw,a*150);R('#4b2412',px-w,base+6,w*2,8+Math.min(18,a*7));R('#8a5230',px-w,base+6,w*2,2)}}
  else if(A==='juggle'){y=base-jump*16;for(let i=0;i<5;i++){const u=(T*.9+i/5)%1;big('bean',cx+(u-.5)*170,base-30-Math.sin(u*3.14)*(land?110:170),1,0)}}
  else if(A==='bow'){sy=1-Math.max(0,Math.sin(Math.min(a*3,3.14)))*.16;y=base-(a>1.2?jump*10:0)}
  else if(A==='serve'){sx=1+Math.max(0,.2-a)*.6;sy=1-Math.max(0,.2-a)*.6}
  else if(A==='boil'){x+=wv*Math.sin(T*50)*3;for(let i=0;i<9;i++){const u=(T*1.4+i/9)%1;g.globalAlpha=1-u;R('#fff8ec',cx-3+Math.sin(i*9+T*3)*20*u,base-46*k-u*90,8+u*12,8+u*10);g.globalAlpha=1}}
  else if(A==='stamp'){sy=1-Math.max(0,.18-a);x+=wv*Math.max(0,.3-a)*Math.sin(T*80)*22}
  else if(A==='win')y=base-jump*20;else if(A==='shake')x+=wv*Math.sin(T*42)*5;else if(A==='open')y=base-Math.sin(Math.min(1,a/.6)*3.14)*70;else if(A==='dance'){f=(T*4|0)%2;y=base-jump*14}else if(A==='full')y=base-jump*9;
  if(H.box===1)hide=1;if(H.box===1){const w=46*k/2,h=44*k/2;R('#2b1810',x-w-2,base-h*2-2,w*2+4,h*2+4);R('#c08a55',x-w,base-h*2,w*2,h*2);R('#a5713f',x-w,base-h*2,w*2,6);R('#f0dfc2',x-5,base-h*2,10,h*2);R('#a4502c',x+w-26,base-24,16,14)}
  else if(H.box===2){const w=46*k/2,h=20*k/2;if(A!=='open')R('#2b1810',x-w-60,base-3,0,0);R('#8a5a33',cx-w*1.9,base-6,w*.9,8);R('#8a5a33',cx+w,base-6,w*.9,8)}
  if(!hide){g.fillStyle='#2b181066';g.beginPath();g.ellipse(Math.round(x),base,26*k/2+10,5,0,0,7);g.fill();big(n,x,y,k,f,sx,sy);
   if(H.k==='bloom'&&!A.startsWith('bow')&&A!=='dance'){const bx=cx+(land?70:88),by=base-70*k/2,p=H.bat/100;R('#2b1810',bx-3,by-3,54,26);R('#f0dfc2',bx,by,48,20);R('#2b1810',bx+51,by+4,5,12);R(p<.2?((T*4|0)%2?'#c23f26':'#f0dfc2'):'#7d8a3e',bx+3,by+3,Math.max(4,42*p),14)}
   if(A==='feed'){const u=Math.min(1,a/.42);if(u<1)dish(Math.round(lerp(cx-hw*.8,cx,u)),Math.round(lerp(base-60,base-60*k,u)-Math.sin(u*3.14)*60))}
   if(H.k==='arbab'&&(A==='read'||A==='win')){const w=26*k/2,yy=y-34*k;R('#2b1810',x-w-2,yy-2,w*2+4,24*k/1.6+4);R('#5a3422',x-w,yy,w*2,24*k/1.6);R('#c08a55',x-w+4,yy+4,w*2-8,3);R('#f0dfc2',x-10,yy+16,20,8);if(A==='read'&&(T*6|0)%2)R('#ffe9b0',x-w-8,yy-8,5,5)}}
  g.restore();
  // الستارة
  const cw=Math.round(hw*(1-H.c*.84));for(const s of[-1,1])for(let i=0;i*14<cw;i++){const w=Math.min(14,cw-i*14),x0=s<0?L+i*14:L+W-i*14-w,q=['#8f3f22','#a4502c','#b65f38','#7a3219'][i%4];R(q,x0,top,w,fy-top+22+(i%2?4:0))}
  if(H.c<.5){g.globalAlpha=1-H.c*2;R('#7a3219',cx-1,top,2,fy-top+22);g.globalAlpha=1}
  for(let i=0;i<W/28;i++){R('#a4502c',L+i*28,top-4,28,22);R('#7a3219',L+i*28,top-4,3,22);R('#8f3f22',L+i*28+4,top+18,20,7)}R('#f0dfc2',L,top+13,W,3);
  R('#3a2216',L,top-22,W,18);for(let i=0;i<W/26;i++)R(((T*2|0)+i)%3?'#ffdf9e':'#b98a5a',L+9+i*26,top-16,7,7);
  R('#3a2216',L,fy+40,W,land?30:44);R('#5a3422',L,fy+40,W,3);for(let i=0;i<W/24;i++){const x=L+4+i*24,y=fy+50;R('#f0dfc2',x+7,y,2,12);R('#f0dfc2',x+3,y+3,10,6);R('#a4502c',x+6,y+4,4,4)}
  // الجمهور من ورا
  const cs=crowdS.c||(crowdS.c=(()=>{const c=document.createElement('canvas');c.width=27*6;c.height=44;const q=c.getContext('2d');for(let i=0;i<6;i++){const s=ATLAS['crowd'+i];q.drawImage(img.atlas,s[0],s[1],s[2],s[3],i*27,0,s[2],s[3])}q.globalCompositeOperation='source-atop';q.fillStyle='#2b1810c4';q.fillRect(0,0,c.width,44);return c})());
  const cy=fy+(land?58:92),slp=A==='sleep';for(let r=0;r<2;r++)for(let i=0;i<Math.ceil(VW/46)+1;i++){const j=(i*5+r*2)%6,b=slp?10:wv*(A==='bow'||A==='juggle'||A==='win'?Math.abs(Math.sin(T*9+i*1.7+r))*9:Math.sin(T*2+i)*1.5);g.drawImage(cs,j*27,0,26,44,i*46-26+r*22,Math.round(cy+r*34-b*(slp?-1:1)),52,88);if(slp&&i%2===r){g.fillStyle='#fff8ec';const u=(T*.6+i*.3)%1;g.globalAlpha=1-u;g.font='500 22px Handjet';g.fillText('خخخ',i*46+r*22,cy+r*34-u*34);g.globalAlpha=1}}
  R('#1d100a',0,cy+100,VW,VH);
  for(const p of H.P){p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.q==='dish')dish(Math.round(p.x),Math.round(p.y),land?1:2);else if(p.q==='bean'){R('#2b1810',p.x-4,p.y-3,9,7);R('#7a4a2e',p.x-3,p.y-2,7,5);R('#2b1810',p.x,p.y-2,1,5)}else R('#c08a55',p.x,p.y,6,4)}H.P=H.P.filter(p=>p.l>0&&p.y<VH+20);
  for(const[sx_,sy_,t]of H.st){const u=Math.min(1,(T-t)*6),z=1+(1-u)*1.2;g.save();g.translate(Math.round(cx+sx_*W),Math.round(fy+sy_*(fy-top)*.8));g.rotate(-.16);g.scale(z,z);g.globalAlpha=.35+.65*u;R('#fff8ec',-52,-21,104,42);g.strokeStyle='#a83220';g.lineWidth=4;g.strokeRect(-48,-17,96,34);g.fillStyle='#a83220';g.font='700 32px Handjet';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('مرفوض',0,0);g.restore()}
}
function drawStg(F,shad){if(S.map!=='hara')return;const[x,y]=STG;shad(x,y-4,68);F('sdstage',x,y);const k=shwNew()||SHK[Math.floor(T/9)%SHK.length],j=shwOn(k)?k:'bean';F(WHO[j][1],x,y-16+Math.round(Math.sin(T*2.2)),0,y+.1);if(shwNew())F('bang',x,y-112+Math.round(Math.sin(T*4)*2),0,y+.2)}
function mkStage(){const A=img.atlas,W=136,H=112,c=document.createElement('canvas');c.width=Math.max(A.width,W);c.height=A.height+H+2;const x=c.getContext('2d');x.drawImage(A,0,0);const Y=A.height+1,r=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(a,Y+b,w,h)},ink='#2b1810',br='#5a3422',mid='#7a4a2e',car='#c08a55',cr='#f0dfc2',ru='#a4502c';
  r(ink,4,8,128,86);r('#e8b87e',6,10,124,82);r('#d49a62',6,58,124,34);for(let i=0;i<124;i+=2)r('#bf7f4b',6+i,70+Math.round(Math.sin(i/14)*5),2,22);
  for(let i=0;i<5;i++){const q=['#8f3f22',ru,'#b65f38','#7a3219',ru][i];r(q,6+i*5,10,5,82);r(q,125-i*5,10,5,82)}
  r(ink,0,0,136,12);r(br,2,2,132,8);for(let i=0;i<11;i++)r(i%2?'#ffdf9e':car,6+i*12,4,4,4);for(let i=0;i<11;i++){r(i%2?ru:'#8f3f22',6+i*11.3|0,12,12,9);r('#7a3219',(6+i*11.3|0)+2,21,8,3)}
  r(ink,0,90,136,21);r(mid,2,90,132,6);r(car,2,90,132,1);for(let i=0;i<8;i++)r(br,2+i*17,91,1,5);r(br,2,97,132,12);for(let i=0;i<13;i++){const a=5+i*10;r(cr,a+3,98,2,10);r(cr,a+1,101,6,4);r(ru,a+3,102,2,2)}
  ATLAS.sdstage=[0,Y,W,H-1];img.atlas=c}
// ---------- نقل الحفظ: كود تنسخه من هني وتلصقه في الموقع، أو العكس
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},unb=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),pipe=(u,k)=>new Response(new Blob([u]).stream().pipeThrough(k)).arrayBuffer().then(b=>new Uint8Array(b));
async function mvOut(){save();const j=get_(KEY),u=new TextEncoder().encode(j);try{return'BOSH1.'+b64(await pipe(u,new CompressionStream('deflate')))}catch(e){return'BOSH0.'+b64(u)}}
async function mvIn(t){t=t.replace(/\s/g,'');const m=t.match(/^BOSH([01])\.([A-Za-z0-9+\/=]+)$/);if(!m)return'هذا مب كود حفظ. انسخه كامل من أوله لآخره';let j;try{let u=unb(m[2]);if(m[1]==='1')u=await pipe(u,new DecompressionStream('deflate'));j=new TextDecoder().decode(u);if(!ZR.test(j)||!fair(j))return'الكود ناقص ولا متغير. انسخه مرة ثانية';const s=JSON.parse(j);if(s.v!==1||!s.herd?.length)return'ما في عزبة في هالكود'}catch(e){return'الكود ناقص. انسخه كامل'}
  const o=get_(KEY),s=JSON.parse(bare(j));s.t=Date.now();j=seal(JSON.stringify(s));put_(KEY,j);if(get_(KEY)!==j)return'التلفون ما خلانا نحفظ. فضي مساحة وجرب';if(o)put_(KEY+'.old',o);put_(KEY+'.k','1');CL.next=j;cloudSoon(0);return''}
async function moveS(from){const has=!!(S&&S.herd?.length&&mode!=='title')||!!get_(KEY),code=has?(mode==='title'?null:await mvOut()):null;
  const m=modal(`<div class="sheet"><h2>انقل حفظك</h2>${code?`<p>انسخ الكود، وافتح اللعبة في المكان الثاني، والصقه هناك. ترد لك عزبتك مثل ما هي.</p><textarea id="mvO" class="mv" readonly dir="ltr" aria-label="كود حفظك"></textarea><button class="go" id="mvC">انسخ الكود</button>`:''}<p style="margin-top:12px">عندك كود من مكان ثاني؟ الصقه هني.${code?' عزبتك الحالية تنحفظ على صوب.':''}</p><textarea id="mvI" class="mv" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="الصق الكود هني"></textarea><p id="mvM" role="status"></p><button class="go ${code?'sec':''}" id="mvG">رد عزبتي</button><button class="go sec" id="kx">ارجع</button></div>`),msg=t=>$('mvM').textContent=t;
  for(const e of m.querySelectorAll('textarea'))for(const t of['keydown','keyup'])e.addEventListener(t,v=>v.stopPropagation());
  if(code){$('mvO').value=code;tapOn($('mvC'),async()=>{let ok=0;try{await navigator.clipboard.writeText(code);ok=1}catch(e){const a=$('mvO');a.focus();a.setSelectionRange(0,code.length);try{ok=document.execCommand('copy')}catch(e){}}$('mvC').textContent=ok?'انتسخ':'اضغط على الكود وانسخه بإيدك';if(ok)Snd.ok(3)})}
  tapOn($('mvG'),async()=>{const r=await mvIn($('mvI').value);if(r){Snd.bad();msg(r);return}Snd.win();closeModal();title();toast('ردت عزبتك. كمّل من وين ما وقفت',2600)});tapOn($('kx'),()=>{closeModal();if(from==='title')title()})}
// رأي الربع: يتجمع في رسالة وحدة، وهو يطرشها لراعي المشروع بنفسه. ما يروح شي بروحه
const OPQ=[['كيف اللعبة؟',['أسطورية','حلوه','عادية','ما دشت مزاجي']],['السرعة؟',['زينة','بطيئة','تعلق']],['فهمت شو تسوي من أول؟',['هيه','شوي','لا']],['بترد تلعبها باجر؟',['أكيد','يمكن','لا']]];
function opinion(){const A=[];const m=modal(`<div class="sheet"><h2>قول رايك</h2><p>بصراحة، حتى لو ما عيبتك.</p>${OPQ.map((q,i)=>`<p style="margin:10px 0 6px" id="oq${i}">${q[0]}</p><div class="${q[1].length===3?'cards three':'mg'}" role="group" aria-labelledby="oq${i}">${q[1].map((o,j)=>`<button class="card" data-o="${i}.${j}" aria-pressed="false">${o}</button>`).join('')}</div>`).join('')}<p style="margin:12px 0 6px">شو أكثر شي عيبك، وشو ضايقك؟</p><textarea id="opT" class="mv" dir="rtl" maxlength="600" style="font:500 22px/1.3 Handjet,Tahoma,sans-serif;height:110px;word-break:normal" aria-label="اكتب رايك"></textarea><button class="go" id="opS">طرش رايك</button><p id="mvM" role="status"></p><button class="go sec" id="kx">ارجع</button></div>`);
  for(const t of['keydown','keyup'])$('opT').addEventListener(t,v=>v.stopPropagation());
  m.querySelectorAll('[data-o]').forEach(b=>tapOn(b,()=>{const[i,j]=b.dataset.o.split('.');A[i]=+j;m.querySelectorAll(`[data-o^="${i}."]`).forEach(x=>{const y=x===b;x.classList.toggle('sel',y);x.setAttribute('aria-pressed',y)});Snd.tap()}));
  tapOn($('opS'),async()=>{const s=mode==='title'?load():S,w=$('opT').value.trim();if(!w&&!A.some(x=>x>=0)){Snd.bad();$('mvM').textContent='اختار ولا اكتب شي أول';return}
    const at=!s?'ما بدا':s.kid?'اليوم '+(s.fm?.cal||s.fm?.day||1):`الموسم ${s.season}، الأسبوع ${s.week}`,ua=navigator.userAgent,dv=/iPhone/.test(ua)?'آيفون':/Android/.test(ua)?'أندرويد':'كمبيوتر',txt=`رايي في لعبة راعي البوش\n${OPQ.map((q,i)=>A[i]>=0?`${q[0]} ${q[1][A[i]]}`:'').filter(Boolean).join('\n')}${w?'\n'+w:''}\n(وصلت: ${at} · ${dv})`;
    try{if(navigator.share){await navigator.share({text:txt});$('mvM').textContent='ما قصرت!';return}}catch(e){if(e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(txt);$('mvM').textContent='انتسخ رايك. الصقه في الواتساب وطرشه للي عطاك الرابط'}catch(e){$('opT').value=txt;$('mvM').textContent='انسخ الكلام اللي فوق وطرشه للي عطاك الرابط'}});
  tapOn($('kx'),()=>{const t=mode==='title';closeModal();if(t)title()})}
// ---------- خريطة صغيرة في الزاوية: وين أنا ووين شغلي
const MM={k:'',c:null,t:0,a:Math.PI/2};
function miniBase(w,h){const Z=WORLD[S.map],c=document.createElement('canvas'),x=c.getContext('2d'),z=w/Z.w;c.width=w;c.height=h;x.imageSmoothingQuality='high';x.scale(z,z);x.drawImage(img['m_'+S.map]||img.azba,0,0);
  const At=Z.at||ATLAS,sh=S.map==='azba'?img.atlas:img['m_'+S.map+'_a'];
  for(const o of Z.objs.filter(o=>o.n!=='_'&&(!o.g||built(o.g))).sort((a,b)=>(a.z??a.b)-(b.z??b.b))){const a=o.a?ATLAS[o.n]:At[o.n];x.drawImage(o.a?img.atlas:sh,a[0],a[1],a[2],a[3],o.x,o.b-a[3],a[2],a[3])}
  x.setTransform(1,0,0,1,0,0);x.fillStyle='#fbeccd';for(const e of EX[S.map]||[]){const a=e[1]*z,L=(e[2]-e[1])*z,b=Math.max(2,Math.round(w/50));e[0]==='e'?x.fillRect(w-b,a,b,L):e[0]==='w'?x.fillRect(0,a,b,L):e[0]==='n'?x.fillRect(a,Z.top*z-b,L,b):x.fillRect(a,h-b,L,b)}return c}
function mini(){const e=$('mini'),on=mode==='azba'&&!ED;if(e.hidden===on)e.hidden=!on;if(!on||T-MM.t<.06&&T>=MM.t)return;MM.t=T;
  const Z=WORLD[S.map],land=GW()>GH(),tp=land?'':botOf($('quest'))+8+($('res').hidden?0:$('res').offsetHeight+6)+'px',cw=land?116:104,W=Math.round(cw*Math.min(3,dpr)),z=W/Z.w,H=Math.round(Z.h*z),k=[S.map,W,(S.fm?.b||[]).join()].join('|'),v=$('mm');
  if(e.style.top!==tp)e.style.top=tp;if(k!==MM.k){MM.k=k;MM.c=miniBase(W,H);v.width=W;v.height=H;v.style.width=cw+'px';v.style.height=Math.round(H*cw/W)+'px';$('mmN').textContent=S.map==='azba'?'عزبتك في حمران':PLACE[S.map].n}
  const x=v.getContext('2d'),u=W/cw,dot=(a,b,r,c,o)=>{x.beginPath();x.arc(clamp(a*z,r*u,W-r*u),clamp(b*z,r*u,H-r*u),r*u,0,7);x.fillStyle=c;x.fill();if(o){x.lineWidth=1.3*u;x.strokeStyle=o;x.stroke()}};
  x.drawImage(MM.c,0,0);x.fillStyle='#2b18104d';x.fillRect(0,0,W,H);
  for(const h of LIV.H)dot(h.x,h.y,1.4,'#fff1d6');for(const p of people())dot(p[1],p[2],2,'#fbeccd','#2b1810');if(S.map===homeM()&&(S.kid||S.map==='azba')&&quest()!=='fetch')dot(cam.x,cam.y,2.4,'#fff1d6','#2b1810');
  const Q=busy?null:hudQ(),at=Q&&aim();if(at){const r=3.6+Math.sin(T*5)*.9;dot(at[0],at[1],r+.6,'#2b1810');dot(at[0],at[1],r,'#3f8f86','#fff8ec')}
  if(Math.hypot(pl.vx||0,pl.vy||0)>8)MM.a=Math.atan2(pl.vy,pl.vx);
  const a=clamp(S.x*z,6*u,W-6*u),b=clamp(S.y*z,6*u,H-6*u),p=(T*.9)%1;x.beginPath();x.arc(a,b,(5+p*8)*u,0,7);x.lineWidth=1.4*u;x.strokeStyle=`rgba(255,248,236,${calm?0:1-p})`;x.stroke();
  x.save();x.translate(a,b);x.rotate(MM.a);x.scale(u,u);x.beginPath();x.moveTo(8,0);x.lineTo(-5,6);x.lineTo(-2.5,0);x.lineTo(-5,-6);x.closePath();x.lineJoin='round';x.lineWidth=5.5;x.strokeStyle='#2b1810';x.stroke();x.lineWidth=2.8;x.strokeStyle='#fff8ec';x.stroke();x.fillStyle='#d23c22';x.fill();x.restore()}
tapOn($('mini'),()=>{if(!busy)mapV()});
tapOn($('bMove'),()=>moveS());tapOn($('bSay'),()=>opinion());$('bSay').hidden=!window.RABAA;
// السكرول بالإصبع والشاشة ملفوفة، لأن المتصفح ما يلفه وياها
for(const id of['modal','mnu']){const m=$(id);let y0=null,t0=0,mv=0;m.addEventListener('pointerdown',e=>{y0=turned()?EY(e):null;t0=m.scrollTop;mv=0});m.addEventListener('pointermove',e=>{if(y0===null)return;const d=EY(e)-y0;if(Math.abs(d)>8)mv=1;if(mv)m.scrollTop=t0-d});
  for(const n of['pointerup','pointercancel'])addEventListener(n,()=>y0=null);m.addEventListener('click',e=>{if(mv){mv=0;e.stopPropagation();e.preventDefault()}},true)}
// ---------- الدورة
let prev=0,acc=0;
// ---------- أيام ما تتشابه: دياي فالتة، وشلة، وأثر غريب
const YADT=[[['yaddoh','جدّك كان ييلس هني بالضبط. يسمي كل حوار، ويحفظ صوت أمه.'],['yaddoh','وكان يقول: اللي تربيه بإيدك، يركض لك بقلبه.']],
 [['yaddoh','تدري ليش سموها عزبة الريح؟ لأن أول ناقة عندنا كانت توصل قبل صوت خفها.'],['yaddoh','محد كان يصدق. لين سابقت سيارة البريد، ووصلت الرسالة عقبها بيوم.']],
 [['yaddoh','جدّك ما كان يخاف من ليل البر. كان يقول: لي هناك ربع.'],['me','منو ربعه؟'],['yaddoh','ما قال. بس كل ليلة ياخذ وياه فنيان زايد.']]];
const mkHens=()=>{const H=[],n=3-(S.fm.n||0);for(let i=0;i<400&&H.length<n;i++){const x=80+Math.random()*780,y=370+Math.random()*320;if(!hit(x,y)&&H.every(h=>Math.hypot(h.x-x,h.y-y)>170)&&Math.hypot(x-S.x,y-S.y)>110&&route([S.x,S.y],[x,y]))H.push({x,y,b:2.2,f:0,mv:0})}ev.hn=H;ev.hd=S.fm.day};
function stepHens(dt){if(S.map!=='maghas')return;if(!ev.hn||ev.hd!==S.fm.day)mkHens();if(busy)return;for(const h of ev.hn){const a=h.x-S.x,b=h.y-S.y,d=Math.hypot(a,b)||1;h.mv=0;if(h.r>0){h.r-=dt;continue}if(d>92){h.b=Math.min(2.2,h.b+dt*.5);continue}h.b-=dt;if(h.b<0){h.r=1.7;h.b=1.5;continue}
  h.mv=1;const v=132*dt,A=Math.atan2(b,a);for(const o of[0,.6,-.6,1.2,-1.2,1.9,-1.9]){const x=h.x+Math.cos(A+o)*v,y=h.y+Math.sin(A+o)*v;if(x>40&&x<910&&y>330&&y<920&&!hit(x,y)){h.x=x;h.y=y;h.f=Math.cos(A+o)<0;break}}if(Math.random()<.12)parts.push({k:'c',x:h.x,y:h.y-8,vx:Math.random()*40-20,vy:-20,l:.6,c:'#fbeccd'})}}
// الشلة: اسمع الدقة وردها
const SHL=['يا حوارٍ ياي من بطن السحابة','خطوته خف، ونظرته مهابة','كل ما ناديت باسمه، رد صوته','والعزبة اللي نست، ردت شبابه'];
function beat(who){return new Promise(res=>{let r=0,q=[],i=0,on=0,miss=0;const N=['دُم','تَك','صفقة'],m=modal(`<div class="sheet"><h2>شلة يدّوه</h2><p id="bS"></p><p class="tick" id="bM">اسمع الدقة، وردها مثلها</p><div class="cards three bt">${N.map((n,k)=>`<button class="card" data-b="${k}">${n}</button>`).join('')}</div></div>`),B=[...m.querySelectorAll('[data-b]')],hit_=(k,ms=230)=>{Snd.beat(k);B[k].classList.add('sel');setTimeout(()=>B[k].classList.remove('sel'),ms)};
  const play=async()=>{on=0;i=0;$('bM').textContent='اسمع...';await wait(650);for(const k of q){if(!B[k].isConnected)return;hit_(k);await wait(470)}$('bM').textContent='دورك!';on=1};
  const go=()=>{$('bS').textContent=SHL.slice(0,r+1).join(' / ');const n=2+r+(who==='bean'?1:0);q=[];while(q.length<n){const k=Math.floor(Math.random()*3);if(q.length>1&&q.at(-1)===k&&q.at(-2)===k)continue;q.push(k)}play()};
  B.forEach((b,k)=>b.addEventListener('pointerdown',async e=>{e.preventDefault();if(!on)return;hit_(k,150);if(q[i]!==k){on=0;miss++;Snd.bad();$('bM').textContent='قربت! مرة ثانية';if(miss>2&&q.length>2){q.pop();miss=0}await wait(700);play();return}if(++i<q.length)return;on=0;Snd.ok(r+2);$('bM').textContent=['زين!','ما شاء الله!','إنت شاعر!'][r]||'زين!';await wait(700);if(++r>2){$('bS').textContent=SHL.join(' / ');Snd.win();await wait(900);closeModal();res()}else go()}));go()})}
// الأثر: كل ريل ولها سالفة
function paw(c,k){const x=c.getContext('2d'),R=(a,b,w,h,q='#7c4c2a')=>{x.fillStyle=q;x.fillRect(a,b,w,h)};c.width=60;c.height=60;R(0,0,60,60,'#d8a970');for(let i=0;i<22;i++)R(i*37%60,i*i*11%59,2,1,'#c49460');
  const pad=(a,b,w,h)=>{R(a+2,b,w-4,h);R(a,b+3,w,h-6);R(a+2,b+2,w-6,3,'#5f3822')},cam_=(a,b,s)=>{pad(a,b,s,s*1.5);pad(a+s+2,b,s,s*1.5);R(a+2,b-4,3,4);R(a+s*2-3,b-4,3,4)};
  if(k==='big'){cam_(6,8,14);cam_(26,34,13)}if(k==='calf'){cam_(12,10,7);cam_(32,36,7)}if(k==='dog')for(const[a,b]of[[12,10],[34,34]]){pad(a,b+7,13,9);R(a-1,b+1,4,5);R(a+4,b-2,4,5);R(a+10,b+1,4,5)}
  if(k==='hen')for(const[a,b]of[[14,8],[36,22],[18,38]]){R(a+4,b,2,14);for(let i=0;i<5;i++){R(a+4-i,b+4+i,2,2);R(a+4+i,b+4+i,2,2)}}
  if(k==='hoof')for(const[a,b]of[[14,6],[32,32]]){for(const o of[0,9]){R(a+o,b+4,7,15);R(a+o+(o?0:2),b,5,5);R(a+o+1,b+6,3,9,'#5f3822')}}}
async function tracks(){const O=['big','calf','dog','hen'].sort(()=>Math.random()-.5);await say([['bean','الغبار مسح الرمل كله. يعني كل أثر هني من الليلة. مثل دفتر يديد.'],['bean',mf(`المضمر الشاطر يعرف حواره من خفه. وين أثر ${N_()}؟`,`المضمر الشاطر يعرف حوارته من خفها. وين أثر ${N_()}؟`)]]);
  await new Promise(res=>{const m=modal(`<div class="sheet"><h2>وين أثر ${N_()}؟</h2><p id="tM">خفين طرايا، وأصغر من خف أمه.</p><div class="tr4">${O.map(k=>`<button class="card" data-t="${k}"><canvas></canvas></button>`).join('')}</div></div>`);m.querySelectorAll('[data-t]').forEach(b=>{paw(b.firstChild,b.dataset.t);tapOn(b,()=>{const k=b.dataset.t;if(k==='calf'){Snd.ok(5);closeModal();res();return}Snd.bad();b.disabled=true;b.style.opacity=.45;$('tM').textContent={big:'هذا خف السحابة. كبير وثقيل.',dog:'هذا سلوقي مر من هني.',hen:'هذي دياية، وضايعة بعد.'}[k]})})});
  await say([['bean','صح! وشوف كيف يلف حوالين بيت الشعر. كان يحرسك وإنت راقد.']]);
  await new Promise(res=>{const m=modal(`<div class="sheet"><h2>وهذا؟</h2><div class="tr4 one"><div class="card"><canvas></canvas></div></div><p>ظلف مشقوق. ريول غنم. بس الغنم لها أربع ريول... وهذا يمشي على ثنتين.</p><button class="go" id="kx">...</button></div>`);paw(m.querySelector('canvas'),'hoof');tapOn($('kx'),()=>{closeModal();res()})});
  await say([['bean','نحن... ما عندنا غنم.'],['bean','يمكن الهوا رسمه. الهوا يرسم أشياء وايد. يلا نمشي. بسرعة.']])}
function newActs(){const s=stp(),f=S.fm,k=s[0];
  if(k==='hens'){const h=(ev.hn||[]).find(h=>near2(h.x,h.y,44));if(h)return['امسكها',()=>{ev.hn.splice(ev.hn.indexOf(h),1);Snd.flap();f.n++;for(let i=0;i<9;i++)parts.push({k:'c',x:h.x,y:h.y-10,vx:Math.random()*70-35,vy:-50*Math.random(),l:.8,c:'#fbeccd'});if(f.n>2){gain('tr',8);S.money+=60;Snd.coin();toast('مسكتهن كلهن! وتحت وحدة منهن 60 د',2200);step()}else{Snd.ok(f.n);toast(['وحدة! باجي ثنتين','ثنتين! باجي وحدة'][f.n-1],900)}hud()}]}
  if(k==='beat'){const w=s[1]||'yaddoh';if(near2(...nPos(w),70))return['غن',async()=>{await say(w==='bean'?[['bean','يدّوه علمتني الشلة. بس أنا أنسى الدقة الأخيرة.'],['bean',mf('غنها وياي، وشوف كيف يمشي عليها.','غنها وياي، وشوف كيف تمشي عليها.')]]:[['yaddoh','وقبل كان عندنا شلة. تنقال حق كل حوار أول ما يوقف على ريوله.'],['yaddoh','اسمع دقتي، وردها عليّ.']]);await beat(w);S.en=100;gain('tr',10);S.trust=Math.min(8,S.trust+.4);hearts(12);Snd.grunt();await say(w==='bean'?[['bean',mf('شفت؟ خطوته صارت على الدقة!','شفت؟ خطوتها صارت على الدقة!')]]:[['yaddoh',mf('شوف حوارك، رفع راسه. عرف إن هذي له.','شوف حوارتك، رفعت راسها. عرفت إن هذي لها.')]]);step()}]}
  if(k==='athr'&&near2(262,560,60))return['شوف الأثر',async()=>{await tracks();gain('tr',10);S.trust=Math.min(8,S.trust+.4);step()}];return null}
function drawNew(F,shad){if(S.map!=='maghas'||!S.kid||!S.fm)return;const k=stp()[0];
  if(k==='hens'&&ev.hn)ev.hn.forEach((h,i)=>{shad(h.x,h.y,8);F(i%2?'hen2':'hen1',h.x,h.y-(h.mv?Math.abs(Math.round(Math.sin(T*22)*3)):h.r>0?0:Math.sin(T*5+i)>.8?1:0),h.f);if(h.r>0)F('bang',h.x+4,h.y-24,0,h.y+1)});
  if(k==='athr'){g.fillStyle='#8a5830';for(let i=0;i<9;i++){const x=196+i*16,y=560+(i%2?5:-5)+Math.round(Math.sin(i)*4);g.fillRect(x,y,3,4);g.fillRect(x+4,y,3,4)}for(let i=0;i<7;i++){const x=226+(i%2?6:-4),y=510+i*15;g.fillRect(x,y,2,5);g.fillRect(x+3,y,2,5)}F('bang',266,540+Math.round(Math.sin(T*4)*2),0,563)}}
// ---------- حرامية الليل
WHO.th1=['ملثم','thief'];WHO.th2=['ملثم ثاني','thief2'];
const TH=()=>S.th=S.th||{n:0,w:0,d:-9};
function tfDue(){if(!cur()||trial)return false;const t=TH();if(t.g||hofDone()&&t.n>1&&Math.random()<.4)return false;const gap=dayN()-t.d;if(S.kid)return S.map==='maghas'&&built('cal')&&stp()[0]==='sleep'&&S.fm.day>8&&S.fm.day<17&&(t.n?gap>2&&Math.random()<.7:1);
  return S.map==='azba'&&!S.brk&&S.week<8&&(S.week>1||S.season>1)&&gap>1&&Math.random()<(t.end?.2:.5)}
const TFI=[[['bean','شش! قم! سمعت همس عند الشبك.'],['bean',mf('حرامية! يبون الحوار!','حرامية! يبون الحوارة!')],['bean','أنا بصرخ من هني. إنت ركض!']],
 [['bean','رمل يتحرك، وما في هوا. ردوا!'],['bean','واحد عند الشبك، والباجي على أغراضنا.']],
 [['bean','قم! الشبك انفتح، وما سمعت الباب!'],['bean','هالمرة أسرع. تعلموا من المرة اللي طافت.']],
 [['bean','شفت ضو سيارة انطفى ورا الغاف.'],['bean','لا تطالعني جذي، ركض!']]];
const tfOut=()=>S.map==='maghas'?[24,694]:[936,640];
async function thieves(){const t=TH();t.n++;t.d=dayN();busy=true;joyEnd();const d0=await fade('نص الليل...',800);S.clock=1236;S.en=100;S.lead=false;S.carry='';cam.path=[];cam.state='thief';[cam.x,cam.y]=S.map==='maghas'?HOME():[680,300];const b=S.map==='maghas'?AT('tent'):[214,250];[S.x,S.y]=[b[0],b[1]+(S.map==='maghas'?20:40)];unstick();pl.vx=pl.vy=0;pl.dir='front';snapCam();parts=[];hud();await d0();
  if(S.dog){Snd.bark();await wait(350);Snd.bark()}
  await say([...(S.dog?[['dogx','هاو! هاو هاو!']]:[]),...TFI[(t.n-1)%TFI.length].map(([w,q])=>[w,S.map==='azba'?q.replace('الحوارة','المطية').replace('الحوار','المطية'):q])]);
  const o=tfOut(),k=Math.min(3,t.n-1),mk=(s,x,y,m)=>({s,x,y,m,f:0,v:0});ev.tf={t:0,call:0,o,k,L:[mk('thief',cam.x+(o[0]<200?-34:34),cam.y+6,'lead')],saved:0,got:0,lost:0,P:null};
  const st=S.map==='maghas'?(built('rack')?AT('rack'):[96,430]):[84,440];ev.tf.L.push(mk('thief2',st[0]+34,st[1]+34,'loot'));if(k%2)ev.tf.L.push(mk('thief2',st[0]+20,st[1]+96,'loot'));for(const q of ev.tf.L)if(hit(q.x,q.y))[q.x,q.y]=route([S.x,S.y],[q.x,q.y])?.at(-2)||[q.x,q.y];
  ev.tf.P=S.map==='maghas'?homeWay().slice(0,0).concat([[410,612],[410,694],[262,694],o]):route([cam.x,cam.y],o)||[o];Snd.drums?.(1);const r=await new Promise(res=>ev.tf.res=res);Snd.drums?.(0);await tfEnd(r);ev.tf=null;hud()}
function stepTf(dt){const e=ev.tf;if(!e||busy)return;e.t+=dt;e.call=Math.max(0,e.call-dt);Snd.tick(.3,.62);let live=0;
  const mv=(q,x,y,v)=>{const a=x-q.x,b=y-q.y,d=Math.hypot(a,b);if(d<3)return 1;const s=Math.min(d,v*dt)/d;q.x+=a*s;q.y+=b*s;q.v=1;if(Math.abs(a)>2)q.f=a<0?1:0;return 0};
  for(const q of e.L){q.v=0;if(q.out)continue;if(q.m==='flee'){q.P=q.P||route([q.x,q.y],e.o)||[e.o];const p=q.P[0];if(!p||mv(q,p[0],p[1],190))q.P.shift();if(!q.P.length||Math.hypot(q.x-e.o[0],q.y-e.o[1])<8)q.out=1;continue}
    live++;if(q.m==='lead'){if(e.t<2.4-e.k*.4)continue;if(e.call>e.cw){cam.f=q.x<cam.x;continue}const p=e.P[0];if(!p){q.out=1;e.lost=1;continue}if(mv(q,p[0],p[1],44+e.k*5))e.P.shift();const a=q.x-cam.x,b=q.y-cam.y,d=Math.hypot(a,b);if(d>40){const s=(d-40)/d;cam.x+=a*s;cam.y+=b*s;cam.mv=true;cam.wk+=dt*6;if(Math.abs(a)>2)cam.f=a<0}if(Math.random()<.05)Snd.grunt()}
    else{const d=Math.hypot(q.x-S.x,q.y-S.y);if(e.t<4)continue;q.P=q.P||route([q.x,q.y],e.o)||[e.o];const p=q.P[0];if(S.dog&&!q.dg&&d>120&&e.t>5){q.dg=1;q.slow=3;DG.x=q.x+18;DG.y=q.y+4;Snd.bark();toast(`${S.dog} مسك طرف ثوبه!`,1300)}q.slow=Math.max(0,(q.slow||0)-dt);if(q.slow>0)continue;if(!p||mv(q,p[0],p[1],d<150?108:44))q.P.shift();if(!q.P.length){q.out=1;e.gone=(e.gone||0)+1}}}
  if(!live&&!e.fin){e.fin=1;const r=e.res;setTimeout(()=>r(e),700)}}
function tfAct(){const e=ev.tf;if(!e)return null;const q=e.L.filter(q=>!q.out&&q.m!=='flee'&&near2(q.x,q.y,50)).sort((a,b)=>(a.m==='loot')-(b.m==='loot'))[0];
  if(q)return['امسكه',()=>{const l=q.m==='lead';fxAdd('hit',q.x-8,q.y-14);fxAdd('poof',q.x,q.y+2);q.m='flee';q.P=null;q.s0=1;Snd.hay();Snd.ok(3);for(let i=0;i<14;i++)parts.push({k:'s',x:q.x,y:q.y-6,vx:Math.random()*90-45,vy:-30*Math.random(),l:.7,z:3});Feel.hit('medium');popMe();if(l){e.saved=1;hearts(8);Snd.grunt();toast(mf(`${N_()} ${S.kid?'فلت منه ورد لك':'رد لك'}!`,`${N_()} ${S.kid?'فلتت منه وردت لك':'ردت لك'}!`),1300)}else{e.got++;toast('طاح الكيس من إيده!',1200)}hud()}];
  if(!e.saved&&!e.lost&&e.t>2&&e.call<=0)return['ازقر',()=>{Snd.call(1);e.cw=5.5-(S.trust>3?.9:0)-(S.trust>6?.6:0);e.call=8;hearts(2);Snd.grunt();toast(mf(`${N_()} سمعك، ووقف!`,`${N_()} سمعتك، ووقفت!`),1000)}];return null}
function tfQ(){const e=ev.tf,q=e.L.find(q=>q.m==='lead'&&!q.out)||e.L.find(q=>q.m==='loot'&&!q.out);return{id:'tf',any:1,h:84,hide:!q,m:S.map,q:!q?'شردوا!':q.m==='lead'?`الحرامي ساحب ${N_()}! الحقه، ولا ازقر`:'باجي راعي الكيس! الحقه',at:()=>[q?.x??S.x,q?.y??S.y]}}
async function tfEnd(e){const t=TH(),n=e.L.filter(q=>q.s==='thief2').length,f=S.fm;busy=true;
  if(e.lost){S.trust=Math.max(0,S.trust-.5);const d=await fade('دوروا لين طلع الفير...',1500);[cam.x,cam.y]=S.map==='maghas'?HOME():[680,300];cam.state='idle';S.clock=330;await d();hearts(9);Snd.grunt();const c=t.n%2;await say(c?[['bean',mf('شوف! ياي بروحه، والحبل مقطوع في رقبته!','شوف! ياية بروحها، والحبل مقطوع في رقبتها!')],['me',mf('حافظ درب البيت. فلت منهم ورد.','حافظة درب البيت. فلتت منهم وردت.')]]:[['khalfan',mf('لقيته عند شبكي، يرجف. قلت هذا مب مالي، هذا يدور عليك.','لقيتها عند شبكي، ترجف. قلت هذي مب مالي، هذي تدور عليك.')],['me','ما قصرت يا خلفان.']])}
  else if(e.saved){S.trust=Math.min(S.kid?8:10,S.trust+1);gain('tr',12);t.w++;[cam.x,cam.y]=S.map==='maghas'?HOME():[680,300];cam.state='idle'}
  if(e.gone){if(S.map==='maghas')for(const k of RK)f.res[k]=Math.max(0,f.res[k]-e.gone);else S.money=Math.max(0,S.money-60*e.gone)}
  const all=e.saved&&e.got>=n;if(all){S.money+=100;Snd.win();flash()}
  await say(e.lost?[['bean','ما بتصير مرة ثانية. بنسكر الشبك زين.']]:all?[['bean','شردوا كلهم! وطاح من كيسهم 100 د.'],['bean','وأنا؟ أنا صرخت بصوت عالي وايد. هذا نص الشغل.']]:[['bean',S.map==='maghas'?`${mf('الحوار','الحوارة')} بخير، بس خذوا شوي من أغراضنا.`:`المطية بخير، بس خذوا أغراض بـ${60*(e.gone||0)} د.`],['bean','عادي. الأغراض تتعوض.']]);
  if(all&&t.w>2&&!t.end){t.end=1;await say([['me','واحد منهم ما شرد. طاح لثامه.'],['th1','لا تصرخ. ما بشرد.'],['th1','كان عندي بوش. راحت كلها في سنة وحدة. وما عرفت أشتغل شي ثاني.'],['th1',`${N_()} يوم زقرت ${mf('عليه','عليها')}، ${mf('وقف','وقفت')}. محد من بوشي كان يوقف لي جذي.`]]);
    const c=await choice('th1','سو فيني اللي تباه.',[mf('اشتغل عندي، واحرسه','اشتغل عندي، واحرسها'),'روح، ولا ترد']);if(!c){t.g=1;like('khalfan',4);await say([['th1','...تعطي الحرامي المفتاح؟'],['me','محد يعرف دروب الحرامية أحسن منك.'],['bean','أنا بحرس اللي يحرس. بس من بعيد.']]);toast('صار عندك حارس ليل. ما بترد الحرامية',2800)}else{S.money+=400;Snd.coin();await say([['th1','ما بنساها لك. وهذي 400 د، أول شي خذته، وآخر شي برده.']])}}
  busy=false;hud();save()}
function drawTf(F,shad){const e=ev.tf;if(TH().g&&!e&&S.clock>1140&&(S.map==='maghas'||S.map==='azba')&&!S.brk){const p=S.map==='maghas'?[300,694]:[880,600];shad(p[0],p[1],14);F('worker',p[0],p[1]);F('lantern',p[0]+22,p[1]+2)}if(!e)return;
  for(const q of e.L){if(q.out)continue;shad(q.x,q.y,14);const s=q.v&&Math.sin(T*16)>0;F(q.s+(s?'_r':''),q.x,q.y+2-(q.v?Math.abs(Math.round(Math.sin(T*13)*2)):0),q.f,q.y+2);if(!q.sp&&!busy&&q.m!=='flee'&&fxOk()&&!calm&&near2(q.x,q.y,200)){q.sp=T;fxAdd('ex',0,-40,{f:q});Snd.tap()}if(q.m!=='flee'&&!(T-q.sp<1.4))F('bang',q.x+4,q.y-80+Math.round(Math.sin(T*7)*2),0,q.y+3)}
  const q=e.L.find(q=>q.m==='lead'&&!q.out);if(q){const K=S.kid?[.52,.55,.6,.68,.73][stage()]:1,x=cam.x+(cam.f?-50:50)*K,y=cam.y-78*K;D_line(x,y,q.x,q.y-30)}
  F('lantern',S.x+(pl.flip?-18:18),S.y+2);ev.lit=[S.x,S.y-24]}
const D_line=(x,y,a,b)=>{g.strokeStyle='#7d4c2d';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+a)/2,Math.max(y,b)+10,a,b);g.stroke()};
// ---------- أسابيع حمران: كل صباح سالفة غير
const WKE=[
 async()=>{const c=await choice('bean','باص مدرسة وقف عند الباب! عشرين ياهل يبون يشوفون البوش.',['حياهم! دخلهم','اليوم لا، عندنا شغل']);if(!c){S.trust=Math.min(10,S.trust+1);await say([['bean','واحد منهم سأل: وين زر التشغيل؟'],['me','وخلوا رسمة على الباب. الرسمة ما تشبه المطية، بس فيها قلب.']])}else await say([['bean','زين. بس كانوا يلوحون وهم رايحين.']])},
 async()=>{const c=await choice('khalfan','بعيري دخل عزبتك بالليل، وكل من علفك. كم أعطيك؟',['بيننا ما في حساب','80 د ويصفى الحساب']);if(!c){like('khalfan',6);inv({milk:1});await say([['khalfan','جدّك ثاني. خذ هالحليب، من أم البعير نفسه.']])}else{S.money+=80;Snd.coin();await say([['khalfan','حقك. وبسكر الشبك زين.']])}},
 async()=>{const c=await choice('bean','لقيت محفظة في درب الوقن. فيها 300 د وصورة بعير.',['ندور راعيها','خلها عندنا']);if(!c){S.money+=120;like('mubarak',4);Snd.coin();await say([['mubarak','محفظتي! الفلوس ما تهم. هالبعير أول شي ملكته.'],['mubarak','خذ 120 د. وإذا تبا، بطبع لك نسخة من الصورة.']])}else{S.money+=300;Snd.coin();S.trust=Math.max(0,S.trust-1);await say([['bean','...البعير في الصورة يطالعني طول اليوم.']])}},
 async()=>{const c=await choice('suhail','رهان صغير بدون فلوس: منو يعرف مطيته من صوت خفها، وعينه مغمضة؟',['قدها!','مب اليوم']);if(!c){const w=S.trust>4||Math.random()<.4;if(w){gain('tr',14);like('suhail',5);await say([['me','ثلاث مطايا مرت. والرابعة... هذي هي.'],['suhail','من أول خطوة! عينك في أذنك.']])}else{gain('tr',5);await say([['me','هذي!'],['suhail','هذا أنا.']])}}else await say([['suhail','خسارة. كنت لابس نعال يديدة.']])},
 async()=>{const c=await choice('yaddoh','غزلت لها رسن. بس عندي خيط يكفي لون واحد. شو تختار؟',['أحمر، مثل رسن جدي','أزرق، مثل ماي الطوي']);S.trust=Math.min(10,S.trust+1);like('yaddoh',4);await say([['yaddoh',c?'الأزرق يهدي. وهي يبا لها هدوء قبل الخط.':'جدّك قال نفس الكلمة. حتى هزة الراس نفسها.']])},
 async()=>{const c=await choice('bean','التانكي فيه ضفدع. ضفدع! في الصحرا! شو نسوي؟',['وده الواحة','خله، صار من البيت']);if(!c){inv({date:2});await say([['mesbah','يبتوا لي ضفدع؟ خمسين سنة وأنا أسمع الماي بروحي. الحين حد يرد عليه.']])}else await say([['bean','سميته «ضابط الماي». كل ما ينقص التانكي، ينقنق.'],['bean','هذا موظف بدون راتب!']])},
 async()=>{const c=await choice('rocket','مصور من التلفزيون بيصور العزب. وقفته يم مطيتي... بس هو يبا مطيتك.',['صورهم سوا','خله يصور مطيتي بروحها']);if(!c){like('rocket',7);S.money+=80;Snd.coin();await say([['rocket','سوا؟ ...زين. بس أنا على اليمين. يميني أحلى.']])}else{S.money+=180;Snd.coin();like('rocket',-2);await say([['rocket','عادي. عندي صور وايد. فوق الألف. ما أعدها.']])}},
 async()=>{const c=await choice('bean','الشمس قوية، والمطية عينها على الظل. والتضمير بعده.',['خلها ترتاح ساعة','نكمل، ما في وقت']);if(!c){for(const x of team())x.tired=Math.max(0,x.tired-15);await say([['bean','ارتاحت ساعة. وركضت عقبها جنها ساعتين.']])}else{gain('rc',8);await say([['bean','كملنا. بس طالعتني نظرة... بتذكرها.']])}},
 async()=>{const c=await choice('dallah','الدلة القديمة انشرخت. عمرها أكبر مني ومنك.',['نصلحها','نشتري وحدة يديدة']);if(!c){like('dallah',6);S.trust=Math.min(10,S.trust+.5);await say([['dallah','لحمتها بإيدي. تسرب نقطة كل ساعة. وأنا أعدها وأستانس.']])}else{S.money=Math.max(0,S.money-60);await say([['dallah','اليديدة تلمع. بس القهوة ما عرفتها بعدها.']])}},
 async()=>{const c=await choice('nawaf','عندي كيس تمر زايد، وبيخرب باجر. تاخذه ببلاش؟',['مشكور، باخذه','وزعه على العزب']);if(!c){inv({date:3});await say([['nawaf','وكله بسرعة! مب كله مرة وحدة.']])}else{like('nawaf',6);like('khalfan',3);like('suhail',3);await say([['nawaf','كل العزب تدعي لك اليوم. وأنا بعد، ارتحت من الكيس.']])}}];
async function wkEv(){if(S.week<2&&S.season<2||trial)return;let L=WKE.map((_,i)=>i).filter(i=>!(S.we||[]).includes(i));if(!L.length){S.we=[];L=WKE.map((_,i)=>i)}const i=pick(L);S.we=[...(S.we||[]),i];await WKE[i]();hud();save()}
// ---------- بني حوف: ريولهم ريول غنم، وعهدهم عهد
Object.assign(WHO,{hof:['شيبة بني حوف','hof_stand'],hofk:['ياهل بني حوف','hofk_stand']});
const HC=[330,262],HR=[[560,440],[820,640],[560,860],[330,262]],hofDone=()=>(S.ss?.hof?.i||0)>4,hofOn=()=>S.map==='barr'&&S.clock>=1110&&(()=>{const f=S.ss?.hof;return!!f&&(f.i>4||f.i===1&&(f.p||0)>1||f.i>2)})();
SIDE.hof={n:'بني حوف',w:'أهل البر',from:()=>!S.kid||S.fm.day>9,ch:[
 {h:'في أثر غنم حوالين العزبة، ونحن ما عندنا غنم. كلم حبّوب',who:'bean',l:'الأثر؟',
  run:async f=>{await say([['bean','تذكر الأثر؟ ريول الغنم؟ رد أمس بالليل.'],['me','يمكن غنم خلفان.'],['bean','عديتهن. الغنم عندها أربع ريول. وهذا عنده ثنتين.'],['bean','وقف عند الشبك. ما فتحه. بس... وقف. وعقب مشى صوب البر.']]);f.a=await choice('bean','يدّوه تقول: اللي ما تعرفه بالليل، سلم عليه وامش.',['بلحق الأثر الليلة','يمكن حد يمزح ويانا']);await say(f.a?[['bean','يمزح؟ بريول غنم؟'],['bean','زين. روح شوف منو يمزح. أنا بحرس التانكي.']]:[['bean','بروحك؟ شجاع.'],['bean','أنا بحرس التانكي. التانكي مهم وايد.']])}},
 {h:'اتبع أثر الظلوف في البر بالليل',map:'barr',night:1,l:'شوف',pts:[[600,250,'ظلفين مشقوقين. بس الخطوة خطوة ريال، طويلة وعلى مهلها.'],[470,264,'فنيان قهوة على الرمل. بعده حار. وعدال الفنيان... نفس الأثر.'],[330,262,'ضو صغيرة، ما لها دخان. وحد يالس يترياك من قبل ما توصل.']],
  run:async f=>{await say([['hof','ايلس يا ولد راعي الريح. القهوة ما تتريا.'],['me','تعرفني؟'],['hof','أعرف خطوتك. جدّك كان يمشي نفسها. يثقل على اليمين.']]);f.b=await choice('me','الثوب قصير، وتحته... ظلوف.',['تطالع ريوله','تطالع الفنيان']);
   await say(f.b?[['hof','ما طالعت. وشفت.'],['hof','جدّك سوى نفس الشي. شرب، ومدح القهوة، وعقب قال: ريولك تتعب من الرمل؟'],['hofk','محد سألنا جذي قبل.']]:[['hof','طالع، ما عليه. ما يعورنا.'],['hof','كلكم تطالعون. الفرق منو يتم يالس عقب ما يشوف.'],['hofk','وإنت بعدك يالس!']]);
   await say([['hof','نحن بني حوف. هل هالبر من قبل الشبوك.'],['hof','الناس تقول لعيالها: لا تطلعون بالليل، بياخذونكم بني حوف. ونحن ما خذنا حد.'],['hof','نحن نرد اللي يضيع.'],['me','طرفت عينك. وما تم إلا الضو، وأثر ظلوف صغيرة تركض.']])}},
 {h:'اسأل يدّوه عن بني حوف وجدّك',who:'yaddoh',l:'بني حوف',
  run:async f=>{await say([['me','يدّوه، جدي كان يعرف بني حوف؟'],['yaddoh','...سكر الباب.'],['yaddoh','سنة القحط، يفت كل الطوايا إلا طوينا. وبالليل حد كان ييي عند السياج، وما يدخل.'],['yaddoh','جدّك طلع لهم بسطل ماي وفنيان. رد الفير، وعلى ثوبه أثر إيد صغيرة.'],['yaddoh','قال: عطشانين. شو يهم كيف ريولهم؟']]);
   f.c=await choice('yaddoh','ومن ذيك الليلة ولا حوار ضاع علينا. وكان كل ليلة يحط لهم فنيان زايد تحت الغافة.',['ومنو يحطه الحين؟','وما خفتي منهم؟']);await say(f.c?[['yaddoh','خفت ليلة. وعقب سمعت ياهلهم يضحك.'],['yaddoh','اللي ياهله يضحك، ما يخوف.']]:[['yaddoh','من يوم راح، محد.'],['yaddoh','أنا ريولي ما توصل. ...بس إنت توصل.']]);await say([['yaddoh','خذ. هذا فنيانهم. مكسور طرفه، لا تبدله. هم يعرفونه.']]);like('yaddoh',6)}},
 {h:'حط فنيان جدّك عند ضو بني حوف في البر، بالليل',map:'barr',at:HC,wait:1,night:1,l:'حط الفنيان',
  run:async f=>{Snd.pour();await wait(500);await say([['hofk','الفنيان المكسور! الفنيان المكسور!'],['hof','...سنين وأنا أحط الضو في نفس المكان. وأقول: يمكن الليلة.'],['hof','جدّك سابقنا مرة. على ريوله هو. قلنا له: محد يسبق بني حوف. قال: أدري. وركض.'],['me','وفاز؟'],['hof','خسر. وضحك لين طاح. وقلنا له: اطلب.'],['hof','ما طلب ذهب. قال: إذا ضاع حوار من حلالي في ليلكم، دلوه على البيت.']]);
   f.d=await choice('hof','والحرامية اللي يحومون على شبوكك؟ ليلة تصدهم إنت، وليالي نصدهم نحن وإنت راقد.',['مشكورين على كل ليلة','وليش ما خبرتوني؟']);await say(f.d?[['hof','جدّك طلب ما نقول. قال: خلوه يتعلم يسهر على حلاله.']]:[['hof','لا تشكر. العهد مب دين. العهد جيرة.']]);await say([['hofk','باجر! باجر تسابقني! مثل جدّك!'],['hof','ما بيخليك لين تركض.']])}},
 {h:'ياهل بني حوف يترياك في البر بالليل، يبا سباق',map:'barr',at:HC,wait:1,night:1,l:'يلا سباق',
  run:async f=>{await say([['hofk','نلف على الأعلام ونرد للضو. جاهز؟'],['hof','نصيحة: لا تطالع ريوله. بتخسر من أول لفة.']]);f.e=await hofRace();
   await say(f.e?[['hofk','...سبقتني؟!'],['hof','ها. راعي الريح ما سواها.'],['hof','بيسولفون عنها عندنا مئة سنة. ونحن نعد السنين زين.']]:[['hofk','فزت! فزت على راعي الريح!'],['me','طحت على الرمل، وضحكت.'],['hof','نفس الضحكة. والله نفسها.']]);
   await say([['hof','اطلب.'],['me','نفس اللي طلبه جدي.'],['hof','تم. وخذ هالجرس. إذا سمعته يرن بالليل بدون هوا... لا تقوم. نحن على الشبك.'],['hofk','وخل الفنيان المكسور مكانه!']]);S.trust=Math.min(10,S.trust+1);gain('tr',70);inv({honey:2});S.fm.res.wood+=8;S.fm.res.bush+=6;hearts(10,330,230);flash();Snd.win();toast('جرس بني حوف: ليالي وايد يردون الحرامية عنك',3000)}}]};
sKeys.push('hof');
function hofRace(){return new Promise(async res=>{S.ride=0;S.en=100;[S.x,S.y]=[356,292];pl.vx=pl.vy=0;busy=true;for(const n of['3','2','1']){toast(n,420);Snd.tap();await wait(480)}busy=false;Snd.horn();ev.hr={i:0,k:0,x:310,y:292,res,P:null,f:0}})}
function stepHof(dt){const e=ev.hr;if(!e||busy)return;S.en=100;const p=HR[e.i];if(p&&Math.hypot(S.x-p[0],S.y-p[1])<46){e.i++;Snd.ok(e.i);for(let i=0;i<8;i++)parts.push({k:'c',x:p[0],y:p[1]-40,vx:Math.random()*80-40,vy:-60*Math.random(),l:.7})}
  const q=HR[e.k];if(q){e.P=e.P||route([e.x,e.y],q)||[q];const w=e.P[0],a=w[0]-e.x,b=w[1]-e.y,d=Math.hypot(a,b);if(d<4){e.P.shift();if(!e.P.length){e.k++;e.P=null}}else{const v=Math.min(d,126*dt)/d;e.x+=a*v;e.y+=b*v;if(Math.abs(a)>2)e.f=a<0?1:0}}
  if(e.i>=HR.length||e.k>=HR.length){const w=e.i>=HR.length;ev.hr=null;w?Snd.win():Snd.cheer(1,.12);e.res(w)}}
function drawHof(F,shad,D_push){const e=ev.hr,r=Math.sin(T*2)>0?'2':'';if(e){HR.forEach((p,i)=>{if(i>=e.i)F(i===e.i?'flag0':'flag1',p[0],p[1])});shad(e.x,e.y,11);F('hofk_stand'+(Math.sin(T*15)>0?'2':''),e.x,e.y+2-Math.abs(Math.round(Math.sin(T*15)*4)),e.f,e.y+2)}
  const[x,y]=HC;if(!hofOn()){if(hz.s&&S.map==='barr'&&S.clock>=1110){fxAdd('poof',x-46,y-6);fxAdd('poof',x+44,y,{d:.18})}hz.s=0;return}
  F('fire',x,y-14,Math.floor(T*7)%2);ev.lit=[x,y-24];if(!hz.s){if(!near2(x,y,250)||y-70<view.y)return;hz.s=1;hz.t=T;fxAdd('hof',x-46,y-6,{l:1.7});fxAdd('hof',x+44,y,{l:1.7,d:.25})}
  const a=calm||!fxOk()?1:clamp((T-hz.t-.7)*2,0,1);if(!a)return;const G=(n,x,b,f)=>D_push(b,()=>{g.globalAlpha=a;foot(n,x,b,f);g.globalAlpha=1});
  shad(x-46,y-10,14*a);G('hof_stand'+r,x-46,y-8);if(!e){shad(x+44,y-4,11*a);G('hofk_stand'+(r?'':'2'),x+44,y-2,1)}}
const HOFT=['ها، راعي الريح. الفنيان مكانه.','حوار خلفان كان ضايع أمس. دليناه. لا تقول له.','البر الليلة ساكت. هذا أحسن خبر.','ياهلنا يقلد مشيتك. يثقل على اليمين.'];
function hofAct(){if(!hofDone()||!hofOn()||ev.hr||ev.sy||!near2(...HC,64))return null;return['قهوة',async()=>{Snd.pour();S.en=100;await say([['hof',HOFT[dayN()%HOFT.length]]]);hud()}]}
TALK.yaddoh.l.push([()=>hofDone(),'سمعت ضحك ياهل صوب البر أمس. سكرت عيني، ونمت أحسن نومة.']);TALK.bean.l.push([()=>hofDone(),'أنا ما أخاف من بني حوف. أنا بس... أسلم عليهم من بعيد. من بعيد وايد.']);
// ---------- إحساس اللعبة: هزة ووقفة قصيرة في اللحظات المهمة بس. ما تشتغل أبد والسباق شغال
const Feel=(()=>{let tr=0,t=0,stop=0;const K={small:[.15,0],medium:[.4,.05],large:[.8,.12]};
  return{x:0,y:0,
    hit(k){if(calm||mode==='race')return;const[a,s]=K[k];tr=Math.min(1,tr+a);if(stop<=0)stop=s},
    step(real){const u=Math.min(stop,real);stop-=u;tr=Math.max(0,tr-1.4*real);t+=real;const k=tr*tr;this.x=Math.round(6*k*Math.sin(t*47));this.y=Math.round(4*k*Math.sin(t*31));return real-u},
    reset(){tr=stop=0;this.x=this.y=0}}})();
// نطة صغيرة للاعب: ينكبس ويرد، والقدم ثابتة
let popT=-9,feelM='';const popMe=()=>{popT=T};
function squash(x,y,f){const p=(T-popT)/.18;if(calm||p<0||p>=1)return f();const m=p-1,b=1+2.70158*m*m*m+1.70158*m*m;g.save();g.translate(x,y);g.scale(1.2-.2*b,.82+.18*b);g.translate(-x,-y);f();g.restore()}
function frame(t){
  requestAnimationFrame(frame);if(paused)return;const dt=Math.min(.1,prev?(t-prev)/1000:.016);prev=t;const M=mode+S?.map;if(M!==feelM){feelM=M;if(ZM.on||mode==='azba'){size();if(mode==='azba')snapCam();if(mode==='azba'&&!get_('azbati.zoomTip')&&S.quest>1){put_('azbati.zoomTip','1');setTimeout(()=>mode==='azba'&&!busy&&toast('قرّب وبعّد الشاشة باصبعين',2600),2500)}}if(mode!=='win')Feel.reset()}advance(Feel.step(dt));draw()}
function advance(dt){
  acc+=dt;while(acc>=1/60){acc-=1/60;const h=1/60;T+=h;stepParts(h);stepFx();
    if(mode==='azba'){stepAzba(h);stepEvent(h);stepKid(h);stepFolk(h);stepNP(h);stepLive(h);stepDog(h);stepBirds(h);stepNat(h);stepRain(h);stepFeet(h);stepBark(h)}if(mode==='drive')dr+=h;
    if(mode==='race'&&rs.go){const left=RT.len-race.me.p,lead=rank(race)[0],close=left<30&&left>0&&race.run.some(q=>!q.mine&&Math.abs(q.p-race.me.p)<4);stepRace(race,h*(close&&!calm?.45:1),rs.ease);rs.sayT-=h;rx=lerp(rx,rs.ease?14:race.me.boost*-7,.04);dramaStep(h,left)}}
  if(mode==='azba'){hud();Snd.amb(S.clock,S.map==='azba'?Math.hypot(S.x-250,S.y-250):S.map==='maghas'&&built('fire')?Math.hypot(S.x-214-off('fire')[0],S.y-300-off('fire')[1]):999,isWet()?1:0)}else Snd.amb(-1,999);
  Snd.mus(mode==='race'||mode==='win'||mode==='load'||ev.tf||ev.hr?null:S.clock>1130||S.clock<300?'night':'day');
  if(mode==='race'){if(rs.go){raceNoise();Snd.tick(clamp((race.me.p-RT.len*.65)/(RT.len*.3),0,1),RT.period);commentary();const f=race.beat%1;$('ring').style.transform=`scale(${1+(1-f)*.62})`;$('ring').style.opacity=.35+f*.65;if(race.me.fin&&!rs.over)finish()}raceHud();rTags()}
}
function draw(){placeArrow();placeBark();({azba:drawAzba,race:drawRaceX,drive:drawDrive,win(){g.save();g.translate(Feel.x,Feel.y);drawWin();g.restore()},scene:drawScene,title:drawTitle})[mode]?.()}
async function boot(){
  size();await Promise.all([...['atlas','azba','m_wagan','m_wagan_a','m_souq','m_souq_a','m_vets','m_vets_a','m_maghas','m_maghas_a',...['hara','barr','waha','old','khal','karin','quaa','ain'].flatMap(k=>['m_'+k,'m_'+k+'_a']),'signs','rider','icons','sky','dune1','dune2','track','rail'].map(n=>new Promise((r,j)=>{let k=0;const go=()=>{const i=new Image();i.onload=()=>{img[n]=i;r()};i.onerror=()=>++k>3?j():setTimeout(go,700*k);i.src=n+'.png'+(k?'?'+k:'')};go()})),document.fonts?.load('22px Handjet').catch(()=>{})]);
  // إذا الجهاز ما وصل حروف خط البكسل، نرجع لخط الجهاز بدل الحروف المقطعة
  g.font='40px Handjet';if(g.measureText('بب').width>g.measureText('ب').width*1.9)document.documentElement.classList.add('plain');
  mkShan();mkKash();dye('p_nadheer','p_kash',[186,120,52]);dye('p_dheif','p_quaa',[112,44,48]);dye('p_mesbah','p_wqn',[150,120,84]);dye('p_mubarak','p_hisn',[70,84,58]);dye('p_tajer','p_dlal',[52,74,108]);graft('p_fkid',img.m_wagan_a,MAPD.wagan.at.wgx2);{const c=document.createElement('canvas');c.width=c.height=46;const x=c.getContext('2d');x.fillStyle='#0b0709';x.fillRect(0,0,46,46);x.fillStyle='#e9b949';x.fillRect(12,20,8,5);x.fillRect(27,20,8,5);x.fillStyle='#0b0709';x.fillRect(15,20,2,5);x.fillRect(30,20,2,5);graft('p_hzr',c,[0,0,46,46])}mkKiosk();mkStage();cloudStart();title();if(window.RSTAGE)shwMenu(1);if(cheat)toast('حد غير حفظ اللعبة من برا. ردينا لآخر حفظ سليم',3600);requestAnimationFrame(frame);
}
// ---------- الأنساب قدام اللاعب: علامات، وشجرة، وتأسيس خط باسمك
const PCT=v=>Math.round(v*100)+'%',R50=v=>Math.max(50,Math.round(v/50)*50),lnLab=c=>`${c.sex==='m'||c.bull?'ولد':'بنت'} ${LN_(lnOf(c)).n}`;
function seenNick(k){S.nks=S.nks||[];if(!S.nks.includes(k)){S.nks.push(k);return true}return false}
const chips=c=>{const L=LN_(lnOf(c)),l2=c.l2&&LN_(c.l2),gr=gradeOf(c);return`<!--g--><div class="nsb"><b class="gr g${gr}">${GRADE[gr]}</b><span>${lnLab(c)}${l2?` و${l2.n}`:''}${c.pure?' · دم واحد':''}</span><span>${bloodN(c)}</span></div><div class="pc"><span class="up">${gt(c,L.g)}${l2?` · ${gt(c,l2.g)}`:''}</span><span class="dn">${gt(c,L.w)}${c.fx||c.l2?' (خف)':''}</span></div><!--/g-->`};
const box_=(q,t)=>q?`<div class="anc ${q.q>=STRONG?'str':''}"><small>${t}</small><b>${q.n}</b><small>${LN_(q.ln).n} · قوته ${Math.round(q.q*10)}</small></div>`:`<div class="anc no"><small>${t}</small><b>؟</b><small>ما ينعرف</small></div>`;
const treeH=pd=>`<div class="tree">${box_(pd?.s,'الأب')}${box_(pd?.d,'الأم')}${box_(pd?.ss,'جده من أبوه')}${box_(pd?.sd,'جدته من أبوه')}${box_(pd?.ds,'جده من أمه')}${box_(pd?.dd,'جدته من أمه')}</div><p class="nx2">${strongN(pd)?`${strongN(pd)} من 6 أقويا في نسبه. كل ما زادوا، طلعت عياله أندر.`:'ما في نسبه أقويا بعد. نوّخه على بيت أقوى وارفع الجيل الياي.'}</p>`;
const canFound=c=>c.sex==='m'&&!c.calf&&!MYL['x'+c.id]&&Object.keys(S.myl||{}).length<3&&((c.wins||0)>=3||(S.log||[]).some(l=>l[0]===c.name));
function camCard(c,back){const M=S.herd.find(q=>q.id===c.dam),L=LN_(lnOf(c)),l2=c.l2&&LN_(c.l2),P=PROCON[c.coat],m=modal(RAW+`<div class="sheet"><h2>${c.name}</h2><p>${sexN(c)} · ${c.calf?'مفرود':yrT(yrOf(c))} · ${LINEAGE[c.coat].n}${c.id?` · ${status(c)}`:''}</p><canvas class="cpic" data-c="${c.id||'s'+sale.indexOf(c)}"></canvas>${bars_(c)}<div class="nsb"><b class="gr g${gradeOf(c)}">${GRADE[gradeOf(c)]}</b><span>${bloodT(c)}</span></div>
  <div class="pcs"><h3>${LINEAGE[c.coat].n}</h3><span class="up">${P[0]}</span><span class="dn">${P[1]}</span><h3>${lnLab(c)}${l2?` و${l2.n}`:''}</h3><span class="up">${gt(c,L.g)}</span>${l2?`<span class="up">${gt(c,l2.g)}</span>`:''}<span class="dn">${gt(c,L.w)}${c.fx?'، بس تربيتك خففته':c.l2?'، بس الدم الثاني خففه':''}</span></div>
  ${c.dam||c.pd?`<h3 class="th">${c.sex==='m'||c.bull?'شجرته':'شجرتها'}</h3>${treeH(c.pd)}`:''}<p>${c.runs?`ركض ${c.runs} مرات، والناموس ${c.wins}.`:''}${c.calf?`<br>اهتمامك فيه: ${'◆'.repeat(Math.min(5,c.care))||'بعده ما شرب'}. إذا وصل 4 يخف عيبه.`:''}</p>${c.id&&canFound(c)?`<button class="go" id="fnd">أسس خط «عيال ${c.name}»</button>`:''}<button class="go ${c.id&&canFound(c)?'sec':''}" id="kx">زين</button></div>`);pics(m);tapOn($('kx'),()=>back?back():closeModal());if(c.sex==='f')Snd.grunt();
  if($('fnd'))tapOn($('fnd'),async()=>{const k='x'+c.id,G={...L.G},W={};for(const q in l2?.G||{})G[q]=(G[q]||0)+l2.G[q]*.8;for(const q in L.W)W[q]=L.W[q]*.5;G.adj=(G.adj||0)+.04;MYL[k]={n:c.name,g:L.g+(l2?` و${l2.g}`:''),w:L.w+' شوي',G,W};S.myl={...(S.myl||{}),[k]:MYL[k]};c.ln=k;c.l2=null;c.pure=0;closeModal();flash();Feel.hit('large');Snd.win();save();await say([['yaddoh',`من اليوم الناس بتقول: هذا من عيال ${c.name}.`],['bean',`خط باسمك إنت! كل حوار من ${c.name} يشل ميزته، وعيبه أخف.`]]);if(back)back()})}
const bars_=c=>`<div class="bars"><span>السرعة</span><div class="bar"><i style="width:${c.sp*10}%"></i></div><span>النفَس</span><div class="bar"><i style="width:${c.st*10}%"></i></div></div>`;
gene=c=>bars_(c)+(c.ln||c.id?chips(c):'');
// قبل ما تنوّخ: شو ممكن يطلع
function fore_(c,b){const F=forecast(c,b,S.br||0),k=nk_(lnOf(c),lnOf(b)),kn=(S.nks||[]).includes(k),L=[...new Set([lnOf(b),lnOf(c)])].map(q=>LN_(q).n).join(' ولا ');return{F,h:`<div class="fore"><h3>حوار ${c.name} من ${b.name}</h3><div class="ln2"><span>السرعة</span><b>${Math.round(F.lo('sp')*10)} لين ${Math.round(F.hi('sp')*10)}</b></div><div class="ln2"><span>النفَس</span><b>${Math.round(F.lo('st')*10)} لين ${Math.round(F.hi('st')*10)}</b></div><div class="ln2"><span>أقويا في نسبه</span><b>${'◆'.repeat(F.n)}${'◇'.repeat(6-F.n)}</b></div><div class="ln2 big"><span>فرصة النادر</span><b>${PCT(F.rare)}</b></div><div class="ln2"><span>الدم</span><b>${bloodT({b:F.b})}</b></div><div class="ln2"><span>الخط</span><b>${L}</b></div>
  <p class="${F.nick&&kn?(F.nick>0?'up':'dn'):''}">${kn?(NICK[k]?`متوافقين: ${NICK[k]}. ياخذ الميزتين!`:CLASH[k]?`ما يتفاهمون: ${CLASH[k]}.`:''):lnOf(c)===lnOf(b)?'نفس الخط: الميزة أقوى والعيب أقوى.':'توافق الخطين: ما حد جربه عندك بعد.'}</p>${F.m?`<p class="dn">يلتقون في ${F.m}: الجسم أضعف شوي.</p>`:''}</div>`}}
const luckOf=(b,c)=>clamp(luck(b)+fxOf(b).luck+fxOf(c).luck-(meetAt(c,b)?.1:0)+(lv('bashir')>2?.08:0),.4,.96);
// دفتر الأنساب
function nasabBook(){const K=[...Object.keys(NICK),...Object.keys(CLASH)],kn=S.nks||[],m=modal(RAW+`<div class="sheet"><h2>دفتر الأنساب</h2><p>كل مطية لها سلالة (لونها)، ولها خط (ولد منو). جرب وخلط، واكتب اللي تكتشفه.</p><h3 class="th">الخطوط</h3>${Object.entries({...LINES,...(S.myl||{})}).map(([k,l])=>{const ok=(S.lns||[]).includes(k)||S.myl?.[k];return`<div class="lnr ${ok?'':'no'}"><b>${ok?'عيال '+l.n:'؟؟؟'}${l.rare?' <i>نادر</i>':S.myl?.[k]?' <i>خطك</i>':''}</b>${ok?`<span class="up">${l.g}</span><span class="dn">${l.w}</span>`:'<span>بعدك ما ملكت منه</span>'}</div>`}).join('')}<h3 class="th">التوافق · ${kn.length} من ${K.length}</h3>${K.map(k=>{const[a,b]=k.split('+');return kn.includes(k)?`<div class="lnr"><b>${LN_(a).n} ويا ${LN_(b).n}</b><span class="${NICK[k]?'up':'dn'}">${NICK[k]||CLASH[k]}</span></div>`:''}).join('')}<p>${kn.length<K.length?'باجي أسرار. تكتشفها بالولادة، ولا يخبرك عم بشير في الكرين.':'عرفت كل الأسرار!'}</p><button class="go" id="kx">زين</button></div>`);tapOn($('kx'),()=>book())}
// ---------- السوق الحي: الطلب على كل سلالة يتبدل كل أسبوعين
const dem=(coat,P=Math.floor(abs()/2))=>.92+rng(P*53+hash_(coat)%9973)()*.18+(S.last===1&&S.coat===coat?.03:0),demT=c=>{const d=dem(c);return d>1.055?'<i class="up">مطلوبة ▲</i>':d<.965?'<i class="dn">رخيصة ▼</i>':''};
// السوق يشبع: كل بيعة تنزل السعر 7%، ويرجع أسبوع ورا أسبوع
const satN=()=>Math.max(0,(S.sat?.n||0)-(abs()-(S.sat?.w??abs()))),satM=()=>Math.max(.6,1-.07*satN()),satT=()=>satN()?` <b class="dn">السوق شبعان: −${Math.round(100-satM()*100)}%</b>`:'';
const sellsLeft=()=>{if(S.sl?.w!==abs())S.sl={w:abs(),n:0};return 3+(lv('bashir')>1?2:0)-S.sl.n};
// كلام كل واحد وقت السوم
const SOM={
 tajer:{pat:3,lo:.96,hi:.88,buy:{open:p=>`ناقة بنت ناقة! ${p} د، وعندي زبون ثاني يترياني.`,low:()=>'بهالسعر تاخذ خطامها بس!',cnt:p=>`زين... ${p} د. وأنا خسران.`,deal:()=>'مبروك. وقول للناس من وين شريت.',end:()=>'ضيعت وقتي. تعال الأسبوع الياي.',call:p=>`يا ريال! وين رايح؟ ${p} د وخلصنا.`,flaw:w=>`...عيبها؟ ${w}. بس شوف عيونها!`},
  sell:{open:p=>`شفت الحلال. أعطيك ${p} د نقد.`,low:()=>'وايد! السوق نازل يا خوي.',cnt:p=>`عشانك بس، ${p} د.`,deal:()=>'تم. الله يعوضك بأحسن منها.',end:()=>'خلاص، غيرت رايي. الأسبوع الياي.',call:p=>`تعال تعال! ${p} د آخر كلام.`}},
 baqi:{pat:4,lo:.94,hi:.88,buy:{open:p=>`حبابك عشرة! دي بهيمة أصيلة. ${p} د وتشيلها.`,low:()=>'يا زول، دي مطية ما خروف! زيد شوية.',cnt:p=>`عشان خاطرك إنت... ${p} د.`,deal:()=>'مبروك عليك! الله يبارك ليك فيها.',end:()=>'خلاص يا زول، نتلاقى الأسبوع الجاي.',call:p=>`تعال تعال! ما تمشي زعلان. ${p} د وده آخر كلام.`}},
 tayeb:{pat:4,lo:.96,hi:.92,sell:{open:p=>`ما شاء الله، بهيمة سمحة! أديك فيها ${p} د.`,low:()=>'كتير يا زول! خلينا في المعقول.',cnt:p=>`طيب... أزيدك. ${p} د.`,deal:()=>'تمام التمام! بهتم بيها زي عيوني.',end:()=>'ما اتفقنا الليلة. الأسبوع الجاي نتكلم.',call:p=>`أصبر يا أخوي! ${p} د، وكفى.`}}};
// السوم: تعرض، يرد عليك، وصبره ينقص. وإذا مشيت، يمكن يزقرك ويمكن لا
function haggle({who,dir,c,val,key,lvl=0,plus=0}){return new Promise(res=>{
  const Q=SOM[who],T_=Q[dir],buy=dir==='buy',H=S.hz=S.hz||{};for(const k in H)if(H[k].w<abs())delete H[k];const r=rng(hash_(key)+abs()*7),r1=r(),r2=r();
  let h=H[key];if(h?.x){Snd.bad();toast(buy?'خلص منك هالأسبوع. شوف غيرها':'خلص، تفاهم وياه الأسبوع الياي',1800);return res(null)}
  const lim=buy?R50(Math.max(.9*val,val*(Q.lo+r1*.05)*(1-.02*lvl))):R50(Math.min((plus>.06?1.02:.98)*val,val*(Q.hi+r1*.05+.025*lvl+plus)));
  if(!h)h=H[key]={w:abs(),p:Q.pat,a:buy?R50(val*(1.14+r2*.1)*(1-.015*lvl)):R50(val*(.7+r2*.06+plus*.5)),n:0};
  let t=T_.open(h.a),my=buy?R50(h.a*.86):R50(h.a*1.22),last=0;const stp=val>4000?200:val>1500?100:50;
  const done=v=>{closeModal();save();res(v)};
  const draw_=()=>{const m=modal(RAW+`<div class="sheet som"><div class="who"><canvas width="60" height="60" id="fP"></canvas><div><h2>${WHO[who][0]}</h2><small>صبره <b class="pat">${'●'.repeat(h.p)}<i>${'●'.repeat(Math.max(0,Q.pat-h.p))}</i></b></small></div></div><p class="spk">«${t}»</p>
   <div class="hrow"><canvas data-c="${c.id&&S.herd.includes(c)?c.id:'s'+sale.indexOf(c)}"></canvas><div><b>${c.name}</b><small>${LINEAGE[c.coat].n} ${demT(c.coat)}</small>${chips(c)}</div></div>
   <div class="pr2"><small>${buy?'طالب':'عارض'}</small><b>${h.a} د</b></div>
   ${last?'':`<div class="stp"><button class="card" id="sm">−</button><div><small>${buy?'سومتك':'طلبك'}</small><b id="mv">${my} د</b></div><button class="card" id="sp">+</button></div><button class="go" id="so">${buy?'أسوم':'أطلب'} بـ <span id="mv2">${my}</span> د</button>`}
   <button class="go ${last?'':'sec'}" id="sy">${buy?'خذيتها':'بعتها'} بـ ${h.a} د</button>${buy&&T_.flaw&&!h.f&&!last?'<button class="go sec" id="sf">شو عيبها؟</button>':''}<button class="go sec" id="sx">${last?'لا، مع السلامة':'بمشي'}</button><small class="nx">فلوسك ${S.money} د</small></div>`);
   face($('fP'),WHO[who][1]);pics(m);const up=()=>{$('mv').textContent=my+' د';$('mv2').textContent=my},ok=v=>{if(buy&&v>S.money){Snd.bad();toast('فلوسك ما تكفي',1100);return false}return true};
   if(!last){const hold=(b,d)=>{tapOn(b,()=>{Snd.tap();my=buy?clamp(my+d,50,h.a):Math.max(h.a,my+d);up()})};hold($('sm'),-stp);hold($('sp'),stp);
    tapOn($('so'),()=>{if(!ok(my))return;const bad=buy?my<lim*.82:my>lim*1.3,gap=Math.abs(h.a-lim),thr=buy?lim+gap*[.5,.25,.1,0][Math.min(3,h.n)]:lim-gap*[.5,.25,.1,0][Math.min(3,h.n)];h.n++;
     if(buy?my>=thr||my>=h.a:my<=thr||my<=h.a){t='';Snd.coin();toast(T_.deal(),1900);H[key].x=1;return done(my)}
     h.p-=bad?2:1;if(h.p<=0){h.x=1;Snd.bad();toast(T_.end(),2200);return done(null)}
     if(bad){Snd.bad();t=T_.low()}else{Snd.ok(1);const to=buy?Math.max(lim,my):Math.min(lim,my);h.a=R50(h.a+(to-h.a)*.45);t=T_.cnt(h.a);my=buy?Math.min(my+stp,h.a):Math.max(my-stp,h.a)}save();draw_()})}
   tapOn($('sy'),()=>{if(!ok(h.a))return;Snd.coin();H[key].x=1;toast(T_.deal(),1900);done(h.a)});
   if($('sf'))tapOn($('sf'),()=>{h.f=1;h.a=R50(Math.max(lim,h.a*.96));my=Math.min(my,h.a);t=T_.flaw(gt(c,LN_(lnOf(c)).w));Snd.ok(1);save();draw_()});
   tapOn($('sx'),()=>{if(last||h.n<1||h.c){h.x=last||h.c?1:h.x;return done(null)}h.c=1;if(r()<.55){last=1;h.a=R50(lim+(h.a-lim)*.4);t=T_.call(h.a);Snd.ok(2);save();draw_()}else{h.x=1;toast(T_.end(),1900);done(null)}})};draw_()})}
const GF=['coat','name','sex','sp','st','cow','bull','preg','ln','l2','b','pd','gift','pure'];
async function buyCam(o,who,back,lvl){
  if(S.kid){Snd.bad();toast(mf('كبّر حوارك أول، وعقب تعال اشتر','كبّر حوارتك أول، وعقب تعال اشتر'),1800);return}
  const run=!o.cow&&!o.bull,room=run&&team().length<teamMax(S.season+(S.brk?1:0));if(S.herd.length+S.herd.filter(c=>c.preg).length+(o.preg?1:0)>=CAP()){Snd.bad();toast(built('x2')?'الشبوك فل. بيع شوي':'الشبوك فل. وسّع العزبة ولا بيع شوي',2000);return}
  if(!room&&!built('qohr')){Snd.bad();toast('ما عندك مكان لها. ابن شبك القحر في ماغص أول',2200);return}
  const p=await haggle({who,dir:'buy',c:o,val:o.cost*dem(o.coat),key:'b'+o.key,lvl});if(p==null)return back();
  S.money-=p;if(who==='baqi')S.dl=(S.dl||0)+1;S.sold=[...(S.sold||[]).slice(-40),o.key];const q={};for(const k of GF)if(o[k]!==undefined)q[k]=o[k];const c=addCam(q);if(room)c.team=true;saw();Snd.coin();save();hud();
  if(gradeOf(c)>2){flash();Feel.hit('medium')}setTimeout(()=>toast(room?`${c.name} ${mfS(c,'صار','صارت')} في حمران، ${mfS(c,'يركض','تركض')} وياك من اليوم`:`${c.name} ${mfS(c,'راح','راحت')} ماغص`,2400),2000);back()}
const mfS=(c,m,f)=>c.sex==='m'?m:f;
const canSell=c=>!keepsake(c)&&c.id!==S.act&&penOf(c,S.herd)!=='azf';
async function sellCam(c,who,back,lvl=0,plus=0){
  if(sellsLeft()<1){Snd.bad();toast('الزباين خلصوا هالأسبوع. تعال الأسبوع الياي',1900);return}
  const p=await haggle({who,dir:'sell',c,val:worth(c)*dem(c.coat)*satM(),key:'s'+who+c.id,lvl,plus});if(p==null)return back();
  S.sl.n++;S.dl=(S.dl||0)+1;S.sat={n:satN()+1,w:abs()};S.herd=S.herd.filter(q=>q!==c);S.money+=p;if(who==='tayeb'&&!c.cow&&!c.bull&&!c.calf&&c.sp+c.st>12.5)S.kn=c.name;Snd.coin();save();hud();back()}
// ---------- الكرين: سوق السودانيين في حمران
// يفتح على مراحل: كل ما كبر اسمك ومعاملتك وياهم، فتحوا لك باب
const kL=()=>S.kl||0,KST=['','ضيف','زبون','معروف','من أهل الكرين'];
const KRQ=[null,
 ()=>[[S.best>0&&S.best<4||(S.season-1)*8+S.week>3,'ادخل أول ثلاثة في مركاض']],
 ()=>[[(S.dl||0)>0||(S.cf||0)>1,(S.cf||0)?`اشتر مطية، ولا اشرب جبنة عم بشير أسبوعين (${S.cf} من 2)`:'اشتر مطية، ولا اشرب جبنة عم بشير أسبوعين']],
 ()=>[[(S.dl||0)>2,`3 بيعات أو شريات (${Math.min(3,S.dl||0)} من 3)`],[S.wins>0,'خذ الناموس مرة']],
 ()=>[[(S.dl||0)>5,`6 بيعات أو شريات (${Math.min(6,S.dl||0)} من 6)`],[S.season>1,'خلص موسم كامل']]];
const KOP=['','سوق الكرين وجبنة عم بشير','الطيب يشتري منك، والسوق يكبر','مضمار عوض، ومطية رابعة في السوق','السلالات النادرة'];
const kNext=()=>kL()<4?KRQ[kL()+1]():null,kReady=()=>{const q=kNext();return!!q&&q.every(x=>x[0])};
const kLad=()=>`<div class="klad"><div class="kst">${[1,2,3,4].map(i=>`<i class="${i<=kL()?'on':''}">${KST[i]}</i>`).join('')}</div>${kL()<4?`<small>الياي: <b>${KOP[kL()+1]}</b></small>${kNext().map(([ok,t])=>`<small class="${ok?'up':''}">${ok?'✓':'○'} ${t}</small>`).join('')}`:'<small class="up">كل أبواب الكرين مفتوحة لك</small>'}</div>`;
const KSAY={1:()=>[...(S.krt?[]:[['awad','السلام عليكم. أنا عوض، من الكرين.']]),['awad','شفنا مطيتك في الميدان. الناس في السوق بتسأل عنك.'],['awad','درب الكرين مفتوح ليك. شرق حارة العزب، والجبنة على النار.']],
 2:()=>[['bashir','الزول ده بيعرف يقعد وبيعرف يسوم. يا الطيب، تعال سلم عليه.'],['tayeb','مرحب بيك. من الليلة أنا بشتري منك، والسعر بالتراضي.']],
 3:()=>[['awad','شفت الناموس حقك. وشفت معاملتك وياهم.'],['awad','المضمار مفتوح ليك. جيب مطيتك، والعيب بنروّضه سوا.']],
 4:()=>[['baqi','موسم كامل، وكلمتك ما نزلت الأرض.'],['bashir','في بهايم ما بنوريها إلا لأهلنا. وإنت بقيت منهم.'],['baqi','النادرة بتجي كل تلاتة أسابيع. بحجز ليك الشوفة الأولى.']]};
let kTm=0,kBz=0;
async function kChk(){if(kBz||busy||T<kTm||S.kid||S.brk||S.lead||ev.tf||ev.hr||ev.fl||ev.ds||S.ride||!$('modal').hidden)return;kTm=T+1;const n=kL()+1;if(n>4||!(n===1?['azba','hara']:['karin']).includes(S.map)||!kReady())return;
  kBz=1;await say(KSAY[n]());S.kl=n;if(n===1)S.krt=1;kK='';flash();Feel.hit('medium');Snd.win();save();hud();toast(`${n===1?'انفتح لك':`صرت «${KST[n]}» في الكرين`}: ${KOP[n]}`,3000);kBz=0}
const kNo=(who,n,t)=>async()=>{await say([[who,t]]);const m=modal(RAW+`<div class="sheet"><h2>بعده مقفل</h2><p>يفتح يوم تصير «${KST[n]}» في الكرين.</p>${kLad()}<button class="go sec" id="kx">زين</button></div>`);tapOn($('kx'),closeModal)};
const KWK=()=>abs(),rareWk=(w=KWK())=>kL()>3&&w%3===1;
function karinSale(){const P=KWK(),R=rng(P*733+29),up=Math.min(S.season,8)*.15,used=[],nm=k=>{const L=(k==='c'?COWS:k==='m'?MALES:NAMES).filter(n=>!used.includes(n)&&!S.herd.some(c=>c.name===n)&&!(S.lg||[]).includes(n)),n=L[Math.floor(R()*L.length)]||'الوافية';used.push(n);return n},any=a=>a[Math.floor(R()*a.length)];
  return['run','cow',P%2?'run':'mad','x'].map((k,i)=>{const X=k==='x',rare=X&&rareWk();if(X)k=rare?any(['run','run','cow']):any(['bull','run']);const sex=k==='bull'?'m':k==='run'&&R()<.5?'m':'f',sud=rare?R()<.5:R()<.4,coat=sud?any(SUD):rare?any(['misk','misk','dhabyan']):any(LOCAL),lo=rare?7:k==='bull'?6.3:5,w=rare?1.2:2.3,o={kind:k,key:'k'+P+'-'+i,coat,sex,sp:cl10(lo+R()*w+up),st:cl10(lo+R()*w+up),b:sud?1:rare&&coat!=='misk'?.5:0,ln:lineW(R,rare?.75:.06)};
    o.name=nm(k==='cow'||k==='mad'?'c':sex);if(k==='cow'||k==='mad')o.cow=true;if(k==='bull')o.bull=true;o.pd=paper(R,(o.sp+o.st)/2+(rare?.9:-.1),o.ln,o.b,coat);if(rare){o.rare=1;o.l2=R()<.5?null:lineW(R,0);if(o.l2===o.ln)o.l2=null}
    if(k==='mad'){const c=any(LOCAL),q=6.2+R()*1.6+up;o.preg={name:'فحل الكرين',coat:any(SUD),sp:cl10(q),st:cl10(q),b:1,ln:lineW(R,.1),due:P+1+Math.floor(R()*2)};o.preg.pd=paper(R,q,o.preg.ln,1,o.preg.coat)}o.cost=worth(o);return o}).slice(0,Math.min(4,kL()+1)).filter(o=>!(S.sold||[]).includes(o.key)).sort((a,b)=>(b.rare||0)-(a.rare||0))}
const KN2={cow:'ناقة',mad:'مدني',run:'حق السباق',bull:'فحل'};
function karinShop(keep){sale=karinSale();const l=lv('baqi'),m=modal(RAW+`<div class="sheet"><h2>سوق الكرين</h2><p>فلوسك ${S.money} د. ${rareWk()?'<b class="up">اليوم عنده سلالة نادرة!</b>':'السوق يتبدل كل أسبوع.'} عبدالباقي يقول العيب قبل الميزة.</p>${kLad()}${sale.map((o,i)=>`<div class="hrow ${o.rare?'rr':''}"><canvas data-c="s${i}"></canvas><div><b>${o.name}</b><small>${KN2[o.kind]}${o.kind==='run'?` · ${SX(o)}`:''} · ${LINEAGE[o.coat].n} ${demT(o.coat)}${o.preg?`<br>ناخ عليها فحل ${LINEAGE[o.preg.coat].n}، تولد عقب ${weeksT(Math.max(1,o.preg.due-abs()))}`:''}</small>${gene(o)}</div><div class="hb"><button class="card" data-o="${i}">سوم<small>${R50(o.cost*dem(o.coat))} د</small></button><button class="card" data-n="${i}">نسبها</button></div></div>`).join('')||'<p>شريت السوق كله! تعال الأسبوع الياي.</p>'}<button class="go sec" id="kx">ارجع</button></div>`);
  pics(m);if(typeof keep==='number')m.scrollTop=keep;tapOn($('kx'),closeModal);m.querySelectorAll('[data-n]').forEach(b=>tapOn(b,()=>{const s=m.scrollTop;camCard(sale[b.dataset.n],()=>karinShop(s))}));m.querySelectorAll('[data-o]').forEach(b=>tapOn(b,()=>{const s=m.scrollTop;buyCam(sale[b.dataset.o],'baqi',()=>karinShop(s),l)}))}
// الطيب يشتري، وكل أسبوع يدور شي معين
const WANT=[['محلية صافية',c=>bloodN(c)==='محلية'],['مهجنة',c=>bloodN(c)==='مهجنة'],['حوار صغير',c=>c.calf],['مدني',c=>!!c.preg],['بنفَس طويل',c=>c.st>=7],['سريعة',c=>c.sp>=7]],wantK=()=>WANT[(KWK()*5+S.season)%WANT.length];
function karinSell(keep){const W=wantK(),H=S.herd.filter(canSell),m=modal(RAW+`<div class="sheet"><h2>الطيب يشتري</h2><p>هالأسبوع يدور: <b class="up">${W[0]}</b>، ويزيد لك 10%. باجي له ${Math.max(0,sellsLeft())} هالأسبوع.${satT()}</p>${H.map(c=>`<div class="hrow ${W[1](c)?'rr':''}"><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${sexN(c)} · ${LINEAGE[c.coat].n} ${demT(c.coat)}</small>${chips(c)}</div><div class="hb"><button class="card" data-v="${c.id}">بيع<small>${R50(worth(c)*dem(c.coat)*satM())} د</small></button></div></div>`).join('')||'<p>ما عندك شي للبيع الحين. مطيتك وذكرى جدّك ما ينباعون.</p>'}<button class="go sec" id="kx">ارجع</button></div>`);pics(m);if(typeof keep==='number')m.scrollTop=keep;tapOn($('kx'),closeModal);
  m.querySelectorAll('[data-v]').forEach(b=>tapOn(b,()=>{const c=S.herd.find(q=>q.id==b.dataset.v),s=m.scrollTop;sellCam(c,'tayeb',()=>karinSell(s),lv('tayeb'),W[1](c)?.1:0)}))}
// عوض يروّض العيب: كم أسبوع شغل، ومرة وحدة لكل مطية
const AWP=()=>[500,400,250,0][lv('awad')];
function awadTrain(){const H=S.herd.filter(c=>!c.cow&&!c.bull&&!c.calf),p=AWP(),bz=S.aw===abs(),m=modal(RAW+`<div class="sheet"><h2>مضمار عوض</h2><p>${bz?'عوض مشغول ويا مطيتك هالأسبوع.':`يروّض عيب المطية ويخليه يخف أكثر من النص. ${p?p+' د':'لك ببلاش'}، ووحدة في الأسبوع.`}</p>${H.map(c=>`<div class="hrow"><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${LINEAGE[c.coat].n}</small>${chips(c)}</div><div class="hb">${c.fx?'<small class="up">خف عيبه</small>':`<button class="card ${bz?'lock':''}" data-a="${c.id}">روّضه</button>`}</div></div>`).join('')}<button class="go sec" id="kx">ارجع</button></div>`);pics(m);tapOn($('kx'),closeModal);
  m.querySelectorAll('[data-a]').forEach(b=>tapOn(b,async()=>{if(bz){Snd.bad();return}if(p>S.money){Snd.bad();toast('فلوسك ما تكفي',1000);return}const c=S.herd.find(q=>q.id==b.dataset.a);S.money-=p;S.aw=abs();c.fx=1;Snd.ok(4);save();hud();closeModal();await say([['awad',`شوف يا زول، ${c.name} ${mfS(c,'ما عنيد','ما عنيدة')}. ${mfS(c,'خايف','خايفة')} بس.`],['awad','لفّيت معاها المضمار كم مرة بالراحة، والموضوع بقى أخف.']])}))}
// عم بشير: الجبنة، والأسرار
async function jabana(){Snd.pour();S.en=100;hud();const K=[...Object.keys(NICK),...Object.keys(CLASH)].filter(k=>!(S.nks||[]).includes(k)),L=[['bashir',pick(['أتفضل، الجبنة دي بالزنجبيل. اشربها على مهلك.','الجبنة ما بتتشرب واقف. اقعد يا ولدي.'])]],w=KWK();
  if(S.bsh!==w&&K.length&&!S.kid){S.bsh=w;S.cf=(S.cf||0)+1;const k=K[Math.floor(rng(w*17+3)()*K.length)],[a,b]=k.split('+');seenNick(k);L.push(['bashir',NICK[k]?`أقول ليك سر؟ عيال ${LN_(a).n} مع عيال ${LN_(b).n}... ${NICK[k]}.`:`اسمع مني: ما تخلط ${LN_(a).n} مع ${LN_(b).n}. ${CLASH[k]}.`]);setTimeout(()=>0,0)}
  else L.push(['bashir',kL()<4?'في بهايم نادرة ما بنوريها لأي زول. خليك قريب، ويومك بيجي.':rareWk()?'عبدالباقي عنده الليلة حاجة ما بتتكرر. الحق عليها.':`بعد ${weeksT((4-w%3)%3||3)} بتجي بهيمة نادرة من الشرق. خلي قروشك جاهزة.`]);
  if(lv('bashir')>0){const P=Math.floor(abs()/2)+1,B=[...LOCAL,...SUD].sort((a,b)=>dem(b,P)-dem(a,P));L.push(['bashir',`الأسبوعين الجايات الناس بتدور على ${LINEAGE[B[0]].n}. و${LINEAGE[B.at(-1)].n} رخيصة، دي للشراء.`])}
  save();await say(L)}
// عدة الناس: كلامهم ومهامهم
Object.assign(FOLK,{
 baqi:{n:'عبدالباقي',w:'تاجر الهجن في الكرين',m:'karin',like:['date','bar'],perk:['يفتح لك بسعر أقل','ينزل لك أكثر في السوم','أحسن سعر في الكرين'],help:['علف حق الدرب',()=>inv({bar:3,jat:3})],hi:['حبابك عشرة!','البهيمة السمحة بتبان من وقفتها.'],
  T:[{k:'to',to:'khalfan',i:'ورق النسب',t:'ده ورق نسب ناقة خلفان. توصله ليه ماغص؟'},{k:'res',r:{wood:6},t:'اللوري كسر خشبة في الزريبة. عندك خشب؟'},{k:'inv',r:{jat:2},t:'البهايم جات من سفر وجعانة. تديني جت؟'}]},
 tayeb:{n:'الطيب',w:'يشتري الهجن من كل العزب',m:'karin',like:['honey','ghee'],perk:['يدفع لك أكثر','يدفع لك أكثر وأكثر','أول سعر عنده قريب من آخره'],help:['300 د على الحساب',()=>{S.money+=300}],hi:['الشغل ده أمانة قبل ما يكون قروش.','بشتري بعيني وبقلبي.'],
  T:[{k:'to',to:'saeed',i:'عينة الفحص',t:'البيطري منتظر العينة دي. توصلها للدكتور سعيد؟'},{k:'race',pos:3,t:'وريني حلالك في الميدان. أول تلاتة، وأنا أتكلم عنك في السوق.',q:'ادخل أول ثلاثة في المركاض'},{k:'res',r:{bush:6},t:'داير أغطي اللوري من الشمس. عندك ليف؟'}]},
 awad:{n:'عوض',w:'مضمر هجن الكرين',m:'karin',like:['conc','milk'],perk:['الترويض بـ400 د','الترويض بـ250 د','الترويض ببلاش'],help:['يريّح فريقك كله',()=>{for(const c of team())c.tired=Math.max(0,c.tired-60)}],hi:['هجننا في الميدان معاك. ما بنرحم!','التضمير صبر، ما عصاية.'],
  T:[{k:'stick',pos:4,t:'أنا ما بضرب. وريني مركاض بدون عصا، وأول أربعة.',q:'ادخل أول أربعة والعصا في البطان'},{k:'res',r:{rock:6},t:'داير أعدل المضمار. ناقصني حجر.'},{k:'to',to:'suhail',i:'ساعة التوقيت',t:'دي ساعة سهيل، نساها هنا. توصلها ليه؟'}]},
 bashir:{n:'عم بشير',w:'كبير الكرين، ويعرف كل نسب',m:'karin',like:['date','milk'],perk:['يخبرك شو بينطلب الأسبوعين اليايات','تبيع مطيتين زيادة في الأسبوع','نوقك تلقح أسهل'],help:['يعلمك من خبرته: خبرة تربية',()=>gain('tr',30)],hi:['النسب زي النيل: اللي فوق بيوصل تحت.','اقعد، الجبنة على النار.'],
  T:[{k:'inv',r:{date:2},t:'الجبنة بدون تمر ما بتكمل. عندك تمرتين؟'},{k:'to',to:'mesbah2',i:'',t:''},{k:'res',r:{wood:4},t:'الراكوبة دايرة عود جديد. عندك خشب؟'}].filter(t=>t.to!=='mesbah2')}});
for(const k of['baqi','tayeb','awad','bashir'])WHO[k]=[FOLK[k].n,'p_'+k];
Object.assign(TALK,{
 baqi:{bark:[[0,'بهايم أصيلة!'],[0,'حبابك عشرة!']],l:[[c=>c.l===1,'كسبت! بقول للناس ده زبوني.'],[c=>c.l>3,'المرة الجاية إن شاء الله. البهيمة ما بتنسى الميدان.'],[c=>c.w==='rain','المطرة خير. البهايم بتفرح بيها أكتر مننا.'],[0,'أنا بقول العيب أول. البيع اللي فيه كضب، قروشه ما فيها بركة.'],[0,'العنافي أبيض وسريع، والبشاري أقوى وأصبر. إنت داير شنو؟'],[0,'السوم زي القهوة. لو استعجلت، ما بتذوق.'],[0,'الكرين صغير، لكن كل عزبة في حمران فيها بهيمة مرت من هنا.']],
  t:[{id:'bq',n:'درب اللوري',p:[['من كسلا لبورتسودان، وبعدها البحر. وأنا قاعد جنب البهايم، بغني ليها عشان ما تخاف.'],['أول ناقة جبتها هنا، ما بعتها. لسه عندي. اسمها «الصابرة».'],['ولدي بيسألني: يا أبوي، ليه الهجن؟ قلت ليه: عشان هي الوحيدة البتعرف درب البيت من غير ما تسأل.']]}],a:[{id:'q1',q:'قول لي: بتشتري بعينك ولا بالورق؟',o:[['بعيني',2,'والله زي أبوي. لكن برضو اقرأ الورق.'],['بالورق',2,'ناصح! النسب ما بكضب.']]}]},
 tayeb:{bark:[[0,'منو داير يبيع؟'],[0,'سعر طيب من الطيب']],l:[[c=>c.l===1,'بعد الفوز ده، سلالتك سعرها طلع. جيب لي منها!'],[c=>c.w==='wind','الهوا ده بيغير السوق. الناس بتستعجل تبيع.'],[0,'كل أسبوع في زول بيدور على حاجة معينة. أسألني.'],[0,'لو بعت لي ركّابة قوية، ممكن تلاقيها قدامك في الميدان!'],[0,'المهجنة سريعة، والمحلية ليها أشواطها براها. الاتنين ليهم زباين.'],[0,'ما تبيع وإنت زعلان. وما تشتري وإنت فرحان.']],
  t:[{id:'ty',n:'أكبر غلطة',p:[['مرة بعت بهيمة رخيص عشان ركبتها كانت بتوجعها. بعد سنة، كسبت قدامي.'],['ومن يومها، بشوف جد البهيمة قبل ما أشوف رجلها.']]}],a:[{id:'y1b',q:'لو جاك سعر كبير في مطية بتحبها، تبيع؟',o:[['لا',3,'كده الراجل. أنا برضو عندي واحدة ما بتتباع.'],['أفكر',2,'التفكير نص البيع.']]}]},
 awad:{bark:[[0,'بالراحة... بالراحة...'],[0,'لفة كمان!']],l:[[c=>c.l===1,'غلبتنا المرة دي. لكن هجن الكرين بترجع!'],[c=>c.l>3,'شفت نفَسها خلص بدري؟ هدّيها في النص.'],[c=>c.h<600,'الصباح بدري أحسن وقت. الرملة لسه باردة.'],[0,'العنافي لو طلع أول، ما بتلحقه إلا في الآخر. خلي نفَسك.'],[0,'البهيمة بتسمع قلبك قبل صوتك.'],[0,'عيب البهيمة ما عيب. حاجة لسه ما اتعلمتها.']],
  t:[{id:'aw',n:'سباق الشرق',p:[['في الشرق بنركض عشرين كيلو. مافي ريموت، مافي ساعة. في غبار وأهازيج بس.'],['أبوي كان بيعرف منو الكسبان من صوت الخف، قبل ما يشوفه.'],['لما جيت هنا، قلت الشوط قصير. بعدين فهمت: القصير بيكشفك أسرع.']]}],a:[{id:'w1b',q:'داير أعرفك: بتحب البداية القوية ولا اللحاق؟',o:[['البداية',2,'زي العنافي!'],['اللحاق',2,'زي الصبر. ده أصعب.']]}]},
 bashir:{bark:[[0,'الجبنة جاهزة'],[0,'اقعد يا ولدي']],l:[[c=>c.w==='rain','ريحة المطر والزنجبيل. الدنيا بخير.'],[c=>c.h>1080,'الليل في الكرين هادي. بنسمع البهايم بتحلم.'],[0,'الولد السمح ليه جد سمح. ارجع لورا وانت بتختار.'],[0,'أم قوية وأبو قوي، ده بيت. وجد قوي؟ ده أساس البيت.'],[0,'لو لقيت دمين بيتفاهموا، اكتبهم. ده كنز.'],[0,'شربت جبنة دلّول. قلت ليه: كويسة، لكن وين الزنجبيل؟'],[0,'ما تخلي البهيمة تقابل جدها مرتين. الدم بيتعب.']],
  t:[{id:'bs',n:'دفتر النسب',p:[['عندي دفتر فيه سبع جدود لكل بهيمة. أبوي كتبه، وأنا بكمل.'],['جدك جا هنا مرة. قعد مكانك ده، وسألني عن بعير اسمه «الريح».'],['قلت ليه: ده ما عنده نسب مكتوب. ضحك وقال: خلاص، أكتبه إنت. وكتبته.']]}],a:[{id:'b1b',q:'يا ولدي، الأم أهم ولا الأبو؟',o:[['الأم',3,'صدقت. الأم بتدي وبتربي.'],['الأبو',2,'الأبو بيدي الاسم. لكن اسأل عن أمه برضو.']]}]}});
Object.assign(PLACE,{karin:{n:'الكرين',spots:[]}});
Object.assign(HELLO,{karin:[['me','الكرين. سوق الهجن اللي ما ينام، وأهله من السودان.'],['baqi','حبابك عشرة يا زول! أنا عبدالباقي. اشتري مني براحتك، وكل ما عرفناك أكتر فتحنا ليك باب.'],['bashir','واقعد معاي شوية قبل ما تختار. النسب عندي أنا.']]});
EX.hara.push(['e',430,574,'karin',[36,502]]);EX.karin=[['w',430,574,'hara',[1522,502]]];SGN.karin=8;SGP.hara.push([1496,466]);SGP.karin=[[50,466]];WM.karin=[.74,.281];TRUCK.karin=[935,664];
LOC.splice(2,0,['karin',.74,.281,1,'بيع وشرا · سلالات نادرة']);
HB.karin=[[[930,260,1210,370],['anafi','soghan','bishari','misk']]];AG.karin=['worker'];
WST.karin=()=>[['baqi',635,430,()=>meet('baqi',karinShop,'شوف الحلال')],['tayeb',1070,430,()=>meet('tayeb',kL()>1?karinSell:kNo('tayeb',2,'الشغل بينا بعد ما نعرفك أكتر. ابدأ بعبدالباقي.'),kL()>1?'بيع له':'بيع له · مقفل')],['awad',315,626,()=>meet('awad',kL()>2?awadTrain:kNo('awad',3,'المضمار ده لناس بتركض وبتكسب. وريني الناموس أول.'),kL()>2?'روّض العيب':'روّض العيب · مقفل')],['bashir',262,398,()=>meet('bashir',jabana,'فنيان جبنة')]];
const KPEN=[[486,322],[596,364],[686,318],[778,362]];let kS=[],kK='';
function drawKarin(F,shad){if(S.map!=='karin')return;const k=KWK()+'.'+(S.sold||[]).length;if(kK!==k){kK=k;kS=karinSale()}kS.forEach((o,i)=>{const[x,y]=KPEN[+o.key.at(-1)],s=Math.sin(T*(.8+i*.13)+i*2);shad(x,y,32);F((o.bull?'b_':'n_')+o.coat+'_'+(!o.bull&&s>.75?'eat':s>0?'stand2':'stand'),x,y,i%2);if(o.rare&&Math.sin(T*4)>-.5)F('bang',x+30,y-94+Math.round(Math.sin(T*4)*2),0,y+1)});
  const a=T*.42,x=315+Math.cos(a)*112,y=762+Math.sin(a)*34;shad(x,y,30);F('c_anafi_w'+Math.floor(T*6)%8,x,y,Math.sin(a)>0);if(!calm&&Math.random()<.12)parts.push({k:'s',x,y,vx:Math.random()*16-8,vy:-7,l:.7,z:3});
  if(!calm&&Math.random()<.05)parts.push({k:'s',x:236,y:318,vx:4,vy:-12,l:1.6,z:3})}
// أشواط المحليات والمهجنات: جايزة زيادة إذا مطيتك من نوع الشوط
const catW=()=>({2:'محلية',3:'مهجنة',5:'محلية',6:'مهجنة'})[S.week]||'',catT=()=>catW()==='محلية'?'المحليات':'المهجنات',catHit=()=>{const c=cur();return catW()&&c&&(bloodN(c)===catW()||catW()==='مهجنة'&&bloodN(c)==='سودانية')};
// ---------- الدورات: موسم الهجن من أول ميدان لين الختامي. الأسماء من عندنا، والنظام مثل الحقيقي
// كل مطية تركض ويا اللي في عمرها، وكل ما كبرت طالت المسافة
const CLS=[,,{n:'الحقايق',k:4,l:560,f:'حقة',m:'حق'},{n:'اللقايا',k:5,l:620,f:'لقية',m:'لقي'},{n:'الإيذاع',k:6,l:680,f:'يذعة',m:'يذع'},{n:'الثنايا',k:8,l:750,f:'ثنية',m:'ثني'},{n:'الحول',k:8,l:800,f:'حولة',m:'زمول'}];
// العمر ينحسب من سنة الولادة، وما ينحفظ إلا مرة
const yrOf=c=>{if(c.by==null)c.by=c.calf?(c.ready||S.season+1)-2:S.season-(c.cow||c.bull?7+hash_(c.name)%4:3+hash_(c.name)%3);return S.season-c.by};
const ci=c=>clamp(yrOf(c),2,6),clsN=c=>ci(c)===6&&c.sex==='m'?'الزمول':CLS[ci(c)].n,ageN=c=>c.calf?'مفرود':CLS[ci(c)][c.sex==='m'?'m':'f'],grpN=c=>ci(c)<6?c.sex==='m'?' جعدان':' بكار':'';
const yrT=n=>n===1?'سنة':n===2?'سنتين':n<11?n+' سنين':n+' سنة';
const RND={blood:{n:c=>bloodN(c)==='محلية'?'محليات':'مهجنات',lv:0,m:1,t:'ويا اللي من دمها'},open:{n:()=>'مفتوح',lv:1.3,m:1.4,t:'للكل، وأقوى شوط'},home:{n:()=>'إنتاج',lv:-.7,m:.8,t:'مولودة في عزبة راعيها',ok:c=>!!c.dam}};
const EMS={ad:{n:'أبوظبي',coat:'dhabyan',ln:'kayed',sp:7.2,st:8.4,fee:1100},db:{n:'دبي',coat:'soghan',ln:'hboob',sp:8.5,st:7.3,fee:1300},sh:{n:'الشارقة',coat:'usaifer',ln:'dalil',sp:7.6,st:7.6,fee:900},aj:{n:'عجمان',coat:'wari',ln:'anis',sp:7.3,st:7.6,fee:800},uq:{n:'أم القيوين',coat:'misk',ln:'ashm',sp:7.6,st:7.4,fee:850},rk:{n:'راس الخيمة',coat:'musaihan',ln:'sail',sp:8.2,st:7.4,fee:1100},fj:{n:'الفجيرة',coat:'misk',ln:'sari',sp:8.2,st:8.2,fee:1600}};
const FLD={rqa:{n:'الرقيعات',e:'ad',p:'القوع',bg:'dune',t:'أبعد ميدان في الجنوب، وأهله ما يرحمون الضيف في الشوط.'},mlq:{n:'الملقاط',e:'ad',p:'العين',bg:'oasis',t:'بين العزب والنخل. الصبح بارد، والكل يعرف الكل.'},rwd:{n:'الرويضة',e:'ad',p:'العين',bg:'oasis',t:'ميدان العين الكبير. منه يبدا المهرجان.'},
 dhw:{n:'الذويد',e:'sh',p:'الشارقة',bg:'fort',t:'سيح الذويد. أرضه صلبة، والبداية فيه كل شي.'},tly:{n:'التليلة',e:'aj',p:'عجمان',bg:'fort',t:'أصغر إمارة، وميدانها ما يصغر عن حد.'},lbs:{n:'اللبيسة',e:'uq',p:'أم القيوين',bg:'sea',t:'ريحة البحر توصل المضمار. الهوا هني يلعب.'},
 wth:{n:'الوثّابة',e:'ad',p:'أبوظبي',bg:'city',t:'المنصة ما تسمع نفسك فيها. هني الكبار.'},zfr:{n:'الظفيرة',e:'ad',p:'الظفرة',bg:'dune',t:'بلاد المزاين. الزينة تنشاف قبل السريعة.'},swn:{n:'الصوانة',e:'rk',p:'راس الخيمة',bg:'mnt',t:'الجبل وراك، والرمل جدامك، والرموز على الطاولة.'},mrm:{n:'المرمومة',e:'db',p:'دبي',bg:'city',t:'الأبراج من بعيد، والتوقيت هني ينحسب بالثانية.'},fjr:{n:'ساحل الفجر',e:'fj',p:'الفجيرة',bg:'sea2',t:'الصفحة الفاضية في دفتر جدّك.'}};
const stpN=()=>Object.keys(S.stp||{}).length,ND=['dhw','tly','lbs'],six=()=>Object.keys(EMS).every(e=>e==='fj'||(S.stp||{})[e]);
function fldOpts(w=S.week){const no=k=>!(S.stp||{})[FLD[k].e],fj=six()?['fjr']:[];return w===1?['rqa']:w===2?['mlq']:w<5?['rwd']:w===5?[...fj,...ND]:w===6?[...fj,'wth','mrm','zfr',...ND.filter(no)].slice(0,6):w===7?['swn']:[S.season%2?'mrm':'wth']}
const SQ=()=>{if(!S.sq||S.sq.w!==abs())S.sq={w:abs(),f:fldOpts()[0],r:'blood',ex:[]};return S.sq},FL=()=>FLD[SQ().f];
const dwrN=()=>({4:kind()==='fest'?'ختام ':'',7:kind()==='fest'?'مهرجان ':'',8:kind()==='final'?'ختامي ':''}[S.week]||(S.week===3?'تمهيدي ':'دورة '))+FL().n;
const shN=(c,r=SQ().r)=>`${clsN(c)}${grpN(c)} ${RND[r].n(c)}`;
const festW=()=>S.week===4||S.week===7||SQ().f==='zfr';
const lenOf=(c,k)=>CLS[ci(c)].l+{week:0,fest:35,final:70}[k];
// كل مسافة لها توازنها: الطويل يعطي وقت للنفَس، والقصير ما فيه مجال للغلط
const lenAdj=l=>l<700?(l-700)*.0004:(700-l)*.002;
function mkRace(c,o){const k=o.k,r=RND[o.r]||RND.blood,R=newRace({seed:o.seed,coat:c.coat,name:c.name,rivals:league(),league:true,prep:o.prep,exp:o.exp,week:level(k)+r.lv+Math.max(0,pow(c)-6.5)*2,gen:{...c,sp:cl10(c.sp-Math.max(0,yrOf(c)-9)*.35),fx:fxOf(c)}}),a=lenAdj(lenOf(c,k));
  for(const q of R.run)if(!q.mine)q.base+=a;R.run[4].base+=clamp(((S.du?.w||0)-(S.du?.l||0))*.05,-.12,.2);return R}
// اللي ما تزقر له بنفسك يزقر له حبّوب: زين، بس مب مثلك
function simRace(c,o){const L=RT.len,P=RT.period;RT.len=lenOf(c,o.k);RT.period=.82;const r=mkRace(c,o),R=rng(o.seed+9);let nx=1,e=false,n=0;
  while(!r.done&&n++<4000){stepRace(r,1/30,e);if(r.me.fin)break;const l=1-r.me.p/RT.len,w=40*l;if(!e&&r.me.st<w&&l>.12)e=true;else if(e&&(r.me.st>w+22||l<.12))e=false;if(r.beat>=nx){if(!e&&R()>.1)callOut(r);nx=Math.floor(nx+.5)+1+(R()-.5)*.36}}
  const out={pos:rank(r).indexOf(r.me)+1,t:r.me.fin||r.t};RT.len=L;RT.period=P;return out}
const sideP=c=>clamp(.94-(c.tired||0)*.0035+(c.trust||0)*.008,.4,1.05);
function odds(c,r){let s=0;for(let i=0;i<14;i++)s+=simRace(c,{k:kind(),r,seed:S.season*31+S.week*7+i*101,prep:c.id===S.act?prep():sideP(c),exp:S.exp}).pos<3;return s}
const oddT=n=>n>10?['قدها وفوق','up']:n>5?['راس براس','']:['أقوى منها','dn'];
// التوقيت مثل لوحة الميدان: دقايق وثواني على مسافة الشوط الحقيقية
const timeN=(t,c,k)=>{const s=CLS[ci(c)].k*1000/(lenOf(c,k)/t*.655);return s},timeT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}.${Math.floor(s*10%10)}`;
const stampH=(e,on)=>`<div class="stm ${on?'on':''}"><b>${EMS[e].n}</b><small>${on?'الموسم '+on:'بعدها'}</small></div>`;
WHO.quaa=['راعي القوع','p_quaa'];OWNERS[3]='راعي القوع';
const QSAY={first:()=>[['quaa','إنت راعي العزبة اللي ردت؟ أنا من القوع. بينا وبينكم ثلاثين كيلو، وبيني وبينك موسم كامل.'],['quaa','كل دورة نشوف منو جدام الثاني. واللي يخسر في الختامي، القهوة عليه.'],['bean','لا رهان ولا فلوس يا راعي القوع. ناموس وبس.'],['quaa','والناموس أغلى.']],
 up:()=>pick([[['quaa','سبقتني مرة ثانية. ربعي في القوع بدوا يسألون عن اسم مطيتك.']],[['quaa','لا تفرح وايد. أنا غيرت المضمر.']],[['quaa','أمس نمت في الميدان. اليوم ما بتشوف إلا غباري.']]]),
 dn:()=>pick([[['quaa','عادي. الدرب من حمران للقوع طويل، بتتعود.']],[['quaa','يبت لك شاهي. قلت يمكن تبرد فيه خسارتك.']],[['quaa','مطيتك زينة. بس الزينة ما تلحق القوع.']]]),
 eq:()=>pick([[['quaa','متعادلين. وأنا ما أحب التعادل.']],[['quaa','اليوم نفك النشبة.']]])};
const duT=()=>`${S.du?.w||0} - ${S.du?.l||0}`;
// ورقة الاشتراك: وين، ومنو، وفي أي شوط
async function entry(){
  const c=cur();if(!c)return true;const q=SQ(),O=fldOpts();if(!O.includes(q.f))q.f=O[0];if(!RND[q.r]||RND[q.r].ok&&!RND[q.r].ok(c))q.r='blood';q.ex=q.ex.filter(i=>i!==S.act&&team().some(k=>k.id===i));
  if(!S.dwi){S.dwi=1;await say([['bean','من اليوم نركض مثل أهل الهجن: كل أسبوع دورة في ميدان، ولكل عمر شوطه ومسافته.'],['bean',`${c.name} ${ageN(c)}، عمرها ${yrT(yrOf(c))}. تركض ويا ${clsN(c)}، ${CLS[ci(c)].k} كيلو.`]])}
  if(S.week===5&&!S.stI){S.stI=1;await say([['yaddoh','تعال شوي. جدّك كان يشل هالدفتر في كل درب. سماه دفتر الميادين.'],['yaddoh','كل إمارة ركض فيها حط ختمها. وصفحة وحدة ما كملها.'],['bean','ادخل أول ثلاثة في كل إمارة، وناخذ ختمها. ومعاه مناخها وفحولها.']])}
  if(festW()&&!S.fsI){S.fsI=1;await say([['bean','المهرجان مب ركض بس. في مزاينة، وفي محالب. وكل وحدة لها جوايزها.']])}
  const od={};
  return new Promise(res=>{const done=v=>{closeModal();save();res(v)};
    const draw=()=>{const y=$('modal').hidden?0:$('modal').scrollTop,k=kind(),F=FL(),T_=team().filter(o=>o.id!==S.act);
      const m=modal(`<div class="sheet ent"><h2>${dwrN()}</h2><p>${F.p}. ${F.t}</p>
      ${O.length>1?`<div class="cards three">${O.map(f=>`<button class="card ${f===q.f?'sel':''}" data-f="${f}">${FLD[f].n}<small>${FLD[f].p}${(S.stp||{})[FLD[f].e]?' · ختمها عندك':' · <b class="up">ختم يديد</b>'}</small></button>`).join('')}</div>`:''}
      <div class="hrow on"><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${ageN(c)} · ${yrT(yrOf(c))} · إنت تزقر لها</small><small class="up">شوط ${shN(c)} · ${CLS[ci(c)].k} كم</small></div></div>
      <div class="cards three">${Object.entries(RND).map(([r,o])=>{const no=o.ok&&!o.ok(c),n=no?null:oddT(od[r]??=odds(c,r));return`<button class="card ${r===q.r?'sel':''}" data-r="${r}" ${no?'disabled':''}>${o.n(c)}<small>${o.t}</small>${no?'<small>مب من إنتاجك</small>':`<small class="${n[1]}">${n[0]}</small><small>الأول ${Math.round(cashOf(k,1)*o.m/10)*10} د</small>`}</button>`}).join('')}</div>
      ${T_.length?`<p>وتقدر تدخل ثنتين وياها، وحبّوب يزقر لهن. لهن نص الجايزة، ويتعبن مثلها.</p>${T_.map(o=>{const on=q.ex.includes(o.id),bad=(o.tired||0)>65;return`<button class="hrow ${on?'on':''}" data-x="${o.id}" ${bad?'disabled':''}><canvas data-c="${o.id}"></canvas><div><b>${on?'✓ ':''}${o.name}</b><small>${ageN(o)} · شوط ${shN(o,'blood')} · ${CLS[ci(o)].k} كم</small><small>${bad?'تعبانة، خلها ترتاح':on?'داخلة':'اضغط تدخلها'}</small></div></button>`}).join('')}`:''}
      ${festW()?`<div class="cards three"><button class="card" id="eZ" ${q.mz?'disabled':''}>المزاينة<small>${q.mz?'خلصت · المركز '+q.mz:'أحلى مطية'}</small></button><button class="card" id="eH" ${q.mh?'disabled':''}>المحالب<small>${q.mh?'خلصت · المركز '+q.mh:'أكثر ناقة حليب'}</small></button><button class="card" id="eT" ${q.tq?'disabled':''}>التسنين<small>${q.tq?'خلصت':'عاون اللجنة'}</small></button></div>`:`<button class="go sec" id="eT" ${q.tq?'disabled':''}>${q.tq?'عاونت لجنة التسنين':'عاون لجنة التسنين'}</button>`}
      <button class="go" id="eG">اشترك، وعلى الميدان</button><button class="go sec" id="eN">مب الحين</button></div>`);
      pics(m);m.scrollTop=y;tapOn($('eG'),()=>done(true));tapOn($('eN'),()=>done(false));
      m.querySelectorAll('[data-f]').forEach(b=>tapOn(b,()=>{q.f=b.dataset.f;Snd.tap();draw()}));m.querySelectorAll('[data-r]').forEach(b=>tapOn(b,()=>{q.r=b.dataset.r;Snd.tap();draw()}));
      m.querySelectorAll('[data-x]').forEach(b=>tapOn(b,()=>{const i=+b.dataset.x;if(q.ex.includes(i))q.ex=q.ex.filter(n=>n!==i);else if(q.ex.length<2)q.ex.push(i);else{Snd.bad();toast('ثنتين بس في الدورة',1200);return}Snd.grunt();draw()}));
      const go=(id,f)=>$(id)&&tapOn($(id),async()=>{closeModal();await f();save();hud();draw()});go('eT',teeth);go('eZ',mzayna);go('eH',mahalib)};draw()})}
// لجنة التسنين: العمر من الثنايا. اللبن صغار، والكبار يطلعون زوج زوج من خمس سنين
function teeth(){const q=SQ(),R=rng(abs()*91+5),n=[0,2,4,6][Math.floor(R()*4)],real=n?4+n/2:4,claim=R()<.45?real:[4,5,6,7].filter(x=>x!==real)[Math.floor(R()*3)],ok=claim===real,N={4:'يذعة',5:'ثنية',6:'حولة، 6 سنين',7:'حولة، 7 سنين'};
  return new Promise(r=>{const m=modal(`<div class="sheet"><h2>لجنة التسنين</h2><p>راعيها كاتب في الورقة: <b class="up">${N[claim]}</b>. شوف ثناياها وقل لنا.</p><canvas id="tC" width="180" height="96" class="cpic"></canvas><p>لين أربع سنين كلهن لبن صغار. وعقبها كل سنة يطلع زوج كبير من النص.</p><div class="two"><button class="card" id="t1">صح، تدخل</button><button class="card" id="t0">لا، مب شوطها</button></div></div>`);
    const x=$('tC').getContext('2d'),R_=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};R_('#c9955c',0,0,180,96);R_('#7a4a30',14,10,152,78);R_('#5d2a24',22,18,136,62);R_('#c9706a',28,50,124,30);R_('#de8f86',34,56,112,8);
    for(let i=0;i<6;i++){const d=Math.min(i,5-i),big=2-d<n/2,w=big?19:12,h=big?30:17,cx=90+(i-2.5)*20;R_('#2b1810',cx-w/2-1,52-h+4,w+2,h+2);R_(big?'#f3e3b8':'#fff8ec',cx-w/2,53-h+4,w,h);R_(big?'#c9ab6a':'#d9cfc0',cx+w/2-4,53-h+4,3,h);if(big)R_('#8a6a3a',cx-w/2+3,53-h+7,w-9,2)}
    const go=async v=>{const w=v===ok;q.tq=1;closeModal();if(w){S.exp=Math.min(5,S.exp+.25);S.money+=100;gain('rc',8);Snd.ok(5);toast('عينك صح! +100 د وخبرة',1600)}else Snd.bad();await say([['lajna',`${w?'صح عليك.':'لا، شوف زين.'} ${n?`فيها ${n===2?'ثنيتين':n+' ثنايا'} كبار، يعني ${N[real]}.`:'كلهن لبن، يعني ما تعدت أربع سنين.'}`]]);r()};tapOn($('t1'),()=>go(true));tapOn($('t0'),()=>go(false))})}
// المزاينة: كل لجنة تدور صفة، والتجهيز نص الجمال. ملعوب في شكلها؟ برا
const MZ={head:'الراس',neck:'الرقبة',hump:'السنام',coat:'الوبر'},MZP=[['الغبار واصل. نبا نشوف لونها الصدقي.','غسلها'],['الوبر المشعث ما يدخل عندي.','مشطها'],['ييبوا لي زينة البادية على ظهرها.','لبسها السدو']];
const mzOf=(c,k)=>clamp(3.5+hash_(c.id+c.name+k)%50/10+(c.gift?1:0)+(c.trust||0)*.06-(c.tired||0)*.012,1,10);
const plc=(v,s,n=5)=>1+Array.from({length:n},(_,i)=>s(i)).filter(x=>x>v).length,PZ=[0,900,600,350,150,100,50],evCash=p=>Math.round(PZ[p]*(1+Math.min(S.season-1,6)*.12)/10)*10;
async function mzayna(){const R=rng(abs()*57+3),k=Object.keys(MZ)[Math.floor(R()*4)],p=Math.floor(R()*3),H=S.herd.filter(c=>!c.calf).sort((a,b)=>mzOf(b,k)-mzOf(a,k)).slice(0,8);
  await say([['lajna',`مزاينة ${FL().p}. اليوم عيننا على ${MZ[k]}.`],['lajna','واللي ملعوب في شكلها تطلع برا قبل ما تدخل. البوش حلو مثل ما خلقه ربه.']]);
  const c=await new Promise(r=>{const m=modal(`<div class="sheet"><h2>منو تدخل المزاينة؟</h2><p>اللجنة تدور ${MZ[k]}.</p>${H.map(c=>`<button class="hrow" data-p="${c.id}"><canvas data-c="${c.id}"></canvas><div><b>${c.name}</b><small>${LINEAGE[c.coat].n} · ${ageN(c)}</small><div class="bars"><span>${MZ[k]}</span><div class="bar"><i style="width:${mzOf(c,k)*10}%"></i></div></div></div></button>`).join('')}</div>`);pics(m);m.querySelectorAll('[data-p]').forEach(b=>tapOn(b,()=>{closeModal();r(S.herd.find(c=>c.id==b.dataset.p))}))});
  const v=await choice('lajna',MZP[p][0]+' شو بتسوي لها؟',MZP.map(x=>x[1])),s=mzOf(c,k)+(v===p?2:0),pos=plc(s,()=>5.4+R()*3.6+Math.min(S.season-1,5)*.3),n=evCash(pos);SQ().mz=pos;S.money+=n;S.mzw=(S.mzw||0)+(pos===1);Snd.coin();if(pos===1){Snd.win();flash();S.sym.push(['شال المزاينة',S.season])}
  await say([['lajna',v===p?'هذا اللي كنا نباه.':'مرتبة، بس مب اللي طلبناه.'],['lajna',`${c.name}: المركز ${ORD[pos]}. ${n} د.`],...(pos===1?[['bloom','خذوا صورة! خذوا صورة قبل ما تاكل الشال!']]:[])])}
// المحالب: يمين يسار، والطاسة تمتلي
async function mahalib(){const own=S.herd.filter(c=>(c.cow||S.herd.some(k=>k.dam===c.id))&&c.sex==='f'&&!c.team&&!c.preg).sort((a,b)=>b.st-a.st)[0],nm=own?own.name:'ناقة خلفان',R=rng(abs()*83+1);
  await say([['khalfan',own?`${nm} ضرعها فل. اللي حليبها أكثر في الوقت يفوز.`:'ما عندك ناقة حليبها حاضر؟ خذ ناقتي، والجايزة بالنص.'],['bean','يمين، يسار، يمين. لا تستعجل على إيد وحدة، تزعل.']]);
  const v=await new Promise(r=>{const m=modal(`<div class="sheet"><h2>المحالب · ${nm}</h2><p id="hM">أول ضغطة تبدا الوقت</p><div class="bar mlk"><i id="hB" style="width:0%"></i></div><div class="two bt"><button class="card" data-h="1">يمين</button><button class="card" data-h="0">يسار</button></div></div>`);let l=0,last=-1,t0=0,end=0;
    const fin=()=>{if(end)return;end=1;setTimeout(()=>{closeModal();r(l)},700)};const tk=setInterval(()=>{if(!t0)return;const q=12-(performance.now()-t0)/1000;if(q<=0||$('modal').hidden){clearInterval(tk);if($('hM'))$('hM').textContent=`خلص الوقت! ${l.toFixed(1)} لتر`;fin()}else if($('hM'))$('hM').textContent=`${l.toFixed(1)} لتر · باجي ${Math.ceil(q)}`},100);
    m.querySelectorAll('[data-h]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();if(end)return;t0=t0||performance.now();const h=+b.dataset.h;if(h===last){l=Math.max(0,l-.08);Snd.bad();return}last=h;l+=.13*(own?.85+own.st*.03:1);Snd.water?.(.12);$('hB').style.width=Math.min(100,l*11)+'%'}))});
  const pos=plc(v,()=>4.2+R()*3+Math.min(S.season-1,5)*.25),n=Math.round(evCash(pos)*(own?1:.5)/10)*10;SQ().mh=pos;S.money+=n;S.en=100;Snd.coin();if(pos===1){Snd.win();flash();S.sym.push(['طاسة المحالب',S.season])}
  await say([['khalfan',`${v.toFixed(1)} لتر. المركز ${ORD[pos]}، و${n} د.`],['bean',pos===1?'والحليب الباجي لي. هذي جايزتي أنا.':'اشرب لك فنيان حليب، وانسَ.']])}
// نتيجة الدورة: الأشواط الثانية، والختم، والتوقيت، والقوع، وترتيب العزب
function dwrDone(pos,ord,K){const c=cur(),q=SQ(),F=FL(),PT=[0,100,60,40,20,20,5],mul=K==='week'?1:2,D=race.dw={side:[]},R=rng(abs()*211+pos);
  let mine=PT[pos]*mul,top=pos<4;
  for(const i of q.ex){const o=S.herd.find(x=>x.id===i);if(!o||!c||o===c)continue;const s=simRace(o,{k:K,r:'blood',seed:abs()*97+i*13,prep:sideP(o),exp:Math.max(1,S.exp)}),n=Math.round(cashOf(K,s.pos)*.05)*10;S.money+=n;mine+=PT[s.pos]*mul*.5;top=top||s.pos<4;o.runs++;if(s.pos<4)o.top=true;if(s.pos===1)o.wins++;o.tired=clamp((o.tired||0)+77,0,100);D.side.push({n:o.name,s:shN(o,'blood'),p:s.pos,c:n,t:timeT(timeN(s.t,o,K))})}
  if(c&&race.me.fin){const s=timeN(race.me.fin,c,K),k=ci(c);S.bt=S.bt||{};D.t=timeT(s);if(!S.bt[k]||s<S.bt[k][0]){if(S.bt[k]){D.rec=1;S.money+=200}S.bt[k]=[Math.round(s*10)/10,c.name]}}
  S.du=S.du||{w:0,l:0};D.du=ord.indexOf(race.me)<ord.indexOf(race.run[4]);S.du[D.du?'w':'l']++;
  const A=S.az=S.az||{me:0,o:[0,0,0,0,0]};A.me+=mine;ord.forEach((x,i)=>{const j=race.run.indexOf(x)-1;if(j>=0)A.o[j]+=PT[i+1]*mul+Math.round(R()*30)*mul});
  if(top&&!(S.stp=S.stp||{})[F.e]){S.stp[F.e]=S.season;(S.nst=S.nst||[]).push(F.e);D.stp=F.e}
  if(K==='fest'&&pos===1){D.sym=`${S.sex==='m'?'بندقية':'كأس'} ${F.n}`;S.sym.push([D.sym,S.season])}}
const dwrH=()=>{const D=race.dw;if(!D)return'';return`<p class="tick">${D.t?`التوقيت ${D.t}${D.rec?' · <b class="up">أحسن وقت لك! +200 د</b>':''}<br>`:''}إنت والقوع: ${D.du?'سبقته':'سبقك'} · ${duT()}</p>${D.sym?`<p class="rarew">رمز ${D.sym} لعزبتك!</p>`:''}${D.stp?`<p class="rarew">ختم ${EMS[D.stp].n} في دفتر الميادين!</p>`:''}${D.side.length?`<table>${D.side.map(s=>`<tr><td>${s.n}</td><td>${s.s}</td><td>${ORD[s.p]}</td><td>${s.t}</td><td>${s.c} د</td></tr>`).join('')}</table>`:''}`};
// دفتر الميادين: سبع إمارات، سبع صفحات. والسابعة فاضية
const NOTE7={ad:'أول ميدان دخلته كان هني. ضعت بين السيارات، وما ضاعت هي. المطية تعرف دربها قبل راعيها.',db:'كتبوا لي رقم على ورقة، وقالوا بع. ضحكت. الرقم كان أطول من اسمي، وأقصر من اسمها.',sh:'مطرت الليل كله. نمت أنا وياها تحت شراع واحد. والفجر ركضت كأنها نامت في قصر.',aj:'أصغر ميدان، وأكبر ضيافة. خسرنا، وتعشينا في سبع بيوت.',uq:'شيبة على السيف خوفني بخروفة خطاف رفاي. ما غمضت عيني. والريح هي اللي حرستني.',rk:'الجبل ورانا، والرمل جدامنا. قلت لها: باجي صفحة وحدة. ووقفت قبل ما أكتبها.',fj:'...'};
async function stampTale(){while((S.nst||[]).length){const e=S.nst.shift(),n=stpN()-S.nst.length;if(e==='fj'){await say([['yaddoh','افتح آخر صفحة. ما فيها خط جدّك. فيها ورقة صغيرة بس.']]);await noteBox('fj','اللي يوصل هني عقبي، يكتب اسم مطيته. ويعرف إن الدرب كان له من أول.');S.log.push([S.name,S.season]);S.sym.push(['دفتر الميادين',S.season]);S.money+=7000;S.rep+=300;Snd.win();flash();await say([['arbab','سبع إمارات. حتى جدّك وقف عند السادسة.'],['yaddoh',`كتبت اسم ${S.name} بخيط سدو، ما يمتسح.`],['quaa','ييت من القوع بس عشان أقولها: يا راعي الإمارات.'],['bean','سبعة آلاف جايزة الدفتر! و...لحظة، أنا أصيح ولا هذا غبار؟']])}
    else{await say([['yaddoh',n===1?'هذا أول ختم. اقرا شو كتب جدّك تحته.':`ختم ${EMS[e].n}. وهني بعد كتب شي.`]]);await noteBox(e,NOTE7[e]);await say([['bean',`وفحل ${EMS[e].n} صار يوصل مناخنا في ماغص. نوقنا بتفرح.`],...(six()&&!S.stp.fj?[['yaddoh','ما باجي إلا صفحة وحدة. ساحل الفجر. ما وصلها جدّك.']]:[])])}save()}}
const noteBox=(e,t)=>new Promise(r=>{Snd.hay();modal(`<div class="sheet paper"><small>دفتر الميادين · ${EMS[e].n}</small><p>${t}</p><button class="go" id="lt">طويتها</button></div>`);tapOn($('lt'),()=>{closeModal();r()})});
function daftar(){const B=S.bt||{},st=S.stp||{};modal(`<div class="sheet"><h2>دفتر الميادين · ${stpN()} من 7</h2><p>أول ثلاثة في الإمارة ياخذون ختمها، وينفتح لك فحلها في المناخ.</p><div class="stms">${Object.keys(EMS).map(e=>stampH(e,st[e])).join('')}</div>${Object.keys(st).filter(e=>e!=='fj').map(e=>`<div class="card paper"><b>${EMS[e].n}</b><small>${NOTE7[e]}</small></div>`).join('')}<h2 style="font-size:27px;margin-top:14px">أحسن أوقاتك</h2><table>${[2,3,4,5,6].map(k=>`<tr><td>${CLS[k].n}</td><td>${CLS[k].k} كم</td><td>${B[k]?B[k][1]:'—'}</td><td>${B[k]?timeT(B[k][0]):'—'}</td></tr>`).join('')}</table><button class="go" id="dx">زين</button></div>`);tapOn($('dx'),()=>{closeModal();goals()})}
const azT=()=>[['عزبتك',S.az?.me||0,1],...OWNERS.map((o,i)=>[o,S.az?.o[i]||0])].sort((a,b)=>b[1]-a[1]);
// آخر الموسم: درع العزب، وقهوة القوع
function seasonEnd(){if(S.se===S.season)return S.seT||'';S.se=S.season;const p=azT().findIndex(t=>t[2])+1,d=S.du||{w:0,l:0},L=[];if(p===1){S.money+=3000;S.sym.push(['درع العزب',S.season]);L.push('درع العزب لك! أحسن عزبة هالموسم، و3000 د.')}else L.push(`عزبتك المركز ${ORD[p]} بين العزب.`);
  if(d.w>d.l){S.money+=1000;L.push(`غلبت القوع ${d.w} - ${d.l}. والقهوة عليه، ومعاها 1000 د هدية من ربعه.`)}else L.push(d.w===d.l?`تعادلت ويا القوع ${d.w} - ${d.l}. الموسم الياي نفكها.`:`القوع غلبك ${d.l} - ${d.w}. القهوة عليك.`);return S.seT=L.join('<br>')}
const emStuds=()=>Object.keys(S.stp||{}).map((e,i)=>{const o=EMS[e],R=rng(S.season*37+i*11);return{name:`فحل ${o.n}`,sex:'m',coat:o.coat,sp:cl10(o.sp+S.season*.08+R()*.4),st:cl10(o.st+S.season*.08+R()*.4),fee:o.fee,ln:o.ln,b:0,pd:paper(rng(hash_(o.n)+S.season),7.4+S.season*.1,o.ln,0,o.coat)}});
// خلفية كل ميدان: واحة، حصن، بحر، مدينة، جبل
const BGC={};function backOf(k){if(BGC[k])return BGC[k];const c=document.createElement('canvas');c.width=640;c.height=110;const x=c.getContext('2d'),R=rng(k.length*77+k.charCodeAt(0)),r=(f,a,b,w,h)=>{x.fillStyle=f;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))},H=110;
  if(k==='mnt'||k==='sea2')for(const[f,f2,h,s]of[['#a58f8a','#b7a29b',88,37],['#8a7068','#a08478',58,23]])for(let a=0;a<640;a+=4){const p=a/640*6.283,y=H-h*(.52+.24*Math.sin(p*2+s)+.13*Math.sin(p*5+s*2)+.07*Math.sin(p*13+s));r(f,a,y,4,H-y);r(f2,a,y,4,4+R()*5);if(R()<.35)r(f2,a,y+12+R()*20,4,8)}
  if(k==='sea'||k==='sea2'){r('#4f8f98',0,84,640,26);r('#7fb9ba',0,84,640,3);for(let i=0;i<70;i++)r('#a9d3cf',R()*640,89+R()*18,6+R()*14,1);for(const a of[90,330,520]){r('#4b2b1c',a,82,34,5);r('#6b3f28',a+4,87,26,3);r('#4b2b1c',a+16,54,2,28);x.fillStyle='#f0e2c4';x.beginPath();x.moveTo(a+18,54);x.lineTo(a+40,80);x.lineTo(a+18,80);x.fill()}}
  if(k==='city')for(let a=0;a<640;){const w=12+Math.floor(R()*20),h=26+R()*62*(R()<.25?1.25:.75),f=pick(['#9db0b0','#8fa3a6','#b0bdb8']);r(f,a,H-h,w,h);r('#c4d0c8',a,H-h,3,h);if(R()<.3)r(f,a+w/2-1,H-h-12,2,12);for(let y=H-h+5;y<H-6;y+=7)for(let z=a+5;z<a+w-3;z+=5)if(R()<.6)r('#dfe6d6',z,y,2,3);a+=w+(R()<.35?14+R()*30:2)}
  if(k==='oasis'){for(let a=0;a<640;a+=9){const h=20+R()*13;r('#5b6b34',a,H-h,11,h);r('#76854a',a+2,H-h,5,4)}for(let a=8;a<640;a+=24+R()*14){const h=50+R()*20;r('#6b4a30',a,H-h,3,h);for(const[u,v]of[[-12,6],[-9,1],[-5,-4],[3,-4],[7,1],[10,6]])r('#4f6330',a+u,H-h+v,8,3)}}
  if(k==='oasis'||k==='fort')for(const a of k==='fort'?[70,300,500]:[250,560]){r('#b98a5c',a,58,70,52);r('#d2a474',a,58,70,5);for(let z=0;z<70;z+=10)r('#d2a474',a+z,52,6,7);for(const z of[-10,62]){r('#a97a4e',a+z,38,20,72);r('#c99968',a+z,38,5,72);for(let y=0;y<20;y+=7)r('#c99968',a+z+y,33,4,6);r('#4b2b1c',a+z+8,54,4,9)}r('#4b2b1c',a+28,82,14,28)}
  return BGC[k]=c}
function dye(src,dst,C){const a=ATLAS[src],A=img.atlas,c=document.createElement('canvas');c.width=A.width;c.height=A.height+a[3]+2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(A,0,0);x.drawImage(A,...a,0,A.height+1,a[2],a[3]);const I=x.getImageData(0,A.height+1,a[2],a[3]),d=I.data,h=a[3]*.36;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const y=Math.floor(i/4/a[2]),l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;if(y<h||l<.18||d[i]>d[i+2]*1.75)continue;for(let j=0;j<3;j++)d[i+j]=Math.min(255,C[j]*(.35+l*.95))}x.putImageData(I,0,A.height+1);ATLAS[dst]=[0,A.height+1,a[2],a[3]];img.atlas=c}
// ---------- شعار العزبة: شكل ورمز ولونين. يبين على شداد المطية وراية العزبة وقايمة السباق
const EMS_={درع:'11111111111/11111111111/11111111111/11111111111/11111111111/11111111111/11111111111/01111111110/00111111100/00011111000/00000100000',دايرة:'00011111000/01111111110/01111111110/11111111111/11111111111/11111111111/11111111111/11111111111/01111111110/01111111110/00011111000',معين:'00000100000/00001110000/00011111000/00111111100/01111111110/11111111111/01111111110/00111111100/00011111000/00001110000/00000100000',راية:'11111111111/11111111111/11111111111/11111111111/11111111111/11111111111/11111111111/11111111111/11111011111/11100000111/10000000001',نجمة:'00000100000/00000100000/11001110011/01111111110/01111111110/00111111100/01111111110/01111111110/11001110011/00000100000/00000100000'},
 EMI={مطية:'0000011/0100010/1110110/1111100/1111100/1010100/1010100',نخلة:'0110110/1111111/1011101/0001000/0001000/0001000/0011100',دلة:'0011000/0111001/0111011/0011110/0111100/0111100/1111110',هلال:'0011110/0110000/1100000/1100000/1100000/0110000/0011110',صقر:'1000001/1101011/1111111/0111110/0011100/0011100/0001000',سيف:'0000001/0000010/0000100/1001000/0110000/0110000/1001000',سدو:'0001000/0011100/0110110/1101011/0110110/0011100/0001000',نار:'0001000/0001100/0011100/0111110/1110111/1100011/0111110',خف:'0110110/1110111/1110111/1110111/0111110/0011100/0000000'},
 EMC=[['#a83c28','أحمر'],['#2f6f6b','أخضر البحر'],['#3f4f8f','أزرق'],['#6b3a6e','بنفسجي'],['#c9912f','ذهبي'],['#3a5a34','أخضر'],['#2b1810','بني'],['#c8693a','برتقالي'],['#d87f94','وردي'],['#ece0c4','رملي']],EMK=['#fff8ec','#2b1810','#f2c14e','#a83c28','#9fd8d0'];
const emD=()=>({s:'درع',i:'مطية',c:'#a83c28',k:'#fff8ec'}),emOf=()=>S.em||emD();
function emb(x,X,Y,e=emOf(),z=1){const M=EMS_[e.s]||EMS_['درع'],I=EMI[e.i];X=Math.round(X);Y=Math.round(Y);const R=M.split('/'),on=(i,j)=>R[j]?.[i]==='1';
  for(let j=-1;j<12;j++)for(let i=-1;i<12;i++){const v=on(i,j);if(!v&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1))){x.fillStyle='#24130b';x.fillRect(X+i*z,Y+j*z,z,z)}else if(v){x.fillStyle=e.c;x.fillRect(X+i*z,Y+j*z,z,z)}}
  x.fillStyle=e.k;(I||EMI['مطية']).split('/').forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='1')x.fillRect(X+(i+2)*z,Y+(j+2)*z,z,z)})}
function emHud(){const c=$('rEm'),x=c.getContext('2d');x.clearRect(0,0,17,17);emb(x,3,3)}
// شداد مطيتك بلون شعارك: نلون القماش بس، ونحط الشعار عليه
const mR={k:'',c:{}};
function mineR(coat,f,X,Y,to=g){const e=emOf(),K=coat+JSON.stringify([e,S.kit?.h,S.kit?.c,S.kit?.b]);if(mR.k!==K){mR.k=K;mR.c={}}
  let c=mR.c[f];if(!c){const a=ATLAS[`r_${coat}_${f}`];c=mR.c[f]=document.createElement('canvas');c.width=a[2];c.height=a[3];const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img.atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);const I=x.getImageData(0,0,a[2],a[3]),d=I.data,C=[1,3,5].map(i=>parseInt(e.c.slice(i,i+2),16));let tl=0;
    const teal=i=>d[i+3]&&d[i+1]>d[i]*1.1&&d[i+2]>d[i]*1.05,red=i=>d[i+3]&&d[i]>d[i+1]*2.05&&d[i]>90;for(let i=0;i<d.length;i+=4)if(teal(i))tl++;const T_=tl>60;
    for(let i=0;i<d.length;i+=4){const px=i/4%a[2],py=Math.floor(i/4/a[2]);if(!(T_?teal(i):red(i)&&px>26&&px<62&&py<a[3]*.62))continue;const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;for(let j=0;j<3;j++)d[i+j]=Math.min(255,C[j]*(.42+l*(T_?1.7:1.75)))}
    x.putImageData(I,0,0);if(kOn())kPaint(x,`r_${coat}_${f}`,S.kit);if(S.em||!kOn())emb(x,38,22,e)}
  to.drawImage(c,Math.round(X),Math.round(Y))}
function emblem(){const e={...emOf()},R=(k,L,f)=>`<div class="emr">${L.map(v=>`<button class="card em ${e[k]===f(v)?'sel':''}" data-k="${k}" data-v="${f(v)}">${k==='c'||k==='k'?`<i style="background:${f(v)}"></i>`:'<canvas width="15" height="15"></canvas>'}</button>`).join('')}</div>`;
  const D=()=>{const m=modal(`<div class="sheet emS"><h2>شعار عزبتك</h2><div class="emw"><div class="emp"><canvas id="emB" width="60" height="60"></canvas><canvas id="emR" width="110" height="84"></canvas></div><div><p>الشكل</p>${R('s',Object.keys(EMS_),v=>v)}<p>الرمز</p>${R('i',Object.keys(EMI),v=>v)}<p>لون الشعار والشداد</p>${R('c',EMC,v=>v[0])}<p>لون الرمز</p>${R('k',EMK,v=>v)}</div></div><button class="go" id="emY">اعتمده</button></div>`);
    emb($('emB').getContext('2d'),3,3,e,5);{const o=S.em;S.em=e;mineR(S.coat||'musaihan',0,0,0,$('emR').getContext('2d'));S.em=o}
    m.querySelectorAll('.em').forEach(b=>{const c=b.querySelector('canvas');if(c)emb(c.getContext('2d'),2,2,{...e,[b.dataset.k]:b.dataset.v});b.setAttribute('aria-label',b.dataset.k==='c'?EMC.find(q=>q[0]===b.dataset.v)[1]:b.dataset.v);tapOn(b,()=>{e[b.dataset.k]=b.dataset.v;Snd.tap();const t=m.scrollTop;D();$('modal').scrollTop=t})});
    tapOn($('emY'),()=>{S.em=e;save();emHud();Snd.ok(4);closeModal();toast('هذا شعار عزبتك. بتشوفه على مطيتك في السباق',2400)})};D()}
tapOn($('bEm'),()=>{menuOpen(false);emblem()});
// راية العزبة في المكان اللي إنت راعيه
const FLAGP={azba:[384,250],maghas:[330,320]};
function drawEm(D,F,shad){const p=S.em&&FLAGP[S.map];if(!p||S.map==='maghas'&&!S.farm)return;const[x,y]=p;shad(x,y,6);D.push([y,()=>{g.fillStyle='#5a3a24';g.fillRect(x-1,y-78,3,78);const w=calm?0:T*4;for(let i=0;i<30;i++){const o=Math.round(Math.sin(w-i*.28)*i*.07);g.fillStyle=emOf().c;g.fillRect(x+2+i,y-77+o,1,20);g.fillStyle='#0002';if(Math.sin(w-i*.28)<-.3)g.fillRect(x+2+i,y-77+o,1,20)}emb(g,x+11,y-73+Math.round(Math.sin(w-4.5)))}])}
// ---------- المنافسين: منو جدامك اليوم وشو طبعه
const STH={rocket:['يطير من البداية','وعقب النص يخف'],closer:['يخليك تتقدم','ويلحقك في الأخير'],steady:['خطوته وحدة','ما يتعب ولا يستعجل'],burst:['يهجم في النص','مرة وحدة وبقوة'],stubborn:['عنيد','يقوى إذا حد عداله']};
const runPic=(c,coat,mine)=>{const a=ATLAS[`r_${coat}_0`],x=c.getContext('2d');c.width=a[2];c.height=a[3];if(mine&&(S.em||kOn()))mineR(coat,0,0,0,x);else x.drawImage(img.atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3])};
async function lineup(){if(!race||S.season===1&&S.week===1)return;const L=[...race.run].sort((a,b)=>a.lane-b.lane),fav=[...race.run.slice(1)].sort((a,b)=>b.base-a.base)[0],du=S.du||{w:0,l:0};
  await new Promise(r=>{const m=modal(`<div class="sheet"><h2>منافسينك اليوم</h2><div class="cards lu">${L.map(q=>{const i=race.run.indexOf(q),o=q.mine?'عزبتك':OWNERS[i-1];return`<div class="card ${q.mine?'sel':q===fav?'hot':''}"><canvas data-q="${i}"></canvas><b>${q.name}</b><small>${o}</small><small>${q.mine?'مطيتك':STH[q.style].join('، ')}</small>${q===fav?'<em>المرشح</em>':i===4&&du.w+du.l?`<em>${du.w} لك · ${du.l} له</em>`:''}</div>`}).join('')}</div><button class="go" id="luG">للخط</button></div>`);
    m.querySelectorAll('[data-q]').forEach(c=>{const q=race.run[c.dataset.q];runPic(c,q.coat,q.mine)});tapOn($('luG'),()=>{closeModal();r()})})}
function rTags(){const e=$('rTags');if(!race||!rs.go){if(e.innerHTML)e.innerHTML='';return}const o=rank(race),i=o.indexOf(race.me),L=[o[0],o[i-1],o[i+1]].filter((q,k,A)=>q&&!q.mine&&A.indexOf(q)===k);
  const top=Math.round(VH*(VW>VH?.42:.40)),lane=Math.min(31,(VH*(VW>VH?.46:.36))/6),camP=race.me.p*17+rx,mx=VW*(VW>VH?.36:.30),z=GH()/VH;while(e.children.length<3)e.append(document.createElement('span'));
  [...e.children].forEach((s,k)=>{const q=L[k],x=q&&q.p*17-camP+mx;if(!q||x<-10||x>VW-20){s.hidden=true;return}s.hidden=false;s.textContent=q.name;s.className=q===o[0]?'ld':'';s.style.transform=`translate(${Math.round(x*z)}px,${Math.round((top+46+q.lane*lane-92)*z)}px) translateX(-50%)`})}
// ---------- آخر الأمتار: المنصة تصارخ، والشاشة تضيق على الخط
const DR={k:0};
function dramaStep(h,left){const t=left<150&&left>0?clamp((150-left)/110,0,1):0;DR.k+=(t-DR.k)*Math.min(1,h*2.4);if(left<135&&!rs.said.has('scr')){rs.said.add('scr');Snd.scream(rank(race).indexOf(race.me)<3?.85:.6)}}
function raceNoise(){const k=clamp(race.me.p/RT.len,0,1);Snd.crowd((.12+k*k*.5+DR.k*.38)*(race.duel?.crowd||1),race.me.fin?0:clamp(race.me.v/18,0,1)*.4)}
function crowdRow(sx,top){for(let p=RT.len-46;p<RT.len+34;p+=1.5){const x=sx(p)+40;if(x<-30||x>VW+30)continue;const i=Math.round(p*2);spr('crowd'+Math.abs(i*7)%6,x,top-34+(i%2?4:0)-(calm?0:Math.round(Math.abs(Math.sin(T*(6+i%3)+i))*(2+DR.k*5))))}}
function drawRaceX(){if(!rs.go&&!rs.over)DR.k=0;const k=calm?0:DR.k,z=1+k*.2;g.save();if(k>.01){const cx=VW*.5,cy=VH*.62;g.translate(cx,cy);g.scale(z,z);g.translate(-cx,-cy)}drawRace();
  g.restore();if(DR.k>.02){const b=Math.round(DR.k*VH*.045);g.fillStyle='#160b07';g.fillRect(0,0,VW,b);g.fillRect(0,VH-b,VW,b);const G=g.createRadialGradient(VW*.5,VH*.6,VH*.45,VW*.5,VH*.6,VW*.62);G.addColorStop(0,'#1a0c0600');G.addColorStop(1,`rgba(26,12,6,${.55*DR.k})`);g.fillStyle=G;g.fillRect(0,0,VW,VH);
    // فلاشات الكيمرات من المنصة
    if(!calm)for(let i=0;i<5;i++){const s=Math.sin(T*7+i*2.7);if(s>.93){const x=((i*173+Math.floor(T*2)*61)%VW),y=VH*.3+(i*29)%34;g.fillStyle='#fffdf0';g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7);g.fillRect(x-1,y-1,3,3)}}}
  if(rs.ph){g.globalCompositeOperation='saturation';g.fillStyle='#777';g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over'}}
// صورة خط النهاية يوم الفرق شبر
async function photo(pos){const o=rank(race),m=race.me,n=[o[pos-2],o[pos]].filter(Boolean).map(q=>q.fin?Math.abs(q.fin-m.fin):Math.abs(m.p-q.p)/17).sort((a,b)=>a-b)[0];if(!(n<.12)||pos>3)return false;rs.ph=T;Snd.tap();flash();line('صورة! صورة خط النهاية! منو وصل أول؟',9);await wait(1700);rs.ph=0;line(pos===1?`${S.name}! بفرق رقبة!`:`المركز ${pos}... بفرق رقبة!`,3);await wait(1100);return true}
// ---------- إعادة السباق: وحدة ببلاش كل دورة، والزيادة بفلوس العزبة، والختامي ما تنشرى فيه
const RTY=[0,200,400,700];
async function retry(pos){if(pos===1||S.dope===abs())return false;const q=S.rty?.w===abs()?S.rty:S.rty={w:abs(),n:0},c=RTY[q.n],fin_=race.kind==='final';if(c===undefined||c&&(fin_||S.money<c))return false;await wait(900);
  const y=await new Promise(r=>{const m=modal(`<div class="sheet"><h2>المركز ${ORD[pos]}. تعيد؟</h2><p>${why(pos)}</p><p class="tick">${c?`الإعادة ب${c} د من فلوس العزبة`:fin_?'إعادة وحدة ببلاش، وهي الوحيدة في الختامي':'أول إعادة في كل دورة ببلاش'}</p><button class="go" id="ryY">${c?`عيد الشوط: ${c} د`:'عيد الشوط ببلاش'}</button><button class="go sec" id="ryN">اعتمد المركز</button></div>`);tapOn($('ryY'),()=>{closeModal();r(1)});tapOn($('ryN'),()=>{closeModal();r(0)})});
  busy=true;if(!y)return false;S.money-=c;q.n++;if(c)Snd.coin();save();const d=await fade('الشوط يعيد',600);Snd.hush();setupRace();rs.re=1;race.re=q.n;await d();gate();return true}

// ---------- أهل القوع والعين والوقن: ناس وتحديات
Object.assign(FOLK,{
 quaa:{n:'راعي القوع',b:'راعي القوع',w:'أقوى منافس في الجنوب',m:'quaa',like:['date','honey'],perk:['جوايز نزال القوع تزيد 20%','جوايز نزال القوع تزيد 40%','جوايز نزال القوع دبل'],help:['يعلمك قطعة الميدان: خبرة ركض',()=>gain('rc',30)],hi:['وصلت القوع؟ يعني تبا التعب.','القهوة عندي، والناموس بعد عندي.'],
  T:[{k:'race',pos:3,t:'أبا أشوفك فوق. ادخل أول ثلاثة وتعال نسولف.',q:'ادخل أول ثلاثة في الدورة'},{k:'res',r:{wood:6},t:'سياج الميدان طاح منه شوي. عندك خشب؟'},{k:'to',to:'suhail',i:'رسن قديم',t:'هالرسن حق سهيل، من أيام ما كان يركض. وصله له.'}]},
 wqn:{n:'بو حارب',w:'راعي ميلس الوقن',m:'wagan',like:['date','milk'],perk:['حبة زيادة من كل عذق في نخل الوقن','جايزة الملعب دبل','جايزة الغطاوي دبل'],help:['صرة تمر وعسل',()=>inv({date:3,honey:1})],hi:['اقرب، القهوة حارة.','ميلسنا ما ينسد.'],
  T:[{k:'to',to:'quaa',i:'دعوة العشا',t:'راعي القوع معزوم عندنا. توصل له الدعوة؟'},{k:'inv',r:{date:2},t:'خلص تمر الميلس. عندك تمرتين؟'},{k:'res',r:{bush:6},t:'الخيمة تبا ليف. عندكم في ماغص وايد.'}]},
 hisn:{n:'حارس الحصن',b:'الحارس',w:'يعرف سوالف العين كلها',m:'ain',like:['honey','date'],perk:['جايزة سؤال الحصن أكبر','جايزة التوقيت تزيد 25%','المزاد يبدا أرخص'],help:['400 د من صندوق الحصن',()=>{S.money+=400}],hi:['الباب مفتوح، بس طالع قبل ما تدخل.','الحصن يسمع أكثر مني.'],
  T:[{k:'to',to:'mesbah',i:'مفتاح الشريعة',t:'هذا مفتاح شريعة الواحة. مصبّح يترياه من سنة.'},{k:'res',r:{rock:6},t:'في حصاة طايحة من البرج. ناقصني حجر.'},{k:'race',pos:4,t:'أهل العين يسألون عنك. وريهم ركضك.',q:'ادخل أول أربعة في الدورة'}]},
 dlal:{n:'الدلّال',w:'صوته يوصل الجبل',m:'ain',like:['milk','honey'],perk:['ينبهك إذا المنافس قرب يوقف','ينقص عمولته 5%','ينقص عمولته 10%'],help:['كيس جت وكيس شعير',()=>inv({jat:3,bar:3})],hi:['حيّ اللي يزيد!','اليوم عندي شي ما ينشاف.'],
  T:[{k:'to',to:'tayeb',i:'ورقة أسعار',t:'أسعار العين حق الطيب في الكرين. توصلها؟'},{k:'inv',r:{jat:2},t:'المطية اللي في المزاد يوعانة. عندك جت؟'},{k:'res',r:{wood:4},t:'منصة الدلالة تبا خشبتين.'}]}});
for(const k of['quaa','wqn','hisn','dlal'])WHO[k]=[FOLK[k].n,'p_'+k];
Object.assign(TALK,{
 quaa:{bark:[[0,'منو ينازل اليوم؟'],[0,'القوع ما تنام!'],[c=>c.l===1,'سمعت إنك فزت. بنشوف.']],l:[[c=>c.l===1,'فزت؟ مبروك. بس مب عليّ، على اللي وراي.'],[c=>c.w==='wind','الهوا هني يعلم المطية تثبت راسها.'],[0,'من هني لين الربع الخالي ما في شي يوقفك. ولا شي يساعدك.'],[0,'في القوع نقول: المطية تتبع قلب راعيها.'],[0,'خسرت مرة من مطية عمرها ثلاث سنين. من يومها ما أضحك على صغير.']],
  t:[{id:'qa',n:'أول ركضة',p:[['كنت ولد، وأبوي حط الرسن في إيدي وقال: لا تفوز، ارجع بها سالمة.'],['رجعت بها سالمة، وكنت الأخير. أبوي ذبح خروف وعزم القوع كلها.'],['قال لهم: ولدي يعرف يرجع. الفوز يتعلمه عقب.']]}],a:[{id:'qa1',q:'لو مطيتك تعبت جدام الخط وإنت الأول؟',o:[['أهدّيها',3,'صدق راعي بوش.'],['أكمل، باجي شوي',0,'الشوي هذا هو اللي يكسرها.']]}]},
 wqn:{bark:[[0,'اقلط، اقلط!'],[0,'منو يحل الغطوة؟']],l:[[c=>c.w==='rain','المطر على بيت الشعر أحلى من أي شلة.'],[c=>c.h>1080,'بالليل لا تمر صوب البيت المهجور. مب خوف، بس لا تمر.'],[0,'الوقن كبرت. كنا نعرف كل سيارة من صوتها.'],[0,'عيال الفريج يتحدون عيال القوع كل يوم. ومحد يذكر منو فايز.'],[0,'النخل اللي هناك غرسه ييراننا. كل بيت له نخلة.']],
  t:[{id:'wq',n:'نور البيت المهجور',p:[['البيت هذا ما كان مهجور. كان فيه ناس يضحكون لين نص الليل.'],['يوم رحلوا، تم الفانوس يولع كل ليلة. محد يدري منو يولعه.'],['رحت مرة أشوف. لقيت أثر خف واحد، ومعاه خط مثل حد يسحب شي.']]}],a:[{id:'wq1',q:'لو سمعت صوت يناديك باسمك من البر؟',o:[['ما أرد',3,'زين علموك.'],['أرد',1,'أول شي طالع ريوله. وعقب رد.']]}]},
 hisn:{bark:[[0,'منو هناك؟'],[c=>c.h>1080,'الليل حق الحصن.']],l:[[c=>c.w==='fog','بالضباب الحصن يختفي، وأنا أتم.'],[0,'هالطين أعمارنا كلنا وما طاح.'],[0,'النخل يشرب من الفلج، والحصن يشرب من السوالف.'],[c=>c.h>1080,'أسمع حد يصيح في الواحة كل ليلة. صوته صوت ياهل.'],[0,'الجبل اللي وراك يشوف كل سباق، وما قال يوم منو يعيبه.']],
  t:[{id:'hs',n:'باب ما ينفتح',p:[['في غرفة تحت البرج بابها من خشب السمر. ما عندي مفتاحها.'],['أسمع وراها ماي يجري. والفلج بعيد.'],['سألت الشواب. قالوا: خله يجري.']]}],a:[{id:'hs1',q:'تخاف من المكان القديم؟',o:[['أحترمه',3,'هذا الجواب.'],['ما أخاف من شي',1,'اللي ما يخاف ما ينتبه.']]}]},
 dlal:{bark:[[0,'منو يزيد؟ منو يزيد؟'],[0,'ألا أونا... ألا دوي...']],l:[[0,'السعر كلمة. والكلمة ما ترد.'],[0,'شفت ناس شروا بعيونهم، وباعوا بدموعهم.'],[c=>c.l===1,'مطيتك فازت؟ لا تييبها هني، بينكبون علينا الناس.'],[0,'طالع الخف قبل الراس، والورق قبل الاثنين.']],
  t:[{id:'dl',n:'أغلى مطية',p:[['مرة يابوا مطية ما وقفت لحد. ولا حد زاد عليها.'],['شراها شيبة بميتين. وعقب سنة ردها لي وقال: بيعها، بس مب لحد يضربها.'],['ما بعتها. للحين عندي في العزبة.']]}],a:[{id:'dl1',q:'شو أول شي تطالعه في المطية؟',o:[['خفها',3,'تعرف تشتري.'],['لونها',1,'اللون يبيع، بس ما يركض.']]}]}});
Object.assign(PLACE,{quaa:{n:'القوع',spots:[]},ain:{n:'العين',spots:[]}});
Object.assign(HELLO,{quaa:[['me','وصلنا القوع. جدامي الرقيعات، الميدان والعزب. والمدينة تحت، سوقها وبيوتها.'],['quaa','وصلت بريولك؟ زين. عندنا سلّم من خمسة. تبا توصلني؟ مر عليهم أول.'],['bean','نزال راس براس! من أول واحد لين راعي القوع نفسه.']],ain:[['me','العين. جبل ونخل وفلج وحصن. وكل واحد فيهم أقدم مني.'],['bean','في مزاد للبوش كل أسبوع، وميدان تركض فيه ضد الوقت.']]});
EX.wagan=[['w',282,372,'ain',[1380,640]],['s',590,672,'hara',[76,250]]];EX.quaa=[['w',420,540,'hara',[1230,900]]];EX.hara.push(['s',1130,1330,'quaa',[44,480]],['w',180,320,'wagan',[630,1220]]);EX.ain=[['e',590,690,'wagan',[44,328]]];
SGN.ain=9;SGN.wagan=10;SGN.quaa=11;SGP.wagan=[[70,404]];SGP.hara.push([1230,892],[70,190]);WM.quaa=[.64,.79];WM.ain=[.05,.039];TRUCK.quaa=[190,790];TRUCK.ain=[130,752];
LOC.push(['quaa',.64,.79,3,'مدينة · نزال الرقيعات'],['ain',.05,.039,3,'مزاد البوش · سباق الوقت']);
HB.quaa=[[[850,270,1040,380],['vmisk','dhabyan','soghan'].map(c=>c==='vmisk'?'misk':c)],[[1090,270,1280,380],['musaihan','usaifer','wari']]];HB.ain=[[[930,290,1120,394],['dhabyan','soghan','misk']],[[1170,290,1360,394],['usaifer','musaihan','wari']]];AG.quaa=['worker','rival','p_tajer','p_wqn','worker','p_dheif','rival'];AG.ain=['worker','p_tajer','rival'];
STAND.wagan.push(['wqn',700,944]);WORLD.ain.top=122;
WST.quaa=()=>[['quaa',340,424,()=>meet('quaa',ladder,'انزل النزال')]];
WST.ain=()=>[['hisn',330,344,()=>meet('hisn',hisnQ,'سؤال الحصن')],['dlal',1140,452,()=>meet('dlal',mazad,'المزاد')]];
PLACE.wagan.spots.push([700,944,62,'بو حارب',()=>meet('wqn',ghatwa,'عطني غطوة')],[300,846,74,'العب كورة',()=>football()],[240,1040,60,'خراف النخل',()=>kharaf()],[710,1090,56,'اشرب',()=>drinkW()],[850,940,54,'اقعد',()=>majlis()]);
// سوق القوع: بقالة وخبز، وسوالف على الكراسي
function baqala(){const L=[['date','3 تمرات',30,{date:3}],['honey','عسل',60,{honey:1}],['milk','حليب بوش',40,{milk:1}]];
  const m=modal(`<div class="sheet"><h2>بقالة القوع</h2><p>هدايا حق أهل الدار. فلوسك ${S.money} د.</p><div class="cards">${L.map((q,i)=>`<button class="card" data-b="${i}" ${S.money<q[2]?'disabled':''}><b>${q[1]}</b><small>عندك ${S.inv[q[0]]||0}</small><small>${q[2]} د</small></button>`).join('')}</div><button class="go sec" id="kx">ارجع</button></div>`);
  m.querySelectorAll('[data-b]').forEach(b=>tapOn(b,()=>{const q=L[b.dataset.b];if(S.money<q[2])return;S.money-=q[2];inv(q[3]);Snd.ok(4);hud();save();closeModal();baqala()}));tapOn($('kx'),closeModal)}
const bread=()=>{if(S.money<10)return toast('الرغيف بـ10 د');S.money-=10;S.en=100;Snd.ok(3);hud();save();toast('رقاق حار من التنور. ردت طاقتك')};
const sitQ=async()=>{S.en=100;hud();await say(pick([[['me','عيال يركضون صوب الملعب. ومحد فيهم لابس نعال.']],[['me','ريحة الخبز وصلت لين هني. القوع تتعشى بدري.']],[['me','شيبة يعد على صبوعه: حقة، لقية، يذعة، ثنية. يعلم ولد ولده.']],[['me','من هني يبين غبار الرقيعات. في حد يضمّر الحين.']]]))};
const drinkW=()=>{Snd.water(.5);fxAdd('splash',S.x+(pl.flip?-24:24),S.y+4);S.en=100;hud();toast('ماي الطوي بارد. ردت طاقتك')};
function placeAct(){if(S.map==='quaa'){if(near2(...TRUCK.quaa,120))return['اركب',openMap];if(near2(634,352,56))return['الدكان',gearShop];if(near2(800,640,90))return['النزال',ladder];
    if(near2(93,1216,52))return['العلف',foodShop];if(near2(247,1216,52))return['البقالة',baqala];if(near2(401,1216,52))return['خبز حار',bread];if(near2(555,1216,52))return['شعارك',emblem];
    if(near2(1165,1212,64))return['العيادة',()=>shop('عيادة البوش','دختور القوع يعرف كل خف في الرقيعات.',{t:'care',k:['massage','blood']})];if(near2(1150,1570,72))return['بترول',petrol];
    if(near2(995,1645,96))return['العب كورة',football];for(const x of[92,282,472])if(near2(x,1312,44))return['اقعد',sitQ]}
  if(S.map==='ain'){if(near2(...TRUCK.ain,110))return['اركب',openMap];if(near2(110,620,66))return['العلف',foodShop];if(near2(940,690,80))return['ضد الوقت',timeTrial];if(near2(800,612,52))return['اشرب',drinkW];if(near2(486,540,54))return['ارتاح',async()=>{const d=await fade('غفيت تحت النخل',500);S.en=100;S.clock=Math.min(S.clock+30,Math.max(S.clock,1290));hud();await d()}]}
  return null}
const majlis=async()=>{S.en=100;hud();Snd.pour();await say(pick([[['wqn','قوم، اشرب. وخبرنا شو صار في الميدان.'],['me','ثلاث فناييل، وثلاث سوالف. والوقت مشى بدون ما أحس.']],[['wqn','راعي القوع كان يالس مكانك أمس. يقول ما يخاف منك. وقالها ثلاث مرات.']],[['wqn','كل ما سكتنا، سمعنا صوت من صوب البيت المهجور. فما نسكت.']]]))};
async function ghatwa(){if(busyJ('gw','wqn'))return;jbDo('gw');const i=(S.gwn=(S.gwn||0)+1)-1,q=RIDD[(i*3+5)%RIDD.length],R=rng(i*47+3),o=[0,1,2].sort(()=>R()-.5),c=await choice('wqn',q[0],o.map(j=>q[1][j])),k=lv('wqn')>2?2:1;if(!o[c]){Snd.ok(5);inv({date:3*k});like('wqn',5);await say([['wqn','صح! شيلوا له تمر.']])}else await say([['wqn',`لا والله. ${q[1][0]}. باجر نعطيك أسهل.`]]);save()}
// ---------- نزال القوع: راس براس، من خمس درجات
const QLAD=[['مبخوت','الهملولة','steady','vwari','أنا أول درجة. واللي ما يعديني، يرد الوقن يبيع تمر.'],['بنت الرملة','البرّاقة','rocket','coat1','بتشوفني جدامك في البداية. لا تستعيل.'],['التوم','الظلال','burst','vusaifer','احنا اثنين، والمطية وحدة. واحد يزقر، وواحد يضحك.'],['شيبة الميدان','الزرقا','closer','coat4','أنا آخر واحد يتحرك. وأول واحد يوصل.'],['راعي القوع','السلطانة','steady','vmisk','وصلت لين عندي. الحين نشوف منو يشرب القهوة أول.']],QPZ=[300,400,550,700,1200];
const qTry=()=>S.qtr?.w===per()?S.qtr:S.qtr={w:per(),n:0},qMul=()=>1+[0,.2,.4,1][lv('quaa')];
const canDuel=()=>S.kid?'كبّر حوارك أول، وعقب انزل النزال':S.brk?'فترة راحة. المطايا ترتاح':!cur()?'ما عندك مطية تركض':cur().tired>70?`${S.name} تعبانة. خلها ترتاح`:'';
async function ladder(){const i=S.ql||0,n=qTry().n,no=canDuel(),top=i>4;const m=modal(`<div class="sheet"><h2>نزال القوع</h2><p>راس براس، ومسافة قصيرة. كل درجة أقوى من اللي قبلها. باجي لك ${3-n} من 3 محاولات هالأسبوع.</p><div class="cards ql">${QLAD.map((q,j)=>`<div class="card ${j<i?'done':j===i||top&&j===4?'sel':'lock'}"><canvas data-q="${j}"></canvas><b>${q[0]}</b><small>${q[1]} · ${STH[q[2]][0]}</small><small>${j<i?'عديته':Math.round(QPZ[j]*qMul()/10)*10+' د'}</small></div>`).join('')}</div>${top?`<p class="tick">إنت فارس القوع! دافع عن لقبك كل أسبوع: ${Math.round(500*qMul())} د</p>`:''}<button class="go" id="qG" ${n>2||no?'disabled':''}>${no||(n>2?'خلصت محاولاتك. تعال الأسبوع الياي':`نازل ${QLAD[Math.min(i,4)][0]}`)}</button><button class="go sec" id="kx">ارجع</button></div>`);
  m.querySelectorAll('[data-q]').forEach(c=>runPic(c,QLAD[c.dataset.q][3]));tapOn($('kx'),closeModal);tapOn($('qG'),()=>{closeModal();duel(Math.min(i,4),top)})}
function duel(j,def){const q=QLAD[j];qTry().n++;save();
  sprint({map:'quaa',at:[640,590],t:'ميدان الرقيعات',len:380+j*30,bg:'dune',crowd:.7,r:{name:q[1],coat:q[3],style:q[2],base:duelBase(j,def)},say:[[j===4?'quaa':'qrv',q[4]]],go:`${S.name} و${q[1]}! راس براس!`,
   end:async pos=>{const w=pos===1,p=w?Math.round((def?500:QPZ[j])*qMul()/10)*10:0;if(w){S.money+=p;S.rep+=def?20:15+j*10;if(!def)S.ql=j+1;like('quaa',def?4:6);gain('rc',12)}save();
    return{h:w?(def?'تميت فارس القوع':j===4?'فارس القوع!':'عديت الدرجة!'):'سبقك '+q[0],p:w?(j===4&&!def?'محد من برا القوع وصل هني من سنين. كتبوا اسمك على سياج الميدان.':`${q[0]} يقول: الناموس لك.`):why(pos),c:p,after:w&&j===4&&!def?[['quaa','...أول مرة أشرب القهوة ثاني واحد.'],['quaa','من اليوم، بيتي في القوع بيتك. بس في الختامي، ما أعرفك.']]:null}}})}
const pwN=()=>Math.max(0,pow(cur())-6.5),duelBase=(j,def)=>[17.5,17.72,17.72,18.08,17.98][j]+Math.min(1.5,pwN()*.13)+Math.min(S.season-1,6)*.05+(def?.12+Math.min(.5,(S.qdf||0)*.05):0);
WHO.qrv=['منافس القوع','rival'];
// سباق قصير برا الدورة: ما يغير ترتيب الموسم
async function sprint(o){busy=true;joyEnd();const d=await shut(o.t,700),c=cur();RT.len=o.len;RT.period=.8;
  o.mk=()=>{const r=newRace({seed:(perN()*31+o.len+Math.floor(Math.random()*999)),coat:c.coat,name:c.name,rivals:o.r?[o.r.name]:[],prep:prep(),exp:Math.max(-1,S.exp)+(S.own.includes('remote')?1.6:0),gen:{...c,fx:fxOf(c)}});if(o.r)Object.assign(r.run[1],o.r,{lane:2});r.duel=o;return r};
  setupRace(o);await d();gate()}
async function sprintEnd(o,pos){const c=cur(),r=await o.end(pos);c.tired=clamp((c.tired||0)+12,0,100);if(pos===1){Snd.win();flash()}else Snd.lose();await wait(700);
  await new Promise(k=>{modal(`<div class="sheet"><h2>${r.h}</h2><p>${r.p}</p>${r.c?`<p class="tick">+${r.c} د</p>`:''}<button class="go" id="spY">زين</button></div>`);tapOn($('spY'),()=>{closeModal();k()})});
  busy=true;const d=await fade(PLACE[o.map].n,500);Snd.crowd(-1);S.map=o.map;[S.x,S.y]=o.at;pl.vx=pl.vy=0;unstick();snapCam();mode='azba';race=null;parts=[];show('azba');hud();save();await d();busy=false;if(r.after)await say(r.after)}
// ---------- العين: إنت ومطيتك والساعة
const TTM=[['برونز',17.15,250],['فضة',17.65,450],['ذهب',18,900]];
async function timeTrial(){const no=canDuel(),L=600,c=cur(),t=S.tt||{m:0},m=modal(`<div class="sheet"><h2>ضد الوقت</h2><p>بدون منافس. الظل اللي جدامك هو الوقت اللي لازم تكسره. ${t.b?`رقمك <b>${t.b.toFixed(2)}</b> ثانية.`:''}</p><div class="cards three">${TTM.map((q,i)=>`<div class="card ${i<t.m?'done':i===t.m?'sel':''}"><b>${q[0]}</b><small>${(L/q[1]).toFixed(2)} ثانية</small><small>${i<t.m?'عندك':q[2]+' د'}</small></div>`).join('')}</div><button class="go" id="ttG" ${no||!jbOk('tt')?'disabled':''}>${no||(jbOk('tt')?'انطلق':'محاولة وحدة كل أسبوع')}</button><button class="go sec" id="kx">ارجع</button></div>`);
  tapOn($('kx'),closeModal);tapOn($('ttG'),()=>{closeModal();jbDo('tt');save();const k=Math.min(t.m,2),v=TTM[k][1];
   sprint({map:'ain',at:[940,676],t:'ميدان الملقاط',len:L,bg:'oasis',crowd:.35,r:{name:'ظل ال'+TTM[k][0],coat:'vmisk',style:'steady',base:v,ghost:1},go:`${S.name} والساعة! يلا!`,
    end:async()=>{const T1=race.me.fin,g=TTM.filter(q=>T1<=L/q[1]).length,o=t.m,b=!t.b||T1<t.b;S.tt={m:Math.max(o,g),b:b?T1:t.b};let p=0;for(let i=o;i<g;i++)p+=TTM[i][2];if(!p&&b&&t.b)p=150;p=Math.round(p*(lv('hisn')>1?1.25:1)/10)*10;S.money+=p;gain('rc',8+g*4);save();
     return{h:`${T1.toFixed(2)} ثانية`,p:g>o?`${TTM[g-1][0]}! انكتب اسمك على لوحة ميدان العين.`:b&&t.b?'كسرت رقمك!':why(2),c:p}}})})}
// ---------- سؤال الحصن: عن البوش والتراث
const HQ=[['شو يسمون المطية اللي عمرها سنتين؟',['حقة','ثنية','حولة']],['والقعود اللي كبر وصار فحل ركض؟',['زمول','مفرود','حوار']],['شو يسمون ولد الناقة أول ما ينولد؟',['حوار','بكرة','لقي']],['منو يركب المطية في السباق الحين؟',['راكب آلي','راعي العزبة','محد']],['شو الشداد؟',['اللي ينحط على ظهر المطية','حبل الراس','علف الشتا']],['شو الخطام؟',['حبل تقود فيه المطية','بيت شعر','سطل حليب']],['شو المحالب؟',['مسابقة الحليب','مكان الحلبة','نوع علف']],['شو المزاينة؟',['مسابقة جمال البوش','سوق الزينة','سباق الصغار']],['الفلج شو؟',['قناة ماي تسقي النخل','جبل','نوع تمر']],['ليش المطية تتحمل العطش؟',['تحفظ الماي في دمها وجسمها','تشرب من الهوا','السنام فيه ماي']],['شو في السنام؟',['شحم','ماي','عظم']],['شو يسمون المطية يوم تكمل سبع سنين وفوق؟',['حولة','يذعة','لقية']]];
async function hisnQ(){if(busyJ('hq','hisn'))return;jbDo('hq');const i=(S.hqn=(S.hqn||0)+1)-1,q=HQ[i%HQ.length],R=rng(i*53+11),o=[0,1,2].sort(()=>R()-.5),c=await choice('hisn',q[0],o.map(j=>q[1][j])),p=lv('hisn')?220:150;if(!o[c]){Snd.ok(5);S.money+=p;like('hisn',5);await say([['hisn',`صح. وهذي ${p} د.`]])}else await say([['hisn',`لا. ${q[1][0]}.`]]);hud();save()}
// ---------- مزاد العين: سعر معلن، واللي يشتري ياخذ مطيته. بدون حظ ولا مفاجآت
function mazadCam(){const P=perN(),R=rng(P*911+S.season*7),any=a=>a[Math.floor(R()*a.length)],up=Math.min(S.season,8)*.18,sex=R()<.4?'m':'f',coat=any(['dhabyan','soghan','misk','usaifer','musaihan','wari']),o={kind:'run',key:'mz'+P,coat,sex,sp:cl10(5.8+R()*1.9+up),st:cl10(5.8+R()*1.9+up),b:0,ln:lineW(R,.3)},N=freeNames(sex);o.name=N[Math.floor(R()*N.length)]||'الذهبية';o.pd=paper(R,(o.sp+o.st)/2+.2,o.ln,0,coat);o.cost=worth(o);return o}
async function mazad(){if(S.kid||S.brk){Snd.bad();toast('المزاد حق العزب اللي تركض. تعال يوم تبدا الدورات',1900);return}if(!jbOk('mz')||(S.sold||[]).includes('mz'+perN()))return say([['dlal','خلص مزاد هالأسبوع. تعال الأسبوع الياي، عندي شي ثاني.']]);
  if(S.herd.length+S.herd.filter(c=>c.preg).length>=CAP()||team().length>=teamMax(S.season)&&!built('qohr')){Snd.bad();toast('ما عندك مكان لمطية يديدة. وسّع العزبة أول',2200);return}
  const o=mazadCam(),R=rng(perN()*17+5),v=o.cost,mx=[['تاجر من العين','p_tajer',v*(.72+R()*.38)],['راعي الزمول','rival',v*(.66+R()*.42)]];let pr=R50(v*(lv('hisn')>2?.35:.45)),who=-1,done=0,k=0,tm=0;const st=v>4000?200:v>2000?100:50;
  const m=modal(RAW+`<div class="sheet"><h2>مزاد العين</h2><div class="hrow"><canvas data-c="mz"></canvas><div><b>${o.name}</b><small>${SX(o)} · ${LINEAGE[o.coat].n} · ${ageN(o)}</small>${gene(o)}</div></div><p class="mzP"><b id="mzV"></b> <span id="mzW"></span></p><p id="mzT" class="tick">اللي بيزيد يزيد!</p><div class="cards two"><button class="card sel" id="mzB"></button><button class="card" id="mzX">أوقف</button></div><p>فلوسك ${S.money} د</p></div>`);
  {const c=m.querySelector('[data-c]'),a=ATLAS[`c_${o.coat}_stand`],x=c.getContext('2d');c.width=a[2];c.height=a[3];x.drawImage(img.atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3])}
  const up=()=>{$('mzV').textContent=pr+' د';$('mzW').textContent=who<0?'سعر البداية':who===9?'عندك إنت':'عند '+mx[who][0];const n=pr+(who<0?0:st);$('mzB').textContent=`زيد: ${n} د`;$('mzB').disabled=who===9||n>S.money};up();
  const say_=t=>{const e=$('mzT');if(e)e.textContent=t},end=async()=>{if(done)return;done=1;clearTimeout(tm);jbDo('mz');Snd.stamp();if(who===9){const fee=Math.round(pr*[.1,.1,.05,0][lv('dlal')]/10)*10;S.money=Math.max(0,S.money-pr-fee);S.sold=[...(S.sold||[]).slice(-40),o.key];const q={};for(const g_ of GF)if(o[g_]!==undefined)q[g_]=o[g_];const c=addCam(q);if(team().length<=teamMax(S.season)-1)c.team=true;saw();Snd.coin();save();hud();say_('');closeModal();flash();await say([['dlal',`مبروك! ${o.name} لراعي ${S.name}، ب${pr} د${fee?`، وعمولتي ${fee}`:''}.`],['dlal',c.team?'بتوصل حمران قبل ما توصل إنت.':'بنوصلها ماغص الليلة.']])}else{save();closeModal();await say([['dlal',who<0?'محد زاد؟ بنردها لراعيها.':`راحت ل${mx[who][0]}، ب${pr} د.`]])}},
   next=()=>{clearTimeout(tm);k=0;const go=()=>{if(done||!$('mzT'))return;const L=mx.map((q,i)=>[i,q[2]]).filter(([i,x])=>i!==who&&x>=pr+(who<0?0:st));if(L.length&&(k===1||k===2&&Math.random()<.7)){const[i]=L[Math.floor(Math.random()*L.length)];pr+=who<0?0:st;who=i;k=0;Snd.voice('p'+i);up();const left=(mx[i][2]-pr)/st;say_(lv('dlal')&&left<1.5?`${mx[i][0]} زاد... بس شكله يفكر يوقف.`:`${mx[i][0]} زاد!`);tm=setTimeout(go,1500);return}k++;if(k>3)return end();if(who>=0||k>1){Snd.tap();say_(['','ألا أونا...','ألا دوي...','ألا تري...'][k])}tm=setTimeout(go,1500)};tm=setTimeout(go,1100)};
  tapOn($('mzB'),()=>{if(done||who===9)return;const n=pr+(who<0?0:st);if(n>S.money){Snd.bad();return}pr=n;who=9;Snd.ok(3);up();say_('زدت! منو بعد؟');next()});tapOn($('mzX'),()=>{if(done)return;if(who===9){Snd.bad();say_('السعر عندك. ما ترد الكلمة!');return}say_('وقفت...');$('mzB').disabled=true;$('mzX').disabled=true;for(const q of mx)q[2]=Math.min(q[2],pr);setTimeout(end,900)});next()}
// ---------- كورة الفريج: خمس ضربات على حارس عيال القوع
function football(){const A=MAPD.wagan.at,kd=['wgx2','wgx3'],W=300,H=130;let n=0,gl=0,ph=0,t0=performance.now(),x=0,kx=150,st=0,b=null,raf=0,msg='اضغط يوم العلامة بعيدة عن الحارس';
  const w=S.fbn||0,m=modal(`<div class="sheet"><h2>عيال الوقن ضد عيال القوع</h2><p id="fbM">${msg}</p><canvas id="fbC" width="${W}" height="${H}"></canvas><div class="cards two"><button class="card sel" id="fbS">اضرب</button><button class="card" id="kx">خلصت</button></div></div>`),c=$('fbC'),q=c.getContext('2d');q.imageSmoothingEnabled=false;
  const spd=()=>1.5+n*.28+Math.min(w,6)*.07,D=now=>{if(!$('fbC')){cancelAnimationFrame(raf);return}const t=(now-t0)/1000;if(!st){ph=t;x=150+Math.sin(t*spd()*1.25)*104;kx=150+Math.sin(t*spd()*.8+1)*78}
    q.fillStyle='#cf9a64';q.fillRect(0,0,W,H);q.fillStyle='#b9854f';for(let i=0;i<30;i++)q.fillRect((i*71)%W,60+(i*37)%70,6,1);q.fillStyle='#fff8ec';q.fillRect(30,12,240,4);q.fillRect(30,12,4,62);q.fillRect(266,12,4,62);q.fillStyle='#fff8ec50';for(let i=44;i<266;i+=12)q.fillRect(i,16,1,56);for(let j=24;j<74;j+=10)q.fillRect(34,j,232,1);
    const k=A[kd[1]],o=A[kd[0]];q.drawImage(img.m_wagan_a,k[0],k[1],k[2],k[3],Math.round(kx-k[2]/2),st?30:34,k[2],k[3]);if(!st){q.fillStyle='#a83c28';q.fillRect(Math.round(x)-7,40,15,3);q.fillRect(Math.round(x)-1,34,3,15)}
    q.drawImage(img.m_wagan_a,o[0],o[1],o[2],o[3],118,H-o[3]-2,o[2],o[3]);const p=b?Math.min(1,(now-b.t)/320):0,bx=b?150+(b.x-150)*p:150,by=b?118-(118-46)*p-Math.sin(p*3.1)*10:118;q.fillStyle='#2b1810';q.beginPath();q.arc(bx,by,6-p*2,0,7);q.fill();q.fillStyle='#fff8ec';q.beginPath();q.arc(bx,by,5-p*2,0,7);q.fill();
    raf=requestAnimationFrame(D)};raf=requestAnimationFrame(D);
  tapOn($('fbS'),()=>{if(st||n>4)return;st=1;b={x,t:performance.now()};Snd.whip();const save_=Math.abs(kx-x)<27;kx+=clamp(x-kx,-22,22);setTimeout(()=>{if(!$('fbM'))return;n++;if(save_){Snd.bad();$('fbM').textContent=`مسكها! ${gl} من ${n}`}else{gl++;Snd.ok(Math.min(5,gl));Snd.cheer(.8,.12);$('fbM').textContent=`قووول! ${gl} من ${n}`}
    setTimeout(async()=>{if(!$('fbM'))return;if(n<5){st=0;b=null;return}cancelAnimationFrame(raf);closeModal();const ok=gl>2,pz=ok&&jbOk('fb');if(pz){jbDo('fb');S.fbn=w+1;const a=(80+gl*20)*(lv('wqn')>1?2:1);S.money+=a;S.rep+=3;like('wqn',3);Snd.win();hud();save();await say([['fkid',`فزنا على القوع ${gl} من 5! والميلس عطانا ${a} د حق الفريق.`]])}else await say([['fkid',ok?'فزنا مرة ثانية! بنخبر عيال القوع.':'خسرنا... باجر نغلبهم. تعال كل يوم!']])},700)},340)});tapOn($('kx'),()=>{cancelAnimationFrame(raf);closeModal()})}
WHO.fkid=['ولد الفريج','p_fkid'];
// صورة من خريطة تدخل ويا صور الشخصيات
function graft(dst,src,a){const A=img.atlas,c=document.createElement('canvas');c.width=A.width;c.height=A.height+a[3]+2;const x=c.getContext('2d');x.drawImage(A,0,0);x.drawImage(src,...a,0,A.height+1,a[2],a[3]);ATLAS[dst]=[0,A.height+1,a[2],a[3]];img.atlas=c}
// ---------- خراف النخل: لم العذوق قبل ما يغيب الوقت
const KHP=[[50,1050],[166,1062],[96,1126],[212,1134],[352,1056],[462,1068],[402,1138],[520,1128],[360,1206]];
async function kharaf(){if(busyJ('kh','wqn'))return;jbDo('kh');await say([['wqn','النخل استوى. لم العذوق اللي طاحت قبل ما يوصلها البوش السايب. عندك نص دقيقة.']]);const R=rng(perN()*7+1);ev.gt={m:'wagan',t:30,k:0,P:[...KHP].sort(()=>R()-.5).slice(0,7).map(p=>({x:p[0]+R()*30-15,y:Math.min(1236,p[1]+8)}))};Snd.horn()}
function stepGt(dt){const q=ev.gt;if(!q)return;if(q.m!==S.map){ev.gt=null;return}if(busy)return;q.t-=dt;for(const p of q.P)if(!p.ok&&Math.hypot(S.x-p.x,S.y-p.y)<36){p.ok=1;q.k++;Snd.ok(Math.min(5,q.k));for(let i=0;i<8;i++)parts.push({k:'c',x:p.x,y:p.y-10,vx:Math.random()*80-40,vy:-60*Math.random(),l:.7,c:'#d8843a'})}
  if(q.k===q.P.length||q.t<0){const k=q.k,b=Math.ceil(k*(lv('wqn')?1:.6));ev.gt=null;if(k)inv({date:b});like('wqn',k>5?6:2);save();say([['wqn',k===q.P.length?`كلها! ما خليت ولا تمرة. لك ${b} حصص تمر.`:k?`لميت ${k}. زين، ولك ${b} حصص تمر.`:'ولا وحدة؟ البوش سبقك.']])}}
// رسم الحركة: البوش يركض في الميادين، وعيال الفريج يلعبون
function drawPlaces(D,F,shad,X){const run=(L,y,a,b)=>L.forEach(([n,o],i)=>{const t=((T*(190+i*14)+o)%(b-a+500))+a-250;if(t>a-90&&t<b+90&&t>X-140&&t<X+VW+140){const f=Math.floor(T*13+i)%6;shad(t,y,30);F('r_'+n+'_'+f,t,y);if(Math.random()<.35)parts.push({k:'s',x:t-40,y:y-4,vx:-60,vy:-10*Math.random(),l:.45,z:3})}});
  if(S.map==='quaa')run([['vmisk',0],['coat4',300]],846,400,1200);if(S.map==='ain')run([['vusaifer',0],['coat1',420]],914,560,1320);
  if(S.map==='wagan'){const A=MAPD.wagan.at;[['wgx2',0],['wgx3',1]].forEach(([n,i])=>{const a=A[n],x=Math.round(300+Math.sin(T*.7+i*2.6)*(120+i*40)),y=Math.round(818+Math.sin(T*1.1+i*1.7)*22);if(!a)return;shad(x,y,9);D.push([y,()=>{const f=Math.cos(T*.7+i*2.6)<0;g.save();g.translate(x,0);if(f)g.scale(-1,1);g.drawImage(img.m_wagan_a,a[0],a[1],a[2],a[3],-Math.round(a[2]/2),y-a[3]-Math.round(Math.abs(Math.sin(T*9+i))*2),a[2],a[3]);g.restore()}])});const bx=300+Math.sin(T*.7+1.3)*150,by=820+Math.sin(T*1.4)*20;D.push([by,()=>{g.fillStyle='#2b1810';g.fillRect(Math.round(bx)-4,Math.round(by)-8,8,8);g.fillStyle='#fff8ec';g.fillRect(Math.round(bx)-3,Math.round(by)-7,6,6)}]);shad(700,944,14);F('p_wqn',700,944+(Math.sin(T*2)>.4?1:0),0,944)}
  if(ev.gt)for(const p of ev.gt.P)if(!p.ok)D.push([p.y,()=>{const x=Math.round(p.x),y=Math.round(p.y);g.fillStyle='#5a301c40';g.fillRect(x-12,y-1,24,3);for(const[a,b]of[[-9,-6],[-3,-8],[3,-7],[8,-5],[-6,-13],[0,-15],[5,-13]]){g.fillStyle='#2b1810';g.fillRect(x+a-1,y+b-1,8,8);g.fillStyle='#d8843a';g.fillRect(x+a,y+b,6,6);g.fillStyle='#f6c07a';g.fillRect(x+a,y+b,3,2)}}]);
  if(S.map==='wagan'&&S.clock>1100&&(S.kf?.rijl||0)<9){F('lantern',1012,1156);ev.lit=[1012,1130]}}
// ---------- الخراريف: سبع قصص جانبية. يدّوه ترويها، وعقبها تعيشها في مكانها. تخوف، وما فيها دم ولا موت
Object.assign(WHO,{hzr:['صوت من الظلام','p_hzr'],yahl:['الياهل','p_fkid']});
const KH=['duwais','qayla','rijl','ghoul','hailan','darya','jinn'],khD=k=>(S.ss?.[k]?.i||0)>=SIDE[k].ch.length,khN=()=>KH.filter(khD).length;
// كل خروفة تفتح يوم تخلص اللي قبلها
const khF=k=>()=>!S.kid&&(S.season>1||S.week>1)&&(k===KH[0]||khD(KH[KH.indexOf(k)-1]));
const tell=async(k,L)=>{Snd.loop('night',.5);await wait(250);Snd.fx(k,1);await say(L);Snd.unloop()};
async function khEnd(k,cash,t){S.money+=cash;gain('tr',30);S.rep+=8;Snd.coin();flash();save();hud();const n=khN()+1;toast(`${t} · الخراريف ${n}/${KH.length}`,3000);if(n===KH.length)setTimeout(async()=>{while(busy)await wait(400);S.fan=1;S.money+=1500;save();Snd.win();flash();await say([['yaddoh','سبع خراريف. وإنت مشيت فيهن كلهن وما صرخت ولا مرة.'],['yaddoh','هذا فانوسي. مشيت فيه من البحر لين هني وأنا أصغر منك.'],['yaddoh','اللي يشل هالفانوس ما يخاف من الظلام. الظلام هو اللي يستحي منه.']]);toast('عندك فانوس يدّوه! ينور لك الدرب كل ليل',3200)},1500)}
// ---- لحظة الخوف: تمشي في الظلام، ولكل خروفة قانونها
const RULE={back:'لا تلتفت ورا. امش لين النور',eyes:'امش... وإذا فتحت العيون وقف مكانك',find:'اتبع الصوت. دقات قلبك تسرع كل ما قربت',still:'لا تتحرك ولا ترد. خله يمر',ward:'لف الفانوس صوبه، وارفعه يوم يقرب'};
function scare(o){return new Promise(res=>{ev.sc={hp:3,t:0,p:0,eye:0,et:3,bt:0,X:S.x,Y:S.y,near:0,...o,res};if(o.at){[S.x,S.y]=o.at;ev.sc.X=S.x;ev.sc.Y=S.y;unstick();snapCam()}S.clock=o.day?S.clock:Math.max(S.clock,1180);S.ride=0;hud();busy=false;toast(RULE[o.k],3200);Snd.loop(o.snd||'night',o.vol||.7)})}
async function scOver(ok){const q=ev.sc;if(!q||q.end)return;q.end=1;busy=true;joyEnd();Snd.unloop();if(ok){ev.sc=null;fxAdd('poof',S.x+(pl.flip?70:-70),S.y);fxAdd('pick',S.x,S.y+4);q.res(true);return}
  Snd.fx('hit',.9);fadeNow(1);await wait(700);S.x=q.X;S.y=q.Y;snapCam();q.hp=3;q.p=0;q.eye=0;q.et=3.5;q.near=0;q.end=0;q.easy=(q.easy||0)+1;if(q.k==='ward'){q.c=0;q.ph=0;wardNew(q)}await wait(500);$('fade').style.opacity=0;await wait(300);busy=false;toast('غمضت عيونك... ولقيت عمرك مكان ما بديت',2400);Snd.loop(q.snd||'night',q.vol||.7)}
function stepScare(dt){const q=ev.sc;if(!q||q.end||busy)return;q.t+=dt;const d=q.to?Math.hypot(S.x-q.to[0],S.y-q.to[1]):0,mv=Math.hypot(pl.vx,pl.vy)>14,hurt=()=>{q.hp--;q.cd=1.6;if(!q.day)fxAdd('tend',S.x+(pl.flip?70:-70),S.y+10);Snd.fx('hit',.6);Feel.hit('medium');if(q.hp<1)scOver(false);else toast(['','مرة ثانية وبيلحقك!','قرب وايد...'][q.hp]||'حس فيك!',1400)};
  q.cd=Math.max(0,(q.cd||0)-dt);const rate=q.k==='find'?clamp(d/420,.28,1.25):q.hp>2?1:q.hp>1?.7:.45;if((q.bt-=dt)<0){q.bt=rate;Snd.heart(.5+(1-Math.min(1,rate))*.5)}
  if(q.k==='back'){const dy=(q.to[1]-q.Y),up=Math.sign(dy),v=pl.vy*up;q.near=clamp(q.near+(mv?v>8?-dt*.12:0:dt*.1),0,1);if(v<-26&&!q.cd)hurt()}
  if(q.k==='eyes'){if((q.et-=dt)<0){q.eye=q.eye?0:1;q.et=q.eye?1.5+Math.random()*.9:2.3+Math.random()*1.8+(q.easy||0)*.6;q.gr=.55+(q.easy||0)*.15;if(q.eye)Snd.eye()}if(q.eye&&(q.gr-=dt)<0&&mv&&!q.cd){hurt();q.eye=0;q.et=3}}
  if(q.k==='still'){if(mv&&!q.cd){q.p=Math.max(0,q.p-.25);hurt()}q.p+=dt/(q.len||11);if(q.p>=1)return scOver(true);for(const[s,l]of q.say||[])if(q.t>s&&!l.d){l.d=1;BK.t=0;toast(l.x,2300)}}
  if(q.k==='ward')stepWard(q,dt,mv,hurt);
  if(q.to&&d<(q.r||54)&&(q.k!=='eyes'||!q.eye))scOver(true)}
// ---- تطردهم بالفانوس والنار: بدون سلاح ولا ضرب. يخافون من النور، فيتراجعون، وعقبها تشب النار ويروحون
function ward(o){let f=[S.x,S.y+60];for(let i=0;i<24;i++){const a=1.57+(i%2?1:-1)*Math.ceil(i/2)*.26,r=80,x=S.x+Math.cos(a)*r,y=S.y+Math.sin(a)*r*.7;if(!hit(x,y)&&!hit(x,y+18)){f=[x,y];break}}const o_={k:'ward',n:3,v:34,c:0,ph:0,da:0,cool:0,burst:0,f,...o};wardNew(o_);return scare(o_)}
function wardNew(q){q.ga=(q.da||0)+Math.PI+(Math.random()*2-1)*1.1;q.gr_=200;q.gs=Math.random()<.5?-1:1}
const wardAt=q=>[S.x+Math.cos(q.ga)*q.gr_,S.y+Math.sin(q.ga)*q.gr_*.7],angD=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function wardHit(q){const[x,y]=wardAt(q);return q.gr_<168&&angD(Math.atan2(y-S.y,x-S.x),q.da)<.95}
function wardAct(){const q=ev.sc;if(q.k!=='ward'||q.ph>1||q.end)return null;if(q.ph&&Math.hypot(S.x-q.f[0],S.y-q.f[1])<52)return['شب النار',()=>{q.ph=2;q.t2=0;ev.wf={m:S.map,x:q.f[0],y:q.f[1],u:T+45};Snd.ok(5);Snd.fx('hit',.5);Feel.hit('large');fxAdd('land',q.f[0],q.f[1]);for(let i=0;i<26;i++)parts.push({k:'c',x:q.f[0],y:q.f[1]-14,vx:Math.random()*140-70,vy:-130*Math.random()-20,l:1,c:pick(['#ffb15a','#e2622c','#ffe2a0'])});toast('ما يتحمل الضو! راح',1800)}];
  return['ارفع الفانوس',()=>{if(q.cool>0)return;q.burst=.55;q.cool=1;if(!wardHit(q)){Snd.bad();toast(q.gr_<168?'مب هني! لف الفانوس صوبه':'بعده بعيد. خله يقرب',1100);return}
    const[x,y]=wardAt(q);fxAdd('poof',x,y);Snd.fx('hit',.45);Feel.hit('medium');if(q.ph){wardNew(q);return}q.c++;Snd.ok(q.c);if(q.c>=q.n){q.ph=1;q.gr_=230;toast('تراجع! شب النار قبل ما يرد',2400)}else{wardNew(q);toast(`غطى عيونه من النور! ${q.c}/${q.n}`,1300)}}]}
function stepWard(q,dt,mv,hurt){q.cool=Math.max(0,q.cool-dt);q.burst=Math.max(0,q.burst-dt);if(mv)q.da=Math.atan2(pl.vy,pl.vx);if(q.ph===2){q.gr_+=dt*260;if((q.t2+=dt)>1.7)scOver(true);return}
  q.gr_-=dt*(q.ph?20:q.v+q.c*8)*(q.easy?.8:1)*(mv?1:.9);q.ga+=dt*.32*q.gs;if(q.gr_<36&&!q.cd){hurt();if(ev.sc===q&&!q.end)wardNew(q)}}
function drawWard(q){const x=S.x,y=S.y-22,o=q.burst>0?.17:.05,R=q.burst>0?190:140;g.save();g.globalCompositeOperation='lighter';g.fillStyle='#ffc070';for(let i=5;i>0;i--){g.globalAlpha=o;g.beginPath();g.moveTo(x,y);for(let j=-4;j<=4;j++){const a=q.da+j*.2*(.5+i*.1);g.lineTo(x+Math.cos(a)*R*(.55+i*.09),y+Math.sin(a)*R*(.55+i*.09)*.75)}g.closePath();g.fill()}g.restore();
  foot('lantern',Math.round(S.x+Math.cos(q.da)*20),Math.round(S.y+Math.sin(q.da)*10-(q.burst>0?22:6)));const[gx_,gy]=wardAt(q);ghost(q.g,gx_,gy+14,q.ph===2?clamp(1-q.t2/1.4,0,1):clamp(1.25-q.gr_/190,.3,1));if(q.ph===1){const[a,b]=q.f;px('#2b1810',[[a-15,b-7,30,8],[a-9,b-12,18,6]]);px('#8a5a33',[[a-14,b-6,28,3],[a-8,b-11,16,3]]);if(calm||Math.sin(T*7)>-.3)px('#ffb15a',[[a-2,b-30-Math.abs(Math.sin(T*4))*5,4,8],[a-5,b-24-Math.abs(Math.sin(T*4))*5,10,3]])}}
function drawWf(){const w=ev.wf;if(!w)return;if(w.m!==S.map||T>w.u){ev.wf=null;return}lamp_l(w.x,w.y,150);fxOk()?fxDraw('fire',calm?0:Math.floor(T*10)%30,w.x,w.y):foot('lantern',w.x,w.y)}
// وصف الظلام: دايرة نور حولك، وشي يمشي وراك
const px=(c,L)=>{g.fillStyle=c;for(const[a,b,w,h]of L)g.fillRect(Math.round(a),Math.round(b),w,h)};
function ghost(k,x,y,a=1){const s=calm?0:Math.sin(T*2+x*.01)*2;g.save();x=Math.round(x);y=Math.round(y);g.fillStyle={duwais:'#c98a4b',qayla:'#ffb15a',ghoul:'#b8402c',hailan:'#8f8ac0',jinn:'#58c98a'}[k];for(let i=5;i>0;i--){g.globalAlpha=.055*a;g.beginPath();g.ellipse(x,y-36,46*i/5,54*i/5,0,0,7);g.fill()}g.globalAlpha=a;
  if(k==='duwais'){px('#0b0709',[[x-9,y-64,18,16],[x-12,y-50,24,16],[x-14,y-36,28,20],[x-17+s,y-18,34,18]]);px('#1c1216',[[x-7,y-62,3,44],[x+5,y-46,2,40]]);px('#e9b949',[[x-6,y-58,4,3],[x+2,y-58,4,3]]);px('#0b0709',[[x-4,y-58,1,3],[x+4,y-58,1,3]]);px('#c9912f',[[x-13,y-34,2,6],[x+11,y-34,2,6]])}
  else if(k==='qayla'){px('#2a1a12',[[x-9,y-78,4,16],[x+5,y-78,4,16],[x-9,y-64,18,16],[x+7,y-56,10,8],[x-11,y-48,22,24],[x-9,y-24,6,20],[x+3,y-24,6,20],[x-11,y-4,9,4],[x+2,y-4,9,4]]);px('#f0a254',[[x-5,y-59,3,3],[x+3,y-59,3,3]])}
  else if(k==='ghoul'){px('#120c10',[[x-16,y-82,32,20],[x-20,y-90,6,14],[x+14,y-90,6,14],[x-24,y-64,48,12],[x-30,y-54,60,30],[x-24,y-26,48,14],[x-22,y-14,16,14],[x+6,y-14,16,14],[x-36,y-52,8,40],[x+28,y-52,8,40],[x-38,y-14,12,6],[x+26,y-14,12,6]]);px('#e23b22',[[x-11,y-76,7,4],[x+4,y-76,7,4]]);px('#fff1c0',[[x-9,y-75,2,2],[x+6,y-75,2,2],[x-8,y-67,2,3],[x-3,y-67,2,3],[x+2,y-67,2,3],[x+7,y-67,2,3]])}
  else if(k==='hailan'){px('#241c30',[[x-8,y-70,16,14],[x-11,y-56,22,26],[x-14,y-30,28,30]]);px('#d9d2c4',[[x-5,y-66,10,8]]);px('#0b0709',[[x-3,y-63,2,3],[x+2,y-63,2,3]])}
  else if(k==='jinn'){const h=calm?0:Math.abs(Math.sin(T*5+x))*6;px('#1b1220',[[x-6,y-50-h,12,11],[x-9,y-40-h,18,22],[x-10,y-22-h*.6,20,22+Math.round(h*.6)]]);px('#f2c14e',[[x-3,y-46-h,2,2],[x+2,y-46-h,2,2]])}
  g.restore()}
function drawScare(X,Y){const q=ev.sc,h=ev.fg;if(S.fan&&!q&&S.clock>1110&&!S.kid&&mode==='azba')lamp_(S.x+(pl.flip?-16:16),S.y+2,96);
  if(!q&&!h){drawWf();return}const px_=S.x,py=S.y-26,dk=q?q.day?.42:q.ph===2?Math.max(.45,.93-q.t2*.5):.93:h.d??.8,R=q?.k==='find'?92:104,G=g.createRadialGradient(px_,py,R*.35,px_,py,R*1.7);G.addColorStop(0,q?.day?'#7a2a0800':'#07050c00');G.addColorStop(1,q?.day?`rgba(150,58,12,${dk})`:`rgba(7,5,12,${dk})`);
  const it=[];if(q){if(q.k==='back'){const u=Math.sign(q.Y-q.to[1]),gap=150-q.near*70-(3-q.hp)*34;it.push(()=>ghost(q.g,S.x+Math.sin(T*.8)*(calm?0:20),S.y+u*gap+(u<0?0:14),clamp(1.1-gap/190,.25,1)))}
    if(q.k==='still'&&q.g){const a=T*.5,r=130-q.p*40;it.push(()=>ghost(q.g,S.x+Math.cos(a)*r,S.y+Math.sin(a)*r*.55,.8))}
    if(q.k==='find'&&q.g)it.push(()=>{const d=Math.hypot(S.x-q.to[0],S.y-q.to[1]);for(let i=0;i<7;i++){const a=i/7*6.28+(calm?0:T*.4);ghost(q.g,q.to[0]+Math.cos(a)*64,q.to[1]+Math.sin(a)*34,clamp(1-(d-110)/160,0,.9))}})}
  if(h&&h.k)it.push(()=>ghost(h.k,h.x,h.y,h.a??1));g.fillStyle=G;if(q?.k==='back'||q?.k==='still'||h&&!q){g.fillRect(X,Y,VW,VH);for(const f of it)f()}else{for(const f of it)f();g.fillRect(X,Y,VW,VH)}
  if(q?.day&&!calm){g.globalAlpha=.1;g.fillStyle='#ffd9a0';for(let i=0;i<9;i++)g.fillRect(X,Math.round(Y+((i*47+T*22)%VH)),VW,2);g.globalAlpha=1}
  if(q?.k==='eyes'){const o=q.eye?1:0,c=q.g==='ghoul'?'#e23b22':'#f0a254';for(let i=0;i<5;i++){const a=i*1.35+Math.floor(q.t/6),r=118+i*9,x=Math.round(S.x+Math.cos(a)*r),y=Math.round(S.y-26+Math.sin(a)*r*.55);if(o){px(c,[[x-9,y,6,4],[x+3,y,6,4]]);px('#fff1c0',[[x-7,y+1,2,2],[x+5,y+1,2,2]])}else if(Math.sin(T*3+i*2)>.86)px(c,[[x-9,y+1,6,1],[x+3,y+1,6,1]])}}
  if(q?.k==='ward')drawWard(q);drawWf();
  if(q?.to&&q.k!=='find')lamp_(q.to[0],q.to[1],60);
  if(q){for(let i=0;i<3;i++)px(i<q.hp?'#e23b22':'#3a2420',[[S.x-13+i*10,S.y-94,3,3],[S.x-9+i*10,S.y-94,3,3],[S.x-13+i*10,S.y-92,7,3],[S.x-11+i*10,S.y-89,3,2]]);if(q.k==='still'){px('#2b1810',[[S.x-21,S.y+10,42,6]]);px('#9fd8d0',[[S.x-20,S.y+11,Math.round(40*clamp(q.p,0,1)),4]])}}}
function lamp_l(x,y,r){g.save();g.globalCompositeOperation='lighter';g.fillStyle='#ff9a3c';for(let i=8;i>0;i--){g.globalAlpha=.055;g.beginPath();g.ellipse(x,y-10,r*i/8,r*.7*i/8,0,0,7);g.fill()}g.restore()}
function lamp_(x,y,r){lamp_l(x,y,r);foot('lantern',Math.round(x),Math.round(y))}
const seen=async(k,ms=1400,a=.95,dx=74)=>{ev.fg={k,x:S.x+(S.x>WORLD[S.map].w/2?-dx:dx),y:S.y+6,a};Snd.fx('hit',.8);Feel.hit('medium');await wait(ms);fxAdd('poof',ev.fg?.x??S.x,S.y+4);ev.fg=null};
Object.assign(SIDE,{
duwais:{n:'أم الدويس',w:'خروفة',from:khF('duwais'),ch:[
 {h:'يدّوه تشم شي في الهوا وما تتكلم. اسألها',who:'yaddoh',l:'شو تشمين؟',run:async f=>{await say([['yaddoh','سكر الباب. لا، لا تسكره. خلني أسمع.'],['me','تسمعين شو؟'],['yaddoh','كعب. كعب حرمة على الرمل. والرمل ما له صوت.']]);
   await tell('duwais',[['yaddoh','في درب الوقن بالليل، إذا شميت ريحة عود وما شفت حد، لا تلتفت. هاي أم الدويس.'],['yaddoh','حلوة، وريحتها حلوة. وعيونها عيون قطوة. واللي يلتفت لها ينسى درب بيته.']]);f.a=await choice('yaddoh','تصدق بها؟',['خرافة حق اليهال','أصدق كل شي تقولينه']);await say(f.a?[['yaddoh','زين. اللي يصدق يمشي سالم.']]:[['yaddoh','قالها قبلك واحد. وللحين يدورون نعاله.']])}},
 {h:'ريحة عود في درب الوقن الجنوبي، ومحد هناك. شوف الأثر',map:'wagan',l:'شوف',pts:[[690,770,'ريحة عود، ودهن ورد. الهوا واقف، والريحة تمشي.'],[684,900,'أثر ريول على الرمل. وحدة ريل آدمية... والثانية حافر.'],[690,1020,'مشط من فضة. دافي. والشعر اللي فيه أطول من باعي.']],
  run:async f=>{await say([['me','الأثر يروح صوب الجنوب، ويوقف. ما يرد ولا يكمل.'],['me','لازم أيي هني بالليل.']])}},
 {h:'تعال درب الوقن الجنوبي بالليل',map:'wagan',at:[690,1190],night:1,l:'امش',run:async f=>{await say([['me','الدرب كله ظلام. وفي نور واحد بعيد، عند ميلس الوقن.'],['hzr','...تعال...'],['me','يدّوه قالت: لا تلتفت.']]);await scare({k:'back',g:'duwais',snd:'hum',vol:.8,at:[690,1130],to:[690,760]});
   await say([['me','وصلت النور، وشليت فانوس الميلس. بس هي الحين واقفة جدامي.'],['hzr','ليش مستعيل؟']]);await ward({g:'duwais',snd:'hum',vol:.8,f:[640,810]});await say([['me','شبيت النار، وتراجعت لين صارت ظل. أم الدويس ما تقرب صوب الضو.']]);
   await say([['hzr','...اسمك حلو. منو سماك؟'],['me','ما رديت. والريحة وقفت، جنها باب وتسكر.'],['wqn','بسم الله! وين كنت في هالظلام؟ ويهك أصفر.'],['wqn','شميت الريحة؟ تعال شوف. القطوة سحبت هالمدخن من تحت النخلة. فيه عود قديم، وكل ما هب الهوا...'],['me','مدخن فضة. وعليه نقشة سدو أعرفها.']]);f.c=1}},
 {h:'رد المدخن ليدّوه',who:'yaddoh',l:'المدخن',run:async f=>{await say([['yaddoh','مدخني! ضاع مني ليلة عرسي. في نفس الدرب.'],['me','يعني القطوة وريحة العود، وهذي كل السالفة؟'],['yaddoh','هي. قطوة ومدخن.'],['yaddoh','...بس يا وليدي، المدخن من خمسين سنة بارد. منو اللي حط فيه جمر الليلة؟']]);Snd.fx('hum',.7);await seen('duwais',900,.5,120);like('yaddoh',8);await khEnd('duwais',300,'أم الدويس')}}]},
qayla:{n:'حمارة القايلة',w:'خروفة',from:khF('qayla'),ch:[
 {h:'الظهر، وحبّوب مب راقد. يدّوه عندها كلام',who:'yaddoh',l:'القايلة',run:async f=>{await tell('qayla',[['yaddoh','نام القايلة يا وليدي. في شي يدور بين النخل وقت الحر، نصه ريال ونصه حمار.'],['yaddoh','ياخذ اليهال اللي ما ينامون. وبو حارب في الوقن يقول شافه أمس.']]);f.a=await choice('bean','أنا نايم. شوفني، أنا نايم.',['تعال وياي نصيده','ارقد، بروح بروحي']);await say(f.a?[['bean','زين. وإذا أكلك، أبا مكانك عند الضو.']]:[['bean','أيي؟! ريولي نايمة. أنا بس اللي صاحي.']])}},
 {h:'شي يدور في نخل الوقن وقت الظهر',map:'wagan',at:[300,940],noon:1,l:'ادخل النخل',run:async f=>{await say([['me','الحر يرجف فوق الرمل. وكل شي ساكت، حتى الطيور.']]);Snd.fx('bray',.9);await say([['me','هذا مب صوت حمار. وهذا مب صوت ريال.']]);await scare({k:'eyes',g:'qayla',day:1,at:[300,960],to:[120,1210],r:60});await seen('qayla',1300);
   await say([['me','واقف جدامي. راس طويل، وأذون طويلة، وغترة بيضا...'],['me','...وغترة؟'],['me','حمار! وعلى راسه غترة وعقال من حبل الغسيل. ومربوط في رقبته رسن خلفان.']]);hearts(4,S.x,S.y-40)}},
 {h:'خبر خلفان عن حماره',map:'khal',who:'khalfan',l:'حمارك',run:async f=>{await say([['me','حمارك في الوقن، ولابس غترتك.'],['khalfan','حماري؟ حماري مربوط من أمس. هناك، شوفه.'],['me','...والرسن؟'],['khalfan','رسني، هي. ضاع من سنة، في القايلة. طلعت أدوره، وأمي قالت لي: ارجع نام.'],['khalfan','ورجعت. أول مرة في حياتي أسمع كلامها.']]);Snd.fx('bray',.35);await say([['khalfan','سمعت شي؟'],['me','لا.'],['khalfan','ولا أنا.']]);like('khalfan',8);await khEnd('qayla',350,'حمارة القايلة')}}]},
rijl:{n:'البيت المهجور',w:'خروفة',from:khF('rijl'),ch:[
 {h:'اسأل يدّوه عن البيت المهجور في الوقن',who:'yaddoh',l:'البيت',run:async f=>{await tell('rijl',[['yaddoh','البيت المهجور لا تدخله بروحك. إذا سمعت رجل تنسحب على الرمل، اطلع.'],['me','رجل منو؟'],['yaddoh','رجل بدون صاحب. تدور صاحبها في كل بيت فاضي.']])}},
 {h:'دور حوالين البيت المهجور',map:'wagan',l:'شوف',pts:[[860,1180,'خط طويل على الرمل. شي ثقيل انسحب من هني.'],[1140,1190,'أثر خف واحد. وعداله الخط. خف، وخط. خف، وخط.'],[1016,1184,'فانوس يولع داخل. ومحد طلع منه دخان عشا من ثلاثين سنة.']],run:async f=>{await say([['me','شي يتحرك داخل. وسكت يوم وقفت.'],['me','برد الليلة. بالليل يطلع الصوت.']])}},
 {h:'ارجع للبيت المهجور بالليل',map:'wagan',at:[1016,1184],night:1,l:'ادخل',run:async f=>{await say([['me','الفانوس انطفى يوم دخلت. والصوت بدا: خف... سحبة... خف... سحبة.']]);const p=pick([[1200,1080],[780,1000],[1210,1200]]);await scare({k:'find',snd:'drag',vol:1,at:[1016,1186],to:p,r:64});ev.fg={d:.72};
   await say([['me','عيون كبار في الظلام. ونفَس حار على ويهي.'],['me','...بكرة! ريلها ملفوف عليها حبل طويل، وفي آخره خشبة. وكل ما مشت سحبتها.']]);f.c=await choice('me','ترجف وتطالعك. الحبل معقود زين.',['فك الحبل بشويش','غطها بغترتك أول']);Snd.grunt();hearts(8,S.x+20,S.y-40);await say([['me',f.c?'هدت. وحطت راسها على كتفي، وفكيت الحبل عقدة عقدة.':'سبع عقد. وبعد الأخيرة، سوت صوت مثل اللي يقول: أخيراً.'],['me','على رقبتها وسم القوع.']]);ev.fg=null}},
 {h:'رد البكرة لراعي القوع',map:'quaa',who:'quaa',l:'بكرتك',run:async f=>{await say([['quaa','الشقرا! من شهر وأنا أدورها! وين لقيتها؟'],['me','في البيت المهجور. حبل ملفوف على ريلها.'],['quaa','بس أنا ما ربطتها بحبل. هالعقدة مب عقدة حد أعرفه.'],['quaa','سبع عقد. جدّك كان يعقد جذي.'],['quaa','اسمع. في الميدان أنا ضدك. بس من الليلة، إذا ضاع لك شي، القوع كلها تدوره وياك.']]);like('quaa',16);await khEnd('rijl',600,'البيت المهجور')}}]},
ghoul:{n:'الغول',w:'خروفة',from:khF('ghoul'),ch:[
 {h:'يدّوه تسكر الدريشة كل ما ذكرت العين. اسألها ليش',who:'yaddoh',l:'العين',run:async f=>{await tell('ghoul',[['yaddoh','الغول ما ياخذ الشجاع. ياخذ اللي يصيح. شل سراجك وامش.'],['yaddoh','يقلد الصوت. مرة أمك، ومرة ياهل ضايع. روح اسأل حارس الحصن.']])}},
 {h:'اسأل حارس الحصن في العين عن الصوت',map:'ain',who:'hisn',l:'الصوت',run:async f=>{await say([['hisn','تسمعه بعد إنت؟ كل ليلة. ياهل يصيح في الواحة.'],['hisn','رحت أدوره ثلاث مرات. كل ما قربت، صار الصوت وراي.'],['hisn','والنخل... النخل يطالعني.']]);f.a=await choice('hisn','بتروح؟ خذ سراجي. ولا تركض يوم تشوف العيون.',['بروح الحين','وإذا كان الغول؟']);if(f.a)await say([['hisn','إذا كان الغول، قول له إن الحصن بعده واقف.']])}},
 {h:'ادخل واحة العين بالليل',map:'ain',at:[330,460],night:1,l:'ادخل',run:async f=>{await say([['yahl','...أبا أمي...'],['me','الصوت من الصوب الثاني. أمشي. ما أركض.']]);await scare({k:'eyes',g:'ghoul',at:[330,560],to:[760,590],r:60});await say([['me','العيون نزلت من النخل، وصارت عيون وحدة. شي طويل يمشي صوبي.'],['me','الحارس قال: لا تركض. وأنا بإيدي سراجه.']]);await ward({g:'ghoul',n:4,v:38});await say([['me','النار علت، والشي راح بين النخل بدون صوت.']]);
   await say([['yahl','إنت آدمي؟'],['me','هي، آدمي. وإنت شو تسوي هني؟'],['yahl','ضعت من سوق البوش. وفي عيون وايد في النخل.'],['me','رفعت السراج. بوم. النخل كله بوم، يطالعنا.']]);f.c=await choice('yahl','تعبت من المشي.',['شله على كتفك','امسك إيده']);await say([['me',f.c?'مشينا والسراج بيننا. وإيده صغيرة وباردة.':'نام قبل ما نوصل باب الحصن.']])}},
 {h:'ود الياهل لأهله عند حارس الحصن',map:'ain',who:'hisn',wait:0,l:'لقيته',run:async f=>{await say([['hisn','ولد الدلّال! أبوه قلب العين كلها عليه!'],['yahl','كنت بخير. كان في واحد ماسك إيدي طول الليل.'],['me','هذا أنا.'],['yahl','لا. قبلك. كان أطول من النخلة. وما كان يتكلم.'],['hisn','...'],['yahl','قال لي بإيده: اصبر، بيي واحد ومعاه نور.']]);Snd.fx('hit',.4);like('hisn',14);like('dlal',12);await khEnd('ghoul',700,'الغول')}}]},
hailan:{n:'زايرة الليل',w:'خروفة',from:khF('hailan'),ch:[
 {h:'يدّوه حطت كوب ماي عند الباب. اسألها حق منو',who:'yaddoh',l:'حق منو؟',run:async f=>{await tell('hailan',[['yaddoh','إذا طقت الباب حرمة، وطلبت ماي وما شربته، لا تسألها عن اسمها.'],['me','وإذا سألتها؟'],['yaddoh','بتقول لك. وعقبها ما بتروح.']])}},
 {h:'الليلة خلك قريب من يدّوه، وتريا',who:'yaddoh',night:1,l:'تريا الليل',run:async f=>{const d=await fade('نص الليل',900);S.clock=Math.max(S.clock,1230);ev.fg={d:.7};await d();await wait(500);Snd.fx('knock',1);await wait(1900);await say([['me','ثلاث دقات. بطيئة. والكلب ما نبح.']]);Snd.loop('hum',.5);ev.fg={k:'hailan',x:S.x+80,y:S.y+6,d:.7};await say([['hzr','عطشانة. ممكن ماي؟'],['me','عطيتها الكوب. خذته بإيدين باردة، ووقفت.']]);
   f.a=await choice('hzr','بيتكم حلو. ريحته ريحة قهوة.',['منو إنتي؟','اسكت، ونزل عينك']);if(f.a){await say([['me','نزلت عيني. وعديت دقات قلبي.']]);await scare({k:'still',len:9,snd:'hum',vol:.8,g:'hailan',say:[[1.5,{x:'«ما بتسألني عن اسمي؟»'}],[4.5,{x:'«كلهم يسألون...»'}],[7,{x:'«زين. ربوك زين.»'}]]})}else{await say([['hzr','اسمي؟ من زمان محد سألني عن اسمي.'],['yaddoh','لا تجاوبين! الماي وصلج، والدرب جدامج!'],['hzr','...ريحة القهوة نفسها. ما تغيرتي.']]);await wait(300);Snd.fx('hit',.7)}ev.fg=null;Snd.unloop();await say([['me','رفعت عيني. الباب مفتوح، ومحد هناك.']])}},
 {h:'شوف الكوب اللي عند الباب. اسأل يدّوه',who:'yaddoh',l:'الكوب',run:async f=>{await say([['me','الكوب فل. ما نقص منه قطرة. وتحته قطعة سدو صغيرة، أحمر على أسود.'],['yaddoh','عطني أشوف.'],['yaddoh','...هالغرزة ما يعرفها إلا أنا، ورفيجة لي. كنا نسدي سوا عند الطوي.'],['me','وينها الحين؟'],['yaddoh','مشت صوب البحر يوم كان عمرنا عشر. قالت: بييج يوم أعطش.'],['yaddoh','باجر حط كوبين.']]);free('rug',1);like('yaddoh',10);await khEnd('hailan',400,'زايرة الليل')}}]},
darya:{n:'صوت البير',w:'خروفة',from:khF('darya'),ch:[
 {h:'يدّوه تسمع شي من صوب البر. اسألها',who:'yaddoh',l:'شو تسمعين؟',run:async f=>{await tell('darya',[['yaddoh','أهل البحر يسمعون صوت يستنجد من الموي. واللي يعرف، ما يرد عليه.'],['me','بس احنا بعيد عن البحر.'],['yaddoh','الماي كله واحد يا وليدي. الطوي والبحر يسولفون تحت الأرض.']])}},
 {h:'اسمع عند الطوي في البر',map:'barr',l:'اسمع',pts:[[700,540,'حطيت أذني على الحجر. ماي يتحرك... والطوي ما فيه ريح.'],[640,560,'على الرمل قشر محار. في نص البر.']],run:async f=>{await say([['hzr','...يا هل البر...'],['me','الصوت طلع من تحت. واضح.']])}},
 {h:'ارجع للطوي بالليل',map:'barr',at:[700,550],night:1,l:'اسمع',run:async f=>{await say([['hzr','يا هل البر! الحبل! عطوني الحبل!'],['me','يدي على الحبل. ويدّوه تقول: لا ترد.']]);await scare({k:'still',len:13,at:[700,560],snd:'night',vol:.9,say:[[1.5,{x:'«الماي بارد! ساعدوني!»'}],[4.5,{x:'«أعرفك... أعرف اسمك.»'}],[7.5,{x:'«يدّوه؟ هذي إنتي؟»'}],[10.5,{x:'«...سلموا عليها.»'}]]});
   await say([['me','سكت الصوت. والماي سكت.'],['me','الحين بس سحبت الدلو. فيه قوقعة كبيرة، ملفوفة بخيط سدو.']]);f.c=await choice('me','القوقعة دافية.',['حطها على أذنك','شلها ليدّوه']);if(!f.c)await say([['me','سمعت بحر. وفي البحر، ريال يضحك.']])}},
 {h:'عط يدّوه القوقعة',who:'yaddoh',l:'القوقعة',run:async f=>{await say([['yaddoh','...'],['yaddoh','هذا الخيط أنا ربطته. على إيد خوي، يوم طلع البحر.'],['me','حطتها على أذنها، وغمضت عيونها. وضحكت وهي تصيح.'],['yaddoh','يقول إن الماي هناك حلو.'],['yaddoh','زين إنك ما رديت عليه. لو رديت، بيتم ينادي. الحين ارتاح.']]);hearts(10,S.x,S.y-40);like('yaddoh',14);await khEnd('darya',500,'صوت البير')}}]},
jinn:{n:'عرس الجن',w:'خروفة',from:khF('jinn'),ch:[
 {h:'آخر خروفة عند يدّوه. وصوتها واطي',who:'yaddoh',l:'الخروفة',run:async f=>{await tell('jinn',[['yaddoh','إذا سمعت طبول في البر بالليل، والناس كلهم راقدين، لا تقرب. الجن عندهم عرس.'],['yaddoh','واللي ياكل من أكلهم، يتم عندهم. واللي يرقص، ينسى كم مر عليه.'],['me','وجدّي؟ مر عليهم؟'],['yaddoh','جدّك رد البيت الفير وعلى ثوبه زعفران. وما قال ولا كلمة سبع أيام.']])}},
 {h:'طبول في البر بالليل. اتبعها',map:'barr',at:[640,560],night:1,l:'اسمع الطبول',run:async f=>{await say([['me','طبول. وتصفيق. ومحد في البر إلا أنا.']]);await scare({k:'find',g:'jinn',snd:'drums',vol:1,at:[640,580],to:pick([[1040,820],[260,760],[980,300]]),r:78});ev.fg={d:.55};Snd.loop('drums',.9);
   await say([['me','نار خضرا، وناس تدور حولها. ظلالهم أطول منهم.'],['hzr','ضيف! الضيف وصل! يلس، يلس!'],['hzr','كل. اشرب. ارقص. الليل طويل.']]);f.a=await choice('hzr','صينية زعفران ورطب، والبخار طالع منها بدون نار.',['ما قصرتوا، شبعان','آخذ تمرة وحدة']);f.b=await choice('hzr','أجل قوم ارقص! جدّك رقص.',['أبارك لكم وأمشي','بيلس وأسمع بس']);
   await say([...(f.a?[['me','التمرة في إيدي. ما كلتها. حطيتها في مخباي.'],['hzr','...ذكي. مثل جدّه.']]:[['hzr','شبعان؟ جدّك قال نفس الكلمة. وضحكنا وايد.']]),['hzr',f.b?'الضيف اللي يسمع أحسن من اللي يسولف.':'مبارك وصلت. سلم على اللي عطتنا الزعفران.'],['hzr','بس واحد منا ما يبا الضيف يروح. دير بالك على دربك.']]);await ward({g:'jinn',n:4,v:44,snd:'drums'});ev.fg={d:.55};await say([['me','رجع لهم وهو يضحك. جنه كان يجربني.'],['me','صاح ديج من بعيد. وانطفت النار، جن حد غطاها بإيده.']]);Snd.unloop();S.clock=1290;const d=await fade('الفير',900);ev.fg=null;await d();await say([['me','محد. بس في الرمل دايرة خفوف وحوافر. وصرة صغيرة فيها زعفران.']])}},
 {h:'خبر يدّوه عن العرس',who:'yaddoh',l:'الزعفران',run:async f=>{await say([['me','يقولون: سلم على اللي عطتنا الزعفران.'],['yaddoh','...'],['yaddoh','كنت بنت عشر. سمعت طبول، ورحت بصرة زعفران. قلت: ما يصير نروح عرس وإيدنا فاضية.'],['me','رحتي؟!'],['yaddoh','ويلست، وسمعت، ورديت. ومن يومها ما أخاف من شي.'],['yaddoh','وللحين يعزموني كل سنة. بس ريولي ما توصل.']]);inv({honey:2,date:3});like('yaddoh',16);await khEnd('jinn',800,'عرس الجن')}}]}});
sKeys.push(...KH);
Object.assign(TALK.yaddoh.l,TALK.yaddoh.l.concat([[()=>khN()>0&&khN()<KH.length,'بعد في خراريف ما قلتها. بس لا تسأل عنها في النهار.'],[()=>khN()===KH.length,'كل ليلة أشوف فانوسي يمشي في البر. وأقول: هذا وليدي.']]));
// صفحة الخراريف في القايمة
function khBook(){const m=modal(`<div class="sheet"><h2>خراريف يدّوه</h2><p>${S.kid?'تفتح يوم تكبر':'كل خروفة تعيشها، تنفتح اللي بعدها. خلصت '+khN()+' من '+KH.length+'.'}</p><div class="cards kh">${KH.map((k,i)=>{const d=khD(k),o=!d&&sOpen(k),t=sT(k);return`<button class="card ${d?'done':o?'sel':'lock'}" data-k="${k}"><canvas width="70" height="84"></canvas><b>${d||o?SIDE[k].n:'؟؟؟'}</b><small>${d?'اسمعها مرة ثانية':o?t.h:'بعدها'}</small></button>`}).join('')}</div>${S.fan?'<p class="tick">معاك فانوس يدّوه. ينور دربك كل ليل.</p>':''}<button class="go" id="kx">زين</button></div>`);
  const G={duwais:'duwais',qayla:'qayla',rijl:'rijl',ghoul:'ghoul',hailan:'hailan',darya:'darya',jinn:'jinn'};m.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,c=b.querySelector('canvas');if(khD(k)||sOpen(k))khPic(c.getContext('2d'),G[k]);tapOn(b,()=>{if(khD(k)){Snd.fx(k,1);return}if(sOpen(k)){S.fol='ss:'+k;closeModal();hud();save();toast(sT(k).h,2600)}else Snd.bad()})});tapOn($('kx'),closeModal)}
function khPic(x,k){const P=(c,L)=>{x.fillStyle=c;for(const q of L)x.fillRect(...q)};P('#0d0a14',[[0,0,70,84]]);P('#e8dcb8',[[50,8,10,10]]);P('#0d0a14',[[47,6,9,9]]);P('#241a22',[[0,66,70,18]]);
  if(k==='duwais'){P('#000',[[26,20,18,16],[23,34,24,16],[20,50,30,26]]);P('#e9b949',[[29,26,4,3],[37,26,4,3]])}else if(k==='qayla'){P('#0d0a14',[[0,0,70,84]]);P('#b9632a',[[0,0,70,66]]);P('#2a1a12',[[26,14,4,16],[38,14,4,16],[26,28,16,16],[24,44,20,22],[26,64,5,12],[38,64,5,12]]);P('#f0a254',[[29,33,3,3],[36,33,3,3]])}
  else if(k==='rijl'){P('#4a3a30',[[12,36,46,34]]);P('#000',[[29,48,12,22],[17,44,8,9],[45,44,8,9]]);P('#ff9a3c',[[33,56,4,6]])}else if(k==='ghoul'){P('#060409',[[14,24,42,46],[8,40,8,28],[54,40,8,28]]);P('#e23b22',[[24,36,7,5],[40,36,7,5]])}
  else if(k==='hailan'){P('#5a3a24',[[18,14,34,60]]);P('#000',[[22,18,26,56]]);P('#241c30',[[27,28,16,14],[24,42,22,32]]);P('#d9d2c4',[[30,32,10,7]])}else if(k==='darya'){P('#8a7a68',[[18,52,34,20]]);P('#06222a',[[22,48,26,10]]);P('#9fd8d0',[[28,51,5,2],[37,53,6,2]]);P('#5a3a24',[[18,24,4,30],[48,24,4,30],[16,20,38,5]])}
  else{for(const[a,b]of[[12,44],[28,38],[44,40],[56,50]])P('#1b1220',[[a,b,9,9],[a-2,b+9,13,20]]);P('#58c98a',[[31,56,8,14],[33,50,4,6]]);for(const[a,b]of[[15,47],[31,41],[47,43]])P('#f2c14e',[[a,b,2,2],[a+4,b,2,2]])}}
tapOn($('bKh'),()=>{menuOpen(false);khBook()});
// راكب مطيتك: قاعد على الشداد، والرسن في إيده لين راسها
function rideDraw(x,y,f,mv,k){const n=`c_${S.coat}_`+(mv?'w'+k:Math.sin(T*1.1)>.35?'stand2':'stand'),X=Math.round(x-70.5),Y=Math.round(y-108),b=mv?[0,1,0,-1][k%4]:0,bl=T%3.7<.13;
  g.save();if(f){g.translate(X+141,0);g.scale(-1,1)}else g.translate(X,0);mySpr(n,0,Y);
  const h=Y+(mv?[21,23,21,19][k%4]:19),hx=113,rx=73,ry=Y+16+b;g.fillStyle='#5a3320';for(let i=0;i<=20;i++){const t=i/20;g.fillRect(Math.round(rx+(hx-rx)*t),Math.round(ry+(h-ry)*t+Math.sin(t*3.14)*7),2,1)}
  g.drawImage(kRid(),bl?141:0,0,141,160,0,Y-48+b,141,160);g.restore()}

TALK.wkr={bark:[[0,'السلام عليكم!'],[0,'شحالك يا راعي البوش؟'],[0,'الجو اليوم زين حق الركض.'],[c=>c.l===1,'مبروك الفوز!'],[0,'منو بيفوز هالدورة؟ أنا أقول إنت.'],[c=>c.h>1080,'تأخر الوقت، اقلط عندنا.']]};
// ---------- حياة المكان: فراش في الواحة، وداب يمر في الرمل، وأضواء الليل، ونافورة السوق
const NAT=[],NAW={butter:['waha','ain','khal'],snake:['barr','quaa','karin','old'],wisp:['barr','old']},FNT={quaa:[378,1322],ain:[690,650]};let natT=0;
const fr_=(k,o=0)=>{const a=FX[k],n=a.c.length/2;return Math.floor((T+o)*a.fps)%n},isNt=()=>S.clock>1120||S.clock<320;
for(const m in FNT)WORLD[m].solid.push([FNT[m][0]-36,FNT[m][1]-20,72,18]);
const lvUp=()=>{fxAdd('star',S.x,S.y-74,{l:2,r:26});fxAdd('pick',S.x,S.y+6)};
function stepNat(dt){if(NAT.m!==S.map){NAT.length=0;NAT.m=S.map;natT=.5}if(calm)return;
  if((natT-=dt)<0){natT=5+Math.random()*7;const nt=isNt(),k=!nt&&!isWet()&&NAW.butter.includes(S.map)?'fly':!nt&&NAW.snake.includes(S.map)&&Math.random()<.45?'snake':nt&&NAW.wisp.includes(S.map)?'wisp':'';
    if(k&&NAT.length<4&&!(k==='snake'&&S.map==='quaa'&&S.y>900)){const f=Math.random()<.5;NAT.push({k,x:k==='snake'?(f?view.x+VW+70:view.x-70):view.x+Math.random()*VW,y:view.y+VH*(.35+Math.random()*.55),f,o:Math.random()*9,t:0,l:k==='snake'?40:14})}}
  for(let i=NAT.length;i--;){const n=NAT[i];n.t+=dt;const d=Math.hypot(n.x-S.x,n.y-S.y);if(n.k==='snake')n.x+=(n.f?-1:1)*(d<110?92:34)*dt;else if(n.k==='fly'){n.x+=Math.sin(n.t*.7+n.o)*16*dt;n.y+=Math.cos(n.t*.5+n.o)*10*dt}else if(d<120){n.l=Math.min(n.l,n.t+.5)}
    if(n.t>n.l||n.x<view.x-160||n.x>view.x+VW+160)NAT.splice(i,1)}}
function drawNat(D){if(!fxS2())return;const at=FNT[S.map];if(at)D.push([at[1],()=>fxDraw('fount',calm?0:fr_('fount'),at[0],at[1])]);
  if(S.map==='maghas'&&isNt())for(const c of S.fm?.dec||[])if(c.n==='lites'||c.n==='rfan')D.push([2000,()=>{g.save();g.globalCompositeOperation='lighter';const f=c.n==='rfan';for(let i=f?15:6;i<120;i+=f?30:12){const x=c.x-60+i,y=c.y-(f?52:66)+Math.sin(i/120*3.14)*16,r=(f?17:11)+Math.sin(T*2+i)*1.5;g.fillStyle='#ffb8501c';for(const k of[1,.65,.35]){g.beginPath();g.arc(x,y,r*k,0,7);g.fill()}}g.restore()}]);
  if(S.map==='wagan'&&isNt()&&!calm&&!ev.sc)D.push([2000,()=>{fxDraw('bat',fr_('bat'),1010+Math.sin(T*.6)*120,1010+Math.sin(T*.9)*24);fxDraw('bat',fr_('bat',1.3),1040+Math.cos(T*.5)*150,1040+Math.sin(T*.7)*30)}]);
  if(ev.sc?.g==='jinn'&&ev.sc.to)for(let i=0;i<4;i++){const a=i*1.57+.8,[x,y]=ev.sc.to;D.push([y+Math.sin(a)*50,()=>fxDraw('ghost',calm?0:fr_('ghost',i),x+Math.cos(a)*104,y+Math.sin(a)*50)])}
  for(const n of NAT)D.push([n.k==='snake'?n.y:2000,()=>{g.globalAlpha=clamp(Math.min(n.t*2,(n.l-n.t)*2),0,1);if(n.f&&n.k==='snake'){g.save();g.translate(Math.round(n.x)*2,0);g.scale(-1,1);fxDraw('snake',fr_('snake',n.o),n.x,n.y);g.restore()}else fxDraw(n.k,fr_(n.k,n.o),n.x,n.y);g.globalAlpha=1}])}
// السباق: حلقة ذهب يوم تزقر صح، وغبار الانطلاق، وألعاب نارية فوق خط النهاية
function raceFx(top,sx,lane){if(calm||!fxS2())return;const q=race.me,x=sx(q.p),y=top+46+q.lane*lane,i=Math.floor((T-(rs.pk??-9))*FX.pick.fps*1.5);if(i>=0&&i<FX.pick.c.length/2)fxDraw('pick',i,x-18,y+2);
  if(rs.go&&rs.g0==null)rs.g0=T;const j=Math.floor((T-(rs.g0??1e9))*FX.land.fps);if(j>=0&&j<FX.land.c.length/2)for(const o of race.run)fxDraw('land',j,sx(o.p)-24,top+46+o.lane*lane);
  if(RT.len-race.run.reduce((a,b)=>Math.max(a,b.p),0)<70&&(race.kind!=='week'||race.duel)){for(const[a,o]of[[.3,0],[.62,.9],[.84,1.7]]){const k=Math.floor(((T+o)%2.6)*FX.fwork.fps);if(k<FX.fwork.c.length/2)fxDraw('fwork',k,VW*a,Math.max(70,top*.45))}}}

// ---------- دكان الكشخة: خطام وشداد وجلال لذلولك، وزينة لعزبتك. زينة بس: لا سرعة ولا فوز
// كل غرض له مفتاح وسعر بفلوس اللعبة. النوع: h خطام، c شداد، b جلال، d زينة للعزبة
const KIT={
  h0:['h','الخطام الأحمر',0],h1:['h','خطام فيروزي',120,'#3fa39a'],h2:['h','خطام أبيض',120,'#f3ead8'],h3:['h','خطام ذهبي',250,'#e9b43c'],
  c0:['c','شداد الشعار',0],c1:['c','شداد مخطط',300,'st','#b3402c','#f0dfc2'],c2:['c','شداد الموج',450,'zz','#2f7f79','#f3e6cd'],c3:['c','شداد النجوم',600,'dt','#27365f','#f0c65a'],
  b0:['b','بدون جلال',0],b1:['b','جلال صوف',400,'pl','#efe4cf','#a83c28'],b2:['b','جلال المعينات',750,'di','#33211a','#f0dfc2'],b3:['b','جلال مخمل',950,'pl','#6d1f33','#e9b43c'],
  lites:['d','ليتات',200],bdal:['d','دلة كبيرة',350],bsh:['d','بيت شعر صغير',600],
  cN:['c','شداد اليوم الوطني',350,'uae','#1f7a45','#f6f1e6','nat'],rfan:['d','فوانيس رمضان',300,0,0,0,'ram'],bE:['b','جلال العيد',500,'di','#1f5a52','#f0c65a','eid'],
  hS:['h','خطام سدو دون',0,'#a4502c',0,0,'sd'],cS:['c','شداد سدو دون',0,'di','#5a3422','#f0dfc2','sd'],sdal:['d','دلة سدو دون',0,0,0,0,'sd'],sdkiosk:['d','كشك سدو دون',0,0,0,0,'sd']},
 KTAB=[['c','شداد',['c0','c1','c2','c3']],['h','خطام',['h0','h1','h2','h3']],['b','جلال',['b0','b1','b2','b3']],['d','العزبة',['lites','bdal','bsh']],['s','الموسم',['cN','rfan','bE']],['g','سدو دون',['cS','hS','sdal','sdkiosk']]];
Object.assign(DECOR,{lites:['ليتات',{},0,1],bdal:['دلة كبيرة',{},30,1],bsh:['بيت شعر صغير',{},84,1],rfan:['فوانيس رمضان',{},0,1],sdal:['دلة سدو دون',{},30,1],sdkiosk:['كشك سدو دون',{},88,1]});
Object.assign(WHO,{kash:['راعي الكشخة','p_kash']});
const kitS=()=>S.kit||(S.kit={own:[],h:'h0',c:'c0',b:'b0'}),kOwn=k=>!KIT[k][2]&&KIT[k][6]!=='sd'||kitS().own.includes(k);
// المواسم بالتاريخ الصدقي: اليوم الوطني، ورمضان، والعيد
const hijM=d=>{try{return+new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{month:'numeric'}).format(d)}catch(e){return 0}};
const SEAS={nat:['يفتح في نوفمبر',d=>d.getMonth()===10&&d.getDate()>14||d.getMonth()===11&&d.getDate()<11],ram:['يفتح في رمضان',d=>[8,9].includes(hijM(d))],eid:['يفتح في العيد',d=>[10,12].includes(hijM(d))]};
const kOpen=k=>{const s=SEAS[KIT[k][6]];return!s||s[1](new Date)};
// قالب القماش من مطية وحدة، عشان المطية الحمرا ما ينصبغ جسمها
const kMk={};
function kMask(n){const r=n.replace(/^([cr])_[a-z0-9]+_/,'$1_soghan_');if(kMk[r])return kMk[r];const a=ATLAS[r],W=a[2],H=a[3],c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img.atlas,...a,0,0,W,H);const d=x.getImageData(0,0,W,H).data,M=new Uint8Array(W*H),L=new Uint8Array(W*H);let l=W,q=0,t=H,b=0;
  for(let i=0;i<M.length;i++){const j=i*4,R=d[j],G=d[j+1],B=d[j+2],px=i%W,py=i/W|0;L[i]=R*.3+G*.59+B*.11;if(d[j+3]&&R>90&&R>G*2.05){if(px>W*.62)M[i]=2;else if(px>W*.22&&py<H*.62){M[i]=1;l=Math.min(l,px);q=Math.max(q,px);t=Math.min(t,py);b=Math.max(b,py)}}}
  for(let i=0;i<M.length;i++)if(!M[i]&&d[i*4+3]){const j=i*4,px=i%W,py=i/W|0;if(px>=l-11&&px<=q+15&&py>=t&&py<=b+5&&d[j]>120&&d[j]>d[j+2]*1.5&&d[j]<d[j+1]*2)M[i]=3}
  return kMk[r]={M,L,W,H,l,q,t,b}}
const hx3=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const kPat=(k,u,v,h)=>{const[, , ,t,a,b]=KIT[k],m=Math.abs((u&7)-4)+Math.abs((v&7)-4);
  return t==='st'?(u>>2)%2?a:b:t==='zz'?(v+Math.abs((u&7)-4))%7<2?b:a:t==='dt'?(u%7===2&&v%8===3||u%7===5&&v%8===7)?b:a:t==='di'?m<2?b:m===4?b:a:t==='uae'?v<h*.36?a:v<h*.7?b:'#2b2320':a};
function kPaint(x,n,K,cloth=1){const{M,L,W,H,l,t,b}=kMask(n),I=x.getImageData(0,0,W,H),d=I.data,set=(i,c,s)=>{const C=hx3(c);for(let j=0;j<3;j++)d[i*4+j]=Math.min(255,C[j]*s)};
  for(let i=0;i<M.length;i++){const m=M[i];if(!m)continue;const px=i%W,py=i/W|0;
    if(m===2){if(K.h!=='h0')set(i,KIT[K.h][3],.75+L[i]/255*.6)}
    else if(m===1){if(cloth&&K.c!=='c0')set(i,kPat(K.c,px-l,py-t,b-t),.55+L[i]/255*1.25)}
    else if(K.b!=='b0'){const e=M[i+W]!==3&&M[i+W]!==1||M[i+2*W]!==3&&M[i+2*W]!==1;set(i,e&&py>t+14?KIT[K.b][5]:kPat(K.b,px,py-t,b-t),.5+L[i]/255*.78)}}
  x.putImageData(I,0,0)}
const kC={k:'',c:{}},kPl=K=>K.h==='h0'&&K.c==='c0'&&K.b==='b0',kOn=()=>!!S.kit&&!kPl(S.kit);
// الشداد تحت الراكب مرسوم وياه، فنلونه بنفس القطعة
const kR={k:'',c:null};
function kRid(){const k=S.kit?.c;if(!k||k==='c0')return img.rider;if(kR.k===k)return kR.c;const A=img.rider,W=A.width,H=A.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(A,0,0);const I=x.getImageData(0,0,W,H),d=I.data,red=i=>d[i+3]&&d[i]>90&&d[i]>d[i+1]*2.05&&i>W*248;let t=H,b=0;for(let i=0;i<d.length;i+=4)if(red(i)){const y=i/4/W|0;t=Math.min(t,y);b=Math.max(b,y)}
  for(let i=0;i<d.length;i+=4){const px=i/4%W%141,py=i/4/W|0;if(!red(i))continue;const C=hx3(kPat(k,px,py-t,b-t)),l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;for(let j=0;j<3;j++)d[i+j]=Math.min(255,C[j]*(.55+l*1.25))}
  x.putImageData(I,0,0);kR.k=k;return kR.c=c}
function kPic(n,K=kitS()){const q=JSON.stringify([K.h,K.c,K.b]);if(kC.k!==q){kC.k=q;kC.c={}}
  return kC.c[n]||(kC.c[n]=(()=>{const a=ATLAS[n],c=document.createElement('canvas');c.width=a[2];c.height=a[3];const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img.atlas,...a,0,0,a[2],a[3]);kPaint(x,n,K);return c})())}
// ذلولك بكشختها: نفس spr و foot، بس تلبس اللي اخترته
function mySpr(n,x,y,f){if(!kOn()||!ATLAS[n])return spr(n,x,y,f);const c=kPic(n);x=Math.round(x);y=Math.round(y);if(f){g.save();g.translate(x+c.width,y);g.scale(-1,1);g.drawImage(c,0,0);g.restore()}else g.drawImage(c,x,y)}
const myFoot=(n,x,b,f)=>mySpr(n,x-ATLAS[n][2]/2,b-ATLAS[n][3],f);
// رسم زينة الدكان: ليتات على عمودين، ودلة كبيرة، وبيت شعر صغير، وفوانيس رمضان
function mkKash(){const A=img.atlas,T0=ATLAS.tent,DL=ATLAS.dallah,tw=Math.round(T0[2]*.62),th=Math.round(T0[3]*.62),dw=DL[2]*2,dh=DL[3]*2,H=Math.max(th,dh+14,84)+2,c=document.createElement('canvas');c.width=A.width;c.height=A.height+H+2;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(A,0,0);const Y=A.height+1;let X=0;
  const r=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(X+a,Y+b,w,h)},ink='#2b1810',put=(n,w,h)=>{ATLAS[n]=[X,Y,w,h];X+=w+2};
  const line=(fan)=>{const w=132,h=80;for(const a of[2,w-7]){r(ink,a,6,5,h-6);r('#8a5a36',a+1,7,3,h-8);r('#b98452',a+1,7,1,h-8);r(ink,a-2,h-3,9,3)}
    for(let i=0;i<=w-12;i++){const t=i/(w-12),y=8+Math.sin(t*3.1416)*16|0;r(ink,5+i,y,1,2);if(!fan&&i%12===6){const q=['#ffd873','#f3ead8','#e58a4a'][(i/12|0)%3];r(ink,3+i,y+2,6,7);r(q,4+i,y+3,4,5);r('#fffbe8',4+i,y+3,2,2)}
      if(fan&&i%30===15){const q=['#2f8f8a','#b3402c','#e0a63a','#2f8f8a'][(i/30|0)%4],a=i-1;r(ink,a+4,y+2,4,3);r(ink,a,y+5,12,16);r('#e9b43c',a+1,y+6,10,2);r(q,a+1,y+8,10,9);r('#ffe9a8',a+4,y+9,4,7);r('#fffbe8',a+5,y+11,2,3);r('#e9b43c',a+1,y+17,10,3);r(ink,a+4,y+21,4,2)}}
    return[w,h]};
  put('lites',...line());put('rfan',...line(1));
  const pot=(sd)=>{const h=dh+12;x.drawImage(A,...DL,X+4,Y,dw,dh);r(ink,0,dh-2,dw+8,14);r(sd?'#5a3422':'#d8c3a0',1,dh-1,dw+6,12);r(sd?'#7a4a2e':'#efe0c2',1,dh-1,dw+6,2);for(let i=0;i<(dw+2)/8-1;i++){const a=4+i*8;r(sd?'#f0dfc2':'#a83c28',a+1,dh+3,3,1);r(sd?'#f0dfc2':'#a83c28',a,dh+4,5,2);r(sd?'#f0dfc2':'#a83c28',a+1,dh+6,3,1)}return[dw+8,h]};
  put('bdal',...pot());put('sdal',...pot(1));
  x.drawImage(A,...T0,X,Y,tw,th);put('bsh',tw,th);img.atlas=c}
const dPic=(c,k)=>{const a=ATLAS[k],x=c.getContext('2d'),z=Math.max(a[2],a[3]);c.width=c.height=z;x.imageSmoothingEnabled=false;x.drawImage(img.atlas,...a,(z-a[2])/2|0,z-a[3],a[2],a[3])};
// صورة القطعة: قص من ذلولك وهي ملبوسة
function kIcon(c,k){const s=KIT[k][0];if(s==='d')return dPic(c,k);const K={h:'h0',c:'c0',b:'b0',[s]:k},n=`c_${S.coat||'soghan'}_stand`,a=ATLAS[n],t=document.createElement('canvas');t.width=a[2];t.height=a[3];const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(img.atlas,...a,0,0,a[2],a[3]);kPaint(x,n,K);const[X,Y,w]=s==='h'?[92,2,36]:[26,14,50],q=c.getContext('2d');c.width=c.height=w;q.drawImage(t,X,Y,w,w,0,0,w,w)}
function kashSh(tab='c'){const K=kitS(),try_={h:K.h,c:K.c,b:K.b};let sel='';
  const m=modal(`<div class="sheet kaS"><h2>دكان الكشخة</h2><div class="emw"><div class="emp"><canvas id="kP" width="141" height="112"></canvas><p class="cash">فلوسك: <b id="kM"></b></p><button class="go" id="kB"></button><button class="go sec" id="kx">ارجع</button></div><div><div class="kt">${KTAB.map(t=>`<button class="card" data-t="${t[0]}">${t[1]}</button>`).join('')}</div><p id="kI"></p><div class="goods" id="kG"></div></div></div></div>`);
  const slot=k=>KIT[k][0],on=k=>slot(k)!=='d'&&K[slot(k)]===k,set=(id,t)=>{const e=$(id);e.textContent=LNG.code==='ar'?gxA(t):LNG.g(t,gxA(t))};
  const btn=()=>{const b=$('kB'),k=sel;b.disabled=!k||on(k)||!kOwn(k)&&!kOpen(k);set('kB',!k?'اختار قطعة':!kOwn(k)?!kOpen(k)?SEAS[KIT[k][6]][0]:KIT[k][2]?`اشترها بـ${KIT[k][2]} د`:'خذها هدية':slot(k)==='d'?KIT[k][2]?`اشتر بعد وحدة بـ${KIT[k][2]} د`:'عندك':on(k)?'ملبوسة':'لبّس القطعة');if(k&&slot(k)==='d'&&!KIT[k][2]&&kOwn(k))b.disabled=true;$('kM').textContent=S.money+' د'};
  const pic=()=>{const c=$('kP');if(!c)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#d8a970';x.fillRect(0,0,141,112);x.fillStyle='#c08f58';x.fillRect(0,96,141,16);if(sel&&slot(sel)==='d'){const a=ATLAS[sel],z=Math.min(1,134/a[2],104/a[3]);x.drawImage(img.atlas,...a,(141-a[2]*z)/2|0,108-a[3]*z|0,a[2]*z|0,a[3]*z|0);return}
    const n=`c_${S.coat||'soghan'}_stand`,t=document.createElement('canvas'),a=ATLAS[n];t.width=141;t.height=108;const q=t.getContext('2d',{willReadFrequently:true});q.drawImage(img.atlas,...a,0,0,141,108);kPaint(q,n,try_);x.drawImage(t,0,3)};
  const NOTE={d:'تشتريها وتحطها في عزبتك من «زيّن عزبتك».',s:'أغراض تفتح في وقتها، واللي تاخذه يتم عندك.',g:'هدية من سدو دون لكل راعي بوش.'};
  const draw=()=>{m.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('sel',b.dataset.t===tab));set('kI',NOTE[tab]||'جربها على ذلولك قبل ما تشتري. كشخة بس، ما تزيد السرعة.');
    const L=KTAB.find(t=>t[0]===tab)[2],G=$('kG');G.innerHTML=LNG.html(L.map(k=>`<button class="card ${sel===k?'sel':''}" data-k="${k}"><canvas></canvas>${KIT[k][1]}<small>${on(k)?'<span class="tick">ملبوسة</span>':kOwn(k)&&(slot(k)!=='d'||!KIT[k][2])?'<span class="tick">عندك</span>':!kOpen(k)?SEAS[KIT[k][6]][0]:KIT[k][2]?KIT[k][2]+' د':'هدية'}</small></button>`).join(''));
    G.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;kIcon(b.querySelector('canvas'),k);tapOn(b,()=>{sel=k;if(slot(k)!=='d')try_[slot(k)]=k;Snd.tap();draw()})});btn();pic()};
  m.querySelectorAll('[data-t]').forEach(b=>tapOn(b,()=>{tab=b.dataset.t;sel='';Object.assign(try_,{h:K.h,c:K.c,b:K.b});draw()}));
  tapOn($('kB'),()=>{const k=sel,d=slot(k)==='d';if(!k)return;const has=kOwn(k);if(!has||d&&KIT[k][2]){if(!kOpen(k))return;if(S.money<KIT[k][2]){Snd.bad();toast('فلوسك ما تكفي',1000);return}
      S.money-=KIT[k][2];if(!has&&!(d&&KIT[k][2]))K.own.push(k);if(d)free(k,1);KIT[k][2]?Snd.coin():Snd.ok(4);toast(d?'صارت عندك. حطها من «زيّن عزبتك»':'مبروك الكشخة!',1500)}
    if(!d){K[slot(k)]=k;if(has)Snd.ok(3)}hud();save();draw()});
  tapOn($('kx'),closeModal);draw()}
async function kash(){const K=kitS();if(!K.met){K.met=1;save();await say([['kash','حياك في دكان الكشخة! هني نلبّس الذلول ونزيّن العزبة.'],['kash','الكشخة ما تسبق عنك. بس يوم تدخل الميدان، الكل يلتفت.'],['kash','وأول طقم علينا، هدية من سدو دون. شوفه في الرف.']]);kashSh('g');return}
  await say([['kash',pick(['هلا بك! ذلولك تستاهل الزين.','جربها عليها قبل ما تشتري. ما نستعيل.',S.last===1?'شفت سباقك! الفايزة ما تمشي بدون كشخة.':'لون يديد يغيّر المزاج.'])]]);kashSh()}
PLACE.wagan.spots.push([890,742,44,'الكشخة',kash]);

boot().catch(()=>{const f=$('fade'),b=document.createElement('button');f.textContent='ما انفتحت الرسومات. شيك على النت.';b.className='go';b.textContent='جرب مرة ثانية';b.onclick=()=>location.reload();f.append(b);f.style.opacity=1;f.style.pointerEvents='auto'});
}
