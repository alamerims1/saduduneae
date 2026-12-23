// Yaddoh: the grandmother, sitting cross-legged with her cup and her weaving, as in her approved picture.
import * as THREE from 'three';
import { clamp, smooth, noise, grid, normals, sweep, ball, rod, blend, skin } from './shapes.js';
import * as T from './textures.js';
import { V, std, adder, shade, lathe, profile, eyeShape, setEye, sculpt, nails, merge, steam, lively, swell } from './kit.js';
import { FLOOR, HEAD, shawlGeo, floorEdge, dressGeo, lapZ } from './yaddoh-cloth.js';
const { sin, cos, exp, sqrt, PI, abs, hypot, max, min, sign } = Math;

// ---- face ----
const HZ = .03, R = profile([[1.962, .02], [1.968, .07], [1.985, .13], [2.015, .188], [2.06, .24], [2.12, .283], [2.19, .309], [2.26, .3175], [2.33, .313], [2.44, .302], [2.55, .28], [2.66, .238], [2.78, .15], [2.83, .02]]), slope = y => (R(y + .01) - R(y - .01)) / .02;
const g2 = (x, y, cx, cy, sx, sy) => exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const EYES = [[-.128, 2.485], [.128, 2.485]], eye = eyeShape({ a: .077, b: .046, low: .56 }), SW = .1, smileY = x => 2.214 + 3.9 * x * x;
const groove = (d, w) => exp(-((d / w) ** 2));
function relief(x, y, sealed) {
  const X = abs(x);
  let d = .036 * g2(x, y, 0, 2.075, .12, .07) - .004 * g2(x, y, 0, 2.152, .08, .02) + .012 * g2(x, y, 0, 2.2, .1, .04);
  d += .024 * g2(X, y, .15, 2.27, .1, .085) + .014 * g2(X, y, .13, 2.57, .08, .022);
  if (!sealed) d -= .035 * (1 - smooth(.98, 1.16, eye.r(x - EYES[x < 0 ? 0 : 1][0], y - EYES[0][1])));
  const m = y - smileY(x), on = 1 - smooth(.6, 1.05, X / SW); return d + on * (.013 * exp(-(((m + .017) / .012) ** 2)) + .009 * exp(-(((m - .012) / .009) ** 2))) - .008 * exp(-((m / .008) ** 2)) * (1 - smooth(.95, 1.12, X / SW));
}
function at(x, y, lift = 0, sealed = true) { const r = R(y), z = sqrt(max(1e-6, r * r - x * x)), n = V(x / r, -slope(y), z / r).normalize(), d = relief(x, y, sealed) * smooth(.0, .75, z / r) + lift; return [x + n.x * d, y + n.y * d, z + HZ + n.z * d]; }
const blush = (x, y) => { let c = [1, 1, 1]; const X = abs(x), m = (k, t) => { c = c.map((o, i) => o * (1 + (k[i] - 1) * t)); }; m([1.03, .78, .7], .85 * g2(X, y, .185, 2.27, .09, .065));
  const q = y - smileY(x), on = 1 - smooth(.72, 1.0, X / SW); m([.92, .56, .52], .9 * on * exp(-(((q + .003) / .021) ** 4))); return c; };

// ---- hands ----
const FR = .0375;
// fingers wrap the cup one above the other, each a little shorter or longer, tips rounded in front
const holdF = [0, 1, 2, 3].map(i => { const y = .05 - .071 * i, l = [-.03, .0, -.004, -.034][i], u = [.03, .012, -.002, -.012][i]; return { p: [[-.07, y * .75 - .05, -.15], [-.156, y * .9 - .026, -.1], [-.18, y, -.01], [-.158, y + u * .7, .07], [-.09 + l, y + u, .13]], r: FR * [.98, 1.03, 1, .9][i], out: [-.2, .1, 1] }; });
const thumbF = { p: [[-.01, -.19, -.13], [.075, -.15, -.13], [.142, -.085, -.085], [.157, -.012, -.012]], r: FR * 1.14, out: [1, .1, .25] };
const restF = [{ p: [[.27, 1.33, .8], [.19, 1.325, .855], [.115, 1.265, .885], [.1, 1.19, .865]], r: .038, out: [-.45, .15, 1] }, { p: [[.29, 1.305, .825], [.228, 1.285, .888], [.172, 1.215, .912], [.166, 1.142, .888]], r: .039, out: [-.2, .1, 1] }, { p: [[.32, 1.28, .835], [.278, 1.248, .895], [.24, 1.18, .912], [.236, 1.115, .888]], r: .038, out: [0, .1, 1] }, { p: [[.355, 1.255, .825], [.33, 1.215, .87], [.306, 1.155, .888], [.302, 1.105, .87]], r: .0335, out: [.1, .1, 1] }];

export function makeYaddoh(_, ao) {
  const SKIN = new THREE.Color().setRGB(.6, .285, .165), NAIL = new THREE.Color().setRGB(.64, .325, .21), LINEN = new THREE.Color().setRGB(.2, .086, .054);
  const cl = T.weave(6, 6), wv = T.weave(3.6, 3.6), sheen = { sheen: .25, sheenColor: new THREE.Color('#ff9a6a'), sheenRoughness: .5 }, M = {
    skin: std({ color: SKIN, vertexColors: true, roughness: .55, ...sheen }, '#8a3a1a', 3.2), hand: std({ color: SKIN, roughness: .55, ...sheen }, '#8a3a1a', 3.2), nail: std({ color: NAIL, roughness: .42 }, '#8a3a1a', 3.2),
    shawl: std({ color: '#343031', map: cl.map, bumpMap: cl.bump, bumpScale: .45, roughness: .95, sheen: .8, sheenColor: new THREE.Color('#6f6869'), sheenRoughness: .7 }, '#17110f', 2.6), cap: std({ color: '#231d1f', roughness: .85 }, '#2b1d16', 2.6),
    dress: std({ color: LINEN, map: wv.map, bumpMap: wv.bump, bumpScale: .3, roughness: .92, side: 2 }, '#4a2814', 2.8), cuff: std({ map: T.creamBand(5), roughness: .95, side: 2 }), hem: std({ color: '#7d2a1b', roughness: .95 }),
    eye: std({ map: T.eye({ R: 158, P: 86, tint: ['#7a4420', '#5e3016', '#35180a'], ray: 'rgba(196,120,60,.25)' }), color: '#fbf2e8', vertexColors: true, roughness: .5, specularIntensity: .5 }), hair: std({ color: '#2b1a13', roughness: .8 }), mouth: std({ map: T.mouth(), roughness: .5, side: 2, polygonOffset: true, polygonOffsetFactor: -2 }),
    cup: std({ color: '#6a4d3e', roughness: .75 }, '#5a3a28', 3), lid: std({ color: '#45332a', roughness: .58 }, '#5a3018', 3), base: std({ color: '#e9dfcc', roughness: .7 }), sleeve: std({ map: T.creamBand(5, true), roughness: .95 }), weaving: std({ map: T.weaving(), roughness: .95, side: 2 }), wood: std({ color: '#9a6a42', roughness: .7 }),
    red: std({ map: T.strands(2, 9, '#8a2c1c', '#b4543d'), roughness: .95 }), cream: std({ map: T.strands(2, 9, '#d9c7a4', '#f0e4c9'), roughness: .95 }), black: std({ map: T.strands(2, 9, '#231b19', '#4b403b'), roughness: .95 }),
  };
  const root = new THREE.Group(), top = new THREE.Group(), pose = new THREE.Group(), head = new THREE.Group(); root.name = 'Yaddoh'; root.add(top); top.position.y = .14 - FLOOR; top.add(pose); const add = adder(top); pose.applyMatrix4(HEAD); pose.add(head);
  add(shawlGeo(), M.shawl, 'shawl'); add(dressGeo(), M.dress, 'kandora');

  // face: rows are packed around the features
  add(grid(260, 250, (u, v) => { const y = 1.963 + .866 * (v < .55 ? v * .8 : .44 + (v - .55) * .56 / .45), q = u * 2 * PI - PI, a = q - .5 * sin(q), r = R(y), x = r * sin(a); return cos(a) > 0 ? at(x, y, 0, false) : [x, y, r * cos(a) + HZ]; }, { closed: true, color: (u, v, [x, y, z]) => z > 0 ? blush(x, y) : [1, 1, 1] }), M.skin, 'face', head).receiveShadow = false;
  add(grid(80, 24, (u, v) => { const a = (u - .5) * 2.9, y = 2.705 + .145 * v - .075 * (a / 1.45) ** 2 * (1 - v), r = R(y) + .02 + .006 * sin(v * PI); return [r * sin(a), y, r * cos(a) + HZ]; }), M.cap, 'cap', head);
  add(skin(blend(.09, ball(-.11, 1.97, .03, .235, .09, .235), rod([.0, 1.66, -.04], [-.08, 2.0, .02], .2, .19)), [-.45, 1.6, -.3], [.25, 2.2, .4], .012), M.hand, 'neck');
  const lids = EYES.map(E => setEye({ add, to: head, E, shape: eye, at: (x, y, l) => at(x, y, l), lens: M.eye, skinMat: M.skin, tint: () => [.96, .86, .82], k: .55, dome: .024, rim: 1.36, lash: .92 }));
  // upper lash line follows the lid, with short lashes fanning at the outer corner
  const HB = std({ color: '#4b3529', roughness: .85 }), line = EYES.map((E, i) => { const sd = i ? 1 : -1, at2 = (q, shut, up = 0, l = .013) => { const e = sqrt(max(0, 1.05 - min(1, q * q))); return V(...at(...eye.at(E, q * sd, e * (1 - 2 * shut) + up), l)); };
    const geo = shut => { const g = [sweep([-1, -.7, -.3, .1, .5, .85, 1.03].map(q => at2(q, shut)), t => .0038 + .006 * smooth(0, .6, t), 26, 8)]; for (let k = 0; k < 8; k++) { const q = .12 + k * .125, o = (.15 + .15 * k / 7) * (1 - 1.1 * shut * shut); g.push(sweep([at2(q, shut), at2(min(1.12, q + .05), shut, o * .5, .026), at2(q, shut, o, .034).add(V(sd * (.006 + .012 * k / 7), 0, 0))], t => .0042 * (1 - .88 * t), 6, 5)); } return merge(g); };
    const m = add(geo(.35), M.hair, 'eye-lash', head); m.castShadow = false; let was = .35; return shut => { shut = min(shut, .97); if (abs(shut - was) < .004) return; was = shut; const g = geo(shut), a = m.geometry.attributes; a.position.array.set(g.attributes.position.array); a.normal.array.set(g.attributes.normal.array); a.position.needsUpdate = a.normal.needsUpdate = true; g.dispose(); }; });
  const brows = [-1, 1].map(s => { const g = new THREE.Group(); head.add(g); add(sweep([0, .25, .5, .75, 1].map(t => V(...at(s * (.058 + .142 * t), 2.553 + .027 * sin(t * PI * .85) - .012 * t, .002))), t => .0105 * Math.pow(clamp(t / .1), .5) * (1 - .85 * smooth(.25, 1, t)) + .0008, 28, 10), HB, 'mv-brow', g).castShadow = false; return g; });
  const lipG = sweep([-1, -.75, -.4, 0, .4, .75, 1].map(q => V(...at(q * SW, smileY(q * SW), .0015))), t => .003 * Math.pow(sin(PI * clamp(.06 + .88 * t)), .5), 40, 8), lipLine = add(lipG, std({ color: '#5e2a20', roughness: .7 }), 'mouth-line', head); lipLine.castShadow = false;
  const mouthAt = o => (u, v) => { const s = u * 2 - 1, x = s * SW * .9; return at(x, smileY(x) + .004 - o * .092 * sqrt(1 - s * s) * v, .012); };
  const mouth = add(grid(26, 10, mouthAt(0), { uv: (u, v) => [u, 1 - v] }), M.mouth, 'mouth', head); mouth.castShadow = false; mouth.visible = false;

  // burqa: a thin leather frame laid over the face, tented along the nose
  const BW = 1.3, by = v => 2.335 + .318 * v, tent = (x, y) => .014 + (.012 + .085 * smooth(2.66, 2.34, y)) * exp(-abs(x) / .026) + .012 * exp(-((x / .12) ** 2)) * smooth(2.62, 2.4, y);
  const mask = (u, v, l = 0) => { const a = (u - .5) * 2 * BW, y = by(v) + .02 * cos(a * 1.1) * (v > .5 ? (v - .5) * 1.2 : 0) + (v < .5 ? (.5 - v) * 2 * (.03 * smooth(.1, .9, abs(a)) - .019 * exp(-((a / .1) ** 2))) : 0), r = R(y) + .012, x = r * sin(a); return [x * 1.03, y, r * cos(a) + HZ + tent(x, y) + l + .03 * g2(x, y, sign(x) * .17, 2.32, .09, .06)]; };
  const hole = (t, k, s) => { const c = cos(t), q = sin(t); return [.5 + s * (.196 + .146 * k * abs(c) ** .72 * sign(c)), .53 + .025 * c * k + .3 * k * abs(q) ** .68 * sign(q)]; }, leather = T.burqa(hole);
  add(grid(150, 50, mask, {}), std({ map: leather.map, bumpMap: leather.bump, bumpScale: .6, alphaTest: .5, roughness: .55, clearcoat: .12, clearcoatRoughness: .5, side: 2 }, '#6a361a', 3), 'burqa', head).castShadow = false;
  const edge = std({ color: '#3f281d', roughness: .55 }, '#6a361a', 3), tube = (f, n, r) => add(sweep([...Array(n + 1)].map((_, i) => V(...f(i / n))), () => r, n * 2, 8), edge, 'burqa-edge', head);
  for (const s of [-1, 1]) tube(t => mask(...hole(t * 2 * PI, 1, s), .001), 44, .005); tube(t => mask(t, 0, 0), 60, .0055); tube(t => mask(t, 1, 0), 40, .005); tube(t => mask(.5, 1.03 - 1.03 * t, .004), 14, .0075);

  // sleeves: wide, open, with a sadu band around the opening
  const sleeve = (to, pts, r, n, tall = 0) => { const c = new THREE.CatmullRomCurve3(pts), fr = (u, t) => r(t) * (1 + (.05 * (abs(sin(u * PI * 5 + 3 * t)) - .5) + .03 * noise(u * 6, t * 5, 2, 6)) * smooth(.98, .6, t)), NT = 60, g = sweep(pts, () => 1, NT, 48), p = g.attributes.position, uv = g.attributes.uv, tan = c.getTangent(1), side = V();
    let k = 0; const row = (j, i, q, into) => { const t = j / NT, C = c.getPoint(t); into.fromBufferAttribute(p, j * 49 + i).sub(C); return into.multiplyScalar(q).add(C); }, ring = [];
    const raw = p.clone(); for (let j = 0; j <= NT; j++) { const C = c.getPoint(j / NT); for (let i = 0; i <= 48; i++) { side.fromBufferAttribute(raw, k).sub(C).multiplyScalar(fr(i / 48, j / NT)); { const e = smooth(.6, 1, j / NT) * tall; side.y *= 1 + e; side.z *= 1 + e * .4; } p.setXYZ(k, C.x + side.x, C.y + side.y, C.z + side.z); uv.setXY(k++, i / 48 * 1.0, j / NT * .8); } } normals(g); add(g, M.dress, n + 'sleeve', to);
    const J0 = 47, at = (u, v, l) => { const i = u * 48, i0 = Math.min(47, i | 0), j = J0 + v * (NT - J0), j0 = Math.min(NT - 1, j | 0), q = (a, b) => V().fromBufferAttribute(p, a * 49 + b), A = q(j0, i0).lerp(q(j0, i0 + 1), i - i0), B = q(j0 + 1, i0).lerp(q(j0 + 1, i0 + 1), i - i0), P = A.lerp(B, j - j0), C = c.getPoint(j / NT); return P.addScaledVector(P.clone().sub(C).normalize(), l); };
    add(grid(96, 10, (u, v) => at(u, v * .97, .009 - .008 * (2 * v - 1) ** 8).toArray(), { closed: true, uv: (u, v) => [u, v] }), M.cuff, n + 'cuff', to); add(grid(96, 8, (u, v) => at(u, v * .97, -.007).toArray(), { closed: true, uv: (u, v) => [u, v] }), M.cuff, n + 'cuff-in', to); add(sweep([...Array(41)].map((_, i) => at(i / 40, 1, .001)), () => .009, 90, 8), M.hem, n + 'cuff-hem', to); };

  // her right arm raises the cup; the whole arm turns from the shoulder
  const arm = new THREE.Group(), SH = V(-.42, 1.8, .06); top.add(arm); arm.position.copy(SH); const inner = new THREE.Group(); inner.position.copy(SH).negate(); arm.add(inner);
  sleeve(inner, [V(-.34, 1.76, .1), V(-.56, 1.64, .17), V(-.7, 1.54, .28), V(-.745, 1.6, .41), V(-.735, 1.725, .505)], t => .2 - .025 * smooth(0, .5, t) + .05 * smooth(.72, 1, t), 'mv-', .16);
  const cup = new THREE.Group(); cup.position.set(-.7, 2.2, .6); cup.rotation.set(.06, 0, .05); inner.add(cup);
  add(lathe([[0, -.18], [.088, -.18], [.09, -.172], [.121, .125], [.118, .13], [0, .13]], 48), M.cup, 'mv-cup', cup); add(lathe([[.0885, -.184], [.0925, -.182], [.0945, -.158], [.0915, -.156]], 48), M.base, 'mv-cup', cup); add(grid(72, 4, (u, v) => { const a = u * 2 * PI, y = -.03 + .095 * v, r = .1075 + (y + .025) * .104 + .0035; return [r * sin(a), y, r * cos(a)]; }, { closed: true }), M.sleeve, 'mv-band', cup);
  add(lathe([[.118, .118], [.133, .12], [.137, .128], [.134, .14], [.127, .146], [.123, .152], [.119, .186], [.112, .194], [.1, .192], [.096, .18], [0, .178]], 48), M.lid, 'mv-lid', cup);
  const holding = [...holdF, thumbF]; add(sculpt({ palm: [[-.05, -.09, -.158, .11, .13, .062], [-.03, -.225, -.066, .098, .08, .092], [-.128, -.15, -.045, .055, .085, .075]], limb: [[-.03, -.22, -.08, .086], [-.018, -.36, -.1, .081], [-.03, -.52, -.12, .081], [-.04, -.64, -.19, .081], [-.03, -.67, -.34, .08]], fingers: holding, soft: .038, gap: .009, bead: 0, cell: .0054, round: true }), M.hand, 'mv-hand', cup); add(merge(nails(holding, FR * .9, .17, .84)), M.nail, 'mv-nail', cup);
  const wisp = steam(.3, .6); wisp.position.set(-.7, 2.72, .6); inner.add(wisp);

  // her left hand rests on the weaving
  sleeve(top, [V(.42, 1.72, .08), V(.64, 1.52, .16), V(.76, 1.33, .33), V(.69, 1.3, .54), V(.545, 1.31, .68)], t => .2 - .035 * smooth(0, .6, t), '');
  add(sculpt({ palm: [[.345, 1.3, .785, .115, .082, .082]], limb: [[.4, 1.305, .765, .077], [.48, 1.31, .72, .077], [.72, 1.31, .5, .086]], fingers: [...restF, { p: [[.37, 1.32, .74], [.27, 1.275, .765], [.19, 1.2, .79]], r: .038 }], soft: .036, gap: .009, bead: 0, cell: .0054, round: true }), M.hand, 'hand'); add(merge(nails(restF, .0345, .17, .84)), M.nail, 'nail');

  // the weaving runs over her knee to the floor
  const path = profile([[0, .235], [.3, .33], [.6, .48], [.8, .59], [1, .69]]), fall = profile([[0, 1.215], [.2, 1.06], [.45, .8], [.68, .56], [.78, FLOOR + .015], [1, FLOOR + .012]]), NW = 90, NU = 16, Z = [...Array(NU + 1)].map((_, i) => { let z = 0; return [...Array(NW + 1)].map((_, j) => { const v = j / NW, x = path(v) + (i / NU - .5) * .36; z = max(z + (v > .74 ? .0042 : 0), fall(v) > .52 ? lapZ(x, fall(v), .014) : 0); return z; }); }).map(r => r.map((_, j) => { let q = 0, n = 0; for (let k = -7; k <= 7; k++) { const i = j + k; if (i >= 0 && i <= NW) { q += r[i]; n++; } } return max(q / n, r[j] - .012); })), wz = (u, v) => Z[Math.round(u * NU)][Math.round(v * NW)];
  add(grid(NU, NW, (u, v) => [path(v) + (u - .5) * .36, fall(v) + .02 * (u - .5) * (1 - v), wz(u, v) + .004 * cos((u - .5) * 40)], { uv: (u, v) => [u, 1 - v] }), M.weaving, 'weaving');
  for (let i = 0; i < 17; i++) { const u = i / 16, x = path(1) + (u - .5) * .35, z = Z[i][NW], m = [M.red, M.cream, M.black][i < 3 || i > 13 ? 0 : i % 2 + 1]; add(sweep([V(x, FLOOR + .014, z - .01), V(x + .008, FLOOR + .018, z + .03), V(x + .012 * sin(i * 3), FLOOR + .012, z + .085)], t => .011 * (1 - .3 * t), 8, 7), m, 'tassel'); }
  add(sweep([V(-.04, 1.2, .86), V(.25, 1.215, .845), V(.47, 1.2, .8)], () => .012, 10, 10), M.wood, 'stick');
  // loose yarns over her lap
  [[.0, -.44, 'red', 0], [.025, -.14, 'cream', 1], [.05, -.02, 'red', 2], [.04, .0, 'black', 3], [.015, -.3, 'red', 4], [.035, -.2, 'black', 5], [.06, .05, 'cream', 2.4]].forEach(([x0, x1, m, n]) => { const P = []; let z = .85; for (let k = 0; k <= 11; k++) { const t = k / 11, y = 1.2 - (1.2 - FLOOR - .012) * Math.min(1, t / .78), x = x0 + (x1 - x0) * t * t + .03 * sin(t * 7 + n * 1.7) * t; z = max(z + (t > .78 ? .035 : 0), y > .53 ? lapZ(x, y, .012) : 0); P.push(V(x, y, z + .004 * (Math.floor(n) % 3))); } add(sweep(P, () => .0085, 60, 7), M[m], 'yarn'); });
  // fringe where the shawl meets the floor
  const cords = []; for (let i = 0; i < 74; i++) { const a = 1.62 + (i / 73) * (2 * PI - 1.62 - 1.98) + .012 * sin(i * 5), r = floorEdge(a) - .03, l = .13 + .03 * sin(i * 2.3), q = (e, y, o = 0) => V((r + e) * sin(a + o), FLOOR + y, (r + e) * cos(a + o) - .15), w = .02 * sin(i * 3.7); cords.push(sweep([q(0, .045), q(.045, .018, w * .4), q(l * .7, .012, w), q(l, .011, w * 1.6)], t => .0095 * (1 + .5 * exp(-(((t - .42) / .1) ** 2)) - .25 * t), 12, 6)); }
  add(merge(cords), M.shawl, 'fringe');
  shade(root, ao);

  let t0 = -9, last = -1; const live = lively(V(.3, .0, 0));
  return { root, wave(t) { if (t - t0 > 3.2) t0 = t; }, update(t, dt, still) {
    const k = still ? 0 : swell(t, t0), { look, blink } = live(t, dt, still, k), S = f => still ? 0 : sin(t * f), giggle = S(11) * k;
    top.scale.set(1 + S(1.6) * .002, 1 + S(1.6) * .003, 1 + S(1.6) * .004); top.rotation.z = .006 * S(.8) + .006 * giggle; head.position.y = .004 * giggle;
    arm.rotation.set(-.1 * k + .008 * S(1.1), .06 * k, -.09 * k + .02 * giggle);
    M.eye.map.offset.set(-look.x * .36, look.y * .3); { const q = max(blink, .15 + .72 * k); lids.forEach(f => f(q)); line.forEach(f => f(q)); } brows.forEach(b => { b.position.y = .008 * k; b.position.z = .012 * k; });
    if (k !== last) { mouth.visible = k > .03; lipLine.visible = !mouth.visible; if (mouth.visible) { const f = mouthAt(k), m = mouth.geometry.attributes.position; let n = 0; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 26; i++) m.setXYZ(n++, ...f(i / 26, j / 10)); m.needsUpdate = true; normals(mouth.geometry); } last = k; }
    wisp.material.uniforms.t.value = t;
  } };
}
