// Every sound is made in code, no files.
let ac, out, noise; export let on = true;
try { on = localStorage.getItem('sd-arbab-sound') !== '0'; } catch {}
export function setSound(v) { on = v; try { localStorage.setItem('sd-arbab-sound', v ? '1' : '0'); } catch {} if (out) out.gain.value = v ? .7 : 0; }
export function wake() { // first tap only
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = on ? .7 : 0; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch { ac = null; }
}
const vary = () => 1 + (Math.random() - .5) * .06;
function tone(f, len, { to = f, vol = .25, type = 'triangle', at = 0 } = {}) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function hiss(len, f, { vol = .3, q = 1, type = 'bandpass', at = 0 } = {}) {
  const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .3); s.stop(t + len + .02);
}
const SCALE = [392, 440, 523, 587, 659];
const S = {
  step(n, item) {
    tone(SCALE[n] * vary(), .13, { vol: .2 });
    if (item === 'cup' || item === 'lid') hiss(.05, 900, { vol: .4 });
    if (item === 'ice') [0, .05, .11].forEach(at => tone(2300 * vary() + at * 3000, .05, { vol: .1, type: 'sine', at }));
    if (item === 'v60' || item === 'today') [0, .03, .06, .1, .13].forEach(at => hiss(.03, 2600 * vary(), { vol: .35, q: 3, at }));
    if (item === 'water') hiss(.36, 1300, { vol: .3, q: .8 });
  },
  served() { [523, 659, 784].forEach((f, i) => tone(f, .2, { vol: .2, at: i * .07 })); },
  slip() { tone(170, .18, { to: 110, vol: .35, type: 'square' }); },
  late() { tone(330, .3, { to: 160, vol: .3 }); },
  tick() { tone(980 * vary(), .04, { vol: .12, type: 'square' }); },
  stamp() { tone(150, .35, { to: 38, vol: .95, type: 'sine' }); hiss(.12, 420, { vol: .9, type: 'lowpass' }); },
  pick() { tone(620 * vary(), .06, { vol: .14 }); },
  change() { tone(500, .1, { to: 760, vol: .2 }); tone(760, .14, { to: 480, vol: .2, at: .11 }); },
  boss() { [110, 104, 98].forEach((f, i) => tone(f, .3, { vol: .5, type: 'sawtooth', at: i * .24 })); },
  won() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? .5 : .16, { vol: .24, at: i * .11 })); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, .32, { vol: .24, at: i * .17 })); },
};
export function play(name, ...a) { if (ac && on && ac.state === 'running') S[name](...a); }
