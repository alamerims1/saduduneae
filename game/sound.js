// المؤثرات كلها من الكود، والموسيقى ملفين من تأليفنا: mus_day وmus_night
const Snd=(()=>{
  let ac,out,mute=false,nb,drumOn=0,drumT=0,step=0;
  // الموسيقى: لحن للنهار ولحن لليل. كل لحن ينعاد مرتين وبعدها هدوء، عشان ما يمل
  const MUS={day:{len:58.53659375,v:.17},night:{len:42.85715625,v:.13}},PAD=.5,REST=30;
  let musOff=false,cur=null,want=null,restT=0;
  try{mute=localStorage.getItem('azbati.mute')==='1';musOff=localStorage.getItem('azbati.nomusic')==='1'}catch(e){}
  function load(k){const m=MUS[k];if(m.buf||m.busy||m.fail>2)return;m.busy=true;
    fetch('mus_'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((y,n)=>ac.decodeAudioData(a,y,n))).then(b=>{m.buf=b}).catch(()=>{m.fail=(m.fail||0)+1}).then(()=>{m.busy=false})}
  function stopMus(f){if(!cur)return;const t=ac.currentTime,g=cur.g.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,f/4);cur.s.stop(t+f*1.5);cur=null}
  function mus(k){if(!ac||ac.state!=='running')return;if(mute||musOff)k=null;const t=ac.currentTime;
    if(k!==want){want=k;restT=0;stopMus(k?2.5:.8)}
    if(!k)return;
    if(cur){if(t>cur.end){stopMus(3);restT=t+REST}return}
    if(t<restT)return;const m=MUS[k];if(!m.buf)return load(k);
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=m.buf;s.loop=true;s.loopStart=PAD;s.loopEnd=PAD+m.len;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(m.v,t+1.2);s.connect(g);g.connect(out);s.start(t,PAD);cur={s,g,end:t+m.len*2-1}}
  function on(){
    if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=mute?0:.7;
      const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);
      nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;wind()}
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }
  const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  function tone(f,d=.12,v=.2,type='square',when=0,to){if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,.005,v,d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)}
  function noise(d=.1,v=.2,f=1200,q=1,when=0,type='bandpass',to){if(!ac)return;const t=ac.currentTime+when,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;env(g,t,.008,v,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+d+.05)}
  function wind(){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();s.buffer=nb;s.loop=true;b.type='lowpass';b.frequency.value=320;g.gain.value=.05;l.frequency.value=.11;lg.gain.value=.025;l.connect(lg);lg.connect(g.gain);s.connect(b);b.connect(g);g.connect(out);s.start();l.start()}
  const doum=(w=0,v=.5)=>{tone(120,.24,v,'sine',w,48);noise(.03,v*.3,400,1,w)},tak=(w=0,v=.16)=>noise(.05,v,2600,2.5,w);
  return{on,mus,get muted(){return mute},get musicOff(){return musOff},
    toggleMusic(){on();musOff=!musOff;try{localStorage.setItem('azbati.nomusic',musOff?'1':'0')}catch(e){}return musOff},
    // الموسيقى ما تكمل والشاشة مسكرة
    wake(){if(ac&&ac.state!=='running')ac.resume().catch(()=>{})},
    sleep(v){if(ac)(v?ac.suspend():ac.resume()).catch(()=>{})},
    toggle(){on();mute=!mute;if(out)out.gain.value=mute?0:.7;try{localStorage.setItem('azbati.mute',mute?'1':'0')}catch(e){}return mute},
    stepS(sand=1){sand?noise(.09,.05+Math.random()*.025,1500+Math.random()*900,.8,0,'bandpass',600):noise(.035,.08,900+Math.random()*200,1.4)},
    thunder(){noise(1.1,.16,190,.5,0,'lowpass',70);noise(2.4,.2,110,.5,.35,'lowpass',45);noise(1.4,.09,150,.6,1.5,'lowpass',50)},
    slosh(){noise(.14,.045,500+Math.random()*250,5,0,'bandpass',950)},clank(){tone(1180,.16,.05,'triangle');tone(1730,.12,.03,'sine',.01)},coin(){tone(980,.07,.1);tone(1470,.18,.1,'square',.06)},
    beat(k){k===0?doum(0,.7):k===1?tak(0,.5):(noise(.07,.4,1300,.9),noise(.05,.25,1900,1,.012))},
    tap(){tone(520,.05,.08)},ok(n=0){const s=[0,2,4,7,9,12][Math.min(n,5)];tone(440*2**(s/12),.1,.13);tone(660*2**(s/12),.14,.1,'square',.06)},
    bad(){tone(150,.18,.16,'sawtooth',0,90)},water(d=.5){noise(d,.09,2400,.7);for(let i=0;i<d*16;i++){const f=320+Math.random()*500+i*18;tone(f,.05,.045,'sine',i/16,f*1.7)}},
    hay(){for(let i=0;i<4;i++)noise(.08,.14,2200,1,i*.09)},pour(){for(let i=0;i<8;i++)tone(500+i*50+Math.random()*30,.06,.05,'sine',i*.07)},
    stamp(){tone(90,.2,.6,'sine',0,40);noise(.08,.4,300,1)},engine(d=4){if(!ac)return;for(let i=0;i<d*9;i++)tone(52+Math.random()*5,.12,.13,'sawtooth',i/9)},
    grunt(){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(92,t);o.frequency.linearRampToValueAtTime(128,t+.25);o.frequency.linearRampToValueAtTime(74,t+.95);l.frequency.value=23;lg.gain.value=16;l.connect(lg);lg.connect(o.frequency);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.34,t+.12);g.gain.setValueAtTime(.3,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+1);for(const[f,q,v]of[[430,5,.7],[880,7,.4],[2100,6,.12]]){const b=ac.createBiquadFilter(),x=ac.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;x.gain.value=v;o.connect(b);b.connect(x);x.connect(g)}g.connect(out);o.start(t);l.start(t);o.stop(t+1.05);l.stop(t+1.05)},
    call(ok){noise(.16,.24,ok?1500:800,3,0,'bandpass',ok?2600:500);tone(ok?620:260,.13,.12,'triangle',0,ok?900:180)},whip(){noise(.12,.4,3200,1,0,'highpass')},
    cheer(d=2,v=.2){noise(d,v,1000,.6);noise(d,v*.6,2200,1,.1)},horn(){tone(392,.5,.2,'sawtooth');tone(587,.6,.16,'sawtooth',.05)},
    win(){const m=[0,0,7,5,4,5,7,12];m.forEach((n,i)=>{tone(330*2**(n/12),.2,.17,'square',i*.15);tone(165*2**(n/12),.2,.14,'triangle',i*.15)});for(let i=0;i<8;i++){doum(i*.3,.45);tak(i*.3+.15,.2);tak(i*.3+.22,.14)}for(let i=0;i<22;i++)tone(i%2?1250:1050,.05,.04,'sine',1.3+i*.05)},
    lose(){[7,5,4,0].forEach((n,i)=>tone(262*2**(n/12),.26,.13,'triangle',i*.22))},
    // صوت كل شخصية: همهمة قصيرة بطبقته
    voice(w){const f={bean:620,bloom:760,yaddoh:330,dallah:300,arbab:170,suhail:220,khalfan:200,rocket:240}[w]||(210+w.length*14);for(let i=0;i<2;i++)tone(f*(.92+Math.random()*.2),.05,.035,'triangle',i*.055)},
    flap(){for(let i=0;i<7;i++)noise(.035,.06,1500+Math.random()*900,1.2,i*.05)},bark(){for(const w of[0,.17])tone(420,.09,.13,'sawtooth',w,190)},
    // جو المكان: عصافير الصبح، صرصور الليل، وطقطقة الضو
    amb(clock,fire,rain=0){if(!ac||clock<0)return;const t=ac.currentTime;if(t<(this.nx||0))return;this.nx=t+.12;if(rain){noise(.22,.05,3400,.5);if(Math.random()<.5)tone(900+Math.random()*900,.03,.012,'sine')}
      if(fire<150&&Math.random()<.5)noise(.02,.1*(1-fire/150)+.01,1800+Math.random()*2500,3);
      if(clock>300&&clock<560&&Math.random()<.035){const f=2600+Math.random()*1400,n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)tone(f,.06,.022,'sine',i*.09,f*(1.12+Math.random()*.25))}
      if((clock>1150||clock<290)&&Math.random()<.09)for(let i=0;i<4;i++)tone(4300,.025,.011,'triangle',i*.045)},
    drums(on){drumOn=on;step=0;if(ac)drumT=ac.currentTime+.05},
    tick(heat=0,per=.85){if(!drumOn||!ac)return;const len=per/8;while(drumT<ac.currentTime+.12){const w=drumT-ac.currentTime,s=step%8;if(s===0)doum(w,.42);if(s===3||s===6)doum(w,.2+.1*heat);if(s===2||s===5||s===7||heat>.6)tak(w,.09+.07*heat);step++;drumT+=len}}}
})();
