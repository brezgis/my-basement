// The Children's House: the shelves and their materials (casa/) in their places, wood to shoulder height, plants and
// children's work in the lit recesses, and the cloakroom in front of it. The painted parts, and the materials that can be worked
// with, are fetched when somebody comes near, and never at the opening.
import * as THREE from 'three';
import { local } from 'shared/engine/store.js';
import { vessel } from 'shared/kit/vessels.js';
import { along, pegRail, mittenPair, scarf, narrowBench } from 'shared/kit/knitted.js';
import { branch } from 'shared/kit/branch.js';
import { atRest } from 'shared/atrest.js';
import { CLASSROOM } from '../buildings/classroom.js';
import { ROOM, TABLES, RUGS, ELLIPSE, CHAIR, BASKET, DOOR, BEECH, workTable } from '../casa/room.js';
import { buildDisplays, SIGNS } from '../casa/display.js';

const LOW = [32.0, 26.3];      // the child's table
const BOARDS = 'c#a7b29a/0.62', OAK = 'oak_light#e6cfa4', BRASS = 'c#a8863f/0.38/1';

export default function (f) {
  const K = f.kit, C = CLASSROOM, { bev, lathe, xf } = K.geom, { half, deep } = C.recess;

  // ---- wood round the room: boards with a rail over them ----
  const boards = (fr, x0, x1, z0 = 0.56, top = 4.1) => { const n = Math.max(1, Math.round((x1 - x0) / 0.66)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) K.put(fr, BOARDS, bev(x0 + i * w + 0.004, x0 + (i + 1) * w - 0.004, -0.01, 0.042, z0, top, 0.008, { grain: 'z' })); K.put(fr, BOARDS, bev(x0, x1, -0.01, 0.1, top, top + 0.1, 0.016, { grain: 'x' })); };
  boards(f.fr(19, 28, 0, 2), -19, 19); boards(f.fr(0, 14, 0, 3), -14, 14, 0); { const g = f.fr(38, 14, 0, 1), e = 5.5; boards(g, -14, e, 0); boards(g, e + 4.9, 14, 0); }
  { const edge = C.recesses.flatMap(x => [x - half - 0.36, x + half + 0.36]), g = f.fr(0, 0, 0, 0); for (let i = 0; i <= edge.length; i += 2) { const a = i ? edge[i - 1] : 0, z = edge[i] ?? 38; if (z - a > 0.1) boards(g, a, z); } }

  // ---- the recesses, lit, with a sill behind the shelves and things that grow or were made here ----
  const pot = (g, x, y, z, kind, size) => K.pottedPlant(g, x, y, z, kind, { size }), clay = (g, x, z, form, h, mat) => K.put(g, mat, vessel(form, h, { seg: 28 }), { at: [x, 0.42, z] });
  C.recesses.forEach((x, i) => { const g = f.fr(x, -deep, 0, 0), sill = i < 4 ? 2.34 : 0; K.sconce(g, 0, 5.35, { lit: true, metal: BRASS, power: 0.24 });
    if (!sill) return void nook(K, g); K.put(g, OAK, bev(-half + 0.01, half - 0.01, 0.005, deep - 0.03, 0, sill - 0.09, 0.01, { grain: 'x' })); K.put(g, OAK, bev(-half + 0.01, half - 0.01, 0.005, deep + 0.05, sill - 0.09, sill, 0.014, { grain: 'x' }));
    if (i === 0) { pot(g, 1.25, 0.5, sill, 'trailing', 0.62); clay(g, 0.15, sill, 'moon', 0.62, 'c#8f5a3c/0.7'); clay(g, -0.55, sill, 'bud', 0.5, 'c#c9b28c/0.8'); pot(g, -1.4, 0.5, sill, 'leafy', 0.5); }
    if (i === 1) { clay(g, 1.3, sill, 'bud', 0.66, 'c#4d6a72/0.45'); clay(g, 0.75, sill, 'moon', 0.4, 'c#b08a5c/0.8'); pot(g, -0.9, 0.5, sill, 'leafy', 0.72); }
    if (i === 2) { pot(g, 1.3, 0.5, sill, 'snake', 0.72); K.bookStack(g, 0.1, 0.45, sill, 3, { subject: 'children', run: 'class1' }); pot(g, -1.3, 0.5, sill, 'trailing', 0.55); }
    if (i === 3) { clay(g, 1.35, sill, 'urn', 0.8, 'c#8f5a3c/0.8'); pot(g, 0.2, 0.5, sill, 'leafy', 0.6); clay(g, -1.0, sill, 'moon', 0.5, 'c#dcd2bd/0.7'); } });

  // ---- lamps over the tables, on the vault ----
  const vault = y => C.spring + C.rise * (1 - (Math.abs(y - 14) / 14) ** 2.6) ** (1 / 2.6);
  for (const [X, Y] of [[10, 9.5], [28.0, 9.5], [10, 19.5], [28.0, 21.0]]) K.ceilingLight(f.fr(X, Y, 0), 0, 0, vault(Y) + 0.02, { kind: 'schoolhouse', metal: BRASS, lit: true, drop: 3.0, power: 0.62 });

  // ---- the line on the floor that children walk, heel to toe ----
  { const E = ELLIPSE, pt = (i, r) => { const a = i / 120 * Math.PI * 2; return [E.X + (E.a + r) * Math.cos(a), E.Y + (E.b + r) * Math.sin(a), 0.014]; }, ring = r => Array.from({ length: 121 }, (_, i) => pt(i, r)), g = K.geom.grid([ring(-0.06), ring(0.06)]); K.put(f.fr(0, 0, 0, 0), 'c#3f5f78/0.7', g.attributes.normal.getZ(0) > 0 ? g : K.geom.grid([ring(-0.06), ring(0.06)], { flip: true })); }

  // ---- tables, for grown visitors, and a low one with two small chairs as children have them ----
  for (const t of TABLES) { const g = f.fr(t.X, t.Y, 0, 0); workTable(K, g, t.w, t.d); for (const s of t.seats) K.diningChair(g, s.dx, s.side * (t.d / 2 + 0.55), { dq: s.side < 0 ? 0 : 2, back: 'spindle', pad: false, wood: BEECH, sit: false }); }
  { const g = f.fr(...LOW, 0, 0); workTable(K, g, 3.2, 1.9, 1.75); for (const [x, a] of [[-0.75, 7], [0.8, -11]]) smallChair(K, K.frAt(LOW[0] + x, LOW[1] - 1.5, 0, 90 + a)); }
  buildDisplays({ kit: K, fr: f.fr, box: f.box, block: f.block });
  natureShelf(K, f.fr(4.75, 28, 0, 2)); begun(K, f);

  // ---- the cloakroom: a bench, a rail at a child's height, mittens and a scarf ----
  { const g = C.lobby.frame(4.9, 'R'), w = along(K, { f: g }), pegs = pegRail(K, w, { z: 3.7, length: 6.4, pegs: 8, wood: OAK }); narrowBench(K, w, { z: 1.12, length: 5.4, deep: 0.85, wood: OAK, label: 'sit down and change your shoes' });
    for (const [i, mat, yarn] of [[0, 'wool#8a3a34', 'c#d8ccb0'], [2, 'wool#3f5f78', 'c#e2d9c4'], [5, 'wool#c9a24a', 'c#6b4128'], [7, 'wool#56704f', 'c#e2d9c4']]) mittenPair(K, w.at(pegs[i]), { z: 3.7, mat, yarn, size: 0.72, seed: i + 3 });
    scarf(K, w.at(pegs[3]), { z: 3.7, mat: 'wool#b9683f', long: [1.5, 1.25], wide: 0.4 }); K.sconce(C.lobby.frame(4.9, 'R'), 0, 5.2, { lit: true, metal: BRASS, power: 0.26 });
    const q = C.lobby.frame(4.9, 'L'); K.sconce(q, 3.55, 5.2, { lit: true, metal: BRASS, power: 0.16 }); K.sconce(q, -3.55, 5.2, { lit: true, metal: BRASS, power: 0.16 });
    f.framed(q, 0, 3.72, 1.42, 2.1, 'montessori_bain', { frame: OAK, mat: 0.16, border: 0.1, title: 'Maria Montessori', kicker: 'She opened the first Children’s House in Rome on 6 January 1907', text: 'The words on the wall are hers. She wrote them in The Montessori Method of 1912, and Anne E. George translated them. They stand on page 97. In the room behind this one the shelves are low and open, and each material is there only once. You may take it, work with it and put it back.', foot: 'The photograph was made for the Bain News Service between about 1910 and 1915. It is a part of a larger picture in which a man stands beside her. The Library of Congress keeps the negative and knows of no restrictions on its use.', label: 'read about her' });
    f.later(ctx => { let asked = false; const P = f.matrix(q), spot = new THREE.Vector3(0, 0, 5).applyMatrix4(P); ctx.animated.push(() => { if (asked || ctx.camera.position.distanceTo(spot) > 40) return; asked = true; lettering(ctx, P, C.cloak); }); }); }

  // ---- what is fetched later ----
  const M = f.matrix(f.fr(0, 0, 0, 0)), spot = new THREE.Vector3(44, 22, 5).applyMatrix4(M);
  f.later(ctx => { let asked = false; ctx.animated.push(() => { if (asked || ctx.camera.position.distanceTo(spot) > 42) return; asked = true; open(ctx, f).catch(e => console.error('classroom', e)); }); });
}

// The reading corner's own place: the last recess goes down to the floor, and a cushioned bench fills it
function nook(K, g) {
  K.wallBench(g, 4.2, { d: 1.55, h: 1.35, back: false, wood: BEECH, cushion: 'linen#b98f6a', sit: true, label: 'sit and read' });
  for (const [x, y, c, turn, tilt] of [[-1.45, 0.62, 'wool#7f9a86', 0.16, 0.34], [1.45, 0.6, 'linen#d8b25a', -0.14, 0.3], [0.75, 0.8, 'wool#a8604a', -0.34, 0.44]]) K.cushion(g, x, y, 1.53, 1.25, 1.2, c, { tilt, turn, base: c.split('#')[0] });
  for (const [x, y, c] of [[0.95, 3.5, 'wool#8b9f8c'], [-0.9, 4.6, 'linen#c98f5c']]) K.put(g, c, K.geom.softBox(x - 0.85, x + 0.85, y - 0.85, y + 0.85, 0.03, 0.5, 0.16, { crown: 0.06, welt: 0.012 }));      // (two to sit on, on the rug)
}

// Words lettered by hand on the plaster over her picture, in the school's own writing and the blue of the line on the floor
async function lettering(ctx, P, room) {
  const { loadSchoolhand, FONT } = await import('../casa/paint.js'); await loadSchoolhand();
  const W = 2048, H = 420, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#35546c'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let px = 130; const rows = ['We do not stop to think that the child', 'who does not do, does not know how to do.']; do g.font = `${--px}px ${FONT.cursive}`; while (Math.max(...rows.map(t => g.measureText(t).width)) > W - 60); rows.forEach((t, i) => g.fillText(t, W / 2, 165 + i * 185));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5 * H / W).rotateX(Math.PI / 2).rotateZ(Math.PI), new THREE.MeshStandardMaterial({ map, transparent: true, opacity: 0.9, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.matrixAutoUpdate = false; m.matrix.copy(P).multiply(new THREE.Matrix4().makeTranslation(0, 0.012, 5.56)); m.name = 'words over the picture'; ctx.scene.add(m); m.updateMatrixWorld(true); ctx.track(m, `r:${room}:small`);
}

// A long shelf at a child's height with what was brought in from walks, and a bare branch over it with things hung on it
function natureShelf(K, g) {
  const { bev, lathe, sweep, xf } = K.geom, top = 4.62, half = 4.2, CORD = 'c#b9a684/0.95', BARK = 'c#6d5440/0.95';
  const egg = (rx, ry, rz) => new THREE.SphereGeometry(1, 16, 10).scale(rx, ry, rz), put = (m, q, x, y, z, t = {}) => K.put(g, m, xf(q, { ...t, at: [x, y, z] }));
  K.put(g, OAK, bev(-half, half, 0.02, 0.72, top - 0.08, top, 0.012, { grain: 'x' }));
  for (const x of [-3.6, -1.2, 1.2, 3.6]) { K.put(g, OAK, bev(x - 0.035, x + 0.035, 0.05, 0.56, top - 0.17, top - 0.08, 0.01)); K.put(g, OAK, bev(x - 0.035, x + 0.035, 0.05, 0.13, top - 0.46, top - 0.08, 0.01)); }
  // a fir cone: scales in rows round an egg, each row a half step on
  const cone = (x, y, z, s, t) => { const l = []; for (let r = 0; r < 7; r++) { const v = (r + 0.5) / 7, R = 0.13 * s * Math.sin(Math.PI * (0.16 + v * 0.8)), n = Math.max(5, Math.round(R / s * 62)); for (let i = 0; i < n; i++) { const a = (i + r / 2) / n * Math.PI * 2; l.push(xf(xf(egg(0.05 * s, 0.032 * s, 0.014 * s), { ry: 0.5, at: [R, 0, v * 0.42 * s] }), { rz: a })); } } l.push(xf(egg(0.1 * s, 0.1 * s, 0.2 * s), { at: [0, 0, 0.2 * s] })); put('c#7d5a3c/0.9', K.geom.merge(l), x, y, z, t); };
  const shell = (x, y, s, m) => put(m, lathe([[0, 0], [0.09, 0.02], [0.15, 0.06], [0.11, 0.1], [0.1, 0.11], [0.075, 0.15], [0.05, 0.18], [0.045, 0.19], [0.02, 0.24], [0, 0.25]].map(([r, h]) => [r * s, h * s]), { seg: 18 }), x, y, top + 0.1 * s, { rx: 1.25, rz: x * 3 });
  // from the left: stones in a row by size, two jars, a nest, cones, a slice of a trunk, shells, a small pot of moss
  [['c#8a8680/0.8', 0.17], ['c#a89b86/0.8', 0.14], ['c#6f6a6a/0.75', 0.12], ['c#c4b8a4/0.85', 0.095], ['c#8d6a58/0.8', 0.075], ['c#dcd6c8/0.7', 0.055]].reduce((x, [m, r], i) => { put(m, egg(r * 1.15, r * 0.95, r * 0.62), x - r, 0.38 + (i % 2) * 0.05, top + r * 0.6, { rz: i * 0.7 }); return x - r * 2.3 - 0.05; }, 3.95);
  for (const [x, m, h] of [[2.05, 'c#c98a3a/0.9', 0.2], [1.6, 'c#7c3f2c/0.9', 0.28]]) { put(m, lathe([[0, 0], [0.13, 0], [0.13, h], [0, h + 0.02]], { seg: 20 }), x, 0.38, top + 0.02); put('glass', lathe([[0, 0], [0.15, 0], [0.155, 0.03], [0.155, 0.42], [0.12, 0.48], [0.12, 0.53]], { seg: 24 }), x, 0.38, top); put('c#b08a5c/0.85', lathe([[0, 0.48], [0.125, 0.48], [0.125, 0.58], [0, 0.58]], { seg: 20 }), x, 0.38, top); }
  { const l = []; for (let i = 0; i < 26; i++) { const a0 = i * 2.4, R = 0.2 + (i % 5) * 0.022, z = 0.05 + (i % 7) * 0.024, pts = []; for (let k = 0; k <= 10; k++) { const a = a0 + k * 0.36; pts.push([Math.cos(a) * R, Math.sin(a) * R * 0.92, z + Math.sin(a * 3 + i) * 0.014]); } l.push(sweep(pts, 0.011, { seg: 4 })); } l.push(xf(egg(0.2, 0.18, 0.035), { at: [0, 0, 0.04] })); put('c#86694a/0.95', K.geom.merge(l), 0.75, 0.39, top); for (const [dx, dy] of [[-0.06, 0.03], [0.07, 0.02], [0, -0.07]]) put('c#a9c6c4/0.6', egg(0.05, 0.05, 0.065), 0.75 + dx, 0.39 + dy, top + 0.12, { rx: 1.2, rz: dx * 20 }); }
  cone(-0.1, 0.38, top + 0.11, 1, { rx: 1.45, rz: 0.5 }); cone(-0.5, 0.46, top + 0.01, 0.85, {}); cone(-0.85, 0.34, top + 0.09, 0.75, { rx: 1.5, rz: -0.9 });
  put(BARK, lathe([[0.27, 0], [0.29, 0.02], [0.285, 0.14], [0.27, 0.16]], { seg: 26 }), -1.55, 0.38, top); put('c#dcc090/0.85', lathe([[0.275, 0.155], [0.2, 0.158], [0.19, 0.154], [0.12, 0.158], [0.11, 0.154], [0, 0.158]], { seg: 26 }), -1.55, 0.38, top);
  shell(-2.15, 0.36, 1.1, 'c#e3c9a8/0.5'); shell(-2.5, 0.46, 0.75, 'c#d9a58c/0.5'); shell(-2.78, 0.32, 0.6, 'c#efe4d2/0.5');
  K.pottedPlant(g, -3.6, 0.4, top, 'trailing', { size: 0.5 });
  // the branch on its two cords, and what hangs from it
  const B = branch({ long: 6.6, r: 0.06, seed: 12, forks: 6, depth: 1, rise: 0.02, wander: 0.1, flat: 0.25 }), y = 0.42, z = 7.02; K.put(g, BARK, B.wood, { at: [-3.2, y, z] });
  const on = x => { let b = null, d = 9; for (const p of B.along) { const e = Math.abs(p.at.x - 3.2 - x) + Math.abs(p.at.y) + p.t * 0; if (e < d) { d = e; b = p.at; } } return [b.x - 3.2, b.y + y, b.z + z]; }, line = (a, b) => K.put(g, CORD, sweep([a, b], 0.008, { seg: 5 }));
  for (const x of [-2.1, 2.1]) { const p = on(x); line(p, [p[0], 0.05, 7.72]); put(BRASS, egg(0.035, 0.06, 0.035), p[0], 0.05, 7.72); }
  const LEAF = ['c#c9803a/0.85', 'c#a8432f/0.85', 'c#d8b04a/0.85', 'c#7f8f4a/0.85'];
  [[-2.7, 0.75, 1], [-1.65, 1.1, 0], [-1.05, 0.6, 2], [-0.4, 0.95, 3], [0.3, 0.55, 0], [0.95, 1.05, 2], [1.6, 0.7, 1], [2.65, 0.9, 3]].forEach(([x, long, c], i) => { const p = on(x), e = [p[0], p[1], p[2] - long]; line(p, e);
    if (i % 3 === 1) cone(e[0], e[1], e[2] - 0.38, 0.9, {}); else { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.2, -0.08, 0.2, -0.3, 0, -0.5); s.bezierCurveTo(-0.2, -0.3, -0.2, -0.08, 0, 0); const q = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 10 }).rotateX(Math.PI / 2); K.put(g, LEAF[c], q, { rz: i * 0.5 - 1, at: e }); K.put(g, CORD, egg(0.03, 0.03, 0.03), { at: e }); } });
}

// Work that somebody has begun: a leaf drawn and half coloured at the low table, and a word laid in letters by a shell
function begun(K, f) {
  const { lathe, xf } = K.geom, pencil = (g, m, x, y, z, a) => { K.put(g, m, xf(lathe([[0, 0], [0.014, 0], [0.014, 0.46], [0.004, 0.52], [0, 0.52]], { seg: 6 }), { rx: Math.PI / 2, rz: a, at: [x, y, z + 0.015] })); };
  { const g = f.fr(...LOW, 0, 2), z = 1.756; SIGNS.push({ f: g, x: 0.72, y: 0.36, z: z + 0.003, w: 0.92, h: 0.69, kind: 'drawing' });
    pencil(g, 'c#4f8a48/0.5', 0.12, 0.42, z, 0.5); pencil(g, 'c#b8352c/0.5', -0.05, 0.3, z, 0.15); pencil(g, 'c#e0a92c/0.5', -0.22, 0.44, z, -0.35);
    K.put(g, 'c#c9a575/0.6', lathe([[0, 0], [0.13, 0], [0.14, 0.3], [0.125, 0.3], [0.115, 0.03], [0, 0.03]], { seg: 20 }), { at: [0, -0.5, z] }); ['c#2d5ca8/0.5', 'c#7a3c8f/0.5', 'c#8a5a34/0.5', 'c#e58f7a/0.5'].forEach((m, i) => K.put(g, m, xf(lathe([[0, 0], [0.014, 0], [0.014, 0.46], [0.004, 0.52], [0, 0.52]], { seg: 6 }), { rx: 0.18 * Math.cos(i * 1.6), ry: 0.18 * Math.sin(i * 1.6), at: [0, -0.5, z + 0.04] }))); }
  { TABLES.find(t => t.id === 'tA').seats[1].taken = true; const t = TABLES.find(t => t.id === 'tA'), g = f.fr(t.X, t.Y, 0, 2), z = 2.42, w = 0.3, h = 0.4; [...'mare'].forEach((ch, i) => { const x = -0.42 - i * 0.34, y = 0.1 + (i % 2) * 0.02; K.put(g, 'aeiou'.includes(ch) ? 'c#2d5ca8/0.5' : 'c#ea7880/0.5', K.geom.bev(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z, z + 0.02, 0.003)); SIGNS.push({ f: g, x, y, z: z + 0.022, w, h, kind: 'sandletter', ch }); });
    K.put(g, 'c#e3c9a8/0.5', xf(lathe([[0, 0], [0.1, 0.02], [0.17, 0.07], [0.12, 0.12], [0.08, 0.17], [0.05, 0.21], [0, 0.28]], { seg: 20 }), { rx: 1.25, rz: 0.6, at: [-0.9, -0.5, z + 0.11] })); }
}

// a child's chair: a seat a foot high, four turned legs and two slats
function smallChair(K, g) {
  const { bev, lathe, xf } = K.geom, h = 1.0, w = 0.5;
  K.put(g, BEECH, bev(-w, w, -0.46, 0.46, h - 0.07, h, 0.02, { grain: 'x' }));
  for (const x of [-1, 1]) for (const y of [-1, 1]) K.put(g, BEECH, lathe([[0, 0], [0.032, 0], [0.044, 0.5], [0.04, h - 0.06]], { seg: 10 }), { at: [x * 0.4, y * 0.36, 0] });
  for (const x of [-1, 1]) K.put(g, BEECH, xf(lathe([[0.03, 0], [0.034, 0.5], [0.026, 0.98], [0, 1]], { seg: 10 }), { rx: 0.1, at: [x * 0.4, -0.38, h - 0.05] }));
  for (const z of [0.5, 0.83]) K.put(g, BEECH, bev(-0.42, 0.42, -0.42 - z * 0.1, -0.385 - z * 0.1, h + z - 0.15, h + z, 0.01, { grain: 'x' }));
  g.block(-w, w, -0.5, 0.46, 0, h + 0.9, { low: true });
}

// The painted parts and the works want the room's own frame: x = X, y = h, z = -Y, in a group that stands where the room does.
// They are given the page's own context with that frame added, so that what belongs to this room stays in it.
async function open(ctx, f) {
  const frame = new THREE.Group(), zone = `r:${ROOM.NAME}:small`; frame.name = 'classroom'; frame.matrixAutoUpdate = false; frame.matrix.copy(f.matrix(f.fr(0, 0, 0, 0))).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));      // (a kit frame's third axis is up)
  ctx.scene.add(frame); frame.updateMatrixWorld(true); ctx.track(frame, zone);
  const inv = frame.matrix.clone().invert(), toWorld = (X, Y, h) => new THREE.Vector3(X, h, -Y).applyMatrix4(frame.matrix), toPlan = v => { const p = v.clone().applyMatrix4(inv); return { X: p.x, Y: -p.z, h: p.y }; };
  const c = Object.create(ctx, Object.getOwnPropertyDescriptors({ frame, toWorld, toPlan, local, Q: new URLSearchParams(location.search), place: { ROOM, TABLES, RUGS, ELLIPSE, CHAIR, BASKET, DOOR }, hint: null, capture: null }));
  const [paint, core, { makeSound }] = await Promise.all([import('../casa/paint.js'), import('../casa/work/core.js'), import('../casa/sound.js')]);
  const S = makeSound({ birds: false }); Object.defineProperty(c, 'sound', { value: { ...S, knock: (...a) => { if (!ctx.sound?.isMuted?.()) { S.start(); S.knock(...a); } }, bell: (...a) => { if (ctx.sound?.isMuted?.()) return { damp() {} }; S.start(); return S.bell(...a); } } });
  await paint.paintRoom(c); const works = await core.setupWorks(c); c.works = works; if (!local.getItem('works')) for (const [id, spot] of [['tower', 'r2'], ['cylinders', 'tD0']]) { const w = works.get(id), at = works.spotById(spot); if (w && at) works.setDown(w, at); }      // (on a first visit somebody has just been at work)
  ctx.working = () => c.working(); ctx.classroom = { works, ctx: c };
  // (a material that nobody is at is drawn as one piece for each of its materials)
  const still = new Map(works.works.map(w => [w, atRest(w.group)])); works.on(e => still.get(e.work)?.stir());
  ctx.animated.push((t, dt) => { for (const [w, r] of still) r.update(dt, works.working === w || w.state === 'carried' || w.busy || w.group.parent !== frame); });
  const { hireGuide } = await import('../casa/guide/guide.js'); ctx.classroom.guide = hireGuide(c, works);
  // a material does not leave the room: it goes back to its shelf
  ctx.animated.push(() => { const w = works.carried; if (w && toPlan(ctx.camera.position).X > 40) { works.putBack(w); ctx.flash?.(`${w.the[0].toUpperCase()}${w.the.slice(1)} is back on its shelf.`); } });
}
