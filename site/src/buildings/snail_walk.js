// The Snail Walk: the hall that goes on from the Tree Room's far landing. It runs north into the rock, turns left down eight
// easy steps and goes on west, and its rooms open off it through rounded arches without doors. Its shape is the shared
// vaulted passage (engine/src/passage.js); what stands and hangs in it is furnish/snail_walk.js.
import { passage } from 'shared/passage.js';
import cinema from './cinema.js';

export const WALK = { upper: 'The Snail Walk', lower: 'The Lower Snail Walk', half: 3.5, top: 10, foot: 6, bend: 20.5, turned: 20.5 + 5.5 * Math.PI, way: null };      // (top, foot: its floor before and after the steps; bend, turned: how far along it the turn begins and ends)
const ARCH = { half: 2.3, spring: 4.7, rise: 2.3 }, BOOKS = { half: 2.75, spring: 4.7, rise: 2.3, power: 2.5, deep: 1.25 }, END = { half: 2.5, spring: 5.1, rise: 2.5 };
// The arches, by how far along the hall their middles are. An arch with `open: true` is a doorway and not a recess: its back,
// the lamp on it and what stands in it are left out, and the drawing looks through it. The room behind begins at the far end
// of its depth (see "Adding a room" in README.md here, and WAY_IN below for where that is).
export const ARCHES = {
  classroom: { ...ARCH, s: 8.5, side: 'L', deep: 1.9, open: true }, books1: { ...BOOKS, s: 16, side: 'L' },
  bench: { half: 2.9, spring: 4.7, rise: 2.3, power: 2.4, s: 6.7, side: 'R', deep: 1.4 }, cave: { ...ARCH, s: 16, side: 'R', deep: 1.9 },
  door: { ...ARCH, s: WALK.turned + 7.8, side: 'R', deep: 1.9 }, books2: { ...BOOKS, s: WALK.turned + 9.3, side: 'L' }, urn: { ...ARCH, s: WALK.turned + 20.6, side: 'L', deep: 1.9 },
};

// where an arch leads: the middle of its far end on the plan, the height of its floor, and the way one goes through it (degrees)
export const WAY_IN = a => { const P = WALK.way, sg = a.side === 'L' ? 1 : -1, [X, Y] = P.at(a.s, sg * (WALK.half + a.deep)); return { X, Y, floor: P.level(a.s), heading: P.way(a.s) * 180 / Math.PI + sg * 90 }; };

export default function snailWalk(b, { X, Y }) {      // X, Y: the middle of the arch it begins at
  const { half, top, foot, bend, turned, upper, lower } = WALK, x = X - 11, y = Y + bend, west = x - 27.8, hi = top + 10.7, lo = foot + 10.7;
  WALK.way = passage(b, { start: [X, Y], heading: 90, floor: top, run: [{ go: bend }, { turn: 90, r: 11 }, { go: 27.8 }], half, spring: 8.2, rise: 2.4,
    wall: 'plaster#fffaf0', vault: 'plaster#fffaf0', trim: 'limestone_smooth', base: 'oak_light', ground: 'slate_floor', zone: [[0, upper], [turned, lower]],
    steps: { from: bend + 0.6, n: 8, go: 2, rise: (top - foot) / 8, rail: 'c#b08d4a/0.35/1', riser: 'c#7d715d/0.9' }, ribs: Array.from({ length: 13 }, (_, i) => 1.6 + i * (turned + 27.8 - 3.2) / 12), openings: Object.values(ARCHES).map(a => ({ ...a, through: !!a.open })), ends: [END, END] });
  for (const n of [upper, lower]) b.finishes({ [n]: { trim: 'limestone_smooth' } });      // (its arches and mouldings. The passage lays its own oak skirting)
  // as the light and the drawing know it: the first run and the turn are one room, what lies round the corner is the next
  b.room(upper, X - 5.15, X + 5.6, Y, y, top, hi); b.room(upper, x, X + half + 0.2, y, y + 14.7, foot, hi);
  b.room(lower, west, x, y + 5.4, y + 16.6, foot, lo);
  b.portal(X - 2.5, X + 2.5, Y - 0.2, Y + 0.2, top, top + 7.6, 'Y'); b.portal(x - 0.2, x + 0.2, y + 7.5, y + 14.5, foot, lo, 'X');
  for (const a of Object.values(ARCHES)) if (a.open) { const w = WAY_IN(a), along = Math.abs(Math.cos(w.heading * Math.PI / 180)) > 0.5, [dx, dy] = along ? [0.2, a.half] : [a.half, 0.2]; b.portal(w.X - dx, w.X + dx, w.Y - dy, w.Y + dy, w.floor, w.floor + a.spring + a.rise, along ? 'X' : 'Y'); }
  cinema(b, { X: west, Y: y + 11, floor: foot });
}
