// The plan of the cliff: where the two walks climb its face, tread by tread, and where the ledges they run on meet the rock.
// Only sums, and no imports but the engine's: the place reads it to lay the stone (cliff-walks.js), and the worker that
// makes the rock reads it too (cliff-field.js, cliff-mason.js), so the two cannot disagree.
//
// Plan feet as spanya.js (X along the front, Y back into the rock, h above the terrace). What the walks are is told in
// cliff-walks.js.

import { clamp, ease, mix } from '../../../engine/src/rock/field.js';
import { round } from '../../../engine/src/rock/round.js';

// The pieces the masons mesh it in (cliff-mason.js), [X0, Y0, h0, X1, Y1, h1]; the first has the cave.
const FAR = 1e5;
export const PIECES = [[120, -FAR, 0, FAR, 64, 64], [-FAR, -FAR, -FAR, 44, 72, FAR], [44, -FAR, -FAR, FAR, 72, FAR], [-FAR, 72, -FAR, FAR, FAR, FAR]];
export const CY = 0.34;                       // the terrace's paving
// The level strips inside the cut, [X, outer Y, back Y, rise]: from the terrace along the front, and at the end out
// onto a landing in front of the cheek (the west one stops short of the hall's window, X 20 to 27).
export const westWalk = [[38, 9.5, 15.98, 0], [20.4, 9.5, 15.98, 0], [19.2, 3.4, 15.98, 0], [13.7, 1.3, 15.98, 0]];
export const eastWalk = [[82, 9.5, 15.98, 0], [100.8, 9.5, 15.98, 0], [102, 3.6, 15.98, 0], [108.2, 1.5, 15.98, 0]];

// The climbs, from the landing outward (the west one to the corner where the face is furthest out, so that the lookout
// sees both ways along it), tread by tread: [run along the front (ft), rise to the next tread, extra width].
// A long one is a landing. Irregular on purpose: cut where the rock let it be cut.
const WEST = [[4.4, .55], [1.5, .6], [1.3, .55], [1.7, .65], [1.2, .5], [1.6, .6], [1.4, .55], [3.6, .6, .8],
  [1.3, .55], [1.5, .7], [1.2, .6], [1.6, .65], [1.3, .55], [1.4, .6], [0.9, -.9], [14.0, 0, 1.0]];      // (and at the top, two steps down into the lookout)
const EAST = [[4.8, .6], [1.3, .55], [1.2, .65], [1.4, .6], [1.1, .55], [1.3, .6], [5.2, .6, .6],
  [1.2, .65], [1.1, .55], [1.3, .6], [1.2, .7], [1.1, .55], [1.3, .6], [1.2, .6], [3.4, .65, .4],
  [1.2, .6], [1.3, .55], [1.1, .65], [1.2, .6], [1.3, .6], [7.4, .6, 1.6],
  [1.0, .65], [1.1, .55], [0.9, .7], [1.0, .6], [1.1, .65], [0.9, .55], [1.0, .6], [1.0, .65], [2.0, .6, .5],
  [0.9, .65], [1.0, .6], [0.9, .55], [1.0, .6], [8.6, 0, 1.2]];
const tread = (from, dir, list) => { let x = from, h = 0; return list.map(([run, rise, wide = 0]) => { const t = { x0: x, x1: x + dir * run, h, wide }; x = t.x1; h += rise; return t; }); };
// Each: where it leaves the landing, which way it goes, its treads; how far the ledge stands out from the natural face
// of the rock (proj) and is cut back into it (cut), and the headroom under the rock above, all varying along it.
export const PATHS = {
  west: { dir: -1, treads: tread(13.7, -1, WEST), proj: X => 1.5 + 0.6 * Math.sin(X * 0.31 + 1), cut: X => 3.5 + 0.6 * Math.sin(X * 0.19), clear: X => 8.8 + 1.3 * Math.sin(X * 0.13 + 2) },
  east: { dir: 1, treads: tread(108.2, 1, EAST), proj: X => 1.4 + 0.6 * Math.sin(X * 0.27), cut: X => 3.6 + 0.6 * Math.sin(X * 0.21 + 2), clear: X => 9 + 1.4 * Math.sin(X * 0.11) },
};
// The cave's mouth: in the back of the east ledge's last landing, MOUTH ft wide from AT ft along it (w along X: the face
// runs steeply back here, so the mouth is twice that across). Not an arch: a slot eroded along a bedding plane, its head
// rising to the north (tops: over the floor at each of its five columns, south to north), narrower at the head than the
// foot (in: how far each side comes in at the top), its north side undercut at the foot, a brow of rock over it.
export const MOUTH = { at: 2.6, w: 2.9, tops: [4.3, 5.4, 6.5, 7.4, 7.8], in: [0.45, 1.55], undercut: 0.6, brow: 0.8, crown: 8.0 };

// The lookout, at the top of the west walk: one round, and everything in it is laid to its centre. It is set out on the
// meridian, which in this plan runs straight up and down it (north is +Y, into the rock), so that its axis goes from the
// seat under the brow, through the fire and the star map in the middle of the floor, to a notch in the parapet due south,
// where the sun stands at noon and over which the full moon crosses at midnight, high up.
//   X, Y, r, oval   its centre, and the radius to the inner face of the parapet and to the rock behind the seat
//   in, out         the angles between which one comes in from the walk (0 along X, a quarter turn toward Y)
//   end             the angle at which the parapet has gone round and runs into the cliff
//   seat            the angles the seat runs between (past its west end there is a pocket of earth, where the jasmine grows);  ring: the inner edge of the seat and of the step that goes on round
//   step            how high that step is over the floor;  low: the angle from the notch over which the parapet lies low
//   wall(a)         { top, th } the parapet at an angle: its height over the walk outside, and its thickness
export const LOOK = (() => {
  const D = Math.PI / 180, R = round({ X: -20.2, Y: 0.3, r: 7.9 }), south = -90 * D, notch = 0.42;
  const wall = a => { const off = Math.abs(a - south) / D, up = ease((off - 34) / 44), cut = Math.abs(a - south) * R.r < notch ? 0.34 : 0;
    return { top: mix(0.62, 2.3, up) - cut + 1.6 * ease((off - 104) / 22), th: mix(1.0, 0.4, ease((off - 40) / 36)) }; };
  return { ...R, in: 25 * D, out: -11 * D, end: -212 * D, seat: [38 * D, 135 * D], ring: 6.35, step: 0.45, south, notch, wall,
    scope: -131 * D, fire: 3.72 };
})();

// Rock under the level strips follows their outer edge (cliff-field.js).
export function cliffFootY(x, initial) {
  for (const route of [westWalk, eastWalk]) for (let i = 1; i < route.length; i++) {
    const [ax, ay] = route[i - 1], [bx, by] = route[i];
    if (x >= Math.min(ax, bx) && x <= Math.max(ax, bx)) return Math.min(initial, ay + (by - ay) * (x - ax) / (bx - ax) - 0.6);
  }
  return initial;
}

// Broad bedding planes broken up by shorter, angular fractures.
export function relief(x, y) {
  const bed = Math.sin(x * 0.17 + y * 0.09 + 1.4 * Math.sin(y * 0.13));
  const cross = Math.cos(y * 0.31 - x * 0.08 + Math.sin(x * 0.15));
  return 1.7 * Math.min(bed + 0.35, cross + 0.4) + 0.8 * Math.sin(x * 0.39 + y * 0.19);
}

const smooth = (x, a, b) => ease((x - a) / (b - a));

// planCliff({ court, facadeY, wallTop, left, right }) -> the face as it was before anything was cut in it, the two ledges,
// the lookout and the mouth of the cave. left, right: the cheeks of the cut (X); wallTop: how high the masonry goes.
export function planCliff({ court, facadeY, wallTop, left, right }) {
  const { X: cx, Y: cy, r } = court, radius = 220, centreY = 220, backY = facadeY + 0.45;
  const vaultR = r - 1.45, archRadius = Math.sqrt(vaultR ** 2 - (backY - cy) ** 2), archLeft = cx - archRadius, archRight = cx + archRadius;
  const angleAt = x => Math.asin((x - cx) / radius);

  const spring = x => wallTop - 1.7 + 1.25 * Math.sin(x * 0.42) + 0.6 * Math.cos(x * 0.8);
  const archHeight = phi => 25 * Math.sin(phi) ** 0.8
    + Math.sin(phi) * (2.7 * Math.sin(3 * phi + 0.5) + 2 * relief(15 * phi, 4));
  function profileAt(rawX, a) {
    const x = clamp(rawX, left, right), sa = Math.sin(a), ca = Math.cos(a);
    const local = ca > 0 ? 1 - ease(Math.abs(rawX - x) / 32) : 0;
    const phi = Math.acos(clamp((cx - x) / archRadius, -1, 1));
    const wing = Math.max(archLeft - x, x - archRight, 0);
    const roof = spring(x) + (wing ? -ease(wing / 7) * (x < cx ? 4.4 : 7.5) : archHeight(phi));
    const front = Math.min(7.9, 4.5 + 1.8 * Math.sin(x * 0.25) + 1.3 * relief(x, roof));
    const floor = -6.8 + 1.4 * relief(x, -4);
    const footY = cliffFootY(x, Math.min(9, cy - Math.sqrt(Math.max(0, (r + 1) ** 2 - (x - cx) ** 2))));
    const crown = 113 + 18 * Math.sin(a * 3 + 1) + 9 * Math.cos(a * 7) + 7 * Math.sin(11 * a);
    return { x, a, sa, ca, local, rawX, floor: mix(-7, floor, local), roof: mix(28, roof, local), front, footY, crown };
  }
  // The natural face of the rock at height h in a column (front: whether it is one of the columns across the cut).
  function natural(p, h, front = false) {
    // Keep the stair and the Old Cave inside the body where the island curves away.
    const shoulder = 32 * Math.max(0, p.ca) ** 4 * ease(Math.abs(p.sa) * 4);
    const wide = 1 + 0.045 * Math.sin(3 * p.a + 1) + 0.027 * Math.sin(7 * p.a);
    const taper = 1 - 0.91 * ease(-h / 218);
    const ridges = 5 * Math.sin(5 * p.a + h * 0.033) + 2.8 * relief(70 * p.a, h);
    const rad = (radius * wide + shoulder + ridges) * taper;
    const base = [cx + rad * p.sa, centreY - rad * p.ca, h];
    const apron = ease((h + 105) / 95) * (1 - ease((h - p.roof) / 52)) * p.local;
    const f = ease((h - p.floor) / (p.roof - p.floor));
    const side = front ? Math.max(1 - ease((p.x - left) / 9), 1 - ease((right - p.x) / 9)) : 1;
    const stagger = side * (p.x < cx ? 1 : -1) * (1.5 * Math.sin(h * 0.31) + 0.9 * relief(p.x, h));
    return [mix(base[0], p.rawX + stagger, apron),
      mix(base[1], mix(p.footY, p.front, f) + Math.sin(f * Math.PI) * relief(p.x, h), apron), h];
  }

  // ---- the ledges of the two walks, and the cave's mouth: columns of their own in the skin --------------------------
  // Each tread gets a column at each end (a riser is the step between two columns a hair apart) and more along a long
  // one. A column is turned so that the natural face at the tread's height is where the tread is; the ledge stands
  // out from that face by proj and is cut into it by cut; above it the rock overhangs, below it falls away.
  const CHEEK = 6.8;      // (CHEEK: how far back the cheeks stand beside the landings)
  const solveAngle = (X, h) => {
    let a = angleAt(X);
    for (let it = 0; it < 8; it++) {
      const x0 = natural(profileAt(cx + radius * Math.sin(a), a), h)[0], x1 = natural(profileAt(cx + radius * Math.sin(a + 1e-4), a + 1e-4), h)[0];
      const d = (x1 - x0) / 1e-4; if (Math.abs(d) < 1) break;
      a += clamp((X - x0) / d, -0.02, 0.02);
    }
    return a;
  };
  function cutLedge(name) {
    const P = PATHS[name], T = P.treads, cols = [];
    T.forEach((t, k) => {
      const look = name === 'west' && k === T.length - 1, run = Math.abs(t.x1 - t.x0), n = look ? 44 : Math.max(1, Math.ceil(run / 1.5));
      let xs = [];
      for (let s = 0; s <= n; s++) xs.push(t.x0 + (t.x1 - t.x0) * s / n);
      xs[0] = t.x0 + P.dir * (k ? 0.02 : 0.32); xs[n] = t.x1 - P.dir * 0.02;
      // the cave's mouth: in the last east tread, columns at even spacing across it
      const mouth = name === 'east' && k === T.length - 1 ? Array.from({ length: 5 }, (_, i) => t.x0 + MOUTH.at + MOUTH.w * i / 4) : [];
      const all = [...xs.filter(x => !mouth.some(m => Math.abs(m - x) < 0.5)), ...mouth].sort((a, c) => P.dir * (a - c));
      all.forEach((X, j) => cols.push({ X, k, h: t.h, lo: k && !j ? T[k - 1].h : t.h, wide: t.wide, mouth: mouth.findIndex(m => m === X), look: look ? (X - t.x0) / (t.x1 - t.x0) : undefined }));      // (lo: the lower of the treads meeting at the column, the foot of the walls there: cliff-walks.js)
    });
    // two more at the far end, the cut dying out into the face
    const end = cols.at(-1);
    for (const [d, f] of [[1.2, 0.45], [2.6, 0.12]]) cols.push({ X: end.X + P.dir * d, k: -1, h: end.h, wide: 0, fade: f, mouth: -1 });
    // (the face is found at the climb's mean height hereabouts: at each tread's own, the two columns of a riser found
    // it a foot apart, and the rail and the riser went in steps)
    for (const c of cols) { const near = cols.filter(q => Math.abs(q.X - c.X) < 2.2); c.hs = near.reduce((s, q) => s + q.h, 0) / near.length; }
    for (const c of cols) {
      c.a = solveAngle(c.X, CY + c.hs + 1); c.p = profileAt(cx + radius * Math.sin(c.a), c.a);
      c.nat = natural(c.p, CY + c.hs + 1);
    }
    // Off the landing the ledge runs straight on along the front for a few feet (the landing's own edge, and the cheek's
    // face behind it) and then takes to the face of the rock.
    const land = (name === 'west' ? westWalk : eastWalk).at(-1), X0 = land[0];
    cols.forEach((c, i) => {
      const nearest = x => cols.reduce((m, q) => (Math.abs(q.X - x) < Math.abs(m.X - x) ? q : m)), A = nearest(c.X - 4.5 * P.dir).nat, B = nearest(c.X + 4.5 * P.dir).nat, sg = P.dir;      // (by distance: the two columns of a riser get one direction)
      const tx = (B[0] - A[0]) * sg, ty = (B[1] - A[1]) * sg, l = Math.hypot(tx, ty) || 1;
      const s = ease((Math.abs(c.X - X0) - 1.5) / 9);
      const nx = mix(0, ty / l, s), ny = mix(-1, -tx / l, s), nl = Math.hypot(nx, ny);
      c.n = [nx / nl, ny / nl];                                   // outward, away from the rock
      const f = c.fade ?? 1, proj = (P.proj(c.X) + c.wide * 0.6) * f, cut = (P.cut(c.X) + c.wide * 0.4) * f;      // (a landing is widened mostly outward: cut deep into a corner, its back edge doubled back on itself)
      c.out = [mix(c.X, c.nat[0] + c.n[0] * proj, s), mix(land[1], c.nat[1] + c.n[1] * proj, s)];
      c.back = [mix(c.X, c.nat[0] - c.n[0] * cut, s), mix(CHEEK, c.nat[1] - c.n[1] * cut, s)];
      const near = cols.filter(q => Math.abs(q.X - c.X) < 2.6);
      c.roof = CY + near.reduce((s, q) => s + q.h, 0) / near.length + P.clear(c.X);
      if (c.mouth >= 0) c.roof = Math.max(c.roof, CY + c.h + MOUTH.crown + 1.6);
    });
    // The natural face wanders a foot or so from one column to the next, and the ledge's edge went with it ("the path is
    // nice but is too jagged in places"). Its outer edge is eased along its length into one easy line, and its back edge a
    // little; the landing's end, the cut's dying out and the cave's mouth stay where they are.
    const held = i => i < 2 || i >= cols.length - 3;
    const ease3 = (key, passes, keep = () => false) => { for (let n = 0; n < passes; n++) { const Q = cols.map(c => c[key]); cols.forEach((c, i) => { if (held(i) || keep(i)) return; c[key] = [0, 1].map(j => (Q[i - 1][j] + 2 * Q[i][j] + Q[i + 1][j]) / 4); }); } };
    ease3('out', 10);
    ease3('back', 3, i => [-2, -1, 0, 1, 2].some(d => cols[i + d]?.mouth >= 0));
    { const m = cols.filter(c => c.mouth >= 0).sort((a, c) => a.mouth - c.mouth);      // (the slot's line across, south to north, and each column's place along it)
      if (m.length) { const a = m[0].back, z = m.at(-1).back, W = Math.hypot(z[0] - a[0], z[1] - a[1]), e = [(z[0] - a[0]) / W, (z[1] - a[1]) / W];
        for (const c of m) { c.mouthE = e; c.mouthAt = [W, (c.back[0] - a[0]) * e[0] + (c.back[1] - a[1]) * e[1]]; } } }
    // The lookout: the last of the west ledge's columns go round it, their outer edges by way of the parapet and their
    // back ones by way of the rock, and meet where the parapet runs into the cliff. The brow comes down over the seat to
    // some eight feet: a roof to sit under, not a hall.
    if (name === 'west') for (const c of cols) {
      if (c.look === undefined) { if (c.fade) c.out = c.back = [c.X, c.nat[1]]; continue; }      // (and past it the face is as it was)
      const a = mix(LOOK.out, LOOK.end, c.look), e = mix(LOOK.in, LOOK.end + 2 * Math.PI, c.look);
      c.out = LOOK.at(a, LOOK.r + LOOK.wall(a).th); c.back = LOOK.at(e);
      c.roof = mix(c.roof, CY + c.h + 8.7, smooth(Math.min(c.look, 1 - c.look), 0, 0.2));
    }
    return { dir: P.dir, cols };
  }
  const W = cutLedge('west'), E = cutLedge('east');
  // What the walks and the cave are built on (cliff-walks.js).
  const fitOf = (L, landing) => {
    const cols = L.cols.map(c => ({ X: c.X, k: c.k, h: c.h, out: c.out, back: c.back, n: c.n, mouth: c.mouth, look: c.look, roof: c.roof }));
    cols.unshift({ X: landing[0], k: 0, h: 0, out: [landing[0], landing[1]], back: [landing[0], cols[0].back[1]], n: cols[0].n, mouth: -1, roof: cols[0].roof, virtual: true });
    const treads = PATHS[L === W ? 'west' : 'east'].treads.map((t, k) => ({ ...t, c0: cols.findIndex(c => c.k === k), c1: cols.findLastIndex(c => c.k === k) }));
    return { dir: L.dir, cols, treads };
  };
  const fit = { west: fitOf(W, westWalk.at(-1)), east: fitOf(E, eastWalk.at(-1)) };
  { // the lookout (cliff-walks.js, grounds_edges.js): LOOK, its floor's height, and the walk's over it; its columns in the
    // west ledge; the back of the seat, point by point; the telescope's place on the step; and where the walk lets in
    const t = fit.west.treads.at(-1), [s0, s1] = LOOK.seat;
    fit.lookout = { ...LOOK, h: t.h, walk: fit.west.treads.at(-2).h, c0: t.c0, c1: t.c1,
      bench: Array.from({ length: 27 }, (_, i) => LOOK.at(mix(s0, s1, i / 26))), hearth: LOOK.at(Math.PI / 2, LOOK.fire), stand: LOOK.at(LOOK.scope, LOOK.r - 1.45) };
  }
  { // the cave's mouth: on the back line of the last east landing, its middle, the way out of it, and its floor
    const m = fit.east.cols.filter(c => c.mouth >= 0), a = m[0].back, z = m.at(-1).back, n = m[m.length >> 1].n;
    fit.mouth = { X: (a[0] + z[0]) / 2, Y: (a[1] + z[1]) / 2, n, floor: CY + m[0].h, foot: [a, z] };
  }
  return { ...fit, CHEEK, left, right, cx, cy, centreY, radius, backY, vaultR, archRadius, archLeft, archRight, wallTop, spring, archHeight, natural, profileAt, angleAt };
}
