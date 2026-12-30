// المؤثرات من الكود، والموسيقى من تأليفنا (mus_day وmus_night)، وصوت المعلق ويدّوه من ElevenLabs (vo وtale)
const Snd=(()=>{
  let ac,out,bus={},mute=false,nb,drumOn=0,drumT=0,step=0;
  // الموسيقى: لحن للنهار ولحن لليل. كل لحن ينعاد مرتين وبعدها هدوء، عشان ما يمل
  const MUS={day:{len:58.53659375,v:.17},night:{len:42.85715625,v:.13}},PAD=.5,REST=30;
  // مستوى كل نوع من 0 لين 10: الموسيقى والمؤثرات والكلام. 7 هو المستوى الأصلي
  const VOL={m:7,s:7,v:7},volG=k=>(VOL[k]/7)**1.6,TALK=/^(go|lead|come|pass|neck|half|m300|last|tired|watch|beat|stick|sword|quaa|win|swordw|fest|final|good|end|duwais|qayla|rijl|ghoul|hailan|darya|jinn)$/;
  let cur=null,want=null,restT=0;
  try{mute=localStorage.getItem('azbati.mute')==='1';const v=localStorage.getItem('azbati.vol');if(v)v.split(',').forEach((x,i)=>{if(x>=0&&x<=10)VOL['msv'[i]]=+x});else if(localStorage.getItem('azbati.nomusic')==='1')VOL.m=0}catch(e){}
  function load(k){const m=MUS[k];if(m.buf||m.busy||m.fail>2)return;m.busy=true;
    fetch('mus_'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((y,n)=>ac.decodeAudioData(a,y,n))).then(b=>{m.buf=b}).catch(()=>{m.fail=(m.fail||0)+1}).then(()=>{m.busy=false})}
  function stopMus(f){if(!cur)return;const t=ac.currentTime,g=cur.g.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,f/4);cur.s.stop(t+f*1.5);cur=null}
  function mus(k){if(!ac||ac.state!=='running')return;if(mute||!VOL.m)k=null;const t=ac.currentTime;
    if(k!==want){want=k;restT=0;stopMus(k?2.5:.8)}
    if(!k)return;
    if(cur){if(t>cur.end){stopMus(3);restT=t+REST}return}
    if(t<restT)return;const m=MUS[k];if(!m.buf)return load(k);
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=m.buf;s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+m.len;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(m.v,t+1.2);s.connect(g);g.connect(bus.m);s.start(t,PAD);cur={s,g,end:t+m.len*2-1}}
  // المعلق ويدّوه ومؤثرات مسجلة (ElevenLabs). كل ملف فيه مقاطع ورا بعض، وما ينزل إلا يوم نحتاجه
  const CLIP={vo:{go:[0.05,2.404],lead:[2.604,3.256],come:[6.01,2.167],pass:[8.327,1.816],neck:[10.293,1.972],half:[12.416,1.166],m300:[13.731,1.693],last:[15.528,3.095],tired:[18.773,2.269],watch:[21.192,2.133],beat:[23.475,1.741],stick:[25.366,1.75],sword:[27.266,2.231],quaa:[29.648,2.195],win:[31.963,3.832],swordw:[35.946,2.834],fest:[38.93,2.743],final:[41.823,2.367],good:[44.34,2.052],end:[46.542,3.347],scream:[50.01,8.9],roar:[59.06,12.0],hooves:[71.21,6.0],camel:[77.36,3.6],crowd:[81.11,9.8]},
    tale:{duwais:[0.05,7.49],qayla:[7.69,6.917],rijl:[14.757,5.496],ghoul:[20.403,4.913],hailan:[25.466,5.006],darya:[30.622,5.148],drag:[35.893,8],hit:[44.043,3.6],night:[47.793,24.5],jinn:[72.443,7.36],drums:[79.953,13.9],bray:[94.003,4],hum:[98.153,7.9],knock:[106.203,3.9]}},BK={};let vEnd=0,vSrc=null,lp=null,rl=null;
  function bank(f){const b=BK[f]=BK[f]||{};if(!ac||b.buf||b.busy||b.fail>2)return b;b.busy=true;
    fetch(f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((y,n)=>ac.decodeAudioData(a,y,n))).then(x=>{b.buf=x}).catch(()=>{b.fail=(b.fail||0)+1}).then(()=>{b.busy=false});return b}
  function clip(f,k,v=1,loop){const c=CLIP[f][k],b=bank(f);if(!c||!b.buf||mute||ac.state!=='running')return null;const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=b.buf;g.gain.setValueAtTime(loop?0.0001:v,t);if(loop){s.loop=true;s.loopStart=c[0]+.1;s.loopEnd=c[0]+c[1]-.1;g.gain.linearRampToValueAtTime(v,t+2)}s.connect(g);g.connect(TALK.test(k)?bus.v:bus.s);loop?s.start(t,c[0]+.1):s.start(t,c[0],c[1]);return{s,g,d:c[1]}}
  // الآيفون يسكت الصوت بعد ما تطلع من اللعبة وترد، حتى لو قال إنه شغال. فنبني الصوت من يديد يوم ترد
  let nx=0,lpK=null,seenT=-1,seenP=0,badP=0,redo=false;
  function renew(){if(!ac)return;const o=ac;ac=null;o.onstatechange=null;try{o.close().catch(()=>{})}catch(e){}
    cur=want=vSrc=lp=rl=null;restT=vEnd=nx=badP=0;seenT=-1;drumT=.05;redo=!!lpK;for(const m of[...Object.values(MUS),...Object.values(BK)])m.busy=false,m.fail=0;on()}
  // هل الصوت واقف؟ يا حالته مب شغالة، يا ساعته ما تتحرك
  function dead(){const p=performance.now(),t=ac.currentTime;if(ac.state!=='running'){badP=badP||p;return p-badP>600}badP=0;if(t===seenT)return p-seenP>600;seenT=t;seenP=p;return false}
  function on(){
    if(ac&&dead())return renew();
    if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();ac.onstatechange=()=>{if(redo&&ac&&ac.state==='running'&&lpK){redo=false;lp=clip('tale',lpK[0],lpK[1],true)}};out=ac.createGain();out.gain.value=mute?0:.7;for(const k in VOL){bus[k]=ac.createGain();bus[k].gain.value=volG(k);bus[k].connect(out)}
      const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);
      nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;wind()}
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }
  const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  function tone(f,d=.12,v=.2,type='square',when=0,to){if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,.005,v,d);o.connect(g);g.connect(bus.s);o.start(t);o.stop(t+d+.05)}
  function noise(d=.1,v=.2,f=1200,q=1,when=0,type='bandpass',to){if(!ac)return;const t=ac.currentTime+when,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;env(g,t,.008,v,d);s.connect(b);b.connect(g);g.connect(bus.s);s.start(t,Math.random());s.stop(t+d+.05)}
  function wind(){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=nb;s.loop=true;b.type='lowpass';b.frequency.value=320;g.gain.value=.05;l.frequency.value=.11;lg.gain.value=.025;l.connect(lg);lg.connect(g.gain);s.connect(b);b.connect(g);g.connect(bus.s);s.start();l.start()}
  const doum=(w=0,v=.5)=>{tone(120,.24,v,'sine',w,48);noise(.03,v*.3,400,1,w)},tak=(w=0,v=.16)=>noise(.05,v,2600,2.5,w);
  return{on,mus,
    load(f){on();bank(f)},
    // المعلق ما يقطع كلامه إلا للشي الكبير
    say(k,big,f='vo'){if(!ac)return 0;const t=ac.currentTime;if(!big&&t<vEnd+.25)return 0;const c=clip(f,k,1.35);if(!c)return 0;if(vSrc)try{vSrc.g.gain.setTargetAtTime(0,t,.03);vSrc.s.stop(t+.15)}catch(e){}vSrc=c;vEnd=t+c.d;return c.d},
    hush(){if(vSrc)try{vSrc.g.gain.setTargetAtTime(0,ac.currentTime,.08);vSrc.s.stop(ac.currentTime+.4)}catch(e){}vSrc=null;vEnd=0},
    fx(k,v=1){return!!clip('tale',k,v)},
    loop(k,v=.8){this.unloop();lpK=[k,v];lp=clip('tale',k,v,true)},unloop(){lpK=null;if(!lp)return;try{lp.g.gain.cancelScheduledValues(ac.currentTime);lp.g.gain.setTargetAtTime(0,ac.currentTime,.5);lp.s.stop(ac.currentTime+2)}catch(e){}lp=null},
    // جو الميدان: المنصة والخفاف، يعلون كل ما قرب الخط
    crowd(k,h=0){if(!ac)return;if(k<0){for(const q of rl||[])try{q.g.gain.cancelScheduledValues(ac.currentTime);q.g.gain.setTargetAtTime(0,ac.currentTime,.7);q.s.stop(ac.currentTime+3)}catch(e){}rl=null;return}
      if(!rl){const a=clip('vo','roar',.0001,true),b=clip('vo','hooves',.0001,true);if(!a||!b)return;rl=[a,b];for(const q of rl)q.g.gain.cancelScheduledValues(ac.currentTime)}
      const t=ac.currentTime,D=vEnd>t?.7:1;rl[0].g.gain.setTargetAtTime((.1+.6*k)*D,t,.25);rl[1].g.gain.setTargetAtTime(h,t,.2)},
    heart(v=.7){tone(58,.16,.5*v,'sine',0,38);tone(50,.2,.38*v,'sine',.19,34)},eye(){tone(190,.5,.12,'sawtooth',0,70);noise(.4,.12,900,3,0,'bandpass',300)},
    scream(v=.75){return!!clip('vo','scream',v)},
    get muted(){return mute},
    vol(k,v){if(v===undefined)return VOL[k];on();VOL[k]=Math.max(0,Math.min(10,v));if(bus[k])bus[k].gain.setTargetAtTime(volG(k),ac.currentTime,.05);try{localStorage.setItem('azbati.vol',[VOL.m,VOL.s,VOL.v].join())}catch(e){}return VOL[k]},
    // الموسيقى ما تكمل والشاشة مسكرة
    wake(){if(ac&&ac.state!=='running')ac.resume().catch(()=>{})},
    sleep(v){if(!ac)return;if(v)return void ac.suspend().catch(()=>{});renew();setTimeout(()=>{if(ac&&!document.hidden&&(ac.state!=='running'||ac.currentTime===0))renew()},1200)},
    toggle(){on();mute=!mute;if(out)out.gain.value=mute?0:.7;try{localStorage.setItem('azbati.mute',mute?'1':'0')}catch(e){}return mute},
    stepS(sand=1){sand?noise(.09,.05+Math.random()*.025,1500+Math.random()*900,.8,0,'bandpass',600):noise(.035,.08,900+Math.random()*200,1.4)},
    thunder(){noise(1.1,.16,190,.5,0,'lowpass',70);noise(2.4,.2,110,.5,.35,'lowpass',45);noise(1.4,.09,150,.6,1.5,'lowpass',50)},
    slosh(){noise(.14,.045,500+Math.random()*250,5,0,'bandpass',950)},clank(){tone(1180,.16,.05,'triangle');tone(1730,.12,.03,'sine',.01)},coin(){tone(980,.07,.1);tone(1470,.18,.1,'square',.06)},
    beat(k){k===0?doum(0,.7):k===1?tak(0,.5):(noise(.07,.4,1300,.9),noise(.05,.25,1900,1,.012))},
    tap(){tone(520,.05,.08)},ok(n=0){const s=[0,2,4,7,9,12][Math.min(n,5)];tone(440*2**(s/12),.1,.13);tone(660*2**(s/12),.14,.1,'square',.06)},
    bad(){tone(150,.18,.16,'sawtooth',0,90)},water(d=.5){noise(d,.09,2400,.7);for(let i=0;i<d*16;i++){const f=320+Math.random()*500+i*18;tone(f,.05,.045,'sine',i/16,f*1.7)}},
    hay(){for(let i=0;i<4;i++)noise(.08,.14,2200,1,i*.09)},pour(){for(let i=0;i<8;i++)tone(500+i*50+Math.random()*30,.06,.05,'sine',i*.07)},
    stamp(){tone(90,.2,.6,'sine',0,40);noise(.08,.4,300,1)},engine(d=4){if(!ac)return;for(let i=0;i<d*9;i++)tone(52+Math.random()*5,.12,.13,'sawtooth',i/9)},
    grunt(){if(!ac)return;if(BK.vo?.buf&&Math.random()<.6&&clip('vo','camel',.7))return;const t=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(92,t);o.frequency.linearRampToValueAtTime(128,t+.25);o.frequency.linearRampToValueAtTime(74,t+.95);l.frequency.value=23;lg.gain.value=16;l.connect(lg);lg.connect(o.frequency);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.34,t+.12);g.gain.setValueAtTime(.3,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+1);for(const[f,q,v]of[[430,5,.7],[880,7,.4],[2100,6,.12]]){const b=ac.createBiquadFilter(),x=ac.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;x.gain.value=v;o.connect(b);b.connect(x);x.connect(g)}g.connect(bus.s);o.start(t);l.start(t);o.stop(t+1.05);l.stop(t+1.05)},
    call(ok){noise(.16,.24,ok?1500:800,3,0,'bandpass',ok?2600:500);tone(ok?620:260,.13,.12,'triangle',0,ok?900:180)},whip(){noise(.12,.4,3200,1,0,'highpass')},
    cheer(d=2,v=.2){if(d>2.5&&clip('vo','crowd',.9))return;noise(d,v,1000,.6);noise(d,v*.6,2200,1,.1)},horn(){tone(392,.5,.2,'sawtooth');tone(587,.6,.16,'sawtooth',.05)},
    win(){const m=[0,0,7,5,4,5,7,12];m.forEach((n,i)=>{tone(330*2**(n/12),.2,.17,'square',i*.15);tone(165*2**(n/12),.2,.14,'triangle',i*.15)});for(let i=0;i<8;i++){doum(i*.3,.45);tak(i*.3+.15,.2);tak(i*.3+.22,.14)}for(let i=0;i<22;i++)tone(i%2?1250:1050,.05,.04,'sine',1.3+i*.05)},
    lose(){[7,5,4,0].forEach((n,i)=>tone(262*2**(n/12),.26,.13,'triangle',i*.22))},
    // صوت كل شخصية: همهمة قصيرة بطبقته
    voice(w){const f={bean:620,bloom:760,yaddoh:330,dallah:300,arbab:170,suhail:220,khalfan:200,rocket:240}[w]||(210+w.length*14);for(let i=0;i<2;i++)tone(f*(.92+Math.random()*.2),.05,.035,'triangle',i*.055)},
    flap(){for(let i=0;i<7;i++)noise(.035,.06,1500+Math.random()*900,1.2,i*.05)},bark(){for(const w of[0,.17])tone(420,.09,.13,'sawtooth',w,190)},
    // جو المكان: عصافير الصبح، صرصور الليل، وطقطقة الضو
    amb(clock,fire,rain=0){if(!ac||clock<0)return;const t=ac.currentTime;if(t<nx)return;nx=t+.12;if(rain){noise(.22,.05,3400,.5);if(Math.random()<.5)tone(900+Math.random()*900,.03,.012,'sine')}
      if(fire<150&&Math.random()<.5)noise(.02,.1*(1-fire/150)+.01,1800+Math.random()*2500,3);
      if(clock>300&&clock<560&&Math.random()<.035){const f=2600+Math.random()*1400,n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)tone(f,.06,.022,'sine',i*.09,f*(1.12+Math.random()*.25))}
      if((clock>1150||clock<290)&&Math.random()<.09)for(let i=0;i<4;i++)tone(4300,.025,.011,'triangle',i*.045)},
    drums(on){drumOn=on;step=0;if(ac)drumT=ac.currentTime+.05},
    tick(heat=0,per=.85){if(!drumOn||!ac)return;const len=per/8;while(drumT<ac.currentTime+.12){const w=drumT-ac.currentTime,s=step%8;if(s===0)doum(w,.42);if(s===3||s===6)doum(w,.2+.1*heat);if(s===2||s===5||s===7||heat>.6)tak(w,.09+.07*heat);step++;drumT+=len}}}
})();
