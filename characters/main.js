import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { contact } from './textures.js';

// y: height the camera looks at, half and wide: how much room the character needs
const WHO = {
  habboub: { make: async () => (await import('./habboub.js')).makeHabboub, y: 1.6, half: 1.95, wide: 1.64, x: -.1, face: -.12 },
  dalloul: { make: async () => (await import('./dalloul.js')).makeDalloul, y: 1.8, half: 1.85, wide: 1.34, face: 0 },
  bloom: { make: async () => (await import('./bloom.js')).makeBloom, y: 1.74, half: 1.82, wide: 1.5, x: .1, face: 0 },
  yaddoh: { make: async () => (await import('./yaddoh.js')).makeYaddoh, y: 1.38, half: 1.5, wide: 1.2, face: 0 },
};
const here = f => new URL(f, import.meta.url), wait = ms => new Promise(r => setTimeout(r, ms));

export async function start(canvas) {
  const skin = new Image(); skin.src = here('skin.jpg');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.13;
  const scene = new THREE.Scene();

  // soft studio: a warm room with one big light on the left and a rim light behind
  const room = new THREE.Scene(), panel = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 1, 0); room.add(m); };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: '#9c8f7e', side: 1 })));
  panel('#fff6ea', 7, 6, 7, -8, 6, 6); panel('#ffecd4', 6, 4, 8, 8, 5, -7); panel('#fff3e4', 2.4, 8, 4, 5, 3, 9); panel('#e8cfa6', 1.1, 14, 14, 0, -4, 0);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, .03).texture; scene.environmentIntensity = .7;
  const key = new THREE.DirectionalLight('#fff6ea', 2.4); key.position.set(-2.6, 6, 4.6); key.target.position.set(0, 1.4, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.8, bottom: -2.4, near: 1, far: 14 }); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
  const rim = new THREE.DirectionalLight('#ffd9ad', 2.4); rim.position.set(4, 3.6, -4.2); scene.add(key, key.target, rim);
  const spot = contact(); for (const [x, z, w, d, o] of [[0, .05, 3.1, 1.9, .5], [-.36, .12, .75, .95, 1], [.36, .12, .75, .95, 1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false, opacity: o })); m.rotation.x = -Math.PI / 2; m.position.set(x, .132 + o * .002, z); scene.add(m); }

  // sideways drag turns the character; up and down stays with the page
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 60), ctl = new OrbitControls(camera, canvas);
  Object.assign(ctl, { enableDamping: true, enablePan: false, enableZoom: false }); canvas.style.touchAction = 'pan-y';
  let him = null, who = null, goal = null, turn = 0; const cast = {}, timer = new THREE.Timer(); timer.connect(document);
  const angle = () => Math.atan2(camera.position.x, camera.position.z);
  function fit(a = angle()) {
    const w = canvas.clientWidth, h = canvas.clientHeight, o = WHO[who]; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; const t = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(o.half / t, o.wide / (t * camera.aspect));
    ctl.minPolarAngle = ctl.maxPolarAngle = Math.atan2(dist, .45); camera.position.set((o.x ?? -.02) + Math.sin(a) * dist, o.y + .45, Math.cos(a) * dist); camera.updateProjectionMatrix();
  }
  const draw = (t, dt) => {
    him.update(t, dt, calm);
    if (goal !== null) { const p = camera.position, c = ctl.target, r = Math.hypot(p.x - c.x, p.z - c.z), a = Math.atan2(p.x - c.x, p.z - c.z), d = Math.atan2(Math.sin(goal - a), Math.cos(goal - a)), n = a + d * (1 - Math.exp(-dt * 6)); p.x = c.x + Math.sin(n) * r; p.z = c.z + Math.cos(n) * r; if (Math.abs(d) < .004) goal = null; }
    ctl.update(); renderer.render(scene, camera);
  };
  const hello = () => him?.wave(timer.getElapsed());

  let from = null; canvas.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; goal = null; });
  const ray = new THREE.Raycaster();
  canvas.addEventListener('pointerup', e => { if (!him || !from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 7) return; const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camera); if (ray.intersectObject(him.root).length) hello(); });
  canvas.addEventListener('keydown', e => { const s = { ArrowLeft: -.4, ArrowRight: .4 }[e.key]; if (s) { goal = (goal ?? angle()) + s; e.preventDefault(); } if (e.key === 'Enter' || e.key === ' ') { hello(); e.preventDefault(); } });
  new ResizeObserver(() => { if (him) { fit(); draw(timer.getElapsed(), 0); } }).observe(canvas);

  return {
    hello,
    // characters are built the first time they are picked, then kept; false means another pick came in meanwhile
    async show(k) {
      const o = WHO[k], n = ++turn;
      if (!cast[k]) { const [make, ao] = await Promise.all([o.make(), fetch(here(`ao-${k}.json`)).then(r => r.ok ? r.json() : null).catch(() => null), skin.decode()]); await wait(30); if (n !== turn) return false; cast[k] = make(skin, ao); scene.add(cast[k].root); }
      for (const q in cast) cast[q].root.visible = q === k; him = cast[k]; who = k; goal = null; ctl.target.set(o.x ?? -.02, o.y, 0); fit(o.face); draw(timer.getElapsed(), 0); return true;
    },
    play(on) { renderer.setAnimationLoop(on ? () => { timer.update(); if (him) draw(timer.getElapsed(), Math.min(timer.getDelta(), .05)); } : null); },
  };
}
