// Bloom: a pour-over robot. Dripper head, paper collar, screen face, sadu belt.
import * as THREE from 'three';
import { clamp, smooth, noise, grid, sweep } from './shapes.js';
import * as T from './textures.js';
import { V, std, adder, shade, lathe, profile, steam, lively, swell } from './kit.js';
const { sin, cos, exp, sqrt, PI, abs, hypot, max, min } = Math;

const Y0 = .7, Y1 = 1.95, R = profile([[.7, .02], [.705, .2], [.74, .33], [.82, .45], [.95, .535], [1.12, .575], [1.3, .58], [1.47, .55], [1.64, .5], [1.8, .45], [1.95, .412]]);
const slope = y => (R(y + .01) - R(y - .01)) / .02;

// Rounded slab: superellipse outline (w, h), corner power p, curved front.
const slab = (w, h, p, a) => { const c = cos(a), s = sin(a); return [w * Math.sign(c) * abs(c) ** (2 / p), h * Math.sign(s) * abs(s) ** (2 / p)]; };
function link(a, b, ra, rb, bevel = .02) { // rounded cylinder from a to b
  const d = b.clone().sub(a), L = d.length(), e = min(bevel, L / 3, ra * .6), pts = [[0, 0]]; for (let i = 0; i <= 5; i++) { const t = i / 5 * PI / 2; pts.push([ra - e + e * sin(t), e - e * cos(t)]); } for (let i = 0; i <= 5; i++) { const t = i / 5 * PI / 2; pts.push([rb - e + e * cos(t), L - e + e * sin(t)]); } pts.push([0, L]);
  const g = lathe(pts, 32); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z);
}

export function makeBloom(_, ao) {
  const speck = T.speck(), M = {
    body: std({ map: T.shell(), bumpMap: speck.bump, bumpScale: .25, roughness: .5, clearcoat: .15, clearcoatRoughness: .4 }, '#6b4a28', 3), cream: std({ map: speck.map, bumpMap: speck.bump, bumpScale: .25, roughness: .5, clearcoat: .15, clearcoatRoughness: .4, side: 2 }, '#6b4a28', 3),
    cone: std({ map: speck.map, bumpMap: speck.bump, bumpScale: .25, roughness: .55, vertexColors: true, side: 2, emissive: '#43361f' }, '#6b4a28', 3), dark: std({ color: '#3f2a20', bumpMap: speck.bump, bumpScale: .4, roughness: .5 }, '#6b3f1f', 3.2),
    paper: std({ color: '#fff6ea', bumpMap: speck.bump, bumpScale: .7, roughness: .95, side: 2, emissive: '#5b5044' }, '#6b563c', 2.6), belt: std({ map: T.band(13), roughness: .95 }), hole: std({ color: '#120a07', roughness: .9, side: 2 }),
    glass: std({ color: '#1b100c', roughness: .16, clearcoat: .6, clearcoatRoughness: .08 }), bean: std({ color: '#5d341f', roughness: .6 }, '#a2531a', 3),
  };
  const root = new THREE.Group(), top = new THREE.Group(), head = new THREE.Group(); root.name = 'Bloom'; root.add(top); const add = adder(top);
  const joint = (p, r, w, axis, to = top, n = 'joint') => { const g = lathe([[0, -w], [r * .55, -w], [r * .6, -w * .88], [r * .82, -w * .88], [r * .95, -w * .75], [r, -w * .5], [r, w * .5], [r * .95, w * .75], [r * .82, w * .88], [r * .6, w * .88], [r * .55, w], [0, w]], 36); return add(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.clone().normalize())).translate(p.x, p.y, p.z), M.dark, n, to); };

  // body: the dark panels are painted on, with a fine groove
  add(grid(160, 110, (u, v) => { const y = Y0 + (Y1 - Y0) * (v < .15 ? v * v / .15 : v), a = u * 2 * PI - PI, r = R(y); return [r * sin(a), y, r * cos(a)]; }, { closed: true, uv: (u, v) => [u, (v < .15 ? v * v / .15 : v)] }), M.body, 'body');
  add(lathe([[.36, 1.94], [.425, 1.935], [.436, 1.948], [.436, 1.965], [.425, 1.978], [.38, 1.982], [.3, 1.97]], 72), M.dark, 'neck-ring');
  add(grid(180, 8, (u, v) => { const a = u * 2 * PI + PI, y = 1.03 + v * .34, r = R(y) + .014 - .01 * (2 * v - 1) ** 6; return [r * sin(a), y, r * cos(a)]; }, { closed: true }), M.belt, 'belt');
  add(lathe([[.0, 1.9], [.3, 1.93], [.33, 2.02], [.33, 2.1], [0, 2.1]], 48), M.dark, 'neck');
  // paper collar
  const ruff = (u, v) => { const a = u * 2 * PI, w = sin(a * 21) + .35 * sin(a * 13 + 1), r = .335 + .27 * v + .045 * v * v + .1 * v * max(0, cos(a - .1)) ** 2 + .034 * w * v, y = 1.965 + .245 * v + .02 * cos(a * 21) * v + .022 * sin(a * 5 + 1) * v; return [r * sin(a), y, r * cos(a)]; };
  add(grid(420, 12, ruff, { closed: true, uv: (u, v) => [u * 4, v * .5] }), M.paper, 'collar');

  // head: ribbed dripper
  head.position.set(0, 2.085, 0); top.add(head); const N = 25, HB = .3, HT = .74, HH = .86, FY = .4, FZ = .575, FW = .405, FH = .29;
  const rib = a => { const t = ((a / (2 * PI) * N) % 1 + 1) % 1; return smooth(0, .1, t) * (1 - smooth(.76, .88, t)); };
  const cone = (u, v) => { const a = u * 2 * PI - PI, y = v * HH, r = HB + (HT - HB) * (v * .92 + .08 * v * v) + .03 * rib(a) * smooth(.0, .25, v) * (.5 + .5 * v); const x = r * sin(a); let z = r * cos(a); if (z > 0) { const m = (abs(x) / FW) ** 4.2 + (abs(y - FY) / FH) ** 4.2; z = min(z, .3 + .6 * smooth(.62, .95, m)); } return [x, y, z]; };
  add(grid(480, 40, cone, { closed: true, uv: (u, v) => [u * 5, v * 1.6], color: (u, v) => { const k = .86 + .14 * rib(u * 2 * PI - PI); return [k, k * .985, k * .96]; } }), M.cone, 'cone', head);
  add(grid(240, 6, (u, v) => { const [x, , z] = cone(u, 1), k = 1 - .07 * v; return [x * k, HH + (v < .2 ? .008 : 0) - .05 * smooth(.3, 1, v), z * k]; }, { closed: true, color: () => [1, 1, 1] }), M.cone, 'cone-rim', head);
  add(lathe([[.7, HH - .045], [.4, HH - .03], [.2, HH - .02], [.19, HH + .03], [.17, HH + .05], [.13, HH + .055], [.115, HH + .075], [0, HH + .08]].reverse(), 64), M.cream, 'top-plate', head);
  add(lathe([[0, 0], [.2, .0], [.3, .005]], 40), M.dark, 'cone-base', head);
  const pipe = [V(0, HH + .04, 0), V(.005, HH + .16, 0), V(.045, HH + .29, .02), V(.14, HH + .375, .06), V(.235, HH + .385, .1)], pc = new THREE.CatmullRomCurve3(pipe);
  add(sweep([0, .2, .4, .6].map(t => pc.getPoint(t)), t => .088 - .014 * t, 26, 28), M.cream, 'pipe', head); add(sweep([.55, .7, .85, 1].map(t => pc.getPoint(t)), t => .08 + .004 * t, 24, 28), M.dark, 'pipe-end', head);
  const pe = pc.getPoint(1), pd = pc.getTangent(1), turn = m => { m.quaternion.setFromUnitVectors(V(0, 0, 1), pd); return m; };
  turn(add(new THREE.TorusGeometry(.068, .016, 14, 36), M.dark, 'pipe-lip', head)).position.copy(pe); turn(add(new THREE.CircleGeometry(.064, 28), M.hole, 'pipe-hole', head)).position.copy(pe).addScaledVector(pd, .002);

  // screen: cream bezel, dark glass, drawn face
  const bow = (x, y) => -.16 * x * x - .1 * (y * y), lean = y => .27 * y;
  const onFace = (x, y, z) => [x, FY + y, FZ + z + bow(x, y) + lean(y)];
  const RINGS = [[1.0, -.36], [1.0, -.05], [1.0, -.016], [.985, .004], [.96, .01], [.925, .006], [.915, -.004], [.91, -.022]];
  add(grid(120, RINGS.length - 1, (u, v) => { const [k, z] = RINGS[Math.round(v * (RINGS.length - 1))], [x, y] = slab(FW * (k - (1 - FH / FW) * (1 - k) * 0), FH - FW * (1 - k), 4.2, u * 2 * PI), q = z < -.1 ? .86 : 1; return z < -.1 ? [x * q, FY + y * q, .2] : onFace(x, y, z); }, { closed: true, uv: (u, v) => [u * 4, v] }), M.cream, 'bezel', head);
  const gw = FW * .915, gh = FH - FW * .085, face = T.screen(), lit = new THREE.MeshBasicMaterial({ map: face.map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const pane = l => grid(96, 24, (u, v) => { const [x, y] = slab(gw * (1 - v), gh * (1 - v), 4.2, u * 2 * PI); return onFace(x, y, l + .012 * (1 - (1 - v) ** 4)); }, { closed: true, uv: (u, v) => { const [x, y] = slab(gw * (1 - v), gh * (1 - v), 4.2, u * 2 * PI); return [.5 + x / gw / 2, .5 + y / gh / 2]; } });
  add(pane(-.012), M.glass, 'glass', head); const px = add(pane(-.009), lit, 'eye-screen', head); px.castShadow = px.receiveShadow = false;

  // shoulders and arms, built link by link
  for (const s of [-1, 1]) { const p = V(s * .5, 1.74, .02), ax = V(s, .12, .0); joint(p, .165, .1, ax, top, 'shoulder'); add(new THREE.SphereGeometry(.12, 32, 20), M.dark, 'shoulder-cap').position.copy(p).addScaledVector(ax, .05); add(new THREE.TorusGeometry(.175, .018, 12, 40).rotateY(PI / 2), M.dark, 'shoulder-ring').position.set(s * .475, 1.735, .02); }
  // a hand in local space: palm along +Y, fingers curl toward +Z, thumb on +X
  function robotHand(to, curls, thumb, name, pinch) {
    add(link(V(0, -.05, 0), V(0, .02, 0), .062, .062, .015), M.dark, name, to);
    const palm = grid(40, 14, (u, v) => { const a = u * 2 * PI, k = sin(PI * clamp(.06 + .88 * v)) ** .45, [x, z] = slab(.1 * k, .062 * k, 3, -a); return [x, .015 + .18 * v, z]; }, { closed: true }); add(palm, M.cream, name, to); add(new THREE.SphereGeometry(.05, 20, 12).scale(1.5, .4, 1), M.cream, name, to).position.y = .19;
    const chain = (p, dir, bend, L, r) => { let a = p.clone(), th = 0; L.forEach((l, i) => { th += bend[i]; const d = dir(th), b = a.clone().addScaledVector(d, l); add(link(a, b, r * (1 - .06 * i), r * (.94 - .06 * i), r * .7), i % 2 ? M.cream : M.dark, name, to); a = b.addScaledVector(d, -.008); }); return a; };
    const path = p => { for (let i = 1; i < p.length; i++) add(link(V(...p[i - 1]), V(...p[i]), .03 - .002 * i, .029 - .002 * i, .02), i % 2 ? M.dark : M.cream, name, to); };
    curls.forEach((b, i) => chain(V(-.068 + .045 * i * (3 / (curls.length - 1)) * (pinch ? .66 : 1), .185, .0), t => V((i - 1.5) * .06, cos(t), sin(t)).normalize(), b, [.075, .07, .06], .027));
    if (pinch) return pinch.forEach(path);
    return chain(V(.085, .07, .02), t => V(cos(t) * .75, .62 + .3 * sin(t), sin(t)).normalize(), thumb, [.07, .07, .06], .029);
  }
  const arm = (side, sh, el, wr, n) => { const g = new THREE.Group(); top.add(g); const d = el.clone().sub(sh).normalize(), f = wr.clone().sub(el).normalize(), ax = V().crossVectors(d, f).normalize(); add(link(sh.clone().addScaledVector(d, .1), el.clone().addScaledVector(d, -.05), .066, .07), M.cream, n, g); joint(el, .092, .075, ax, g, n); add(link(el.clone().addScaledVector(f, .055), wr, .092, .118, .035), M.cream, n, g); return { g, f }; };
  // right: raised, a bean between finger and thumb. It pivots at the elbow when he waves.
  const E1 = V(-.86, 1.6, .16), W1 = V(-.885, 1.98, .3), a1 = arm(-1, V(-.5, 1.74, .02), E1, W1, 'mv-arm'), h1 = new THREE.Group(); a1.g.add(h1); h1.position.copy(W1).addScaledVector(a1.f, .03);
  h1.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(.88, 0, .47).normalize(), V(0, 1, 0), V(-.47, 0, .88).normalize()).multiply(new THREE.Matrix4().makeRotationZ(0)));
  robotHand(h1, [[.9, 1.3, 1.1], [.85, 1.25, 1.1], [.75, 1.2, 1.1]], null, 'mv-hand', [[[.075, .185, 0], [.05, .275, .03], [.075, .355, .06], [.14, .385, .09]], [[.09, .08, .02], [.17, .145, .045], [.195, .225, .07], [.18, .3, .09]]]);
  const beanG = new THREE.Group(), bean = add(grid(40, 24, (u, v) => { const a = u * 2 * PI, t = (v - .5) * PI, x = .06 * cos(t) * sin(a), y = .082 * sin(t), z = .042 * cos(t) * cos(a), k = z > 0 ? .016 * exp(-(((x - .006 * sin(y * 40)) / .008) ** 2)) * cos(t) : 0; return [x, y, z - k]; }, { closed: true }), M.bean, 'mv-bean', beanG); h1.add(beanG);
  // left: palm up under a small scale
  const E2 = V(.78, 1.27, .16), W2 = V(1.0, 1.32, .44), a2 = arm(1, V(.5, 1.74, .02), E2, W2, 'mv-arm2'), h2 = new THREE.Group(); a2.g.add(h2); h2.position.copy(W2).addScaledVector(a2.f, .03);
  { const f = a2.f.clone().setY(.1).normalize(), z = V(0, 1, 0).addScaledVector(f, -f.y).normalize(); h2.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(f, z), f, z)); }
  robotHand(h2, [[.25, .5, .8], [.15, .5, .85], [.15, .5, .85], [.25, .5, .8]], [.7, .5, .4], 'mv-hand2');
  const sc = new THREE.Group(); a2.g.add(sc); sc.position.set(1.08, 1.505, .6); sc.rotation.set(.06, .25, .03);
  add(grid(100, 6, (u, v) => { const L = [[0, -.045], [.94, -.045], [1, -.03], [1, .03], [.94, .045], [0, .045], [0, .045]][Math.round(v * 6)], [x, z] = slab(.3 * L[0], .22 * L[0], 6, -u * 2 * PI); return [x, L[1], z]; }, { closed: true }), M.dark, 'mv-scale', sc); add(lathe([[0, .044], [.19, .044], [.205, .052], [.205, .07], [.195, .078], [0, .078]], 56), M.dark, 'mv-plate', sc);

  // legs and boots
  for (const s of [-1, 1]) { const g = new THREE.Group(); root.add(g); g.position.set(s * .33, 0, .02); g.rotation.y = s * .3;
    add(link(V(0, .8, -.02), V(0, .7, 0), .1, .085), M.dark, 'hip', g); joint(V(0, .665, 0), .088, .085, V(1, 0, 0), g, 'knee'); add(link(V(0, .4, .0), V(0, .625, 0), .085, .068), M.cream, 'shin', g); joint(V(0, .42, .0), .07, .08, V(1, 0, 0), g, 'ankle');
    const foot = (rings, m, n) => add(grid(64, rings.length - 1, (u, v) => { const [w, l, y, z] = rings[Math.round(v * (rings.length - 1))], a = u * 2 * PI, x = w * cos(a); return [x, y, z + l * sin(a) * (sin(a) > 0 ? 1.08 : .95)]; }, { closed: true }), m, n, g); // counter-clockwise seen from below
    const flip = r => r.slice().reverse(); foot(flip([[.0, .0, .131, .05], [.22, .28, .131, .05], [.24, .3, .14, .05], [.246, .306, .17, .05], [.24, .3, .26, .05], [.23, .29, .275, .05], [.2, .26, .278, .05]]), M.dark, 'boot-sole');
    foot(flip([[.222, .282, .27, .05], [.222, .28, .3, .05], [.21, .262, .335, .045], [.185, .225, .375, .03], [.15, .175, .41, .0], [.125, .14, .435, -.01], [.118, .13, .445, -.012], [.105, .115, .44, -.012], [.098, .108, .4, -.012]]), M.cream, 'boot'); add(new THREE.CircleGeometry(.11, 24).rotateX(-PI / 2), M.hole, 'boot-in', g).position.set(0, .405, -.01); }
  shade(root, ao);

  // bean sits where finger and thumb meet
  beanG.position.set(.195, .365, .1); beanG.rotation.set(0, -.3, -.15); h1.scale.setScalar(1.35); h2.scale.setScalar(1.25);
  let t0 = -9; const live = lively(V(.22, 0, 0)), base = { x: 0, y: -.12, z: -.17 };
  const pivot = (g, c, q) => { g.quaternion.copy(q); g.position.copy(c).sub(c.clone().applyQuaternion(q)); }, q1 = new THREE.Quaternion(), ez = V(0, 0, 1);
  return { root, wave(t) { if (t - t0 > 3.2) t0 = t; }, update(t, dt, still) {
    const k = still ? 0 : swell(t, t0, .35), { look, blink } = live(t, dt, still, k), S = f => still ? 0 : sin(t * f);
    top.position.y = .012 * S(1.8) + abs(S(6)) * .035 * k; top.rotation.z = .012 * S(.9);
    head.rotation.set(.04 * k + .012 * S(1.3), base.y * (1 - k) + look.x * .25, base.z * (1 - .5 * k) + .02 * S(.8) + .05 * S(9) * k);
    pivot(a1.g, V(-.5, 1.74, .02), q1.setFromAxisAngle(ez, .03 * S(1.5) - (.12 + .1 * S(9)) * k)); pivot(a2.g, V(.5, 1.74, .02), q1.setFromAxisAngle(ez, .02 * S(1.5 + .2)));
    beanG.rotation.y = -.3 + .3 * S(.9); face.draw(look.x, look.y, blink, k);
  } };
}
