// Dalloul: an old copper coffee pot with a heavy moustache and heavier eyelids.
import * as THREE from 'three';
import { clamp, smooth, noise, grid, sweep, ball, rod, blend, skin } from './shapes.js';
import * as T from './textures.js';
import { V, std, adder, shade, mirror, lathe, profile, eyeShape, setEye, sculpt, nails, soleGeo, strapGeo, steam, lively, swell } from './kit.js';
const { sin, cos, exp, sqrt, PI, abs, min, max } = Math;

const Y0 = .57, Y1 = 2.6;
const R = profile([[.57, .32], [.6, .36], [.68, .475], [.86, .572], [1.06, .588], [1.26, .55], [1.49, .478], [1.71, .395], [1.93, .342], [2.11, .326], [2.285, .334], [2.46, .368], [2.6, .402]]);
const slope = y => (R(y + .01) - R(y - .01)) / .02;
const g2 = (x, y, cx, cy, sx, sy) => exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const EYES = [[-.13, 2.318], [.13, 2.318]], eye = eyeShape({ a: .104, b: .084, low: .8 });
function relief(x, y, sealed) {
  let d = .088 * g2(x, y, 0, 2.234, .042, .038) + .045 * exp(-((x / .026) ** 2)) * smooth(2.2, 2.25, y) * (1 - smooth(2.33, 2.43, y));
  for (const s of [-1, 1]) { d += .04 * g2(x, y, s * .05, 2.222, .024, .022) - .02 * g2(x, y, s * .026, 2.203, .011, .008) + .016 * g2(x, y, s * .12, 2.41, .09, .03) + .022 * g2(x, y, s * .16, 2.19, .06, .05); if (!sealed) d -= .035 * (1 - smooth(.98, 1.16, eye.r(x - EYES[s < 0 ? 0 : 1][0], y - EYES[0][1]))); }
  const lip = 2.1 - x * x * 4.5; d += .042 * g2(x, y, 0, 2.072 - x * x * 3, .062, .018) + .024 * g2(x, y, 0, 2.122, .075, .014) - .02 * g2(x, y, 0, lip, .078, .006) - .01 * g2(x, y, 0, 2.044, .05, .009) + .012 * g2(x, y, 0, 2.01, .1, .026);
  return d;
}
function at(x, y, lift = 0) { const r = R(y), z = sqrt(Math.max(1e-6, r * r - x * x)), n = V(x / r, -slope(y), z / r).normalize(), d = relief(x, y, true) + lift; return [x + n.x * d, y + n.y * d, z + n.z * d]; }
const uvAt = (x, y) => [Math.asin(clamp(x / R(y), -1, 1)) / (2 * PI) + .5, (y - Y0) / (Y1 - Y0)];

export function makeDalloul(_, ao) {
  const TONE = new THREE.Color().setRGB(1.04, 1.06, 1.2), C = T.copper(), clay = T.clay(), metal = (o, g = '#2c1d13') => std({ metalness: .62, roughness: .42, bumpScale: 1.3, clearcoat: .08, ...o }, g, 3.2);
  const M = {
    pot: metal({ color: TONE, map: C.pot, bumpMap: C.potBump, vertexColors: true }), part: metal({ color: TONE, map: C.map([3, 1.2]), bumpMap: C.bump([3, 1.2]) }), blade: metal({ color: TONE, map: C.map([.7, 2]), bumpMap: C.bump([.7, 2]), bumpScale: .9 }),
    limb: metal({ color: new THREE.Color().setRGB(1.0, .95, .98), map: C.plain([4, 4]), bumpMap: C.plainBump([4, 4]), bumpScale: .3, roughness: .5, metalness: .42 }), nail: metal({ color: '#8c6955', roughness: .4, metalness: .3 }), rim: metal({ color: '#8c6650', roughness: .38 }),
    eye: std({ map: T.eye({ R: 168, P: 84, tint: ['#6d3a18', '#54290f', '#321607'], ray: 'rgba(170,98,44,.35)' }), vertexColors: true, roughness: .55, specularIntensity: .5 }), hair: std({ map: T.strands(9, 1, '#2e211b', '#41302680'), bumpMap: T.strands(9, 1, '#555', '#fff'), bumpScale: 1.6, roughness: .72 }, '#3a2416', 3), brow: std({ color: '#2b1e18', roughness: .8 }, '#3a2416', 3), lash: std({ color: '#1c110c', roughness: .7 }),
    sash: std({ color: '#d6c3ba', map: T.sash(9), roughness: .95, side: 2 }), wool: std({ color: '#c4a79a', map: T.strands(6, 5, '#93301f', '#c25a41'), roughness: .95 }), wrap: std({ color: '#2a1d18', roughness: .9 }), leather: std({ color: '#3a2116', roughness: .68 }), strap: std({ color: '#4a2c1d', roughness: .66, side: 2 }),
    cup: std({ color: '#f4eee4', map: clay.map, bumpMap: clay.bump, bumpScale: .8, roughness: .6 }), crema: std({ color: '#8a5530', roughness: .3 }), coffee: std({ color: '#2a140b', roughness: .15 }),
  };
  const root = new THREE.Group(), top = new THREE.Group(), front = new THREE.Group(); root.name = 'Dalloul'; root.add(top); top.add(front); front.rotation.y = .2; const add = adder(top);
  // pot: rows are packed where the face is
  const row = v => v < .42 ? Y0 + (2.0 - Y0) * v / .42 : v < .9 ? 2.0 + .47 * (v - .42) / .48 : 2.47 + (Y1 - 2.47) * (v - .9) / .1;
  add(grid(300, 230, (u, v) => { const y = row(v), q = u * 2 * PI - PI, a = q - .5 * sin(q), r = R(y), x = r * sin(a), z = r * cos(a), n = V(sin(a), -slope(y), cos(a)).normalize(); const d = (z > 0 ? relief(x, y) : 0) + .006 * noise(x * 6, y * 6, z * 6); return [x + n.x * d, y + n.y * d, z + n.z * d]; },
    { closed: true, uv: (u, v) => { const q = u * 2 * PI - PI; return [(q - .5 * sin(q)) / (2 * PI) + .5, (row(v) - Y0) / (Y1 - Y0)]; }, color: (u, v, [x, y, z]) => { const m = z > 0 ? .55 * g2(x, y, 0, 2.1 - x * x * 4.5, .085, .007) : 0, k = 1 - m; return [k, k, k]; } }), M.pot, 'pot', front);
  add(lathe([[0, .56], [.3, .56], [.335, .565], [.345, .585], [.335, .61], [.3, .615]]), M.rim, 'base');
  // lid and finial
  add(lathe([[.36, 2.585], [.392, 2.592], [.402, 2.607], [.392, 2.622], [.372, 2.627], [.376, 2.64], [.392, 2.65], [.388, 2.668], [.368, 2.685], [.345, 2.73], [.3, 2.785], [.235, 2.835], [.17, 2.868], [.12, 2.9], [.093, 2.945], [.082, 2.985]].map(([r, y]) => [r * (1 + .075 * (1 - smooth(2.7, 2.85, y))), y]), 72), M.part, 'lid');
  add(lathe([[.082, 2.98], [.094, 2.99], [.082, 3.005], [.06, 3.01], [.088, 3.03], [.1, 3.065], [.09, 3.1], [.062, 3.125], [.045, 3.135], [.062, 3.147], [.045, 3.16], [.06, 3.175], [.088, 3.205], [.096, 3.24], [.084, 3.285], [.055, 3.345], [.028, 3.41], [.006, 3.47], [0, 3.475]], 40), M.rim, 'finial');
  // spout: a curved blade, hollow toward the tip
  const S = new THREE.CatmullRomCurve3([V(-.40, 1.3), V(-.385, 1.62), V(-.39, 1.98), V(-.455, 2.3), V(-.6, 2.545), V(-.81, 2.655), V(-1.0, 2.635), V(-1.13, 2.545)]), W = profile([[0, .012], [.14, .055], [.36, .115], [.52, .14], [.66, .125], [.8, .08], [.92, .035], [1, .008]]);
  const blade = (u, v, e = 1) => { const c = S.getPoint(v), t = S.getTangent(v), n = V(t.y, -t.x, 0), a = u * 2 * PI, w = W(v), th = .035 + .5 * w; return c.addScaledVector(n, w * cos(a) * e).add(V(0, 0, th * sin(a) * (1 - .35 * cos(a)) * e)).toArray(); };
  add(grid(40, 80, (u, v) => blade(1 - u, v), { closed: true }), M.blade, 'spout');
  for (const s of [-1, 1]) add(sweep([0, .15, .3, .45, .6, .75, .88, .97].map(t => { const c = S.getPoint(t), d = S.getTangent(t), w = W(t); return c.addScaledVector(V(d.y, -d.x, 0), s * (w + .002)); }), t => .015 - .006 * t, 60, 10), M.rim, 'spout-edge');
  // handle
  const H = new THREE.CatmullRomCurve3([V(.26, 2.25), V(.44, 2.385), V(.67, 2.375), V(.83, 2.2), V(.865, 1.96), V(.79, 1.72), V(.655, 1.5), V(.57, 1.33), V(.585, 1.2), V(.66, 1.17), V(.7, 1.225)]);
  add(grid(24, 90, (u, v) => { const c = H.getPoint(v), t = H.getTangent(v), n = V(-t.y, t.x, 0), a = u * 2 * PI, q = v > .93 ? 1 - .5 * (v - .93) / .07 : 1; return c.addScaledVector(n, .042 * q * cos(a)).add(V(0, 0, .068 * q * sin(a))).toArray(); }, { closed: true }), M.blade, 'handle');
  add(new THREE.SphereGeometry(.05, 20, 14), M.rim, 'scroll').position.set(.675, 1.235, 0);
  for (const [x, y, r, w] of [[.405, 2.505, .06, .17], [.435, 2.612, .042, .13]]) { const m = add(new THREE.CylinderGeometry(r, r, w, 28), M.rim, 'hinge'); m.rotation.x = PI / 2; m.position.set(x, y, 0); const k = add(new THREE.SphereGeometry(r * .55, 16, 10), M.rim, 'pin'); k.position.set(x, y, w / 2); }
  add(sweep([V(.4, 2.58, 0), V(.425, 2.68, 0), V(.39, 2.79, 0), V(.375, 2.88, 0), V(.41, 2.94, 0)], t => .036 * (1 - .5 * t), 24, 12), M.rim, 'thumb-rest');

  // face
  const lids = EYES.map(E => setEye({ add, to: front, E, shape: eye, at, lens: M.eye, skinMat: M.pot, uv: uvAt, k: .72, dome: .022, rim: 1.36 }));
  // brows: one raised to a point, one pressed down over the eye
  const brows = [[[-.036, 2.412], [-.098, 2.452], [-.158, 2.478], [-.2, 2.462], [-.238, 2.415]], [[.044, 2.41], [.1, 2.412], [.16, 2.404], [.205, 2.386], [.238, 2.35]]].map(P => { const g = new THREE.Group(); add(sweep(P.map(([x, y]) => V(...at(x, y, .008))), t => .0235 * Math.pow(clamp(t / .1), .5) * (1 - .82 * smooth(.35, 1, t)) + .001, 30, 14), M.brow, 'mv-brow', g); front.add(g); return g; });
  // dark line along the edge of each upper lid
  const line = EYES.map((E, i) => { const sd = i ? 1 : -1, pts = shut => [-1, -.7, -.3, .1, .5, .85, 1.02, 1.2].map((q, n) => { const X = q * sd, e = sqrt(max(0, 1.05 - min(1, q * q))); return V(...at(...eye.at(E, X, e * (1 - 2 * shut) + (n === 7 ? .12 : 0)), .012)); }), r = t => .0062 * smooth(-.15, .3, t) * (1 - .85 * smooth(.8, 1, t)) + .0006, m = add(sweep(pts(.4), r, 26, 8), M.lash, 'eye-line', front); m.castShadow = false; let was = -1; return shut => { shut = min(shut, .97); if (abs(shut - was) > .003) { was = shut; sweep(pts(shut), r, 26, 8, m.geometry); } }; });
  const tache = new THREE.Group(); front.add(tache);
  for (const s of [-1, 1]) for (const [dy, r0, dz] of [[0, 1, 0], [.024, .66, .014], [-.024, .68, .012]]) add(sweep([V(s * .004, 2.178 + dy * .4, .362 + dz), V(s * .085, 2.176 + dy, .366 + dz), V(s * .18, 2.125 + dy, .325 + dz), V(s * .27, 2.075 + dy * .8, .262 + dz), V(s * .355, 2.085 + dy * .4, .21), V(s * .375, 2.14, .19), V(s * .345, 2.175, .195)], t => r0 * (.026 + .037 * smooth(0, .32, t)) * (1 - .9 * smooth(.42, 1, t)), 48, 18), M.hair, 'mv-moustache', tache);

  // sash with a knot and two tassels
  const sashY = a => 1.17 - .055 * sin(a), wrap = (u, v, l) => { const a = u * 2 * PI + PI, y = sashY(a) + (v - .5) * .2, r = R(y) + l + .004 * sin(a * 9 + v * 5); return [r * sin(a), y, r * cos(a)]; };
  add(grid(240, 8, (u, v) => wrap(u, v, .02 - .012 * (2 * v - 1) ** 4), { closed: true }), M.sash, 'sash');
  const ka = .72, kp = l => V((R(1.13) + l) * sin(ka), 0, (R(1.13) + l) * cos(ka)), k0 = kp(.05).setY(1.14);
  const cord = std({ color: '#cdb9b0', map: T.cord([6.2, 9]), roughness: .95 }), rope = (p, r, to = top) => add(sweep(p, t => r * (.72 + .28 * sin(PI * clamp(.12 + t * .76))), 40, 18), cord, 'cord', to), kn = pts => pts.map(([x, y, z]) => k0.clone().add(V(x * cos(ka) + z * sin(ka), y, -x * sin(ka) + z * cos(ka))));
  rope(kn([[-.1, .035, -.03], [-.06, .085, .02], [.01, .09, .045], [.06, .04, .05], [.05, -.04, .045], [0, -.09, .02]]), .042); rope(kn([[.11, .03, -.03], [.07, .09, .0], [.0, .075, .02], [-.05, .01, .035], [-.04, -.06, .03], [.02, -.1, .01]]), .04);
  rope(kn([[-.085, -.045, .02], [-.03, -.005, .07], [.04, .02, .072], [.1, .02, .01]]), .043);
  const sway = [-1, 1].map(s => { const g = new THREE.Group(); g.position.copy(k0); top.add(g); const b = kp(.035).setY(0).sub(V(k0.x, 0, k0.z)), X = x => V(x * cos(ka), 0, -x * sin(ka)).add(b);
    add(sweep([V(0, -.01, .02), X(s * .03).setY(-.14), X(s * .062).setY(-.3)], () => .029, 16, 14), cord, 'cord', g);
    const t = X(s * .064); add(lathe([[.03, 0], [.034, -.01], [.034, -.055], [.03, -.065]], 20), M.wrap, 'tassel-wrap', g).position.copy(t).setY(-.285);
    add(grid(66, 10, (u, v) => { const a = -u * 2 * PI, r = (.03 + .036 * smooth(0, .8, v)) * (1 + .13 * sin(a * 11) * v); return [t.x + r * sin(a), -.345 - .17 * v + .008 * sin(a * 17) * v, t.z + r * cos(a)]; }, { closed: true }), M.wool, 'tassel', g); add(new THREE.CircleGeometry(.055, 20), M.wool, 'tassel-end', g).rotateX(PI / 2).position.copy(t).setY(-.505); return g; });

  // arms: right one holds a finjan, left one rests on the hip
  // right arm: hand, wrist, forearm and upper arm are one skin, sculpted around the cup (cup centre = 0) and bent at the elbow
  const FR = .0395, C0 = V(-.71, 2.03, .26), Q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(.12, 0, .06)), SH = V(-.3, 1.64, .06), HS = .88, inCup = p => p.clone().sub(C0).applyQuaternion(Q0.clone().invert()).divideScalar(HS).toArray(), ELB = V(-.77, 1.35, .13);
  const grip = [
    { p: [[-.1, -.215, -.015], [-.19, -.15, -.005], [-.222, -.06, .025], [-.186, .022, .062]], r: FR, out: [-1, .3, .35] },
    { p: [[-.105, -.225, .03], [-.182, -.145, .08], [-.13, -.075, .138], [-.022, -.054, .158]], r: FR * 1.03, out: [.1, .25, 1] },
    { p: [[-.08, -.24, .045], [-.118, -.182, .108], [-.03, -.14, .137], [.072, -.126, .112]], r: FR * .98, out: [.35, .1, 1] },
    { p: [[-.045, -.25, .04], [-.04, -.222, .1], [.045, -.196, .108], [.12, -.172, .07]], r: FR * .88, out: [.6, 0, 1] },
    { p: [[-.045, -.245, -.045], [.05, -.21, -.1], [.135, -.135, -.092], [.166, -.045, -.05]], r: FR * 1.08, out: [1, .1, .1] }];
  const e0 = inCup(ELB), s0 = inCup(V(-.17, 1.7, .05)), GR = sculpt({ palm: [[-.075, -.232, .0, .08, .066, .082], [.004, -.236, -.045, .056, .046, .05]], limb: [[-.05, -.25, 0, .055], [-.052, -.35, -.006, .046], [...e0, .05 / HS], [...s0, .06 / HS]], fingers: grip, soft: .034, gap: .006, round: true });
  GR.scale(HS, HS, HS).applyQuaternion(Q0).translate(C0.x, C0.y, C0.z);
  const cup = new THREE.Group(); cup.scale.setScalar(HS); top.add(cup); nails(grip, FR, .17, .8).forEach(g => add(g, M.nail, 'mv-nail', cup)); const bowl = new THREE.Group(); cup.add(bowl); bowl.scale.setScalar(1.18);
  add(lathe([[0, -.1], [.058, -.1], [.064, -.094], [.068, -.08], [.088, -.062], [.112, -.028], [.129, .015], [.138, .06], [.142, .1], [.1405, .107], [.136, .11], [.131, .107], [.128, .098], [.124, .05], [.11, .02]], 64), M.cup, 'mv-cup', bowl); add(new THREE.CircleGeometry(.13, 48), M.coffee, 'mv-coffee', bowl).rotateX(-PI / 2).position.y = .083; add(new THREE.TorusGeometry(.1255, .0028, 8, 64), M.crema, 'mv-crema', bowl).rotateX(PI / 2).position.y = .0835;
  const wisp = steam(.36, .85); wisp.position.set(-1.1, 2.98, 0); top.add(wisp);
  const armA = add(GR, M.limb, 'mv-hand'), P0 = GR.attributes.position.array.slice(), N0 = GR.attributes.normal.array.slice(), up0 = SH.clone().sub(ELB).normalize(), fo0 = C0.clone().sub(ELB).normalize(), cut = fo0.clone().sub(up0).normalize(), WT = new Float32Array(P0.length / 3), tv = V(), tb = V();
  for (let i = 0; i < WT.length; i++) WT[i] = smooth(-.075, .075, tv.fromArray(P0, i * 3).sub(ELB).dot(cut));
  const bend = k => { const U = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, .22 * k, -.5 * k)), F = new THREE.Quaternion().setFromEuler(new THREE.Euler(.1 * k, 0, -.12 * k)), E = ELB.clone().sub(SH).applyQuaternion(U).add(SH), p = GR.attributes.position, n = GR.attributes.normal;
    for (let i = 0; i < WT.length; i++) { const w = WT[i], o = i * 3; tv.fromArray(P0, o).sub(SH).applyQuaternion(U).add(SH); tb.fromArray(P0, o).sub(ELB).applyQuaternion(F).add(E); tv.lerp(tb, w); p.setXYZ(i, tv.x, tv.y, tv.z); tv.fromArray(N0, o).applyQuaternion(U); tb.fromArray(N0, o).applyQuaternion(F); tv.lerp(tb, w).normalize(); n.setXYZ(i, tv.x, tv.y, tv.z); }
    p.needsUpdate = n.needsUpdate = true; cup.quaternion.copy(F).multiply(Q0); cup.position.copy(C0).sub(ELB).applyQuaternion(F).add(E); };
  armA.frustumCulled = false;
  // left arm: back of the fist rests on the hip, fingers curl outward
  const curl = [.205, .152, .1, .052].map((z, i) => { const q = 1 - .05 * abs(i - 1); return { p: [[.655, 1.225, z], [.662, 1.15, z], [.712, 1.108 + .006 * i, z], [.775, 1.135, z], [.779, 1.186, z], [.732, 1.202, z], [.716, 1.165, z]], r: .0315 * q }; });
  add(sculpt({ palm: [[.662, 1.255, .13, .05, .07, .088]], limb: [[.664, 1.28, .12, .048], [.68, 1.33, .105, .043], [.7, 1.37, .09, .0425], [.85, 1.53, .05, .049], [.3, 1.72, .05, .06]], fingers: [...curl, { p: [[.68, 1.3, .16], [.705, 1.255, .2], [.72, 1.2, .195]], r: .031 }], soft: .03, gap: .005, round: true }).translate(-.022, 0, 0), M.limb, 'hand');

  // legs and sandals
  const sole = soleGeo(), st = [strapGeo(-.03, .075, .215, .145), strapGeo(.1, .085, .17, .15)], place = d => { const g = new THREE.Group(); g.position.set(d * .27, .13, .06); g.rotation.y = d * .45; g.scale.set(.86, .86, .92); g.updateMatrix(); return g; };
  const gl = place(-1), L = (x, y, z) => V(x, y, z).applyMatrix4(gl.matrix.clone().invert()).toArray(), toes = [[.088, .102, .22, .054], [.026, .097, .25, .041], [-.024, .095, .245, .038], [-.068, .092, .226, .035], [-.106, .088, .196, .033]].map(([x, y, z, r]) => ball(x, y, z, r, r * .92, r * 1.3));
  const legL = skin(blend(.035, ball(0, .13, -.01, .128, .088, .2), ball(-.004, .108, .13, .146, .062, .1), rod([0, .13, -.11], [0, .2, -.09], .075, .07), rod([0, .16, -.05], L(-.258, .33, .012), .078, .062), rod(L(-.258, .33, .012), L(-.236, .46, .0), .062, .07), rod(L(-.236, .46, .0), L(-.205, .66, .0), .07, .112), blend(.006, ...toes)), [-.24, .02, -.3], [.26, .68, .3], .0115, .24, 'sparse'), legR = mirror(legL);
  for (const d of [-1, 1]) { const g = d < 0 ? gl : place(1); root.add(g); add(d < 0 ? legL : legR, M.limb, 'leg', g); add(sole, M.leather, 'sole', g); st.forEach(q => add(q, M.strap, 'strap', g)); add(sweep([V(-.14, .1, -.0), V(-.115, .16, -.13), V(0, .17, -.2), V(.115, .16, -.13), V(.14, .1, 0)], () => .014, 26, 8), M.leather, 'heel', g); }
  shade(root, ao); { const a = armA.geometry.attributes.ao; for (let i = 0; i < WT.length; i++) if (WT[i] < .5) a.array[i] = max(a.array[i], .55); }

  bend(0); let t0 = -9, last = -1; const live = lively(V(-.3, .02, 0));
  return { root, eyeMap: M.eye.map, wave(t) { if (t - t0 > 3.2) t0 = t; }, update(t, dt, still) {
    const k = still ? 0 : swell(t, t0), { look, blink } = live(t, dt, still, k), br = still ? 0 : sin(t * 1.7);
    top.scale.set(1 - br * .003, 1 + br * .005, 1 - br * .003); top.rotation.set(0, still ? 0 : .03 * sin(t * .6) - look.x * .06, .012 * (still ? 0 : sin(t * .9)) + .05 * k);
    M.eye.map.offset.set(-look.x * .42, look.y * .3); [.42 - .16 * k, .49 - .12 * k].forEach((q, i) => { q = max(blink, q); lids[i](q); line[i](q); });
    brows[0].position.y = .035 * k + .003 * br; brows[1].position.y = .012 * k; tache.rotation.z = still ? 0 : .012 * sin(t * 1.7) + .04 * sin(t * 9) * k; tache.position.y = -.0;
    sway.forEach((g, i) => { g.rotation.z = still ? 0 : .04 * sin(t * 1.6 + i * .7); });
    if (k !== last) { if (k || last > 0) bend(k); last = k; }
    wisp.material.uniforms.t.value = t;
  } };
}
