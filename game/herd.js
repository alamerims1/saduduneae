// حلال العزبة: التربية والشبوك وفريق الموسم. قوانين بدون رسم، عشان نقدر نجربها بروحها
const MALES=['هدّاد','سمحان','برّاق','طوفان','رعد','مياس','جسّار','صوّاب','لطّام','سرحان','عجّاج','مزيون','عاصف','قنّاص','رمّاح','مرهب','عنيد','جموح'];
const COWS=['صفرا','شقحا','ملحا','صهبا','شعلا','زرقا','دهما','غبرا','حرشا','نعامة','الريشة','الهاربة','العرنونة','السحابة'];
const PEN={fan:'الفنايش',qohr:'القحر',mad:'المداني',azf:'العزف',cal:'الحيران',mnk:'المناخ'};
const SLOT={fan:[[372,262],[446,312],[356,320],[452,246]],qohr:[[582,262],[656,312],[566,320],[662,246]],mad:[[792,262],[866,312],[776,320],[872,246]],
 cal:[[366,560],[440,596],[380,606],[450,540]],azf:[[620,556],[730,600],[830,552],[872,604]],mnk:[[380,826],[400,900],[486,862]],team:[[420,408],[560,412],[700,408]]};
const HERD_MAX=16,cl10=v=>Math.round(Math.max(2,Math.min(10,v))*10)/10;
const mkCam=(id,o)=>({id,coat:'soghan',name:'',sex:'f',sp:6,st:6,trust:0,tired:0,wins:0,runs:0,top:false,flop:0,team:false,calf:false,ready:0,care:0,...o});
const teamMax=season=>Math.min(3,season);
// وين تعيش: الشبك يتبع حالتها
const penOf=(c,H)=>c.calf?'cal':c.team?'team':c.preg?'mad':H.some(k=>k.calf&&k.dam===c.id)?'azf':c.sex==='m'?'mnk':c.flop>=2?'fan':'qohr';
const canBreed=(c,H)=>c.sex==='f'&&!c.calf&&!c.team&&penOf(c,H)!=='mad'&&penOf(c,H)!=='azf';
const kin=(d,s)=>d.dam===s.id||s.dam===d.id||d.sire===s.id||s.sire===d.id||d.dam&&d.dam===s.dam||d.sire&&d.sire===s.sire;
// لونه من أبوه أو أمه، والمسك يطلع من مصيحان ويا ظبيان
function coatOf(a,b,R){const x=[a,b].sort().join();if(x==='dhabyan,musaihan'&&R()<.45)return'misk';return R()<.6?a:b}
function born(dam,sire,R){const mix=(a,b)=>cl10(a*.55+b*.45+R()*2-.8),gift=R()<.12;return{sex:R()<.5?'m':'f',coat:coatOf(dam.coat,sire.coat,R),sp:cl10(mix(dam.sp,sire.sp)+(gift?1:0)),st:cl10(mix(dam.st,sire.st)+(gift?1:0)),gift,dam:dam.id,sire:sire.id||0,sireN:sire.name}}
const canRun=(c,H)=>!c.cow&&!c.bull&&!c.calf&&!c.preg&&penOf(c,H)!=='azf';
const pow=b=>(b.sp+b.st)/2; // قوة البعير
const studs=(season,R)=>[['بعير خلفان','wari',5.6,6,100],['بعير راعي الشمال',['dhabyan','usaifer'][season%2],6.4,7.4,450],['بعير راعي الصواريخ',['musaihan','soghan'][season%2],7.8,7,1000]].map(([name,coat,sp,st,fee])=>({name,coat,sp:cl10(sp+season*.12+R()*.5),st:cl10(st+season*.12+R()*.5),fee}));
// كل ما قوي البعير زادت الفرصة تلقح، وزادت قيمة المدني
const luck=b=>Math.max(.55,Math.min(.92,.6+(pow(b)-5.5)*.09));
const sireAdd=b=>150+Math.max(0,pow(b)-5)*420;
const worth=c=>Math.round(((700+Math.max(0,c.sp+c.st-10)*430)*(c.bull?1.5:1)+(c.preg?sireAdd(c.preg):0)+(c.wins||0)*300)/50)*50;
const SALE=.85;
// سوق البوش يتبدل كل أسبوعين: قحر، مداني، ركاب، وبعير
function market2(season,now,R,names){const L=Object.keys(LINEAGE),any=a=>a[Math.floor(R()*a.length)],used=[],nm=k=>{const P=names(k).filter(n=>!used.includes(n)),n=any(P);used.push(n);return n},up=Math.min(season,8)*.15;
  return['cow','cow','mad','mad','run','bull'].map((k,i)=>{const sex=k==='bull'?'m':k==='run'&&R()<.5?'m':'f',lo=k==='bull'?6.2:4.8,o={kind:k,coat:any(L),sex,sp:cl10(lo+R()*2.3+up),st:cl10(lo+R()*2.3+up)};o.name=nm(k==='cow'||k==='mad'?'c':sex);if(k==='cow'||k==='mad')o.cow=true;if(k==='bull')o.bull=true;
    if(k==='mad'){const hi=i===3;o.preg={name:hi?'بعير معروف':'بعير عادي',coat:any(L),sp:cl10((hi?7.2:5)+R()*1.6+up),st:cl10((hi?7.2:5)+R()*1.6+up),due:now+1+Math.floor(R()*3)}}
    o.cost=worth(o);return o})}
// عقب كل موسم: يكبرون الحيران، وينعد على اللي ما سوت شي
function ageHerd(H,season){const grown=[];for(const c of H){if(c.calf&&c.ready<=season+1){c.calf=false;const b=Math.min(5,c.care)*.2;c.sp=cl10(c.sp+b);c.st=cl10(c.st+b);grown.push(c)}else if(c.team){c.flop=c.top?0:c.flop+1}c.top=false;c.tired=0}return grown}
if(typeof module!=='undefined')module.exports={mkCam,penOf,canBreed,kin,coatOf,born,studs,luck,sireAdd,pow,canRun,market2,ageHerd,worth,teamMax,MALES};
