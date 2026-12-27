// What every scene needs: renderer, light, shadows, and a camera that moves between shots.
// A shot is { from, to, wide, tall, fit }: wide pushes the subject right on wide screens
// to leave room for text, tall pushes it up on phones, fit is how much room it needs
// (fitTall when a phone needs more). arc is a detour on the way there, to clear tall things.
import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const S = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mix = (a, b, k) => a + (b - a) * k;

export function createStage({ canvas, lite, shots, enter, leave, room = '#8a8fa0', bounce = '#e9e4da', reach = 6.5 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = import.meta.env.DEV; // asking for errors makes the page wait for every shader
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(33, 1, 0.5, 60);

  // soft boxes that only reflections see
  const env = new THREE.Scene();
  env.background = new THREE.Color(room);
  const glow = (color, power, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  glow('#ffffff', 9, 5, 6, -8, 6, 5); glow('#fff1dc', 4, 8, 3, 3, 9, 2); glow('#ffd2a8', 2, 4, 5, 9, 3, 4);
  glow(bounce, 0.9, 30, 30, 0, -5, 0); glow('#dfe8ff', 2.5, 1.2, 6, 4, 4, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.03).texture;
  pmrem.dispose();

  const sun = new THREE.DirectionalLight('#fff3df', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach * 0.92, bottom: -reach * 0.8, near: 1, far: 28 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
  const lamp = new THREE.PointLight('#ffd3a0', 0, 16, 1.6);
  scene.add(sun, sun.target, lamp);

  // enter is where the camera comes from (s = -1), leave where it goes after the last chapter
  const path = [enter ?? shots[0], ...shots, leave ?? shots.at(-1)];
  const eye = V(0, 0, 0), aim = V(0, 0, 0), tmp = V(0, 0, 0), edge = V(0, 0, 0), sway = { x: 0, y: 0, cover: [] }, ray = new THREE.Raycaster();
  let W = 1, H = 1, aspect = 1, dpr = 1;
  return {
    renderer, scene, camera, sun, lamp, sway, aim,
    /** Point the camera for story moment s. `ease` can change how it travels between two shots. */
    frame(s, ease = (i, f) => S(0, 1, f)) {
      const i = Math.min(shots.length - 1, Math.max(-1, Math.floor(s))), a = path[i + 1], b = path[i + 2], k = i === shots.length - 1 ? S(0, 0.34, s - i) : clamp(ease(i, s - i)); // off to the exit first, then hold still while it opens
      eye.lerpVectors(a.from, b.from, k); aim.lerpVectors(a.to, b.to, k);
      const tall = aspect < 1.05, need = (q) => (tall && q.fitTall) || q.fit, space = tall ? Math.min(aspect * 1.55, 0.82) : aspect * 0.78;
      // on a small phone the slip may cover most of the screen: move the subject up and back until it shows
      const { cover } = sway, over = tall ? mix(Math.max(0, (cover[i] ?? 0) - 0.55), Math.max(0, (cover[i + 1] ?? 0) - 0.55), k) : 0;
      const far = Math.max(tall ? 0.86 : 0.82, mix(need(a), need(b), k) / Math.min(1.5, space)) * (1 + over);
      eye.sub(aim).multiplyScalar(far).add(aim);
      if (b.arc) eye.addScaledVector(b.arc, Math.sin(k * Math.PI));
      eye.x += sway.x * 0.5; eye.y -= sway.y * 0.3;
      camera.position.copy(eye); camera.lookAt(aim);
      camera.setViewOffset(W, H, tall ? 0 : -W * mix(a.wide, b.wide, k), tall ? H * (mix(a.tall, b.tall, k) + over * 0.5) : 0, W, H);
    },
    render: () => renderer.render(scene, camera),
    /** Prepare all shaders without holding up the page. */
    warm: () => renderer.compileAsync(scene, camera),
    resize(w, h, ratio = dpr) {
      W = w; H = h; dpr = ratio; aspect = w / h;
      camera.aspect = aspect; camera.updateProjectionMatrix();
      renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
      return h * ratio;
    },
    project(v) { tmp.copy(v).project(camera); return { x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H }; },
    /** Where a square opening of this size is on the screen, for the page to open the next scene from. */
    spot(at, size) { const a = this.project(at), b = this.project(edge.copy(at).setX(at.x + size / 2)); return { ...a, r: Math.abs(b.x - a.x) }; },
    ray(x, y) { ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, camera); return ray; },
    info: () => ({ ...renderer.info.render, dpr }),
    dispose() { scene.traverse((o) => { o.geometry?.dispose(); [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); }); }); scene.environment.dispose(); renderer.dispose(); },
  };
}
