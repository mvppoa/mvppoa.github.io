// Everything in the kitchen that is not spaghetti. All of it is built in code: no model files.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 11;
export const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const V2 = (list) => list.map(([x, y]) => new THREE.Vector2(x, y));
const std = (color, roughness = 0.5, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const glazed = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, ...extra });

export const mats = {
  copper: std('#d9793f', 0.24, 1), steel: std('#dfe3e8', 0.22, 1), brass: std('#d9aa4c', 0.28, 1),
  iron: std('#17181c', 0.55, 0.4), enamel: std('#101116', 0.18, 0.1), white: glazed('#fbfaf6'),
};

export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
export function canvas(w, h, draw, repeat) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// ---------- room ----------
export function azulejo(g, w) {
  g.fillStyle = '#f7f7f2'; g.fillRect(0, 0, w, w);
  g.translate(w / 2, w / 2);
  const blue = '#1d3fae', pale = '#7d9be6';
  for (let i = 0; i < 4; i++) {
    g.save(); g.rotate((i * Math.PI) / 2);
    g.fillStyle = blue;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(w * 0.2, -w * 0.06, w * 0.2, -w * 0.34, 0, -w * 0.4);
    g.bezierCurveTo(-w * 0.2, -w * 0.34, -w * 0.2, -w * 0.06, 0, 0); g.fill();
    g.fillStyle = '#f7f7f2';
    g.beginPath(); g.ellipse(0, -w * 0.22, w * 0.045, w * 0.1, 0, 0, 7); g.fill();
    g.fillStyle = pale;
    g.beginPath(); g.arc(w / 2, -w / 2, w * 0.27, 0, 7); g.fill();
    g.fillStyle = '#f7f7f2';
    g.beginPath(); g.arc(w / 2, -w / 2, w * 0.19, 0, 7); g.fill();
    g.fillStyle = blue;
    g.beginPath(); g.arc(w / 2, -w / 2, w * 0.12, 0, 7); g.fill();
    g.restore();
  }
  g.fillStyle = '#e9b93c'; g.beginPath(); g.arc(0, 0, w * 0.055, 0, 7); g.fill();
}
/** One level of the kitchen: a tiled wall, a worktop and a rail. Only the lowest one has cupboards. */
export const LEVEL_HEIGHT = 0.62 * 12;
export function room(lite, lowest) {
  const G = new THREE.Group(), T = 0.62, x0 = -13.95, cols = 46, rows = 12, z = -2.95;
  const geo = new RoundedBoxGeometry(T - 0.03, T - 0.03, 0.12, lite ? 1 : 2, 0.035);
  const plain = new THREE.InstancedMesh(geo, glazed('#ffffff', { roughness: 0.22 }), cols * rows);
  const fancy = new THREE.InstancedMesh(geo, glazed('#ffffff', { map: canvas(256, 256, azulejo) }), cols);
  const o = new THREE.Object3D(), c = new THREE.Color();
  let p = 0, f = 0;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
    o.position.set(x0 + i * T, T / 2 + r * T, z + rnd(-0.008, 0.008));
    o.rotation.set(rnd(-0.022, 0.022), rnd(-0.022, 0.022), 0);
    o.updateMatrix();
    if (r === 0) fancy.setMatrixAt(f++, o.matrix);
    else {
      plain.setMatrixAt(p, o.matrix);
      plain.setColorAt(p++, c.setHSL(0.622 + rnd(-0.008, 0.008), rnd(0.72, 0.84), rnd(0.33, 0.43)));
    }
  }
  plain.count = p;
  plain.receiveShadow = fancy.receiveShadow = true;
  G.add(plain, fancy);
  mesh(new THREE.PlaneGeometry(50, LEVEL_HEIGHT), std('#d5d9ea', 0.9), 0, LEVEL_HEIGHT / 2, z - 0.03, G);

  const stone = canvas(1024, 1024, (g, w) => {
    g.fillStyle = '#f1efe9'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = ['#d9d4c8', '#c9cede', '#e8c9b8', '#b9bfcc', '#ffffff'][i % 5];
      const x = rnd(0, w), y = rnd(0, w), s = rnd(2, 11);
      g.beginPath();
      for (let k = 0; k < 5; k++) g.lineTo(x + s * Math.cos(k * 1.25 + i) * rnd(0.6, 1.2), y + s * Math.sin(k * 1.25 + i) * rnd(0.6, 1.2));
      g.fill();
    }
  }, [11, 1.6]);
  const top = mesh(new THREE.BoxGeometry(50, 0.3, 5.4), glazed('#ffffff', { map: stone, roughness: 0.4, clearcoat: 0.5 }), 0, -0.15, -0.3, G);
  top.castShadow = false;
  const front = mesh(new THREE.BoxGeometry(50, lowest ? 6 : 0.4, 5.1), std('#16307f', 0.6), 0, lowest ? -3.3 : -0.5, -0.3, G);
  front.castShadow = false;

  // rail with the pans that are not in use
  const rail = mesh(new THREE.CylinderGeometry(0.045, 0.045, 42, 12), mats.brass, 2, 4.05, z + 0.38, G);
  rail.rotation.z = Math.PI / 2;
  for (const [x, s] of [[-6.4, 0.62], [-5, 0.48], [4.6, 0.58], [6.2, 0.8], [8, 0.6]]) {
    const q = pan(x === 4.6 || x === -5 ? mats.steel : mats.copper);
    q.scale.setScalar(s);
    hang(q, x, 4.05 - 3.2 * s, z + 0.4);
    G.add(q);
  }
  return G;
}
export function hang(o, x, y, z) {
  o.position.set(x, y, z);
  o.quaternion.copy(HUNG);
}
export const HUNG = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2))
  .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)));

export function pan(body = mats.copper) {
  const G = new THREE.Group();
  mesh(new THREE.LatheGeometry(V2([[0, 0], [1.02, 0], [1.1, 0.015], [1.17, 0.06], [1.26, 0.2], [1.36, 0.42], [1.43, 0.47], [1.42, 0.49]]), 64), body, 0, 0, 0, G);
  mesh(new THREE.LatheGeometry(V2([[1.42, 0.49], [1.36, 0.47], [1.3, 0.4], [1.2, 0.2], [1.1, 0.09], [1, 0.06], [0.5, 0.055], [0, 0.055]]), 64), mats.steel, 0, 0, 0, G);
  const curve = new THREE.CatmullRomCurve3([[1.3, 0.36], [1.55, 0.5], [2.1, 0.66], [3.1, 0.74]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const h = mesh(new THREE.TubeGeometry(curve, 24, 0.075, 10), mats.iron, 0, 0, 0, G);
  h.scale.z = 1.7;
  mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 20), mats.iron, 3.16, 0.74, 0, G).rotation.x = Math.PI / 2;
  for (const z of [-0.07, 0.07]) mesh(new THREE.SphereGeometry(0.035, 8, 8), mats.brass, 1.5, 0.55, z, G);
  return G;
}

export function stove() {
  const G = new THREE.Group();
  mesh(new RoundedBoxGeometry(4.3, 0.14, 3.7, 3, 0.06), mats.enamel, 0, 0.05, 0, G);
  mesh(new THREE.CylinderGeometry(0.72, 0.8, 0.14, 40), mats.iron, 0, 0.18, 0, G);
  mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.1, 40), mats.brass, 0, 0.3, 0, G);
  mesh(new THREE.TorusGeometry(1.45, 0.05, 8, 48), mats.iron, 0, 0.42, 0, G).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.6;
    const b = mesh(new RoundedBoxGeometry(1, 0.1, 0.1, 2, 0.03), mats.iron, Math.cos(a) * 1.1, 0.46, Math.sin(a) * 1.1, G);
    b.rotation.y = -a;
    mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 10), mats.iron, Math.cos(a) * 1.45, 0.27, Math.sin(a) * 1.45, G);
  }
  for (const x of [-1.5, -0.9, 0.9, 1.5]) {
    const k = mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.14, 24), mats.brass, x, 0.19, 1.6, G);
    mesh(new THREE.BoxGeometry(0.04, 0.05, 0.2), mats.iron, 0, 0.08, 0, k);
  }
  return G;
}

export function board(x) {
  const wood = canvas(1024, 512, (g, w, h) => {
    g.fillStyle = '#c98d53'; g.fillRect(0, 0, w, h);
    for (let p = 0; p < 5; p++) {
      g.fillStyle = ['#c98a50', '#d29a60', '#bd7d45', '#cf9459', '#c4854b'][p];
      g.fillRect(0, (p * h) / 5, w, h / 5);
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = `rgba(110,58,22,${rnd(0.05, 0.22)})`; g.lineWidth = rnd(0.6, 2.4);
        const y = ((p + rnd(0.03, 0.97)) * h) / 5, a = rnd(-5, 5);
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + a, w * 0.6, y - a, w, y + a * 0.4); g.stroke();
      }
      g.fillStyle = 'rgba(80,40,14,.5)'; g.fillRect(0, (p * h) / 5, w, 1.5);
    }
  });
  const G = new THREE.Group();
  mesh(new RoundedBoxGeometry(5.1, 0.2, 3.5, 4, 0.09), std('#ffffff', 0.55, 0, { map: wood }), x, 0.12, 0, G);
  // knife
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(1.7, 0); s.quadraticCurveTo(1.45, -0.36, 0.9, -0.38); s.lineTo(0, -0.38);
  const k = new THREE.Group();
  mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }), mats.steel, 0, 0, 0, k);
  mesh(new RoundedBoxGeometry(1.05, 0.2, 0.11, 3, 0.05), std('#1b1d24', 0.4), -0.5, -0.12, 0.01, k);
  k.rotation.set(-Math.PI / 2, 0, 1.45); k.position.set(x + 3.25, 0.03, 0.9);
  G.add(k);
  return G;
}

// ---------- ingredients ----------
const leafGeo = (() => {
  const g = new THREE.PlaneGeometry(1, 1, 6, 12), p = g.attributes.position, col = [];
  const a = new THREE.Color('#2f8f35'), b = new THREE.Color('#a5d468'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + 0.5, w = 0.25 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.8) + 0.008;
    p.setXYZ(i, u * w, 0.15 * Math.sin(v * 2.9) + Math.abs(u) * 0.06 - u * u * 0.05 + 0.012 * Math.sin(v * 34) * Math.abs(u), (v - 0.5) * 0.85);
    c.lerpColors(a, b, Math.max(0, 1 - Math.abs(u) * 4) * 0.8 + 0.12 * Math.max(0, Math.sin(v * 34 + Math.abs(u) * 4)));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
})();
export const leafMat = () => std('#ffffff', 0.42, 0, { vertexColors: true, side: THREE.DoubleSide });
export const leaf = (mat) => mesh(leafGeo, mat);

const tomatoGeo = (() => {
  const g = new THREE.SphereGeometry(0.27, 32, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 0.27, r = Math.hypot(p.getX(i), p.getZ(i)) / 0.27;
    if (y > 0) p.setY(i, p.getY(i) - 0.07 * Math.exp(-r * r * 9));
  }
  g.scale(1, 0.92, 1); g.computeVertexNormals();
  return g;
})();
export const tomatoMat = () => glazed('#e0230f', { roughness: 0.35 });
export const stemMat = () => std('#3c8a2c', 0.6);
export function tomato(mat, green) {
  const m = mesh(tomatoGeo, mat);
  for (let i = 0; i < 5; i++) {
    const s = mesh(new THREE.ConeGeometry(0.035, 0.19, 5), green, 0, 0, 0, m), a = i * 1.257;
    s.position.set(Math.cos(a) * 0.09, 0.225, Math.sin(a) * 0.09);
    s.rotation.set(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); s.scale.z = 0.5;
  }
  mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.12, 6), green, 0, 0.27, 0, m);
  return m;
}
export function garlic(s = 1) {
  const g = new THREE.SphereGeometry(0.4, 60, 32), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) / 0.4, z = p.getZ(i), a = Math.atan2(z, x);
    const ridge = 1 - 0.13 * Math.pow(Math.abs(Math.cos(a * 4)), 6) * (1 - y * y);
    const neck = y > 0.55 ? 1 - (y - 0.55) * 1.15 : 1;
    p.setXYZ(i, x * ridge * neck, 0.4 * (y * 0.8 + (y > 0.6 ? Math.pow((y - 0.6) * 2.5, 2) * 0.5 : 0)), z * ridge * neck);
  }
  g.computeVertexNormals();
  const G = new THREE.Group();
  mesh(g, std('#f4ebe2', 0.55), 0, 0.3, 0, G);
  mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.36, 10), std('#e3d3bd', 0.8), 0, 0.88, 0, G);
  G.scale.setScalar(s);
  return G;
}
export function chilli() {
  const G = new THREE.Group(), red = glazed('#d31408');
  const c = new THREE.CatmullRomCurve3([[-0.6, 0, 0], [-0.2, 0, 0.1], [0.25, 0, 0.06], [0.65, 0, -0.2]].map((v) => new THREE.Vector3(...v)));
  const g = new THREE.TubeGeometry(c, 40, 0.12, 14), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / 15) / 40, r = Math.min(1, 0.55 + t * 5) * Math.sqrt(1.0001 - t * t);
    c.getPointAt(t, q); v.fromBufferAttribute(p, i).sub(q).multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  mesh(g, red, 0, 0, 0, G);
  const st = mesh(new THREE.CylinderGeometry(0.03, 0.075, 0.3, 8), stemMat(), -0.7, 0.02, -0.03, G);
  st.rotation.z = 1.4;
  return G;
}
export const ring = (mat) => { const m = mesh(new THREE.TorusGeometry(0.085, 0.03, 8, 18), mat); return m; };
export function parmesan() {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(1.15, 0.36); s.quadraticCurveTo(1.32, 0, 1.15, -0.36); s.closePath();
  const G = new THREE.Group(), o = { depth: 0.5, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 };
  const m = mesh(new THREE.ExtrudeGeometry(s, o), std('#f3dc9a', 0.8), 0, 0.02, 0, G);
  m.rotation.x = -Math.PI / 2;
  const r = new THREE.Shape();
  r.moveTo(1.17, 0.37); r.quadraticCurveTo(1.35, 0, 1.17, -0.37); r.lineTo(1.23, -0.38); r.quadraticCurveTo(1.42, 0, 1.23, 0.38);
  mesh(new THREE.ExtrudeGeometry(r, o), std('#c8913c', 0.5), 0, 0.02, 0, G).rotation.x = -Math.PI / 2;
  return G;
}
const shaveGeo = (() => {
  const g = new THREE.PlaneGeometry(0.42, 0.2, 10, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * 0.9, 1.6 * x * x + 0.03 * Math.sin(x * 14), p.getY(i) + 0.03 * Math.sin(x * 20)); }
  g.computeVertexNormals();
  return g;
})();
const shaveMat = std('#fbeec0', 0.7, 0, { side: THREE.DoubleSide });
export const shaving = () => mesh(shaveGeo, shaveMat);

// ---------- the pass ----------
const plateMat = () => glazed('#ffffff', {
  map: canvas(2048, 512, (g, w, h) => {
    g.fillStyle = '#fdfcf8'; g.fillRect(0, 0, w, h);
    // the glaze pattern sits on the part of the lathe profile that forms the rim
    const y = h * 0.42, n = 26, s = w / n;
    g.fillStyle = '#1d3fae';
    g.fillRect(0, h * 0.302, w, 7); g.fillRect(0, h * 0.545, w, 5);
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * s;
      g.fillStyle = '#1d3fae';
      for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * s * 0.17, y, s * 0.1, h * 0.085, d * 0.6, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(x, y, s * 0.075, h * 0.1, 0, 0, 7); g.fill();
      g.fillStyle = '#7d9be6'; g.beginPath(); g.arc(x + s / 2, y, s * 0.09, 0, 7); g.fill();
    }
  }),
});
let sharedPlate;
export function plate() {
  sharedPlate ??= plateMat();
  return mesh(new THREE.LatheGeometry(V2([[0, 0.02], [1.15, 0.02], [1.75, 0.2], [1.93, 0.29], [1.95, 0.31], [1.93, 0.33], [1.72, 0.28], [1.42, 0.2], [1.28, 0.13], [1.12, 0.09], [0.6, 0.08], [0, 0.08]]), 96), sharedPlate);
}
export function cloth() {
  const g = new THREE.PlaneGeometry(4.9, 4.4, 60, 50), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), e = Math.max(Math.abs(x) / 2.45, Math.abs(y) / 2.2);
    p.setZ(i, 0.02 + 0.05 * Math.max(0, e - 0.75) * 4 * (0.5 + 0.5 * Math.sin(x * 3.1 + y * 2.3)));
  }
  g.computeVertexNormals();
  const m = mesh(g, std('#ffffff', 0.95, 0, { map: canvas(512, 512, (c, w) => {
    c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, w, w); c.fillStyle = '#d8321c';
    for (const q of [28, 44, 440 + 16, 440 + 32]) { c.globalAlpha = 0.85; c.fillRect(q, 0, 8, w); c.fillRect(0, q, w, 8); }
  }) }));
  m.rotation.set(-Math.PI / 2, 0, 0.12);
  return m;
}
export function fork() {
  const G = new THREE.Group(), tube = (pts, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 20, r, 8), mats.steel, 0, 0, 0, G);
  tube([[0, 0.05, 1.5], [0, 0.07, 0.6], [0, 0.12, -0.2], [0, 0.08, -0.5]], 0.05).scale.x = 1.5;
  for (const x of [-0.15, -0.05, 0.05, 0.15]) tube([[x * 0.4, 0.08, -0.45], [x, 0.05, -0.65], [x, 0.05, -0.9], [x, 0.12, -1.3]], 0.026);
  return G;
}
export function shelfGoods(basil) {
  const G = new THREE.Group();
  const oil = new THREE.LatheGeometry(V2([[0, 0], [0.36, 0], [0.4, 0.06], [0.4, 1.15], [0.34, 1.35], [0.13, 1.6], [0.12, 2.05], [0.16, 2.08], [0.16, 2.16], [0, 2.16]]), 40);
  mesh(oil, glazed('#8d9a1c', { transparent: true, opacity: 0.82, roughness: 0.1 }), -4.1, 0, -2.2, G);
  mesh(new THREE.CylinderGeometry(0.405, 0.405, 0.55, 40, 1, true), std('#fbf8f1', 0.8), -4.1, 0.65, -2.2, G);
  mesh(new THREE.LatheGeometry(V2([[0, 0], [0.32, 0], [0.34, 0.1], [0.22, 0.5], [0.2, 0.9], [0.3, 1.15], [0.3, 1.25], [0.2, 1.35], [0.27, 1.6], [0.12, 1.82], [0, 1.85]]), 32), std('#7a3b1d', 0.4), -5, 0, -2.3, G);
  if (!basil) return G;
  // basil in a pot
  mesh(new THREE.LatheGeometry(V2([[0, 0], [0.42, 0], [0.56, 0.75], [0.6, 0.75], [0.6, 0.9], [0.52, 0.9], [0.5, 0.78], [0, 0.78]]), 32), std('#d8562c', 0.8), 3.7, 0, -1.9, G);
  const green = leafMat();
  for (let i = 0; i < 46; i++) {
    const l = leaf(green), a = i * 2.4, r = 0.1 + 0.55 * Math.sqrt(i / 46);
    l.position.set(3.7 + Math.cos(a) * r, 1.75 - r * 0.9 + rnd(-0.12, 0.12), -1.9 + Math.sin(a) * r);
    l.rotation.set(rnd(0.1, 0.5), -a + Math.PI / 2, 0, 'YXZ'); l.scale.setScalar(rnd(0.7, 1.05));
    G.add(l);
  }
  return G;
}

// ---------- heat ----------
export function flame() {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.68, 0.42, 120, 8, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, on: { value: 1 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform float t, on;
      void main(){ float n = 30., c = floor(v.x * n), f = abs(fract(v.x * n) - .5) * 2.;
        float h = (.72 + .16 * sin(t * 9. + c * 2.4) + .12 * sin(t * 17. + c * 5.1)) * on;
        float a = smoothstep(0., .25, h * (1. - pow(f, 1.8)) - v.y);
        vec3 col = mix(vec3(.10, .25, 1.), vec3(.45, .85, 1.), smoothstep(.0, .5, v.y));
        col = mix(col, vec3(1., .55, .12), smoothstep(.45, .85, v.y));
        gl_FragColor = vec4(col * 1.3, a * .92); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include'),
  }));
  m.position.y = 0.42;
  return m;
}
export function smoke(count, color, size, rise) {
  const g = new THREE.BufferGeometry(), a = [];
  for (let i = 0; i < count; i++) a.push(rnd(), rnd(), i / count);
  g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, amt: { value: 0 }, at: { value: new THREE.Vector3() }, col: { value: new THREE.Color(color) }, px: { value: 1 }, size: { value: size }, rise: { value: rise } },
    vertexShader: `uniform float t, px, size, rise; uniform vec3 at; varying float l, r;
      void main(){ l = fract(position.z + t * .13); r = position.x * 6.28;
        vec3 p = at + vec3(cos(r) * .8 * position.y + .35 * sin(l * 5. + r) * l, l * rise, sin(r) * .8 * position.y);
        vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m;
        gl_PointSize = min(size * (.35 + l) * px / -m.z, 480.); }`,
    fragmentShader: `uniform float amt; uniform vec3 col; varying float l, r;
      void main(){ vec2 q = gl_PointCoord - .5; float a = atan(q.y, q.x) + r;
        float d = length(q) * (2. + .3 * sin(a * 3. + l * 4.) + .16 * sin(a * 5. - l * 7.));
        gl_FragColor = vec4(col, amt * smoothstep(1., .0, d) * smoothstep(0., .15, l) * smoothstep(1., .45, l));
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 5;
  return m;
}
