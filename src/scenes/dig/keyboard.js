// The keyboard of the oldest computer: aged, dusty, and without its Enter key. The gold key falls into the gap.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvas as paint, mesh } from '../kitchen/props.js';
import { MONO } from '../shared/screens.js';

const U = 0.205, HIGH = 0.15, GAP = 0.012, WIDTH = 15 * U, DEPTH = 6.3 * U;
const one = (s) => [...s].map((c) => [c, 1]);
// each row: how far back it is (in keys), and its keys as [legend, width]
const ROWS = [
  [-2.65, Array.from({ length: 10 }, (_, i) => [`F${i + 1}`, 1.5])],
  [-1.35, [['ESC', 1], ...one('1234567890-='), ['BKSP', 2]]],
  [-0.35, [['TAB', 1.5], ...one('QWERTYUIOP[]'), ['\\', 1.5]]],
  [0.65, [['CTRL', 1.75], ...one("ASDFGHJKL;'"), [null, 2.25]]],
  [1.65, [['SHIFT', 2.25], ...one('ZXCVBNM,./'), ['SHIFT', 2.75]]],
  [2.65, [['CAPS', 1.5], ['ALT', 1.5], ['', 8], ['ALT', 2], ['DEL', 2]]],
];
const std = (color, roughness = 0.7, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
// its own noise, so the rest of the dig keeps its random numbers
const rand = (n) => { const x = Math.sin(n * 91.73 + 4.1) * 43758.5453; return x - Math.floor(x); };

export function oldKeyboard() {
  const K = new THREE.Group(), slot = new THREE.Object3D(), caps = [], tops = [], c = new THREE.Color();
  const beige = std('#cdbf97', 0.75), well = std('#2a241b', 0.95);
  const PX = 640, tw = Math.round(WIDTH * PX), th = Math.round(DEPTH * PX), at = (x, z) => [(x + WIDTH / 2) * PX, (z + DEPTH / 2) * PX];

  // ---------- the case: a tray with a raised rim ----------
  mesh(new RoundedBoxGeometry(WIDTH + 0.3, 0.2, DEPTH + 0.36, 4, 0.07), beige, 0, -0.1, 0, K);
  mesh(new THREE.BoxGeometry(WIDTH + 0.02, 0.01, DEPTH + 0.02), well, 0, 0.002, 0, K);
  for (const z of [-1, 1]) mesh(new RoundedBoxGeometry(WIDTH + 0.3, 0.12, 0.15, 3, 0.04), beige, 0, 0.02, z * (DEPTH / 2 + 0.095), K);
  for (const x of [-1, 1]) mesh(new RoundedBoxGeometry(0.13, 0.12, DEPTH + 0.3, 3, 0.04), beige, x * (WIDTH / 2 + 0.085), 0.02, 0, K);
  for (const x of [-1.2, 1.2]) mesh(new RoundedBoxGeometry(0.3, 0.42, 0.1, 2, 0.03), well, x, -0.32, -DEPTH / 2 + 0.05, K);
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.07, 0.02, 0.03), i ? std('#4a3a20') : std('#7dff9b', 0.4, 0, { emissive: '#3dff70', emissiveIntensity: 1.6 }), WIDTH / 2 - 0.12 - i * 0.14, 0.085, -DEPTH / 2 - 0.095, K);
  mesh(new THREE.BoxGeometry(0.46, 0.012, 0.075), std('#9a9384', 0.35, 0.8), -WIDTH / 2 + 0.24, 0.083, -DEPTH / 2 - 0.095, K);

  // ---------- the keys ----------
  const keys = [];
  ROWS.forEach(([row, list], r) => {
    let x = -WIDTH / 2;
    for (const [label, w] of list) {
      const wide = w * U, cx = x + wide / 2, z = row * U, n = keys.length;
      x += wide;
      if (label === null) { // the lost Enter: only the switch is left
        slot.position.set(cx, 0, z); K.add(slot);
        mesh(new THREE.BoxGeometry(0.12, 0.05, 0.12), std('#14110c', 0.6), cx, 0.03, z, K);
        mesh(new THREE.BoxGeometry(0.055, 0.05, 0.018), std('#a8552e', 0.6), cx, 0.07, z, K); mesh(new THREE.BoxGeometry(0.018, 0.05, 0.055), std('#a8552e', 0.6), cx, 0.07, z, K);
        continue;
      }
      const g = new RoundedBoxGeometry(wide - GAP, HIGH, U - GAP, 2, 0.022), p = g.attributes.position, half = wide / 2;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * 0.026 * Math.min(1, Math.abs(p.getX(i)) / (half * 0.7))); p.setZ(i, p.getZ(i) * 0.76 - 0.008); }
      g.computeVertexNormals();
      // old plastic yellows unevenly, and a few keys no longer sit straight
      const dark = r === 0 || (label.length !== 1 && label !== ''), age = rand(n);
      c.set(dark ? '#8a7c60' : '#dccfa8').lerp(new THREE.Color(dark ? '#6f5c3c' : '#c79f5a'), age * age * 0.6);
      g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, () => c.toArray()).flat(), 3));
      const lean = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((rand(n + 200) - 0.5) * 0.05, (rand(n + 300) - 0.5) * 0.05, (rand(n + 400) - 0.5) * 0.06)).setPosition(cx, 0.02 + HIGH / 2 - rand(n + 500) * 0.012 + (2.65 - row) * 0.004, z);
      const tx = wide - GAP - 0.075, tz = (U - GAP) * 0.76 - 0.028, top = new THREE.PlaneGeometry(tx, tz), uv = top.attributes.uv;
      for (let i = 0; i < uv.count; i++) { const [px, py] = at(cx + (uv.getX(i) - 0.5) * tx, z - (uv.getY(i) - 0.5) * tz); uv.setXY(i, px / tw, 1 - py / th); }
      top.rotateX(-Math.PI / 2).translate(0, HIGH / 2 + 0.0015, -0.008).applyMatrix4(lean);
      caps.push(g.applyMatrix4(lean)); tops.push(top);
      keys.push({ label, cx, z, tx, tz, dark });
    }
  });
  mesh(mergeGeometries(caps), std('#ffffff', 0.62, 0, { vertexColors: true }), 0, 0, 0, K);

  // One picture for all key tops: the dip in each key, the legends, wear and dust.
  const face = paint(tw, th, (g) => {
    g.clearRect(0, 0, tw, th);
    keys.forEach(({ label, cx, z, tx, tz, dark }, n) => {
      const [x, y] = at(cx, z), w = tx * PX, h = tz * PX, dip = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
      dip.addColorStop(0, 'rgba(60,40,10,.34)'); dip.addColorStop(0.55, 'rgba(60,40,10,.04)'); dip.addColorStop(1, 'rgba(255,248,220,.4)');
      g.fillStyle = dip; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.fill();
      g.fillStyle = dark ? '#f3ead0' : '#2c2417'; g.globalAlpha = 0.55 + rand(n + 60) * 0.45; // some legends are nearly rubbed off
      g.font = `700 ${label.length > 1 ? 29 : 60}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x, y + 3);
      g.globalAlpha = 1;
    });
    for (let i = 0; i < 9000; i++) { // dust, thicker towards the back and the sides
      const x = rand(i + 0.3), y = rand(i + 0.6), thick = Math.abs(x - 0.5) * 0.9 + (1 - y) * 0.6;
      if (rand(i + 0.9) > thick + 0.22) continue;
      g.fillStyle = `rgba(${rand(i) > 0.3 ? '226,196,150' : '120,84,48'},${0.2 + rand(i + 0.1) * 0.45})`;
      g.beginPath(); g.arc(x * tw, y * th, 1 + rand(i + 0.2) ** 3 * 7, 0, 7); g.fill();
    }
  });
  const print = mesh(mergeGeometries(tops), std('#ffffff', 0.85, 0, { map: face, transparent: true, polygonOffset: true, polygonOffsetFactor: -1 }), 0, 0, 0, K);
  print.castShadow = false;

  // Sand and grit from the dig, on the rim, between the keys and in a small heap in one corner.
  const grit = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.013, 0), std('#ffffff', 1), 420), o = new THREE.Object3D();
  for (let i = 0; i < grit.count; i++) {
    const heap = i < 230, r = Math.sqrt(rand(i + 1)) * 0.3, a = rand(i + 2.2) * 6.28;
    const rim = i % 2, x = heap ? -WIDTH / 2 + 0.08 + Math.cos(a) * r : (rand(i + 3) - 0.5) * WIDTH, z = heap ? -DEPTH / 2 - 0.04 + Math.sin(a) * r * 0.6 : rim ? (rand(i + 5) < 0.5 ? -1 : 1) * (DEPTH / 2 + 0.09) : ROWS[i % 6][0] * U + U / 2;
    o.position.set(x, heap ? 0.09 + (0.3 - r) * 0.28 * rand(i + 4) : rim ? 0.085 : 0.05, z); o.rotation.set(rand(i) * 6, rand(i + 7) * 6, 0); o.scale.setScalar(0.5 + rand(i + 8) * 1.1); o.updateMatrix();
    grit.setMatrixAt(i, o.matrix); grit.setColorAt(i, c.set('#e9cfa0').lerp(new THREE.Color('#a87a4c'), rand(i + 9)));
  }
  grit.castShadow = grit.receiveShadow = true; K.add(grit);
  return { K, slot };
}
