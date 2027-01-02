// Where the snails and salamanders live on the rock (engine/src/creatures/crawlers.js draws them and moves them): few, and each
// by itself, so that they are come upon one at a time. Each is a line from somewhere a visitor might stand to the stone; its round is laid
// there on the finished rock by the mason who made it (cliff-mason.js). No imports: a worker reads this.
//
// Limestone and damp are what they want: the lapidary snail keeps to the bare face and the banded one to the green ledges; the
// fire salamanders to the wet rock below the pool and the shaded foot of the walks; the cave salamanders to the dark.

export function creaturesOn(plan, cave) {
  const walk = (side, f, up, o) => { const C = plan[side].cols, c = C[Math.round(f * (C.length - 1))]; return { from: [(c.out[0] + c.back[0]) / 2, (c.out[1] + c.back[1]) / 2, 0.34 + c.h + up], dir: [-c.n[0], -c.n[1], 0], ...o }; };
  const list = [
    // the west walk and the lookout
    walk('west', 0.16, 3.4, { kind: 'lapidary', r: 0.7, seed: 11 }),
    walk('west', 0.42, 1.0, { kind: 'fire', r: 1.2, wide: 1.9, seed: 12 }),
    walk('west', 0.56, 4.3, { kind: 'banded', r: 0.6, seed: 13 }),
    { from: [-14, 2, 13], dir: [-0.15, 1, 0.1], kind: 'lapidary', r: 0.6, seed: 14 },
    // the east walk, up to the cave
    walk('east', 0.1, 2.6, { kind: 'banded', r: 0.7, seed: 21 }),
    walk('east', 0.33, 4.6, { kind: 'lapidary', r: 0.6, seed: 22 }),
    walk('east', 0.47, 0.9, { kind: 'fire', r: 1.3, wide: 1.9, seed: 23 }),
    walk('east', 0.74, 3.6, { kind: 'lapidary', r: 0.7, seed: 24 }),
    // the two cheeks of the cut, by the landings
    { from: [17, 9, 4.2], dir: [-1, 0.1, 0], kind: 'banded', r: 0.6, seed: 31 },
    { from: [104.5, 9.5, 1.5], dir: [1, 0.15, 0], kind: 'lapidary', r: 0.6, seed: 32 },
    // on the shelf under the pool's brink and the landings, for those who lean over
    { from: [52, 5.2, 1], dir: [0, 0, -1], kind: 'fire', r: 0.5, wide: 1.2, seed: 41 },
    { from: [60, -3, -2], dir: [0, 0, -1], kind: 'fire', r: 0.9, wide: 1.4, seed: 44 },
    { from: [73, 2.9, 1], dir: [0, 0, -1], kind: 'banded', r: 0.5, seed: 42 },
    { from: [30, 6.6, 1], dir: [0, 0, -1], kind: 'banded', r: 0.5, seed: 43 },
  ];
  if (cave) {
    const at = (t, s, up, toT, toS, rise, o) => { const [X, Y] = cave.P(t, s), [X1, Y1] = cave.P(toT, toS), l = Math.hypot(X1 - X, Y1 - Y); return { from: [X, Y, cave.floorAt(X, Y) + up], dir: [(X1 - X) / l, (Y1 - Y) / l, rise], ...o }; };
    const w = cave.wayAt(1.9);
    list.push({ from: [w.X, w.Y, w.f + 3.2], dir: [w.dir[1], -w.dir[0], 0], kind: 'lapidary', r: 0.5, seed: 51 },
      at(13.4, -2.0, 1.7, 13.9, -6, 0, { kind: 'cave', r: 0.7, wide: 1.5, seed: 52 }),
      at(15.5, 3.2, 3.4, 15.5, 8, 0, { kind: 'cave', r: 0.8, wide: 1.6, seed: 53 }));
  }
  return list;
}

// The rock behind the lookout's seat, as a grid for the jasmine to climb on (grounds_edges.js): `u` along the wall from the middle of the
// seat (west is plus), `v` up it from the floor, in feet. Level lines out from over the seat, and above head height a fan of them that
// follows the stone round under the brow.
export const WALL = { u0: -7.7, v0: 0, cell: 0.3, nu: 56, nv: 40 };
export function behindSeat(L) {
  const W = WALL, F = 0.34 + L.h, stand = 3.4, level = 6.6, reach = L.r + 0.5 - stand;
  return { nu: W.nu, nv: W.nv, far: 16, line: (i, j) => {
    const a = Math.PI / 2 + (W.u0 + i * W.cell) / L.r, v = W.v0 + j * W.cell, up = v <= level ? 0 : Math.min(1.25, (v - level) / reach), [X, Y] = L.at(a, stand);
    return { from: [X, Y, F + Math.min(v, level)], dir: [Math.cos(a) * Math.cos(up), Math.sin(a) * Math.cos(up), Math.sin(up)] }; } };
}

// Where earth has gathered on the ledges below the terrace and something has seeded itself: lines straight down onto them, a few
// to each place, and lines up to the undersides where roots hang through. The masons say where they land; grounds_edges.js
// plants what lies level enough to hold it.
export function growingOn() {
  const at = [], r = i => { const q = Math.sin(i * 127.1 + 3.3) * 43758.5; return q - Math.floor(q); };
  [[28, 1], [38, 0], [56, -3], [67, -2], [84, 0], [97, -2], [20, -11], [36, -13], [50, -12], [64, -17], [8, -14], [108, -12], [-8, -14], [126, -18]].forEach(([X, Y], k) => { const n = 4 + Math.floor(r(k) * 4); for (let i = 0; i < n; i++) at.push({ from: [X + (r(k * 31 + i) - 0.5) * 6, Y + (r(k * 47 + i) - 0.5) * 5, -2.5], dir: [0, 0, -1], what: 'plant', k: r(k * 13 + i) }); });
  for (let i = 0; i < 16; i++) at.push({ from: [-6 + i * 8.6 + 5 * r(i + 200), -13 + 10 * r(i + 300), -84], dir: [0, 0, 1], what: 'root', k: r(i + 400) });
  return at;
}
