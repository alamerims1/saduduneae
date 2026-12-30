// بوابة اللعبة: on.json يقول مقفلة ولا للربع ولا للكل. ما هي قفل قوي، بس تنظم منو يدخل
(async()=>{
const f=document.getElementById('fade'),show=(t,b,go)=>{f.style.opacity=1;f.style.pointerEvents='auto';f.textContent='';const p=document.createElement('p');p.textContent=t;f.append(p);if(b){const k=document.createElement('button');k.className='go';k.textContent=b;k.style.marginTop='18px';k.onclick=go;f.append(k)}};
f.style.alignContent='center';
const fnv=t=>{let a=2166136261;for(const c of t)a=Math.imul(a^c.codePointAt(0),16777619)>>>0;return a};
const get=async()=>(await fetch('on.json?'+Date.now(),{cache:'no-store'})).json();
const K='azbati.key';let key='';try{key=localStorage.getItem(K)||''}catch(e){}
const q0=new URLSearchParams(location.search),q=q0.get('k');if(q){key=q.trim();try{localStorage.setItem(K,key)}catch(e){}}
const may=c=>c.mode==='open'||c.mode==='friends'&&fnv(key)===c.key;
let c;try{c=await get()}catch(e){return show('ما وصلنا للعبة. شيك على النت.','جرب مرة ثانية',()=>location.reload())}
if(!may(c)){show(c.msg||'راعي البوش... قريب.','حساب سدو دون',()=>location.href='https://www.instagram.com/sadudune.ae/');
 if(c.mode==='friends'){const i=document.createElement('input'),b=document.createElement('button'),go=()=>{const v=i.value.trim().toLowerCase();if(fnv(v)!==c.key){i.value='';i.placeholder='الكود غلط، جرب مرة ثانية';return}try{localStorage.setItem(K,v)}catch(e){}location.href=location.pathname+'?k='+encodeURIComponent(v)};i.id='gIn';i.placeholder='عندك كود؟ اكتبه هني';i.setAttribute('aria-label','كود التجربة');i.autocapitalize='off';i.autocomplete='off';i.spellcheck=false;i.style.cssText='width:100%;margin-top:18px;font:inherit;font-size:22px;text-align:center;padding:12px;background:#fbeccd;color:#2b1810;border:2px solid #c08a55;border-radius:0';b.className='go sec';b.textContent='ادخل';b.style.marginTop='8px';b.onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()};f.append(i,b)}
 return}
f.style.alignContent=f.style.pointerEvents='';window.RABAA=c.mode==='friends';window.RSHOWS=q0.has('kamil')?{}:c.shows||{};window.RSTAGE=q0.has('stage');
await LNG.ready;const s=document.createElement('script');s.src='game.js';s.onerror=()=>show('ما وصلنا للعبة. شيك على النت.','جرب مرة ثانية',()=>location.reload());document.body.append(s);
document.addEventListener('visibilitychange',async()=>{if(document.hidden)return;try{if(!may(await get()))location.reload()}catch(e){}});
})();
