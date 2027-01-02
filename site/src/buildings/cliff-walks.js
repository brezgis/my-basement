// The two walks on the open side, and where they go. Each runs level along the front from the terrace to the end of
// the house (nothing raised passes a window, the hall's least of all), comes out onto a landing in front of the cheek
// of the cut, and turns round the cheek into a ledge cut in the face of the rock, which climbs.
//
//   west   the shorter and steeper: up the face to the corner where the cliff turns away north, and the lookout there,
//          a place to sit out under the sky: one round, two steps down, with a seat cut in the rock under its brow, a
//          fire, a map of the stars, and a low wall over the drop with the clouds ahead, the island's flank going away on the right and, back along the face on the left,
//          the lit front of the place set into its rock
//   east   the longer: along the face, out round the shoulder that hides the rest of it from the terrace (a landing on
//          its nose), and on up the far side to the mouth of the Old Cave, which nobody sees until they are there
//
// Plan feet as spanya.js (X along the front, Y back into the rock, h above the terrace). The ledges are part of the one
// rock: cliff-rock.js cuts them into the cliff tread by tread, and writes where it put each edge into FIT; buildWalks
// lays the stone, the parapet and the cave on that. grounds/grounds_edges.js dresses them (lanterns, the seat, the fires).

import * as THREE from 'three';
import { oldCaveShell } from './old-cave-shell.js';

export { CY, westWalk, eastWalk, PATHS, MOUTH } from './cliff-plan.js';
import { CY, westWalk, eastWalk } from './cliff-plan.js';
import { ease, vnoise } from 'shared/rock/field.js';
import { round, ringStones, ringFloor, parapet, ribbon, together } from 'shared/rings.js';

// Where cliff-rock.js put things (plan feet): per walk, the columns of the cut in order of X with their tread's height,
// the ledge's outer edge and the foot of its back wall; the mouth's ring of points; the cave and the lookout.
export const FIT = { west: null, east: null, mouth: null, lookout: null, cave: null, lamps: [] };

// ---- the stone on the cut: treads, risers, the parapet, what to stand on and what stops you; the lookout; the cave ----
// k: spanya.js's own helpers { flat, face, barrier, PAVE (material), STONE }, and lead: per walk, the terrace's own
// parapet from the pool's end pane to where the level walk begins (the parapet's coping starts there)
export function buildWalks(b, k) {
  const { flat, face, barrier, PAVE, STONE, lead = {} } = k;
  FIT.lamps.length = 0;
  for (const side of ['west', 'east']) {
    const F = FIT[side]; if (!F) continue;
    const cols = F.cols, T = F.treads, end = T.at(-1).c1, route = side === 'west' ? westWalk : eastWalk;
    // Where a wall stands on the ledge (the parapet, the stone lip under its edge, the rock of the back wall) its foot is
    // the lower of the treads that meet at that column: the two columns of a riser are a foot or so apart once the edge
    // is eased, and a foot that rose with the upper tread across that foot left a slot of daylight under the wall.
    const foot = c => CY + (cols[c].k > 0 && c === T[cols[c].k].c0 ? Math.min(T[cols[c].k - 1].h, T[cols[c].k].h) : T[cols[c].k].h);
    const L = side === 'west' ? FIT.lookout : null, stop = L ? L.c0 - 1 : end;      // (the walk's own stone goes as far as the lookout, which has its own)
    for (let c = 0; c < stop; c++) {
      const A = cols[c], B = cols[c + 1], h = CY + T[A.k].h;
      flat(PAVE, [A.out, B.out, B.back, A.back], h);
      b.surfacePolygon([A.out, B.out, B.back], h); b.surfacePolygon([A.out, B.back, A.back], h);      // (in triangles: where the ledge turns a corner a quad of it may be out of true)
      face(STONE, A.out, B.out, foot(c) - 1.9, foot(c), foot(c + 1) - 1.9, foot(c + 1)); face(STONE, B.out, A.out, foot(c + 1) - 1.9, foot(c + 1), foot(c) - 1.9, foot(c));      // (both ways) the cut stone lip on the outer edge, under the parapet's face, and its footing down into the rock
      barrier(A.out, B.out, h);
      if (!(A.mouth >= 0 && B.mouth >= 0)) barrier(A.back, B.back, h + 0.6);      // (but the cave's mouth is open)
    }
    if (!L) barrier(cols[end].out, cols[end].back, CY + T.at(-1).h);      // (the far end of the ledge, where the cut dies out)
    // The parapet, in one piece from the terrace's pool to the end of the climb: the terrace's own wall (its coping only:
    // the wall is spanya.js's), along the level walk and round the landing, up the ledge, and at the far end turned in
    // across the ledge and run into the rock of the back wall.
    const last = cols[end], hEnd = CY + T.at(-1).h, into = [last.back[0] - last.n[0] * 0.5, last.back[1] - last.n[1] * 0.5];
    const run = [...(lead[side] ?? []).map(p => ({ o: p, foot: CY, cope: true })),
      ...route.slice(0, -1).map(([X, Y]) => ({ o: [X, Y], foot: CY })),
      ...cols.slice(0, stop + 1).map((C, c) => ({ o: C.out, foot: c === stop ? CY + T[C.k].h : foot(c), col: c })),
      ...(L ? roundParapet(L) : [{ o: into, foot: hEnd }])];
    const wall = parapet(run, { side: side === 'west' ? 1 : -1 }), tops = wall.tops; b.mesh(STONE, wall.wall); b.mesh(STONE, wall.cap);
    const topAt = c => tops[run.findIndex(q => q.col === c)];
    // risers between treads: stone, across the ledge (facing down the climb)
    for (let i = 1; i < T.length; i++) {
      const lo = T[i - 1], hi = T[i], C = cols[hi.c0];
      if (hi.h <= lo.h) continue;      // (down into the lookout the steps are its own)
      const [a, e] = F.dir < 0 ? [C.out, C.back] : [C.back, C.out];
      face(STONE, a, e, CY + lo.h, CY + hi.h);
    }
    // lanterns (grounds_edges.js hangs them and lights them): where the parapet has a pier, an eight-sided stone one
    // standing a little proud of the wall and above it, with a tall iron crook on it that curls in over the walk; the
    // lantern hangs from the crook's curl, above head height, and lights the treads and the rock beside them as the
    // terrace's floor is lit by its lanterns. At the foot of each climb; on the west, one on its landing and one at the
    // corner where the lookout opens; on the east, one on the landing a third of the way up, one part way up the steep
    // flight beyond the shoulder, and one across the ledge from the cave's mouth: some thirty feet apart, so that the
    // treads between go from one pool of light into the next. (Every other one of the seven there were: "maybe the
    // lanterns on every other on the way up to the cave".)
    const pier = (t, f = 0.5, c = Math.round(T[t].c0 + (T[t].c1 - T[t].c0) * f), on = null) => {
      const C = cols[c], h = foot(c), top = topAt(c) + 0.55, [X, Y] = on ?? [C.out[0] - C.n[0] * 0.2, C.out[1] - C.n[1] * 0.2];
      b.cyl(STONE, X, Y, h - 0.92, top, 0.44, 0.4, 8); b.cyl(STONE, X, Y, top, top + 0.12, 0.5, 0.5, 8); b.cyl(STONE, X, Y, top + 0.12, top + 0.4, 0.46, 0.1, 8);
      FIT.lamps.push({ kind: 'crook', X, Y, h: top + 0.4, n: C.n, side });
    };
    pier(0, 0, 1);
    if (side === 'west') { pier(7); if (L) pier(T.length - 2, 1, stop, L.at(L.out + 0.01, L.r + 0.24)); }      // (on the very corner where the wall turns into the round)
    else { pier(14); pier(25); pier(T.length - 1, 0.45); }
  }
  // The cheeks: the rock the landings turn round (nobody walks into it).
  for (const [x0, x1] of [[13.2, 13.72], [108.18, 108.7]]) b.block(x0, x1, 6.6, 16, CY - 1, CY + 12);
  if (FIT.lookout) lookout(b, k, FIT.lookout);
  if (FIT.mouth) oldCaveShell(b, FIT.mouth);      // the Old Cave, from its mouth in the back of the ledge (old-cave-shell.js)
}

// The parapet is the engine's (rings.js): the terrace's own section, 0.4 ft thick and 2.3 high, carried on round the
// landings and up the climb, its top going up with the nosings in one line, and on it one coping from the pool to the end.
// Round the lookout it goes on in the same line, and there it has heights of its own (cliff-plan.js, LOOK.wall): it dips low
// before the view and broadens into a sill, so that somebody who sits under the brow looks out over it, and past the view
// it climbs again and runs into the cliff.
function roundParapet(L) {
  const walk = CY + L.walk, F = CY + L.h, pts = [], N = 84, put = (a, w = L.wall(a)) => pts.push({ o: L.at(a, L.r + w.th), foot: F, down: 2.2, top: walk + w.top, th: w.th, a });
  const q = L.notch / L.r, cuts = [L.south + q, L.south - q], marks = Array.from({ length: N + 1 }, (_, i) => L.out + (L.end - L.out) * i / N).filter(a => cuts.every(c => Math.abs(a - c) > 0.012));
  for (const c of cuts) marks.push(c + 1e-3, c - 1e-3);      // (the notch: cut square)
  marks.sort((a, c) => c - a).forEach(a => put(a));
  const [X, Y] = L.at(L.end, L.r + 0.2); pts.push({ o: [X + 0.5, Y + 1.6], foot: F, down: 2.2, top: walk + L.wall(L.end).top + 0.4, th: 0.4 });      // (and into the rock)
  return pts;
}

// The lookout, at the top of the west walk, where the cliff turns away north: a place for looking at the moon, and laid out
// as the old masonry observatories were, to one centre and on the meridian (cliff-plan.js, LOOK). Two steps go down into it.
// Its floor is the island's own rock, worn smooth where people walk, and two courses of warm stone go round in it: one holds
// the star map (furnish/monogram.js) in the middle, and the fire stands between them. A third course is the step, which
// goes all the way round by the parapet, broadens under the telescope, and at the back, under the brow, rises into the seat.
// A brass line is let into the floor due south from the seat's foot, through the pole star in the middle of the map, over
// the step and up into the notch in the parapet. At noon the sun stands over the notch, and the full moon crosses high above it at midnight; and
// where the shadow of the rail crosses the line at noon tells the season, by three brass marks (grounds_edges.js lays them).
// (It was a blunt prow with a grid of slabs, a round laid on it, and a high wall.)
function lookout(b, { STONE, PAVE, flat, barrier }, L) {
  const F = CY + L.h, W = CY + L.walk, TAU = Math.PI * 2, [s0, s1] = L.seat, far = L.end + TAU;
  // (all of it is the one stone in one mesh: what is laid is paler and warmer than what was there)
  const stones = [], lay = (o, tones) => stones.push(ringStones(L, { tones, mortar: [0.5, 0.43, 0.36, 0.3], ...o })), WARM = [[1.62, 1.34, 1.0, 0.45], [1.48, 1.2, 0.87, 0.45], [1.75, 1.48, 1.14, 0.4]], PALE = [[1.56, 1.46, 1.32, 0.5], [1.42, 1.34, 1.2, 0.55], [1.68, 1.57, 1.42, 0.45]];
  // the floor: living rock, its hollows a hair deep. It is smoothest and palest along the way in, round the fire and by the rail
  const [hx, hy] = L.hearth, worn = (X, Y) => { const r = Math.hypot(X - L.X, Y - L.Y), way = Math.hypot(Math.max(0, L.X + 1 - X), (Y - L.Y - 0.18 * (X - L.X)) * 0.9); return Math.max(1 - ease(way / 2.6) * 1, 0.9 * (1 - ease(Math.abs(r - 5.6) / 1.1)), 0.7 * (1 - ease(Math.abs(Math.hypot(X - hx, Y - hy) - 1.9) / 1.1))); };
  stones.push(ringFloor(L, { r0: 2.25, r1: L.ring + 0.3, cell: 0.42, h: (X, Y) => F - 0.012 + 0.018 * vnoise(X / 1.9, Y / 1.9, 3) - 0.012 * worn(X, Y),
    colour: (X, Y) => { const w = worn(X, Y), v = 1.2 + 0.14 * vnoise(X / 2.7, Y / 2.7, 8) + 0.07 * vnoise(X * 1.3, Y * 1.3, 5), soot = 1 - 0.5 * (1 - ease((Math.hypot(X - hx, Y - hy) - 1.05) / 0.85)), k = (v + 0.22 * w) * soot; return [k, k * 0.97, k * (0.93 - 0.02 * w), 0.56 - 0.3 * w]; } }));
  lay({ r0: 2.32, r1: 2.7, h: F + 0.012, thick: 0.1, long: 1.25, seed: 3 }, WARM);
  lay({ r0: L.ring - 1.4, r1: L.ring - 1.01, h: F + 0.012, thick: 0.1, long: 1.5, seed: 4 }, WARM);
  // under the fire a ring of stones let into the floor, black with years of it
  stones.push(ringStones(round({ X: hx, Y: hy, r: 1.3 }), { r0: 0.86, r1: 1.34, h: F + 0.05, thick: 0.15, long: 0.78, seed: 9, bevel: 0.05, joint: 0.045, tones: [[0.5, 0.46, 0.43, 0.7], [0.36, 0.33, 0.31, 0.7], [0.66, 0.58, 0.5, 0.65], [0.42, 0.39, 0.37, 0.7]], mortar: [0.2, 0.18, 0.17, 0.5] }));
  // the step: from the one end round to the other, broad enough under the telescope to stand there
  const S = F + L.step, wide = a => { const q = 1 - ease(Math.abs(a - L.scope) / 0.3); return L.ring - 1.35 * q; };
  lay({ r0: wide, r1: L.r + 0.25, from: s0, to: s1 - TAU, h: S, thick: L.step + 0.1, long: 1.9, seed: 5, bevel: 0.045 }, PALE);
  // the way in: the walk's own paving up to a curved sill, and under that the step
  const [A, B] = [FIT.west.cols[L.c0 - 1].out, FIT.west.cols[L.c0 - 1].back], arc = Array.from({ length: 7 }, (_, i) => L.out - 0.05 + (L.in - L.out + 0.35) * i / 6);
  flat(PAVE, [A, ...arc.map(a => L.at(a, L.r + 0.4)), B], W);
  for (let i = 1; i < arc.length; i++) b.surfacePolygon([L.at(arc[i - 1], L.r), L.at(arc[i], L.r), L.at(arc[i], L.r + 1.4), L.at(arc[i - 1], L.r + 1.4)], W);
  b.surfacePolygon([A, L.at(L.out, L.r + 0.1), L.at(L.in, L.r + 0.1), B], W - 0.01);
  lay({ r0: L.r, r1: a => L.r + 0.06 + 0.79 * ease((a - L.out - 0.05) / 0.06), from: L.out + 0.05, to: L.in + 0.3, h: W + 0.014, thick: W - S + 0.12, long: 1.7, seed: 6, bevel: 0.045 }, WARM);
  // the seat: the same course, higher, and run back into the rock behind it; the oak is laid on it (grounds_edges.js)
  const n = L.bench.length, top = F + 1.25;
  lay({ r0: L.ring, r1: L.r + 2.6, from: s0, to: s1, h: top, thick: 1.35, long: 2.3, seed: 7, bevel: 0.05 }, PALE);
  // past the seat's west end, where it meets the rock: a few stones set in a quarter round to hold the earth there
  { const way = s1 + 0.15 - Math.PI, C = L.at(s1 + 0.15, L.r + 0.2), P = L.pocket = { ...round({ X: C[0], Y: C[1], r: 1.2 }), h: S + 0.34, way };
    stones.push(ringStones(P, { r0: 0.98, r1: 1.3, from: way - 1.25, to: way + 1.35, h: P.h + 0.06, thick: 0.5, long: 0.62, seed: 12, bevel: 0.06, joint: 0.04, tones: PALE, mortar: [0.5, 0.43, 0.36, 0.3] })); }
  L.seatIn = L.bench.map(([X, Y]) => [(L.X - X) / L.r, (L.Y - Y) / L.r]); L.seatFront = L.bench.map(([X, Y], i) => [X + L.seatIn[i][0] * (L.r - L.ring), Y + L.seatIn[i][1] * (L.r - L.ring)]);
  for (let i = 0; i < n; i++) { const [X, Y] = [(L.bench[i][0] + L.seatFront[i][0]) / 2, (L.bench[i][1] + L.seatFront[i][1]) / 2]; b.block(X - 0.55, X + 0.55, Y - 0.55, Y + 0.55, F - 0.5, top + 0.2); }
  b.mesh('wornrock', together(stones));
  // what to stand on, and what stops one: the inner face of the parapet, and the rock
  const ring = (r, k) => Array.from({ length: k }, (_, i) => L.at(i / k * TAU, r));
  b.surfacePolygon(ring(L.ring + 0.1, 28), F);
  for (let i = 0, k = 34, a = j => s0 + (s1 - TAU - s0) * j / k; i < k; i++) b.surfacePolygon([L.at(a(i), wide(a(i))), L.at(a(i + 1), wide(a(i + 1))), L.at(a(i + 1), L.r + 0.5), L.at(a(i), L.r + 0.5)], S);
  for (const [from, to] of [[L.out - 0.1, L.end], [L.in + 0.14, far]]) { const k = Math.ceil(Math.abs(to - from) * L.r / 0.9); for (let i = 1; i <= k; i++) barrier(L.at(from + (to - from) * (i - 1) / k, L.r + 0.3), L.at(from + (to - from) * i / k, L.r + 0.3), F); }
  barrier(B, L.at(L.in + 0.02, L.r + 0.25), F);      // (the corner of rock between the walk and the seat)
  // the rail: where the stone dips below the height of the wall, a flat bar of bronze keeps it, from stone to stone
  const H = F + 2.9, over = a => W + L.wall(a).top + 0.18 > H - 0.02, arcs = Array.from({ length: 141 }, (_, i) => L.south + 1.25 - 2.5 * i / 140).filter(a => !over(a)), ends = [arcs[0], arcs.at(-1)], rr = L.r + 0.5;
  const bar = [arcs[0] + 0.1, ...arcs.filter((_, i) => i % 2 === 0), ends[1] - 0.1];
  b.mesh(BRONZE, ribbon(bar.map(a => { const e = 0.018, w = 0.1, t = 0.055, P = (d, h) => [...L.at(a, rr + d), h]; return [P(w, H - t), P(-w, H - t), P(-w, H - e), P(-w + e, H), P(w - e, H), P(w, H - e)]; }), { closed: true, ends: true }));
  for (const k of [-0.84, -0.56, -0.28, 0.28, 0.56, 0.84]) { const a = L.south + k * (ends[0] - ends[1]) / 2, [X, Y] = L.at(a, rr), foot = W + L.wall(a).top + 0.17; b.cyl(BRONZE, X, Y, foot, H - 0.03, 0.028, 0.028, 8); b.cyl(BRONZE, X, Y, foot, foot + 0.03, 0.075, 0.06, 10); }
  L.rail = { H, r: rr, arc: bar };
}
const BRONZE = 'c#6e5536/0.45/1';

// UVs in feet, as the walls and paving have them, projected along whichever axis a face is most square to
export function feetUV(g) {
  if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax >= az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
