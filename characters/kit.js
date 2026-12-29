// Shared parts for the characters: materials with baked shade, set-in eyes, hands, feet.
import * as THREE from 'three';
import { clamp, smooth, grid, normals, ball, rod, blend, skin } from './shapes.js';
const { sin, cos, exp, sqrt, PI, abs, hypot, min, max } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function film(mat, glow = '#000', power = 3) {
  mat.onBeforeCompile = sh => { sh.uniforms.uGlow = { value: new THREE.Color(glow) };
    sh.vertexShader = 'attribute float ao; varying float vAo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAo = ao;');
    sh.fragmentShader = 'varying float vAo; uniform vec3 uGlow;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `vec3 shade = pow(vec3(clamp(vAo, .02, 1.)), vec3(1.0, 1.18, 1.3)); float edge = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), ${power.toFixed(1)}); outgoingLight = outgoingLight * shade + uGlow * edge * vAo * (.55 + .45 * abs(normal.x));\n#include <opaque_fragment>`); };
  return mat;
}
export const std = (o, glow, pw) => film(new THREE.MeshPhysicalMaterial(o), glow, pw);
export const adder = top => (geo, mat, name, to = top) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = m.receiveShadow = true; to.add(m); return m; };
// Baked shade per vertex; plain white where there is none.
export function shade(root, ao) {
  let n = 0; root.traverse(m => { if (!m.isMesh || m.material.isShaderMaterial) return; const c = m.geometry.attributes.position.count, key = m.name + n++; m.userData.key = key;
    const a = new Float32Array(c).fill(1), b = ao?.[key]; if (b) { const q = atob(b); if (q.length === c) for (let i = 0; i < c; i++) a[i] = q.charCodeAt(i) / 255; }
    if (m.geometry.attributes.ao) m.geometry = m.geometry.clone(); m.geometry.setAttribute('ao', new THREE.BufferAttribute(a, 1)); });
}
export const mirror = g => { const m = g.clone().scale(-1, 1, 1), i = m.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; return m; };
export const lathe = (pts, n = 64) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
// Smooth curve through [y, r] pairs.
export function profile(pairs) {
  const c = new THREE.CatmullRomCurve3(pairs.map(([y, r]) => V(y, r, 0)), false, 'centripetal'), P = c.getPoints(600);
  return y => { if (y <= P[0].x) return P[0].y; let a = 0, b = P.length - 1; if (y >= P[b].x) return P[b].y; while (b - a > 1) { const m = (a + b) >> 1; P[m].x <= y ? a = m : b = m; } const t = (y - P[a].x) / (P[b].x - P[a].x || 1); return P[a].y + (P[b].y - P[a].y) * t; };
}

// An eye laid on a surface at(x, y, lift) -> [x, y, z], so it never bulges.
export function eyeShape({ a, b, lean = 0, low = .88 }) {
  const C = cos(lean), S = sin(lean), l = Y => Y < 0 ? low : 1;
  return { a, b, r: (dx, dy) => { const Y = -dx * S + dy * C; return hypot((dx * C + dy * S) / a, Y / b / l(Y)); }, at: (E, X, Y) => { Y *= l(Y); return [E[0] + a * X * C - b * Y * S, E[1] + a * X * S + b * Y * C]; } };
}
export function setEye({ add, to, E, shape, at, lens, skinMat, tint = () => [1, 1, 1], uv = (x, y) => [x, y], k = 1, dome = .02, rim = 1.42, lash = .7 }) {
  const P = (X, Y, h) => at(...shape.at(E, X, Y), h * k), ring = (u, v) => [(1 - v) * cos(u * 2 * PI), (1 - v) * sin(u * 2 * PI)], Q = v => rim - (rim - .95) * v;
  add(grid(64, 14, (u, v) => { const [X, Y] = ring(u, v); return P(X, Y, -.013 + dome * sqrt(Math.max(0, 1 - X * X - Y * Y))); }, { uv: (u, v) => { const [X, Y] = ring(u, v); return [.5 + X / 4, .5 + Y * shape.b / shape.a / 4]; },
    color: (u, v) => { const [, Y] = ring(u, v), s = (1 - .5 * smooth(.72, 1, 1 - v)) * (1 - .38 * smooth(.2, 1, Y)); return [s, s * (.9 + .1 * s), s * (.82 + .18 * s)]; } }), lens, 'eye', to).castShadow = false;
  add(grid(88, 24, (u, v) => { const t = u * 2 * PI, up = smooth(-.35, .75, sin(t)), q = Q(v);
    return P(q * cos(t), q * sin(t), (.004 + .013 * up) * exp(-(((q - 1.07) / .07) ** 2)) - .009 * up * exp(-(((q - 1.24) / .05) ** 2)) - .05 * (1 - smooth(.95, .995, q)) + .0025 - .006 * smooth(rim - .18, rim, q)); },
    { closed: true, uv: (u, v) => { const q = Q(v), t = u * 2 * PI; return uv(...shape.at(E, q * cos(t), q * sin(t))); }, color: (u, v, p) => { const q = Q(v), t = u * 2 * PI, up = smooth(-.35, .75, sin(t)), s = (1 - lash * (1 - smooth(.975, 1.015, q))) * (1 - .3 * up * exp(-(((q - 1.24) / .045) ** 2))); return tint(...p).map(c => c * s); } }), skinMat, 'socket', to).castShadow = false;
  const lid = (u, v, shut) => { const X = (u * 2 - 1) * 1.03, e = sqrt(Math.max(0, 1.061 - X * X)), lo = e * (1 - 2 * shut), Y = lo + (e - lo) * v; return P(X, Y, .013 + .006 * exp(-v * 6)); };
  const m = add(grid(28, 10, (u, v) => lid(u, v, 1), { uv: (u, v) => uv(...shape.at(E, (u * 2 - 1) * .7, v * .9)), color: (u, v, p) => { const s = .16 + .84 * smooth(-.04, .24, v); return tint(...p).map(c => c * s); } }), skinMat, 'eye-shut', to); m.castShadow = false; let last = -1;
  return shut => { shut = clamp(shut); m.visible = shut > .03; if (!m.visible || abs(shut - last) < .003) return; last = shut; const p = m.geometry.attributes.position; let n = 0; for (let y = 0; y <= 10; y++) for (let x = 0; x <= 28; x++) p.setXYZ(n++, ...lid(x / 28, y / 10, shut)); p.needsUpdate = true; normals(m.geometry); };
}

// Hand with its own forearm, fingers along +Y, palm toward +Z, thumb on +X. grip 1 wraps a cylinder of radius ~R; 0 is open.
export function hand({ grip = 1, R = .4, len = [.24, .28, .256], r = .054, thumb = [[.155, .1, .02], [.2, .175, .06]], point = -1, arm = .098, wrist = .108 } = {}) {
  const at = (x, l, i) => { const g = i === point ? 0 : grip, a = l / R; return [x * (1 + .5 * (1 - g) * l * 2.4), .1 + g * R * sin(a) + (1 - g) * l * .92, g * R * (1 - cos(a)) - .004]; };
  const n = len.length, f = len.map((L, i) => { const x = n === 1 ? 0 : -.096 + .19 * i / (n - 1), q = n > 3 ? r * .86 : r, c = [0, .33, .66, 1].map(t => at(x, .04 + (L - .04) * t, i)); return blend(.02, rod(c[0], c[1], q, q), rod(c[1], c[2], q, q * .97), rod(c[2], c[3], q * .97, q * .86)); });
  return skin(blend(.075, blend(.05, ball(0, .06, .002, .138, .145, .088), rod([-.01, -.02, -.004], [0, .09, 0], .112, .1)), rod([0, -.36, -.004], [0, -.04, -.004], arm, wrist), blend(.014, ...f), blend(.03, rod([.075, .02, .004], [...thumb[0]], .056, .052), rod(thumb[0], thumb[1], .052, .044))), [-.27, -.49, -.2], [.32, .62, .46], .0125);
}
// Arm that ends inside the hand's own forearm (scale s), so the wrist has no step.
export const armR = (s, up = 1.25) => t => s * (t < .75 ? .114 * (up - (up - 1) * smooth(0, .75, t)) : .114 - .014 * (t - .75) * 4 - .06 * smooth(.92, 1, t));
export const wristPts = (p, f, s) => [p.clone().addScaledVector(f, -.30 * s), p.clone().addScaledVector(f, -.12 * s)];
export const frame = (x, f, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f, z));
// Hand axes from finger direction f and palm direction z.
export function aim(f, z) { f = f.clone().normalize(); z = z.clone().addScaledVector(f, -z.dot(f)).normalize(); return frame(V().crossVectors(f, z), f, z); }

export function footGeo(r = .112) { return skin(blend(.03, ball(0, .13, -.02, .115, .085, .19), rod([0, .16, -.06], [0, .3, -.06], r, r), blend(.008, ball(-.078, .105, .2, .062, .056, .08), ball(.012, .1, .215, .05, .047, .068), ball(.085, .095, .185, .045, .043, .06))), [-.2, .02, -.25], [.2, .38, .33], .0125); }
export function soleGeo() {
  const s = new THREE.Shape(); s.moveTo(0, -.29); s.bezierCurveTo(.17, -.29, .15, -.05, .165, .1); s.bezierCurveTo(.18, .3, .1, .33, 0, .33); s.bezierCurveTo(-.12, .33, -.18, .28, -.165, .1); s.bezierCurveTo(-.15, -.05, -.17, -.29, 0, -.29);
  return new THREE.ExtrudeGeometry(s, { depth: .04, bevelSize: .012, bevelThickness: .012, bevelSegments: 4, curveSegments: 24 }).rotateX(PI / 2).translate(0, .055, 0);
}
export const strapGeo = (z0, w, h = .205, wide = .152) => grid(40, 6, (u, v) => { const a = PI - u * PI; return [-wide * cos(a), .05 + (h - .045 * v) * Math.pow(sin(a), .75), z0 + v * w]; });

export function steam(w = .5, h = 1.15) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix * vec4(0., 0., 0., 1.); c.xy += position.xy; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 v; uniform float t; void main(){ float y = v.y, a = 0.; for (int i = 0; i < 2; i++) { float k = float(i), c = .5 + (.05 + .16 * y) * sin(y * 7. - t * 1.1 + k * 2.4) + .05 * sin(y * 15. - t * 1.7 + k), w = .035 + .11 * y; a += exp(-pow((v.x - c) / w, 2.)); } gl_FragColor = vec4(1., .985, .95, a * .3 * smoothstep(0., .12, y) * (1. - smoothstep(.35, 1., y))); }' }));
  m.name = 'steam'; m.renderOrder = 5; return m;
}
// Gaze and blinking, shared by everyone.
export function lively(rest) {
  let look = rest.clone(), to = rest.clone(), nl = 3, nb = 2.2, bk = -9;
  return (t, dt, still, front) => { if (!still) { if (t > nl) { nl = t + 1.8 + Math.random() * 2.6; const r = Math.random(); to.copy(rest); if (r > .5) to.set(r > .75 ? -.02 : -rest.x, r > .75 ? -.04 : rest.y, 0); } if (t > nb) { bk = t; nb = t + 2.4 + Math.random() * 3; } }
    if (front > .1) to.set(0, -.02, 0); look.lerp(to, 1 - exp(-dt * 11)); return { look, blink: Math.max(0, 1 - abs((t - bk - .08) / .09)) }; };
}
export const swell = (t, t0, a = .55, b = 2.4, c = 3.1) => { const w = t - t0; return smooth(0, a, w) * (1 - smooth(b, c, w)); };

// A sculpted hand: palm and wrist as rods, each finger as its own path, so every finger stays separate.
export function sculpt({ palm, fingers, cell = .0068, soft = .03, gap = .007, pad = .06, round = false, limb = null, bead = .012 }) {
  if (round) fingers = fingers.map(f => ({ ...f, p: new THREE.CatmullRomCurve3(f.p.map(q => V(...q)), false, 'centripetal').getPoints(bead ? 12 : 40).map(q => q.toArray()) }));
  const P = palm.map(q => q.length > 4 ? ball(...q) : rod(...q)), F = fingers.map(({ p, r }) => (bead ? (...f) => blend(bead, ...f) : (...f) => (x, y, z) => { let d = 9; for (const g of f) d = min(d, g(x, y, z)); return d; })(...p.slice(1).map((b, i) => { const n = p.length - 1, w = t => !bead ? r * (1.05 - .19 * smooth(.35, 1, t) + .07 * exp(-(((t - .45) / .09) ** 2)) + .045 * exp(-(((t - .74) / .07) ** 2))) : round ? r * (1 - .07 * smooth(.45, .8, t) + .05 * exp(-(((t - .93) / .1) ** 2))) : r * (1.04 - .16 * t); return rod(p[i], b, w(i / n), w((i + 1) / n)); })));
  const lo = [9, 9, 9], hi = [-9, -9, -9], see = (q, r) => q.forEach((v, i) => { lo[i] = min(lo[i], v - r); hi[i] = max(hi[i], v + r); }); fingers.forEach(f => f.p.forEach(q => see(q, f.r + pad / 3))); palm.forEach(q => q.length > 4 ? see(q.slice(0, 3), max(q[3], q[4], q[5]) + pad / 3) : [q[0], q[1]].forEach((e, i) => see(e, (q[2 + i] ?? q[2]) + pad / 3)));
  // limb: [[x, y, z, r], ...] from the palm to the shoulder, even in thickness at every joint
  if (limb && !bead) { const c = new THREE.CatmullRomCurve3(limb.map(q => V(...q.slice(0, 3))), false, 'centripetal'), n = limb.length - 1; limb = [...Array(37)].map((_, i) => { const t = i / 36, k = Math.min(n - 1, t * n | 0), f = t * n - k; return [...c.getPoint(t).toArray(), limb[k][3] + (limb[k + 1][3] - limb[k][3]) * f]; }); }
  const join = bead ? (...f) => blend(.012, ...f) : (...f) => (x, y, z) => { let d = 9; for (const g of f) d = min(d, g(x, y, z)); return d; }, A = limb && join(...limb.slice(1).map((b, i) => rod(limb[i], b, limb[i][3], b[3]))); if (limb) limb.forEach(q => see(q.slice(0, 3), q[3] + pad / 3));
  const body = blend(.05, ...P); return skin(blend(soft, A ? blend(.045, body, A) : body, blend(gap, ...F)), lo, hi, cell, .24, round ? 'sparse' : false);
}
// Nails sit on the outer side of each fingertip. out = direction the nail faces.
export function nails(list, r, thick = .3, up = .7) {
  return list.map(({ p, out, k = 1 }) => { const b = V(...p[p.length - 1]), f = b.clone().sub(V(...p[p.length - 2])).normalize(), o = V(...out).addScaledVector(f, -V(...out).dot(f)).normalize(), g = new THREE.SphereGeometry(1, 18, 12).scale(r * .62 * k, r * .8 * k, r * thick * k); g.applyQuaternion(frame(V().crossVectors(f, o), f, o)); const c = b.addScaledVector(f, r * .18).addScaledVector(o, r * up * k); return g.translate(c.x, c.y, c.z); });
}
// Several small pieces as one mesh.
export function merge(list) { const P = [], N = [], U = [], I = []; for (const g of list) { const o = P.length / 3, a = g.attributes; for (const v of a.position.array) P.push(v); for (const v of a.normal.array) N.push(v); for (const v of a.uv.array) U.push(v); for (const i of g.index.array) I.push(i + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
