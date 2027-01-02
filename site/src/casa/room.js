// Casa dei Bambini: one room of a Montessori school, at the size of grown-ups. A primary classroom (the children of
// three to six) as the makers' photographs and Montessori's own books show one, built as the basement's buildings are:
// a function of `b` (basement/src/building.js makeSite), in the room's own plan feet, so that it stands wherever its
// site says and faces whichever way (the standalone page gives it a site of its own: main.js; a "place" elsewhere
// gives it another).
//
// Plan, in feet (X along the window wall, left to right as you stand outside it; Y from the windows back into the room):
//
//      Y 28 +---bells--+--tower---- sensorial shelves --cabinet--+-- practical life ------- washstand --+
//           | bead     |red                                       |solids       low table                  |
//           | cabinet   rods                                     and cubes                             door  |  <- the door, X 38, Y 20.5..23.5
//           | golden beads  table                                               table       guide's chair |
//           | number rods           ( the ellipse on the floor )                                          |
//           +--numerals--+                                                   small table                  |
//           | blackbd    table  |metal     rug        table        |leaves     reading corner              |
//      Y  0 +==letters===========|insets==globes========maps========|==bench and cushions===bookcase======+
//           X 0                                                                         X 38
//
// Low shelves stand out from the walls at X 8, 15, 23 and 29.5, and along Y 8.5, and part the areas from each other.
// In the basement these are the places of the vault's ribs, between the recesses.
// The five areas in the classic order round the walls from the door: practical life, sensorial, mathematics,
// language, culture. Each material is exactly one, at its true size (display.js); six of them can be worked with
// (work/). The furniture is full size: tables 29 in. high, chairs of wood, shelves low and open but an adult's.

import * as THREE from 'three';
import { buildDisplays } from './display.js';

export const ROOM = { X0: 0, X1: 38, Y0: 0, Y1: 28, FL: 0, CL: 12, NAME: 'Casa dei Bambini' };
export const DOOR = { X: 38, Y0: 20.5, Y1: 23.5 };
const T = 1.1;                                      // the outside walls
// Wood and paint. Beech for everything the children (here: the visitor) use; pale walls; oak boards underfoot.
export const BEECH = 'oak_light#fff1d8', BEECH_DARK = 'oak_light#e2c49a', WALL = 'c#f4efe6/0.92';
const TOP = 2.42;                                   // a table's top: 29 in.

// Where work can be laid out: at a table (a place at it, with a chair) or on a rug on the floor. Plan feet; q is the
// way the sitter faces (0 +Y, 1 -X, 2 -Y, 3 +X); the work lies in front of the seat.
export const TABLES = [
  { id: 'tA', X: 30.0, Y: 17.4, w: 4.0, d: 2.5, seats: [{ dx: -0.95, side: -1 }, { dx: 0.95, side: -1 }] },      // between practical life and the door
  { id: 'tB', X: 7.2, Y: 18.5, w: 4.0, d: 2.5, seats: [{ dx: -0.95, side: -1 }, { dx: 0.95, side: -1 }] },       // in the mathematics
  { id: 'tC', X: 10.9, Y: 3.9, w: 3.2, d: 2.3, seats: [{ dx: 0, side: 1 }] },                                     // in the second recess's light, language
  { id: 'tD', X: 24.6, Y: 6.2, w: 4.0, d: 2.5, seats: [{ dx: 0, side: 1 }] },                                     // in the fourth's, culture
  { id: 'tE', X: 32.0, Y: 11.9, w: 2.6, d: 2.0, seats: [{ dx: 0, side: -1 }] },                                   // a small table for one
];
export const RUGS = [
  { id: 'r1', X: 12.0, Y: 22.6, w: 4.2, d: 2.8 },       // before the sensorial shelves
  { id: 'r2', X: 17.6, Y: 22.6, w: 4.2, d: 2.8 },
  { id: 'r3', X: 18.6, Y: 4.6, w: 4.2, d: 2.8 },        // between the globes and the circle
  { id: 'r4', X: 4.7, Y: 13.0, w: 2.8, d: 4.2 },        // beside the number rods
];
export const ELLIPSE = { X: 18.3, Y: 13.7, a: 7.4, b: 4.0 };
export const CHAIR = { X: 35.6, Y: 16.4, faces: [21, 12] };        // the guide's observation chair, by the door
export const BASKET = { X: 36.9, Y: 18.6 };                           // the rolled rugs, inside the door

export default function room(b) {
  const { X0, X1, Y0, Y1, FL, CL } = ROOM, G = b.G;
  b.finishes({ [ROOM.NAME]: { wall: WALL, base: 'oak_light#d9bf95', floor: 'floor', ceil: 'c#f7f3ec/0.95' } });

  // ---- the shell: walls, windows, the door, floor and ceiling ---------------------------------------------------
  b.floor(X0 - 0.4, X1 + 0.4, Y0 - 0.4, Y1 + 0.4, FL, { thick: 0.6, under: null });
  b.ceiling(X0 - 0.4, X1 + 0.4, Y0 - 0.4, Y1 + 0.4, CL, { thick: 0.5 });
  b.box('stone', X0 - T, X1 + T, Y0 - T, Y1 + T, CL + 0.5, CL + 1.4);                       // the roof over it, flat
  const WIN = { kind: 'win', sill: 2.55, head: 10.4, w: 4.6, n: 2, bars: [1, 3] };
  const wins = [2.6, 9.6, 16.6, 23.6, 30.6].map(at => ({ ...WIN, at }));
  const OUT = 'hewn', side = { t: T, h0: FL - 0.6, h1: CL + 0.5, fl: FL, trim: 'limestone_smooth', wood: BEECH_DARK, sash: 'sash', base: 'oak_light#d9bf95' };
  b.wall({ ...side, ax: 'X', c: Y0 - T / 2, a: X0 - T, b: X1 + T, neg: OUT, pos: WALL, opens: wins });
  b.wall({ ...side, ax: 'X', c: Y1 + T / 2, a: X0 - T, b: X1 + T, neg: WALL, pos: OUT });
  b.wall({ ...side, ax: 'Y', c: X0 - T / 2, a: Y0, b: Y1, neg: OUT, pos: WALL });
  b.wall({ ...side, ax: 'Y', c: X1 + T / 2, a: Y0, b: Y1, neg: WALL, pos: OUT, opens: [{ kind: 'door', at: DOOR.Y0, w: DOOR.Y1 - DOOR.Y0, head: 7.4, hinge: 'a', swing: 'neg', style: 'five', fixed: true, leaf: BEECH_DARK, case: 'plain' }] });
  b.room(ROOM.NAME, X0, X1, Y0, Y1, FL, CL);
  // outside the windows: a stone terrace with a parapet, and then the clouds
  b.box('flagstone', X0 - T, X1 + T, -9, Y0 - T, FL - 0.8, FL - 0.25, { collide: false });
  b.box('hewn', X0 - T, X1 + T, -9.6, -9, FL - 0.8, FL + 2.7);
  b.box('limestone_smooth', X0 - T - 0.1, X1 + T + 0.1, -9.75, -8.85, FL + 2.7, FL + 2.95);
  for (const [a, c] of [[X0 - T - 0.6, X0 - T], [X1 + T, X1 + T + 0.6]]) b.box('hewn', a, c, -9.6, Y1 + T, FL - 0.8, FL + 2.7);
  b.box('hewn', X0 - T - 0.6, X1 + T + 0.6, -9.6, Y1 + T, FL - 6, FL - 0.8);

  // ---- the floor: the ellipse, a line painted on the boards ---------------------------------------------------
  {
    const N = 120, E = ELLIPSE, w = 0.12, pos = [], nor = [], uv = [];
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, pt = (a, r) => [E.X + (E.a + r) * Math.cos(a), E.Y + (E.b + r) * Math.sin(a)];
      const [p0, p1, q0, q1] = [pt(a0, -w / 2), pt(a0, w / 2), pt(a1, -w / 2), pt(a1, w / 2)], h = FL + 0.012;
      for (const [x, y] of [p0, p1, q1, p0, q1, q0]) { pos.push(x, h, -y); nor.push(0, 1, 0); uv.push(x, y); }
    }
    b.mesh('c#3f5f78/0.7', geomOf(pos, nor, uv));
  }

  // ---- lamps: four schoolhouse globes, and daylight bouncing about by day ---------------------------------------
  for (const [X, Y] of [[10, 9.5], [28.5, 9.5], [10, 19.5], [28.5, 19.5]]) b.kit.ceilingLight(b.fr(X, Y, FL), 0, 0, CL - FL, { kind: 'schoolhouse', lit: true, drop: 3.2, power: 0.9 });
  b.fill(12, 10, CL - 1, 1.0); b.fill(27, 16, CL - 1, 0.9);

  // ---- furniture ---------------------------------------------------------------------------------------------
  const K = b.kit;
  for (const t of TABLES) {
    const f = b.fr(t.X, t.Y, FL, 0);
    workTable(K, f, t.w, t.d);
    for (const s of t.seats) K.diningChair(f, s.dx, s.side * (t.d / 2 + 0.55), { dq: s.side < 0 ? 0 : 2, back: 'spindle', pad: false, wood: BEECH, sit: false });
  }
  // the practical-life table by the sink: low, for pouring and polishing on a mat
  workTable(K, b.fr(32.0, 26.3, FL, 0), 3.2, 1.9, 1.75);
  buildDisplays(b);
  b.later(ctx => import('./paint.js').then(m => m.paintRoom(ctx)).catch(e => console.error('paint', e)));
  return { ROOM, TABLES, RUGS, ELLIPSE, CHAIR, BASKET, DOOR };
}

// A plain light table of beech: a top with eased edges on four square tapered legs, as Montessori's own ("so light that
// two four-year-old children can easily carry them about"), here at 29 in.
export function workTable(K, f, w, d, top = TOP) {
  const m = BEECH;
  f.bev(m, -w / 2, w / 2, -d / 2, d / 2, top - 0.1, top, 0.02);
  const lx = w / 2 - 0.18, ly = d / 2 - 0.18;
  for (const sx of [-1, 1]) {
    f.bev(m, -lx, lx, sx * ly - 0.04, sx * ly + 0.04, top - 0.36, top - 0.1, 0.008, { grain: 'x' });
    f.bev(m, sx * lx - 0.04, sx * lx + 0.04, -ly, ly, top - 0.36, top - 0.1, 0.008, { grain: 'y' });
  }
  for (const x of [-lx, lx]) for (const y of [-ly, ly]) f.bev(m, x - 0.075, x + 0.075, y - 0.075, y + 0.075, 0, top - 0.1, 0.01, { grain: 'z', taper: 0.25 });
  f.block(-w / 2, w / 2, -d / 2, d / 2, 0, top, { low: true });
}

// a geometry from flat arrays (plan triangles already in the building's three.js space)
function geomOf(pos, nor, uv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
