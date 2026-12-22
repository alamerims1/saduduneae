'use strict';
// النسيج كله مرسوم بالكود: كل مربع في الشبكة غرزة صوف.
const token = name => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
const WOOL = { r: token('rust'), k: token('coffee'), w: token('cream'), s: token('sand') };
const FIELD = 'k'; // لون أرضية النسيج
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = id => document.getElementById(id);
const arabic = n => Number(n).toLocaleString('ar-EG');
const mod = (a, b) => ((a % b) + b) % b;

// --- نقشات السدو: كل دالة تاخذ العمود والصف وترجع لون الغرزة ---
const plain = c => () => c;
const teeth = (a, b) => x => (mod(x, 6) < 3 ? a : b);
const zigzag = (h, a, b) => (x, y) => (Math.abs(mod(x, h * 2) - h) > y ? a : b);
const diamonds = h => (x, y) => {
  const mid = (h - 1) / 2;
  const d = Math.abs(mod(x, h + 1) - (h + 1) / 2) + Math.abs(y - mid);
  if (d < mid * 0.24) return 's';
  if (d < mid * 0.52) return 'k';
  if (d < mid * 0.8) return 'w';
  if (d < mid * 1.06) return 'r';
  return 'k';
};
const BORDER = [
  [2, plain('k')], [2, teeth('w', 'k')], [1, plain('k')], [1, plain('s')], [1, plain('k')],
  [5, zigzag(5, 'w', 'r')], [1, plain('k')], [13, diamonds(13)], [1, plain('k')],
  [5, zigzag(5, 'r', 'w')], [1, plain('k')], [1, plain('s')], [1, plain('k')], [2, teeth('w', 'k')], [2, plain('k')],
];
const height = bands => bands.reduce((n, [h]) => n + h, 0);
const pick = (bands, x, y) => {
  for (const [h, fn] of bands) { if (y < h) return fn(x, y); y -= h; }
  return FIELD;
};

// غرزة وحدة: خيط مايل، وكل خيط درجته تختلف شوي مثل الصوف الصدقي.
const noise = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function stitch(ctx, x, y, size, color) {
  const px = x * size, py = y * size;
  ctx.fillStyle = WOOL[color];
  ctx.fillRect(px, py, size + 0.6, size + 0.6);
  const slant = y % 2 ? 1 : -1;
  ctx.lineWidth = Math.max(0.7, size * 0.17);
  ctx.strokeStyle = color === 'k' ? `rgba(255,235,210,${0.05 + noise(x, y) * 0.13})` : `rgba(20,5,0,${0.10 + noise(x, y) * 0.24})`;
  ctx.beginPath();
  ctx.moveTo(px + size / 2 - slant * size * 0.4, py + size);
  ctx.lineTo(px + size / 2 + slant * size * 0.4, py);
  ctx.stroke();
}
function fit(canvas) {
  const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(box.width * dpr);
  canvas.height = Math.round(box.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w: box.width, h: box.height };
}

// يحوّل الكلام لغرز: يرسمه صغير، وكل بكسل مليان يصير غرزة.
function letters(lines, cols, rows) {
  const c = document.createElement('canvas');
  c.width = cols; c.height = rows;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#000';
  let size = 200, boxes;
  for (; size > 8; size--) {
    x.font = `700 ${size}px Reem`;
    boxes = lines.map(t => x.measureText(t));
    const total = boxes.reduce((n, m) => n + m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 0) + (lines.length - 1) * size * 0.16;
    const wide = Math.max(...boxes.map(m => m.actualBoundingBoxLeft + m.actualBoundingBoxRight));
    if (total <= rows && wide <= cols) { boxes.total = total; break; }
  }
  let y = (rows - boxes.total) / 2;
  lines.forEach((t, i) => {
    const m = boxes[i];
    y += m.actualBoundingBoxAscent;
    x.fillText(t, cols / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y);
    y += m.actualBoundingBoxDescent + size * 0.16;
  });
  const data = x.getImageData(0, 0, cols, rows).data;
  return (cx, cy) => cx >= 0 && cy >= 0 && cx < cols && cy < rows && data[(cy * cols + cx) * 4 + 3] > 120;
}

// --- القماشة الكبيرة فوق ---
function cloth(animate) {
  const canvas = $('weave'), { ctx, w, h } = fit(canvas);
  const narrow = w < 700, size = narrow ? 4 : Math.max(5, w / 250);
  const cols = Math.ceil(w / size), fringe = Math.round((narrow ? 34 : 52) / size);
  const rows = Math.ceil(h / size) - fringe, edge = height(BORDER);
  // إذا الشاشة قصيرة نخلي النقشة تحت بس، عشان الكلام ياخذ مكانه.
  const top = rows - edge * 2 > 42 ? edge : 0;
  const field = rows - edge - top, gap = narrow ? 4 : 6;
  const lines = field / cols > 0.42 ? SITE.headline : [SITE.headline.join(' ')];
  const has = letters(lines, cols - gap * 2, field - gap * 2);
  const half = Math.floor(cols / 2);
  const color = (x, y) => {
    if (y < top) return pick(BORDER, x - half, y);
    if (y >= top + field) return pick(BORDER, x - half, y - top - field);
    return has(x - gap, y - top - gap) ? 'w' : FIELD;
  };
  const threads = from => {
    // خيوط السداة اللي بعدها ما انتسجت
    ctx.clearRect(0, from * size, w, h);
    for (let x = 0; x < cols; x++) {
      ctx.strokeStyle = WOOL[['k', 'w', 's', 'w'][mod(x - half, 4)]];
      ctx.lineWidth = size * 0.3;
      const end = (rows + fringe * (0.55 + noise(x, 3) * 0.4)) * size;
      ctx.beginPath(); ctx.moveTo((x + 0.5) * size, from * size); ctx.lineTo((x + 0.5) * size, end); ctx.stroke();
    }
  };
  const row = y => { for (let x = 0; x < cols; x++) stitch(ctx, x, y, size, color(x, y)); };
  document.documentElement.classList.add('woven');
  let done = 0;
  const id = ++cloth.run;
  const until = n => { for (; done < n; done++) row(done); };
  threads(0);
  if (!animate) return until(rows);
  const start = performance.now(), time = 1500;
  (function frame(now) {
    if (id !== cloth.run) return;
    const t = Math.min(1, (now - start) / time);
    until(Math.round(rows * (1 - (1 - t) ** 2)));
    if (t < 1) requestAnimationFrame(frame);
  })(start);
}
cloth.run = 0;

// --- تصاميم الكوب ---
function showCup(chosen) {
  $('cup').src = chosen.img;
  $('cup').alt = `تصميم كوب ${chosen.name}`;
  [...$('cups').children].forEach((b, i) => b.setAttribute('aria-pressed', SITE.cups[i] === chosen));
}
for (const c of SITE.cups) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = c.name;
  b.addEventListener('click', () => showCup(c));
  $('cups').append(b);
}
showCup(SITE.cups[0]);

// --- المنيو والخطوات من config.js ---
function menu(temp) {
  for (const [id, item] of Object.entries(SITE.menu)) {
    $(`price-${id}`).textContent = item.price ? `${arabic(item.price)} درهم` : 'السعر قريب';
    $(`note-${id}`).textContent = item[temp];
  }
  document.querySelectorAll('[data-temp]').forEach(b => b.setAttribute('aria-pressed', b.dataset.temp === temp));
}
function steps() {
  const list = $('rows');
  if (!list.children.length) for (const s of SITE.steps) {
    const li = document.createElement('li'), text = document.createElement('div');
    const name = document.createElement('strong'), note = document.createElement('span');
    name.textContent = s.name; note.textContent = s.note; li.dataset.state = s.state;
    text.append(name, note);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    li.append(text, canvas); list.append(li);
  }
  [...list.children].forEach((li, i) => {
    const { ctx, w, h } = fit(li.querySelector('canvas')), state = SITE.steps[i].state;
    const pattern = [[1, plain('k')], [2, teeth('w', 'k')], [1, plain('k')], [13, diamonds(13)], [1, plain('k')], [2, teeth('w', 'k')], [1, plain('k')]];
    const rows = height(pattern), size = h / rows, cols = Math.ceil(w / size);
    // خيوط ممدودة، والنسيج يبدأ من اليمين مثل القراية
    for (let y = 0; y < rows; y++) {
      ctx.strokeStyle = WOOL[y % 3 ? 'r' : 'w']; ctx.globalAlpha = state === 'later' ? 0.55 : 0.9; ctx.lineWidth = size * 0.26;
      ctx.beginPath(); ctx.moveTo(0, (y + 0.5) * size); ctx.lineTo(w, (y + 0.5) * size); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const woven = state === 'done' ? cols : state === 'now' ? Math.round(cols * 0.3) : 0;
    for (let n = 0; n < woven; n++) for (let y = 0; y < rows; y++) {
      const ragged = state === 'now' && n > woven - 5 && noise(n, y) < 0.5;
      if (!ragged) stitch(ctx, cols - 1 - n, y, size, pick(pattern, n, y));
    }
  });
}

document.querySelectorAll('[data-temp]').forEach(b => b.addEventListener('click', () => menu(b.dataset.temp)));
$('headline').textContent = SITE.headline.join(' ');
menu('hot');
steps();
document.fonts.load('700 40px Reem', SITE.headline.join(' ')).catch(() => {}).then(() => { cloth(!still); });
let width = innerWidth, wait;
addEventListener('resize', () => {
  if (innerWidth === width) return; // شريط عنوان الجوال يغيّر الطول بس
  width = innerWidth; clearTimeout(wait);
  wait = setTimeout(() => { cloth(false); steps(); }, 150);
});
