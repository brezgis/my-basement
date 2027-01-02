// The cinema's bar, against the back wall on both sides of the way in: a slush machine with three glass drums that turn
// slowly (on the right), and a popcorn machine with a kettle that pops (on the left). One can take something from each.
// Frame C as in cinema.js. What moves is made once the scene exists: run(ctx, zone).
import { F } from 'shared/fonts.js';
import * as THREE from 'three';
import { CINEMA } from '../buildings/cinema.js';
import { FLAVOURS } from './films.js';

const BRASS = 'c#b08d4a/0.3/1', WOOD = 'walnut', FONT = F.goudy, DROP = CINEMA.drop, TAU = Math.PI * 2;

export function bar(f, C) {
  const K = f.kit, { bev, lathe, sweep, merge } = K.geom, top = DROP + 3.05, put = (m, g, t) => K.put(C, m, g, t);
  for (const s of [-1, 1]) { const x = s * 6.6, l = 3.25, n = 22;
    put(WOOD, bev(x - l + 0.1, x + l - 0.1, 0.01, 1.9, DROP + 0.3, top - 0.14, 0.02, { grain: 'x' })); put('c#1b1210/0.7', bev(x - l + 0.2, x + l - 0.2, 0.01, 1.75, DROP, DROP + 0.3, 0.01));
    put(WOOD, merge(Array.from({ length: n }, (_, i) => lathe([[0, 0], [0.12, 0], [0.12, 2.1], [0, 2.1]], { seg: 14 }).translate(x - l + 0.25 + i * (2 * l - 0.5) / (n - 1), 1.9, DROP + 0.5))));      // (reeds along its front)
    put('limestone_smooth', bev(x - l, x + l, 0.01, 2.14, top - 0.14, top, 0.03)); put(BRASS, bev(x - l + 0.02, x + l - 0.02, 2.0, 2.04, DROP + 0.32, DROP + 0.38, 0.01)); C.block(x - l, x + l, 0, 2.14, DROP, top); }

  // ---- the slush machine: a brass stand with three glass drums side by side, and a tap under the front of each
  const mx = 6.6, z = top, R = 0.46, L = 1.2, cy = 1.05, cz = z + 1.32;
  put(WOOD, bev(mx - 1.85, mx + 1.85, 0.3, 1.72, z, z + 0.14, 0.03, { grain: 'x' })); put(BRASS, bev(mx - 1.78, mx + 1.78, 0.35, 1.66, z + 0.14, z + 0.2, 0.02)); put(BRASS, bev(mx - 1.78, mx + 1.78, 0.2, 0.36, z + 0.2, z + 2.0, 0.03));
  put(BRASS, sweep([[mx - 1.78, 0.28, z + 1.98], [mx - 1.2, 0.28, z + 2.2], [mx, 0.28, z + 2.42], [mx + 1.2, 0.28, z + 2.2], [mx + 1.78, 0.28, z + 1.98]], 0.07, { seg: 12, bend: 0.2, caps: true }));
  { const t = z + 2.42, n = 80, turns = 3.4, a = i => i / (n - 1) * turns * TAU, y = 0.28; put(BRASS, sweep(Array.from({ length: n }, (_, i) => { const q = 0.15 * Math.exp(-0.13 * a(i)); return [mx - 0.03 + q * Math.cos(-1.9 - a(i)), y, t + 0.24 + q * Math.sin(-1.9 - a(i))]; }), (u, j) => 0.064 * Math.exp(-0.13 * a(j)) + 0.002, { seg: 12, caps: true }));
    put(BRASS, sweep([[mx - 0.3, y, t + 0.04], [mx, y, t + 0.07], [mx + 0.18, y, t + 0.09], [mx + 0.27, y, t + 0.22], [mx + 0.33, y, t + 0.24]], u => 0.02 + 0.035 * Math.sin(u * Math.PI * 0.8), { seg: 10, bend: 0.1, caps: true })); }      // (a small brass snail on its top)
  const ring = lathe([[R - 0.05, 0], [R + 0.04, 0], [R + 0.055, 0.03], [R + 0.04, 0.07], [R - 0.05, 0.07], [R - 0.05, 0]], { seg: 40 }), f0 = cy + L / 2;
  const drums = FLAVOURS.map((q, i) => { const x = mx - (i - 1) * 1.16;
    for (const y of [cy - L / 2, f0 - 0.07]) put(BRASS, ring.clone(), { rx: -Math.PI / 2, at: [x, y, cz] });
    put(BRASS, lathe([[0, 0.1], [0.07, 0.1], [0.1, 0.07], [0.12, 0.02], [0.12, 0]].reverse(), { seg: 32 }), { rx: -Math.PI / 2, at: [x, f0 - 0.02, cz] }); for (const a of [0.5, 2.6, 4.71]) put(BRASS, sweep([[x + Math.cos(a) * 0.1, f0, cz + Math.sin(a) * 0.1], [x + Math.cos(a) * R, f0, cz + Math.sin(a) * R]], 0.02, { seg: 8 }));      // (three spokes: the front is glass, so that the colour shows)
    put(BRASS, bev(x - 0.12, x + 0.12, cy - 0.5, cy + 0.4, z + 0.2, cz - R - 0.03, 0.02));
    put(BRASS, merge([sweep([[x, f0, cz - 0.3], [x, f0 + 0.16, cz - 0.3], [x, f0 + 0.2, cz - 0.36], [x, f0 + 0.2, cz - 0.5]], 0.045, { seg: 12, bend: true, caps: true }), sweep([[x, f0 + 0.16, cz - 0.27], [x, f0 + 0.22, cz - 0.02]], 0.018, { seg: 8, caps: true })])); put('c#1d1715/0.3', lathe([[0, 0], [0.04, 0.02], [0.05, 0.07], [0.03, 0.12], [0, 0.13]], { seg: 14 }), { at: [x, f0 + 0.22, cz - 0.04] });
    put(BRASS, bev(x - 0.48, x + 0.48, 1.66, 1.682, z + 0.2, z + 0.5, 0.006)); K.sign(C, x, 1.688, z + 0.35, 0.88, 0.22, (g, w, h) => { g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#' + q.colour.toString(16).padStart(6, '0'); g.lineWidth = 9; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#2a1c16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 58px ${FONT}`; g.fillText(q.name, w / 2, h / 2 + 4); }, { cw: 512, ch: 130, rough: 0.25 });
    return { ...q, x, y: cy, z: cz }; });
  const cup = lathe([[0.1, 0], [0.15, 0.4], [0.158, 0.4], [0.158, 0.37], [0.11, 0]], { seg: 24 }); put('c#efe6d2/0.6', merge(Array.from({ length: 6 }, (_, i) => cup.clone().translate(mx + 2.35, 1.3, z + i * 0.06)).concat(Array.from({ length: 4 }, (_, i) => cup.clone().translate(mx + 2.72, 1.05, z + i * 0.06)))));
  for (const s of [-1, 1]) K.sconce(C, s * 3.9, DROP + 6.0, { lit: true, metal: BRASS, power: 0.42 });

  // ---- the popcorn machine: a glass case in a brass frame, a kettle under its roof and a heap under the kettle
  const px = -6.6, pw = 1.05, ya = 0.3, yb = 1.8, zb = z + 0.5, zt = z + 2.5, ym = (ya + yb) / 2;
  put(WOOD, bev(px - pw - 0.08, px + pw + 0.08, ya - 0.06, yb + 0.06, z, zb - 0.04, 0.03, { grain: 'x' })); put(BRASS, bev(px - pw - 0.1, px + pw + 0.1, ya - 0.08, yb + 0.08, zb - 0.05, zb, 0.015));
  for (const x of [-pw, pw]) for (const y of [ya, yb]) put(BRASS, sweep([[px + x, y, zb], [px + x, y, zt]], 0.045, { seg: 12 })); put(BRASS, bev(px - pw - 0.1, px + pw + 0.1, ya - 0.08, yb + 0.08, zt, zt + 0.08, 0.02));
  put('c#7a1f2b/0.45', bev(px - pw, px + pw, ya, yb, zt + 0.08, zt + 0.2, 0.04)); put('c#7a1f2b/0.45', bev(px - pw * 0.78, px + pw * 0.78, ya + 0.16, yb - 0.16, zt + 0.2, zt + 0.34, 0.05)); put(BRASS, lathe([[0, 0], [0.1, 0], [0.06, 0.06], [0.09, 0.14], [0.06, 0.2], [0, 0.22]], { seg: 20 }), { at: [px, ym, zt + 0.34] });
  put(BRASS, lathe([[0, 0], [0.28, 0.01], [0.34, 0.08], [0.35, 0.34], [0.37, 0.36], [0.33, 0.36], [0.31, 0.1], [0, 0.05]], { seg: 32 }), { at: [px, ym, zb + 1.1] }); for (const x of [-0.36, 0.36]) put(BRASS, sweep([[px + x, ym, zb + 1.38], [px + x, ym, zt]], 0.02, { seg: 8 }));
  put('glow', lathe([[0, 0], [0.07, 0.02], [0.09, 0.08], [0.05, 0.14], [0, 0.15]], { seg: 16 }), { at: [px + 0.72, ym, zt - 0.15] }); K.lampAt(C, px + 0.72, ym + 0.2, zt - 0.3, 0.7); K.lamps.at(-1).halo = 0.4;
  C.block(px - pw - 0.1, px + pw + 0.1, ya, yb, z, zt); C.block(mx - 1.85, mx + 1.85, 0.2, 1.7, z, z + 2);

  return { run(ctx, zone) { const M = f.matrix(C), o = { ctx, geom: K.geom, M, at: (x, y, h) => new THREE.Vector3(x, y, h).applyMatrix4(M), root: new THREE.Group() }; o.root.applyMatrix4(M); ctx.scene.add(o.root); ctx.track?.(o.root, zone); slush(o, drums, R, L, [mx + 2.5, 1.2, z + 0.3]); popcorn(o, { px, pw, ya, yb, zb, zt, ym }); } };
}

// ---- what moves ----------------------------------------------------------------------------------------------------------
const plain = (c, r = 0.3) => new THREE.MeshStandardMaterial({ color: c, roughness: r, envMapIntensity: 0.5 }), pane = o => new THREE.MeshStandardMaterial({ color: 0xe2ecea, roughness: 0.04, transparent: true, opacity: o, depthWrite: false, envMapIntensity: 2 });

// (the drums are full, so the glass is only the shine on what is in them: one surface to draw and not three)
const wet = c => { const m = plain(c, 0.1); m.envMapIntensity = 1.6; return m; };
function slush({ ctx, geom, at, root }, drums, R, L, cups) {
  const turning = [], brass = ctx.materials.make(BRASS);
  for (const d of drums) {
    const NA = 48, NL = 14, prof = (i, j) => { const a = i / NA * TAU, e = j === 0 || j === NL ? 0.9 : 1, r = (R - 0.075) * e * (1 + 0.035 * Math.sin(a * 5 + j * 1.3) + 0.025 * Math.sin(a * 11 - j * 2.1)); return [Math.cos(a) * r, Math.sin(a) * r, 0.04 + (L - 0.1) * j / NL]; };
    const pos = [], idx = []; for (let j = 0; j <= NL; j++) for (let i = 0; i < NA; i++) pos.push(...prof(i, j)); for (let j = 0; j < NL; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA; idx.push(a, b, a + NA, b, b + NA, a + NA); }
    const ice = new THREE.BufferGeometry(); ice.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); for (const [j, f] of [[0, 1], [NL, -1]]) { const c = pos.length / 3; pos.push(0, 0, 0.04 + (L - 0.1) * j / NL + (f < 0 ? 0.03 : 0)); for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA; f < 0 ? idx.push(c, a, b) : idx.push(c, b, a); } } ice.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ice.setIndex(idx); ice.computeVertexNormals();
    const coil = geom.sweep(Array.from({ length: 90 }, (_, i) => { const a = i / 89 * 3.2 * TAU; return [Math.cos(a) * (R - 0.045), Math.sin(a) * (R - 0.045), 0.07 + i / 89 * (L - 0.15)]; }), 0.026, { seg: 8, caps: true });
    const axle = new THREE.Group(), g = new THREE.Group(); axle.position.set(d.x, d.y - L / 2, d.z); axle.rotation.x = -Math.PI / 2; g.add(new THREE.Mesh(ice, wet(d.colour)), new THREE.Mesh(coil, brass)); axle.add(g); root.add(axle); turning.push(g);
  }
  const here = at(drums[1].x, 1, drums[1].z); ctx.animated.push(t => { if (here.distanceTo(ctx.camera.position) < 45) turning.forEach((g, i) => { g.rotation.z = -t * (0.5 + i * 0.07); }); });
  const offer = (v, label, name, colours, note) => ctx.interact.push({ x: v.x, y: v.y, z: v.z, reach: 6.5, size: 0.5, label: () => label, act: () => ctx.hold?.({ name, food: true, sip: true, bites: 6, note }, glass(colours), { from: v }) });
  for (const d of drums) { const n = d.name.toLowerCase(); offer(at(d.x, 1.75, d.z - 0.3), `take a cup of ${n} slush`, `${n} slush`, [d.colour], 'You finish the slush. Your teeth are cold.'); }
  offer(at(...cups), 'take a cup with all three in layers', 'layered slush', drums.map(q => q.colour), 'You finish the slush, one layer after another.');
}
function glass(layers) {      // a tall glass, its layers from the bottom up, heaped, with a straw
  const g = new THREE.Group(), H = 0.34, r = h => 0.062 + 0.026 * h / H, n = layers.length; layers.forEach((c, i) => { const a = i / n * H * 0.94, b = (i + 1) / n * H * 0.94; g.add(new THREE.Mesh(new THREE.CylinderGeometry(r(b), r(a), b - a, 24).translate(0, (a + b) / 2, 0), plain(c))); });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r(H), 20, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.75, 1).translate(0, H * 0.94, 0), plain(layers.at(-1))), new THREE.Mesh(new THREE.CylinderGeometry(r(H) + 0.006, r(0) + 0.006, H, 24, 1, true).translate(0, H / 2, 0), pane(0.25)));
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 8), plain(0xf3ead6, 0.6)); s.position.set(0.03, 0.36, 0); s.rotation.z = -0.2; g.add(s); return g;
}

// (a popped grain: a few round lobes grown together)
function grain() { const P = [], N = []; for (const [x, y, z, r] of [[0, 0, 0, 0.03], [0.026, 0.012, 0.006, 0.024], [-0.02, 0.018, 0.014, 0.024], [0.004, -0.012, 0.027, 0.022], [0, 0.016, -0.025, 0.021]]) { const g = new THREE.IcosahedronGeometry(r, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; P.push(v[0] + x, v[1] + y, v[2] + z); N.push(v[0] / r, v[1] / r, v[2] / r); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; }
function popcorn({ ctx, geom, at, root }, { px, pw, ya, yb, zb, zt, ym }) {
  const corn = plain(0xf6e7bd, 0.85), geo = grain(), HEAP = 620, FLY = 26, rnd = Math.random, w = pw - 0.07, d = (yb - ya) / 2 - 0.06, { bev, merge, grid } = geom;
  root.add(new THREE.Mesh(merge([bev(px - pw, px + pw, yb - 0.005, yb + 0.005, zb, zt, 0.002), bev(px - pw - 0.005, px - pw + 0.005, ya, yb, zb, zt, 0.002), bev(px + pw - 0.005, px + pw + 0.005, ya, yb, zb, zt, 0.002)]), pane(0.1)));
  const top = (x, y) => 0.1 + 0.62 * Math.max(0, 1 - ((x / w) ** 2 * 0.75 + (y / d) ** 2 * 0.5)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1.25, 1.25, 1.25), none = new THREE.Matrix4().makeScale(0, 0, 0), V = new THREE.Vector3(), turn = () => Q.setFromEuler(E.set(rnd() * 6, rnd() * 6, rnd() * 6));
  const heap = new THREE.InstancedMesh(geo, corn, HEAP), fly = new THREE.InstancedMesh(geo, corn, FLY), fl = Array.from({ length: FLY }, () => ({ t: -rnd() * 9, on: false })); for (let i = 0; i < HEAP; i++) { const x = (rnd() * 2 - 1) * w, front = i % 3 === 0, y = front ? d - rnd() * 0.05 : (rnd() * 2 - 1) * d; heap.setMatrixAt(i, M.compose(V.set(px + x, ym + y, zb + (front ? 0.03 + rnd() * (top(x, d) - 0.03) : top(x, y) - rnd() * 0.03)), turn(), one)); }
  const bed = new THREE.Mesh(grid(Array.from({ length: 14 }, (_, j) => Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * w, y = Math.min(1, j / 6 - 1) * d; if (j === 13) return [px + x, ym + d, zb]; return [px + x, ym + y, zb + top(x, y) - 0.03]; })), { flip: true }), plain(0xd9c48e, 0.95)); bed.material.side = THREE.DoubleSide; fly.frustumCulled = heap.frustumCulled = false; root.add(heap, bed, fly);
  const here = at(px, ym, zb + 1);
  ctx.animated.push((t, dt) => { if (here.distanceTo(ctx.camera.position) > 40) return; dt = Math.min(0.05, dt ?? 0.016);
    fl.forEach((p, i) => { p.t += dt;
      if (p.t > 0 && !p.on) { const a = rnd() * TAU, v = 0.5 + rnd() * 1.1; Object.assign(p, { on: true, x: (rnd() - 0.5) * 0.3, y: (rnd() - 0.5) * 0.3, z: 1.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 2.2 + rnd() * 1.6, q: turn().clone() }); }
      if (!p.on) { fly.setMatrixAt(i, none); return; }
      p.vz -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (Math.abs(p.x) > w) { p.x = Math.sign(p.x) * w; p.vx *= -0.4; } if (Math.abs(p.y) > d) { p.y = Math.sign(p.y) * d; p.vy *= -0.4; } if (p.z > zt - zb - 0.1) { p.z = zt - zb - 0.1; p.vz = -0.2; }
      const ground = top(p.x, p.y); if (p.z < ground) { p.z = ground; p.vx = p.vy = p.vz = 0; if (p.t > 2.5) { p.on = false; p.t = -rnd() * 7; } }
      fly.setMatrixAt(i, M.compose(V.set(px + p.x, ym + p.y, zb + p.z), p.q, one)); }); fly.instanceMatrix.needsUpdate = true; });
  const v = at(px, yb, zb + 0.5); ctx.interact.push({ x: v.x, y: v.y, z: v.z, reach: 6.5, size: 0.9, label: () => 'take a box of popcorn', act: () => ctx.hold?.({ name: 'box of popcorn', food: true, bites: 8, note: 'You finish the popcorn. A few hard ones are left at the bottom.' }, box(geo, corn), { from: v }) });
}
function box(geo, corn) {      // a striped paper box, heaped
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const q = c.getContext('2d'); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#7a1f2b' : '#f3e8cf'; q.fillRect(i * 16, 0, 16, 64); } const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping; map.repeat.x = 2;
  const side = new THREE.CylinderGeometry(0.15, 0.11, 0.3, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.15, 0).toNonIndexed(); side.computeVertexNormals(); const g = new THREE.Group(), N = 46, m = new THREE.InstancedMesh(geo, corn, N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), r = () => (Math.random() * 2 - 1) * 0.085;
  for (let i = 0; i < N; i++) { const x = r(), z = r(); m.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0.29 + 0.05 * (1 - (x * x + z * z) * 60), z), Q.setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, 0)), new THREE.Vector3(1, 1, 1))); } g.add(new THREE.Mesh(side, new THREE.MeshStandardMaterial({ map, roughness: 0.8, side: THREE.DoubleSide })), m); return g;
}
