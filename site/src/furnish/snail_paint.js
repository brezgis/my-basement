// The procession on the walls of the Snail Walk: snails from the margins of two painted books, walking on a fine vine that
// rises and falls, climbs over the bookcase and goes on down the steps. Most go the way of the cinema. The grey one and the red
// one face the other way in their book, so they walk back toward the tree. None is mirrored, and none is painted twice.
import * as THREE from 'three';
import { wallPaint } from 'shared/wallpaint.js';
import { WALK, ARCHES } from '../buildings/snail_walk.js';

// where each is in assets/tex/walk_snails.webp
const CELLS = [[0.00488, 0.32465, 0.24023, 0.22483, 0.5264], [0.25488, 0.32465, 0.24023, 0.2092, 0.4898], [0.50488, 0.32465, 0.24023, 0.20747, 0.4858], [0.75488, 0.32465, 0.24023, 0.16753, 0.3923], [0.00488, 0.6441, 0.24023, 0.22656, 0.5305], [0.25488, 0.65799, 0.24023, 0.21788, 0.5102], [0.50488, 0.65799, 0.24023, 0.20052, 0.4695], [0.75488, 0.65799, 0.24023, 0.21267, 0.498], [0.00488, 0.88021, 0.22217, 0.20486, 0.5187], [0.25488, 0.88021, 0.19629, 0.20486, 0.5871], [0.50488, 0.88021, 0.14648, 0.1033, 0.3967], [0.66113, 0.88021, 0.14648, 0.08247, 0.3167], [0.81738, 0.88021, 0.08398, 0.12413, 0.8314], [0.91113, 0.88021, 0.08398, 0.19184, 1.2849]];
const [RED, PINK, BLUE, BROWN, GREY, LEFT_COLUMN, RIGHT_COLUMN, ORANGE, SOLDIER, FOE, ROOF_RIGHT, ROOF_LEFT, OLDEST, GREEN] = Array.from({ length: 14 }, (_, i) => i);
const band = (a, z) => [a / 1152 + 0.003, z / 1152 - 0.003], INK = band(1024, 1088), LEAF = band(1088, 1120), BERRY = band(1120, 1152);
const PROCESSION = { label: 'look at the snails', title: 'A procession of snails', kicker: 'Painted in Paris between 1505 and 1515', text: 'These snails climb the vines in the margins of a book of chants for walking in procession. It was made for the Dominican house at Poissy. Here they walk on a new vine, and most of them have been turned a little so that they stand on it.', foot: 'Processional, Lewis E 7, Free Library of Philadelphia. Public domain.' };
const PAIR = { label: 'look at the two snails', title: 'Two snails that carry columns', kicker: 'Probably painted in Dijon in 1518', text: 'In their book these two carry the columns of a painted frame on their shells. Here they carry an arch.', foot: 'Book of Hours of Étienne Thirion, 1945-65-14, Philadelphia Museum of Art. Public domain.' };
const FIGHT = { label: 'look at the fight', title: 'The Snwar', kicker: 'Painted in French Flanders in the early 14th century', text: 'People with weapons face snails in the margins of many books from this time. Nobody knows for certain why. In the book the soldier is the larger of the two. On this wall he is not.', foot: 'Book of Hours, W.90, folio 134r, Walters Art Museum, Baltimore. CC0.' };
const OLDEST_CARD = { label: 'look at the oldest snail', title: 'The oldest snail in the hall', kicker: 'Probably painted in Bologna between 1275 and 1299', text: 'This snail comes from a book of treatises by Albertano da Brescia and others. It is more than two hundred years older than most of the snails behind it, and it has nearly reached the cinema.', foot: 'Lewis E 1, folio 57r, Free Library of Philadelphia. Public domain.' };
const ROOF = { label: 'look at the two snails', title: 'Two snails on a roof', kicker: 'Probably painted in Dijon in 1518', text: 'In their book these two meet on a painted roof. Here they meet on top of a bookcase.', foot: 'Book of Hours of Étienne Thirion, 1945-65-14, folio 33r, Philadelphia Museum of Art. Public domain.' };
const GREEN_CARD = { label: 'look at the green snail', title: 'A snail that climbs', kicker: 'Painted about 1500, perhaps in Tours', text: 'It climbs straight up in the margin of its book, and here it climbs beside a doorway.', foot: 'Book of Hours, 1949-83-1, folio 19r, Philadelphia Museum of Art. Public domain.' };

const OVER = 0.44;      // (how far over the edge of an arch the vine goes)
const wave = s => 4.45 + 0.13 * Math.sin(s * 0.83 + 0.6) + 0.05 * Math.sin(s * 2.1);      // the height of the vine over the floor's line
const over = (a, t, x = OVER, z = OVER) => { const c = Math.cos(t), p = 2 / (a.power ?? 2); return [a.s - (a.half + x) * Math.sign(c) * Math.abs(c) ** p, a.spring + (a.rise + z) * Math.sin(t) ** p]; };      // t: 0 at the near side of the arch, half a turn at the far one
const run = (s0, s1) => { const n = Math.ceil((s1 - s0) / 0.12); return Array.from({ length: n + 1 }, (_, i) => { const s = s0 + (s1 - s0) * i / n; return [s, wave(s)]; }); };
const round = (p, q) => Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8, c = [q[0], p[1]]; return [0, 1].map(k => (1 - t) ** 2 * p[k] + 2 * t * (1 - t) * c[k] + t * t * q[k]); });      // (a corner made round)
const STROKE = t => 0.038 + 0.007 * Math.sin(t * 31);

export default function (f) {
  const P = WALK.way, A = ARCHES, T = WALK.turned, b1 = A.books1, lines = [], figures = [];
  const vine = (side, pts) => lines.push({ side, pts, w: STROKE });
  // tendrils that curl like shells, now above the vine and now under it
  const curl = (side, s, size, way, dir, z = wave(s)) => lines.push({ side, pts: Array.from({ length: 44 }, (_, i) => { const t = i / 43, a = t * 9.2, r = size * (1 - t) ** 0.8; return [s + way * size * 0.9 - way * r * Math.sin(a), z + dir * size - dir * r * Math.cos(a)]; }), w: t => 0.032 * (1 - 0.6 * t) });
  // a sprig: a short stem with a few pointed leaves and three berries
  const sprig = (side, s, way, dir) => { const z = wave(s), stem = t => [s + way * (0.5 * t), z + dir * (0.34 * t - 0.1 * t * t)], leaf = (t, a, l) => { const [x, y] = stem(t); lines.push({ side, ink: LEAF, pts: Array.from({ length: 13 }, (_, i) => { const q = i / 12, e = a + 0.5 * q; return [x + way * l * q * Math.cos(e), y + dir * l * q * Math.sin(e)]; }), w: q => 0.105 * Math.sin(Math.PI * q ** 0.75) + 0.004 }); };
    lines.push({ side, pts: Array.from({ length: 12 }, (_, i) => stem(i / 11)), w: t => 0.026 - 0.01 * t }); leaf(0.35, 1.5, 0.24); leaf(0.55, -0.9, 0.23); leaf(0.98, 0.1, 0.28);
    for (const [x, y] of [[0.36, 0.42], [0.45, 0.47], [0.34, 0.52]]) lines.push({ side, ink: BERRY, pts: Array.from({ length: 11 }, (_, i) => [s + way * x + 0.036 * (i / 5 - 1), z + dir * y]), w: q => 0.076 * Math.sqrt(Math.max(0, 1 - (2 * q - 1) ** 2)) + 0.002 }); };
  // a snail on the vine, its foot along it
  const on = (cell, side, s, w) => figures.push({ cell, s, side, z: wave(s) - 0.012, w, turn: (side === 'L' ? 1 : -1) * Math.atan((wave(s + 0.2) - wave(s - 0.2)) / 0.4) * 57.3 });

  // ---- the left wall, toward the cinema ----
  { const w0 = b1.s - b1.half - OVER - 0.42, w1 = b1.s + b1.half + OVER + 0.42, a0 = [w0, wave(w0)], a1 = [w1, wave(w1)], climb = Array.from({ length: 61 }, (_, i) => over(b1, Math.PI * i / 60));
    const up = [climb[0][0], Math.max(climb[0][1], a0[1] + 0.35)], down = [climb[60][0], Math.max(climb[60][1], a1[1] + 0.35)], top = climb.filter(p => p[1] > Math.max(up[1], down[1]) + 0.02);
    vine('L', run(3.3, A.classroom.s - A.classroom.half - 0.5)); vine('L', [...run(A.classroom.s + A.classroom.half + 0.5, w0), ...round(a0, up), up, ...top, down, ...round(a1, down).reverse(), ...run(w1, T + 5.9)]); }
  on(BROWN, 'L', 4.72, 1.35); on(PINK, 'L', 12.03, 1.18); on(BLUE, 'L', T + 2.9, 1.35);
  { const t = Math.PI * 0.27, p = over(b1, t), q = over(b1, t + 0.05); figures.push({ cell: ORANGE, side: 'L', s: p[0], z: p[1], w: 1.02, turn: Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.3 }); }
  for (const [s, size, way, dir] of [[3.5, 0.15, -1, 1], [11.5, 0.11, -1, 1], [20.9, 0.18, 1, -1], [27.6, 0.19, 1, -1], [31.3, 0.16, -1, 1], [T + 0.9, 0.15, -1, -1], [T + 5.6, 0.16, 1, 1]]) curl('L', s, size, way, dir);
  sprig('L', 24.3, 1, 1); sprig('L', 35.2, -1, -1);
  // and lower down the red one, on its way back to the tree
  vine('L', run(T + 12.75, T + 17.6)); on(RED, 'L', T + 15.0, 1.4); curl('L', T + 12.95, 0.15, -1, -1); sprig('L', T + 16.9, 1, 1);

  // ---- the right wall: the grey one, alone where the hall turns, and seen first from the tree ----
  vine('R', run(19.4, 35.0)); on(GREY, 'R', 28.0, 1.5); for (const [s, size, way, dir] of [[19.6, 0.16, -1, 1], [23.4, 0.17, 1, -1], [34.8, 0.17, 1, 1]]) curl('R', s, size, way, dir); sprig('R', 21.2, 1, 1); sprig('R', 32.6, 1, -1);
  // the pair, one on each side of the arch over the bench, with a painted arch on their shells
  { const a = A.bench, w = 1.2, x = a.half + 1.15, z = 3.62, near = a.s - x, far = a.s + x;
    figures.push({ cell: RIGHT_COLUMN, side: 'R', s: near + 0.09 * w, z, w }, { cell: LEFT_COLUMN, side: 'R', s: far - 0.1 * w, z, w });
    for (const [s, sg] of [[near, 1], [far, -1]]) { lines.push({ side: 'R', pts: Array.from({ length: 15 }, (_, i) => [s - sg * 0.62 + sg * 1.35 * i / 14, z + 0.01 + 0.025 * Math.sin(i * 0.7)]), w: STROKE }); }
    const foot = z + 0.5 * w; for (const d of [-0.11, 0.11]) lines.push({ side: 'R', pts: [[near - d, foot], [near - d, (foot + a.spring) / 2], ...Array.from({ length: 71 }, (_, i) => over(a, Math.PI * i / 70, 1.15 + d, 0.56 + d * 0.8)), [far + d, (foot + a.spring) / 2], [far + d, foot]], w: 0.03 }); }

  // ---- round the corner: the fight, with a good distance between the two and nothing under them ----
  figures.push({ cell: FOE, side: 'R', s: T + 18.9, z: 3.82, w: 2.45, card: FIGHT }, { cell: SOLDIER, side: 'R', s: T + 14.4, z: 3.98, w: 1.82, card: FIGHT });
  // the oldest, by itself near the cinema, as if it had set out first
  vine('R', run(T + 24.6, T + 26.5)); figures.push({ cell: OLDEST, side: 'R', s: T + 25.7, z: wave(T + 25.7) - 0.012, w: 0.62, card: OLDEST_CARD });
  // two that meet on top of the bookcase, and one that climbs beside the doorway
  { const a = A.books2, z = a.spring + a.rise + 0.37; figures.push({ cell: ROOF_RIGHT, side: 'L', s: a.s - 0.98, z, w: 0.95, card: ROOF }, { cell: ROOF_LEFT, side: 'L', s: a.s + 0.2, z, w: 0.95, card: ROOF }); }
  { const a = A.door, w = 0.5; figures.push({ cell: GREEN, side: 'R', s: a.s + a.half + 0.36 + w / 2, z: 4.0, w, card: GREEN_CARD }); }

  for (const q of figures) { const pair = q.cell === LEFT_COLUMN || q.cell === RIGHT_COLUMN; f.label(P.frame(q.s, q.side), 0, 0.15, q.z + 0.3, { ...(q.card ?? (pair ? PAIR : PROCESSION)), size: 0.7, reach: 5.5 }); }
  f.later(ctx => { const wall = (s, side, z) => { const [X, Y, h] = P.wall(s, side, z, 0.02); return new THREE.Vector3(Y, h, X); };
    // in two pieces, as the hall is drawn: what is before the corner, and what is round it
    const part = (lo, hi, zone) => wallPaint(ctx, { src: 'assets/tex/walk_snails.webp', cells: CELLS, ink: INK, wall, zone, figures: figures.filter(q => q.s >= lo && q.s < hi), lines: lines.map(l => ({ ...l, pts: l.pts.filter(p => p[0] >= lo - 0.07 && p[0] < hi + 0.07) })).filter(l => l.pts.length > 2) });
    part(-1, T, `r:${WALK.upper}:big`); part(T, 999, `r:${WALK.lower}:big`); });
}
