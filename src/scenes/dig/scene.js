// A career as an excavation. show(s): 0 the kitchen floor, broken open; 1 the slab with real code;
// 2 the containers; 3 the fossil of a git history; 4 bedrock, where the first terminal still runs.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mats, mesh, rnd, smoke, azulejo, canvas as paint } from '../kitchen/props.js';
import { oldKeyboard } from './keyboard.js';
import { createStage, V, S, clamp, mix } from '../shared/stage.js';
import { goldKey, moveKey } from '../shared/key.js';
import { laptop, MONO, paintTerminal, screen } from '../shared/screens.js';

// The first commits of this site's own repository.
const COMMITS = ['8330cd6 Publish the introduction', '88c13be Rebuild with Astro', '09ab45e Alterada página about', '1910f4d Página mvppoa', '0273e99 Update README.md'];
const LEVEL = [0, -3.9, -8.9, -13.9, -18.9];
const SHOTS = [
  { from: V(0.4, 2.5, 9.6), to: V(0.3, 0.72, -0.6), wide: 0.17, tall: -0.17, fit: 1.05 },
  { from: V(0.4, LEVEL[1] + 0.9, 8.4), to: V(0, LEVEL[1], 0), wide: 0.19, tall: 0.2, fit: 1.2 },
  { from: V(0.4, LEVEL[2] + 1.6, 8.6), to: V(0, LEVEL[2] - 0.1, 0), wide: 0.19, tall: 0.2, fit: 1.22 },
  { from: V(0.4, LEVEL[3] + 0.5, 8.6), to: V(0, LEVEL[3] - 0.05, 0), wide: 0.18, tall: 0.2, fit: 1.4, fitTall: 1.75 },
  { from: V(0.4, LEVEL[4] + 2.6, 7.4), to: V(0, LEVEL[4] - 0.05, 0.3), wide: 0.19, tall: 0.33, fit: 1.5, fitTall: 1.3 },
];
const ENTER = { from: V(0.4, 8.5, 9), to: V(0.3, 0.4, -0.4), wide: 0, tall: 0, fit: 1.1 };
// The gold key falls through every layer. createScene adds the end: the gap in the keyboard of the oldest computer.
const KEY = [
  { s: -0.85, at: V(0.3, 8, 1.5), turn: [0.4, 0.3, 0] },
  { s: -0.12, at: V(1.9, 0.28, -0.35), turn: [0, -0.2, 0], spin: 2 },
  { s: 0.1, at: V(1.9, 0.28, -0.35), turn: [0, -0.2, 0] },
  { s: 0.9, at: V(-1.35, LEVEL[1] + 1.62, -0.1), turn: [0.1, 0.1, -0.03], out: 2, spin: 2 },
  { s: 1.1, at: V(-1.35, LEVEL[1] + 1.62, -0.1), turn: [0.1, 0.1, -0.03] },
  { s: 1.9, at: V(-0.5, LEVEL[2] + 1.62, -0.3), turn: [0.1, -0.2, -0.13], out: 2.2, spin: 2 },
  { s: 2.1, at: V(-0.5, LEVEL[2] + 1.62, -0.3), turn: [0.1, -0.2, -0.13] },
  { s: 2.9, at: V(0.8, LEVEL[3] + 1.02, -0.25), turn: [0.3, 0, -0.3], out: 2.2, spin: 2 },
  { s: 3.1, at: V(0.8, LEVEL[3] + 1.02, -0.25), turn: [0.3, 0, -0.3] },
];
const std = (color, roughness = 0.9, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });

// ---------- noise ----------
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;

// ---------- the trench wall ----------
const LAYERS = [ // bottom depth, colour, how far the face sticks out
  [1.1, '#4b2c1c', 0.1], [6.2, '#c98440', -0.1], [6.9, '#efd9a8', 0.22], [11.2, '#ad4526', -0.05], [11.7, '#3a2a28', 0.2], [16.3, '#d8b583', -0.1], [17, '#8a3a22', 0.25], [40, '#454052', 0],
].map(([d, c, z]) => [d, new THREE.Color(c), z]);
const wave = (x) => (noise(x * 0.35 + 9, 3) - 0.5) * 1.1;
const layerAt = (x, y) => LAYERS.findIndex(([d], i) => -y < d + wave(x + i * 7) || i === LAYERS.length - 1);
function face(x, y) { // depth of the wall at this point
  let z = LAYERS[layerAt(x, y)][2] + (fbm(x * 0.8, y * 0.8) - 0.5) * 0.9 + (fbm(x * 3.2 + 5, y * 3.2) - 0.5) * 0.22;
  for (let i = 1; i < 5; i++) { // each find has been dug free
    const d = Math.hypot((x - 0.1) / 3.2, (y - LEVEL[i]) / 1.75);
    z = mix(-0.75 + (fbm(x * 2, y * 2) - 0.5) * 0.3, z, S(0.78, 1.08, d));
  }
  return z;
}
function trench(lite) {
  const w = 22, h = 26, nx = lite ? 120 : 230, ny = lite ? 170 : 330;
  const g = new THREE.PlaneGeometry(w, h, nx, ny), p = g.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) - h / 2;
    p.setXYZ(i, x, y, y > -0.02 ? -0.1 : face(x, y));
    const n = fbm(x * 1.7, y * 1.7), seam = 0.5 + 0.5 * Math.sin(y * 11 + fbm(x * 0.6, y * 0.4) * 9);
    c.copy(LAYERS[layerAt(x, y)][1]).multiplyScalar(0.72 + n * 0.42 + seam * 0.13);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const grit = paint(512, 512, (q, W) => {
    q.fillStyle = '#808080'; q.fillRect(0, 0, W, W);
    for (let i = 0; i < 5200; i++) { const v = rnd(60, 200) | 0; q.fillStyle = `rgba(${v},${v},${v},.5)`; q.beginPath(); q.arc(rnd(0, W), rnd(0, W), rnd(0.5, 3.2), 0, 7); q.fill(); }
  }, [9, 11]);
  grit.colorSpace = THREE.NoColorSpace;
  return mesh(g, std('#ffffff', 1, 0, { vertexColors: true, bumpMap: grit, bumpScale: 2.2 }));
}

// ---------- finds ----------
const SLAB = ['// a fork-twirled nest', 'vec3 nest(float t) {', '  float w = a + t * 7.4;', '  float R = 0.14 + 0.82 * q;', '  float dome = 1.0 - q * q;', '  return vec3(R * cos(w),', '              dome * lift,', '              R * sin(w));', '}'];
function slab() {
  const W = 1024, H = 640;
  const carve = (g, ink, ground) => {
    g.fillStyle = ground; g.fillRect(0, 0, W, H);
    g.font = `700 45px ${MONO}`; g.textBaseline = 'middle'; g.fillStyle = ink;
    SLAB.forEach((l, i) => g.fillText(l, 62, 72 + i * 62));
  };
  const map = paint(W, H, (g) => { carve(g, '#40281b', '#d9c7a4'); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(80, 190) | 0},${rnd(70, 140) | 0},80,.16)`; g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 5), rnd(1, 4)); } });
  const bump = paint(W, H, (g) => { g.filter = 'blur(1.5px)'; carve(g, '#000', '#fff'); }); bump.colorSpace = THREE.NoColorSpace;
  const mc = Object.assign(document.createElement('canvas'), { width: 256, height: 160 }), mg = mc.getContext('2d');
  mg.fillStyle = '#000'; mg.fillRect(0, 0, 256, 160);
  const mask = new THREE.CanvasTexture(mc), u = { uMask: { value: mask }, uAuto: { value: 0 } };
  const m = std('#ffffff', 0.85, 0, { map, bumpMap: bump, bumpScale: 5 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `uniform sampler2D uMask; uniform float uAuto;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      #include <common>`).replace('#include <map_fragment>', `#include <map_fragment>
      float grain = n2(vMapUv * vec2(9., 6.)) * .6 + n2(vMapUv * vec2(26., 17.)) * .3 + n2(vMapUv * 90.) * .1;
      float swept = smoothstep(0., .16, uAuto * 1.25 - vMapUv.x * .62 - grain * .62);
      float bare = max(swept, smoothstep(.15, .6, texture2D(uMask, vMapUv).r + (grain - .5) * .3));
      diffuseColor.rgb = mix(vec3(.52, .25, .09) * (.65 + grain * .6), diffuseColor.rgb, bare);`);
  };
  const G = new THREE.Group();
  mesh(new RoundedBoxGeometry(4.3, 2.76, 0.42, 4, 0.13), std('#a98f66'), 0, 0, -0.2, G);
  const front = mesh(new THREE.PlaneGeometry(4.12, 2.58), m, 0, 0, 0.018, G);
  front.castShadow = false;
  G.rotation.set(-0.06, -0.08, -0.035);
  return { G, front, u, rub(uv) {
    const x = uv.x * 256, y = (1 - uv.y) * 160, g = mg.createRadialGradient(x, y, 2, x, y, 21);
    g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    mg.fillStyle = g; mg.fillRect(x - 22, y - 22, 44, 44); mask.needsUpdate = true;
  } };
}
function brush() {
  const G = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.06, 0.09, 1, 12), std('#c4342a', 0.35), 0, 1.02, 0, G);
  mesh(new RoundedBoxGeometry(0.42, 0.2, 0.14, 2, 0.03), mats.brass, 0, 0.46, 0, G);
  mesh(new RoundedBoxGeometry(0.4, 0.4, 0.12, 2, 0.05), std('#e9d3a0', 1), 0, 0.2, 0, G);
  return G;
}
function container(color, name) {
  const G = new THREE.Group(), L = 2.1, H = 0.92, D = 0.9, m = std(color, 0.5, 0.25), dark = std(color, 0.6, 0.25); dark.color.multiplyScalar(0.72);
  mesh(new THREE.BoxGeometry(L - 0.06, H - 0.06, D - 0.06), m, 0, 0, 0, G);
  const rib = new THREE.InstancedMesh(new THREE.BoxGeometry(0.055, H - 0.14, D + 0.005), m, 17), o = new THREE.Object3D();
  for (let i = 0; i < 17; i++) { o.position.set((i - 8) * 0.115, 0, 0); o.updateMatrix(); rib.setMatrixAt(i, o.matrix); }
  rib.castShadow = rib.receiveShadow = true; G.add(rib);
  for (const y of [-1, 1]) for (const z of [-1, 1]) mesh(new THREE.BoxGeometry(L, 0.09, 0.09), dark, 0, (y * (H - 0.09)) / 2, (z * (D - 0.05)) / 2, G);
  for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(new THREE.BoxGeometry(0.09, H, 0.09), dark, (x * (L - 0.09)) / 2, 0, (z * (D - 0.05)) / 2, G);
  for (const z of [-0.26, -0.1, 0.1, 0.26]) mesh(new THREE.CylinderGeometry(0.014, 0.014, H - 0.16, 6), mats.steel, L / 2, 0, z, G);
  const t = paint(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = `700 ${Math.min(84, 760 / name.length)}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(name, w / 2, h / 2); });
  const label = mesh(new THREE.PlaneGeometry(1.75, 0.44), std('#fff', 0.7, 0, { map: t, transparent: true }), 0, 0, D / 2 + 0.012, G);
  label.castShadow = false;
  return G;
}
function fossil() {
  const G = new THREE.Group(), bone = std('#f2e6c6', 0.72), old = std('#cdb88c', 0.85);
  const spine = new THREE.CatmullRomCurve3([[-3, -0.35, 0], [-1.9, 0.02, 0], [-0.4, 0.12, 0], [0.9, 0.02, 0], [1.75, 0.2, 0]].map((v) => V(...v)));
  mesh(new THREE.TubeGeometry(spine, 60, 0.055, 8), bone, 0, 0, 0, G);
  const vert = (v, r, m = bone) => { const b = mesh(new THREE.SphereGeometry(r, 18, 14), m, v.x, v.y, v.z, G); b.scale.set(0.8, 1.15, 1); return b; };
  for (let i = 0; i <= 15; i++) vert(spine.getPointAt(i / 15), mix(0.09, 0.17, Math.sin((i / 15) * 2.4)));
  const branch = (a, b, lift, n, m = bone) => { // leaves the spine, carries its own commits, and merges back
    const p = spine.getPointAt(a), q = spine.getPointAt(b), up = Math.sign(lift) * 0.24;
    const c = new THREE.CatmullRomCurve3([p, V(p.x + 0.16, p.y + up, 0.1), V(mix(p.x, q.x, 0.3), mix(p.y, q.y, 0.3) + lift, 0.16), V(mix(p.x, q.x, 0.7), mix(p.y, q.y, 0.7) + lift, 0.16), V(q.x - 0.16, q.y + up, 0.1), q]);
    mesh(new THREE.TubeGeometry(c, 50, 0.045, 8), m, 0, 0, 0, G);
    for (let i = 1; i <= n; i++) vert(c.getPointAt(0.16 + (0.68 * i) / (n + 1)), 0.105, m);
  };
  branch(0.12, 0.52, 0.62, 3); branch(0.3, 0.86, 1.08, 4); branch(0.4, 0.8, -0.72, 3);
  // the branch nobody merged
  const dead = new THREE.CatmullRomCurve3([spine.getPointAt(0.2), V(-2, -0.55, 0.05), V(-1.55, -0.95, 0.1), V(-0.95, -1.08, 0.12)]);
  mesh(new THREE.TubeGeometry(dead, 30, 0.04, 8), old, 0, 0, 0, G);
  for (const k of [0.45, 0.72, 1]) vert(dead.getPointAt(k), 0.095, old);
  // HEAD
  const H = new THREE.Group(); H.position.set(2.25, 0.32, 0.12); H.rotation.z = -0.12; G.add(H);
  const sk = mesh(new THREE.SphereGeometry(0.48, 32, 24), bone, 0, 0.05, 0, H); sk.scale.set(1.08, 0.86, 0.7);
  const sn = mesh(new THREE.SphereGeometry(0.36, 28, 20), bone, 0.52, -0.06, 0, H); sn.scale.set(1.5, 0.62, 0.7);
  const jaw = mesh(new THREE.SphereGeometry(0.34, 28, 20), bone, 0.42, -0.42, 0, H); jaw.scale.set(1.6, 0.3, 0.6); jaw.rotation.z = -0.16;
  mesh(new THREE.SphereGeometry(0.17, 20, 16), std('#2a1a14', 1), 0.12, 0.12, 0.25, H);
  mesh(new THREE.SphereGeometry(0.05, 12, 10), std('#2a1a14', 1), 0.92, 0.0, 0.17, H);
  for (let i = 0; i < 7; i++) { const t = mesh(new THREE.ConeGeometry(0.045, 0.19, 7), std('#fffaf0', 0.4), 0.28 + i * 0.105, -0.27 - i * 0.004, 0.2 - i * 0.012, H); t.rotation.z = Math.PI; }
  for (let i = 0; i < 6; i++) { const t = mesh(new THREE.ConeGeometry(0.035, 0.13, 7), std('#fffaf0', 0.4), 0.36 + i * 0.105, -0.37 - i * 0.014, 0.17 - i * 0.01, H); }
  G.userData = { head: H, branch: V(0.2, 1.2, 0.2), merge: spine.getPointAt(0.86), dead: V(-1.25, -1.62, 0.12) };
  return G;
}
function oldComputer(tex) {
  const G = new THREE.Group(), beige = std('#d8cba6', 0.55), dark = std('#2b2a26', 0.5);
  mesh(new RoundedBoxGeometry(3.1, 2.45, 0.5, 5, 0.14), beige, 0, 0.55, 0.45, G);
  mesh(new RoundedBoxGeometry(2.7, 2.1, 1.7, 5, 0.25), beige, 0, 0.55, -0.45, G);
  mesh(new RoundedBoxGeometry(2.6, 1.84, 0.1, 4, 0.05), dark, 0, 0.66, 0.68, G);
  const g = new THREE.PlaneGeometry(2.36, 1.62, 24, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 1.18, y = p.getY(i) / 0.81; p.setZ(i, 0.1 * (1 - 0.5 * (x * x + y * y))); }
  const s = mesh(g, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.66, 0.735, G); s.castShadow = s.receiveShadow = false;
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), dark, 1.25, -0.48, 0.71, G).rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(0.5, 0.05, 0.03), dark, -1.05, -0.48, 0.71, G);
  const { K, slot } = oldKeyboard(); K.position.set(0.05, -0.74, 1.7); K.rotation.x = 0.27; G.add(K);
  return { G, slot };
}
function keycap(char, color) {
  const g = new RoundedBoxGeometry(0.46, 0.34, 0.46, 3, 0.06), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.8); p.setZ(i, p.getZ(i) * 0.8); }
  g.computeVertexNormals();
  const m = mesh(g, std(color, 0.45));
  const t = paint(128, 128, (q, w) => { q.clearRect(0, 0, w, w); q.fillStyle = color === '#f4efe2' ? '#27201b' : '#fff'; q.font = `700 ${char.length > 1 ? 44 : 84}px ${MONO}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(char, w / 2, w / 2); });
  const l = mesh(new THREE.PlaneGeometry(0.34, 0.34), std('#fff', 0.5, 0, { map: t, transparent: true }), 0, 0.173, 0, m); l.rotation.x = -Math.PI / 2; l.castShadow = false;
  return m;
}
function floppy(color) {
  const G = new THREE.Group();
  mesh(new RoundedBoxGeometry(0.9, 0.92, 0.06, 2, 0.02), std(color, 0.45), 0, 0, 0, G);
  mesh(new THREE.BoxGeometry(0.48, 0.27, 0.075), mats.steel, 0.04, 0.32, 0, G);
  mesh(new THREE.BoxGeometry(0.66, 0.42, 0.068), std('#f7f1e0', 0.8), 0, -0.22, 0, G);
  for (const y of [-0.12, -0.22, -0.32]) mesh(new THREE.BoxGeometry(0.54, 0.012, 0.072), std('#7888c8', 0.8), 0, y, 0, G);
  return G;
}

/** A board on two ropes with the years of a layer. */
function sign(text) {
  const G = new THREE.Group(), L = 2.15;
  mesh(new RoundedBoxGeometry(L, 0.56, 0.09, 3, 0.04), std('#8a5a2e', 0.8), 0, 0, 0, G);
  const t = paint(768, 200, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff6dc'; g.font = `700 92px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2); });
  mesh(new THREE.PlaneGeometry(L, 0.56), std('#fff', 0.8, 0, { map: t, transparent: true }), 0, 0, 0.052, G).castShadow = false;
  for (const x of [-0.85, 0.85]) mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), std('#fffbe9', 0.8), x, 0.5, 0, G);
  return G;
}

export function createScene({ canvas, lite = false, words }) {
  const stage = createStage({ canvas, lite, shots: SHOTS, enter: ENTER, room: '#7d6a58', bounce: '#a8703c', reach: 7 }), { scene, sun, lamp, aim } = stage;
  sun.color.set('#fff0d8'); lamp.color.set('#ffbe78');
  scene.add(trench(lite));

  // ---------- the kitchen floor, broken open ----------
  const T = 0.92, tile = new RoundedBoxGeometry(T - 0.03, 0.1, T - 0.03, 2, 0.025), o = new THREE.Object3D(), c = new THREE.Color();
  const blue = new THREE.InstancedMesh(tile, std('#ffffff', 0.25), 400), fancy = new THREE.InstancedMesh(tile, std('#ffffff', 0.25, 0, { map: paint(256, 256, azulejo) }), 200);
  let a = 0, b = 0;
  const lay = (i, j) => { if ((i + j) % 2) { blue.setMatrixAt(a, o.matrix); blue.setColorAt(a++, c.setHSL(0.622, rnd(0.7, 0.82), rnd(0.32, 0.42))); } else fancy.setMatrixAt(b++, o.matrix); };
  for (let i = 0; i < 24; i++) for (let j = 0; j < 6; j++) {
    const x = (i - 11.5) * T, edge = j === 0 ? rnd() : 1;
    if (edge < 0.42) continue;
    o.position.set(x, 0.05, -j * T - 0.2); o.rotation.set(edge < 0.75 ? 0.3 : rnd(-0.01, 0.01), 0, edge < 0.75 ? rnd(-0.12, 0.12) : 0);
    if (edge < 0.75) { o.position.y = -0.02; o.position.z += 0.12; }
    o.updateMatrix(); lay(i, j);
  }
  for (let i = 0; i < 9; i++) { // tiles that fell in
    const x = rnd(-5, 5), y = -0.7 - rnd(0, 1.5);
    o.position.set(x, y, face(x, y) + 0.12); o.rotation.set(rnd(0.6, 1.7), rnd(-0.4, 0.4), rnd(-1, 1)); o.updateMatrix(); lay(i, i % 2);
  }
  blue.count = a; fancy.count = b;
  for (const m of [blue, fancy]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  mesh(new THREE.BoxGeometry(24, 0.3, 5.4), std('#b9ada0'), 0, -0.16, -2.95, scene);
  const back = mesh(new THREE.PlaneGeometry(60, 16), std('#2148b8', 0.35), 0, 6, -5.4, scene);
  const grout = paint(128, 128, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#a9b8ee'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, w); }, [48, 13]);
  back.material.map = grout;

  const log = screen(1024, 676);
  log.draw('log', (g, w, h) => paintTerminal(g, w, h, ['$ git log --oneline', '', ...COMMITS, '', '$ dig --down_'], { ink: '#eaf0ff', ground: '#121a44', size: 0.071 }));
  const lap = laptop(log.tex, 3); lap.position.set(0.75, 0.1, -1.7); lap.rotation.y = -0.1; scene.add(lap);
  // tools of the trade
  const tr = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0.75); sh.lineTo(0.3, 0); sh.lineTo(-0.3, 0); sh.closePath();
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), mats.steel, 0, 0, 0, tr);
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), mats.steel, 0, -0.15, 0.03, tr); mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.55, 12), std('#b4531f', 0.4), 0, -0.55, 0.03, tr);
  tr.rotation.set(-Math.PI / 2, 0, -0.7); tr.position.set(3.3, 0.14, -0.9); scene.add(tr);
  const pole = new THREE.Group();
  for (let i = 0; i < 48; i++) mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.5, 12), std(i % 2 ? '#f8f5ee' : '#cf2b18', 0.5), 0, 1.3 - i * 0.5, 0, pole);
  pole.position.set(4.15, 0, 0.95); scene.add(pole);
  for (const y of [-1.35, -6.5, -11.45, -16.7]) {
    const s = mesh(new THREE.CylinderGeometry(0.014, 0.014, 20, 6), std('#fffbe9', 0.8), 0, y, 0.95, scene); s.rotation.z = Math.PI / 2;
    for (const x of [-4.6, 5.2]) mesh(new THREE.CylinderGeometry(0.04, 0.02, 0.6, 8), std('#e0b25c', 0.7), x, y, 0.75, scene).rotation.x = -1.3;
  }

  // ---------- what was in the ground ----------
  const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), std('#ffffff', 0.95), lite ? 150 : 320);
  for (let i = 0; i < stones.count; i++) {
    let x, y; do { x = rnd(-9, 9); y = rnd(-23, -0.8); } while (LEVEL.some((l, k) => k && Math.hypot(x / 3.3, (y - l) / 1.9) < 1));
    o.position.set(x, y, face(x, y)); o.rotation.set(rnd(0, 6), rnd(0, 6), 0); o.scale.setScalar(rnd(0.35, 1.7)); o.updateMatrix();
    stones.setMatrixAt(i, o.matrix); stones.setColorAt(i, c.copy(LAYERS[layerAt(x, y)][1]).lerp(new THREE.Color('#e8dcc6'), rnd(0.1, 0.55)));
  }
  o.scale.setScalar(1);
  stones.castShadow = stones.receiveShadow = true; scene.add(stones);
  const CAPS = [['{', 2.9, -1.95], ['}', 3.35, -5.75], [';', -2.6, -6.4], ['esc', 2.7, -7.05], ['=>', -3.1, -11.3], ['/', 2.6, -11.9], ['tab', -2.4, -16.4], ['#', 3.1, -16.2], ['0', -3.3, -17.4], ['1', 2.9, -21.2]];
  CAPS.forEach(([ch, x, y], i) => { const k = keycap(ch, ['#f4efe2', '#d8321c', '#2148b8'][i % 3]); k.position.set(x, y, face(x, y) + 0.12); k.rotation.set(1.15 + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(-0.6, 0.6)); scene.add(k); });
  [['#22335f', -2.9, -9.9, 0.4], ['#c5361f', 3, -10.3, -0.5], ['#2b2b30', 2.8, -14.95, 0.3]].forEach(([col, x, y, r]) => { const f = floppy(col); f.position.set(x, y, face(x, y) + 0.1); f.rotation.set(-0.25, 0.15, r); scene.add(f); });

  const SIGNS = [[0.55, 1.62, 0.78], [1.35, 1.55, 0.78], [-1.5, 1.5, 0.78], [1.75, 2.1, 0.5]]; // x, height above the find, size
  words.years.forEach((text, i) => { const [x, y, size] = SIGNS[i], b = sign(text); b.position.set(x, LEVEL[i + 1] + y, 0.95); b.scale.setScalar(size); b.rotation.set(0, -0.05, i % 2 ? 0.03 : -0.03); scene.add(b); });

  const find = slab(); find.G.position.set(0, LEVEL[1], -0.12); scene.add(find.G);
  const tool = brush(); scene.add(tool);
  for (const [col, name, x, y, z, r] of [['#1f49bd', 'node_modules', -0.95, -0.98, -0.25, 0.03], ['#d5341d', 'app', 1.2, -0.92, -0.2, -0.05], ['#e6a51f', 'database', 0.1, -0.02, -0.3, 0.09], ['#f0ece2', 'queue', -0.35, 0.93, -0.35, -0.13]]) {
    const k = container(col, name); k.position.set(x, LEVEL[2] + y, z); k.rotation.set(0, -0.18 + r, r); scene.add(k);
    if (name === 'queue' || name === 'database') k.children.at(-1).material.color.set('#22335f');
  }
  const bones = fossil(); bones.position.set(-0.05, LEVEL[3], -0.42); bones.scale.setScalar(0.9); scene.add(bones);
  const term = screen(768, 528), { G: crt, slot } = oldComputer(term.tex); crt.position.set(0, LEVEL[4] + 0.25, -0.35); crt.rotation.set(-0.04, -0.1, 0.05); scene.add(crt);
  const ledge = mesh(new RoundedBoxGeometry(5.2, 1.2, 3.8, 4, 0.3), std('#4d4658', 1), 0, LEVEL[4] - 1.42, 0.75, scene);
  const phosphor = new THREE.PointLight('#5dff8c', 0, 7, 1.5); phosphor.position.set(-0.1, LEVEL[4] + 0.9, 2); scene.add(phosphor);

  const gold = goldKey(), SIZE = 0.41, home = V(0, 0, 0), up = V(0, 1, 0); scene.add(gold);
  crt.updateMatrixWorld(true);
  const facing = slot.getWorldQuaternion(new THREE.Quaternion()), turn = new THREE.Euler().setFromQuaternion(facing).toArray().slice(0, 3);
  up.applyQuaternion(facing); slot.getWorldPosition(home).addScaledVector(up, 0.095);
  const over = home.clone().addScaledVector(up, 0.75); // it lines up above the gap, then drops in
  const stops = [...KEY, { s: 3.78, at: over, turn, size: SIZE, out: 1.6, spin: 2 }, { s: 3.94, at: home, turn, size: SIZE }, { s: 9, at: home, turn, size: SIZE }];
  const dust = smoke(lite ? 14 : 24, '#d59a5c', 1.7, 1.1); scene.add(dust);
  let puff = -9, pressed = -9, now = 0, s = 0, lines = ['> hello, world', '', '> _'];
  const paintNow = () => term.draw(lines.join('\n'), (g, w, h) => paintTerminal(g, w, h, lines, { size: 0.082 }));
  paintNow();
  const touch = V(0, 0, 0);

  return {
    sway: stage.sway, info: stage.info, dispose: stage.dispose, warm: stage.warm,
    resize(w, h, ratio) { dust.material.uniforms.px.value = stage.resize(w, h, ratio); },
    show(at, time, moving = true) {
      s = at; now = time;
      const deep = S(0.2, 4, s);
      find.u.uAuto.value = S(0.35, 1.02, s) * 0.84;
      const sweep = S(0.45, 0.98, s), sw = Math.sin(sweep * 26) * 0.35;
      if (time - puff > 0.6) tool.position.set(mix(-1.9, 2.05, sweep), LEVEL[1] - 0.15 + sw, 0.35); else tool.position.copy(touch);
      tool.rotation.set(0.75, 0, -0.55 + (time - puff < 0.6 ? Math.sin(time * 22) * 0.2 : sw * 0.7));
      tool.visible = s > 0.1 && s < 2;
      const u = dust.material.uniforms;
      u.t.value = time * 3; u.at.value.copy(tool.position); u.amt.value = Math.max(clamp(1 - (time - puff) / 0.8) * (time - puff >= 0 ? 1 : 0), Math.sin(sweep * Math.PI) * 0.8) * 0.3; dust.visible = u.amt.value > 0.01;
      if (moving) crt.children[3].material.color.setScalar(0.96 + 0.04 * Math.sin(time * 31));
      moveKey(gold, stops, s);
      if (moving && s > 3.94) gold.position.addScaledVector(up, -0.045 * Math.sin(clamp((time - pressed) / 0.22) * Math.PI)); // it still works
      stage.frame(s);
      sun.intensity = 3.4 * mix(1, 0.62, deep);
      sun.target.position.set(0, aim.y, 0); sun.position.set(-7, aim.y + 6.5, 8);
      lamp.position.set(2.6, aim.y + 1.6, 3.6); lamp.intensity = 9 * S(0.3, 1, s);
      phosphor.intensity = 3.5 * S(3.2, 3.9, s);
      scene.environmentIntensity = 0.6 * mix(1, 0.75, deep);
      stage.render();
    },
    pick(x, y) {
      if (Math.abs(s - 1) < 0.35 && stage.ray(x, y).intersectObject(find.front)[0]) return 'slab';
      if (s > 3.6 && stage.ray(x, y).intersectObject(crt, true)[0]) return 'terminal';
      return null;
    },
    /** Sweep dust off the slab under this screen point. */
    rub(x, y) {
      const h = Math.abs(s - 1) < 0.35 && stage.ray(x, y).intersectObject(find.front)[0];
      if (!h) return false;
      find.rub(h.uv); touch.copy(h.point); touch.z += 0.25; puff = now;
      return true;
    },
    poke() {},
    print(text) { lines = text; pressed = now; paintNow(); },
    anchor(name) {
      const u = bones.userData, v = name === 'head' ? u.head.position : u[name];
      return stage.project(V(0, name === 'head' ? 0.35 : 0, 0).add(v).multiplyScalar(0.9).add(bones.position));
    },
  };
}
