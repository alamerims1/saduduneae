// حلال العزبة: التربية والشبوك وفريق الموسم. قوانين بدون رسم، عشان نقدر نجربها بروحها
const MALES=['هدّاد','سمحان','برّاق','طوفان','رعد','مياس','جسّار','صوّاب','لطّام','سرحان','عجّاج','مزيون','عاصف','قنّاص','رمّاح','مرهب','عنيد','جموح'];
const COWS=['صفرا','شقحا','ملحا','صهبا','شعلا','زرقا','دهما','غبرا','حرشا','نعامة','الريشة','الهاربة','العرنونة','السحابة'];
const PEN={fan:'الفنايش',qohr:'القحر',mad:'المداني',azf:'العزف',cal:'الحيران',mnk:'المناخ'};
const SLOT={fan:[[372,262],[446,312],[356,320],[452,246]],qohr:[[582,262],[656,312],[566,320],[662,246]],mad:[[792,262],[866,312],[776,320],[872,246]],
 cal:[[366,560],[440,596],[380,606],[450,540]],azf:[[620,556],[730,600],[830,552],[872,604]],mnk:[[380,826],[400,900],[486,862]],team:[[420,408],[560,412],[700,408],[840,412],[290,410]],x1:[[362,1112],[462,1118],[556,1110],[402,1182],[508,1188]],x2:[[700,1112],[796,1118],[886,1110],[742,1182],[846,1188]]};
const cl10=v=>Math.round(Math.max(2,Math.min(10,v))*10)/10;
const mkCam=(id,o)=>({id,coat:'soghan',name:'',sex:'f',sp:6,st:6,trust:0,tired:0,wins:0,runs:0,top:false,flop:0,team:false,calf:false,ready:0,care:0,...o});
const teamMax=season=>Math.min(5,season+1);
// وين تعيش: الشبك يتبع حالتها
const penOf=(c,H)=>c.calf?'cal':c.team?'team':c.preg?'mad':H.some(k=>k.calf&&k.dam===c.id)?'azf':c.sex==='m'?'mnk':c.flop>=2?'fan':'qohr';
const canBreed=(c,H)=>c.sex==='f'&&!c.calf&&!c.team&&penOf(c,H)!=='mad'&&penOf(c,H)!=='azf';
const kin=(d,s)=>d.dam===s.id||s.dam===d.id||d.sire===s.id||s.sire===d.id||d.dam&&d.dam===s.dam||d.sire&&d.sire===s.sire;
// لونه من أبوه أو أمه، والمسك يطلع من مصيحان ويا ظبيان
function coatOf(a,b,R){const x=[a,b].sort().join();if(x==='dhabyan,musaihan'&&R()<.45)return'misk';return R()<.6?a:b}
function born(dam,sire,R,pity=0){const F=forecast(dam,sire,pity),v=()=>R()*1.5-.75,gift=R()<F.rare,a=lnOf(sire),b=lnOf(dam),ln=R()<.72?a:b,o=ln===a?b:a;return{sex:R()<.5?'m':'f',coat:coatOf(dam.coat,sire.coat,R),sp:cl10(F.sp+v()+(gift?1:0)),st:cl10(F.st+v()+(gift?1:0)),gift,dam:dam.id,sire:sire.id||0,sireN:sire.name,ln,l2:a!==b&&(F.nick>0||gift)?o:null,pure:a===b||F.m?1:0,b:F.b,pd:F.pd,nk:F.nick?nk_(a,b):''}}
const canRun=(c,H)=>!c.cow&&!c.bull&&!c.calf&&!c.preg&&penOf(c,H)!=='azf';
const pow=b=>(b.sp+b.st)/2; // قوة البعير
const studs=(season,R)=>[['بعير خلفان','wari',5.6,6,100,'ashm',5.8],['بعير راعي الشمال',['dhabyan','usaifer'][season%2],6.4,7.4,450,['kayed','dalil'][season%2],7],['بعير راعي الصواريخ',['musaihan','soghan'][season%2],7.8,7,1000,['sail','hboob'][season%2],7.8],['فحل الكرين',['anafi','bishari'][season%2],7.6,6.8,700,['sail','ashm'][season%2],7.3]].map(([name,coat,sp,st,fee,ln,q])=>({name,sex:'m',coat,sp:cl10(sp+season*.12+R()*.5),st:cl10(st+season*.12+R()*.5),fee,ln,b:SUD.includes(coat)?1:0,pd:paper(rng(hash_(name)+season),q+season*.12,ln,SUD.includes(coat)?1:0,coat)}));
// كل ما قوي البعير زادت الفرصة تلقح، وزادت قيمة المدني
const luck=b=>Math.max(.55,Math.min(.92,.6+(pow(b)-5.5)*.09));
const sireAdd=b=>150+Math.max(0,pow(b)-5)*420;
const worth=c=>Math.round((c.calf?.45:1)*((700+Math.max(0,c.sp+c.st-10)*430)*(c.bull?1.5:1)+(c.preg?sireAdd(c.preg):0)+(c.wins||0)*300+strongN(c.pd)*70+(c.gift?500:0)+(c.l2?200:0)+(LN_(lnOf(c)).rare?250:MYL[c.ln]?300:0))/50)*50;
const SALE=.85;
// سوق البوش يتبدل كل أسبوعين: قحر، مداني، ركاب، وبعير
function market2(season,now,R,names){const L=LOCAL,any=a=>a[Math.floor(R()*a.length)],used=[],nm=k=>{const P=names(k).filter(n=>!used.includes(n)),n=any(P);used.push(n);return n},up=Math.min(season,8)*.15;
  return['cow','cow','mad','mad','run','bull'].map((k,i)=>{const sex=k==='bull'?'m':k==='run'&&R()<.5?'m':'f',lo=k==='bull'?6.2:4.8,o={kind:k,coat:any(L),sex,sp:cl10(lo+R()*2.3+up),st:cl10(lo+R()*2.3+up)};o.name=nm(k==='cow'||k==='mad'?'c':sex);if(k==='cow'||k==='mad')o.cow=true;if(k==='bull')o.bull=true;
    if(k==='mad'){const hi=i===3;o.preg={name:hi?'بعير معروف':'بعير عادي',coat:any(L),sp:cl10((hi?7.2:5)+R()*1.6+up),st:cl10((hi?7.2:5)+R()*1.6+up),due:now+1+Math.floor(R()*3)}}
    o.ln=lineW(R);o.b=0;if(R()<.6)o.pd=paper(R,(o.sp+o.st)/2-.2,o.ln,0,o.coat);if(o.preg){o.preg.ln=lineW(R);o.preg.pd=paper(R,pow(o.preg)-.2,o.preg.ln,0,o.preg.coat)}o.cost=worth(o);return o})}
// عقب كل موسم: يكبرون الحيران، وينعد على اللي ما سوت شي
function ageHerd(H,season){const grown=[];for(const c of H){if(c.calf&&c.ready<=season+1){c.calf=false;if(c.care>3)c.fx=1;const b=Math.min(5,c.care)*.2;c.sp=cl10(c.sp+b);c.st=cl10(c.st+b);grown.push(c)}else if(c.team){c.flop=c.top?0:c.flop+1}c.top=false;c.tired=0}return grown}
// ---------- الأنساب: السلالة (اللون)، و«ولد فلان» (الخط)، والدم (محلية ولا مهجنة)، والشجرة لين الجد
// المحليات ما دخلها دم سوداني، والمهجنات بين الأصايل والسودانيات. هذا تعريف أهل السباقات
const PROCON={musaihan:['تلصق في خصمها وتسرع','تعاند إذا سبقوها كلهم'],dhabyan:['نفَسها أطول وحدة','بدايتها بطيئة'],soghan:['تسمع الزقر أكثر من غيرها','العصا ما تنفع وياها'],wari:['ثابتة من أول لين آخر','ما عندها دفعة في الأخير'],usaifer:['دفعة قوية نص الشوط','برا الدفعة عادية'],misk:['تلحق وتسمع الزقر','بدايتها بطيئة، ونادرة تلقاها'],anafi:['أسرع وحدة أول الشوط','نفَسها يخف في الأخير'],bishari:['قوية وما تتعب','ثقيلة أول الشوط']};
const SUD=['anafi','bishari'],LOCAL=['musaihan','dhabyan','soghan','wari','usaifer','misk'];
// كل خط: ميزة وعيب، وأثرهم في الشوط ولا في الراحة ولا في الشبوك
const LINES={sail:{n:'السيل',g:'بدايته نار',w:'يخف نفَسه',G:{early:.24},W:{st:-.08}},kayed:{n:'الكايد',g:'نفَسه طويل',w:'بدايته ثقيلة',G:{st:.12},W:{early:-.16}},hboob:{n:'الهبوب',g:'أسرع من غيره',w:'يبطي يرتاح',G:{adj:.045},W:{tire:.45}},ashm:{n:'الأشم',g:'ما يتعب من كثر الركض',w:'يخاف من الزحمة',G:{tire:-.45,adj:.02},W:{near:-.06}},dalil:{n:'الدليل',g:'يسمع الزقر زين',w:'يزعل من العصا',G:{call:.05},W:{stick:-.5}},anis:{n:'الأنيس',g:'يتعلق فيك ويعطيك',w:'أبطى شوي',G:{trust:.008,adj:.02},W:{adj:-.05}},
 sari:{n:'الساري',g:'طيران آخر الشوط',w:'غلطة الزقر تكلفه',G:{late:.24},W:{bad:.9},rare:1},ghazir:{n:'الغزير',g:'عياله أقوى منه',w:'يبا وقت يتعود عليك',G:{calf:.45,luck:.08,adj:.03},W:{trust:-.004},rare:1}};
const MYL={},LN_=k=>LINES[k]||MYL[k]||LINES.anis,LNC=Object.keys(LINES).filter(k=>!LINES[k].rare);
const hash_=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const lnOf=c=>c.ln||LNC[hash_((c.id||'')+(c.n||c.name||'x'))%LNC.length];
// التوافق: خطوط تكمل بعض، وخطوط ما تتفاهم
const nk_=(a,b)=>[a,b].sort().join('+');
const NICK={'kayed+sail':'بداية نار ونفَس طويل','ashm+hboob':'سريع ويرتاح بسرعة','anis+dalil':'يسمعك قبل ما تزقر','kayed+sari':'نفَس طويل وطيران آخر الشوط','ghazir+hboob':'سرعة تزيد جيل ورا جيل','sail+sari':'نار أول الشوط وآخره','ashm+dalil':'هادي ويسمع الكلام'},CLASH={'hboob+sail':'نار فوق نار: نفَسهم يخلص','ghazir+kayed':'عناد فوق عناد','anis+sari':'واحد هادي وواحد نار'};
const nickOf=(a,b)=>{const k=nk_(lnOf(a),lnOf(b));return NICK[k]?1:CLASH[k]?-1:0};
// أثر النسب على المطية: يجمع الخط، والخط الثاني، والدم، والتربية
function fxOf(c){const o={early:0,late:0,near:0,st:0,call:0,stick:0,bad:0,adj:0,tire:0,trust:0,luck:0,calf:0},L=LN_(lnOf(c)),p=c.pure?1.35:1,add=(q,k)=>{for(const x in q||{})o[x]+=q[x]*k};
  add(L.G,p);add(L.W,(c.l2?.5:p)*(c.fx?.4:1));if(c.l2)add(LN_(c.l2).G,.8);const b=c.b||0,h=4*b*(1-b);o.adj+=h*.09;o.early-=h*.22;return o}
const bloodN=c=>{const b=c.b||0;return b<.03?'محلية':b>.97?'سودانية':'مهجنة'},bloodT=c=>{const b=c.b||0;return b<.03?'محلية صافية':b>.97?'سودانية صافية':`مهجنة · ${b===.5?'نص':b===.25?'ربع':b===.75?'ثلاث أرباع':b===.125?'ثمن':Math.round(b*100)+'%'} سوداني`};
// ورقة النسب: لقطة من كل جد، عشان تتم ولو انباع
const snap_=c=>c&&{k:c.id||c.k||c.n||c.name,n:c.name||c.n,q:Math.round((c.sp+c.st)*5)/10||c.q||5,ln:lnOf(c),b:c.b||0,c:c.coat||c.c};
const ANC=['d','s','dd','ds','sd','ss'],STRONG=7.3;
const strongN=pd=>pd?ANC.filter(k=>pd[k]&&pd[k].q>=STRONG).length:0;
const pdOf=(d,s)=>({d:snap_(d),s:snap_(s),dd:d.pd?.d,ds:d.pd?.s,sd:s.pd?.d,ss:s.pd?.s});
const keysOf=c=>[c.id||c.name,...['d','s','dd','ds','sd','ss'].map(k=>c.pd?.[k]?.k)].filter(Boolean);
// يلتقون في جد: يثبت الميزة ويضعف الجسم
const meetAt=(d,s)=>{const A=keysOf(d),x=keysOf(s).find(k=>A.includes(k));if(!x)return null;for(const c of[d,s])for(const k of ANC)if(c.pd?.[k]?.k===x)return c.pd[k].n;return s.name};
const closeK=(d,s)=>d.pd?.s&&d.pd.s.k===(s.id||s.name)||s.pd?.d&&s.pd.d.k===d.id;
// الفرصة قدام عينك قبل ما تنوّخ: كل جد قوي يرفعها
const RARE=[.02,.03,.05,.09,.14,.21,.3];
function forecast(d,s,pity=0){const pd=pdOf(d,s),n=strongN(pd),nick=nickOf(d,s),m=meetAt(d,s),G=['dd','ds','sd','ss'].map(k=>pd[k]?.q).filter(Boolean),gp=G.length?G.reduce((a,b)=>a+b,0)/G.length:(pow(d)+pow(s))/2-.4,par=k=>d[k]*.55+s[k]*.45,f=(fxOf(d).calf+fxOf(s).calf)/2,add=(nick>0?.25:nick<0?-.35:0)-(m?.45:0)+f-.05,mid=k=>par(k)*.78+gp*.22+add,b=((d.b||0)+(s.b||0))/2;
  return{pd,n,nick,m,b,rare:Math.max(.01,Math.min(.6,RARE[n]+(nick>0?.05:0)+(lnOf(d)===lnOf(s)?.03:0)-(m?.05:0)+pity*.02)),sp:mid('sp'),st:mid('st'),lo:k=>cl10(mid(k)-.75),hi:k=>cl10(mid(k)+.75)}}
// درجة المطية: من قوتها ونسبها، مب من فلوسها
const GRADE=['عادية','طيبة','قوية','نادرة','أسطورية'];
const score_=c=>(c.sp+c.st)/2+strongN(c.pd)*.22+(c.l2?.6:0)+(c.gift?1.1:0)+(LN_(lnOf(c)).rare||MYL[c.ln]?.3:0);
const gradeOf=c=>{const s=score_(c);const g=s<6.4?0:s<7.8?1:s<9.3?2:s<10.9||strongN(c.pd)<4?3:4;return c.gift?Math.max(3,g):g};
// ورقة جاهزة حق مطايا السوق: كل ما غلت كان أهلها أقوى
const ANF=['العذفورة','النايفة','الوسمية','النفّاضة','القايدة','الشامخة','الدرعية'],ANM=['مريبان','غياث','صقّار','ضرغام','نشوان','دهّام','شدّاد'];
function paper(R,q,ln,b=0,coat){const A={},F=[...ANF],M=[...ANM];for(const k of ANC){const N=k==='d'||k==='dd'||k==='sd'?F:M,n=N.splice(Math.floor(R()*N.length),1)[0];A[k]={k:'m:'+n,n,q:cl10(q+R()*2-1),ln:k==='s'||k==='ss'?ln:LNC[Math.floor(R()*LNC.length)],b,c:coat}}return A}
const lineW=(R,rare)=>rare&&R()<rare?['sari','ghazir'][Math.floor(R()*2)]:LNC[Math.floor(R()*LNC.length)];
const FEM={'بدايته نار':'بدايتها نار', 'يخف نفَسه':'يخف نفَسها', 'نفَسه طويل':'نفَسها طويل', 'بدايته ثقيلة':'بدايتها ثقيلة', 'أسرع من غيره':'أسرع من غيرها', 'يبطي يرتاح':'تبطي ترتاح', 'ما يتعب من كثر الركض':'ما تتعب من كثر الركض', 'يخاف من الزحمة':'تخاف من الزحمة', 'يسمع الزقر زين':'تسمع الزقر زين', 'يزعل من العصا':'تزعل من العصا', 'يتعلق فيك ويعطيك':'تتعلق فيك وتعطيك', 'أبطى شوي':'أبطى شوي', 'طيران آخر الشوط':'طيران آخر الشوط', 'غلطة الزقر تكلفه':'غلطة الزقر تكلفها', 'عياله أقوى منه':'عيالها أقوى منها', 'يبا وقت يتعود عليك':'تبا وقت تتعود عليك'};
const gt=(c,t)=>c.sex==='m'||c.bull?t:FEM[t]?FEM[t]:t.split(' و').map(q=>FEM[q]||(q.endsWith(' شوي')&&FEM[q.slice(0,-4)]?FEM[q.slice(0,-4)]+' شوي':q)).join(' و');
if(typeof module!=='undefined')module.exports={forecast,fxOf,gradeOf,LINES,NICK,CLASH,lnOf,paper,strongN,nickOf,mkCam,penOf,canBreed,kin,coatOf,born,studs,luck,sireAdd,pow,canRun,market2,ageHerd,worth,teamMax,MALES};
