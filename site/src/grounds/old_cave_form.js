// The Old Cave's shape: one field over the rock, below nought in the air of the cave and above it in the stone, from which
// everything else is taken: the skin (one body of rock with the cliff: buildings/cliff-field.js), the floor and what stops the
// visitor, the boxes it is lit and drawn by (buildings/old-cave-shell.js), and where each thing in it stands (PLAN, read by
// old_cave.js, old_cave_life.js and grounds_edges.js). No imports but the engine's sums: a worker loads it.
//
// It is a sequence, not a room. The mouth is a slot along a bedding plane in the back of the east walk's last landing
// (buildings/cliff-field.js cuts it in the cliff). The way in bends at once, north under a low roof with the floor dipping,
// and back west, so that from the mouth there is only rock and a little firelight on it; then a widening where the first
// hands are stencilled, north again round a hanging curtain of flowstone you squeeze past, and out north-east into the
// chamber. The chamber is a gallery, long and pinched in the middle: the near end a dry shelf with the hearth and the long
// painted wall above a ledge (the Hall of the Bulls at Lascaux: the herd on the bellied upper wall, the soft rock below
// eaten back into a shadow); four natural steps down through the pinch to the wet far end, where a cascade of flowstone
// comes down the end wall out of an aven, gours (rimstone pools) terrace down from its foot, each spilling into the next,
// to the broad pool of the olms; and up the aven a ragged hole to the sky, its shaft of day down onto the water (Jomblang
// in miniature). A low alcove opens behind the column at the pinch, the Green Sleeper on its back wall.
//
//          N (+Y, into the island)
//                       alcove
//      ______________  (Sleeper)  ______________
//     /  painted wall    |col|        gours  cascade\
//    | dappled   hearth  pinch  steps  ~pool~ (aven) |   wet end, the drop beyond it to the east
//     \__ Oracle ________  Shaft  Return __slab_____/
//        \  \ (squeeze)                 E (+X along the front)
//         \  \__ widening ___ the stoop
//                               \__ mouth (the walk's last landing)
//
// Coordinates: the plan's feet (X along the front, Y back into the rock, h up), as spanya.js. The gallery's own frame:
// t along it from the middle of the near end (toward the far end, east-north-east), s across it (north positive).

import { strata } from '../../../engine/src/rock/field.js';

const D = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

// value noise and a few octaves of it (smooth, in [-1, 1] or so)
function hash(i, j, k) { let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h & 0xffff) / 32767.5 - 1; }
function vnoise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const a = hash(i, j, k), b = hash(i + 1, j, k), c = hash(i, j + 1, k), d = hash(i + 1, j + 1, k);
  const e = hash(i, j, k + 1), f = hash(i + 1, j, k + 1), g = hash(i, j + 1, k + 1), h = hash(i + 1, j + 1, k + 1);
  const x0 = a + (b - a) * u, x1 = c + (d - c) * u, x2 = e + (f - e) * u, x3 = g + (h - g) * u;
  return (x0 + (x1 - x0) * v) + ((x2 + (x3 - x2) * v) - (x0 + (x1 - x0) * v)) * w;
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.6 + vnoise(x * 2.03 + 7.1, y * 2.03, z * 2.03 + 3.3) * 0.28 + vnoise(x * 4.1 + 1.7, y * 4.1 + 9.2, z * 4.1) * 0.12;

// ---- the plan: where everything is, in the gallery's (t, s) and heights over the mouth's floor ----------------------
// (the near end's middle is 21 ft in and 9 ft west of the mouth; the gallery runs east-north-east from it)
export const FRAME = { c1: [-8.94, 21.04], g: [0.947, 0.322] };
export const PLAN = {
  // the way in: points of its middle line (from the mouth, plan feet), and at each the floor (over the mouth's), the half
  // width, and how high the middle of its section and how tall half of it is (the roof is f + c + v over the mouth's floor)
  way: [
    { p: [0, 0], f: -0.03, w: 3.5, c: 3.3, v: 5.4 },      // the mouth (its slot is the cliff's: cliff-field.js)
    { p: [-2.6, 1.5], f: -0.12, w: 2.7, c: 2.7, v: 4.9 },
    { p: [-4.0, 4.1], f: -0.3, w: 2.45, c: 2.2, v: 5.35 }, // the first bend, north, and the stoop, the floor dipping
    { p: [-6.7, 5.9], f: -0.45, w: 2.45, c: 2.2, v: 5.35 },
    { p: [-9.8, 6.6], f: -0.5, w: 2.5, c: 2.3, v: 5.3 },   // back west
    { p: [-12.2, 8.3], f: -0.35, w: 3.4, c: 2.8, v: 5.2 }, // the widening: the first hands
    { p: [-14.0, 10.9], f: -0.15, w: 2.4, c: 2.9, v: 4.9 },// the squeeze, past the curtain
    { p: [-14.7, 13.4], f: -0.05, w: 2.8, c: 3.0, v: 5.2 },
    { p: [-13.3, 15.2], f: 0, w: 3.3, c: 3.2, v: 5.8 },    // and out into the near end
  ],
  // the chamber, as overlapping rounded lobes: centre (t, s), half length a (along t), half width b, its own floor f
  // (for c: the height of its widest over that), half height v
  lobes: [
    { id: 'near', t: -1.0, s: 0.7, a: 7.6, b: 7.2, f: 0, c: 2.4, v: 9.0 },
    { id: 'west', t: -5.0, s: -0.4, a: 2.8, b: 4.3, f: 0, c: 2.4, v: 5.8 },
    { id: 'pinch', t: 6.4, s: 0.3, a: 2.6, b: 3.3, f: -0.3, c: 3.0, v: 5.4 },
    { id: 'wet', t: 10.4, s: 0.2, a: 3.4, b: 4.4, f: -1.3, c: 2.6, v: 6.8 },
    { id: 'far', t: 15.6, s: 1.2, a: 5.0, b: 5.4, f: -2.6, c: 2.7, v: 8.6 },
    { id: 'alcove', t: 6.0, s: 6.0, a: 3.7, b: 3.0, f: 0, c: 2.2, v: 5.3, across: true },      // (its long axis across the gallery)
    { id: 'bells', t: -4.6, s: -2.0, a: 1.7, b: 1.5, f: 6.4, c: 2.0, v: 1.6 },                   // a bell-hole in the roof over the way in: the bats
  ],
  // the floor's steps from the shelf down to the wet end: where each riser is along t, and the drop at each
  steps: { at: [6.9, 8.3, 9.7, 11.1], drop: 0.65 },
  // the aven: up from over the broad pool, leaning out east to the cliff's face; its axis [t, s, h], radius at each
  aven: [[18.6, -0.3, 4.1, 3.1], [25.3, -3.0, 16.1, 2.5], [28.7, -4.4, 22.1, 2.1], [31.8, -5.6, 28.0, 2.0]],
  // the gours, from the foot of the cascade down to the broad pool: centre (t, s), half axes, turned (deg), water level
  pools: [
    { id: 'A', t: 19.3, s: 3.9, a: 1.2, b: 0.9, rot: 30, water: -1.12 },
    { id: 'B', t: 18.55, s: 2.75, a: 1.3, b: 0.95, rot: 10, water: -1.62 },
    { id: 'C', t: 18.0, s: 1.3, a: 1.05, b: 1.2, rot: -20, water: -2.12 },
    { id: 'D', t: 15.0, s: 1.1, a: 2.35, b: 1.95, rot: 4, water: -2.52, olms: true },      // the broad pool
  ],
  column: { t: 9.0, s: 2.6, r: 0.75 },                     // where vault and floor have grown together, at the alcove's mouth
  hearth: { t: -0.7, s: -0.7 },
  seats: [[35, 3.8], [140, 3.7], [215, 3.8], [305, 3.9]],  // round the hearth: bearing in the gallery's frame (0 = +t), how far
  // stone lamps (hollowed stones on boulders) by the paintings: (t, s), and how strongly each burns
  lamps: [{ t: -0.4, s: 5.6, p: 0.9 }, { t: -6.4, s: 1.9, p: 1.0 }, { t: -4.0, s: -4.4, p: 0.8 }, { t: 5.3, s: -2.5, p: 1.0 }, { t: 12.3, s: -3.4, p: 1.5 }, { t: 13.2, s: 4.6, p: 1.9 }, { t: 7.9, s: 7.4, p: 0.9 }],
  niche: { way: 5.7, side: -1, p: 0.85 },                      // and a small one on a ledge in the way in's widening, by the first hands
  // the slab fallen from the roof and leaning on the wet end's south wall; the stalagmite bosses
  slab: { t: 17.2, s: -3.6, len: 3.8, wide: 2.4, thick: 0.7, lean: 52 },
  bosses: [{ t: -6.8, s: 4.0, r: 0.8, h: 2.2 }, { t: 12.4, s: -4.0, r: 0.55, h: 1.3 }, { t: 19.6, s: -1.4, r: 0.7, h: 1.8 }],
  curtain: { way: 6, at: 0.95, len: 3.2, low: 3.3 },        // hanging in the squeeze, toward its right going in
  ledge: { t0: -5.4, t1: 4.0, s: 6.3, h: 2.3 },             // the lip of rock along the painted wall; under it the softer rock eaten back
  cascade: { t: 20.0, s: 2.8, w: 5.0 },                     // flowstone down the end wall out of the aven (pale, wet)
  // the paintings (old_cave_panels.js): a point on the wall in the gallery's frame (t, s; or on the way in: way, the
  // side 1 right going in), the way the wall faces (deg in the gallery's frame, into the room), the bottom edge's height
  // over the mouth's floor, the width; card false for the small signs
  paintings: [
    { id: 'turing', t: -0.6, s: 6.3, face: 268, h0: 4.1, w: 8.4 },      // the Great Tape-Beast, the length of the painted wall
    { id: 'ants', t: -0.9, s: 5.6, face: 268, h0: 1.5, w: 4.3 },        // the short way, along its foot, over the ledge's lip
    { id: 'signs_low', t: 3.4, s: 5.8, face: 250, h0: 2.6, w: 1.4, card: false },
    { id: 'word2vec', t: 4.8, s: 5.0, face: 240, h0: 3.2, w: 3.0 },
    { id: 'dappled', t: -7.7, s: 1.4, face: 0, h0: 2.7, w: 3.9 },        // the west end
    { id: 'signs_high', t: -7.8, s: 0.9, face: 0, h0: 6.4, w: 2.6, card: false },
    { id: 'eliza', t: -6.4, s: -4.0, face: 40, h0: 2.8, w: 3.1 },
    { id: 'hands', way: 5, side: -1, face: 0, h0: 2.2, w: 3.1 },          // the Signatures, in the way in's widening
    { id: 'signs_hand', way: 4.55, side: 1, face: 0, h0: 2.9, w: 0.9, card: false },      // a lone hand, a step away across it
    { id: 'chomsky', t: 6.5, s: 9.0, face: 268, h0: 1.6, w: 2.2 },      // the Green Sleeper, on the alcove's back wall, behind the column
    { id: 'xor', t: 7.8, s: -3.4, face: 90, h0: 2.2, w: 4.6 },           // the Shaft Scene, on the pinch's south wall...
    { id: 'backprop', t: 13.0, s: -4.3, face: 95, h0: 0.2, w: 2.5 },     // ...and the Return on the next wall, past the corner
    { id: 'bug', t: 14.4, s: -4.0, face: 100, h0: -1.6, w: 1.4 },        // the First Bug, low, by the salamander's wet stone
    { id: 'murmuration', t: 20.0, s: -1.2, face: 180, h0: 0.4, w: 4.0 }, // the Wheeling Herd, on the end wall by the cascade
  ],
  salamander: { t: 13.9, s: -4.2, h: -0.9 },               // on the wet stone by the Return
  bats: { t: -4.6, s: -2.0 },                              // in the bell-hole
  glow: { t0: 10, t1: 21, h0: 5.0 },                       // glow-worm threads on the wet end's roof
};

// ---- the field ------------------------------------------------------------------------------------------------------
// caveForm(M): M is the mouth (cliff-plan.js: FIT.mouth, { X, Y, floor, n, ring }). Returns the field and the frame:
//   sdf(X, Y, h)        signed distance, nought on the rock's face, below in the air; sdf(X, Y, h, true): without the small
//                       roughness (for what stops the visitor, worked out at build)
//   floorAt(X, Y)       the floor's height (absolute h) where the cave is
//   P(t, s) -> [X, Y]   the gallery's frame;  wayAt(i) -> { X, Y, dir }  a point of the way in (fractional i)
//   box                 the bounds of the air, for meshing
//   tone(X, Y, h)       [r, g, b] the rock's colour there over its own (damp, soot, calcite)
export function caveForm(M) {
  const F0 = M.floor, OX = M.X, OY = M.Y, n = M.n, inn = [-n[0], -n[1]], e = [-n[1], n[0]];      // (e: across the mouth, toward its north side)
  const g = FRAME.g, gp = [-g[1], g[0]], C1 = [OX + FRAME.c1[0], OY + FRAME.c1[1]];
  const P = (t, s) => [C1[0] + g[0] * t + gp[0] * s, C1[1] + g[1] * t + gp[1] * s];
  const TS = (X, Y) => { const dx = X - C1[0], dy = Y - C1[1]; return [dx * g[0] + dy * g[1], dx * gp[0] + dy * gp[1]]; };
  const dirOf = deg => [g[0] * Math.cos(deg * D) + gp[0] * Math.sin(deg * D), g[1] * Math.cos(deg * D) + gp[1] * Math.sin(deg * D)];

  // the way in: its middle line as a smooth curve through the points (Catmull-Rom, 6 pieces a span), each piece carrying
  // its section's numbers
  const W = PLAN.way.map(w => ({ ...w, X: OX + w.p[0], Y: OY + w.p[1] }));
  const segs = [];
  { const K = 6, pts = [];
    const cr = (a, b, c, d, u, k) => 0.5 * ((2 * b[k]) + (-a[k] + c[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * u * u * u);
    for (let i = 0; i < W.length - 1; i++) for (let k = 0; k < K; k++) {
      const a = W[Math.max(0, i - 1)], b = W[i], c = W[i + 1], d = W[Math.min(W.length - 1, i + 2)], u = k / K, m = u * u * (3 - 2 * u);
      const q = { X: cr([a.X], [b.X], [c.X], [d.X], u, 0), Y: cr([a.Y], [b.Y], [c.Y], [d.Y], u, 0), i: i + u };
      for (const key of ['f', 'w', 'c', 'v']) q[key] = b[key] + (c[key] - b[key]) * m;
      pts.push(q);
    }
    pts.push({ ...W.at(-1), i: W.length - 1 });
    for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], dx = B.X - A.X, dy = B.Y - A.Y, L2 = dx * dx + dy * dy, r = Math.max(A.w, B.w) + 1.5;
      segs.push({ A, B, dx, dy, L2, x0: Math.min(A.X, B.X) - r, x1: Math.max(A.X, B.X) + r, y0: Math.min(A.Y, B.Y) - r, y1: Math.max(A.Y, B.Y) + r }); }
  }
  const wayAt = fi => { const s = segs.find(q => fi >= q.A.i && fi <= q.B.i) ?? segs.at(-1), u = clamp((fi - s.A.i) / (s.B.i - s.A.i), 0, 1), L = Math.sqrt(s.L2);
    return { X: s.A.X + s.dx * u, Y: s.A.Y + s.dy * u, dir: [s.dx / L, s.dy / L], f: F0 + s.A.f + (s.B.f - s.A.f) * u, w: s.A.w + (s.B.w - s.A.w) * u }; };
  // nearest point of the way in: [plan distance, its section's numbers]
  const near = { d: 0, f: 0, w: 0, c: 0, v: 0, u: 0 };
  function nearWay(X, Y) {
    let best = 1e9, bs = null, bu = 0;
    for (const s of segs) {
      if (X < s.x0 || X > s.x1 || Y < s.y0 || Y > s.y1) continue;
      const u = clamp(((X - s.A.X) * s.dx + (Y - s.A.Y) * s.dy) / s.L2, 0, 1), px = s.A.X + s.dx * u - X, py = s.A.Y + s.dy * u - Y, d2 = px * px + py * py;
      if (d2 < best) { best = d2; bs = s; bu = u; }
    }
    if (!bs) { near.d = 1e9; return near; }
    const A = bs.A, B = bs.B; near.d = Math.sqrt(best); near.u = A.i + (B.i - A.i) * bu;
    near.f = A.f + (B.f - A.f) * bu; near.w = A.w + (B.w - A.w) * bu; near.c = A.c + (B.c - A.c) * bu; near.v = A.v + (B.v - A.v) * bu;
    return near;
  }
  // an ellipse's distance (iq's bound), 2D and 3D
  const ell2 = (x, y, a, b) => { const k0 = Math.hypot(x / a, y / b), k1 = Math.hypot(x / (a * a), y / (b * b)); return k1 < 1e-9 ? -Math.min(a, b) : k0 * (k0 - 1) / k1; };
  const ell3 = (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };

  // the mouth: the slot's outline in the cliff (in its own plane: across, up), a little larger, run back into the rock
  // (across it, and over its floor: eroded along a bedding plane, low on the south side and high on the north, where the foot is eaten in)
  const ring = [[-2.9, -0.6], [-2.85, 1.6], [-2.5, 3.5], [-1.5, 4.9], [-0.1, 6.0], [1.1, 7.3], [2.1, 7.9], [2.9, 7.1], [3.15, 5.0], [3.35, 2.6], [3.7, 1.1], [3.4, -0.6]];
  const poly = (u, z) => {      // signed distance to the outline (in the plane)
    let d = 1e9, inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[j], [bx, by] = ring[i], ex = bx - ax, ey = by - ay, wx = u - ax, wy = z - ay, l = ex * ex + ey * ey, k = l ? clamp((wx * ex + wy * ey) / l, 0, 1) : 0, dx = wx - ex * k, dy = wy - ey * k;
      d = Math.min(d, dx * dx + dy * dy);
      if ((ay > z) !== (by > z) && u < ax + (z - ay) * ex / ey) inside = !inside;
    }
    return (inside ? -1 : 1) * Math.sqrt(d);
  };
  const mouthD = (X, Y, h) => {
    const dx = X - OX, dy = Y - OY, q = dx * inn[0] + dy * inn[1];
    if (q > 5 || q < -4) return 9;
    return Math.max(poly(dx * e[0] + dy * e[1], h - F0) - 0.35, -q - 3, q - 2.6);
  };

  // the floor, over the mouth's: the way in's dip, the steps down the gallery, the gours on their mound
  const ST = PLAN.steps, pools = PLAN.pools.map(p => { const [X, Y] = P(p.t, p.s), r = p.rot * D; return { ...p, X, Y, ca: Math.cos(r), sa: Math.sin(r), reach: Math.max(p.a, p.b) * 1.2 + 2.5 }; });
  const poolLocal = (p, t, s) => { const dt = t - p.t, ds = s - p.s, x = dt * p.ca + ds * p.sa, y = -dt * p.sa + ds * p.ca, an = Math.atan2(y / p.b, x / p.a);
    const lob = 1 + 0.08 * Math.sin(3 * an + p.t) + 0.05 * Math.sin(5 * an + p.s * 2) + 0.03 * Math.sin(9 * an);
    return Math.hypot(x / p.a, y / p.b) / lob; };      // (1 at its rim's inner edge, lobed)
  function floorOf(X, Y, wayD) {
    const [t, s] = TS(X, Y);
    let f = 0;
    for (let k = 0; k < ST.at.length; k++) f -= ST.drop * sstep(-0.18, 0.18, t - ST.at[k] + 0.35 * Math.sin(s * 0.8 + k * 1.7) + 0.15 * Math.sin(s * 2.1 + k));
    // the mound the gours stand on: each pool's rim a little over its water, falling away below it
    let rim = -9, inPool = null, pr = 9;
    for (const p of pools) { if (Math.abs(t - p.t) > p.reach || Math.abs(s - p.s) > p.reach) continue; const r = poolLocal(p, t, s), out = (r - 1) * Math.min(p.a, p.b);
      rim = Math.max(rim, p.water + 0.07 - 1.15 * Math.max(0, out - 0.28) - 0.04 * sstep(0, 0.28, out));
      if (r < pr) { pr = r; inPool = p; } }
    f = Math.max(f, rim);
    if (inPool && pr < 1) f = Math.min(f, inPool.water - 0.55 * (1 - pr * pr) - 0.03);      // (a bowl, the water over it)
    // the way in's dip, where it is nearer than the chamber
    if (wayD !== undefined && wayD.w > 0) f = f * (1 - wayD.w) + wayD.f * wayD.w;
    return F0 + f;
  }
  const wayWeight = { w: 0, f: 0 };
  function floorAt(X, Y) {
    const nw = nearWay(X, Y), [t, s] = TS(X, Y);
    // the way in's own floor, fading into the chamber's over its last few feet (they meet level)
    wayWeight.f = nw.f; wayWeight.w = nw.d > 1e8 ? 0 : sstep(nw.w + 3.5, nw.w + 0.5, nw.d) * (1 - sstep(-7.5, -4.5, t) * sstep(-7, -3, s));
    return floorOf(X, Y, wayWeight);
  }

  // the gallery's lobes, each in its own turned frame
  const LB = PLAN.lobes.map(L => { const [X, Y] = P(L.t, L.s); return { ...L, X, Y }; });
  const AV = PLAN.aven.map(([t, s, h, r]) => { const [X, Y] = P(t, s); return { X, Y, h: F0 + h, r }; });
  const SL = PLAN.slab, [slX, slY] = P(SL.t, SL.s), BO = PLAN.bosses.map(b => { const [X, Y] = P(b.t, b.s); return { ...b, X, Y }; });
  const slF = floorOf(slX, slY); for (const b of BO) b.fl = floorOf(b.X, b.Y);
  const CU = PLAN.curtain, cw = wayAt(CU.way), cuN = [cw.dir[1], -cw.dir[0]];
  const LE = PLAN.ledge, CA = PLAN.cascade;
  // (the paintings' walls are kept smooth: where each stands, roughly)
  const PA = PLAN.paintings.map(p => { let X, Y, f = F0; if (p.way !== undefined) { const w = wayAt(p.way); X = w.X + w.dir[1] * p.side * w.w * 0.9; Y = w.Y - w.dir[0] * p.side * w.w * 0.9; } else [X, Y] = P(p.t, p.s); return { X, Y, h0: F0 + p.h0, h1: F0 + p.h0 + p.w / 1.2 + 0.3, r: p.w / 2 + 1.0 }; });
  const calm = (X, Y, h) => { let k = 1; for (const p of PA) { const d = Math.hypot(X - p.X, Y - p.Y); if (d < p.r + 2.8 && h > p.h0 - 2.2 && h < p.h1 + 2.2) k = Math.min(k, 1 - 0.9 * (1 - sstep(p.r + 0.4, p.r + 2.8, d)) * sstep(p.h0 - 2.2, p.h0 - 0.5, h) * sstep(p.h1 + 2.2, p.h1 + 0.5, h)); } return k; };

  function voidD(X, Y, h, nw) {
    // the way in: an elliptical section about its middle line, its floor cut level below
    let d = 9;
    if (nw.d < 1e8) { const fl = F0 + nw.f, dz = h - (fl + nw.c); d = ell2(nw.d, dz, nw.w, nw.v); }
    d = smin(d, mouthD(X, Y, h), 0.9);
    // the chamber's lobes, run into one another
    const [t, s] = TS(X, Y);
    let dc = 9;
    for (const L of LB) {
      let x = t - L.t, y = s - L.s; if (L.across) { const q = x; x = y; y = -q; }
      const z = h - (F0 + L.f + L.c), hz = z > 0 ? L.v : L.c + 1.5;      // (below its widest the lobe goes down past the floor, which cuts it)
      if (Math.abs(x) > L.a + 4 || Math.abs(y) > L.b + 4) continue;
      dc = smin(dc, ell3(x, y, z, L.a, L.b, hz), L.id === 'bells' ? 1.0 : 1.7);
    }
    // the aven: round sections along its leaning axis
    for (let i = 0; i < AV.length - 1; i++) {
      const A = AV[i], B = AV[i + 1], ax = B.X - A.X, ay = B.Y - A.Y, ah = B.h - A.h, L2 = ax * ax + ay * ay + ah * ah, m = A.r + 3;
      if (X < Math.min(A.X, B.X) - m || X > Math.max(A.X, B.X) + m || Y < Math.min(A.Y, B.Y) - m || Y > Math.max(A.Y, B.Y) + m || h < Math.min(A.h, B.h) - m - 3 || h > Math.max(A.h, B.h) + m) continue;
      const u = clamp(((X - A.X) * ax + (Y - A.Y) * ay + (h - A.h) * ah) / L2, 0, 1), px = A.X + ax * u - X, py = A.Y + ay * u - Y, ph = A.h + ah * u - h;
      const r = A.r + (B.r - A.r) * u, rag = 1 + 0.12 * Math.sin(Math.atan2(py, px) * 3 + u * 7) + 0.08 * Math.sin(Math.atan2(ph, px) * 5 + u * 11);
      dc = smin(dc, Math.sqrt(px * px + py * py + ph * ph) - r * rag, 2.2);
    }
    // under the painted ledge the softer rock eaten back: a long low hollow along the foot of the wall
    { const x = t - (LE.t0 + LE.t1) / 2, y = s - (LE.s + 0.9), z = h - (F0 + 1.05); dc = smin(dc, ell3(x, y, z, (LE.t1 - LE.t0) / 2, 1.3, 1.0), 0.35); }
    d = smin(d, dc, 1.6);
    // what has fallen or grown into the air: the curtain in the squeeze, the leaning slab, the bosses
    { const ax = X - cw.X, ay = Y - cw.Y, al = ax * cw.dir[0] + ay * cw.dir[1], ac = ax * cuN[0] + ay * cuN[1] - CU.at * cw.w - 0.22 * Math.sin(al * 3.1) - 0.1 * Math.sin(al * 7.3);
      const u = clamp(Math.abs(al) / (CU.len / 2), 0, 1.3), low = cw.f + CU.low + 0.5 * Math.sin(al * 1.7 + 1) + 0.25 * Math.sin(al * 4.4), rock = Math.max(Math.abs(al) - CU.len / 2, Math.abs(ac) - 0.1 - 0.3 * Math.sqrt(Math.max(0, 1 - u * u)), low + 2.2 * u * u * u - h);
      d = smax(d, -rock, 0.3); }
    if (Math.abs(X - slX) < SL.len + 2 && Math.abs(Y - slY) < SL.len + 2) { const dx = X - slX, dy = Y - slY, at = dx * g[0] + dy * g[1], as = dx * gp[0] + dy * gp[1], lean = SL.lean * D, z = h - slF;
      const u = as * Math.cos(lean) + z * Math.sin(lean) + 0.6, v = -as * Math.sin(lean) + z * Math.cos(lean) - SL.len / 2;      // (its foot on the floor out from the wall, its head against it)
      const rock = Math.max(Math.abs(at) - SL.wide / 2, Math.abs(u) - SL.thick / 2, Math.abs(v) - SL.len / 2) - 0.12;
      d = smax(d, -rock, 0.35); }
    for (const b of BO) { const dx = X - b.X, dy = Y - b.Y; if (dx * dx + dy * dy > (b.r + 1.5) ** 2) continue; const z = h - b.fl; if (z > b.h + 0.5) continue; const r = b.r * (1 - clamp(z / b.h, 0, 1) * 0.75); d = smax(d, -(Math.hypot(dx, dy) - r), 0.5); }
    return d;
  }

  function sdf(X, Y, h, plain = false) {
    const nw = nearWay(X, Y), wd = { d: nw.d, f: nw.f, w: nw.w, c: nw.c, v: nw.v };
    let d = voidD(X, Y, h, wd);
    if (d > 4) return d;
    // the floor
    wayWeight.f = wd.f; const [t, s] = TS(X, Y);
    wayWeight.w = wd.d > 1e8 ? 0 : sstep(wd.w + 3.5, wd.w + 0.5, wd.d) * (1 - sstep(-7.5, -4.5, t) * sstep(-7, -3, s));
    const fl = floorOf(X, Y, wayWeight);
    d = smax(d, fl - h, 0.5);
    if (plain) return d;
    // the rock's own roughness: soft lumps, the bedding planes in ledges a little out of level, and scallops where water
    // ran; little of it near the mouth (the slot is the cliff's) and on the painted walls
    const dm = Math.hypot(X - OX, Y - OY), k = sstep(2.5, 6, dm) * calm(X, Y, h) * (0.3 + 0.7 * sstep(fl + 0.1, fl + 0.9, h));
    if (k <= 0) return d;
    // (the same beds as outside, broken into blocks, the soft ones eaten back: a wall by firelight lives by its ledges)
    const bed = h - 0.06 * X + 0.04 * Y, along = t - 0.7 * s;
    d += k * (0.36 * fbm(X * 0.42, Y * 0.42, h * 0.55) - 0.62 * strata(along, bed, { thick: 1.9, amp: 1, blocks: 3.6, seed: 61 }) - 0.1 * Math.abs(vnoise(X * 1.3, Y * 1.3, h * 1.1)));
    return d;
  }

  // the rock's colour over its own: dry and warm at the shelf, darker and cooler toward the water, soot over the fire,
  // calcite pale where water runs (the cascade, the curtain, the wet stone by the Return), a pale veil on the painted wall
  const [hX, hY] = P(PLAN.hearth.t, PLAN.hearth.s), [caX, caY] = P(CA.t, CA.s), [saX, saY] = P(PLAN.salamander.t, PLAN.salamander.s);
  function tone(X, Y, h) {
    const [t, s] = TS(X, Y), wet = sstep(8, 17, t), fl = floorAt(X, Y), nw = nearWay(X, Y), deep = nw.d < 6 ? sstep(0.9, 2.4, nw.u) * (1 - 0.5 * sstep(6.5, 8, nw.u)) : 0;
    // limestone, greyer than the cliff outside (the fire gives it its warmth): pale hard beds and brown soft ones, iron
    // that has run down from some of the joints, and the damp, which comes from the roof in dark streaks and sits low in the wall
    const quiet = calm(X, Y, h), bed = h - 0.06 * X + 0.04 * Y, along = t - 0.7 * s, v = 0.3 + 0.7 * quiet, hard = strata(along, bed, { thick: 1.9, amp: 1, blocks: 3.6, seed: 61 }), base = (1.3 - 0.16 * wet) * (1 - 0.12 * deep) * (1 + (0.18 + 0.26 * wet) * (1 - quiet)) * (1 + v * (0.34 * hard + 0.13 * fbm(X / 2.6, Y / 2.6, h / 2.1)));
    let r = base * 1.0, gg = base * 1.02, b = base * (1.04 + 0.06 * wet);
    { const soft = v * sstep(0.05, -0.45, hard) * 0.45; gg *= 1 - 0.14 * soft; b *= 1 - 0.34 * soft; r *= 1 - 0.06 * soft; }
    { const iron = v * sstep(0.18, 0.62, vnoise(along / 1.7, h / 8, 7.3)) * 0.55; r *= 1 - 0.1 * iron; gg *= 1 - 0.36 * iron; b *= 1 - 0.58 * iron; }
    { const run = sstep(0.12, 0.55, vnoise(along / 0.9 + 0.3 * Math.sin(h * 0.8), h / 11, 2.9)), low = sstep(2.6, 0.3, h - fl), damp = v * Math.min(1, run * (0.34 + 0.5 * wet) + low * 0.3); r *= 1 - 0.5 * damp; gg *= 1 - 0.46 * damp; b *= 1 - 0.4 * damp; }
    const up = h - fl;
    if (up < 0.4) { r *= 0.86; gg *= 0.84; b *= 0.83; }      // (the floor: trodden earth over the stone)
    const soot = Math.exp(-((X - hX) ** 2 + (Y - hY) ** 2) / 30) * sstep(5.0, 8.0, h - F0) * 0.7;
    r *= 1 - soot; gg *= 1 - soot * 1.05; b *= 1 - soot * 1.1;
    let cal = 0;
    cal = Math.max(cal, (1 - sstep(CA.w * 0.22, CA.w * 0.55, Math.abs(s - CA.s + 0.3 * Math.sin(h * 0.9)))) * sstep(CA.t - 3.5, CA.t - 0.8, t));
    { const d = Math.hypot(X - cw.X, Y - cw.Y); if (d < CU.len) cal = Math.max(cal, (1 - sstep(CU.len * 0.4, CU.len, d)) * sstep(cw.f + 2.6, cw.f + 4, h) * 0.85); }
    { const d = Math.hypot(X - saX, Y - saY); cal = Math.max(cal, (1 - sstep(0.8, 2.6, d + 0.4 * Math.sin(h * 3))) * 0.6 * sstep(F0 - 3, F0 + 1, h)); }
    for (const p of pools) { const r2 = poolLocal(p, t, s); if (r2 < 1.5) cal = Math.max(cal, 0.7 * (1 - sstep(1.05, 1.5, r2))); }
    const flute = 0.9 + 0.1 * Math.sin(X * 3.1 + Y * 2.3);
    r = r * (1 - cal) + 1.5 * flute * cal; gg = gg * (1 - cal) + 1.42 * flute * cal; b = b * (1 - cal) + 1.26 * flute * cal;
    const veil = sstep(5.2, 6.4, s) * sstep(LE.h + 0.2, LE.h + 1.2, h - F0) * (1 - sstep(LE.t1, LE.t1 + 2, t)) * (1 - wet);
    r *= 1 + 0.12 * veil; gg *= 1 + 0.12 * veil; b *= 1 + 0.13 * veil;
    return [r, gg, b];
  }

  // the bounds of the air (plan and height), for meshing and for the build's own sampling
  const xs = [], ys = [];
  for (const w of W) { xs.push(w.X - w.w - 1, w.X + w.w + 1); ys.push(w.Y - w.w - 1, w.Y + w.w + 1); }
  for (const L of LB) { const r = Math.max(L.a, L.b) + 1; xs.push(L.X - r, L.X + r); ys.push(L.Y - r, L.Y + r); }
  for (const A of AV) { xs.push(A.X - A.r - 1, A.X + A.r + 1); ys.push(A.Y - A.r - 1, A.Y + A.r + 1); }
  for (const u of [-4, 4]) { xs.push(OX + e[0] * u + n[0] * 3.5); ys.push(OY + e[1] * u + n[1] * 3.5); }
  const box = { X0: Math.min(...xs), X1: Math.max(...xs), Y0: Math.min(...ys), Y1: Math.max(...ys), h0: F0 - 4, h1: AV.at(-1).h + 2.5 };
  // the roof's height over a point (the first rock going up from `from`)
  const roofAt = (X, Y, from, to = from + 40) => { let h = from; if (sdf(X, Y, h, true) >= 0) return h; while (h < to && sdf(X, Y, h + 0.4, true) < 0) h += 0.4; let lo = h, hi = h + 0.4; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; sdf(X, Y, m, true) < 0 ? (lo = m) : (hi = m); } return lo; };
  // its rock is its own part of the skin from the first bend on, and as far up the aven as the daylight comes in (cliff-rock.js):
  // the mouth and the chimney's top belong to the cliff, and are seen from outside
  const within = (X, Y, h, k = 0) => { if (X < box.X0 - 1 || X > box.X1 + 1 || Y < box.Y0 - 1 || Y > box.Y1 + 1 || h < box.h0 - 1 || h > F0 + 17) return false; if ((X - OX) * n[0] + (Y - OY) * n[1] > -7 - k) return false; return sdf(X, Y, h, true) < 1.6; };
  return { sdf, calm, floorAt, within, P, TS, dirOf, wayAt, box, tone, roofAt, F0, M, AV, pools, poolLocal, segs, inn, e, C1, g, gp };
}

// ---- on the rock: where a line from a point meets it, which way its face looks, and the paintings' sheets ------------
export function onRock(form) {
  const { sdf, F0 } = form;
  // from (X, Y, h) along (dx, dy, dh): the first rock, to a hundredth of a foot; null if it starts in rock or meets none
  const hit = (X, Y, h, dx, dy, dh, max = 14) => { let s = 0, d = sdf(X, Y, h); if (d >= 0) return null; while (s < max) { s += Math.max(0.04, Math.min(0.4, -d * 0.8)); d = sdf(X + dx * s, Y + dy * s, h + dh * s); if (d >= 0) break; } if (d < 0) return null;
    let lo = s - 0.4, hi = s; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; sdf(X + dx * m, Y + dy * m, h + dh * m) < 0 ? (lo = m) : (hi = m); } return [X + dx * lo, Y + dy * lo, h + dh * lo]; };
  const normalAt = (X, Y, h, e = 0.15) => { const gx = sdf(X + e, Y, h) - sdf(X - e, Y, h), gy = sdf(X, Y + e, h) - sdf(X, Y - e, h), gh = sdf(X, Y, h + e) - sdf(X, Y, h - e), l = Math.hypot(gx, gy, gh) || 1; return [-gx / l, -gy / l, -gh / l]; };      // (into the air)
  // a painting's place: its middle on the wall, the wall's face there (eased over its size, kept upright), its height
  const place = (pt, aspect) => {
    const hFt = pt.w / aspect;
    let X, Y, dir;
    if (pt.way !== undefined) { const w = form.wayAt(pt.way); X = w.X; Y = w.Y; dir = [w.dir[1] * pt.side, -w.dir[0] * pt.side]; }      // (from the middle of the way across to its side)
    else { const d0 = form.dirOf(pt.face); dir = [-d0[0], -d0[1]]; [X, Y] = form.P(pt.t, pt.s); X -= dir[0] * 3; Y -= dir[1] * 3; }      // (from three feet out, toward the wall)
    const hc = F0 + pt.h0 + hFt / 2, c = hit(X, Y, hc, dir[0], dir[1], 0, 12) ?? [X + dir[0] * 3, Y + dir[1] * 3, hc];
    let n = [0, 0, 0]; for (const [u, v] of [[0, 0], [-0.3, 0], [0.3, 0], [0, -0.3], [0, 0.3]]) { const q = [c[0] - dir[1] * u * pt.w, c[1] + dir[0] * u * pt.w, c[2] + v * hFt], m = normalAt(...q, 0.35); n = n.map((s, k) => s + m[k]); }
    n[2] *= 0.35; const l = Math.hypot(...n); n = n.map(s => s / l);
    return { c, n, hFt };
  };
  // its sheet: a grid over the face, each point cast onto the rock from in front of it along the face's way and set a
  // hair proud of it; in the building's frame (x = X, y = h, z = -Y), uv across (left to right as you face it) and up
  const sheet = (pt, aspect, perFt = 4) => {
    const { c, n, hFt } = place(pt, aspect), right = [-n[1], n[0], 0], rl = Math.hypot(right[0], right[1]) || 1; right[0] /= rl; right[1] /= rl;      // (right as you face the wall: up x n)
    const upv = [n[1] * right[2] - n[2] * right[1], n[2] * right[0] - n[0] * right[2], n[0] * right[1] - n[1] * right[0]];      // (n x right: up along the face)
    const NX = Math.max(8, Math.round(pt.w * perFt)), NY = Math.max(6, Math.round(hFt * perFt)), pos = new Float32Array((NX + 1) * (NY + 1) * 3), nor = new Float32Array(pos.length), uv = new Float32Array((NX + 1) * (NY + 1) * 2), idx = []; let misses = 0;
    for (let y = 0, o = 0; y <= NY; y++) for (let x = 0; x <= NX; x++, o++) {
      const u = (x / NX - 0.5) * pt.w, v = (y / NY - 0.5) * hFt, q0 = [c[0] + right[0] * u + upv[0] * v, c[1] + right[1] * u + upv[1] * v, c[2] + upv[2] * v];
      let p = null; for (const k of [1.2, 0.5, 2.4]) { p = hit(q0[0] + n[0] * k, q0[1] + n[1] * k, q0[2] + n[2] * k, -n[0], -n[1], -n[2], k + 2.5); if (p) break; }      // (from in front of the face; nearer or further where the rock is in the way)
      if (!p) { p = q0; misses++; } const m = normalAt(...p, 0.2);
      pos.set([p[0] + m[0] * 0.06, p[2] + m[2] * 0.06, -(p[1] + m[1] * 0.06)], o * 3); nor.set([m[0], m[2], -m[1]], o * 3); uv.set([x / NX, y / NY], o * 2);
    }
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + 1, cc = a + NX + 1, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
    return { id: pt.id, c, n, misses, position: pos, normal: nor, uv, index: new Uint32Array(idx) };      // (misses: points no rock was found behind, left where they were)
  };
  return { hit, normalAt, place, sheet };
}
