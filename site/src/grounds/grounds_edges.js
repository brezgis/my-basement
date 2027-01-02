// The open side's two walks and what is at their ends (grounds.js): cliff-walks.js builds the walks, the lookout and
// the cave; this dresses them.
//
//   the walks      kept clear to walk: lanterns on iron crooks on the parapet's piers, some thirty feet apart
//   the lookout    at the top of the west walk, a moon-viewing place, all of it laid to one centre on the meridian: under
//                  the brow of the rock a curved seat with an oak plank, sheepskins and a folded blanket, and then in one
//                  line to the south a fire bowl, a map of the stars round the pole in tesserae (furnish/monogram.js) and
//                  a notch in the low wall, with a brass line from one to the next; to one side, where the step broadens,
//                  a brass telescope on a tripod (E: look through it); one lantern on a crook at the way in
//   the Old Cave   at the east walk's end, through a slot in the rock (grounds/old_cave_form.js has its shape and where
//                  things are): on the dry shelf a ring of hearth stones with a fire in it, four stones to sit on with
//                  sheepskins; stone lamps (hollowed stones with a flame) on boulders by the paintings, and a small one on
//                  a ledge in the way in. Nothing modern. Built through the builder (it is a room, The Old Cave, and is
//                  drawn with it), except the flames, made once the scene exists (caveSetup); the rest of what is in it
//                  is grounds/old_cave_life.js's.
//
// Plan coordinates as spanya.js; the world is x = Y, z = X.

import { burningLogs, leaningFire, splitStack } from 'shared/kit/firewood.js';
import { fireBowl, poker, hammered } from 'shared/kit/fire_bowl.js';
import { climb, gridWall } from 'shared/grounds/vine.js';
import { shrub } from 'shared/grounds/shrub.js';
import { flowerGeo, leafGeo, leafAt } from 'shared/grounds/leaves.js';
import { Swaying } from 'shared/wind.js';
import { WALL } from '../buildings/cliff-creatures.js';
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAVE } from '../buildings/cliff-rock.js';
import { FIT, feetUV } from '../buildings/cliff-walks.js';
import { PAINT } from 'shared/grounds/tools.js';
import { rng } from 'shared/grounds/cards.js';
import { makeFlames, makeSparks } from 'shared/flame.js';
import { fixedExteriorLight, inDarkRoom } from 'shared/lighting.js';
import { EDGE_POOL_LAMPS } from '../campus.js';
import { makePainter } from './grounds_cave_paint.js';
import { beast, handPath } from './grounds_cave_forms.js';
import { crook, bracket, stood } from 'shared/kit/iron.js';
import { lanternOn } from 'shared/grounds/hanging.js';
import { telescope, placeTelescope } from 'shared/kit/telescope.js';
import { folded, fleece, flat } from 'shared/kit/linen.js';
import { dressMoon, tonight, starGlass } from 'shared/stargazing.js';
import { barShadow } from 'shared/rings.js';
import { layStars } from '../furnish/monogram.js';
import { SKY } from '../options.js';

const TAU = Math.PI * 2, PAVE = 0.34, pw = (X, Y) => [Y, X];
const lookTo = (dX, dY) => Math.atan2(-dY, -dX);

// a rough stone (a dented, squashed ball), its foot sunk a little
function stoneGeo(x, y, z, sx, sy, sz, seed, det = 1, { rough = 0, flat = 9 } = {}) {      // rough: broken faces as well as the dents; flat: its top cut level at that height of the ball (a stone to sit on)
  let g = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
  const p = g.attributes.position, q = rng(seed), ph = [q() * 6, q() * 6, q() * 6];
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
    const k = 0.84 + 0.11 * Math.sin(px * 2.3 + ph[0]) * Math.cos(pz * 2.1 + ph[1]) + 0.08 * Math.sin(py * 3.7 + ph[2]) + rough * (0.09 * Math.sin(px * 5.3 + ph[1]) * Math.sin(pz * 4.6 + ph[2]) + 0.06 * Math.sin(py * 6.1 + px * 3.2 + ph[0]) + 0.05 * Math.sign(Math.sin(px * 1.7 + pz * 2.9 + ph[0])));
    p.setXYZ(i, px * k, Math.min(flat, Math.max(-0.4, py) * k), pz * k); }
  g.scale(sx, sy, sz); g.rotateY(q() * TAU); g.translate(x, y, z); g.computeVertexNormals(); return g.toNonIndexed();
}
// a fleece: a lobed skin, its locks standing a little and ragged at the edge; lying on y = 0, `long` by `wide` (half its
// length and breadth). drape: how far out it lies flat, as a share of that; past it, it falls over the edge of its stone
function fleeceGeo(seed, long = 0.9, wide = 0.36, drape = 9) {
  const q = rng(seed), ph = q() * 6, N = 44, R = 12, pos = [], idx = [];
  const edge = a => 1 + 0.1 * Math.sin(a * 4 + ph) + 0.06 * Math.sin(a * 7 + ph * 2) + 0.035 * Math.sin(a * 17 + ph);
  for (let j = 0; j <= R; j++) for (let i = 0; i < N; i++) { const a = i / N * TAU, t = j / R, k = edge(a) * t, x = long * k * Math.cos(a), z = wide * k * Math.sin(a), d = Math.max(0, t - drape);
    const lock = 0.03 * Math.sin(x * 19 + ph) * Math.sin(z * 23 + ph * 2) + 0.022 * Math.sin(x * 41 - z * 37) + (q() - 0.5) * 0.02;
    pos.push(x, (j === R ? 0 : 0.075 + lock) - 1.3 * d * d - 0.45 * d, z); }
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = pos[i * 3]; uv[i * 2 + 1] = pos[i * 3 + 2]; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}

// the fleece g laid over a stone (both where they stand in the world): each point of it comes down onto the stone under it, and
// past the stone's edge it hangs from the last that lay on it
function layOver(g, stone, N = 44) {
  const p = g.attributes.position, s = stone.attributes.position, tri = [];
  for (let i = 0; i < s.count; i += 3) { const q = [0, 1, 2].flatMap(k => [s.getX(i + k), s.getY(i + k), s.getZ(i + k)]), den = (q[5] - q[8]) * (q[0] - q[6]) + (q[6] - q[3]) * (q[2] - q[8]); if (den < -1e-6) tri.push([...q, den]); }
  const over = (x, z) => { let y = -Infinity; for (const q of tri) { const a = ((q[5] - q[8]) * (x - q[6]) + (q[6] - q[3]) * (z - q[8])) / q[9], b = ((q[8] - q[2]) * (x - q[6]) + (q[0] - q[6]) * (z - q[8])) / q[9]; if (a >= -1e-4 && b >= -1e-4 && a + b <= 1.0001) y = Math.max(y, a * q[1] + b * q[4] + (1 - a - b) * q[7]); } return y; };
  const lie = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = i - N; let y = over(x, z);
    if (k >= 0) { const d = Math.hypot(x - p.getX(k), z - p.getZ(k)); y = Math.max(y, lie[k] - (y === -Infinity ? 1.1 : 1.6) * d); }      // (wool is thick: it goes over an edge, never sharply down it)
    lie.push(y); p.setY(i, y + 0.03 + p.getY(i)); }
  g.computeVertexNormals(); return g;
}

// one length of a hanging root, its texture in feet
function rootGeo(a, b, r0, r1) {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(), g = new THREE.CylinderGeometry(r0, r1, l * 1.04, 5, 1, true);
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r0 * 6, u.getY(i) * l);
  g.rotateX(Math.PI); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); return g;
}

export function layEdges(E) {
  const { K, B, Wd } = E, r = rng(5150);

  // ---- the walks ----------------------------------------------------------------------------------------------------
  // Lanterns where cliff-walks.js asks for them: on a post of the rail, or hung from an iron bracket in the rock of the
  // ledge's back wall. Each is a real lamp of the place's own outdoor lighting (lighting.js, fixedExteriorLight), which
  // lights the rock round it, the treads and the house's walls by the one rule, as the courtyard's lanterns do.
  for (const l of EDGE_POOL_LAMPS) fixedExteriorLight(l.x - 0.6, l.y + 0.5, l.z, { power: 9, reach: 10 });      // (the edge pool's own, under its water: their glass is laid with the water, grounds.js)
  const CROOK = crook({ height: 3.3, reach: 0.95 });
  for (const L of FIT.lamps) {
    if (L.kind === 'crook') {
      // a tall iron crook on the parapet's pier, over toward the walk, the lantern hung from its hook
      const [x, z] = pw(L.X, L.Y), c = stood(CROOK, x, L.h - 0.06, z, Math.atan2(L.n[0], -L.n[1])), { flame } = lanternOn(E.S, c.hook, { size: 0.66 });
      E.S.add('iron', c.geo);
      fixedExteriorLight(...flame, { power: 18, reach: 19 });      // (half as many on the east walk as there were, each reaching further: the treads between are still to be seen)
    } else if (L.kind === 'post') {
      const [lx, lz] = pw(L.X, L.Y);
      E.lantern(lx, L.h + 0.02, lz, 0.66, 0);
      fixedExteriorLight(lx, L.h + 0.38, lz, { power: 9, reach: 12 });
    } else {
      const [x, z] = pw(L.X + L.n[0] * 0.1, L.Y + L.n[1] * 0.1), c = stood(bracket({ reach: 0.78, drop: 0.55 }), x, L.h, z, Math.atan2(-L.n[0], L.n[1])), { flame } = lanternOn(E.S, c.hook, { size: 0.62 });
      E.S.add('iron', c.geo);
      fixedExteriorLight(...flame, { power: 6, reach: 13 });
    }
  }

  // ---- the corner by the foot of the west walk, where the last window of the front stops short of the rock: a camellia in a stone
  // pot, in half shade, leaning out toward the light. It keeps to its corner: clear of the glass, and of the way to the steps
  { const X = 15.55, Y = 14.5, [x, z] = pw(X, Y), size = 1.75, S = E.camellia = new Swaying(), q = rng(77);
    K.G.mesh('rock', new THREE.LatheGeometry([[0.01, 0], [0.8, 0], [0.93, 0.05], [0.97, 0.15], [0.91, 0.16], [0.86, 0.1], [0.01, 0.1]].map(p => new THREE.Vector2(...p)), 28).translate(x, PAVE, z).toNonIndexed());      // (the saucer)
    const top = E.pot(x, z, 'pot', size, 'c#8f8a80/0.95', PAVE + 0.09);
    shrub(S, { at: [x, top - 0.05, z], tall: 4.1, seed: 4, stems: 3, r: 0.085, clear: 0.24, forks: 10, depth: 2, wander: 0.16, toward: [-0.13, 0.1], sway: 0.06, room: (a, h, c) => c > 14.5 && a < 15.72 && c < 19.3,
      leaf: { kind: 'gloss', shape: 'laurel', size: 0.43, wide: 1.1, every: 0.07, far: 26, greens: [0x444a1f, 0x505726, 0x5c632c, 0x696f35] }, flower: { geo: flowerGeo({ petals: 6, full: 3, twist: 0.15, cup: 0.2, wide: 1.25, eye: 0.085, heart: [1.5, 1.7, 0.8] }), n: 9, size: 0.36, colour: 0x9e3040 } });
    for (let i = 0; i < 7; i++) { const a = q() * TAU, d = 0.2 + q() * 0.42, s = 0.1 + q() * 0.1; K.rock(PAINT.moss, x + Math.cos(a) * d, top + 0.01, z + Math.sin(a) * d, s * 1.3, s * 0.45, s, a, 1); }
    // (and a small lantern at its foot, since no other light comes round this corner after dark)
    { const lx = x - 1.3, lz = z + 0.95; E.lantern(lx, PAVE, lz, 0.5, 0.5); fixedExteriorLight(lx, PAVE + 0.42, lz, { power: 9, reach: 9 }); }
    // (a camellia lets its flowers fall whole: two of them, and a few leaves)
    const M = new THREE.Matrix4(), fall = (geo, kind, list) => S.many(kind, geo, list.map(([dx, dz, s, col, lie]) => { const a = q() * TAU; leafAt(M, [x + dx, PAVE + lie, z + dz], [Math.cos(a), 0.06, Math.sin(a)], [0.15 * (q() - 0.5), 1, 0.15 * (q() - 0.5)], s); return { m: M.clone(), c: new THREE.Color(col), sway: {  at: [x, PAVE, z] } }; }));
    fall(flowerGeo({ petals: 6, full: 3, twist: 0.15, cup: 0.2, wide: 1.25, eye: 0.085, heart: [1.5, 1.7, 0.8] }), 'leaf', [[-1.25, 0.5, 0.32, 0x8e3038, 0.03], [-0.75, 1.15, 0.29, 0x96404a, 0.03]]);
    fall(leafGeo('laurel'), 'leaf', [[-1.1, -0.35, 0.3, 0x6b5a34, 0.04], [-1.5, 0.95, 0.28, 0x7a4f30, 0.04], [0.2, 1.3, 0.3, 0x566238, 0.04], [-0.9, 1.6, 0.27, 0x8a6a3c, 0.04]]);
  }

  // ---- the lookout (cliff-walks.js builds its floor, the step, the seat's stone and the parapet) ------------------------
  if (FIT.lookout) {
    const L = FIT.lookout, PAVE = 0.34 + L.h, over = ([X, Y]) => lookTo(L.X - X, L.Y - L.r - 9 - Y), bk = L.bench, fr = L.seatFront, inw = L.seatIn, n = bk.length;
    // the seat's plank: honey oak, two inches thick, the seat's own curve, its front edge a little proud of the stone
    const SEAT = PAVE + 1.25, T = 0.17, plank = [];
    const pt = (i, d, y) => { const [x, z] = pw(fr[i][0] - inw[i][0] * d, fr[i][1] - inw[i][1] * d); return [x, y, z]; };
    const tri = (...v) => v.forEach(q => plank.push(...q)), q4 = (a, c, d, e) => { tri(a, c, d); tri(a, d, e); };
    for (let i = 1; i < n; i++) {
      const [a0, a1, b0, b1] = [pt(i - 1, -0.06, SEAT + T), pt(i, -0.06, SEAT + T), pt(i - 1, 2.3, SEAT + T), pt(i, 2.3, SEAT + T)];
      q4(b0, b1, a1, a0); q4(a0, a1, pt(i, -0.06, SEAT), pt(i - 1, -0.06, SEAT)); q4(pt(i - 1, -0.06, SEAT), pt(i, -0.06, SEAT), pt(i, 2.3, SEAT), pt(i - 1, 2.3, SEAT));
    }
    for (const [i, sg] of [[0, 1], [n - 1, -1]]) { const c = [pt(i, -0.06, SEAT), pt(i, 2.3, SEAT), pt(i, 2.3, SEAT + T), pt(i, -0.06, SEAT + T)]; sg > 0 ? q4(...c) : q4(c[0], c[3], c[2], c[1]); }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(plank, 3)); g.computeVertexNormals();
      const uv = [], P = g.attributes.position, l = [0]; for (let i = 1; i < n; i++) l.push(l[i - 1] + Math.hypot(fr[i][0] - fr[i - 1][0], fr[i][1] - fr[i - 1][1]));      // (the grain along it: u the length along the seat, v across or up, in feet)
      for (let q = 0; q < P.count; q++) { const X = P.getZ(q), Y = P.getX(q); let bi = 0, bd = Infinity; fr.forEach((f, i) => { const d = Math.hypot(f[0] - X, f[1] - Y); if (d < bd) { bd = d; bi = i; } }); const across = (X - fr[bi][0]) * -inw[bi][0] + (Y - fr[bi][1]) * -inw[bi][1]; uv.push(l[bi], Math.abs(g.attributes.normal.getY(q)) > 0.7 ? across : P.getY(q)); }
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); K.put('oak_light', g); }
    // three places on it, facing out over the notch; a sheepskin on two of them, and a blanket folded at the end
    const along = f => { const i = Math.round(f * (n - 1)), a = bk[Math.max(0, i - 1)], c = bk[Math.min(n - 1, i + 1)]; return { i, p: pt(i, 0.75, SEAT + T), t: Math.atan2(c[0] - a[0], c[1] - a[1]) }; };
    [0.2, 0.53, 0.82].forEach((f, k) => {
      const { i, p, t } = along(f);
      K.seat(p[0], SEAT + T + 0.15, p[2], over([p[2], p[0]]), 'sit and look out at the sky');
      // (each skin lies over the plank and hangs a little way down the front of it)
      if (k < 2) { const g = flat(fleece(1.72, 1.8, { seed: 44 + k, over: [0.79, 1] })), c = pt(i, 0.75, 0); g.rotateY(Math.atan2(inw[i][1], inw[i][0]) + (k - 0.5) * 0.1); g.translate(c[0], SEAT + T + 0.01, c[2]); B.mesh('wool#e6d9c0', g); }
      void t;
    });
    { const { p, t } = along(0.93);      // (a wool blanket folded in four, a darker fold over the top)
for (const [y, s2, col, h] of [[0, 1, 'wool#8b5a43', 0.2], [0.19, 0.93, 'wool#a88a63', 0.15]]) B.mesh(col, flat(folded(1.15 * s2, 0.95 * s2, h, { plies: 3, seed: y })).rotateY(t + Math.PI / 2).translate(p[0], SEAT + T + y, p[2])); }
    // and between them what keeps a person there after dark: a flask of tea, two enamel cups, the atlas of the stars
    { const { i, p } = along(0.655), yaw = Math.atan2(inw[i][1], inw[i][0]), y = SEAT + T, lay = (mat, g, dx, dz) => B.mesh(mat, g.scale(0.78, 0.78, 0.78).rotateY(yaw).translate(p[0] + Math.cos(yaw) * dx + Math.sin(yaw) * dz, y, p[2] - Math.sin(yaw) * dx + Math.cos(yaw) * dz));
      const turn = (prof, n = 20) => new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), n);
      lay('c#3f5a50/0.35', turn([[0, 0], [0.15, 0], [0.16, 0.02], [0.16, 0.72], [0.12, 0.84], [0.1, 0.86]]), -0.42, -0.12); lay('c#b9b4a8/0.3/0.9', turn([[0.13, 0.82], [0.135, 0.84], [0.135, 1.06], [0.12, 1.1], [0, 1.1]]), -0.42, -0.12);
      for (const [dx, dz, a] of [[-0.08, 0.2, 0.6], [-0.36, 0.34, 2.4]]) { lay('c#ece6d8/0.3', turn([[0, 0], [0.11, 0], [0.125, 0.02], [0.125, 0.25], [0.115, 0.25], [0.11, 0.17], [0, 0.17]], 18), dx, dz); lay('c#3c5468/0.3', turn([[0.126, 0.235], [0.132, 0.25], [0.118, 0.256]], 18), dx, dz); lay('c#ece6d8/0.3', new THREE.TorusGeometry(0.07, 0.014, 6, 14, Math.PI * 1.1).rotateZ(-Math.PI / 2 - 0.15).translate(0.125, 0.13, 0).rotateY(a), dx, dz); }
      lay('c#26364f/0.7', new THREE.BoxGeometry(0.72, 0.03, 0.95).translate(0, 0.015, 0).rotateY(0.2), 0.32, -0.05); lay('c#e8dfca/0.9', new THREE.BoxGeometry(0.68, 0.08, 0.9).translate(0, 0.07, 0).rotateY(0.2), 0.315, -0.05); lay('c#26364f/0.7', new THREE.BoxGeometry(0.72, 0.03, 0.95).translate(0, 0.125, 0).rotateY(0.2), 0.32, -0.05); lay('c#c8a24e/0.4/0.8', new THREE.TorusGeometry(0.17, 0.008, 3, 28).rotateX(Math.PI / 2).translate(0, 0.142, 0).rotateY(0.2), 0.32, -0.05); }
    // the fire: a pan of hammered iron on three feet, over a ring of blackened stones in the floor, and split logs leaning
    // together in it (lookoutSetup). Its fire is a real lamp of the place, warm on the faces at the seat and on the rock
    // behind, and it wavers. Beside it, by the seat, what goes on next, and the poker
    { const [x, z] = pw(...L.hearth), bowl = fireBowl({ r: 1.14, deep: 0.44, foot: 0.3 }), iron = [bowl.geo.translate(x, PAVE + 0.05, z)];
      const put = (a, r) => pw(...L.at(a, r)), a = L.seat[1] - 0.075, [sx, sz] = put(a, L.ring - 0.64), stack = splitStack({ long: 1.15, r: 0.15, columns: 4, rows: 3 });
      B.mesh('split_grain', stack.wood.rotateY(a + Math.PI / 2).translate(sx, PAVE, sz)); B.mesh('bark', stack.bark.rotateY(a + Math.PI / 2).translate(sx, PAVE, sz));
      K.collide(sx - 0.55, sx + 0.55, sz - 0.55, sz + 0.55, PAVE + 0.6, PAVE - 0.5, { low: true });
      { const a2 = a - 0.155, foot = new THREE.Vector3(...[put(a2, L.ring - 0.62)].map(([X, Z]) => [X, PAVE + 0.01, Z])[0]), rest = new THREE.Vector3(...[put(a2 - 0.03, L.ring - 0.03)].map(([X, Z]) => [X, PAVE + 1.44, Z])[0]); iron.push(poker({ long: 2.3 }).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), rest.sub(foot).normalize())).translate(...foot.toArray())); }
      K.collide(x - 1.1, x + 1.1, z - 1.1, z + 1.1, PAVE + 1.5, PAVE - 0.5);
      E.lookFire = { at: [x, PAVE + 0.05 + bowl.floor, z], iron };
      fixedExteriorLight(x, PAVE + 2.3, z, { power: 18, reach: 22, flicker: 0.16 }); }
    // the jasmine, past the west end of the seat: one old plant, its stems wound about each other, out of a pocket of earth where the
    // stone meets the rock. It goes up the corner and along under the brow, by the cracks and under the ledges, thick at
    // first and then a few long shoots over bare stone, and where the rock leans out some of them have let go and hang
    if (CAVE.wall) {
      const P = L.pocket, [px, pz] = pw(P.X, P.Y), S = E.jasmine = new Swaying(), G = gridWall(CAVE.wall, { ...WALL, facing: ([x, , z]) => [L.Y - x, 0, L.X - z] }), ramp = THREE.MathUtils.smoothstep;
      B.mesh('soil', new THREE.CylinderGeometry(1.02, 1.02, 0.3, 24).translate(px, P.h - 0.17, pz));
      const mq = rng(61); for (let i = 0; i < 9; i++) { const q = P.way - 1 + mq() * 2, d = 0.35 + mq() * 0.55, [X, Y] = P.at(q, d), [mx, mz] = pw(X, Y), s = 0.1 + mq() * 0.13; K.rock(i % 4 === 3 ? PAINT.stoneDark : PAINT.moss, mx, P.h - 0.01, mz, s * 1.3, s * 0.5, s, mq() * 6, 1); }
      const foot = L.at(L.seat[1] + 0.13, L.r - 0.35), good = (u, v) => {
        const along = ramp(u, -6.8, -2.5) * 0.3 + ramp(u, -1.5, 4) * 0.7, band = ramp(v, 4.9 + 0.5 * Math.sin(u * 1.3), 5.9) * (1 - ramp(v, 8.6, 11)), stem = Math.exp(-(((u - 6.9) / 0.9) ** 2)) * ramp(v, 1.6, 2.6) * (1 - ramp(v, 6, 8));
        return Math.min(1, Math.max(0, (along * band + stem * 0.8) * (0.3 + Math.max(0, Math.min(1.1, 0.35 + G.hollow(u, v) * 4))))); };
      climb(S, { wall: G.wall, good, seed: 8, reach: 520, area: [-6.6, 7.1, 1.6, 10.8], size: 0.36, thick: 0.17, twine: 3, curl: false, step: 0.32, leafEvery: 0.062,
        root: [[foot[1], P.h - 0.12, foot[0]], [foot[1] + 0.05, P.h + 0.3, foot[0] - 0.05]], trunk: [[6.9, 1.6], [7.05, 2.5], [6.6, 3.3], [6.75, 4.1], [6.2, 4.8], [5.5, 5.15], [5.0, 5.8], [4.2, 6.0]],
        greens: [0x4c5222, 0x5a6029, 0x676c30, 0x41481d], young: [0x8f9340, 0xa39c45, 0x94703a], leaf: { kind: 'gloss', shape: 'jasmine', pairs: true, wide: 1.25, far: 24 },
        hang: { n: 13, from: 6.2, long: [1.1, 3.2], out: 0.6, to: PAVE + 4.8, apart: 0.9 }, flowers: { geo: flowerGeo({ petals: 5, twist: 0.45, eye: 0.045, heart: [1, 0.88, 0.5] }), n: 74, size: 0.125, colour: 0xf6f2e6, good: (u, v) => 0.25 + good(u, v) } });
    }
    // the telescope, where the step broadens for it, trained out over the drop (shared/kit/telescope.js); E looks through it
    const STEP = PAVE + L.step, [tx, tz] = pw(...L.stand), oX = Math.cos(L.scope), oY = Math.sin(L.scope), yaw = Math.atan2(-oX, oY), S = placeTelescope(telescope({ up: 0.24, pivot: 4.75 }), tx, STEP, tz, yaw);
    for (const [k, mat] of Object.entries({ brass: 'c#b08d4a/0.3/1', dark: 'c#1a1816/0.6', leather: 'c#4a2e22/0.7', glass: 'c#2c3a4a/0.06/0.6', wood: 'oak_light#8a5d3c', iron: 'c#2a2724/0.5/0.7' })) K.put(mat, S.parts[k]);
    K.collide(tx - 1.0, tx + 1.0, tz - 1.0, tz + 1.0, STEP + 5, PAVE - 0.5);
    E.scope = { x: tx + S.axis[0] * 2.4, y: S.eye[1] + 0.9, z: tz + S.axis[2] * 2.4, yaw: Math.atan2(-oY, -oX), pitch: 0.02, at: [tx, STEP + 4, tz] };      // (what the glass sees: the view from in front of it)
    E.perches.push([tx, STEP + 0.02, tz + 0.9]);
    E.lookRound = { X: L.X, Y: L.Y, h: PAVE, size: 4.66, top: [0, -1] };      // (the full moon of its border toward the notch)
    // the brass line, due south from the foot of the seat: round the fire bowl (it goes under), through the pole star, over
    // the step and up into the notch. Across it three marks, where the shadow of the rail falls at noon: nearest the wall on
    // the longest day, at the equinoxes, and farthest in on the shortest.
    { const BRASS = 'c#d3a655/0.35', bar = (Y0, Y1, h, w = 0.055) => B.mesh(BRASS, new THREE.BoxGeometry(Math.abs(Y1 - Y0), 0.02, w).translate((Y0 + Y1) / 2, h, L.X)), up = (Y, h0, h1) => B.mesh(BRASS, new THREE.BoxGeometry(0.02, h1 - h0, 0.055).translate(Y, (h0 + h1) / 2, L.X));
      const Yr = L.Y - L.ring, Yw = L.Y - L.r, sill = PAVE - L.h + L.walk + L.wall(L.south).top + 0.18;
      bar(L.Y + L.ring, Yr, PAVE + 0.014); up(Yr, PAVE, STEP); bar(Yr, Yw, STEP + 0.006); up(Yw + 0.15, STEP, sill); bar(Yw + 0.15, Yw - L.wall(L.south).th - 0.15, sill);
      for (const [dec, w] of [[23.44, 0.5], [0, 0.72], [-23.44, 0.5]]) {
        const alt = (90 - SKY.lat + dec) * Math.PI / 180, reach = y => L.Y - L.rail.r + (L.rail.H - y) / Math.tan(alt); let y = STEP, Y = reach(y); if (Y > Yr) { y = PAVE; Y = reach(y); }
        bar(Y - 0.028, Y + 0.028, y + 0.02, w); }
      E.interact.push({ x: Yr - 0.4, y: STEP + 0.6, z: L.X, reach: 2.6, label: 'the brass line', say: ['The line runs due south. The sun stands over the notch at noon, and the full moon crosses high above it at midnight.', 'The rail throws its shadow across the line at noon. It falls on the far mark on the shortest day of the year, and on the mark by the wall on the longest.'] });
    }
  }

  // ---- below the terrace: what has seeded itself on the ledges, and roots hanging from under them ------------------------
  // (buildings/cliff-creatures.js says where to look, and the masons where the rock is)
  for (const g of CAVE.growing ?? []) {
    const [x, y, z] = g.p, up = g.n[1], k = g.k;
    if (g.what === 'plant') {
      if (up < 0.55) { if (up > 0.1 && k > 0.4) Wd.add('trailing', x, y + 0.3, z, 0.8 + k * 0.6, { tint: 0.75 }); continue; }
      const kind = k < 0.4 ? 'sedge' : k < 0.72 ? 'hakone' : k < 0.84 ? 'thyme' : 'trailing';
      Wd.add(kind, x, y + (kind === 'trailing' ? 0.5 : kind === 'thyme' ? 0.06 : -0.25), z, 0.75 + k * 0.45, { tint: 0.6 + k * 0.2 });
    } else for (let i = 0; i < 4; i++) {
      const a = k * 40 + i * 2.1, d = 0.3 + 0.5 * ((k * 17 + i * 0.37) % 1), l = 4 + 9 * ((k * 29 + i * 0.61) % 1), x0 = x + Math.cos(a) * d, z0 = z + Math.sin(a) * d; let p = [x0, y + 1.2, z0], w = 0.13 - i * 0.018;
      for (let j = 1; j <= 5; j++) { const u = j / 5, q = [x0 + Math.sin(a + u * 4) * u * 0.9, y + 1.2 - l * u, z0 + Math.cos(a * 1.7 + u * 5) * u * 0.8]; B.mesh('bark', rootGeo(p, q, w, w * 0.72)); p = q; w *= 0.72; }
    }
  }

  // ---- the Old Cave (its shape and the plan of it: old_cave_form.js) ---------------------------------------------------
  if (FIT.cave?.form) {
    const CV = FIT.cave, F = CV.form, PL = CV.plan, [hX, hY] = F.P(PL.hearth.t, PL.hearth.s), PAVE = F.floorAt(hX, hY);
    const [fx, fz] = pw(hX, hY), ROCKS = ['cavestone'];      // (the chamber's own rock)
    // the hearth: a ring of stones, blackened inside, ash, logs, embers
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * 0.15; B.mesh(ROCKS[0], stoneGeo(fx + Math.cos(a) * 1.55, PAVE + 0.12, fz + Math.sin(a) * 1.55, 0.42 + r() * 0.15, 0.3 + r() * 0.12, 0.36, 700 + i)); }
    B.mesh('soot', new THREE.CircleGeometry(1.4, 20).rotateX(-Math.PI / 2).translate(fx, PAVE + 0.03, fz));
    B.mesh('c#8a8278/1', new THREE.CircleGeometry(0.9, 16).rotateX(-Math.PI / 2).translate(fx, PAVE + 0.04, fz));
    K.collide(fx - 1.9, fx + 1.9, fz - 1.9, fz + 1.9, PAVE + 0.8, PAVE - 0.5);
    E.cave = { fire: [fx, PAVE + 0.2, fz], centre: pw(hX, hY), H: CV.H };
    // four stones to sit on round it, each with a sheepskin (bearings in the gallery's frame)
    PL.seats.forEach(([b, d], i) => {
      const u = F.dirOf(b), X = hX + u[0] * d, Y = hY + u[1] * d, [sx, sz] = pw(X, Y), fl = F.floorAt(X, Y);
      // a broad low stone, broken-faced, its top worn level; a sheepskin thrown over it, its locks to the fire
      const stone = stoneGeo(sx, fl + 0.5, sz, 1.3 + (i % 2) * 0.15, 0.98, 1.05, 900 + i, 2, { rough: 1, flat: 0.8 }); B.mesh(ROCKS[0], stone.clone());
      { const g = fleeceGeo(950 + i, 1.1, 0.85); g.rotateY(Math.atan2(u[1], u[0]) + (i - 1.5) * 0.3); g.translate(sx, 0, sz); B.mesh(i % 2 ? 'wool#8f7458' : 'wool#a89274', layOver(g, stone)); }
      K.collide(sx - 0.9, sx + 0.9, sz - 0.9, sz + 0.9, fl + 1.4, fl - 0.5);
      K.seat(sx, fl + 1.35, sz, lookTo(hX - X, hY - Y), 'sit by the fire');
    });
    // stone lamps: hollowed stones with a flame, on boulders by the paintings; and a small one on a ledge in the way in
    E.caveLamps = [];
    const lamp = (X, Y, fl, h, w, seed) => {
      const [bx, bz] = pw(X, Y);
      // (a slab broken from the wall, lying level, and on it the lamp: of red sandstone, a shallow bowl with a handle like a
      // spoon's, as the one found in the Shaft at Lascaux; the wick floats in the tallow)
      B.mesh(ROCKS[0], stoneGeo(bx, fl + h * 0.2, bz, w * 1.25, h * 1.25, w * 0.9, 1000 + seed, 2, { rough: 1, flat: 0.52 }));
      K.collide(bx - w * 0.8, bx + w * 0.8, bz - w * 0.8, bz + w * 0.8, fl + Math.max(h, 1.5), fl - 0.5);
      const top = fl + h * 0.2 + h * 1.25 * 0.52 - 0.02, SAND = 'c#8a5440/0.9';
      B.mesh(SAND, new THREE.LatheGeometry([[0.01, 0], [0.16, 0.01], [0.25, 0.06], [0.285, 0.12], [0.26, 0.135], [0.2, 0.1], [0.01, 0.075]].map(p => new THREE.Vector2(...p)), 18).translate(bx, top, bz));
      { const g = new THREE.CapsuleGeometry(0.055, 0.34, 4, 8); g.scale(1, 1, 0.6); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); g.rotateY(seed); g.translate(bx + Math.sin(seed + 1.571) * 0.42, top + 0.075, bz + Math.cos(seed + 1.571) * 0.42); B.mesh(SAND, g); }
      B.mesh('soot', new THREE.CircleGeometry(0.19, 12).rotateX(-Math.PI / 2).translate(bx, top + 0.102, bz));
      E.caveLamps.push([bx, top + 0.1, bz]);
    };
    PL.lamps.forEach((L, i) => { const [X, Y] = F.P(L.t, L.s); lamp(X, Y, F.floorAt(X, Y), 1.3 + r() * 0.7, 1.05, 70 + i * 80); });
    { const w = F.wayAt(PL.niche.way), X = w.X + w.dir[1] * PL.niche.side * (w.w - 0.9), Y = w.Y - w.dir[0] * PL.niche.side * (w.w - 0.9); lamp(X, Y, w.f, 1.7, 0.85, 7); }
  }
}

// ---- once the scene exists: the flames, the frieze, and the telescope's glass ------------------------------------------
export function caveSetup(ctx, E, root) {
  const uT = { value: 0 };
  ctx.animated.push(t => { uT.value = t; });
  // the flames: the hearth's, and a small one on each stone lamp
  if (E.cave) {
    const [fx, fy, fz] = E.cave.fire, sheets = [];
    const wood = burningLogs(ctx.materials.bark, 1.85, 1.38);
    wood.position.set(fx, fy-.14, fz); root.add(inDarkRoom(wood));
    for (let k = 0; k < 4; k++) sheets.push([k * Math.PI / 4, fx, fz, 1.3, 2.0 + (k % 2) * 0.4, k * 7.1]);
    for (const [x, y, z] of E.caveLamps ?? []) {
      root.add(Object.assign(makeFlames(THREE, mergeGeometries, uT, [[0,x,z,.16,.32,11],[Math.PI/2,x,z,.16,.32,12]],y), { name: 'stone lamp flame' }));
    }
    const fl = makeFlames(THREE, mergeGeometries, uT, sheets, fy); fl.name = 'cave flames'; fl.renderOrder = 6; root.add(fl);
    // (the frieze below is retired: the chamber's walls now carry panels of Anna's Grotte du Calcul, old_cave_panels.js)
  }
  // the telescope: E to look through it (the glass narrows the view; any step or E again to stop)
  if (E.scope) {
    const S = E.scope, seat = { x: S.x, y: S.y, z: S.z, yaw: S.yaw, label: 'the telescope' };
    const ring = document.createElement('div'); ring.style.cssText = 'position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 39vmin,rgba(10,7,5,.55) 39.6vmin,#050403 41.5vmin)'; document.body.appendChild(ring);
    const ray = new THREE.Raycaster(), overhead = d => { const rock = []; root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && /rock/.test(o.name)) rock.push(o); }); ray.set(new THREE.Vector3(S.x, S.y, S.z), d); ray.far = 300; return ray.intersectObjects(rock, false).length > 0; };
    // After dark it is turned to what is up tonight and clear of the rock overhead: the moon first, and something else each
    // time anyone looks again (shared/stargazing.js). By day, to a cloud, or down over the sea of them.
    const out = new THREE.Vector3(-Math.sin(S.yaw), -0.29, -Math.cos(S.yaw)).normalize(), glass = starGlass(root), day = ctx.day; let on = false, turn = 0, face = null, moonSeen = false;
    ctx.interact.push({ x: S.at[0], y: S.at[1], z: S.at[2], reach: 6, label: () => 'look through the telescope', act: () => {
      const clear = o => !overhead(o.dir), sky = day.night < 0.6 ? [] : [...(day.moonUp && clear({ dir: day.moonDir }) ? [{ moon: true, dir: day.moonDir }] : []), ...tonight({ lat: SKY.lat * Math.PI / 180, hour: day.hour }).filter(clear)], first = sky[0]?.moon && !moonSeen, o = first ? (turn = 1, sky[0]) : sky[turn++ % (sky.length || 1)], cloud = o ? null : ctx.sky?.cloudFor?.(new THREE.Vector3(S.x, S.y, S.z), out, { ok: d => !overhead(d) }), d = o?.dir ?? cloud?.dir ?? out; if (sky.length) moonSeen = !!o?.moon || (moonSeen && !!sky[0].moon);
      seat.yaw = Math.atan2(-d.x, -d.z); ctx.walker.sit(seat); ctx.walker.pitch = Math.asin(d.y); ctx.zoom(o ? (o.moon ? 2.6 : o.wide * 1.25) : cloud ? Math.min(34, Math.max(13, cloud.wide * 0.9)) : 42); ring.style.opacity = '1'; on = true;
      if (o && !o.moon) { glass.show(o, ctx.camera); ctx.flash(o.say); } else glass.hide(); } });
    ctx.animated.push(() => {
      if (!face && day.moonUp && ctx.sky) face = dressMoon(ctx.sky.moon).catch(() => {});      // (the moon's own face, the first night it is wanted)
      if (!on) return;
      if (ctx.walker.seated !== seat) { on = false; ctx.zoom(false); glass.hide(); ring.style.opacity = '0'; } else glass.update(ctx.camera); });
  }
}

// ---- once the scene exists: the lookout's fire and its round of tesserae --------------------------------------------
export function lookoutSetup(ctx, E, root) {
  const grown = (S, name) => { if (S) S.build(root, E.looks, { name, shadow: ['bark', 'gloss'], each: m => ctx.track?.(m, 'o:courtyard') }); };
  grown(E.jasmine, 'jasmine'); grown(E.camellia, 'camellia');
  if (E.lookFire) {
    const uT = { value: 0 }, { at: [x, y, z], iron } = E.lookFire, fire = leaningFire(ctx.materials.bark, { radius: 0.72, n: 5, long: 1.08 }), look = hammered();
    for (const g of iron) { const m = new THREE.Mesh(g, look); m.name = 'fire bowl'; m.castShadow = m.receiveShadow = true; root.add(m); }
    fire.group.position.set(x, y, z); fire.group.name = 'lookout fire'; root.add(fire.group);
    const fl = makeFlames(THREE, mergeGeometries, uT, [[0.4, 0, 0, 0.95, 1.75, 2.1, 0.34], [1.5, 0.03, 0.02, 0.9, 1.6, 5.3, 0.3], [2.6, -0.02, 0.03, 0.85, 1.45, 8.9, 0.38], ...fire.tongues].map(([w, a, c, ...o]) => [w, x + a, z + c, ...o]), y);
    fl.name = 'lookout flames'; fl.renderOrder = 6; root.add(fl);
    const px = { value: 400 }, sparks = makeSparks(THREE, uT, { at: [x, y + 0.8, z], px }); root.add(sparks);
    ctx.animated.push(t => { uT.value = t; const on = 1 - THREE.MathUtils.smoothstep(ctx.day?.light ?? 1, 0.3, 0.8); sparks.visible = on > 0.02; sparks.material.uniforms.uOn.value = on; px.value = ctx.renderer.domElement.height; });
  }
  {      // the shadow of the rail, which tells the season on the brass line at noon (it is too thin for the sun's own shadows)
    const L = FIT.lookout, F = PAVE + L.h, arc = L.rail.arc.flatMap((a, i, l) => (i ? [(a + l[i - 1]) / 2, a] : [a]));
    const S = barShadow(arc.map(a => { const [X, Y] = L.at(a, L.rail.r), [x, z] = pw(X, Y); return [x, L.rail.H, z]; }), { floorAt: (x, z) => { const r = Math.hypot(z - L.X, x - L.Y); return r < L.ring ? F + 0.012 : r < L.r - 0.05 ? F + L.step + 0.008 : null; } });
    root.add(S.mesh); ctx.animated.push(() => S.set(ctx.sky?.state.sunDir));
  }
  if (E.lookRound) { const R = E.lookRound; layStars(ctx, R.X, R.Y, R.h, R.size, R.top); }
}

// The frieze: the animals of a painted cave, round the chamber's wall between 2.4 and 7.6 ft, painted on one long canvas
// and laid on a band that follows the rock a hair inside it (found by casting rays at the built cave from its middle).
function frieze(ctx, E, root) {
  const [ccx, ccz] = E.cave.centre, y0 = E.cave.fire[1] + 2.2, y1 = E.cave.fire[1] + 7.4, NA = 72, rows = [y0, (y0 + y1) / 2, y1];
  // Fit the paint to the chamber lining. The furniture and the island shell can
  // also intersect the room's bounds, but neither carries the painted animals.
  const targets = root.children.filter(m => m.isMesh && m.name === 'cliffrock' && m.userData.zone === 'shell:spanya');
  const ray = new THREE.Raycaster(); ray.far = 16;
  // the way in is toward -z (the plan's -X); the band leaves a gap there
  const gap = a => Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.95;      // (the passage's own walls are left bare)
  const pts = rows.map(y => Array.from({ length: NA + 1 }, (_, i) => { const a = i / NA * TAU, d = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); ray.set(new THREE.Vector3(ccx, y, ccz), d); const hit = ray.intersectObjects(targets, false).find(h => h.distance > 4); const dist = hit ? hit.distance - 0.12 : 8.6; return new THREE.Vector3(ccx + d.x * dist, y, ccz + d.z * dist); }));
  const pos = [], uv = [], idx = [], cols = rows.length;
  for (let i = 0; i <= NA; i++) for (let j = 0; j < cols; j++) { const p = pts[j][i]; pos.push(p.x, p.y, p.z); uv.push(i / NA, j / (cols - 1)); }
  for (let i = 0; i < NA; i++) { if (gap((i + 0.5) / NA * TAU)) continue; if (pts.some(row => row[i].z < 121.3 || row[i + 1].z < 121.3 || row[i].distanceTo(row[i + 1]) > 1.9)) continue; for (let j = 0; j < cols - 1; j++) { const a = i * cols + j, b = a + cols; idx.push(a, b, a + 1, b, b + 1, a + 1); } }      // (only the chamber's wall, and nowhere the band would be dragged out along the rock)
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  // the painting, with Lascaux's engine: aurochs, horses, stags, a few dots and signs; handprints either side of the way in
  const W = 3600, H = 520, c = document.createElement('canvas'); c.width = W; c.height = H; const g = makePainter(c.getContext('2d', { willReadFrequently: true }), W, H, 3105, 1);
  const herd = [[0.1, 0.55, 0.075, 'red', { horns: true }], [0.16, 0.5, 0.055, 'char', {}], [0.22, 0.6, 0.05, 'char', {}], [0.3, 0.45, 0.085, 'char', { horns: true }], [0.36, 0.62, 0.05, 'yellow', {}],
    [0.44, 0.5, 0.07, 'red', { antlers: true, flip: true }], [0.5, 0.58, 0.06, 'brown', { flip: true }], [0.57, 0.45, 0.09, 'char', { horns: true, flip: true }], [0.64, 0.62, 0.05, 'red', { flip: true }],
    [0.71, 0.5, 0.065, 'yellow', { antlers: true }], [0.78, 0.55, 0.08, 'red', { horns: true }], [0.85, 0.48, 0.05, 'char', {}], [0.9, 0.6, 0.055, 'brown', { flip: true }]];
  const skip = x => (x < 0.5 ? x * 0.66 : 0.67 + (x - 0.5) * 0.66);      // (clear of the way in, at the middle of the band)
  for (const [x, y, s, color, o] of herd) beast(g, skip(x), y, s, { color, w: 7 + s * 40, alpha: 0.6, ...o });
  for (let i = 0; i < 26; i++) g.dot(0.05 + g.rng() * 0.9, 0.15 + g.rng() * 0.2, 4 + g.rng() * 3, { color: g.rng() < 0.6 ? 'red' : 'char', alpha: 0.5 });
  for (const [x, y, s, rot, col] of [[0.655, 0.45, 0.022, -0.2, 'red'], [0.665, 0.66, 0.02, 0.3, 'rust'], [0.345, 0.42, 0.021, 0.15, 'red'], [0.335, 0.64, 0.02, -0.35, 'yellow']]) g.spray(x, y, s * 1.6, { color: col, excludePath: handPath(g, x, y + 0.03, s * 2.4, rot), density: 1.9, alpha: 0.5 });
  g.weather(0.8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'cave frieze'; mesh.renderOrder = 2; root.add(mesh);
  ctx.animated.push(time => { mat.color.setScalar(0.85 + 0.1 * Math.sin(time * 7.3) + 0.06 * Math.sin(time * 13.1 + 1)); });
}
