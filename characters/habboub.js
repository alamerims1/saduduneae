// Habboub himself. One unit is roughly 100 px of the front view on his character sheet.
import * as THREE from 'three';
import { noise, clamp, smooth, grid, normals, sweep, ball, rod, blend, skin } from './shapes.js';
import * as T from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, exp, abs, sqrt, sign } = Math;
const CY = 1.72, H = 1.25, RX = .81, RZ = .62;

// ---- body surface ----
const girth = yn => (1 - .07 * (yn + .3)) * Math.pow(Math.max(1e-4, 1 - yn * yn), .43);
const creaseX = y => -.01 + .034 * sin(y * 5.1 + .6) + .02 * sin(y * 13.3) + .03 * noise(y * 10, 4.2) + .012 * noise(y * 27, 8.2);
const TILT = -.19, face = (x, y) => [x * cos(TILT) - (y - 2.2) * sin(TILT), 2.2 + x * sin(TILT) + (y - 2.2) * cos(TILT)]; // the whole face leans, like in the picture
const SMILE = { y: 1.905, w: .215 };
const smileY = x => SMILE.y + .085 * ((x + .02) / SMILE.w) ** 2 - .1 * x;
const EYES = [-1, 1].map(s => face(s * .238, 2.228));
export function surface(x, y, lift = 0) { // point on the front of the bean, with its normal
  const yn = (y - CY) / H, g = girth(yn), s = clamp(x / (RX * g), -.999, .999), z = RZ * g * sqrt(1 - s * s), n = V(x / RX ** 2, (y - CY) / H ** 2, z / RZ ** 2).normalize();
  return { p: V(x, y, z).addScaledVector(n, lift), n };
}
function creaseAt(x, y) { const t = smooth(.52, .74, y) * (1 - smooth(1.6, 1.76, y)); return { t, d: x - creaseX(y), w: .008 + .038 * t * (1 + .4 * noise(y * 9, 1.7) + .35 * noise(y * 31, 6.1)) }; }
function bean(u, v, sealed = false, smile = 1) { // sealed: no eye holes
  const q = u * 2 * PI - PI, a = q - .62 * sin(q), t = (v - .5) * PI, yn = sin(t), g = girth(yn), y = CY + H * yn;
  const x = RX * g * sin(a), z = RZ * g * cos(a), n = V(x / RX ** 2, (y - CY) / H ** 2, z / RZ ** 2).normalize();
  let d = .012 * noise(x * 2.4, y * 2.4, z * 2.4) + .003 * noise(x * 8, y * 8, z * 8);
  if (z > 0) {
    const c = creaseAt(x, y); d += c.t * (.012 * exp(-(((abs(c.d) - c.w - .03) / .03) ** 2)) - .1 * exp(-((c.d / c.w) ** 4)) + .05 * exp(-((c.d / c.w) ** 4)) * noise(x * 30, y * 9));
    const mx = clamp(abs(x) / SMILE.w, 0, 1.6), md = y - smileY(x), on = smile * (1 - smooth(.94, 1.06, mx));
    d -= .032 * on * exp(-((md / .014) ** 2)); d += .02 * on * exp(-(((md + .055) / .035) ** 2));
    for (const s of [-1, 1]) { const cx = s * .3, cy = smileY(s * .215) + .012, ex = EYES[s < 0 ? 0 : 1];
      d += smile * .03 * exp(-(((x - cx) / .08) ** 2) - ((y - cy) / .075) ** 2); d -= smile * .035 * exp(-(((x - s * .222) / .018) ** 2) - ((y - cy) / .035) ** 2);
      if (!sealed) d -= .07 * (1 - smooth(.98, 1.16, eyeR(x - ex[0], y - ex[1]))); }
  }
  return [x + n.x * d, y + n.y * d, z + n.z * d];
}
// Eyes sit in the face: every part is laid on the bean's own surface, so nothing sticks out from the side.
const EYE = { a: .139, b: .162, lean: TILT * .7 }, EC = cos(EYE.lean), ES = sin(EYE.lean);
const low = Y => Y < 0 ? .88 : 1; // the smile pushes the lower lid up a little
const eyeR = (dx, dy) => { const Y = -dx * ES + dy * EC; return Math.hypot((dx * EC + dy * ES) / EYE.a, Y / EYE.b / low(Y)); };
const eyeAt = (E, X, Y0, Y = Y0 * low(Y0)) => [E[0] + EYE.a * X * EC - EYE.b * Y * ES, E[1] + EYE.a * X * ES + EYE.b * Y * EC];
function beanUV(x, y) { const yn = (y - CY) / H, a = Math.asin(clamp(x / (RX * girth(yn)), -.999, .999)); let q = a * 2; for (let i = 0; i < 12; i++) q -= (q - .62 * sin(q) - a) / (1 - .62 * cos(q)); return [(q + PI) / (2 * PI), Math.asin(yn) / PI + .5]; }
function onFace(x, y, lift, smile = 0) { const p = bean(...beanUV(x, y), true, smile), n = surface(x, y).n; return [p[0] + n.x * lift, p[1] + n.y * lift, p[2] + n.z * lift]; }
const eyeball = (E, X, Y) => onFace(...eyeAt(E, X, Y), -.013 + .02 * sqrt(Math.max(0, 1 - X * X - Y * Y)));
// soft lid around the opening: v = 0 is the outer edge (under the skin), v = 1 tucks in behind the eye
function lidRim(E, u, v) {
  const t = u * 2 * PI, up = smooth(-.35, .75, sin(t)), q = 1.42 - .47 * v;
  const h = (.004 + .013 * up) * exp(-(((q - 1.07) / .07) ** 2)) - .009 * up * exp(-(((q - 1.24) / .05) ** 2)) - .05 * (1 - smooth(.95, .995, q)) + .0025 - .006 * smooth(1.24, 1.42, q);
  return onFace(...eyeAt(E, q * cos(t), q * sin(t)), h, smooth(1.04, 1.3, q));
}
function lidShut(E, u, v, shut) { const X = (u * 2 - 1) * 1.03, e = sqrt(Math.max(0, 1.061 - X * X)), lo = e * (1 - 2 * shut), Y = lo + (e - lo) * v; return onFace(...eyeAt(E, X, Y), .013 + .004 * exp(-v * 6)); }
function beanColor(u, v, [x, y, z]) {
  let c = [1, 1, 1]; const m = (k, t) => { c = c.map((o, i) => o + (k[i] - o) * t); };
  m([1.18, 1.1, 1.04], .4 * smooth(-.2, .8, noise(x * 2.2, y * 2.2, z * 2.2)));
  if (z > 0) { const k = creaseAt(x, y); m([2.1, 1.75, 1.1], .85 * k.t * exp(-(((abs(k.d) - k.w - .012) / .02) ** 2)) * (.6 + .5 * noise(y * 22, x * 30))); m([.07, .045, .035].map(q => q * (1 + .8 * noise(x * 40, y * 12))), k.t * exp(-((k.d / (k.w * 1.12)) ** 6)));
    const mx = abs(x) / SMILE.w; if (mx < 1.05) m([.22, .13, .1], .9 * exp(-(((y - smileY(x)) / .011) ** 2)) * (1 - smooth(.92, 1.05, mx))); }
   m([.5, .42, .4], .7 * (1 - smooth(.47, .75, y)));
  return c;
}

// ---- turban: each wrap is a rounded roll around a tilted ring; the highest roll wins ----
const TC = V(.0, 2.71, -.045), TR = V(.635, .43, .56);
const W = (x, y, z, d, w, h) => ({ n: V(x, y, z).normalize(), d, w, h });
// Two families, as in the picture: one rises to the right, the other (with the sadu band) crosses over it and falls toward the hanging end.
const WRAPS = [W(-.42, 1, -.1, -.66, .17, .15), W(-.62, 1, -.1, -.42, .15, .185), W(-.3, 1, -.05, -.24, .14, .19), W(-.6, 1, -.05, -.06, .15, .2), W(.5, 1, -.02, -.24, .15, .225), W(.5, 1, -.08, .06, .2, .255), W(.42, 1, -.3, .3, .14, .23), W(.2, 1, -.35, .5, .135, .22), W(.5, 1, -.05, .66, .13, .205), W(.05, 1, -.4, .8, .13, .19), W(.4, 1, -.1, .93, .15, .17), W(.1, 1, -.3, -.7, .18, .16), W(.35, 1, -.35, -.5, .15, .185), W(.45, 1, -.2, -.36, .12, .2)];
const smax = (a, b, k) => { const h = clamp(.5 + .5 * (a - b) / k); return b + (a - b) * h + k * h * (1 - h); };
function wrapHeight(e) { // each wrap is fullest near its lower edge and slides under the next one
  let h = .11; WRAPS.forEach((w, i) => { const n = noise(e.x * 1.7 + i * 5, e.z * 1.7, i), q = (e.dot(w.n) - w.d) / w.w + .14 * n; if (abs(q) >= 1) return;
    const soft = i === 5 ? .3 : 1, crease = Math.pow(1 - abs(sin(q * 2.6 + 2.2 * n + i)), 3); h = smax(h, w.h * Math.pow(1 - q * q, .38) * (1 - .1 * (q + 1)) - soft * (.012 * crease * (1 - q * q)) + .004 * soft * n, .007); }); const hem = 1 - smooth(-.72, -.42, e.y); return h + (.15 - h) * hem; }
function turban(e, lift = 0) { return V(e.x * TR.x, e.y * TR.y, e.z * TR.z).multiplyScalar(1 + wrapHeight(e) + lift).add(TC); }
const foldShade = e => { const h = wrapHeight(e), k = clamp((h - .1) / .1), under = smooth(-.75, -.3, e.y); const v = (.58 + .42 * k) * (.8 + .2 * under); return [v, v * (.94 + .06 * k), v * (.86 + .14 * k)]; };
const dir = (a, t) => V(cos(t) * sin(a), sin(t), cos(t) * cos(a));
function turbanBand(u, v) { const w = WRAPS[5], a = u * 2 * PI, x = V(1, 0, 0).addScaledVector(w.n, -w.n.x).normalize(), z = V().crossVectors(x, w.n), d = w.d + (v - .5) * .3, r = sqrt(1 - d * d);
  const e = V().addScaledVector(w.n, d).addScaledVector(x, r * sin(a)).addScaledVector(z, r * cos(a)); return turban(e, .014).toArray(); }

// ---- hanging end ----
const TAIL = new THREE.CatmullRomCurve3([V(.36, 2.66, -.12), V(.70, 2.30, -.12), V(.90, 1.85, -.2), V(1.07, 1.35, -.22), V(1.2, .68, -.26)]), LEN = 1.92;
const tailW = q => .07 + .23 * smooth(0, .6, q), tailQ = (u, v) => v * (1 - .44 * u);
function tailPoint(u, v, time = 0) {
  const q = tailQ(u, v), c = TAIL.getPoint(q), s = u * 2 - 1, w = tailW(q), A = V(.85, 0, -.527), N = V(.527, 0, .85), sway = q * q * (.05 * sin(time * 1.3) + .02 * sin(time * 2.9 + q * 4));
  const f = (.085 - .035 * q) * sin(s * 3.4 + .9 + q * 1.6) * smooth(0, .12, q) + .022 * sin(s * 9 + q * 3) * (1 - q) * smooth(0, .1, q) + .02 * noise(s * 1.5, q * 4) - .07 * s * s * q;
  return c.addScaledVector(A, s * w).addScaledVector(N, f + sway).add(V(sway * .6, 0, 0)).toArray();
}
const tailUV = (u, v) => { const X = 2 * u * .27, Y = LEN - tailQ(u, v) * LEN, a = .54, b = .84; return [(X * a + Y * b) / .19, 1 - (Y * a - X * b * -1 * -1 + .4536 * 0) / .6]; };

// Film touches in the shader: baked contact shade (warm in the creases) and a soft glow on the edges.
const uWave = { value: 0 };
function film(mat, glow, power = 3) {
  mat.onBeforeCompile = sh => { sh.uniforms.uWave = uWave; sh.uniforms.uGlow = { value: new THREE.Color(glow) };
    sh.vertexShader = 'attribute vec2 ao; uniform float uWave; varying float vAo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAo = mix(ao.x, ao.y, uWave);');
    sh.fragmentShader = 'varying float vAo; uniform vec3 uGlow;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `vec3 shade = pow(vec3(clamp(vAo, .02, 1.)), vec3(1.0, 1.22, 1.35)); float edge = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), ${power.toFixed(1)}); outgoingLight = outgoingLight * shade + uGlow * edge * vAo * (.55 + .45 * abs(normal.x));\n#include <opaque_fragment>`); };
  return mat;
}
export function makeHabboub(skinImage, ao) {
  const roast = T.roast(skinImage), cloth = T.weave(8, 3.5), std = (o, glow = '#000', pw) => film(new THREE.MeshPhysicalMaterial(o), glow, pw);
  const M = {
    body: std({ map: roast.map, bumpMap: roast.bump, bumpScale: .55, roughness: .6, vertexColors: true, clearcoat: .12, clearcoatRoughness: .55 }, '#a2531a', 3.4),
    skin: std({ map: roast.map, bumpMap: roast.bump, bumpScale: .3, roughness: .6, clearcoat: .12, clearcoatRoughness: .55 }, '#a2531a', 3.4),
    cloth: std({ map: cloth.map, bumpMap: cloth.bump, vertexColors: true, bumpScale: .7, roughness: .95, sheen: .5, sheenColor: new THREE.Color('#fff1da'), sheenRoughness: .8, side: 2 }, '#6b4d2c', 2.6),
    band: std({ map: T.band(15), roughness: .95, side: 2 }), strap: std({ map: T.band(2.6), roughness: .95, side: 2 }), cupBand: std({ map: T.band(9), roughness: .9 }),
    tail: std({ vertexColors: true, map: T.tail(), bumpMap: cloth.tailBump, bumpScale: .7, roughness: .95, side: 2, alphaTest: .5 }, '#6b4d2c', 2.6),
    eye: std({ map: T.eye(), vertexColors: true, roughness: .55, specularIntensity: .5 }), brow: std({ color: '#22100a', roughness: .85, bumpMap: roast.bump, bumpScale: 3 }),
    leather: std({ color: '#33190f', roughness: .7, bumpMap: roast.bump, bumpScale: 1 }), cup: std({ color: '#4a413d', roughness: .8, bumpMap: roast.paper, bumpScale: .5 }, '#5a3a20', 3.5), lid: std({ color: '#302826', roughness: .6 }, '#5a3a20', 3.5),
    mouth: std({ map: T.mouth(), roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }),
  };
  const root = new THREE.Group(), top = new THREE.Group(); root.name = 'Habboub'; root.add(top);
  const add = (geo, mat, name, to = top) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = m.receiveShadow = true; to.add(m); return m; };

  add(grid(340, 250, bean, { closed: true, color: beanColor, uv: (u, v) => { const q = u * 2 * PI - PI; return [(q - .62 * sin(q)) / (2 * PI), v]; } }), M.body, 'body');
  const hat = new THREE.Group(), tilt = new THREE.Group(); tilt.position.copy(TC); tilt.rotation.set(-.3, 0, -.24); hat.position.copy(TC).negate(); tilt.add(hat); top.add(tilt);
  add(grid(380, 180, (u, v) => turban(dir(u * 2 * PI + PI, -.92 + v * (PI / 2 + .9199))).toArray(), { closed: true, color: (u, v) => foldShade(dir(u * 2 * PI + PI, -.92 + v * (PI / 2 + .9199))) }), M.cloth, 'turban', hat);
  add(grid(320, 14, turbanBand, { closed: true, uv: (u, v) => [u, v] }), M.band, 'turban-band', hat);
  const tail = add(grid(26, 70, (u, v) => tailPoint(u, v), { uv: tailUV, color: (u, v) => { const k = clamp(.9 + .16 * sin((u * 2 - 1) * 3.4 + .9 + v * 1.6), .7, 1) * (.6 + .4 * smooth(0, .18, v)); return [k, k * .97, k * .92]; } }), M.tail, 'tail');

  tail.geometry.setAttribute('uv1', new THREE.Float32BufferAttribute([...Array(71 * 27)].flatMap((_, i) => { const u = (i % 27) / 26, v = Math.floor(i / 27) / 70; return [u * .55, tailQ(u, v) * 1.9]; }), 2));
  tail.receiveShadow = false;

  // eyes
  const eyes = [0, 1].map(i => {
    const E = EYES[i], ring = (u, v) => [(1 - v) * cos(u * 2 * PI), (1 - v) * sin(u * 2 * PI)];
    const skinUV = (x, y) => { const [q, v] = beanUV(x, y), a = q * 2 * PI - PI; return [(a - .62 * sin(a)) / (2 * PI), v]; };
    add(grid(72, 14, (u, v) => eyeball(E, ...ring(u, v)), { uv: (u, v) => { const [X, Y] = ring(u, v); return [.5 + X / 4, .5 + Y * EYE.b / EYE.a / 4]; },
      color: (u, v) => { const [X, Y] = ring(u, v), k = (1 - .5 * smooth(.72, 1, 1 - v)) * (1 - .38 * smooth(.35, 1, Y)); return [k, k * (.9 + .1 * k), k * (.82 + .18 * k)]; } }), M.eye, 'eye').castShadow = false;
    add(grid(96, 26, (u, v) => lidRim(E, u, v), { closed: true, uv: (u, v) => { const q = 1.42 - .47 * v, t = u * 2 * PI; return skinUV(...eyeAt(E, q * cos(t), q * sin(t))); },
      color: (u, v, p) => { const q = 1.42 - .47 * v, t = u * 2 * PI, up = smooth(-.35, .75, sin(t)), k = (1 - .7 * (1 - smooth(.975, 1.015, q))) * (1 - .3 * up * exp(-(((q - 1.24) / .045) ** 2))); return beanColor(0, 0, p).map(c => c * k); } }), M.body, 'socket').castShadow = false;
    const shut = add(grid(28, 10, (u, v) => lidShut(E, u, v, 1), { uv: (u, v) => skinUV(...eyeAt(E, (u * 2 - 1) * .7, v * .9)), color: (u, v) => { const k = .16 + .84 * smooth(-.04, .24, v); return [k, k, k]; } }), M.body, 'eye-shut'); shut.castShadow = false; shut.visible = false;
    return { shut, set(k) { shut.visible = k > .04; if (!shut.visible) return; const p = shut.geometry.attributes.position; let n = 0; for (let y = 0; y <= 10; y++) for (let x = 0; x <= 28; x++) p.setXYZ(n++, ...lidShut(E, x / 28, y / 10, k)); p.needsUpdate = true; normals(shut.geometry); } };
  });
  // brows
  const brows = [-1, 1].map(s => { const g = new THREE.Group(), p = [0, .33, .66, 1].map(t => { const [x, y] = face(s * (.1 + t * .25), 2.435 + .04 * sin(t * PI) - .055 * t + (s < 0 ? .015 : -.01)), f = surface(x, y, .022); return f.p; });
    add(sweep(p, t => .036 * Math.pow(clamp(sin(PI * clamp(t * .94 + .03))), .4), 24, 14), M.brow, 'brow', g).scale.set(1, 1, 1); top.add(g); return g; });
  // open mouth: closed at rest, opens downward from the smile line
  const mouthAt = open => (u, v) => { const s = u * 2 - 1, x = s * SMILE.w * .93, yb = smileY(x) - open * .18 * sqrt(1 - s * s) * v; return surface(x, yb, .02 + .012 * open).p.toArray(); };
  const mouth = add(grid(30, 10, mouthAt(0), { uv: (u, v) => [u, 1 - v] }), M.mouth, 'mouth'); mouth.castShadow = false; mouth.visible = false; M.mouth.side = 2;

  // cup
  const cup = new THREE.Group(); cup.position.set(-.80, .93, .50); cup.rotation.set(.05, 0, .17); top.add(cup);
  const lathe = (pts, mat, n) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 72), mat, n, cup);
  lathe([[0, .02], [.262, .02], [.27, 0], [.278, .012], ...[...Array(24)].map((_, i) => [.278 + .1 * (i + 1) / 24, .012 + 1.188 * (i + 1) / 24])], M.cup, 'cup');
  lathe([[.37, 1.16], [.405, 1.165], [.412, 1.185], [.405, 1.215], [.392, 1.225], [.39, 1.245], [.375, 1.255], [.35, 1.385], [.341, 1.4], [.322, 1.4], [.312, 1.385], [.306, 1.34], [0, 1.335]], M.lid, 'lid');
  const r = y => .278 + .1 * (y - .012) / 1.188 + .004; add(grid(96, 6, (u, v) => { const y = .64 + v * .25, a = u * 2 * PI + PI; return [r(y) * sin(a), y, r(y) * cos(a)]; }, { closed: true }), M.cupBand, 'cup-band', cup);

  // hands: one skin each, thumb on +X, fingers along +Y, curling toward +Z
  // The fingers lie along the cup's side (grip = 1) or open flat (grip = 0); the forearm is part of the same skin, so the wrist has no step.
  const hand = grip => {
    const at = (x, a, spread) => [x * (1 + .5 * (1 - grip) * a) + spread, .1 + .4 * (grip * sin(a) + (1 - grip) * a * .92), grip * .4 * (1 - cos(a)) - .004];
    const f = [-.096, 0, .094].map((x, i) => { const L = [.60, .70, .64][i]; return blend(.03, rod(at(x * .93, .1, 0), at(x, L * .62, 0), .055, .054), rod(at(x, L * .62, 0), at(x, L, 0), .054, .047)); });
    return skin(blend(.075, blend(.05, ball(0, .06, .002, .138, .145, .088), rod([-.01, -.02, -.004], [0, .09, 0], .112, .1)), rod([0, -.36, -.004], [0, -.04, -.004], .098, .108), blend(.014, ...f), blend(.03, rod([.075, .02, .004], [.155, .1, .02], .056, .052), rod([.155, .1, .02], [.2, .175, .04 + .02 * grip], .052, .046))), [-.27, -.49, -.19], [.29, .58, .28], .0125);
  };
  const hR = hand(1), hL = hand(1), mirror = g => { const m = g.clone().scale(-1, 1, 1), i = m.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; return m; };
  const hold = (o, y, mir) => { // o points from the cup's middle to the back of the hand
    const f = V(o.z, 0, -o.x).multiplyScalar(mir ? -1 : 1).add(V(0, mir ? .2 : 0, 0)).normalize(), z = o.clone().negate(), up = V().crossVectors(f, z);
    return { p: V(-.885, y, .52).addScaledVector(o, mir ? .42 : .40).addScaledVector(f, mir ? -.2 : -.12), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up, f, z)), f }; };
  const armR = t => t < .75 ? .152 - .038 * smooth(0, .75, t) : .114 - .014 * (t - .75) * 4 - .06 * smooth(.92, 1, t);
  const A = hold(V(-.93, 0, .37).normalize(), 1.4, false), handA = add(hR, M.skin, 'hand-right'); handA.position.copy(A.p); handA.quaternion.copy(A.q);
  add(sweep([V(-.48, 1.74, .0), V(-.86, 1.62, -.06), V(-1.24, 1.5, -.04), A.p.clone().addScaledVector(A.f, -.30), A.p.clone().addScaledVector(A.f, -.12)], armR), M.skin, 'arm-right');
  const B = hold(V(.3, 0, .954).normalize(), 1.36, true), handB = add(mirror(hL), M.skin, 'hand-left'), open = mirror(hand(.08));
  const wave = { p: V(1.16, 2.1, .36), q: new THREE.Quaternion(), f: V(0, 1, 0) }, sh = V(.44, 1.58, .08);
  const wagQ = new THREE.Quaternion(), zAxis = V(0, 0, 1);
  const armPts = (k, wag) => { const p = B.p.clone().lerp(wave.p, k); p.z += .32 * sin(PI * k); p.x += wag * .12; const q = B.q.clone().slerp(wagQ.setFromAxisAngle(zAxis, -wag * .4), k), f = V(0, 1, 0).applyQuaternion(q);
    const e = B.p.clone().addScaledVector(B.f, -.62).add(V(0, 0, .03)).lerp(V(1.04, 1.5, .2), k); return { p, q, pts: [sh, sh.clone().lerp(e, .5).add(V(.33 * (1 - k), .02 * k, .14 * (1 - k))), e, p.clone().addScaledVector(f, -.30), p.clone().addScaledVector(f, -.12)] }; };
  const armB = add(sweep(armPts(0, 0).pts, armR), M.skin, 'arm-left'); handB.position.copy(B.p); handB.quaternion.copy(B.q);

  // legs, feet, sandals
  const foot = skin(blend(.03, ball(0, .13, -.02, .115, .085, .19), rod([0, .16, -.06], [0, .3, -.06], .112, .112), blend(.008, ball(-.078, .105, .2, .062, .056, .08), ball(.012, .1, .215, .05, .047, .068), ball(.085, .095, .185, .045, .043, .06))), [-.2, .02, -.28], [.2, .36, .34], .012);
  const sole = new THREE.Shape(); sole.moveTo(0, -.29); sole.bezierCurveTo(.17, -.29, .15, -.05, .165, .1); sole.bezierCurveTo(.18, .3, .1, .33, 0, .33); sole.bezierCurveTo(-.12, .33, -.18, .28, -.165, .1); sole.bezierCurveTo(-.15, -.05, -.17, -.29, 0, -.29);
  const soleG = new THREE.ExtrudeGeometry(sole, { depth: .04, bevelSize: .012, bevelThickness: .012, bevelSegments: 4, curveSegments: 24 }).rotateX(PI / 2).translate(0, .055, 0).scale(1, 1, 1);
  soleG.applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 1));
  const strapG = grid(40, 6, (u, v) => { const a = PI - u * PI, z = .015 + v * .13; return [-.152 * cos(a) , .05 + (.205 - .045 * v) * Math.pow(sin(a), .75), z]; }, { uv: (u, v) => [u, v] });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * .33, .13, .06); g.rotation.y = s * .4; g.scale.setScalar(1.12); root.add(g);
    add(foot, M.skin, 'foot', g).scale.x = -s; add(soleG, M.leather, 'sole', g); add(strapG, M.strap, 'strap', g);
    add(sweep([V(-.14, .07, -.02), V(-.125, .19, -.12), V(0, .22, -.185), V(.125, .19, -.12), V(.14, .07, -.02)], () => .014, 30, 8), M.leather, 'heel-strap', g);
    add(sweep([V(s * .305, .3, .0), V(s * .285, .52, 0), V(s * .24, .8, 0)], t => .125 + .04 * t), M.skin, 'leg', root); }

  // steam
  const wisp = new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.15, 1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix * vec4(0., position.y, 0., 1.); c.x += position.x; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 v; uniform float t; void main(){ float y = v.y, a = 0.; for (int i = 0; i < 2; i++) { float k = float(i), c = .5 + (.05 + .16 * y) * sin(y * 7. - t * 1.1 + k * 2.4) + .05 * sin(y * 15. - t * 1.7 + k), w = .035 + .11 * y; a += exp(-pow((v.x - c) / w, 2.)) * (.5 - .18 * k); } a *= smoothstep(0., .18, y) * (1. - smoothstep(.45, 1., y)); gl_FragColor = vec4(1., .985, .95, a * .75); }' }));
  wisp.name = 'steam'; wisp.position.set(.04, 1.93, 0); wisp.renderOrder = 5; cup.add(wisp);

  // baked shade per vertex; plain white where there is none
  let n = 0; root.traverse(m => { if (!m.isMesh || m === wisp) return; const c = m.geometry.attributes.position.count, key = m.name + n++; m.userData.key = key; let a = new Float32Array(c * 2).fill(1); const b = ao?.[key];
    if (b) { const q = atob(b); if (q.length === c * 2) for (let i = 0; i < c * 2; i++) a[i] = q.charCodeAt(i) / 255; } if (m.geometry.attributes.ao) m.geometry = m.geometry.clone(); m.geometry.setAttribute('ao', new THREE.BufferAttribute(a, 2)); });
  open.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(open.attributes.position.count * 2).fill(.95), 2)); const gripAO = handB.geometry;

  let waveT = -9, tailFrame = 0, look = V(.3, -.05, 0), lookTo = look.clone(), nextLook = 3, nextBlink = 2.2, blink = -9;
  const setMouth = o => { mouth.visible = o > .02; if (!mouth.visible) return; const p = mouth.geometry.attributes.position, f = mouthAt(o); let k = 0; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 30; i++) p.setXYZ(k++, ...f(i / 30, j / 10)); p.needsUpdate = true; normals(mouth.geometry); };
  let lastK = -1;
  return {
    root, parts: { handB, armB }, wave(t) { if (t - waveT > 3.2) waveT = t; }, 
    update(t, dt, still = false) {
      const w = t - waveT, k = still ? 0 : smooth(0, .55, w) * (1 - smooth(2.4, 3.1, w)), wag = sin(w * 10) * k;
      if (!still) { if (t > nextLook) { nextLook = t + 1.8 + Math.random() * 2.6; const r = Math.random(); lookTo.set(r < .45 ? .3 : r < .75 ? -.02 : -.32, r < .75 ? -.04 : .16, 0); } if (t > nextBlink) { blink = t; nextBlink = t + 2.4 + Math.random() * 3; } }
      if (k > .1) lookTo.set(0, -.02, 0); look.lerp(lookTo, 1 - exp(-dt * 11));
      const breathe = still ? 0 : sin(t * 1.9), bl = Math.max(0, 1 - abs((t - blink - .08) / .09));
      top.scale.set(1 - breathe * .004, 1 + breathe * .007, 1 - breathe * .004); top.position.y = -.005 + abs(sin(w * 5)) * .035 * k;
      top.rotation.set(0, still ? 0 : .035 * sin(t * .7) + look.x * .1, (still ? 0 : .014 * sin(t * .95)) - .03 - .03 * k);
      M.eye.map.offset.set(-look.x * .3, look.y * .3); eyes.forEach(e => e.set(Math.max(bl, .13 - .02 * k - look.y * .25)));
      brows.forEach((b, i) => { b.position.y = .035 * k + .008 * breathe + (i ? 0 : .012); });
      if (k > 0 || lastK !== 0) { const a = armPts(k, wag); sweep(a.pts, armR, 28, 20, armB.geometry); handB.position.copy(a.p); handB.quaternion.copy(a.q); handB.geometry = k > .45 ? open : gripAO; setMouth(k); lastK = k; }
      if (!still && (tailFrame ^= 1)) { const p = tail.geometry.attributes.position; let i = 0; for (let y = 0; y <= 70; y++) for (let x = 0; x <= 26; x++) p.setXYZ(i++, ...tailPoint(x / 26, y / 70, t + k * w)); p.needsUpdate = true; normals(tail.geometry); }
      uWave.value = k; wisp.material.uniforms.t.value = t;
    },
  };
}
