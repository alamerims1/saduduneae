// اللغات: الأساس عربي. الإنجليزي والصيني ترجمة للكتابة بس، والصوت يتم عربي
// القاموس lang-en.js / lang-zh.js ما ينزل إلا يوم حد يختاره. اللي ما له ترجمة يتم عربي
const LNG=(()=>{
const K='azbati.lang',AR=/[\u0600-\u06ff]/,ALL={ar:'العربية',en:'English',zh:'中文'};
let code='ar';const nm=/^lang:(\w\w)$/.exec(window.name||'');if(nm&&ALL[nm[1]])code=nm[1];try{const c=localStorage.getItem(K);if(ALL[c])code=c}catch(e){}
const L={code,ALL,ready:Promise.resolve(),t:s=>s,g:(s,m)=>m,html:h=>h,w:s=>s.split(' '),j:' ',date:{ar:'ar-AE-u-nu-latn',en:'en-GB',zh:'zh-CN'}[code],set(c){try{localStorage.setItem(K,c)}catch(e){}window.name='lang:'+c;location.reload()},
 row:()=>`<div class="lng">${Object.keys(ALL).map(k=>`<button class="card${k===code?' on':''}" data-lang="${k}" lang="${k}" aria-pressed="${k===code}">${ALL[k]}</button>`).join('')}</div>`};
if(code==='ar')return L;
const H=document.documentElement;H.lang=code==='zh'?'zh-Hans':code;H.dir='ltr';H.classList.add('fx-lang');
let D=null,T=[];const memo=new Map(),left=s=>(s.match(/[\u0600-\u06ff]+/g)||[]).length,esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),gap=code==='zh'?'':' ';
const punct=code==='zh'?{'،':'，','؛':'；','؟':'？'}:{'،':',','؛':';','؟':'?'},mark=s=>s.replace(/[،؛؟]/g,c=>punct[c]);
function load(d){D=new Map(Object.entries(d));for(const[k,v]of D)if(k.includes('{}')){const p=k.split('{}'),lit=p.reduce((a,b)=>b.trim().length>a.length?b.trim():a,'');T.push({lit,n:p.join('').trim().length,re:null,p,v:v.split('{}')})}T.sort((a,b)=>b.n-a.n)}
// أطول جملة نعرفها أول، وعقبها اللي أقصر
function words(s){const W=s.split(' '),o=[];for(let i=0;i<W.length;){let hit=0;for(let n=Math.min(9,W.length-i);n>0&&!hit;n--){const q=W.slice(i,i+n).join(' '),m=q.match(/^([^\u0621-\u064a\w]*)([^]*?)([^\u0621-\u064a\w]*)$/),v=D.get(q)??(m&&D.get(m[2])!==undefined?mark(m[1])+D.get(m[2])+mark(m[3]):undefined);if(v!==undefined){o.push(v);i+=n;hit=1}}if(!hit){const q=W[i++];o.push(/^و[\u0621-\u064a]{2}/.test(q)&&D.get(q.slice(1))?(code==='zh'?'和':'and ')+D.get(q.slice(1)):q)}}const v=o.join(gap);return gap||!AR.test(v)?v:o.join(' ')}
function core(s,d){
 const x=D.get(s)??(s[0]==='ل'?D.get('ا'+s):undefined);if(x!==undefined)return x;
 let best=s,n=left(s);if(!n)return s;const tryIt=v=>{const k=left(v);if(k<n){n=k;best=v}return!n};
 const qm=s.match(/^([«"(])([^]+)([»")])$/);if(qm){const v=tr(qm[2],d+1);if(tryIt((qm[1]==='«'?'“':qm[1])+v+(qm[3]==='»'?'”':qm[3])))return best}
 if(d<4){
  for(const t of T){if(!s.includes(t.lit))continue;t.re??=new RegExp('^'+t.p.map(esc).join('([^]*?)')+'$');const m=s.match(t.re);if(!m)continue;let o=t.v[0];for(let i=1;i<m.length;i++)o+=tr(m[i],d+1)+(t.v[i]||'');if(tryIt(o))return best}
  for(const[c,to]of[[' · ',' · '],['\n','\n'],['. ',code==='zh'?'。':'. '],['! ',code==='zh'?'！':'! '],['؟ ',code==='zh'?'？':'? '],[': ',code==='zh'?'：':': '],['، ',code==='zh'?'，':', ']]){const p=s.split(c);if(p.length>1&&tryIt(p.map((q,i)=>{const e=i<p.length-1?c.trim():'';const w=e&&e!=='·'?tr(q+e,d+1):'';return w&&!AR.test(w)?w.replace(/[.!?:,。！？：，]$/,''):tr(q,d+1)}).join(to)))return best}}
 const m=s.match(/^([^\u0621-\u064a{]*)([^]*?)([^\u0621-\u064a}]*)$/);if(m&&(m[1]||m[3])){const v=D.get(m[2]);if(v!==undefined&&tryIt(mark(m[1])+v+mark(m[3])))return best}
 tryIt(words(s));return best}
function tr(s,d=0){if(!D||typeof s!=='string'||!AR.test(s))return s;let v=memo.get(s);if(v!==undefined)return v;const m=s.match(/^(\s*)([^]*?)(\s*)$/);v=m[1]+core(m[2].replace(/\s+/g,' '),d)+m[3];if(d===0||!AR.test(v)){if(memo.size>4000)memo.clear();memo.set(s,v)}return v}
// المطية ذكر: she وher تصير he وhis وhim
const he=s=>code==='zh'?s.replace(/她/g,'他').replace(/母驼/g,'公驼'):s.replace(/\bher(?=$|[^\w\s-]|\s+(?:and|to|in|into|at|on|with|for|from|up|down|back|before|after|first|a|an|the|if|when|until|but|or|now|today|gently|more|some|by|off|out|over|here|there|home|water|call|rest|go|run|eat|sleep|walk|win|like|as|again|well|every|than|who|slow|while|again|yourself|alone|ease)\b)/g,'him').replace(/\b(s)he\b/g,'he').replace(/\bShe\b/g,'He').replace(/\bhers\b/g,'his').replace(/\bherself\b/g,'himself').replace(/\bher\b/g,'his').replace(/\bHer\b/g,'His').replace(/\bmare\b/g,'camel');
L.t=s=>tr(s);
// أصل الكلام، والكلام بعد تعديله على الذكر: إذا تغير شي نعدل الترجمة بعد
L.g=(s,m)=>{const v=tr(s);return m===s?v:AR.test(v)?v:he(v)};
L.html=(h,gx)=>h.split(/(<!--[^]*?-->|<[^>]*>)/).map(p=>!AR.test(p)?p:p.startsWith('<!--')?p:p[0]==='<'?p.replace(/((?:alt|aria-label|placeholder|title)=")([^"]*)/g,(q,a,b)=>a+tr(b).replace(/"/g,'&quot;')):L.g(p,gx?gx(p):p)).join('');
if(code==='zh'){L.w=s=>s.match(/[\w'’.,-]+|[^]{1,2}/g)||[s];L.j=''}
const AT=['aria-label','placeholder','alt','title'],txt=n=>{if(AR.test(n.data)&&!n.parentElement?.closest('[data-lang],script,style')){const v=tr(n.data);if(v!==n.data)n.data=v}},att=e=>{for(const a of AT){const q=e.getAttribute?.(a);if(q&&AR.test(q)){const v=tr(q);if(v!==q)e.setAttribute(a,v)}}};
const sweep=r=>{if(r.nodeType===3)return txt(r);if(r.nodeType!==1)return;att(r);r.querySelectorAll('[aria-label],[placeholder],[alt],[title]').forEach(att);const w=document.createTreeWalker(r,4);while(w.nextNode())txt(w.currentNode)};
L.ready=new Promise(r=>{const s=document.createElement('script');s.src=`lang-${code}.js`;s.onerror=()=>{H.lang='ar';H.dir='rtl';H.classList.remove('fx-lang');L.w=q=>q.split(' ');L.j=' ';r()};s.onload=()=>{load(window.LANG_D||{});document.title=tr(document.title);sweep(document.body);new MutationObserver(M=>{for(const m of M)m.type==='childList'?m.addedNodes.forEach(sweep):m.type==='characterData'?txt(m.target):att(m.target)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});r()};document.head.append(s)});
return L})();
