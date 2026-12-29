// Every texture is painted here in code: roasted skin, woven cloth, sadu band, eye, mouth.
import * as THREE from 'three';
import { noise, clamp } from './shapes.js';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function tex(c, { srgb = true, repeat } = {}) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
function pixels(n, f) { const [c, g] = canvas(n, n), im = g.createImageData(n, n); for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const v = f(x / n, y / n); im.data[k] = v[0]; im.data[k+1] = v[1]; im.data[k+2] = v[2]; im.data[k+3] = 255; } g.putImageData(im, 0, 0); return c; }

const oct = (u, v, f, n) => { let s = 0, a = .5; for (let i = 0; i < n; i++, f *= 2, a *= .55) s += a * noise(u * f, v * f, i * 3.7, f); return s; };
// Skin grain comes from his approved picture (skin.jpg: detail only, lighting removed, made to tile).
export function roast(img) {
  const n = img.width, [c, g] = canvas(n, n); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, n, n), [c2, g2] = canvas(n, n), e = g2.createImageData(n, n);
  for (let i = 0; i < d.data.length; i += 4) { const q = [0, 1, 2].map(k => d.data[i + k] / 150), l = (q[0] + q[1] + q[2]) / 3; [98, 57, 40].forEach((b, k) => { d.data[i + k] = clamp(b * (1 + (q[k] - 1) * 1.15), 0, 255); e.data[i + k] = clamp(128 + (l - 1) * 420, 0, 255); }); e.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); g2.putImageData(e, 0, 0);
  const paper = pixels(256, (u, v) => { const a = 128 + 60 * oct(u, v, 40, 3); return [a, a, a]; });
  return { map: tex(c, { repeat: [6, 3.6] }), bump: tex(c2, { srgb: false, repeat: [6, 3.6] }), paper: tex(paper, { srgb: false, repeat: [6, 4] }) };
}
export function weave(rx, ry) {
  const N = 26, f = (u, v) => { const a = Math.abs(Math.sin(u * N * Math.PI)), b = Math.abs(Math.sin(v * N * Math.PI)), over = (Math.floor(u * N) + Math.floor(v * N)) & 1; return (over ? a * (.55 + .45 * b) : b * (.55 + .45 * a)) * (.8 + .4 * noise(u * N, v * N, 2, N)) * (.85 + .3 * noise(u * N * 2, v * 13, 5, 26)); };
  const map = pixels(512, (u, v) => { const k = .9 + .1 * f(u, v) + .03 * noise(u * 8, v * 8, 1, 8); return [clamp(250 * k, 0, 255), clamp(243 * k, 0, 255), clamp(228 * k, 0, 255)]; });
  const bump = pixels(512, (u, v) => { const a = 255 * clamp(f(u, v)); return [a, a, a]; });
  return { map: tex(map, { repeat: [rx, ry] }), bump: tex(bump, { srgb: false, repeat: [rx, ry] }), tailBump: (() => { const t = tex(bump, { srgb: false, repeat: [4, 4] }); t.channel = 1; return t; })() };
}
const RUST = '#84301f', DARK = '#6a2517', CREAM = '#e9dcc2', INK = '#2a201c';
// One repeat is 24 x 24 knit stitches: a stepped cream diamond on a black one, over rust.
export function stitch(g, x0, y0, s, cols) {
  g.fillStyle = '#3a1510'; g.fillRect(x0, y0, cols * s, 24 * s); g.lineCap = 'round'; g.lineWidth = s * .46;
  for (let y = 0; y < 24; y++) for (let x = 0; x < cols; x++) {
    const m = x % 24, dx = Math.floor(abs(m - 11.5) / 1.5) * 1.5, dy = Math.floor(abs(y - 11.5) / 1.5) * 1.5, d = dx + dy; let c = (x * 7 + y * 3) % 5 ? RUST : DARK;
    if (y < 1 || y > 22) c = RUST; else if (y < 2 || y > 21) c = CREAM; else if (y < 3 || y > 20) c = RUST; else if (d < 1.4) c = CREAM; else if (d < 3.1) c = INK; else if (d < 6.1) c = CREAM; else if (d < 9.2) c = INK;
    g.strokeStyle = c; const X = x0 + x * s, Y = y0 + y * s; g.beginPath(); g.moveTo(X + s * .16, Y + s * .1); g.lineTo(X + s * .44, Y + s * .82); g.moveTo(X + s * .84, Y + s * .1); g.lineTo(X + s * .56, Y + s * .82); g.stroke();
    g.strokeStyle = 'rgba(255,235,205,.13)'; g.lineWidth = s * .14; g.beginPath(); g.moveTo(X + s * .2, Y + s * .12); g.lineTo(X + s * .42, Y + s * .7); g.stroke(); g.lineWidth = s * .46; }
}
const { abs } = Math;
export function band(repeat) { const [c, g] = canvas(480, 480); stitch(g, 0, 0, 20, 24); const t = tex(c, { repeat: [repeat, 1] }); return t; }
// Slanted end of the turban: across = along the cut, down = distance from the cut (0 to .6 units).
export function tail() {
  const w = 480, h = 1516, u = h / .6, [c, g] = canvas(w, h), f = .085 * u; g.fillStyle = 'rgba(236,226,206,.02)'; g.fillRect(0, 0, w, f); g.fillStyle = '#f2e9d8'; g.fillRect(0, f, w, h - f);
  for (let i = 0; i < 15; i++) { const x = 16 + i * 32, l = (i * 29 % 40); g.strokeStyle = i % 3 ? '#efe5d0' : '#dccfb5'; g.lineWidth = 25; for (const o of [-w, 0, w]) { g.beginPath(); g.moveTo(x + o, f + 6); g.quadraticCurveTo(x + o + (i * 37 % 13 - 6), f * .5, x + o + (i * 53 % 17 - 8), 8 + l); g.stroke(); } }
  stitch(g, 0, .2 * u, 20, 24); const t = tex(c, { repeat: [1, 1] }); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function eye({ R = 184, P = 108, tint = ['#a05a1e', '#8a4a18', '#5a2b0d'], ray = 'rgba(226,150,66,.32)' } = {}) { // drawn flat; the model slides it to move the gaze
  const [c, g] = canvas(1024, 1024); g.fillStyle = '#f7f0e4'; g.fillRect(0, 0, 1024, 1024);
  g.save(); g.translate(512, 512); g.scale(1, 1.1);
  const disc = (f, r, x = 0, y = 0) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  let r = g.createRadialGradient(0, 40, 30, 0, 0, R); r.addColorStop(0, tint[0]); r.addColorStop(.6, tint[1]); r.addColorStop(.88, tint[2]); r.addColorStop(1, '#2a1208'); disc(r, R);
  for (let i = 0; i < 140; i++) { const a = i / 140 * 6.283, q = .72 + .22 * Math.abs(noise(i * .9, 3)); g.strokeStyle = i % 2 ? ray : 'rgba(40,14,4,.28)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(Math.cos(a) * P * .9, Math.sin(a) * P * .9); g.lineTo(Math.cos(a) * R * q, Math.sin(a) * R * q); g.stroke(); }
  r = g.createLinearGradient(0, -R, 0, R); r.addColorStop(0, 'rgba(20,7,2,.75)'); r.addColorStop(.55, 'rgba(20,7,2,.1)'); r.addColorStop(1, 'rgba(20,7,2,0)'); disc(r, R);
  g.strokeStyle = '#1d0b05'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, R - 3, 0, 7); g.stroke();
  disc('#080403', P); disc('#fffdf8', 25, -46, -84); g.restore(); return tex(c);
}
export function mouth() {
  const [c, g] = canvas(512, 256); g.fillStyle = '#2c0d08'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#b4544a'; g.beginPath(); g.ellipse(256, 250, 120, 96, 0, 0, 7); g.fill(); g.fillStyle = '#c96a5e'; g.beginPath(); g.ellipse(250, 246, 84, 66, 0, 0, 7); g.fill();
  g.fillStyle = '#f3ead8'; g.beginPath(); g.roundRect(64, -30, 384, 88, 26); g.fill(); return tex(c);
}
export function contact() { const [c, g] = canvas(256, 256), r = g.createRadialGradient(128, 128, 8, 128, 128, 126); r.addColorStop(0, 'rgba(59,37,24,.62)'); r.addColorStop(.45, 'rgba(59,37,24,.26)'); r.addColorStop(1, 'rgba(59,37,24,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return tex(c); }
// ---- other characters ----
const cover = (c, w, h) => { const [o, g] = canvas(w, h); return [o, g]; };
// Wide sadu diamonds for a sash: 36 x 20 stitches per repeat.
export function sash(repeat) {
  const s = 20, W = 36, H = 20, [c, g] = canvas(W * s, H * s); g.fillStyle = '#3a1510'; g.fillRect(0, 0, W * s, H * s); g.lineCap = 'round';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = abs(x - 17.5), dy = abs(y - 9.5), d = Math.floor(dx / 2) * 1.05 + dy, e = Math.floor((18 - dx) / 2) * 1.05 + dy; let q = (x * 7 + y * 3) % 5 ? '#9a3524' : '#7c2a1c';
    if (y < 1 || y > 18) q = '#9a3524'; else if (y < 2 || y > 17) q = (x & 1) ? CREAM : '#c9a27c'; else if (y < 3 || y > 16) q = '#7c2a1c'; else if (d < 5) q = INK; else if (d < 7.6) q = CREAM; else if (e < 2.2) q = INK;
    g.strokeStyle = q; g.lineWidth = s * .46; const X = x * s, Y = y * s; g.beginPath(); g.moveTo(X + s * .16, Y + s * .1); g.lineTo(X + s * .44, Y + s * .82); g.moveTo(X + s * .84, Y + s * .1); g.lineTo(X + s * .56, Y + s * .82); g.stroke();
  }
  return tex(c, { repeat: [repeat, 1] });
}
// Old hammered copper: a tile of dents, then a full wrap for the pot with a smooth face and soot at the base.
export function copper() {
  const N = 15, cell = (i, j) => { const m = q => ((q % N) + N) % N, a = noise(m(i), m(j), 2), b = noise(m(i), m(j), 7); return [i + .5 + a * .42, j + .5 + b * .42, (a + b) / 2]; };
  const at = (u, v) => { const x = u * N, y = v * N, X = Math.floor(x), Y = Math.floor(y); let d1 = 9, d2 = 9, id = 0; for (let j = Y - 1; j <= Y + 1; j++) for (let i = X - 1; i <= X + 1; i++) { const c = cell(i, j), d = Math.hypot(x - c[0], y - c[1]); if (d < d1) { d2 = d1; d1 = d; id = c[2]; } else if (d < d2) d2 = d; } return [d1, d2 - d1, id]; };
  const tile = (n, spots) => { const map = canvas(n, n), bump = canvas(n, n), a = map[1].createImageData(n, n), b = bump[1].createImageData(n, n);
  // craters: many small pits of mixed size, each with a dark floor and a worn, bright lip
  const pits = []; for (let i = 0; i < spots; i++) { const f = k => noise(i * 1.93 + 7, k * 3.1, 5) * .5 + .5, big = f(3) ** 3; pits.push([(i * .61803) % 1, (f(1) * 1.7 + i * .754877) % 1, .0035 + .012 * big, .6 + .8 * f(4), f(5) * 3]); }
  const cell2 = [...Array(400)].map(() => []); for (const p of pits) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) cell2[((Math.floor(p[1] * 20) + j + 20) % 20) * 20 + (Math.floor(p[0] * 20) + i + 20) % 20].push(p);
  const wrap1 = d => d - Math.round(d);
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) {
    const u = x / n, v = y / n, [d, , id] = at(u, v), g = noise(u * 64, v * 64, 1, 64), f = noise(u * 160, v * 160, 2, 160), w = noise(u * 6, v * 6, 3, 6) + .55 * noise(u * 13, v * 13, 4, 13) + .3 * noise(u * 30, v * 30, 8, 30), s = noise(u * 9, v * 120, 6, 360);
    let hole = 0, lip = 0; for (const p of cell2[Math.floor(v * 20) * 20 + Math.floor(u * 20)]) { const dx = wrap1(u - p[0]), dy = wrap1(v - p[1]), c = Math.cos(p[4]), q = Math.sin(p[4]), e = Math.hypot((dx * c + dy * q) * p[3], -dx * q + dy * c) / p[2] + .35 * g; hole = Math.max(hole, 1 - clamp((e - .55) / .5)); lip = Math.max(lip, Math.exp(-(((e - 1.35) / .35) ** 2))); }
    const grey = clamp((w - .22) * 1.5) * .8, warm = clamp((-w - .2) * 1.4), L = 1 + .06 * id + .07 * g + .05 * f + .05 * s + .12 * lip - .34 * hole, c = [142, 99, 72], q = [104, 86, 73], o = [158, 103, 68];
    for (let i = 0; i < 3; i++) { let z = c[i] + (o[i] - c[i]) * warm; z += (q[i] - z) * grey; a.data[k + i] = clamp(z * L, 0, 255); } a.data[k + 3] = 255;
    const h = clamp(.55 + .22 * Math.min(1, d * d * 1.2) + .1 * w + .05 * g + .06 * lip - .3 * hole) * 255; b.data[k] = b.data[k + 1] = b.data[k + 2] = h; b.data[k + 3] = 255;
  }
  map[1].putImageData(a, 0, 0); bump[1].putImageData(b, 0, 0); return [map, bump]; };
  const [map, bump] = tile(768, 430), [plain, plainB] = tile(384, 0);
  const wrap = (src, soot) => { const [c, g] = canvas(2048, 2048), s = 512; for (let y = 0; y < 2048; y += s) for (let x = 0; x < 2048; x += s * 2 / 3) g.drawImage(src, x, y, s * 2 / 3 + 1, s); return [c, g]; };
  const pot = wrap(map[0]), pb = wrap(bump[0]);
  // face: centre at u = .5; v runs from the rim (top) to the base
  const face = (g, col) => { g.save(); g.translate(1024, 330); g.scale(1, .8); const r = g.createRadialGradient(0, 0, 150, 0, 0, 400); r.addColorStop(0, col(.93)); r.addColorStop(.55, col(.8)); r.addColorStop(1, col(0)); g.fillStyle = r; g.fillRect(-420, -420, 840, 840); g.restore(); };
  face(pot[1], o => `rgba(152,101,73,${o})`); face(pb[1], o => `rgba(172,172,172,${o})`);
  for (let i = 0; i < 1500; i++) { const x = (noise(i * 1.7, 1.5) * .5 + .5) * 2048 * 1.4 - 400, y = 2060 - Math.pow(Math.abs(noise(i * 2.3, 8.5)), 1.1) * 520, r = 4 + 24 * Math.abs(noise(i * 3.1, 4.5)); pot[1].fillStyle = `rgba(38,30,27,${.16 + .22 * Math.abs(noise(i, 2.5))})`; for (const o of [-2048, 0, 2048]) { pot[1].beginPath(); pot[1].ellipse(x + o, y, r * 1.3, r * .8, i, 0, 7); pot[1].fill(); } }
  return { plain: r => tex(plain[0], { repeat: r }), plainBump: r => tex(plainB[0], { srgb: false, repeat: r }), map: r => tex(map[0], { repeat: r }), bump: r => tex(bump[0], { srgb: false, repeat: r }), pot: tex(pot[0], { repeat: [1, 1] }), potBump: tex(pb[0], { srgb: false, repeat: [1, 1] }) };
}
export function strands(rx = 1, ry = 1, base = '#33241d', hi = '#5a4234') {
  const [c, g] = canvas(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { const x = i * 2.86; g.strokeStyle = i % 3 ? 'rgba(12,7,5,.5)' : hi; g.lineWidth = .6 + 1.8 * Math.abs(noise(i, 3)); const o = 9 * noise(i, 7), q = 9 * noise(i, 11); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + o, 80, x + q, 170, x, 256); g.stroke(); } return tex(c, { repeat: [rx, ry] });
}
// ---- Bloom ----
export function speck() {
  const f = k => pixels(512, (u, v) => { const g = noise(u * 128, v * 128, 1, 128), w = noise(u * 5, v * 5, 4, 5), d = noise(u * 60, v * 60, 6, 60) > .78 ? 1 : 0; if (k) { const a = 128 + 60 * g; return [a, a, a]; } const L = 1 + .02 * g + .035 * w - .1 * d; return [226 * L, 208 * L, 178 * L]; });
  return { map: tex(f(0), { repeat: [1, 1] }), bump: tex(f(1), { srgb: false, repeat: [3, 3] }) };
}
// The robot's shell, unrolled: u = .5 faces front, top edge is the neck.
export function shell() {
  const [c, g] = canvas(2048, 1024), k = speck().map.image; for (let x = 0; x < 2048; x += 512) for (let y = 0; y < 1024; y += 512) g.drawImage(k, x, y);
  const Y = y => (1 - (y - .7) / 1.25) * 1024, panel = p => { g.lineWidth = 9; g.strokeStyle = 'rgba(48,28,18,.75)'; g.lineJoin = 'round'; g.fillStyle = '#3f2a20'; p(); g.fill(); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(150,110,80,.5)'; p(); g.stroke(); };
  for (const x of [1024, 0, 2048]) panel(() => { g.beginPath(); g.moveTo(x - 262, -20); g.lineTo(x - 215, Y(1.66)); g.quadraticCurveTo(x - 200, Y(1.6), x - 150, Y(1.6)); g.lineTo(x + 150, Y(1.6)); g.quadraticCurveTo(x + 200, Y(1.6), x + 215, Y(1.66)); g.lineTo(x + 262, -20); g.closePath(); });
  for (const x of [512, 1536]) panel(() => { g.beginPath(); g.moveTo(x - 190, Y(1.1)); g.lineTo(x + 190, Y(1.1)); g.quadraticCurveTo(x + 180, Y(.86), x + 60, 1040); g.lineTo(x - 60, 1040); g.quadraticCurveTo(x - 180, Y(.86), x - 190, Y(1.1)); g.closePath(); });
  return tex(c, { repeat: [1, 1] });
}
// Face on the screen. Redrawn only when something moved.
export function screen() {
  const [c, g] = canvas(768, 540), map = tex(c); let was = ''; const GLOW = '#f6e2c4';
  const draw = (lx, ly, blink, happy) => {
    const id = [lx, ly, blink, happy].map(v => Math.round(v * 40)).join(); if (id === was) return; was = id;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 768, 540); g.shadowColor = '#c98f52'; g.shadowBlur = 26; g.fillStyle = g.strokeStyle = GLOW; g.lineCap = 'round';
    if (happy > .5) { g.lineWidth = 30; for (const x of [225, 545]) { g.beginPath(); g.arc(x, 285, 72, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); } g.lineWidth = 17; g.beginPath(); g.arc(385, 345, 52, Math.PI * .12, Math.PI * .88); g.stroke(); }
    else for (const [x, rx, ry, cut] of [[222, 82, 100, 1], [548, 94, 126, 0]]) {
      const o = Math.max(.05, 1 - blink); g.save(); g.translate(x, 240); g.scale(1, o); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = '#000';
      const px = lx * 105, py = -ly * 60 + 4; g.beginPath(); g.ellipse(px, py, rx * .42, ry * .47, 0, 0, 7); g.fill(); g.fillStyle = GLOW; g.beginPath(); g.arc(px + 12, py - 26, 8, 0, 7); g.fill();
      if (cut) { g.fillStyle = '#000'; g.beginPath(); g.moveTo(-120, -150); g.lineTo(130, -150); g.lineTo(130, 6); g.lineTo(-120, -74); g.closePath(); g.fill(); } g.restore(); g.shadowBlur = 26; g.fillStyle = GLOW;
      g.shadowBlur = 0; g.strokeStyle = '#4a2c1a'; g.lineWidth = 17; g.beginPath(); if (cut) { g.moveTo(x - 105, 128); g.lineTo(x + 100, 206); } else { g.moveTo(x - 85, 104); g.quadraticCurveTo(x + 10, 52, x + 105, 112); } g.stroke(); g.strokeStyle = GLOW; g.shadowBlur = 26; }
    if (happy <= .5) { g.lineWidth = 14; g.beginPath(); g.arc(382, 432, 36, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    map.needsUpdate = true;
  };
  draw(.2, 0, 0, 0); return { map, draw };
}
// ---- Yaddoh ----
// Burqa seen flat: leather with two eye openings and a fine stitched edge. holes: [[x, y, w, h], ...] in 0..1.
export function burqa(hole) {
  const W = 1536, H = 1024, [c, g] = canvas(W, H), [b, q] = canvas(W, H); g.fillStyle = '#4a3023'; g.fillRect(0, 0, W, H); q.fillStyle = '#808080'; q.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const x = (noise(i * 1.31, 1.5) * .7 + .5) * W, y = (noise(i * 1.77, 5.5) * .7 + .5) * H, a = Math.abs(noise(i, 9)); g.fillStyle = i & 1 ? `rgba(20,8,4,${.1 * a})` : `rgba(150,92,60,${.09 * a})`; q.fillStyle = i & 1 ? 'rgba(60,60,60,.25)' : 'rgba(190,190,190,.22)'; for (const z of [g, q]) { z.beginPath(); z.ellipse(x, y, 3 + 5 * a, 2 + 3 * a, i, 0, 7); z.fill(); } }
  for (const s of [-1, 1]) { const p = (z, k) => { z.beginPath(); for (let i = 0; i <= 80; i++) { const [x, y] = hole(i / 80 * 2 * Math.PI, k, s); z[i ? 'lineTo' : 'moveTo'](x * W, (1 - y) * H); } z.closePath(); };
    g.lineWidth = 5; g.strokeStyle = 'rgba(28,12,6,.6)'; p(g, 1.09); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; p(g, 1); g.fill(); g.globalCompositeOperation = 'source-over'; }
  return { map: tex(c), bump: tex(b, { srgb: false }) };
}
export function fringe(repeat) {
  const [c, g] = canvas(256, 256); g.strokeStyle = '#1d1719'; g.lineWidth = 11; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const x = 16 + i * 32, l = 200 + (i * 37 % 44); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (i * 13 % 11 - 5), l / 2, x + (i * 29 % 15 - 7), l); g.stroke(); g.beginPath(); g.ellipse(x + (i * 13 % 11 - 5) * .6, l * .4, 9, 11, 0, 0, 7); g.fillStyle = '#1d1719'; g.fill(); }
  const t = tex(c, { repeat: [repeat, 1] }); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// Knitted picture: q(x, y) gives the colour of each stitch.
function knit(W, H, s, q) { const [c, g] = canvas(W * s, H * s); g.fillStyle = '#3a1510'; g.fillRect(0, 0, W * s, H * s); g.lineCap = 'round'; g.lineWidth = s * .5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x * s, Y = y * s; g.strokeStyle = q(x, y); g.beginPath(); g.moveTo(X + s * .16, Y + s * .1); g.lineTo(X + s * .44, Y + s * .82); g.moveTo(X + s * .84, Y + s * .1); g.lineTo(X + s * .56, Y + s * .82); g.stroke(); } return c; }
const RED = '#94301f', RED2 = '#7c2618', WOOL = '#e4d3b3', WOOL2 = '#d3bf9a';
// Cream band with black and red diamonds, for cuffs and the cup.
export function creamBand(repeat, slim) {
  const H = slim ? 14 : 20, m = (H - 1) / 2, e = slim ? 2 : 3;
  return tex(knit(26, H, 18, (x, y) => { const d = abs(x % 13 - 6) + Math.floor(abs(y - m)), r = Math.min(y, H - 1 - y); if (r < e) return r === e - 1 && !slim ? (x & 1 ? WOOL : INK) : x % 3 ? RED : RED2; return d <= (slim ? 3.6 : 5) ? (x < 13 ? INK : RED) : (x + y) % 4 ? WOOL : WOOL2; }), { repeat: [repeat, 1] });
}
// The piece she is weaving: 34 stitches wide, one long strip.
export function weaving() {
  const P = 34, t = tex(knit(34, 112, 14, (x, y) => { const X = abs(x - 16.5), k = y % P, dx = X, dy = abs(k - 13), d = dx * 1.05 + dy; if (X > 11.5) return x % 2 ? RED : RED2; if (X > 9.5) return (x + y) % 3 ? WOOL : WOOL2;
    if (k > 27) return abs(k - 30.5) > 2 ? WOOL : (x + k * 2) % 8 < 2 ? WOOL : RED; if (d < 7.4) return (x + y) % 5 ? RED : RED2; if (d < 9.9) return WOOL; const e = 10 - X + Math.min(k, 27 - k); return e < 1 ? WOOL : INK; }), { repeat: [1, 1] });
  t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
// Knitted cord: red with two cream lines and a dark zigzag between them.
export function cord(repeat) { return tex(knit(12, 24, 20, (x, y) => { const m = abs(x - 5.5); if (m > 3 && m < 4.2) return WOOL; if (m < 2.6) return abs((y % 12) - 5.5) / 2.4 + m < 2.7 ? INK : x % 2 ? RED : RED2; return y % 3 ? RED : RED2; }), { repeat }); }
// Unglazed clay for the finjan: pale, with fine turning lines and a few flecks.
export function clay() { const f = (u, v) => { const l = noise(u * 10, v * 90, 3, 180), g = noise(u * 90, v * 90, 1, 90), d = clamp((noise(u * 60, v * 90, 5, 30) - .6) * 4); return 1 + .025 * l + .03 * g - .09 * d; };
  return { map: tex(pixels(384, (u, v) => { const k = f(u, v); return [clamp(240 * k, 0, 255), clamp(230 * k, 0, 255), clamp(213 * k, 0, 255)]; }), { repeat: [3, 1.5] }), bump: tex(pixels(384, (u, v) => { const a = 160 * f(u, v); return [a, a, a]; }), { srgb: false, repeat: [3, 1.5] }) }; }
