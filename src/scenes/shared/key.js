// The gold Enter key: the one object that travels through all three scenes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvas as paint, mesh } from '../kitchen/props.js';
import { mix, S } from './stage.js';
import { MONO } from './screens.js';

export function goldKey() {
  const G = new THREE.Group(), g = new RoundedBoxGeometry(1.08, 0.34, 0.5, 4, 0.07), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.9); p.setZ(i, p.getZ(i) * 0.8); }
  g.computeVertexNormals();
  mesh(g, new THREE.MeshStandardMaterial({ color: '#f4b82e', roughness: 0.4, emissive: '#f4a41e', emissiveIntensity: 0.18 }), 0, 0, 0, G);
  const t = paint(256, 110, (q, w, h) => { q.clearRect(0, 0, w, h); q.fillStyle = '#1c1f2b'; q.font = `700 62px ${MONO}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('enter', w / 2, h / 2); });
  const l = mesh(new THREE.PlaneGeometry(0.86, 0.37), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6 }), 0, 0.174, 0, G);
  l.rotation.x = -Math.PI / 2; l.castShadow = false;
  return G;
}

/**
 * Put the key where it is at story moment s. A stop is { s, at, turn, size, up, out, spin }: it rests at `at`
 * from moment s, and on its way there it can hop up, swing out towards the viewer, and tumble.
 */
export function moveKey(key, stops, s) {
  let i = 0;
  while (i < stops.length - 2 && s > stops[i + 1].s) i++;
  const a = stops[i], b = stops[i + 1], k = S(a.s, b.s, s), arc = Math.sin(k * Math.PI), ra = a.turn ?? [0, 0, 0], rb = b.turn ?? [0, 0, 0];
  key.position.lerpVectors(a.at, b.at, k);
  key.position.y += arc * (b.up ?? 0); key.position.z += arc * (b.out ?? 0);
  key.rotation.set(mix(ra[0], rb[0], k) + (b.spin ?? 0) * k * Math.PI * 2, mix(ra[1], rb[1], k), mix(ra[2], rb[2], k) + arc * (b.spin ?? 0) * 0.5);
  key.scale.setScalar(mix(a.size ?? 1, b.size ?? 1, k));
}

/** The dark opening the key falls through. The page opens the next scene out of it. */
export function hole(at) {
  const t = paint(128, 128, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = '#0b0d18'; g.beginPath(); g.roundRect(2, 2, w - 4, w - 4, 22); g.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
  m.rotation.x = -Math.PI / 2; m.position.copy(at); m.visible = false;
  return { m, open(k) { m.visible = k > 0.001; m.scale.setScalar(Math.max(k, 0.001)); } };
}
