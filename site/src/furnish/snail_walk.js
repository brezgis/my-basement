// snail_walk: what stands and hangs in the hall behind the Tree Room (buildings/snail_walk.js is its shape).
import { framedPage } from 'shared/kit/document.js';
import { vessel } from 'shared/kit/vessels.js';
import { branch } from 'shared/kit/branch.js';
import { WALK, ARCHES } from '../buildings/snail_walk.js';
import { PAPERS } from './tree_text.js';

const STONE = 'limestone_smooth', OAK = 'oak_light', BRASS = 'c#a8863f/0.38/1';

export default function (f) {
  const K = f.kit, P = WALK.way, A = ARCHES, back = (a, out = 0) => P.frame(a.s, a.side, -(a.deep - out));      // (a frame on the back of a recess)

  // small brass lamps, one at a time on alternate sides, where the wall is clear of the arches
  const T = WALK.turned;
  for (const [s, side] of [[2.0, 'L'], [11.7, 'R'], [12.05, 'L'], [25.3, 'R'], [30.5, 'L'], [35.2, 'R'], [T + 3.0, 'L'], [T + 13.2, 'R'], [T + 15.2, 'L'], [T + 19.6, 'R'], [T + 25.4, 'L']])
    K.sconce(P.frame(s, side), 0, 6.15, { lit: true, metal: BRASS, power: 0.26 });

  // the two built-in bookcases, each with a stretch of bare arch over it
  for (const [a, subject, run] of [[A.books1, ['children', 'nature', 'poetry'], 'walk1'], [A.books2, ['film', 'drama', 'mystery'], 'walk2']]) bookcase(K, back(a), a, subject, run);

  // a bench in its recess, under the painting of snow
  { const a = A.bench, w = back(a), h = 1.5, x = a.half - 0.07, d = a.deep - 0.06;
    K.put(w, STONE, K.geom.bev(-x, x, 0.004, d - 0.12, 0, h - 0.14, 0.01)); K.put(w, OAK, K.geom.bev(-x, x, 0.004, d, h - 0.14, h, 0.02, { grain: 'x' }));
    K.seatPads(w, 'wool#5d6b57', -x + 0.05, x - 0.05, 0.06, d - 0.04, h, h + 0.24, { n: 2 }); w.block(-x, x, 0, d, 0, h + 0.24, { low: true }); for (const q of [-1.4, 1.4]) K.seat(w, q, 0.75, h + 0.24, 'sit under the picture');
    framedPage(f, w, 0, 4.25, 3.3, 3.3 * 1167 / 1700, 'purvitis_winter', { mount: 0.001, border: 0.22, frame: 'walnut', lamp: 2.0, power: 0.3, glow: 0.42, card: PAPERS.winter }); }

  // two recesses that could be doorways: a jar of bare branches in the one, a snail of stone in the other
  if (!A.cave.open) { const w = back(A.cave), jar = vessel('urn', 2.3, { seg: 40 }); K.put(w, 'c#8f5a3c/0.8', jar, { at: [0, 0.98, 0] });
    for (const [seed, a, rx] of [[3, 0.2, 0.16], [8, 2.2, 0.2], [14, 4.1, 0.1]]) { const t = branch({ long: 3.1, r: 0.035, seed, forks: 5, depth: 2, rise: 0.1, flat: 0.5 }); K.put(w, 'c#4a3729/0.9', K.geom.xf(K.geom.xf(t.wood, { ry: -Math.PI / 2 + rx }), { rz: a }), { at: [0, 0.98, 1.9] }); }
    w.block(-0.8, 0.8, 0.2, 1.75, 0, 3); }
  if (!A.urn.open) { stoneSnail(K, back(A.urn), 0, 0.98); K.pictureLight(back(A.urn), 0, 5.3, { w: 1.3, power: 0.3, metal: BRASS }); }
  if (!A.door.open) plankDoor(K, back(A.door, 0.3), A.door);
  for (const a of [A.classroom, A.cave]) if (!a.open) K.sconce(back(a), 0, 5.3, { lit: true, metal: BRASS, power: 0.2 });
}

// A shut door of oak boards under a round head, on two iron hinges, with a ring to pull it by
function plankDoor(K, w, a) {
  const { bev, grid, merge, sweep, lathe } = K.geom, R = a.half + 0.02, top = x => a.spring + a.rise * Math.sqrt(Math.max(0, 1 - (x / a.half) ** 2)), n = 8, IRON = 'c#37332f/0.6/0.5', W = 2 * R / n, boards = [], joints = [];
  for (let i = 0; i < n; i++) { const x0 = -R + i * W, e = 0.016, xs = [x0, x0 + e, x0 + W / 4, x0 + W / 2, x0 + 3 * W / 4, x0 + W - e, x0 + W], y = [0.03, 0.05, 0.05, 0.05, 0.05, 0.05, 0.03]; boards.push(grid([0.02, 1.4, 2.8, 4.2, 5.4, 9].map(z => xs.map((x, k) => [x, y[k], Math.min(z, top(Math.max(-a.half, Math.min(a.half, x))) + 0.01)])), { flip: true })); }
  K.put(w, 'oak_light#8f6f4b', merge(boards)); K.put(w, IRON, merge([1.25, 4.5].flatMap(z => [sweep([[-R + 0.05, 0.065, z], [0.4, 0.065, z], [1.1, 0.065, z], [1.45, 0.065, z]], (t, j) => [0.075, 0.07, 0.05, 0.012][j], { seg: 8, sy: 0.25, caps: true }), ...[-1.9, -1.2, -0.5, 0.25, 0.9].map(x => lathe([[0.036, 0], [0.03, 0.02], [0, 0.028]], { seg: 10 }).rotateX(-Math.PI / 2).translate(x, 0.082, z))])));
  K.put(w, IRON, merge([lathe([[0, 0], [0.17, 0], [0.16, 0.025], [0.06, 0.05], [0, 0.05]], { seg: 24 }).rotateX(-Math.PI / 2).translate(1.35, 0.05, 3.1), sweep(Array.from({ length: 25 }, (_, i) => { const t = i / 24 * 2 * Math.PI; return [1.35 + 0.15 * Math.sin(t), 0.12, 2.96 + 0.15 * Math.cos(t)]; }), 0.018, { seg: 8 })]));
  w.block(-a.half, a.half, -0.3, 0.1, 0, 7);
}

// A bookcase let into an arch: oak sides and shelves with their front edges eased, and its head a shelf of its own
function bookcase(K, w, a, subject, run) {
  const x = a.half - 0.005, t = 0.09, d = a.deep - 0.14, top = 5.35, n = 5, z0 = 0.34, step = (top - z0) / n, bd = (x0, x1, y0, y1, z0, z1, g) => K.put(w, OAK, K.geom.bev(x0, x1, y0, y1, z0, z1, 0.012, { grain: g }));
  bd(-x, x, 0.006, 0.05, 0, top, 'z'); for (const s of [-1, 0, 1]) bd(s * (x - t / 2) - t / 2, s * (x - t / 2) + t / 2, 0.05, d, 0, top, 'z');
  bd(-x, x, 0.05, d - 0.05, 0, z0, 'x'); bd(-x, x, 0.03, d + 0.05, top, top + 0.09, 'x');
  // (two shelves are kept a little shorter, for a pot and a few books lying flat with something on them)
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x0 = s < 0 ? -x + t : t / 2, x1 = s < 0 ? -t / 2 : x - t, z = z0 + i * step, short = i === 3 && s > 0 ? 1.25 : i === 2 && s < 0 ? 0.8 : 0;
    bd(x0, x1, 0.05, d - 0.02, z - 0.07, z, 'x'); K.bookRow(w, x0 + 0.03, x1 - 0.03 - short, 0.1, z, step - 0.1, 0.992, { subject, run });
    if (short > 1) { K.bookStack(w, x1 - 0.66, 0.5, z, 3, { subject, run }); K.put(w, BRASS, vessel('bud', 0.42, { seg: 24 }), { at: [x1 - 0.66, 0.5, z + 0.37] }); } else if (short) K.put(w, a === ARCHES.books1 ? 'c#4d6a72/0.35' : 'c#8f5a3c/0.6', vessel('moon', 0.62, { seg: 32 }), { at: [x1 - 0.42, 0.5, z] }); }
  w.block(-x, x, 0, d, 0, top);
}

// A snail carved from the same limestone, on a turned stand: a shell wound in a true spiral, and a foot that lifts its head
function stoneSnail(K, w, x, y) {
  const { sweep, lathe, xf, merge } = K.geom, h = 2.75, turns = 3.6, N = 150, at = t => { const q = 0.66 * Math.exp(-0.13 * t), a = -1.9 - t; return [q * Math.cos(a), 0.05 + 0.1 * (1 - q / 0.66), q * Math.sin(a)]; };
  K.put(w, STONE, lathe([[0, 0], [0.74, 0], [0.74, 0.16], [0.68, 0.22], [0.6, 0.3], [0.5, 0.42], [0.45, 0.6], [0.44, h - 0.6], [0.5, h - 0.42], [0.62, h - 0.28], [0.68, h - 0.2], [0.68, h - 0.05], [0.66, h], [0, h]], { seg: 40 }), { at: [x, y, 0] });
  const shell = sweep(Array.from({ length: N }, (_, i) => at(i / (N - 1) * turns * 2 * Math.PI)), (t, j) => 0.28 * Math.exp(-0.13 * j / (N - 1) * turns * 2 * Math.PI) + 0.004, { seg: 18, caps: true });
  const foot = sweep([[-1.05, 0, 0.03], [-0.7, 0, 0.1], [-0.2, 0, 0.16], [0.35, 0, 0.17], [0.72, 0, 0.3], [0.93, 0, 0.62], [1.1, 0, 0.84], [1.24, 0, 0.86]], t => 0.03 + 0.19 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) * (t > 0.82 ? 1 - (t - 0.82) * 2.6 : 1), { seg: 16, bend: 0.12, caps: true });
  const horns = merge([-1, 1].flatMap(s => [sweep([[1.1, s * 0.06, 0.96], [1.18, s * 0.12, 1.14], [1.28, s * 0.17, 1.3]], t => 0.028 - 0.01 * t, { seg: 8, bend: true }), lathe([[0, -0.045], [0.032, -0.032], [0.045, 0], [0.032, 0.032], [0, 0.045]], { seg: 10 }).translate(1.28, s * 0.17, 1.32)]));
  const worn = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [q, r, v] = [p.getX(i), p.getY(i), p.getZ(i)], k = 0.011 * (Math.sin(q * 9 + r * 7) + Math.sin(v * 11 - q * 5 + 1) + 0.6 * Math.sin(r * 17 + v * 13 + q * 15)); p.setXYZ(i, q + k, r + k * 0.8, v - k * 0.6); } return g; };      // (weathered: its surface is not quite even)
  K.put(w, 'plaster#a89a7c', merge([xf(shell, { at: [-0.14, 0, 0.98] }), foot, horns].map(worn)), { s: 0.62, at: [x, y, h], rz: 0.35 });
  w.block(x - 0.7, x + 0.7, y - 0.7, y + 0.7, 0, h + 1);
}
