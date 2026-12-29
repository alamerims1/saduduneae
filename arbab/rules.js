// Game rules only: no screen, no sound. Runs in Node for tests.
export const TUNE = {
  least: 1.2, iced: .5,                    // shortest wait in seconds, extra time for the longer order
  easyEvery: 5, easy: 1.35,                // every fifth guest is a breather
  showLeast: .9, showFaster: .94,          // how the recipe's time on the ticket shrinks
  stamps: 3, order: 10, speed: 10, streak: 2, streakMax: 10,
  serve: .75, stamp: 1.7, hit: .62, early: .12, grace: .35, enter: .45,
};
export const DRINKS = {
  v60: { name: 'V60 حار', steps: ['cup', 'v60', 'water', 'lid'] },
  iced: { name: 'V60 بارد', steps: ['cup', 'ice', 'v60', 'water', 'lid'] },
  today: { name: 'قهوة اليوم', steps: ['cup', 'today', 'water', 'lid'] },
};
export const ITEMS = ['cup', 'ice', 'lid', 'v60', 'today', 'water'];
export const GUESTS = { // wait: patience, pay: points, changes: chance of a new order after the cup is down
  dalloul: { name: 'دلّول', wait: 1, pay: 1, changes: 0 },
  yaddoh: { name: 'يدّوه', wait: 1.45, pay: 1, changes: .6 },
  bloom: { name: 'بلوم', wait: .72, pay: 2, changes: 0 },
  arbab: { name: 'الأرباب', wait: 1, pay: 2, changes: 0 },
};
// patience: seconds for the first guest, faster: kept per guest, hideFrom/swapFrom: guest number, boss: orders Al Arbab asks for at the end
export const LEVELS = {
  morning: { name: 'الصبح', note: 'زبون واحد، وعلى هونك', guests: 14, seats: 1, patience: 8.5, faster: .96, hideFrom: 99, showFor: 9, swapFrom: 99, free: true, boss: 0,
    script: [['dalloul', 'v60'], ['dalloul', 'today'], ['dalloul', 'iced'], ['yaddoh', 'v60'], ['bloom', 'today']] },
  afternoon: { name: 'العصر', note: 'زبونين مرة وحدة', guests: 18, seats: 2, patience: 14.5, faster: .978, hideFrom: 6, showFor: 2.8, swapFrom: 99, boss: 0,
    script: [['dalloul', 'today'], ['yaddoh', 'iced'], ['dalloul', 'v60'], ['bloom', 'today']] },
  night: { name: 'ليلة الزحمة', note: 'أسرع شي، والأرباب في آخرها', guests: 20, seats: 2, patience: 11, faster: .968, hideFrom: 2, showFor: 2.4, swapFrom: 7, boss: 3, bossWait: 5, script: [] },
  open: { name: 'جولة مفتوحة', note: 'العب لين ثالث ختم', guests: Infinity, seats: 1, patience: 8, faster: .94, hideFrom: 6, showFor: 2.2, swapFrom: 10, free: true, boss: 0,
    script: [['dalloul', 'v60'], ['dalloul', 'today'], ['dalloul', 'iced']] },
};

const random = s => { // mulberry32 on the state, so a seed replays a round
  let t = s.seed = (s.seed + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const choose = (s, a) => a[Math.floor(random(s) * a.length)];
const other = (s, d) => choose(s, Object.keys(DRINKS).filter(k => k !== d));

export function newRound(level, seed) {
  const L = LEVELS[level], s = { level, seed: seed | 0, time: 0, came: 0, done: 0, active: 0, seats: Array.from({ length: L.seats }, () => empty(0)), stamping: null, boss: 0, bossOn: false,
    grid: [...ITEMS], score: 0, streak: 0, bestStreak: 0, served: 0, stamps: 0, early: null, over: false, won: false, stars: 0 };
  if (L.seats > 1) s.seats[1].at = -1.6; // the second guest walks in a little later
  return s;
}
const empty = at => ({ phase: 'empty', at, who: '', drink: '', last: '', step: 0, patience: 1, left: 1, wait: 0, hidden: false, show: 9, free: false, change: false, grace: 0, was: '', n: -1 });

function enter(s, i, out) {
  const L = LEVELS[s.level], q = s.seats[i], last = q.drink; let who, drink, n;
  if (s.bossOn) { n = 1; who = 'arbab'; drink = other(s, last); q.wait = L.bossWait; q.show = 1.5; q.free = false; q.change = false; }
  else {
    n = s.came++; [who, drink] = L.script[n] || [];
    if (!who) { const taken = s.seats.map((x, k) => k !== i && x.phase !== 'empty' ? x.who : ''), pool = ['dalloul', 'dalloul', 'yaddoh', 'bloom'].filter(k => !taken.includes(k)); who = choose(s, pool); drink = random(s) < .3 ? choose(s, Object.keys(DRINKS)) : other(s, last); }
    const g = GUESTS[who], easy = n > 0 && n % TUNE.easyEvery === 0;
    q.wait = Math.max(TUNE.least, L.patience * L.faster ** Math.max(0, n - 1)) * g.wait * (easy ? TUNE.easy : 1);
    q.free = !!L.free && n === 0; q.change = random(s) < g.changes || L.script[n]?.[0] === 'yaddoh';
    q.show = n >= L.hideFrom && !easy ? Math.max(TUNE.showLeast, L.showFor * TUNE.showFaster ** (n - L.hideFrom)) : Infinity;
    if (n >= L.swapFrom && !easy) { const a = Math.floor(random(s) * 6), b = (a + 1 + Math.floor(random(s) * 5)) % 6; [s.grid[a], s.grid[b]] = [s.grid[b], s.grid[a]]; }
  }
  Object.assign(q, { phase: 'wait', at: 0, who, drink, step: 0, left: 1, patience: q.wait + (drink === 'iced' ? TUNE.iced : 0), hidden: false, grace: 0, was: '', n });
  if (s.seats[s.active].phase !== 'wait') s.active = i;
  out.push({ type: 'enter', seat: i });
}

function reject(s, i, why, out) { s.seats[i].phase = 'stamp'; s.stamping = { seat: i, at: 0, hit: false }; s.streak = 0; s.early = null; out.push({ type: why, seat: i }); }
function handOver(s, i) { const k = s.seats.findIndex((q, j) => j !== i && q.phase === 'wait'); if (k >= 0) s.active = k; }

export function select(s, i) {
  if (s.over || !s.seats[i] || s.seats[i].phase !== 'wait' || s.active === i) return [];
  s.active = i; return [{ type: 'select', seat: i }];
}

export function tap(s, item) {
  const out = [];
  if (s.over || s.stamping) return out;
  const i = s.active, q = s.seats[i];
  if (q.phase !== 'wait') { if (q.phase === 'serve' && TUNE.serve - q.at <= TUNE.early) s.early = item; return out; }
  const steps = DRINKS[q.drink].steps;
  if (item !== steps[q.step]) {
    if (q.free) out.push({ type: 'soft', item });                       // the very first order cannot be lost
    else if (q.grace > 0 && item === q.was) return out;                 // the thumb was already on its way when she changed her mind
    else { out.push({ type: 'slip', item }); reject(s, i, 'wrong', out); }
    return out;
  }
  q.step++; q.grace = 0; out.push({ type: 'right', item, step: q.step, seat: i });
  if (q.step === steps.length) {
    s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak); s.served++; s.done++; if (s.bossOn) s.boss++;
    const gain = (TUNE.order + (q.free ? 0 : Math.round(TUNE.speed * q.left)) + Math.min(TUNE.streakMax, (s.streak - 1) * TUNE.streak)) * GUESTS[q.who].pay;
    s.score += gain; q.phase = 'serve'; q.at = 0; out.push({ type: 'served', gain, seat: i }); handOver(s, i);
  } else if (q.change && q.step === 1) {
    q.change = false; q.was = steps[1]; q.grace = TUNE.grace; q.drink = other(s, q.drink); q.at = Math.max(0, q.at - q.patience * .3); q.hidden = false;
    if (q.show !== Infinity) q.show = q.at + Math.max(1.2, q.show); out.push({ type: 'change', seat: i });
  }
  return out;
}

function finish(s, won, out) { s.over = true; s.won = won; s.stars = won ? TUNE.stamps - s.stamps : 0; out.push({ type: won ? 'won' : 'over' }); }

export function tick(s, dt) {
  const out = [], L = LEVELS[s.level];
  if (s.over) return out;
  s.time += dt;
  if (s.stamping) { // everybody freezes while he stamps
    const p = s.stamping; p.at += dt;
    if (!p.hit && p.at >= TUNE.hit) { p.hit = true; s.stamps++; out.push({ type: 'stamp', seat: p.seat }); }
    if (p.at >= TUNE.stamp) {
      s.stamping = null; if (s.stamps >= TUNE.stamps) { finish(s, false, out); return out; }
      const q = s.seats[p.seat]; q.phase = 'empty'; q.at = 0; if (!s.bossOn) s.done++; handOver(s, p.seat); out.push({ type: 'leave', seat: p.seat });
    }
    return out;
  }
  for (let i = 0; i < s.seats.length; i++) {
    const q = s.seats[i]; q.at += dt;
    if (q.phase === 'wait') {
      q.grace -= dt; q.left = q.free ? 1 : Math.max(0, 1 - q.at / q.patience);
      if (!q.hidden && !q.free && q.at > q.show) { q.hidden = true; out.push({ type: 'hide', seat: i }); }
      if (q.left === 0) { reject(s, i, 'late', out); return out; }
    } else if (q.phase === 'serve' && q.at >= TUNE.serve) { q.phase = 'empty'; q.at = TUNE.enter; out.push({ type: 'leave', seat: i }); }
    if (q.phase === 'empty' && q.at >= TUNE.enter && (s.bossOn ? s.boss < L.boss : s.came < L.guests)) {
      enter(s, i, out); if (s.early && s.active === i) { const e = s.early; s.early = null; out.push(...tap(s, e)); }
    }
  }
  if (s.seats.every(q => q.phase === 'empty') && (s.bossOn ? s.boss >= L.boss : s.came >= L.guests)) {
    if (L.boss && !s.bossOn) { s.bossOn = true; s.active = 0; s.seats = [empty(-1.5)]; out.push({ type: 'boss' }); } else finish(s, true, out);
  }
  return out;
}
