// The course as a scene. `show(s)` draws any moment of the story:
// 0 opening, 1 ingredients, 2 burnt first try, 3 second try, 4 plate.
// The kitchen has three levels, and the story only goes down: ingredients, stove, plate.
// The page decides what s is; nothing in here knows about scrolling or text.
import * as THREE from 'three';
import * as P from './props.js';
import { makeNoodles } from './noodles.js';
import { createStage, V, S, mix } from '../shared/stage.js';
import { goldKey, hole, moveKey } from '../shared/key.js';
import { laptop, paintCode, screen, wallScreen } from '../shared/screens.js';

const TOP = P.LEVEL_HEIGHT, LOW = -P.LEVEL_HEIGHT;
const START = V(0, TOP + 1.3, 0), HEAT = V(0, 0.52, 0), ASIDE = V(-3.05, 0.06, -0.75);

// camera, target, and where the subject sits on screen: [right on wide, up on tall]
const SHOTS = [
  { from: V(0.4, TOP + 5, 8.6), to: V(0.15, TOP + 2.3, 0), wide: 0.185, tall: -0.2, fit: 1.32 },
  { from: V(0.4, TOP + 5, 6.8), to: V(0.1, TOP + 0.2, 0.1), wide: 0.19, tall: 0.2, fit: 1.45, fitTall: 1.68 },
  { from: V(0.4, 3.6, 7.4), to: V(0.1, 1.55, 0), wide: 0.19, tall: 0.2, fit: 1.16, arc: V(0, 0, 2) },
  { from: V(0.4, 3.6, 7.4), to: V(0.1, 1.55, 0), wide: 0.19, tall: 0.2, fit: 1.16 },
  { from: V(0.4, LOW + 3.7, 5.3), to: V(0.1, LOW + 0.45, 0.1), wide: 0.2, tall: 0.2, fit: 1.36, arc: V(0, 0, 2) },
];

const EXIT = V(1.3, LOW + 0.03, 1.75);
const ENTER = { from: V(0.4, TOP + 9.5, 7.5), to: V(0.15, TOP + 1, 0.4), wide: 0, tall: 0, fit: 1.2 };
const LEAVE = { from: V(1.2, LOW + 5.6, 5.4), to: V(1.3, LOW, 1.7), wide: 0, tall: 0, fit: 1 };
// The gold key falls in from the board above and goes down one level at a time.
const KEY = [
  { s: -0.85, at: V(0, TOP + 9, 2.6), turn: [0.4, 0.3, 0] },
  { s: -0.12, at: V(-0.5, TOP + 0.4, 1.42), turn: [0, 0.12, 0], spin: 2 },
  { s: 1.12, at: V(-0.5, TOP + 0.4, 1.42), turn: [0, 0.12, 0] },
  { s: 1.7, at: V(1.25, 0.3, 1.5), turn: [0, 0.2, 0], out: 1.6, spin: 2 },
  { s: 3.3, at: V(1.25, 0.3, 1.5), turn: [0, 0.2, 0] },
  { s: 3.85, at: V(1.3, LOW + 0.2, 1.75), turn: [0, -0.15, 0], out: 1.6, spin: 2 },
  { s: 4.2, at: V(1.3, LOW + 0.2, 1.75), turn: [0, -0.15, 0] },
  { s: 4.4, at: V(1.3, LOW - 1.2, 1.75), spin: 0.5 },
];

export function createScene({ canvas, lite = false, words }) {
  const stage = createStage({ canvas, lite, shots: SHOTS, enter: ENTER, leave: LEAVE }), { scene, sun, sway, aim } = stage;
  const fire = new THREE.PointLight('#ff8a3c', 0, 5, 1.8);
  fire.position.set(0, 0.5, 1.5);
  scene.add(fire);
  scene.environmentIntensity = 0.62;
  scene.background = new THREE.Color('#1f3fa6');

  // ---------- set ----------
  const level = (y, ...things) => { for (const t of things) { t.position.y += y; scene.add(t); } };
  level(TOP, P.room(lite), P.board(0), P.shelfGoods());
  level(0, P.room(lite), P.stove(), P.shelfGoods());
  level(LOW, P.room(lite, true), P.shelfGoods(true));
  const cloth = P.cloth(); cloth.position.set(0.1, LOW + 0.005, 0.25); scene.add(cloth);
  const plate = P.plate(); plate.position.set(0, LOW + 0.04, 0); scene.add(plate);
  const fork = P.fork(); fork.position.set(2.25, LOW + 0.02, 0.35); fork.rotation.y = -0.1; scene.add(fork);
  const trivet = P.mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), P.mats.iron, ASIDE.x, 0.03, ASIDE.z, scene); trivet.rotation.x = Math.PI / 2;

  const gold = goldKey(), gap = hole(EXIT); scene.add(gold, gap.m);

  // the recipe is a program, and the screens show which line is on the heat
  const code = screen(1024, 640);
  for (const y of [TOP, 0]) { const wall = wallScreen(code.tex, 4.5, 2.8); wall.position.set(0.2, y + 2.3, -2.62); scene.add(wall); }
  const lap = laptop(code.tex, 2.2, 0.12); lap.position.set(0.3, LOW, -1.98); scene.add(lap);
  const RECIPE = ['async function dinner(idea) {', '  await prep(idea.dependencies)', '  try {', '    await cook(idea, { heat: "max" })', '  } catch (burnt) {', '    learn(burnt)', '    await cook(idea, { heat: "medium" })', '  }', '  return serve(idea) // shipped', '}'];
  const step = () => s < 0.3 ? [0, 'idle', words.ready] : s < 1.2 ? [1, 'run', words.installing] : s < 1.68 ? [3, 'run', words.cooking] : s < 2.3 ? [3, 'fail', `BurntPanError: ${words.tooHot}`] : s < 2.75 ? [5, 'run', words.reading] : s < 3.45 ? [6, 'run', words.again] : [8, 'pass', words.shipped];

  const flame = P.flame(); scene.add(flame);
  const burn = P.smoke(lite ? 26 : 44, '#5d5a63', 2.6, 4.2), steam = P.smoke(lite ? 12 : 20, '#ffffff', 1.9, 2.4);
  scene.add(burn, steam);

  // ---------- pans ----------
  const panA = P.pan(), panB = P.pan();
  scene.add(panA, panB);
  const onHeat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.62, 0));
  const aside = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -1.25, 0));
  const hungAt = V(5, 1.35, -2.35);
  const sauceGeo = new THREE.SphereGeometry(1, 40, 10, 0, 7, 0, Math.PI / 2);
  const sauce = (pan) => { const m = P.mesh(sauceGeo, new THREE.MeshPhysicalMaterial({ color: '#c62a0c', roughness: 0.3, clearcoat: 0.7 }), 0, 0.075, 0, pan); m.castShadow = false; return m; };
  const sauceA = sauce(panA), sauceB = sauce(panB), sauceP = sauce(plate);

  // ---------- food ----------
  const detail = lite ? { strands: 90, segments: 44, sides: 5 } : { strands: 210, segments: 72, sides: 6 };
  const basesA = [START.clone(), V(-0.35, TOP + 0.5, -1.2), V(0, 0, 0), V(0, 0, 0)];
  const basesB = [V(0, 0, 0), V(-0.35, TOP + 0.5, -0.5), V(0, 0, 0), V(0, LOW + 0.12, 0)];
  const noodA = makeNoodles({ ...detail, bases: basesA }), noodB = makeNoodles({ ...detail, bases: basesB });
  scene.add(noodA, noodB);

  const items = [];
  const add = (obj, kind, side, board, rot, o = {}) => {
    scene.add(obj);
    items.push({ obj, kind, side, board, rot, spin: V(P.rnd(-5, 5), P.rnd(-5, 5), P.rnd(-5, 5)), lag: P.rnd(0, 0.12), hop: P.rnd(1.6, 2.6), ...o });
  };
  const wave = (u, r) => { const f = mix(0.1, 2.75, u); return V(Math.cos(f) * (1 + r), 0.25 + Math.sin(f) * (2 + r), P.rnd(-0.65, 0.65)); };
  const A = { tomato: P.tomatoMat(), stem: P.stemMat(), leaf: P.leafMat() };
  const B = { tomato: P.tomatoMat(), stem: P.stemMat(), leaf: P.leafMat() };
  const fresh = { tomato: A.tomato.color.clone(), stem: A.stem.color.clone(), leaf: A.leaf.color.clone() }, black = new THREE.Color('#14100e');

  for (let i = 0; i < 13; i++) {
    const a = i % 2 === 0 && i < 12, m = a ? A : B, k = i * 2.4, r = 0.55 + 0.4 * ((i * 7) % 5) / 5;
    const n = Math.floor(i / 2), top = n === 6;
    add(P.tomato(m.tomato, m.stem), 'tomato', a ? 'A' : 'B', V(-2.1 + (i % 4) * 0.52 + (i > 7 ? 0.12 : 0), TOP + 0.46, -0.02 + Math.floor(i / 4) * 0.47), V(P.rnd(-0.5, 0.5), P.rnd(0, 6), P.rnd(-0.5, 0.5)), {
      air: wave((n + 0.5) / 6.5, P.rnd(0.15, 0.75)), pan: V(Math.cos(k) * r, 0.36, Math.sin(k) * r),
      plate: top ? V(0.12, 1.12, 0.22) : V(Math.cos(n * 1.05 + 0.4) * 1.02, 0.36, Math.sin(n * 1.05 + 0.4) * 1.02),
    });
  }
  for (let i = 0; i < 13; i++) {
    const a = i % 3 === 0, k = i * 2.4, r = 0.13 + 0.42 * Math.sqrt(i / 13);
    add(P.leaf(a ? A.leaf : B.leaf), 'basil', a ? 'A' : 'B', V(0.35 + Math.cos(k) * r, TOP + 0.27 + 0.025 * (13 - i), 0.98 + Math.sin(k) * r * 0.85), V(0.12, Math.PI / 2 - k, 0), {
      air: wave(P.rnd(0.15, 1), P.rnd(0.3, 0.9)), pan: V(Math.cos(k) * 0.6, 0.45, Math.sin(k) * 0.6),
      plate: i < 7 ? V(-0.12 + Math.cos(k) * 0.24, 1.08 + i * 0.012, -0.12 + Math.sin(k) * 0.24) : V(Math.cos(k) * 0.72, 0.72, Math.sin(k) * 0.72),
      plateRot: V(-0.35, Math.PI / 2 - k, 0), late: true, lag: 0.1 + i * 0.006,
    });
  }
  const redA = new THREE.MeshPhysicalMaterial({ color: '#d31408', roughness: 0.35, clearcoat: 1 });
  for (let i = 0; i < 9; i++) {
    const k = i * 2.4;
    add(P.ring(redA), 'chilli', 'B', V(1.35 + (i % 3) * 0.24, TOP + 0.26, 1.12 + Math.floor(i / 3) * 0.15), V(Math.PI / 2 + P.rnd(-0.2, 0.2), 0, P.rnd(0, 6)), {
      air: wave(P.rnd(0, 1), P.rnd(-0.2, 0.7)), pan: V(Math.cos(k) * 0.9, 0.4, Math.sin(k) * 0.9), plate: V(Math.cos(k) * (1.1 + 0.2 * (i % 2)), 0.2 - 0.0 * i, Math.sin(k) * (1.1 + 0.2 * (i % 2))),
    });
  }
  for (let i = 0; i < 11; i++) {
    const k = i * 2.4, r = 0.18 + 0.055 * i;
    add(P.shaving(), 'parmesan', 'late', V(1.2 + (i % 5) * 0.27, TOP + 0.24, 0.42 + Math.floor(i / 5) * 0.13), V(0, k, 0), {
      plate: V(Math.cos(k) * r, 1.17 - r * r * 0.8, Math.sin(k) * r), plateRot: V(P.rnd(-0.5, 0.5), k, P.rnd(-0.5, 0.5)), lag: i * 0.01,
    });
  }
  const still = (o, kind, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; scene.add(o); o.userData = { kind, y }; return o; };
  const stills = [
    still(P.garlic(), 'garlic', -0.02, TOP + 0.22, 0.12), still(P.garlic(0.72), 'garlic', 0.62, TOP + 0.22, 0.28, 1),
    still(P.chilli(), 'chilli', 1.95, TOP + 0.33, 0.85, 0.5), still(P.parmesan(), 'parmesan', 1.25, TOP + 0.24, -0.35, 0.15),
  ];

  // ---------- things to click ----------
  const spots = {
    spaghetti: [V(-0.35, TOP + 0.6, -0.85), 0.75], tomato: [V(-1.3, TOP + 0.6, 0.7), 0.85], garlic: [V(0.15, TOP + 0.6, 0.2), 0.55],
    basil: [V(0.35, TOP + 0.4, 1.05), 0.5], chilli: [V(1.85, TOP + 0.35, 0.95), 0.55], parmesan: [V(1.9, TOP + 0.6, -0.35), 0.7],
  };
  const hops = {};
  let tossed = -9, now = 0;
  const ball = new THREE.Sphere(), hit = V(0, 0, 0);
  let s = 0;
  const tmp = V(0, 0, 0), base = V(0, 0, 0);

  function toss() { tossed = now; }
  function hop(kind) { hops[kind] = now; }
  const dip = (dur) => { const k = (now - tossed) / dur; return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };

  // From one level to the next, things leave over the front edge, drop, and come back in.
  const out = (k) => 3.7 * S(0, 0.32, k) * (1 - S(0.76, 1, k));
  function travel(o, from, to, k) {
    o.lerpVectors(from, to, k);
    if (Math.abs(from.y - to.y) > 4) { o.y = mix(from.y, to.y, S(0.28, 0.95, k)); o.z += out(k); }
  }

  function show(at, time, moving = true) {
    s = at; now = time;
    // pans
    const setAside = S(2.12, 2.5, s), arrive = S(2.25, 2.62, s);
    if (s < 1.05) travel(panA.position, START, HEAT, S(0.12, 0.8, s)); else panA.position.lerpVectors(HEAT, ASIDE, setAside); panA.position.y += Math.sin(setAside * Math.PI) * 0.9;
    panA.quaternion.slerpQuaternions(onHeat, aside, setAside);
    panB.position.lerpVectors(hungAt, HEAT, arrive); panB.position.z += Math.sin(arrive * Math.PI) * 1.6;
    panB.quaternion.slerpQuaternions(P.HUNG, onHeat, arrive);

    // the toss: a loop at chapter 3, or one flick when someone clicks the pan
    const tossing = S(2.82, 3, s) * (1 - S(3.12, 3.36, s));
    const beat = moving ? Math.pow(0.5 + 0.5 * Math.sin(time * 2.1), 0.8) : 0.95;
    const flick = Math.max(beat, dip(1)), up = tossing * flick;
    panB.rotateZ(tossing * 0.16 * (moving ? Math.cos(time * 2.1) : 0.4));
    panB.position.y += tossing * (moving ? 0.12 * Math.max(0, Math.cos(time * 2.1)) : 0);
    const fall = s < 0.12 ? dip(1.5) : 0;

    // noodles
    basesA[2].copy(s < 0.12 ? START : panA.position); basesB[0].copy(panB.position); basesB[2].copy(panB.position);
    const outA = out(S(1.08, 1.62, s)), outB = out(S(2.38, 2.82, s)), outP = out(S(3.34, 3.84, s));
    basesA[1].z = -1.2 + outA; basesA[2].z += outA; basesB[1].z = -0.5 + outB; basesB[2].z += outB + outP; basesB[3].z = outP;
    const char = S(1.62, 1.95, s);
    if (s < 0.12) noodA.set('air', 'pan', fall); else if (s < 1.1) noodA.set('air', 'dry', S(0.12, 0.85, s), 1.2); else noodA.set('dry', 'pan', S(1.12, 1.6, s), 2.2);
    if (s < 2.82) noodB.set('dry', 'pan', S(2.42, 2.8, s), 2.2); else if (s < 3.38) noodB.set('pan', 'air', up); else noodB.set('pan', 'nest', S(3.38, 3.82, s), 1.7);
    const hs = hopAt('spaghetti'); basesA[1].y = TOP + 0.5 + hs; basesB[1].y = TOP + 0.5 + hs * 0.8;
    noodA.u.uTime.value = noodB.u.uTime.value = time;
    noodA.u.uSauce.value = Math.max(0.75 * (1 - S(0.1, 0.5, s)), 0.6 * S(1.5, 1.65, s)); noodA.u.uChar.value = char;
    noodB.u.uSauce.value = 0.8 * S(2.7, 3, s);
    noodA.visible = panA.visible = s < 3.3; noodB.visible = s > 0.2;

    // sauce
    const wet = Math.max(1 - S(0.05, 0.4, s), S(1.5, 1.7, s)), wetB = S(2.68, 2.85, s) * (1 - 0.75 * S(3.4, 3.7, s)), wetP = S(3.5, 3.85, s);
    sauceA.scale.set(1.04 * wet + 0.001, 0.09, 1.04 * wet + 0.001); sauceB.scale.set(1.04 * wetB + 0.001, 0.09, 1.04 * wetB + 0.001);
    sauceP.scale.set(1.16 * wetP + 0.001, 0.11, 1.1 * wetP + 0.001);
    sauceA.material.color.set('#c62a0c').lerp(black, char); sauceA.material.roughness = mix(0.3, 0.9, char); sauceA.material.clearcoat = 0.7 * (1 - char);
    A.tomato.color.copy(fresh.tomato).lerp(black, char * 0.975); A.tomato.clearcoat = 1 - char; A.tomato.roughness = mix(0.35, 0.9, char); A.stem.color.copy(fresh.stem).lerp(black, char); A.leaf.color.copy(fresh.leaf).lerp(black, char * 0.98);

    // everything else that flies
    for (const it of items) {
      const o = it.obj, L = it.lag;
      let k = 0, from = it.board, to = it.board, turn = 0, r0 = it.rot, r1 = it.rot, lift = it.hop;
      if (it.side === 'A') {
        if (s < 1.05) {
          k = S(0.1 + L, 0.78 + L, s); from = tmp.copy(it.air).add(START);
          if (moving) { from.y += 0.06 * Math.sin(time * 1.1 + it.hop * 9); }
          from.y -= fall * (it.air.y - 0.4); turn = 1 - k; lift = 0.8;
        } else { k = S(1.12 + L, 1.5 + L, s); to = base.copy(it.pan).add(panA.position); turn = Math.sin(k * Math.PI) * 0.6; }
      } else if (it.side === 'late' || it.late) {
        k = S(3.56 + L, 3.82 + L, s); to = base.copy(it.plate).add(plate.position); r1 = it.plateRot; turn = Math.sin(k * Math.PI) * 0.4;
      } else if (s < 2.86) { k = S(2.42 + L, 2.72 + L, s); to = base.copy(it.pan).add(panB.position); turn = Math.sin(k * Math.PI) * 0.6; }
      else if (s < 3.38) { from = tmp.copy(it.pan).add(panB.position); to = base.copy(it.air).add(panB.position); k = up; lift = 0; turn = up * 0.7; }
      else { from = tmp.copy(it.pan).add(panB.position); k = S(3.38 + L, 3.76 + L, s); to = base.copy(it.plate).add(plate.position); turn = Math.sin(k * Math.PI) * 0.5; lift = 1.7; }
      travel(o.position, from, to, k);
      o.position.y += Math.sin(k * Math.PI) * lift + (s < 2.4 ? hopAt(it.kind, it.lag) : 0);
      o.rotation.set(mix(r0.x, r1.x, k) + it.spin.x * turn, mix(r0.y, r1.y, k) + it.spin.y * turn, mix(r0.z, r1.z, k) + it.spin.z * turn);
    }
    for (const o of stills) o.position.y = o.userData.y + hopAt(o.userData.kind);

    // heat
    const heat = 1 - S(3.5, 3.8, s);
    flame.material.uniforms.t.value = time; flame.material.uniforms.on.value = heat; flame.visible = heat > 0.01;
    fire.intensity = heat * (3 + (moving ? 0.8 * Math.sin(time * 13) * Math.sin(time * 7) : 0));
    const bu = burn.material.uniforms, st = steam.material.uniforms;
    bu.t.value = st.t.value = time;
    bu.amt.value = S(1.6, 1.95, s) * mix(0.6, 0.3, setAside) * (1 - S(3.3, 3.5, s)); bu.at.value.copy(panA.position); bu.at.value.y += 0.4; burn.visible = bu.amt.value > 0.002;
    const hot = s < 1 ? 1 - S(0.1, 0.5, s) : S(2.8, 3, s) * (1 - S(3.4, 3.6, s)) + S(3.8, 3.98, s);
    st.amt.value = 0.13 * hot; st.at.value.copy(s < 1 ? START : s < 3.6 ? HEAT : plate.position); st.at.value.y += 0.7; steam.visible = hot > 0.01;

    const [active, state, status] = step();
    code.draw(state + active, (g, w, h) => paintCode(g, w, h, { file: 'dinner.js', lines: RECIPE, active, state, status }));

    moveKey(gold, KEY, s);
    gap.open(S(4.12, 4.27, s));

    // the food flies ahead on its way to the pan, so the camera hurries after it
    stage.frame(s, (i, f) => i === 1 ? S(0.06, 0.68, f) : S(0, 1, f));
    sun.target.position.set(aim.x, aim.y - 0.8, 0); sun.position.set(aim.x - 5, aim.y + 8.2, 6.5);
    stage.render();
  }
  function hopAt(kind, lag = 0) {
    const k = (now - (hops[kind] ?? -9) - lag * 1.5) / 0.55;
    return k > 0 && k < 1 ? Math.sin(k * Math.PI) * 0.55 : 0;
  }
  return {
    show, sway, info: stage.info, dispose: stage.dispose, warm: stage.warm, exit: () => stage.spot(EXIT, 1.7),
    resize(w, h, ratio) { burn.material.uniforms.px.value = steam.material.uniforms.px.value = stage.resize(w, h, ratio); },
    /** What is under this screen point: 'pan', an ingredient name, or null. */
    pick(x, y) {
      const { ray } = stage.ray(x, y), near = (c, r) => ray.intersectSphere(ball.set(c, r), hit);
      if ((s < 0.12 || (s > 2.8 && s < 3.2)) && near(tmp.set(0, s < 1 ? TOP + 1.8 : 1.4, 0), 1.9)) return 'pan';
      if (s > 0.8 && s < 1.15) for (const [n, [c, r]] of Object.entries(spots)) if (near(c, r)) return n;
      return null;
    },
    poke: (what) => (what === 'pan' ? toss() : hop(what)),
    anchor: (name) => stage.project(spots[name][0]),
  };
}
