// Spaghetti that lives on the GPU. Every strand is one instance of a thin tube.
// The vertex shader knows four shapes for it (tossed, dry, in the pan, plated)
// and blends between any two, so scrolling only changes a few uniforms.
import * as THREE from 'three';

export const SHAPE = { air: 0, dry: 1, pan: 2, nest: 3 };

const HEAD = /* glsl */`
attribute vec4 aSeed;
uniform vec3 uBase[4];
uniform float uFrom, uTo, uK, uLift, uTime, uGirth;
varying float vLow, vRand, vAlong;
vec3 nP, nN;

vec3 shape(float id, float t) {
  float a = aSeed.x * 6.28318, r = sqrt(aSeed.y);
  if (id < 0.5) {                       // a wave thrown out of the pan
    float u = aSeed.z * 0.5 + t * 0.5 + 0.015 * sin(uTime * 0.9 + a);
    float phi = mix(0.0, 2.75, u);
    float curl = 0.09 + 0.27 * aSeed.w;
    float w = a + t * 7.0 + uTime * 0.25;
    return uBase[0] + vec3(1.0 * cos(phi) + curl * cos(w), 0.2 + 2.0 * sin(phi) + curl * sin(w),
      (aSeed.y - 0.5) * 0.95 + 0.16 * sin(t * 5.0 + a * 2.0));
  }
  if (id < 1.5)                         // a dry bundle on the board
    return uBase[1] + vec3((t - 0.5) * 3.0 + (aSeed.z - 0.5) * 0.1, 0.24 * r * sin(a), 0.3 * r * cos(a));
  if (id < 2.5) {                       // loose loops in the pan
    float w = a + t * 5.2, R = 0.32 + 0.6 * aSeed.y;
    R *= 0.88 + 0.12 * sin(3.0 * w + a);
    vec2 c = 0.2 * vec2(cos(aSeed.z * 6.28), sin(aSeed.z * 6.28));
    return uBase[2] + vec3(c.x + R * cos(w), 0.1 + 0.34 * aSeed.w * (1.15 - R) + 0.05 * sin(w * 2.0 + a), c.y + R * sin(w));
  }
  float w = a + t * 7.4, q = aSeed.y;   // a fork-twirled nest
  float R = 0.14 + 0.82 * q + 0.07 * sin(w * 2.0 + a * 3.0);
  float dome = 0.95 * (1.0 - q * q * 0.86);
  return uBase[3] + vec3(R * cos(w), 0.05 + dome * (0.18 + 0.82 * aSeed.w) + 0.07 * sin(w + a * 2.0), R * sin(w));
}
vec3 path(float t) {
  float k = smoothstep(aSeed.z * 0.3, 0.7 + aSeed.z * 0.3, uK);
  vec3 p = mix(shape(uFrom, t), shape(uTo, t), k);
  p.y += sin(k * 3.14159) * uLift * (0.75 + 0.5 * aSeed.w);
  return p;
}
void noodle() {
  float t = position.x;
  nP = path(t);
  vec3 T = normalize(path(t + 0.012) - nP);
  vec3 N = normalize(cross(T, vec3(0.13, 0.97, 0.21)));
  nN = N * cos(position.y) + cross(T, N) * sin(position.y);
  vLow = nP.y - mix(uBase[int(uFrom)].y, uBase[int(uTo)].y, uK);
  vRand = aSeed.z; vAlong = t;
  nP += nN * uGirth * position.z;
}
#include <common>`;

export function makeNoodles({ strands, segments, sides, bases }) {
  const pos = [], idx = [];
  for (let i = 0; i <= segments; i++)
    for (let j = 0; j < sides; j++)
      pos.push(i / segments, (j / sides) * Math.PI * 2, i === 0 || i === segments ? 0 : 1);
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + ((j + 1) % sides), c = a + sides, d = b + sides;
      idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const seed = new Float32Array(strands * 4);
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < seed.length; i++) seed[i] = rnd();
  g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4));
  g.instanceCount = strands;

  const u = {
    uBase: { value: bases }, uFrom: { value: 1 }, uTo: { value: 2 }, uK: { value: 0 },
    uLift: { value: 0 }, uTime: { value: 0 }, uGirth: { value: 0.036 },
    uSauce: { value: 0 }, uChar: { value: 0 },
  };
  const patch = (lit) => (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', HEAD)
      .replace('#include <beginnormal_vertex>', lit ? 'noodle(); vec3 objectNormal = nN;' : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', `${lit ? '' : 'noodle();'} vec3 transformed = nP;`);
    if (!lit) return;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', 'uniform float uSauce, uChar; varying float vLow, vRand, vAlong;\n#include <common>')
      .replace('#include <color_fragment>', `
        float patchy = 0.5 + 0.5 * sin(vAlong * 23.0 + vRand * 40.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.17, 0.035), uSauce * (0.35 + 0.5 * patchy * vRand));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.009, 0.008), smoothstep(0.0, 0.5, uChar * 1.45 - 0.45 * patchy));
        diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.0, 0.5, vLow));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.28, uSauce), 0.95, uChar);');
  };
  const mat = new THREE.MeshStandardMaterial({ color: '#f3c14f', roughness: 0.5 });
  mat.onBeforeCompile = patch(true);
  const mesh = new THREE.Mesh(g, mat);
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial();
  mesh.customDepthMaterial.onBeforeCompile = patch(false);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.set = (from, to, k, lift = 0) => {
    u.uFrom.value = SHAPE[from]; u.uTo.value = SHAPE[to]; u.uK.value = k; u.uLift.value = lift;
  };
  mesh.u = u;
  return mesh;
}
