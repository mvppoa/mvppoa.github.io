// From keypress to production, on one circuit board. show(s): 0 a live keyboard, 1 the model that drafts,
// 2 the tests that can say no, 3 the servers and the phone it ends up on.
// The board runs towards the viewer (+z), so the story moves down the screen like the page does.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mats, mesh, rnd, canvas as paint } from '../kitchen/props.js';
import { createStage, V, S, mix } from '../shared/stage.js';
import { goldKey, hole, moveKey } from '../shared/key.js';
import { MONO, paintCode, screen, wallScreen } from '../shared/screens.js';

const CHIP = 12.5, GATE = 21.5, RACK = 41, LANES = 12;
const SHOTS = [
  { from: V(-0.8, 5.6, 9.6), to: V(0.2, 1.2, -0.7), wide: 0.15, tall: -0.2, fit: 1.75, fitTall: 1.85 },
  { from: V(-0.8, 5.8, CHIP + 7.4), to: V(0.2, 0.35, CHIP + 0.5), wide: 0.19, tall: 0.2, fit: 1.2 },
  { from: V(-0.8, 5, GATE + 8.6), to: V(0.2, 0.8, GATE + 0.3), wide: 0.21, tall: 0.2, fit: 1.5, fitTall: 1.85 },
  { from: V(-0.8, 3.8, RACK + 11), to: V(0.2, 2.05, RACK), wide: 0.19, tall: 0.2, fit: 1.3, arc: V(0, 3.2, 0) },
];
const EXIT = V(0, 0.02, RACK + 6.4);
const LEAVE = { from: V(-0.2, 7.4, RACK + 11), to: V(0, 0, RACK + 6.2), wide: 0, tall: 0, fit: 1.1 };
const RED = '#c5271d';
const std = (color, roughness = 0.5, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });

// ---------- keyboard ----------
const ROWS = [
  [['`', 1, 'Backquote'], ...'1234567890'.split('').map((c) => [c, 1, 'Digit' + c]), ['-', 1, 'Minus'], ['=', 1, 'Equal'], ['del', 2, 'Backspace']],
  [['tab', 1.5, 'Tab'], ...'QWERTYUIOP'.split('').map((c) => [c, 1, 'Key' + c]), ['[', 1, 'BracketLeft'], [']', 1, 'BracketRight'], ['\\', 1.5, 'Backslash']],
  [['ctrl', 1.75, 'ControlLeft'], ...'ASDFGHJKL'.split('').map((c) => [c, 1, 'Key' + c]), [';', 1, 'Semicolon'], ["'", 1, 'Quote'], ['enter', 2.25, 'Enter']],
  [['shift', 2.25, 'ShiftLeft'], ...'ZXCVBNM'.split('').map((c) => [c, 1, 'Key' + c]), [',', 1, 'Comma'], ['.', 1, 'Period'], ['/', 1, 'Slash'], ['shift', 2.75, 'ShiftRight']],
  [['fn', 1.25, 'Fn'], ['alt', 1.25, 'AltLeft'], ['cmd', 1.25, 'MetaLeft'], ['', 6.25, 'Space'], ['cmd', 1.25, 'MetaRight'], ['alt', 1.25, 'AltRight'], ['{ }', 2.5, 'Braces']],
];
const U = 0.6;
function keyboard() {
  const G = new THREE.Group(), keys = {}, geos = {};
  const cap = (w) => geos[w] ??= (() => {
    const g = new RoundedBoxGeometry(w * U - 0.05, 0.36, U - 0.05, 3, 0.07), p = g.attributes.position, half = (w * U) / 2;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const x = p.getX(i); p.setX(i, x - Math.sign(x) * 0.055 * Math.abs(x / half)); p.setZ(i, p.getZ(i) * 0.8 - 0.015); }
    g.computeVertexNormals(); return g;
  })();
  const white = std('#f6f2ea', 0.5), ink = std('#1c1f2b', 0.5), gold = std('#f4b82e', 0.45);
  mesh(new RoundedBoxGeometry(15 * U + 0.4, 0.5, 5 * U + 0.4, 4, 0.14), std('#20232f', 0.4, 0.3), 0, 0.28, 0, G);
  ROWS.forEach((row, r) => {
    let x = -7.5 * U;
    for (const [label, w, code] of row) {
      const accent = code === 'Enter', dark = w > 1 && code !== 'Space';
      const k = mesh(cap(w), accent ? gold : dark ? ink : white, x + (w * U) / 2, 0.72 + (2 - r) * 0.035, (r - 2) * U, G);
      k.userData = { code, y: k.position.y, label };
      if (label) {
        const t = paint(128, 128, (g, q) => { g.clearRect(0, 0, q, q); g.fillStyle = dark && !accent ? '#fff' : '#1c1f2b'; g.font = `700 ${label.length > 1 ? 38 : 66}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, q / 2, q / 2); });
        const l = mesh(new THREE.PlaneGeometry(0.42, 0.42), std('#fff', 0.6, 0, { map: t, transparent: true }), 0, 0.186, -0.015, k); l.rotation.x = -Math.PI / 2; l.castShadow = false;
      }
      keys[code] = k; x += w * U;
    }
  });
  G.rotation.x = 0.07;
  return { G, keys };
}

// ---------- the board ----------
function lane(i) { // where one trace runs: straight, 45 degrees, straight
  const c = i - (LANES - 1) / 2, pts = [];
  const go = (x, z) => { const l = pts.at(-1); if (l && Math.abs(l[1] - z) > 0.01) { const m = x - Math.abs(l[1] - z) - 0.4 - Math.abs(c) * 0.12; pts.push([m, l[1]], [m + Math.abs(l[1] - z), z]); } pts.push([x, z]); };
  pts.push([3, c * 0.2]); go(CHIP - 3.2, c * 0.2); go(CHIP - 1.4, c * 0.24); pts.push([CHIP + 1.4, c * 0.24]); go(GATE - 1.6, c * 0.5); go(GATE + 1.6, c * 0.5); go(RACK - 1.2, c * 0.24); pts.push([RACK + 5, c * 0.24]);
  return pts;
}
function traces() {
  const pos = [], uv = [], idx = [], w = 0.05;
  for (let i = 0; i < LANES; i++) {
    const p = lane(i);
    for (let k = 0; k < p.length; k++) {
      const a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d, n = pos.length / 3;
      pos.push(p[k][0] + nx * w, 0.014, p[k][1] + nz * w, p[k][0] - nx * w, 0.014, p[k][1] - nz * w); uv.push(p[k][0], i, p[k][0], i);
      if (k) idx.push(n - 2, n - 1, n, n - 1, n + 1, n);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aRun', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const u = { uHead: { value: 0 }, uTime: { value: 0 }, uBlock: { value: 0 } };
  const m = std('#e8b04a', 0.3, 0.9, { side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', 'attribute vec2 aRun; varying vec2 vRun;\n#include <common>').replace('#include <begin_vertex>', 'vRun = aRun;\n#include <begin_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', 'uniform float uHead, uTime, uBlock; varying vec2 vRun;\n#include <common>')
      .replace('#include <emissivemap_fragment>', `
        float r = fract(sin(floor(vRun.y + .5) * 91.7) * 437.5);
        float p = fract(vRun.x * .16 - uTime * (.42 + r * .3) + r * 7.);
        float lit = smoothstep(uHead + .6, uHead - .4, vRun.x) * (1. - uBlock * step(${GATE.toFixed(1)}, vRun.x));
        vec3 hot = mix(vec3(1., .96, .8), vec3(1., .12, .05), uBlock * step(${(GATE - 4).toFixed(1)}, vRun.x));
        totalEmissiveRadiance += hot * lit * (.25 + 2.6 * smoothstep(.72, 1., p));`);
  };
  const t = mesh(g, m); t.castShadow = false; t.userData = u;
  return t;
}
function pcb() {
  const X0 = -12, W = 66, D = 22, px = 62;
  const t = paint(W * px, D * px, (g, w, h) => {
    g.fillStyle = RED; g.fillRect(0, 0, w, h);
    const at = (x, z) => [(x - X0) * px, (z + D / 2) * px];
    g.lineCap = 'round';
    for (let i = 0; i < 250; i++) { // quiet copper under the soldermask
      let [x, y] = [rnd(0, w), rnd(0, h)]; const n = 2 + ((rnd() * 5) | 0), gap = rnd(9, 15);
      g.strokeStyle = 'rgba(255,120,90,.2)'; g.lineWidth = 4;
      const l1 = rnd(80, 520), l2 = rnd(40, 200), up = rnd() < 0.5 ? 1 : -1;
      for (let k = 0; k < n; k++) { const o = k * gap; g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + l1, y + o); g.lineTo(x + l1 + l2, y + o + up * l2); g.lineTo(x + l1 + l2 + 200, y + o + up * l2); g.stroke(); }
      g.fillStyle = 'rgba(240,190,90,.8)'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#7c1510'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();
    }
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 5;
    const word = (s, x, z, size) => { g.save(); g.translate(...at(x, z)); g.rotate(-Math.PI / 2); g.font = `700 ${size * px}px ${MONO}`; g.fillText(s, 0, 0); g.restore(); };
    const box = (x, z, bw, bh) => { const [a, b] = at(x, z); g.strokeRect(a, b, bw * px, bh * px); };
    word('U1 DRAFT', CHIP + 2.9, 2.2, 0.5); box(CHIP - 2.25, -2.3, 4.5, 4.6);
    word('U2 TEST', GATE + 2, 3.55, 0.5); box(GATE - 1.25, -3.6, 2.5, 7.2);
    word('J1 SHIP', RACK + 3.6, 2.4, 0.5); word('REV A', 4.4, 6.2, 0.4);
  });
  const m = mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 }), X0 + W / 2, 0, 0);
  m.rotation.x = -Math.PI / 2; m.castShadow = false;
  return m;
}

export function createScene({ canvas, lite = false, words }) {
  const stage = createStage({ canvas, lite, shots: SHOTS, leave: LEAVE, room: '#8f7f84', bounce: '#d8553f', reach: 7 }), { scene, sun, aim } = stage;
  scene.background = new THREE.Color(RED);
  scene.fog = new THREE.Fog(RED, 15, 30);
  scene.environmentIntensity = 0.6; sun.color.set('#fff6e8');
  // the board and what is soldered to it are laid out along x, then turned to run towards the viewer
  const board = new THREE.Group(); board.rotation.y = -Math.PI / 2; scene.add(board);
  board.add(pcb());
  const run = traces(); board.add(run);

  // ---------- start: keyboard and screen ----------
  const kb = keyboard(); kb.G.position.set(0.3, 0.05, 1.7); kb.G.scale.setScalar(0.82); scene.add(kb.G);
  const view = screen(1024, 620), mon = wallScreen(view.tex, 5, 3.03); mon.position.set(1.1, 2.55, -2.6); mon.rotation.x = -0.05; scene.add(mon);
  mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.1, 20), mats.steel, 1.1, 0.55, -2.8, scene);
  mesh(new RoundedBoxGeometry(2, 0.09, 1.2, 3, 0.04), mats.steel, 1.1, 0.06, -2.7, scene);

  // ---------- the gold key: it leaves the keyboard and takes the change to production ----------
  const gold = goldKey(), gap = hole(EXIT); scene.add(gold, gap.m);
  kb.G.updateMatrixWorld(true);
  const KEY = [
    { s: 0.12, at: kb.keys.Enter.getWorldPosition(V(0, 0, 0)), turn: [0.07, 0, 0] },
    { s: 0.95, at: V(0.1, 0.24, CHIP + 2.75), up: 1.6, spin: 1 },
    { s: 1.6, at: V(0.1, 0.24, GATE - 1.5), up: 0.3 },
    { s: 1.9, at: V(0.1, 0.24, GATE - 1.5) }, // waits for the tests
    { s: 1.99, at: V(0.1, 0.24, GATE + 2.5) },
    { s: 2.9, at: V(-0.9, 0.24, RACK + 2.5), up: 0.5 },
    { s: 3.08, at: V(-0.9, 0.24, RACK + 2.5) },
    { s: 3.3, at: V(0, 0.3, EXIT.z), up: 0.8 },
    { s: 3.44, at: V(0, -1.2, EXIT.z), spin: 0.5 },
  ];

  // ---------- U1: the model ----------
  const chip = new THREE.Group(); chip.position.z = CHIP; scene.add(chip);
  mesh(new RoundedBoxGeometry(3.5, 0.3, 3.5, 2, 0.05), std('#15171d', 0.5), 0, 0.24, 0, chip);
  const lid = paint(512, 512, (g, w) => { g.fillStyle = '#d9dbe2'; g.fillRect(0, 0, w, w); g.fillStyle = '#4a4e5c'; g.textAlign = 'center'; g.font = `700 92px ${MONO}`; g.fillText('MODEL', w / 2, 225); g.font = `500 38px ${MONO}`; g.fillText(words.promptIn, w / 2, 305); g.fillText(words.tokensOut, w / 2, 358); g.beginPath(); g.arc(56, w - 56, 14, 0, 7); g.fill(); });
  mesh(new RoundedBoxGeometry(2.6, 0.2, 2.6, 3, 0.07), std('#d5d8e0', 0.32, 0.85), 0, 0.46, 0, chip);
  const print = mesh(new THREE.PlaneGeometry(2.4, 2.4), std('#ffffff', 0.35, 0.6, { map: lid }), 0, 0.565, 0, chip); print.rotation.x = -Math.PI / 2; print.castShadow = false;
  const o = new THREE.Object3D(), many = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, ry = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; board.add(m); return m; };
  const pins = []; for (let i = 0; i < 18; i++) { const c = (i - 8.5) * 0.18; pins.push([CHIP + c, 0.08, 1.88, 0], [CHIP + c, 0.08, -1.88, 0], [CHIP + 1.88, 0.08, c, Math.PI / 2], [CHIP - 1.88, 0.08, c, Math.PI / 2]); }
  many(new THREE.BoxGeometry(0.09, 0.12, 0.34), mats.brass, pins);
  // small parts that make it a real board
  const clear = (x, z) => Math.abs(z) > 3.4 && Math.abs(z) < 10 && !(x < 7) && !(z > 2.6 && z < 5 && [CHIP, GATE, RACK].some((q) => Math.abs(x - q) < 3.4));
  const spot = () => { let x, z; do { x = rnd(-11, RACK + 10); z = rnd(-10, 8); } while (!clear(x, z)); return [x, z]; };
  many(new RoundedBoxGeometry(0.34, 0.14, 0.18, 1, 0.02), std('#23242b', 0.4), Array.from({ length: 110 }, () => { const [x, z] = spot(); return [x, 0.08, z, rnd() < 0.5 ? 0 : Math.PI / 2]; }));
  many(new RoundedBoxGeometry(0.28, 0.16, 0.16, 1, 0.02), std('#cfa873', 0.5), Array.from({ length: 86 }, () => { const [x, z] = spot(); return [x, 0.08, z, rnd() < 0.5 ? 0 : Math.PI / 2]; }));
  const cans = Array.from({ length: 32 }, () => { const [x, z] = spot(); return [x, 0.48, z]; });
  many(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 28), std('#22336f', 0.35, 0.2), cans);
  many(new THREE.CylinderGeometry(0.285, 0.285, 0.02, 28), mats.steel, cans.map(([x, , z]) => [x, 0.94, z]));
  // tokens: little keycaps of text that the model hands on
  const N = lite ? 30 : 54, tokenAtlas = ['fn', '( )', '{', '}', 'if', '=>', 'let', ';'].map((s) => std('#ffffff', 0.4, 0, { map: paint(96, 96, (g, w) => { g.fillStyle = '#fff8e6'; g.fillRect(0, 0, w, w); g.fillStyle = '#1c1f2b'; g.font = `700 ${s.length > 2 ? 34 : 46}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, w / 2); }) }));
  const tg = new RoundedBoxGeometry(0.3, 0.3, 0.3, 2, 0.05), tokens = Array.from({ length: N }, (_, i) => mesh(tg, tokenAtlas[i % 8], 0, 0, 0, board));

  // ---------- U2: the tests ----------
  const G2 = new THREE.Group(); G2.position.x = GATE; board.add(G2);
  const lights = [];
  for (let i = 0; i < 8; i++) {
    const z = (i - 3.5) * 0.78;
    mesh(new RoundedBoxGeometry(0.72, 0.5, 0.62, 3, 0.06), std('#1b1d26', 0.45), 0, 0.28, z, G2);
    const m = std('#ffffff', 0.25, 0, { emissive: '#19d35b', emissiveIntensity: 1.4 }), l = mesh(new THREE.SphereGeometry(0.21, 28, 18), m, 0, 0.54, z, G2);
    l.scale.y = 0.95; l.castShadow = false; lights.push(m);
  }
  for (const z of [-3.45, 3.45]) mesh(new RoundedBoxGeometry(0.5, 1.7, 0.4, 3, 0.05), std('#f6f2ea', 0.4), 0.95, 0.85, z, G2);
  const arm = new THREE.Group(); arm.position.set(0.95, 1.5, 3.45); G2.add(arm);
  for (let i = 0; i < 9; i++) mesh(new RoundedBoxGeometry(0.14, 0.22, 0.76, 2, 0.02), std(i % 2 ? '#1c1f2b' : '#f4b82e', 0.45), 0, 0, -0.38 - i * 0.76, arm);
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 24), mats.steel, 0, 0, 0, arm).rotation.z = Math.PI / 2;

  // ---------- J1: production ----------
  const leds = [];
  [[-1.6, -1.9, 3.5], [0.1, -2.3, 4.3], [1.8, -2, 3.1]].forEach(([x, z, h]) => {
    const R = new THREE.Group(); R.position.set(x, 0, RACK + z); scene.add(R);
    mesh(new RoundedBoxGeometry(1.5, h, 1.5, 3, 0.06), std('#171921', 0.4, 0.3), 0, h / 2, 0, R);
    for (let y = 0.35; y < h - 0.2; y += 0.42) {
      mesh(new RoundedBoxGeometry(1.32, 0.32, 0.08, 2, 0.02), std('#3a3f50', 0.35, 0.6), 0, y, 0.76, R);
      for (let k = 0; k < 4; k++) leds.push([x - 0.5 + k * 0.13, y, RACK + z + 0.81]);
      mesh(new THREE.BoxGeometry(0.5, 0.05, 0.02), mats.iron, 0.3, y, 0.81, R);
    }
  });
  const led = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), leds.length);
  leds.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.updateMatrix(); led.setMatrixAt(i, o.matrix); led.setColorAt(i, new THREE.Color('#3dff8b')); });
  led.frustumCulled = false; scene.add(led);
  const phoneScreen = screen(420, 860), phone = new THREE.Group(); phone.position.set(0.75, 1.93, RACK + 1.55); phone.rotation.set(-0.1, -0.24, 0.03); scene.add(phone);
  mesh(new RoundedBoxGeometry(1.72, 3.44, 0.16, 5, 0.075), std('#1c1f2b', 0.25, 0.6), 0, 0, 0, phone);
  const ps = mesh(new THREE.PlaneGeometry(1.58, 3.24), new THREE.MeshBasicMaterial({ map: phoneScreen.tex, toneMapped: false }), 0, 0, 0.086, phone); ps.castShadow = false;
  mesh(new RoundedBoxGeometry(2.1, 0.3, 1, 3, 0.06), std('#f4b82e', 0.4), 0.75, 0.16, RACK + 1.5, scene);

  // ---------- state ----------
  const SCRIPT = 'git commit -m "ship it"', pressed = {}, green = new THREE.Color('#19d35b'), red = new THREE.Color('#ff2c14'), tint = new THREE.Color();
  let s = 0, now = 0, typed = '', touched = false, auto = -1, broken = false, gate = 0, last = 0;
  const codeFor = (ch) => /[a-z]/.test(ch) ? 'Key' + ch.toUpperCase() : { ' ': 'Space', '-': 'Minus', '"': 'Quote' }[ch];
  const press = (code) => { if (!kb.keys[code]) return false; pressed[code] = now; return true; };
  const typeKey = (code, char) => {
    if (!press(code)) return;
    if (code === 'Enter' && !touched) return; // sends what the screen has been typing
    if (!touched) { touched = true; typed = ''; }
    if (code === 'Enter') typed = typed && !typed.endsWith('\n') ? typed + '\n' : typed;
    else if (code === 'Backspace') typed = typed.slice(0, -1);
    else if (char && char.length === 1) typed = (typed + char).slice(-120);
  };
  function paintPhone(ok) {
    phoneScreen.draw(ok ? 'ok' : 'back', (g, w, h) => {
      g.fillStyle = ok ? '#1f49bd' : '#f6f2ea'; g.fillRect(0, 0, w, h);
      g.fillStyle = ok ? '#2c5bdb' : '#e6dfd2'; for (let y = 0; y < h; y += 60) for (let x = 0; x < w; x += 60) g.fillRect(x + 3, y + 3, 54, 54);
      g.fillStyle = ok ? '#fff' : '#1c1f2b'; g.textAlign = 'center';
      g.font = `700 104px ${MONO}`; g.fillText(ok ? '200' : 'v1', w / 2, 330);
      g.font = `700 40px ${MONO}`; g.fillText(ok ? words.shipped : words.stillServing, w / 2, 400); if (!ok) g.fillText(words.lastOne, w / 2, 452);
      g.fillStyle = ok ? '#19a34c' : '#c5271d'; g.beginPath(); g.roundRect(60, 560, w - 120, 104, 52); g.fill();
      g.fillStyle = '#fff'; g.font = `700 36px ${MONO}`; g.fillText(ok ? words.pass : words.fail, w / 2, 624);
    });
  }
  return {
    sway: stage.sway, info: stage.info, dispose: stage.dispose, warm: stage.warm, exit: () => stage.spot(EXIT, 1.7), resize: stage.resize,
    show(at, time, moving = true) {
      s = at; now = time; const dt = Math.min(0.1, Math.max(0, time - last)); last = time;
      // keyboard: types a commit by itself until someone takes over
      if (!touched) {
        const n = moving ? Math.floor(time * 7) % (SCRIPT.length + 16) : SCRIPT.length;
        if (n !== auto) { auto = n; typed = SCRIPT.slice(0, n); if (moving && s < 0.5) press(n === SCRIPT.length + 1 ? 'Enter' : codeFor(SCRIPT[n - 1] ?? '')); }
      }
      for (const [code, k] of Object.entries(kb.keys)) { const q = (time - (pressed[code] ?? -9)) / 0.22; k.position.y = k.userData.y - (q > 0 && q < 1 ? Math.sin(q * Math.PI) * 0.17 : 0); }
      const lines = typed.split('\n').slice(-6), sent = !touched && auto > SCRIPT.length;
      view.draw(typed + sent, (g, w, h) => paintCode(g, w, h, { file: 'terminal', lines: [...lines.map((l, i) => '$ ' + l + (i === lines.length - 1 && !sent ? '_' : '')), ...(sent ? [words.onItsWay] : [])], state: sent ? 'pass' : 'idle', status: touched ? words.live : sent ? words.committed : words.typing }));

      // light on the traces follows the story
      const u = run.userData, head = s < 1 ? mix(3, CHIP, S(0.05, 0.9, s)) : s < 2 ? mix(CHIP, GATE, S(0.95, 1.7, s)) : mix(GATE, RACK + 6, S(2.05, 2.85, s));
      // the first run fails on its own, then goes green while you read
      const failing = broken || (s > 1.55 && s < 1.86);
      u.uHead.value = head; u.uTime.value = moving ? time : 0.6; u.uBlock.value = failing ? 1 : 0;
      gate = moving ? gate + ((failing ? 0 : S(1.86, 1.93, s)) - gate) * Math.min(1, dt * 5 + (dt === 0 ? 1 : 0)) : failing ? 0 : S(1.86, 1.93, s);
      arm.rotation.x = gate * 1.25;
      lights.forEach((m, i) => { const on = S(1.45 + i * 0.03, 1.52 + i * 0.03, s), bad = failing && i === 4; tint.copy(bad ? red : green); m.emissive.copy(tint); m.color.copy(tint).multiplyScalar(0.5); m.emissiveIntensity = on * (bad ? 1.3 + 0.5 * Math.sin(time * 9) * (moving ? 1 : 0) : 0.9) + 0.03; });
      const flow = S(0.85, 1.05, s) * (1 - S(1.62, 1.9, s));
      tokens.forEach((t, i) => {
        const k = ((moving ? time * 0.085 : 0.35) + i / N) % 1, c = (i * 5) % LANES, z0 = (c - 5.5) * 0.24, z1 = (c - 5.5) * 0.5;
        t.visible = flow > 0.01;
        t.position.set(mix(CHIP + 0.6, GATE - 1.1, k), 0.36 + 0.75 * Math.exp(-(((k - 0.07) / 0.07) ** 2)) + 0.12 * Math.abs(Math.sin(k * 26 + i)), mix(z0, z1, S(0.2, 0.6, k)));
        t.rotation.set(0, i + k * 3, k < 0.2 ? (0.2 - k) * 12 : 0); t.scale.setScalar(flow * S(0, 0.05, k) * (1 - S(0.94, 1, k)) + 0.001);
      });
      const live = !broken && s > 2.35;
      paintPhone(live || (!broken && !moving && s >= 3));
      if (moving && s > 2) { for (let i = 0; i < leds.length; i += 1) led.setColorAt(i, tint.set(broken && i % 4 === 0 ? '#ff5a3c' : '#3dff8b').multiplyScalar(0.25 + 0.75 * (Math.sin(time * (3 + (i % 7)) + i * 2.1) > -0.2))); led.instanceColor.needsUpdate = true; }

      kb.keys.Enter.visible = s < 0.12; gold.visible = s >= 0.12;
      moveKey(gold, KEY, broken && s > 1.6 && s < 2.4 ? 1.7 : s);
      gap.open(S(3.12, 3.26, s));

      stage.frame(s);
      sun.target.position.set(aim.x, 0.4, aim.z); sun.position.set(aim.x - 5, 9.5, aim.z + 6);
      const away = stage.camera.position.distanceTo(aim); scene.fog.near = away + 4; scene.fog.far = away + 20;
      stage.render();
    },
    pick(x, y) {
      if (s > -0.2 && s < 0.4) { const h = stage.ray(x, y).intersectObjects(Object.values(kb.keys), false)[0]; return h ? 'key:' + h.object.userData.code : null; }
      if (s > 1.6 && s < 2.4 && stage.ray(x, y).intersectObject(G2, true)[0]) return 'tests';
      return null;
    },
    /** Returns 'broken' or 'fixed' when the tests were touched, so the page can say so. */
    poke(what) {
      if (what.startsWith('key:')) { const k = kb.keys[what.slice(4)], l = k.userData.label; typeKey(what.slice(4), l.length === 1 ? l.toLowerCase() : what === 'key:Space' ? ' ' : ''); }
      if (what === 'tests') { broken = !broken; return broken ? 'broken' : 'fixed'; }
    },
    type: typeKey,
    anchor: () => ({ x: -99, y: -99 }),
  };
}
