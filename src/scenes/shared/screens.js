// Screens with real text on them: the code display, the laptop and the terminal glass.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mats, mesh } from '../kitchen/props.js';

const MONO = '"JetBrains Mono Variable", ui-monospace, Menlo, Consolas, monospace';
const INK = { word: '#ff9d7a', text: '#ffe08a', name: '#8fc7ff', note: '#8b98c9', rest: '#eef1ff' };
const TOKENS = /(\/\/.*$|"[^"]*"|\b(?:async|await|function|const|try|catch|return|import|from|commit|float|vec3)\b|\b[a-zA-Z_]+(?=\())/g;

/** A canvas texture that is redrawn only when its content changes. */
export function screen(w, h) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let shown = '';
  return {
    tex,
    draw(key, paint) { if (key === shown) return; shown = key; g.save(); paint(g, w, h); g.restore(); tex.needsUpdate = true; },
  };
}
export function paintCode(g, w, h, { file, lines, active = -1, state = 'idle', status = '' }) {
  const bar = { idle: '#2c3f8f', run: '#2c3f8f', fail: '#c42a16', pass: '#1f7a45' }[state];
  g.fillStyle = '#10183d'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b2656'; g.fillRect(0, 0, w, h * 0.095);
  g.textBaseline = 'middle';
  g.font = `500 ${h * 0.043}px ${MONO}`; g.fillStyle = '#c6d0f7'; g.fillText(file, w * 0.035, h * 0.05);
  const top = h * 0.145, step = (h * 0.74) / Math.max(lines.length, 9), size = Math.min(step * 0.66, w * 0.036);
  g.font = `500 ${size}px ${MONO}`;
  const cw = g.measureText('m').width;
  lines.forEach((line, i) => {
    const y = top + (i + 0.5) * step;
    if (i === active) { g.fillStyle = state === 'fail' ? '#6e1d1c' : state === 'pass' ? '#1c5a3a' : '#2b3b85'; g.fillRect(0, y - step / 2, w, step); }
    g.fillStyle = '#5a68a5'; g.fillText(String(i + 1).padStart(2), w * 0.02, y);
    let x = w * 0.02 + cw * 3.4;
    for (const part of line.split(TOKENS)) {
      if (!part) continue;
      g.fillStyle = part.startsWith('//') ? INK.note : part[0] === '"' ? INK.text : /^(async|await|function|const|try|catch|return|import|from|commit|float|vec3)$/.test(part) ? INK.word : /^[a-zA-Z_]+$/.test(part) && line.includes(part + '(') ? INK.name : INK.rest;
      g.fillText(part, x, y); x += cw * part.length;
    }
  });
  g.fillStyle = bar; g.fillRect(0, h * 0.915, w, h * 0.085);
  g.fillStyle = '#fff'; g.font = `700 ${h * 0.046}px ${MONO}`; g.fillText(status, w * 0.035, h * 0.96);
}
const glass = (tex) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
export function wallScreen(tex, w, h) {
  const G = new THREE.Group();
  mesh(new RoundedBoxGeometry(w + 0.18, h + 0.18, 0.16, 3, 0.06), mats.enamel, 0, 0, 0, G);
  const s = mesh(new THREE.PlaneGeometry(w, h), glass(tex), 0, 0, 0.085, G);
  s.castShadow = s.receiveShadow = false;
  return G;
}
export function laptop(tex, w = 2.5, lean = 0.26) {
  const G = new THREE.Group(), d = w * 0.66, alu = new THREE.MeshStandardMaterial({ color: '#c9cdd6', roughness: 0.35, metalness: 0.9 });
  mesh(new RoundedBoxGeometry(w, 0.07, d, 3, 0.03), alu, 0, 0.045, 0, G);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(w * 0.058, 0.02, w * 0.058, 1, 0.008), mats.iron, 65), o = new THREE.Object3D();
  for (let i = 0; i < 65; i++) { o.position.set((i % 13 - 6) * w * 0.069, 0.088, (Math.floor(i / 13) - 3.1) * w * 0.069); o.updateMatrix(); keys.setMatrixAt(i, o.matrix); }
  G.add(keys);
  mesh(new RoundedBoxGeometry(w * 0.34, 0.012, d * 0.27, 1, 0.005), new THREE.MeshStandardMaterial({ color: '#b3b8c4', roughness: 0.3, metalness: 0.8 }), 0, 0.082, d * 0.3, G);
  const lid = new THREE.Group();
  lid.position.set(0, 0.07, -d / 2); lid.rotation.x = -lean;
  mesh(new RoundedBoxGeometry(w, d, 0.05, 3, 0.02), alu, 0, d / 2, -0.03, lid);
  const s = mesh(new THREE.PlaneGeometry(w * 0.94, d * 0.92), glass(tex), 0, d / 2, 0.0, lid);
  s.castShadow = s.receiveShadow = false;
  G.add(lid);
  return G;
}
export function paintTerminal(g, w, h, lines, { ink = '#7dffa0', ground = '#07180d', size = 0.066 } = {}) {
  g.fillStyle = ground; g.fillRect(0, 0, w, h);
  g.font = `500 ${h * size}px ${MONO}`; g.textBaseline = 'top'; g.fillStyle = ink; g.shadowColor = ink; g.shadowBlur = h * 0.014;
  const step = h * size * 1.32, max = Math.floor((h * 0.86) / step);
  lines.slice(-max).forEach((l, i) => g.fillText(l, w * 0.06, h * 0.07 + i * step));
  g.shadowBlur = 0; g.fillStyle = 'rgba(0,0,0,.16)';
  for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
}
export { MONO };
