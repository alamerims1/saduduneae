import { newRound, tap, tick, select, DRINKS, ITEMS, TUNE, LEVELS, GUESTS } from './rules.js';
import { ART, STAR, cupArt } from './art.js';
import * as sound from './sound.js';

const $ = id => document.getElementById(id), game = $('game'), pad = $('pad'), fx = $('fx'), g = fx.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const STEP = 1 / 60, ORDER = ['morning', 'afternoon', 'night'];
let mode = 'loading', level = 'morning', s = newRound(level, 1), last = 0, bank = 0, freeze = 0, met = new Set();
// what is kept on this phone: { morning: { stars, score }, ... }
let save = {};
try { save = JSON.parse(localStorage.getItem('sd-arbab-levels')) || {}; const old = +localStorage.getItem('sd-arbab-best'); if (old && !save.open) save.open = { stars: 0, score: old }; } catch {}
const isOpen = l => { const i = ORDER.indexOf(l); return i < 1 || save[ORDER[i - 1]]?.stars > 0; };

const TALK = {
  dalloul: { late: ['وين طلبي؟', 'شاب شاربي وأنا أتريا!', 'تأخرت وايد!'], wrong: ['هب هذا طلبي!', 'شو هذا؟'], served: ['هيه، هذي هي!', 'زين والله!', 'كفو حبّوب!'] },
  yaddoh: { hello: 'على هونك يا ولدي', late: ['وينها يا ولدي؟', 'تعبت وأنا أتريا!'], wrong: ['لا يا ولدي، غلط!'], served: ['تسلم إيدك!', 'الله يعطيك العافية!'], change: ['لا لا، بدّلت رايي!', 'هونت، أبا غيره!'] },
  bloom: { hello: 'بسرعة! نقاطي دبل', late: ['بيب! خلص الوقت!'], wrong: ['بيب! طلب غلط!'], served: ['دبل النقاط!', 'بيب بيب، زين!'] },
  arbab: { late: ['بطيء!'], wrong: ['غلط، وانا أدري!'], served: ['همم… اللي بعده!', 'ما عليه… كمّل!'] },
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const lost = n => n < 6 ? 'الأرباب: ارجع تدرّب!' : n < 14 ? 'الأرباب: ما عليه، بس مرفوض.' : n < 22 ? 'الأرباب: زين… لا تخبر حد.' : 'الأرباب: خلص حبر الختم!';
const won = ['', 'الأرباب: عدّيت، بس بالغصب.', 'الأرباب: زين… لا تخبر حد.', 'الأرباب: خلاص، ما عندي كلام!'];

// ---- drawing the state
const set = m => { mode = game.dataset.mode = m; };
const pose = (e, key) => { if (e.dataset.show === key) return; e.dataset.show = key; for (const i of e.children) i.classList.toggle('on', (i.dataset.k || i.dataset.p) === key); };
const replay = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const GUEST_IMG = [...['dalloul', 'yaddoh', 'bloom'].flatMap(w => ['idle', 'happy', 'angry'].map(p => [w, p])), ['arbab', 'idle'], ['arbab', 'raise']];
$('seats').innerHTML = [0, 1].map(i => `<div class="seat" data-seat="${i}"><div class="guest who">${GUEST_IMG.map(([w, p]) => `<img data-k="${w}-${p}" src="img/${w}-${p}.webp" alt="${p === 'idle' ? GUESTS[w].name : ''}">`).join('')}</div><div class="counter"></div><svg class="cup" viewBox="0 0 120 170" aria-hidden="true"></svg><b class="gain"></b><div class="ticket"><h3></h3><ol class="steps"></ol><div class="time"><i></i></div><span class="mark">مرفوض</span></div><p class="say"></p></div>`).join('');
const seats = [...$('seats').children].map(root => ({ root, guest: root.querySelector('.guest'), cup: root.querySelector('.cup'), ticket: root.querySelector('.ticket'), title: root.querySelector('h3'), steps: root.querySelector('.steps'), time: root.querySelector('.time'), fill: root.querySelector('.time i'), say: root.querySelector('.say'), gain: root.querySelector('.gain'), talk: 0, ticks: 0 }));
const mood = (i, m) => { const w = s.seats[i].who; pose(seats[i].guest, w + '-' + (w === 'arbab' ? (m === 'angry' ? 'raise' : 'idle') : m)); seats[i].guest.classList.toggle('angry', m === 'angry'); };
function say(i, text) { const v = seats[i]; v.say.textContent = text; v.say.classList.add('on'); v.talk = 1.1; }
function toast(text) { $('toast').textContent = text; replay($('toast'), 'on'); }

pad.innerHTML = ITEMS.map(k => `<button data-i="${k}">${ART[k].svg}<span>${ART[k].name}</span></button>`).join('');
const buttons = Object.fromEntries([...pad.children].map(b => [b.dataset.i, b]));
function layPad(first) { s.grid.forEach((k, i) => { const b = buttons[k]; if (b.style.order !== String(i)) { b.style.order = i; if (!first) replay(b, 'moved'); } }); }

function showOrder(i) { // the ticket and an empty cup; also used when a guest changes the order
  const q = s.seats[i], v = seats[i], d = DRINKS[q.drink];
  v.title.textContent = d.name; v.steps.innerHTML = d.steps.map(k => `<li>${ART[k].svg}</li>`).join('');
  v.ticket.className = 'ticket' + (q.free ? ' free' : ''); replay(v.ticket, 'in');
  v.cup.innerHTML = cupArt(q.drink === 'iced'); v.cup.classList.remove('out'); showSteps(i);
}
function enter(i) {
  const q = s.seats[i], v = seats[i];
  v.root.classList.remove('empty'); v.guest.dataset.who = q.who; mood(i, 'idle'); replay(v.guest, 'in'); v.ticks = 0; showOrder(i); layPad();
  if (TALK[q.who].hello && !met.has(q.who)) { met.add(q.who); say(i, TALK[q.who].hello); v.talk = 1.6; }
}
function showSteps(i) {
  const q = s.seats[i], steps = DRINKS[q.drink]?.steps; if (!steps) return;
  [...seats[i].steps.children].forEach((li, n) => { li.className = n < q.step ? 'done' : n === q.step && i === s.active ? 'now' : ''; });
  if (i === 0) for (const k in buttons) buttons[k].classList.toggle('hint', q.free && q.phase === 'wait' && k === steps[q.step]);
}
function showActive() { seats.forEach((v, i) => { v.root.classList.toggle('active', i === s.active && s.seats[i]?.phase === 'wait'); if (s.seats[i]?.drink) showSteps(i); }); }
function showScore() {
  $('score').textContent = s.score; $('streak').textContent = s.streak > 1 ? `×${s.streak}` : '';
  const L = LEVELS[level]; $('rest').textContent = s.bossOn ? `الأرباب ${s.boss}/${L.boss}` : L.guests === Infinity ? '' : `باجي ${L.guests - s.done}`;
  [...$('stamps').children].forEach((e, i) => e.classList.toggle('on', i < s.stamps)); $('stamps').setAttribute('aria-label', `الأختام: ${s.stamps} من ${TUNE.stamps}`);
}

// ---- flying bits: one fixed pool, nothing is created during play
const bits = Array.from({ length: 48 }, () => ({ life: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, r: 0, c: '' })); let nextBit = 0, live = false;
function burst(el, n, colors, power) {
  if (calm.matches) return; const r = el.getBoundingClientRect(), o = game.getBoundingClientRect();
  for (let i = 0; i < n; i++) { const b = bits[nextBit++ % bits.length], a = -Math.PI * Math.random(); b.life = .5 + Math.random() * .4; b.x = r.left - o.left + r.width / 2; b.y = r.top - o.top + r.height * .4; const v = power * (.4 + Math.random() * .6); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v - 60; b.a = a; b.va = (Math.random() - .5) * 14; b.r = 5 + Math.random() * 4; b.c = colors[i % colors.length]; }
  live = true;
}
function size() { const k = Math.min(devicePixelRatio || 1, 2); fx.width = game.clientWidth * k; fx.height = game.clientHeight * k; g.setTransform(k, 0, 0, k, 0, 0); }
function drawBits(dt) {
  if (!live) return; g.clearRect(0, 0, game.clientWidth, game.clientHeight); live = false;
  for (const b of bits) { if (b.life <= 0) continue; live = true; b.life -= dt; b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; g.globalAlpha = Math.max(0, Math.min(1, b.life * 5)); g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * .68, b.a, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
const shake = () => { if (!calm.matches) $('game').animate([0, 9, -8, 6, -4, 2, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? 5 : -4}px)` })).concat({ transform: 'none' }), 250); };

// ---- what each rule event looks and sounds like
const boss = $('boss');
function react(events) {
  for (const e of events) {
    const v = seats[e.seat], q = s.seats[e.seat], talk = TALK[q?.who];
    if (e.type === 'enter') enter(e.seat);
    else if (e.type === 'select') sound.play('pick');
    else if (e.type === 'leave') { v.root.classList.add('empty'); boss.className = 'who'; showScore(); }
    else if (e.type === 'hide') v.ticket.classList.add('quiz');
    else if (e.type === 'change') { showOrder(e.seat); v.cup.querySelectorAll('[data-i=cup]').forEach(x => x.classList.add('on')); say(e.seat, pick(talk.change)); sound.play('change'); v.ticks = 0; mood(e.seat, 'happy'); }
    else if (e.type === 'right') { v.cup.querySelectorAll(`[data-i=${e.item}]`).forEach(x => x.classList.add('on')); if (e.item === 'water') v.cup.querySelectorAll('[data-i=v60],[data-i=today]').forEach(x => x.classList.remove('on')); sound.play('step', e.step - 1, e.item); }
    else if (e.type === 'served') {
      showScore(); sound.play('served'); mood(e.seat, 'happy'); replay(v.guest, 'hop'); pose($('maker'), 'wave'); replay($('maker'), 'hop'); v.cup.classList.add('out'); burst(v.cup, 14, ['#4a2a1a', '#6b3d22', '#8a5a3b'], 420);
      v.gain.textContent = '+' + e.gain; replay(v.gain, 'on'); if (q.free || s.streak === 5) say(e.seat, 'قهوتك زاهبة'); else say(e.seat, pick(talk.served));
      setTimeout(() => { pose($('maker'), 'idle'); $('maker').classList.remove('hop'); v.guest.classList.remove('hop'); }, 690);
    }
    else if (e.type === 'soft' || e.type === 'slip') { replay(buttons[e.item], 'bad'); sound.play('slip'); }
    else if (e.type === 'late' || e.type === 'wrong') { showScore(); mood(e.seat, 'angry'); pose(boss, 'idle'); boss.className = `who on ${s.seats.length > 1 ? 's' + e.seat : ''}`; say(e.seat, pick(talk[e.type])); if (e.type === 'late') sound.play('late'); }
    else if (e.type === 'stamp') { pose(boss, 'hit'); boss.classList.add('hit'); v.ticket.classList.remove('quiz'); v.ticket.classList.add('no'); showScore(); sound.play('stamp'); burst(v.ticket, 12, ['#b23a22', '#8e2c18'], 380); if (!calm.matches) freeze = .08; shake(); }
    else if (e.type === 'boss') { $('stage').dataset.seats = 1; seats.forEach(v => v.root.classList.add('empty')); showScore(); toast('الحين دوري! ثلاث طلبات'); sound.play('boss'); }
    else if (e.type === 'over' || e.type === 'won') end();
  }
  if (events.length) showActive();
}
function show(dt) {
  s.seats.forEach((q, i) => {
    const v = seats[i];
    if (q.phase === 'wait' && !q.free) {
      v.fill.style.transform = `scaleX(${q.left})`; v.time.classList.toggle('low', q.left < .28);
      if (v.talk <= 0 || q.left < .45) mood(i, q.left < .45 ? 'angry' : 'idle');
      if (q.left < .28 && !s.stamping && v.ticks < Math.ceil((.28 - q.left) / .07)) { v.ticks++; sound.play('tick'); }
    }
    if (v.talk > 0 && (v.talk -= dt) <= 0) v.say.classList.remove('on');
  });
  if (s.stamping && !s.stamping.hit && s.stamping.at > .3) pose(boss, 'raise');
  if (s.stamping && s.stamping.at > 1.32) boss.className = 'who';
}

// ---- flow
const stars = n => [1, 2, 3].map(i => STAR(i <= n)).join('');
const CAST = { morning: ['dalloul-happy'], afternoon: ['yaddoh-happy', 'bloom-idle'], night: ['arbab-raise'] }, TINT = { morning: '#f0cf9f', afternoon: '#e89b58', night: '#432a1d', open: '#f2eadb' };
function showLevels() {
  game.dataset.level = '';
  $('list').innerHTML = Object.keys(LEVELS).map(l => { const L = LEVELS[l], ok = isOpen(l), b = save[l]; return `<button class="${l}${ok ? '' : ' lock'}" data-l="${l}" style="--b:${TINT[l]}"${ok ? '' : ' aria-disabled="true"'}><b>${L.name}</b><span>${!ok ? 'خذ نجمة من اللي قبلها' : l === 'open' && b ? 'أحسن رقم: ' + b.score : L.note}</span>${l === 'open' ? '' : `<div class="stars" role="img" aria-label="${b?.stars || 0} نجوم من 3">${stars(b?.stars || 0)}</div>`}${(CAST[l] || []).map(c => `<img src="img/${c}.webp" alt="">`).join('')}</button>`; }).join('');
  set('levels');
}
$('list').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (isOpen(b.dataset.l)) start(b.dataset.l); else b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 160); };
function start(l) {
  sound.wake(); level = l; s = newRound(l, (Date.now() ^ Math.random() * 1e9) | 0); bank = freeze = 0; met.clear();
  game.dataset.level = l; $('stage').dataset.seats = s.seats.length; boss.className = 'who'; pose($('maker'), 'idle');
  seats.forEach(v => { v.root.className = 'seat empty'; v.say.classList.remove('on'); v.gain.classList.remove('on'); v.talk = 0; }); for (const k in buttons) buttons[k].className = '';
  layPad(true); showScore(); set('play'); size(); toast(l === 'afternoon' ? 'اختر الزبون بصبعك' : LEVELS[l].name);
}
function end() {
  const old = save[level] || { stars: 0, score: 0 }, record = s.score > old.score, i = ORDER.indexOf(level), next = ORDER[i + 1];
  save[level] = { stars: Math.max(old.stars, s.stars), score: Math.max(old.score, s.score) }; try { localStorage.setItem('sd-arbab-levels', JSON.stringify(save)); } catch {}
  $('verdict').textContent = s.won ? won[s.stars] : lost(s.served); $('yes').hidden = !(s.won && level === 'night');
  $('stars').className = 'stars'; $('stars').innerHTML = level === 'open' ? '' : stars(s.stars); $('final').textContent = s.score; $('record').textContent = record ? 'رقم يديد!' : `أحسن رقم: ${old.score}`; $('served').textContent = s.served; $('chain').textContent = s.bestStreak;
  $('next').textContent = s.won && next ? LEVELS[next].name + '!' : 'مرة ثانية'; $('next').dataset.l = s.won && next ? next : level; $('again').hidden = !(s.won && next);
  sound.play(s.won ? 'won' : 'over'); set('over'); const late = document.querySelectorAll('#over button'); late.forEach(b => { b.disabled = true; }); setTimeout(() => late.forEach(b => { b.disabled = false; }), 350); // a late tap on an ingredient must not restart
}
const pause = () => { if (mode === 'play') set('pause'); };

pad.addEventListener('animationend', e => { if (e.animationName === 'shake') e.target.classList.remove('bad'); });
pad.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) press(b); });
pad.addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail === 0) press(b); }); // keyboard
function press(b) { if (mode !== 'play') return; sound.wake(); b.classList.add('tap'); setTimeout(() => b.classList.remove('tap'), 110); react(tap(s, b.dataset.i)); }
$('stage').addEventListener('pointerdown', e => { if (mode !== 'play' || s.seats.length < 2) return; const r = $('stage').getBoundingClientRect(); react(select(s, e.clientX > r.left + r.width / 2 ? 0 : 1)); });
$('play').onclick = () => { sound.wake(); showLevels(); };
$('next').onclick = () => start($('next').dataset.l); $('again').onclick = () => start(level);
document.querySelectorAll('.toLevels').forEach(b => { b.onclick = showLevels; });
$('resume').onclick = () => { sound.wake(); last = 0; set('play'); };
$('stop').onclick = pause;
const showSound = () => $('sound').setAttribute('aria-pressed', sound.on);
$('sound').onclick = () => { sound.wake(); sound.setSound(!sound.on); showSound(); }; showSound();
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('blur', pause);
document.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', size); size();

function advance(dt) { // seconds of play, in fixed steps
  if (freeze > 0) { freeze -= dt; return; }
  bank += Math.min(dt, .1);
  while (bank >= STEP && mode === 'play' && freeze <= 0) { bank -= STEP; react(tick(s, STEP)); }
  if (mode === 'play') show(dt);
}
requestAnimationFrame(function frame(t) { requestAnimationFrame(frame); const dt = last ? (t - last) / 1000 : 0; last = t; if (mode === 'play') advance(dt); drawBits(Math.min(dt, .05)); });

await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
$('play').disabled = false; $('play').textContent = 'العب'; set('title');
window.__game = { get s() { return s; }, get mode() { return mode; }, steps: DRINKS, start }; // for tests
