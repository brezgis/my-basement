// What the working materials are made of: plain painted wood and beech, in a few shared materials, and small shapes in
// feet (cm() from the centimetres of the makers). Each piece is a mesh of its own, so it can be picked up.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { cm } from '../display.js';

const mats = new Map();
// a painted or oiled surface: one material per colour and finish, shared
export function paintMat(hex, rough = 0.5, metal = 0) {
  const k = hex + '/' + rough + '/' + metal;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).multiplyScalar(0.78), roughness: rough, metalness: metal, envMapIntensity: metal ? 1 : 0.3 }));
  return mats.get(k);
}
// pieces coloured face by face (vertex colours): one shared material
let vcMat = null;
export const vcMaterial = () => (vcMat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0, envMapIntensity: 0.3 }));
// beech: a pale wood with a little grain, painted on a small canvas once
let beechMat = null;
export function beech() {
  if (beechMat) return beechMat;
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#e6cda2'; g.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${150 + Math.random() * 40},${110 + Math.random() * 30},${70 + Math.random() * 20},${0.08 + Math.random() * 0.12})`; g.lineWidth = 0.5 + Math.random() * 1.5; const x = Math.random() * 64; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x + Math.sin(y * 0.03 + i) * 3, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return (beechMat = new THREE.MeshStandardMaterial({ map: t, color: 0xd9c4a0, roughness: 0.55, envMapIntensity: 0.3 }));
}
export const rbox = (w, h, d, r = 0.004) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
// a box with each face its own colour: faces { px, nx, py, ny, pz, nz } (missing: dflt)
export function faceBox(w, h, d, faces, dflt = '#222', r = 0.002) {
  const g = rbox(w, h, d, r), n = g.attributes.normal, col = new Float32Array(n.count * 3), c = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    const x = n.getX(i), y = n.getY(i), z = n.getZ(i), ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    const k = ax >= ay && ax >= az ? (x > 0 ? 'px' : 'nx') : ay >= az ? (y > 0 ? 'py' : 'ny') : (z > 0 ? 'pz' : 'nz');
    c.set(faces[k] ?? dflt).multiplyScalar(0.78); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
export const merged = list => mergeGeometries(list.map(g => (g.index ? g.toNonIndexed() : g)), false);
export function mesh(geo, mat, o = {}) { const m = new THREE.Mesh(geo, mat); m.castShadow = o.shadow ?? true; m.receiveShadow = true; return m; }
// a small seeded random source, so a laid-out material looks the same each time it is laid
export function rnd(seed = 7) { let s = seed >>> 0 || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
// place pieces of the given half-sizes at random within [x0, x1] x [z0, z1] without overlapping (as a child sets them
// down, here and there)
export function scatter(sizes, x0, x1, z0, z1, r = Math.random, gap = 0.06) {
  const out = [];
  for (const s of sizes) {
    let best = null;
    for (let k = 0; k < 400; k++) {
      const x = x0 + s + r() * (x1 - x0 - 2 * s), z = z0 + s + r() * (z1 - z0 - 2 * s);
      if (out.every(o => Math.abs(o.x - x) > o.s + s + gap || Math.abs(o.z - z) > o.s + s + gap)) { best = { x, z, s }; break; }
    }
    out.push(best ?? { x: x0 + s + r() * (x1 - x0 - 2 * s), z: z0 + s + r() * (z1 - z0 - 2 * s), s });
  }
  return out;
}
