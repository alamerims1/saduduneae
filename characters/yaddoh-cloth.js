// Yaddoh's cloth, sculpted as solid shapes: the shawl she is wrapped in and the kandora over her crossed legs.
import * as THREE from 'three';
import { clamp, smooth, noise, ball, rod, blend, skin } from './shapes.js';
const { sin, cos, exp, sqrt, abs, hypot, max, min, atan2, PI } = Math;
export const FLOOR = .48;
export const HEAD = new THREE.Matrix4().makeTranslation(-.13, 2.0, .1).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.03, -.26, -.15))).multiply(new THREE.Matrix4().makeTranslation(0, -2, 0));
const I = HEAD.clone().invert().elements, toHead = (x, y, z) => [I[0] * x + I[4] * y + I[8] * z + I[12], I[1] * x + I[5] * y + I[9] * z + I[13], I[2] * x + I[6] * y + I[10] * z + I[14]];
const ridge = (p, k = .6) => (sin(p) ** 2 + .012) ** (k / 2), smin = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); }, smax = (a, b, k) => -smin(-a, -b, k);
// Curve through [x, y] control points.
const line = (pts, n = 14) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2] ?? 0))).getPoints(n);
// A fold: a rope of cloth, tested only near it.
function fold(P, r) { const R = P.map((p, i) => i ? rod(P[i - 1].toArray(), p.toArray(), r(( i - 1) / (P.length - 1)), r(i / (P.length - 1))) : null).slice(1), box = new THREE.Box3().setFromPoints(P).expandByScalar(.14), a = box.min, b = box.max;
  return (x, y, z) => { if (x < a.x || x > b.x || y < a.y || y > b.y || z < a.z || z > b.z) return 9; let d = 9; for (const f of R) d = min(d, f(x, y, z)); return d; }; }
const front = (f, x, y, l = 0, z = 1.5) => { for (let i = 0; i < 60 && z > -.3; i++) { const d = f(x, y, z) - l; if (d < .002) return z; z -= max(.004, d * .7); } return null; };

// ---- shawl ----
const hood = ball(0, 2.45, -.055, .402, .435, .415);
const bulk = blend(.2, blend(.24, rod([-.06, 2.36, -.02], [.02, 1.95, -.04], .33, .44), ball(.05, 1.7, .0, .75, .37, .47), ball(.62, 1.44, .15, .33, .38, .36), rod([.12, 2.3, -.08], [.6, 1.6, .06], .24, .27)), ball(.02, .72, -.17, 1.0, 1.2, .68));
const solid = (x, y, z) => { const q = toHead(x, y, z); return smin(hood(...q), bulk(x, y, z), .16); };
const EDGE = [[-3.2, .4], [-2.0, .4], [-1.8, 1.0], [-1.6, 1.72], [-1.25, 1.84], [-.85, 1.74], [-.4, 1.6], [0, 1.52], [.3, 1.47], [.62, 1.4], [.85, 1.38], [1.05, 1.34], [1.22, 1.24], [1.36, .95], [1.5, .4], [3.2, .4]];
const edge = a => { let i = 1; while (i < EDGE.length - 1 && a > EDGE[i][0]) i++; const [p, q] = EDGE[i - 1], [r, s] = EDGE[i]; return [q + (s - q) * clamp((a - p) / (r - p)), (s - q) / (r - p)]; };
const opening = q => { const y = q[1] - 2.35; return max((hypot(q[0] / .292, y / (y > 0 ? .378 : .4)) - 1) * .292, -(q[2] + .02)); };
let folds;
function ropes() {
  const on = (pts, l) => line(pts.map(([x, y, e = 0], n) => { if (!n || (n === pts.length - 1 && x < .55 && y > 1.5)) e -= .06; let z = front(solid, x, y) ?? 0; for (let i = 0; i < 12; i++) { const h = .004, d = solid(x, y, z), g = [solid(x + h, y, z) - d, solid(x, y + h, z) - d, solid(x, y, z + h) - d], m = hypot(...g) || 1; x -= g[0] / m * (d - l - e) * .8; y -= g[1] / m * (d - l - e) * .8; z -= g[2] / m * (d - l - e) * .8; } return [x, y, z]; })), taper = r => t => r * (.5 + .5 * sin(PI * clamp(.04 + t * .92)) ** .6);
  return [
    [[[-.44, 2.1], [-.33, 1.95], [-.12, 1.84], [.12, 1.82], [.3, 1.86], [.42, 1.93]], .058], [[[-.56, 2.0], [-.4, 1.85], [-.14, 1.745], [.13, 1.71], [.33, 1.73], [.47, 1.78]], .06], [[[-.65, 1.91], [-.47, 1.75], [-.17, 1.65], [.13, 1.61], [.35, 1.61], [.52, 1.63]], .058],
    [[[.22, 2.74], [.27, 2.5, .01], [.28, 2.25, .03], [.31, 2.0, .05], [.35, 1.75, .05], [.37, 1.44, .04], [.375, 1.12, .03]], .055], [[[.33, 2.58], [.37, 2.3, .01], [.41, 2.05, .03], [.47, 1.78, .03], [.5, 1.44, .02], [.51, 1.12, .01]], .055], [[[.36, 2.4], [.46, 2.15], [.62, 1.88], [.74, 1.36], [.78, 1.1]], .05], [[[.42, 2.3, -.06], [.56, 2.1, -.02], [.74, 1.86], [.86, 1.56]], .045],
    [[[-.5, 2.45, -.05], [-.47, 2.25], [-.44, 2.08], [-.3, 1.96]], .04],
  ].map(([p, r]) => fold(on(p, -.014 + r * (p[0][1] < 2.2 && p[0][0] < 0 ? .5 : .3)), taper(r)));
}
function shawl(x, y, z) {
  let s = solid(x, y, z); const near = abs(s) < .16; const q = toHead(x, y, z);
  if (near) {
    const m = hypot(q[0] / .278, (q[1] - 2.35) / .385), f = smooth(1.98, 2.3, q[1]) * smooth(1.05, 1.25, m) * (1 - smooth(-.1, -.35, q[2])); s -= f * .046 * (ridge(m * 7.4 + 1.4 * noise(q[0] * 2.2, q[1] * 2.2, 3) + q[0] * 1.3) - .5);
    const a = atan2(x, z + .15), b = smooth(.9, 1.5, abs(a)) * (1 - smooth(1.75, 2.15, y)); s -= b * (.036 + .03 * smooth(1.6, .6, y)) * (ridge(a * 5.2 + 1.2 * noise(a * 1.4, y, 3) + .7 * sin(y * 2.2), .7) - .5);
    s -= .004 * noise(x * 4, y * 4, z * 4);
    for (const g of folds) { const d = g(x, y, z); if (d < .2) s = smin(s, d, .034); }
  }
  const [e, k] = edge(atan2(x, (z + .1) + (.58 - z - .1) * smooth(.0, .32, z))), w = 0; let d = smax(s, -(s + .06), .012); d = smax(d, (e + w - y) / sqrt(1 + k * k * 1.6), .02); return max(smax(d, -opening(q), .035), FLOOR - y);
}
export function shawlGeo() { folds = ropes(); return skin(shawl, [-1.16, .45, -1.0], [1.16, 2.96, .8], .0145, .9, true); }
// Outline of the shawl on the floor, for the fringe.
export function floorEdge(a) { let r = 1.4; for (let i = 0; i < 50; i++) { const d = solid(r * sin(a), .56, r * cos(a) - .15); if (d < .004) break; r -= max(.004, d * .7); } return r; }

// ---- kandora ----
const torso = blend(.12, ball(0, 1.42, .02, .5, .52, .42), ball(0, 1.62, .17, .41, .25, .27), ball(0, 1.3, .13, .52, .33, .37)), hips = ball(0, .92, -.02, .68, .5, .48);
const legs = blend(.09, ...[-1, 1].flatMap(s => [rod([s * .26, .93, .14], [s * .655, .825, .36], .29, .325), rod([s * .56, .72, .47], [s * -.12, .66, .58], .225, .2)]), ball(0, .66, .5, .62, .2, .27));
// Folds run from the waist over each thigh, and gather under the knees.
let pleats = [];
const FOLDS = [...[-1, 1].flatMap(s => [[[[.1, 1.2], [.32, 1.16], [.58, 1.05], [.8, .86]], .036], [[[.07, 1.13], [.27, 1.05], [.5, .9], [.68, .7]], .04], [[[.05, 1.05], [.19, .94], [.36, .78], [.48, .6]], .038], [[[.86, .72], [.66, .62], [.4, .56], [.12, .58]], .036]].map(([p, r]) => [p.map(([x, y]) => [x * s, y + (s > 0 ? .012 : 0)]), r])),
  [[[-.44, 1.27], [-.2, 1.225], [.08, 1.215], [.42, 1.26]], .032], [[[-.4, 1.35], [-.15, 1.31], [.12, 1.315], [.36, 1.36]], .024]];
export function dress(x, y, z) {
  let d = blend(.07, torso, blend(.1, hips, legs))(x, y, z);
  if (abs(d) < .14) { d -= .005 * noise(x * 3, y * 3, z * 3); for (const g of pleats) { const e = g(x, y, z); if (e < .2) d = smin(d, e, .05); } }
  return max(d, FLOOR - y);
}
export function dressGeo() { pleats = []; pleats = FOLDS.map(([p, r]) => fold(line(p.map(([x, y]) => [x, y, (front(dress, x, y) ?? .3) + r * .12])), t => r * (.2 + .8 * sin(PI * clamp(.05 + t * .9)) ** .7))); return skin(dress, [-1.1, .45, -.6], [1.1, 1.98, 1.06], .0175, .9, true); }
export const lapZ = (x, y, l = 0) => front(dress, x, y, l) ?? 0;
