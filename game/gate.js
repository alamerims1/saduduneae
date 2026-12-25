// بوابة اللعبة: on.json يقول مقفلة ولا للربع ولا للكل. ما هي قفل قوي، بس تنظم منو يدخل
(async()=>{
const f=document.getElementById('fade'),show=(t,b,go)=>{f.style.opacity=1;f.style.pointerEvents='auto';f.textContent='';const p=document.createElement('p');p.textContent=t;f.append(p);if(b){const k=document.createElement('button');k.className='go';k.textContent=b;k.style.marginTop='18px';k.onclick=go;f.append(k)}};
f.style.alignContent='center';
const fnv=t=>{let a=2166136261;for(const c of t)a=Math.imul(a^c.codePointAt(0),16777619)>>>0;return a};
const get=async()=>(await fetch('on.json?'+Date.now(),{cache:'no-store'})).json();
const K='azbati.key';let key='';try{key=localStorage.getItem(K)||''}catch(e){}
const q=new URLSearchParams(location.search).get('k');if(q){key=q.trim();try{localStorage.setItem(K,key)}catch(e){}history.replaceState(null,'',location.pathname)}
const may=c=>c.mode==='open'||c.mode==='friends'&&fnv(key)===c.key;
let c;try{c=await get()}catch(e){return show('ما وصلنا للعبة. شيك على النت.','جرب مرة ثانية',()=>location.reload())}
if(!may(c))return show(c.msg||'راعي البوش... قريب.','حساب سدو دون',()=>location.href='https://www.instagram.com/sadudune.ae/');
f.style.alignContent=f.style.pointerEvents='';window.RABAA=c.mode==='friends';
const s=document.createElement('script');s.src='game.js';document.body.append(s);
document.addEventListener('visibilitychange',async()=>{if(document.hidden)return;try{if(!may(await get()))location.reload()}catch(e){}});
})();
