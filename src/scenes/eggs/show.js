// Draws the easter eggs on a see-through canvas over the page. Loaded only when somebody finds one.
import * as THREE from 'three';
import { bug, cow, cubes, patch } from './models.js';
import * as sound from './sound.js';

const clamp = (x) => Math.min(1, Math.max(0, x)), S = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const cube = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(), C = new THREE.Color();
const rnd = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

/** One character. It can move, turn, squash, swing its parts, and fall apart into its cubes. */
function actor(model, hide = []) {
  const G = new THREE.Group(), tilt = new THREE.Group(), parts = {}, skin = new THREE.MeshLambertMaterial();
  G.add(tilt);
  for (const [name, part] of Object.entries(model.parts)) {
    if (hide.includes(name)) continue;
    const list = cubes(part), m = new THREE.InstancedMesh(cube, skin, list.length);
    m.frustumCulled = false;
    m.position.set(...part.at);
    list.forEach(([x, y, z, c], i) => { m.setMatrixAt(i, M.makeTranslation(x + 0.5, y + 0.5, z + 0.5)); m.setColorAt(i, C.set(c).multiplyScalar(0.95 + rnd(i + x * 7) * 0.09)); });
    tilt.add(m);
    parts[name] = { m, list, up: part.at[1] };
  }
  let apart = 0;
  return {
    G, tilt, parts,
    /** 0 is whole, 1 is gone. The cubes spiral up and out, the top ones first. */
    scatter(k) {
      if (k === apart) return;
      apart = k;
      let n = 0;
      for (const { m, list, up } of Object.values(parts)) {
        list.forEach(([x, y, z], i) => {
          const r = rnd(++n), q = clamp(k * 1.9 - (1 - (y + up) / model.height) * 0.6 - r * 0.3), a = q * 5 + r * 6.28, out = q * q * (6 + r * 14);
          P.set(x + 0.5 + Math.cos(a) * out, y + 0.5 + q * q * 22, z + 0.5 + Math.sin(a) * out);
          m.setMatrixAt(i, M.compose(P, Q, Z.setScalar(Math.max(0.0001, 1 - q))));
        });
        m.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() { for (const { m } of Object.values(parts)) m.dispose(); skin.dispose(); G.removeFromParent(); },
  };
}
const walk = (a, swing) => { a.parts.legL.m.rotation.x = swing; a.parts.legR.m.rotation.x = -swing; };

export function createShow({ canvas, calm, say, done }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 1, 2000);
  const sun = new THREE.DirectionalLight('#fff3df', 2.6);
  sun.position.set(-3, 5, 6);
  scene.add(new THREE.HemisphereLight('#ffffff', '#8b93c4', 1.9), sun);
  let W = 1, H = 1, px = 1, half = 1;
  function resize() {
    W = innerWidth; H = innerHeight; px = Math.min(W / 46, H / 42, 16); half = W / px / 2;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    const tall = H / px;
    camera.aspect = W / H; camera.position.set(0, tall / 2, tall / 2 / Math.tan(Math.PI / 18)); camera.updateProjectionMatrix();
  }
  const shade = new THREE.MeshBasicMaterial({ color: '#050818', transparent: true, opacity: 0.35, depthWrite: false }), disc = new THREE.CircleGeometry(1, 24);

  // ---------- the acts: each one draws moment t and says when it is over ----------
  const acts = new Set();
  function cast(a) {
    const floor = new THREE.Mesh(disc, shade);
    a.floor = floor;
    a.G.rotation.x = 0.16;
    scene.add(floor, a.G);
    /** Stand at x on ground y, `up` above it. */
    a.put = (x, y, up = 0, size = 1) => { a.G.position.set(x, y + up, 0); a.G.scale.setScalar(size); floor.position.set(x, y, -8); floor.scale.set(9 * size * Math.max(0.3, 1 - up / 60), 2 * size * Math.max(0.3, 1 - up / 60), 1); };
    return a;
  }
  const drop = (list) => { for (const a of list) { a.floor.removeFromParent(); a.dispose(); } };
  function play(act) {
    act.began = performance.now();
    act.cues = [...(act.cues ?? [])];
    acts.add(act);
    if (!frame) frame = requestAnimationFrame(tick);
  }
  let frame = 0;
  function tick(now) {
    frame = 0;
    for (const act of acts) {
      const t = (now - act.began) / 1000;
      while (act.cues.length && t >= act.cues[0][0]) act.cues.shift()[1]();
      act.draw(calm ? act.pose : t);
      if (t > act.length) { drop(act.cast); act.end?.(); acts.delete(act); }
    }
    renderer.render(scene, camera);
    if (acts.size) frame = requestAnimationFrame(tick); else done();
  }

  // ---------- Patch fixes a bug ----------
  function hero() {
    const me = cast(actor(patch)), it = cast(actor(bug));
    const light = new THREE.MeshBasicMaterial({ color: '#7dffa0', transparent: true, opacity: 0.55, depthWrite: false }), core = new THREE.MeshBasicMaterial({ color: '#f2fff5' });
    const ray = new THREE.Mesh(cube, light), heart = new THREE.Mesh(cube, core), orb = new THREE.Mesh(cube, light), ball = new THREE.Mesh(cube, core);
    scene.add(ray, heart, orb, ball);
    play({
      cast: [me, it], length: 7.4, pose: 5.2,
      cues: [[0, () => { sound.arrive(); say('bug'); }], [2.5, sound.charge], [3.5, sound.beam], [4.6, () => say('fixed')], [6, sound.leave]],
      draw(t) {
        const y = 5, x = -Math.min(half * 0.5, 26), prey = Math.min(half * 0.55, 30), hit = 3.62;
        const face = S(0.9, 1.4, t) * (1 - S(4.5, 5, t)) * 1.15, kick = S(3.5, 3.56, t) * (1 - S(4.1, 4.5, t));
        me.put(x - kick * 1.6, y);
        me.G.rotation.y = face;
        me.scatter(t < 2 ? 1 - S(0, 1.1, t) : S(5.9, 7.1, t));
        me.tilt.rotation.x = -kick * 0.12;
        me.parts.head.m.rotation.x = -S(2.4, 3.3, t) * 0.12 + kick * 0.12;
        me.parts.armL.m.rotation.x = -kick * 0.7;
        const wave = S(4.8, 5.1, t); // waves goodbye
        me.parts.armR.m.rotation.z = wave * (2.5 + Math.sin(t * 13) * 0.3); me.parts.armR.m.rotation.x = -kick * 0.7;
        // the bug walks in, sees the light and freezes
        const come = S(0.4, 2.7, t);
        it.put(mix(half + 12, prey, come), y, 0, 1);
        it.G.rotation.y = -1.1;
        walk(it, come < 1 ? Math.sin(t * 22) * 0.5 : Math.sin(t * 50) * 0.08);
        it.scatter(S(hit, hit + 0.8, t));
        it.floor.visible = t < hit + 0.2; me.floor.visible = t > 0.6 && t < 6.6;
        // the beam comes out of his screen
        const load = S(2.5, 3.4, t) * (1 - S(3.5, 3.55, t)), fire = S(3.5, 3.55, t) * (1 - S(4.15, 4.4, t)), jitter = 1 + Math.sin(t * 90) * 0.12;
        const from = [x + 7, y + 18], reach = S(3.5, hit, t), to = [mix(from[0], prey, reach), mix(from[1], y + 4, reach)], glowing = load > 0.01;
        orb.visible = ball.visible = glowing;
        ray.visible = heart.visible = fire > 0.01;
        for (const [m, wide, spin] of [[orb, 6.5, 4], [ball, 3.4, -6]]) { m.position.set(from[0] + 1, from[1], 8); m.scale.setScalar(Math.max(0.01, load * wide * jitter)); m.rotation.set(t * spin, t * spin * 1.3, 0); }
        for (const [m, thick] of [[ray, 6], [heart, 2.8]]) {
          m.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 8);
          m.scale.set(Math.max(0.01, Math.hypot(to[0] - from[0], to[1] - from[1])), Math.max(0.01, thick * fire * jitter), Math.max(0.01, thick * fire));
          m.rotation.z = Math.atan2(to[1] - from[1], to[0] - from[0]);
        }
      },
      end() { for (const m of [ray, heart, orb, ball]) m.removeFromParent(); light.dispose(); core.dispose(); },
    });
  }

  // ---------- the level that does not exist ----------
  function herd() {
    const n = half < 30 ? 5 : 8, cows = Array.from({ length: n }, () => cast(actor(cow, ['cape']))), flyer = cast(actor(cow, ['mallet']));
    // the same rounded opening that the Enter key falls through between the scenes
    const outline = (r) => { const s = new THREE.Shape(), c = r * 0.45; s.moveTo(-r + c, -r); s.lineTo(r - c, -r); s.quadraticCurveTo(r, -r, r, -r + c); s.lineTo(r, r - c); s.quadraticCurveTo(r, r, r - c, r); s.lineTo(-r + c, r); s.quadraticCurveTo(-r, r, -r, r - c); s.lineTo(-r, -r + c); s.quadraticCurveTo(-r, -r, -r + c, -r); return new THREE.ShapeGeometry(s); };
    const gate = new THREE.Group(), geos = [outline(11.5), outline(10)], paints = ['#f4b82e', '#0b0d18'].map((color) => new THREE.MeshBasicMaterial({ color }));
    geos.forEach((g, i) => { const m = new THREE.Mesh(g, paints[i]); m.position.z = i * 0.3; gate.add(m); });
    scene.add(gate);
    const gap = 0.62, out = 0.7, cross = 4.2, last = 0.6 + (n - 1) * gap + out + cross;
    play({
      cast: [...cows, flyer], length: last + 0.2, pose: 4.1,
      cues: [[0, () => say('cow')], ...cows.map((_, i) => [0.6 + i * gap, () => { if (i % 2 === 0) sound.moo(0.85 + rnd(i + 3) * 0.5); }]), [2.6, () => say('level')]].sort((a, b) => a[0] - b[0]),
      draw(t) {
        const y = 4, gx = -half + 13, gy = y + 22, open = S(0, 0.5, t) * (1 - S(0.6 + n * gap, 1.1 + n * gap, t)), size = 0.82;
        gate.position.set(gx, gy, -14); gate.scale.setScalar(Math.max(0.001, open)); gate.rotation.z = Math.sin(t * 1.4) * 0.06;
        cows.forEach((c, i) => {
          const q = t - 0.6 - i * gap, jump = clamp(q / out), go = clamp((q - out) / cross), hop = Math.abs(Math.sin((q - out) * 7)), lane = (i % 3) * 1.6;
          c.G.visible = c.floor.visible = q > 0 && go < 1;
          const x = jump < 1 ? gx + jump * 6 : mix(gx + 6, half + 14, go), up = jump < 1 ? (gy - y - 9) * (1 - jump * jump) + Math.sin(jump * Math.PI) * 6 : hop * 3.2;
          c.put(x, y + lane, up, size * (jump < 1 ? S(0, 0.5, jump) : 1));
          c.G.position.z = -lane * 6;
          c.G.rotation.y = 0.95; c.tilt.rotation.z = jump < 1 ? 0 : Math.sin((q - out) * 7) * 0.09;
          c.tilt.scale.y = jump < 1 ? 1 : 0.9 + Math.min(1, hop * 2) * 0.12;
          walk(c, Math.sin((q - out) * 7) * 0.7);
          const swing = -0.9 + Math.sin(q * 7 + i) * 0.5;
          c.parts.armR.m.rotation.x = c.parts.mallet.m.rotation.x = swing; c.parts.armL.m.rotation.x = -swing * 0.6 - 0.8;
          c.parts.head.m.rotation.z = Math.sin(q * 7 + 1) * 0.08;
        });
        // and the one with the powers
        const f = clamp((t - 2.4) / 3.6);
        flyer.floor.visible = false; flyer.G.visible = f > 0 && f < 1;
        flyer.put(mix(-half - 20, half + 24, f), H / px * 0.52 + Math.sin(f * 6.5) * 6, 0, 0.95);
        flyer.G.rotation.y = 1.15; flyer.tilt.rotation.x = 1.15 + Math.sin(t * 3) * 0.08;
        flyer.parts.armL.m.rotation.x = flyer.parts.armR.m.rotation.x = -2.9; flyer.parts.head.m.rotation.x = -0.9;
        flyer.parts.cape.m.rotation.x = 0.35 + Math.sin(t * 16) * 0.14;
        walk(flyer, Math.sin(t * 9) * 0.15);
      },
      end() { gate.removeFromParent(); [...geos, ...paints].forEach((o) => o.dispose()); },
    });
  }

  /** With the powers on, a cow drops in where the visitor clicks. */
  function summon(clientX, clientY) {
    if (acts.size > 9) return;
    const me = cast(actor(cow, ['mallet'])), x = clientX / px - half, y = Math.max(1, (H - clientY) / px - 5), way = x > 0 ? 1 : -1;
    play({
      cast: [me], length: 2.8, pose: 0.7, cues: [[0.35, () => sound.moo(0.9 + Math.random() * 0.6)]],
      draw(t) {
        const land = clamp(t / 0.4), rest = S(0.95, 1.2, t), run = Math.max(0, t - 1.1), hop = Math.abs(Math.sin(run * 9)), flat = S(0.38, 0.44, t) * (1 - S(0.44, 0.7, t));
        me.put(x + way * run * run * 34, y, (1 - land * land) * (H / px) + hop * 4 * Math.min(1, run * 4), 0.5);
        me.G.rotation.y = rest * way * 1.1;
        me.tilt.scale.set(1 + flat * 0.35, 1 - flat * 0.45, 1 + flat * 0.35);
        me.parts.cape.m.rotation.x = 0.25 + Math.sin(t * 14) * 0.1 + rest * 0.5;
        me.parts.armL.m.rotation.z = -S(0.5, 0.65, t) * (1 - rest) * 2.4; me.parts.armR.m.rotation.z = S(0.5, 0.65, t) * (1 - rest) * 2.4;
        walk(me, Math.sin(run * 18) * 0.7 * rest);
      },
    });
  }

  resize();
  addEventListener('resize', resize);
  return {
    hero, herd, summon,
    stop() {
      cancelAnimationFrame(frame);
      for (const act of acts) { drop(act.cast); act.end?.(); }
      acts.clear();
      removeEventListener('resize', resize);
      disc.dispose(); shade.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
}
