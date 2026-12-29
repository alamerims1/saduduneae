// Shape helpers: noise, grids, swept tubes and smooth blobs.
import * as THREE from 'three';

const P = new Uint8Array(512);
{ let s = 7; for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [P[i], P[j]] = [P[j], P[i]]; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i]; }
const fade = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => fade(clamp((x - a) / (b - a)));

// Value noise in -1..1. `per` makes it repeat, for tiling textures.
export function noise(x, y, z = 0, per = 256) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const m = n => ((n % per) + per) % per;
  const h = (i, j, k) => P[P[P[m(X + i) & 255] + (m(Y + j) & 255)] + ((Z + k) & 255)] / 127.5 - 1;
  return mix(mix(mix(h(0,0,0), h(1,0,0), u), mix(h(0,1,0), h(1,1,0), u), v), mix(mix(h(0,0,1), h(1,0,1), u), mix(h(0,1,1), h(1,1,1), u), v), w);
}

// Surface from f(u,v) -> [x,y,z]. closed joins u=1 to u=0 without a visible seam.
export function grid(nu, nv, f, { closed = false, uv = (u, v) => [u, v], color } = {}) {
  const pos = [], uvs = [], col = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = f(u, v); pos.push(p[0], p[1], p[2]); uvs.push(...uv(u, v)); if (color) col.push(...color(u, v, p));
    if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  if (color) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.userData = { nu, nv, closed }; normals(g); return g;
}
export function normals(g) {
  g.computeVertexNormals(); const { nu, nv, closed } = g.userData; if (!closed) return;
  const n = g.attributes.normal;
  for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
}

// Tube along a curve through pts with radius r(t). Pass `into` to update an existing one.
export function sweep(pts, r, nt = 28, ns = 20, into) {
  const c = new THREE.CatmullRomCurve3(pts), T = [], N = [], B = [], C = [];
  for (let i = 0; i <= nt; i++) { C.push(c.getPoint(i / nt)); T.push(c.getTangent(i / nt)); }
  let n = new THREE.Vector3(.3, .2, 1); 
  for (let i = 0; i <= nt; i++) { n = n.clone().addScaledVector(T[i], -n.dot(T[i])).normalize(); N.push(n); B.push(new THREE.Vector3().crossVectors(T[i], n)); }
  const f = (u, v) => { const i = Math.round(v * nt), a = u * 2 * Math.PI, R = r(v), x = Math.cos(a) * R, y = Math.sin(a) * R;
    return [C[i].x + N[i].x * x + B[i].x * y, C[i].y + N[i].y * x + B[i].y * y, C[i].z + N[i].z * x + B[i].z * y]; };
  if (!into) return grid(ns, nt, f, { closed: true, uv: (u, v) => [u * .16, v * .32] });
  const p = into.attributes.position; let k = 0;
  for (let j = 0; j <= nt; j++) for (let i = 0; i <= ns; i++) p.setXYZ(k++, ...f(i / ns, j / nt));
  p.needsUpdate = true; normals(into); return into;
}

// Signed distances, blended smoothly, then turned into one skin (surface nets).
export const ball = (x, y, z, a, b = a, c = a) => (px, py, pz) => { const X = (px - x) / a, Y = (py - y) / b, Z = (pz - z) / c, k = Math.hypot(X, Y, Z); return (k - 1) * Math.min(a, b, c); };
export const rod = (a, b, r, r2 = r) => (x, y, z) => { const d = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], q = [x-a[0], y-a[1], z-a[2]];
  const t = clamp((q[0]*d[0] + q[1]*d[1] + q[2]*d[2]) / (d[0]**2 + d[1]**2 + d[2]**2)); return Math.hypot(q[0]-d[0]*t, q[1]-d[1]*t, q[2]-d[2]*t) - mix(r, r2, t); };
export const blend = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) { const e = fs[i](x, y, z), h = clamp(.5 + .5 * (e - d) / k); d = mix(e, d, h) - k * h * (1 - h); } return d; };
// fast: skip blocks that are far from the surface. true also relaxes the net (for cloth); 'sparse' keeps exact normals.
export function skin(sdf, lo, hi, s, uvScale = .24, fast = false) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / s) + 1), at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const D = new Float32Array(n[0] * n[1] * n[2]), V = new Int32Array(D.length).fill(-1), pos = [], nor = [], uv = [], idx = [];
  if (fast) { const B = 5, h = (B - 1) / 2, far = s * B * 1.35;
    for (let K = 0; K < n[2]; K += B) for (let J = 0; J < n[1]; J += B) for (let I = 0; I < n[0]; I += B) { const c = sdf(lo[0] + (I + h) * s, lo[1] + (J + h) * s, lo[2] + (K + h) * s), skip = Math.abs(c) > far;
      for (let k = K; k < Math.min(K + B, n[2]); k++) for (let j = J; j < Math.min(J + B, n[1]); j++) for (let i = I; i < Math.min(I + B, n[0]); i++) D[at(i, j, k)] = skip ? c : sdf(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s); } }
  else for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) D[at(i, j, k)] = sdf(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let c = 0, x = 0, y = 0, z = 0;
    for (let e = 0; e < 12; e++) { const ax = e >> 2, o = [0, 0, 0], q = [0, 0, 0]; o[(ax + 1) % 3] = q[(ax + 1) % 3] = e & 1; o[(ax + 2) % 3] = q[(ax + 2) % 3] = (e >> 1) & 1; q[ax] = 1;
      const a = D[at(i + o[0], j + o[1], k + o[2])], b = D[at(i + q[0], j + q[1], k + q[2])]; if ((a < 0) === (b < 0)) continue;
      const t = a / (a - b); x += o[0] + (q[0] - o[0]) * t; y += o[1] + (q[1] - o[1]) * t; z += o[2] + (q[2] - o[2]) * t; c++; }
    if (!c) continue; const p = [lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (k + z / c) * s], h = s * .5;
    const g = fast === true ? [0, 1, 0] : [sdf(p[0]+h,p[1],p[2]) - sdf(p[0]-h,p[1],p[2]), sdf(p[0],p[1]+h,p[2]) - sdf(p[0],p[1]-h,p[2]), sdf(p[0],p[1],p[2]+h) - sdf(p[0],p[1],p[2]-h)], l = Math.hypot(...g) || 1;
    V[at(i, j, k)] = pos.length / 3; pos.push(...p); nor.push(g[0] / l, g[1] / l, g[2] / l); uv.push((p[0] + p[2] * .6) * uvScale, (p[1] + p[2] * .4) * uvScale); }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) for (let ax = 0; ax < 3; ax++) {
    const d = [0, 0, 0]; d[ax] = 1; const a = D[at(i, j, k)] < 0, b = D[at(i + d[0], j + d[1], k + d[2])] < 0; if (a === b) continue;
    const u = [0, 0, 0], v = [0, 0, 0]; u[(ax + 1) % 3] = 1; v[(ax + 2) % 3] = 1; const w = (s, t) => V[at(i - u[0]*s - v[0]*t, j - u[1]*s - v[1]*t, k - u[2]*s - v[2]*t)];
    const q = [w(0, 0), w(1, 0), w(1, 1), w(0, 1)]; if (q.includes(-1)) continue; a ? idx.push(q[0], q[1], q[2], q[0], q[2], q[3]) : idx.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); if (fast === true) { // relax the net and its normals, so cloth has no stair lines
    const p = g.attributes.position.array, N = p.length / 3; for (let r = 0; r < 3; r++) { const s = new Float32Array(p.length), c = new Uint16Array(N); for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = idx[i + e], b = idx[i + (e + 1) % 3]; c[a]++; for (let q = 0; q < 3; q++) s[a * 3 + q] += p[b * 3 + q]; } for (let i = 0; i < N; i++) if (c[i]) for (let q = 0; q < 3; q++) p[i * 3 + q] += .5 * (s[i * 3 + q] / c[i] - p[i * 3 + q]); }
    g.computeVertexNormals(); const nn = g.attributes.normal.array; for (let r = 0; r < 3; r++) { const s = nn.slice(); for (let i = 0; i < idx.length; i += 3) for (let e = 0; e < 3; e++) { const a = idx[i + e] * 3, b = idx[i + (e + 1) % 3] * 3; for (let q = 0; q < 3; q++) s[a + q] += .5 * nn[b + q]; } for (let i = 0; i < N * 3; i += 3) { const l = Math.hypot(s[i], s[i + 1], s[i + 2]) || 1; nn[i] = s[i] / l; nn[i + 1] = s[i + 1] / l; nn[i + 2] = s[i + 2] / l; } } } return g;
}
