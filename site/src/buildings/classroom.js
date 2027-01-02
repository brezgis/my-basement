// The Children's House: a Montessori classroom behind the first arch of the Snail Walk, past a small cloakroom. It stands on a
// site of its own (campus.js), so that its plan is that of casa/room.js and everything made for that room fits: the
// shelves and their materials (casa/display.js) are set out by furnish/classroom.js. Only the shell is new here. There
// is no outside wall, so the windows are deep lit recesses, and a low vault with ribs goes over the room.
//
//   X 0..38 from the blackboard to the door, Y 0..28 from the recesses to the long shelves; the cloakroom X 39.1..48.9, round Y 22
import { passage } from 'shared/passage.js';
import { ROOM } from '../casa/room.js';

const Y = 22, MID = 14;
export const CLASSROOM = { name: ROOM.NAME, cloak: 'The Cloakroom', spring: 7.9, rise: 2.9, way: null, lobby: null, far: 48.9,
  recesses: [4.6, 11.4, 18.2, 25.5, 33.2], recess: { half: 2.15, spring: 5.3, rise: 1.9, power: 2.2, deep: 1.05 }, door: { half: 2.1, spring: 6.1, rise: 2 } };
const WALL = 'plaster#fff6e6', STONE = 'limestone_smooth', OAK = 'oak_light#e6cfa4';

export default function classroom(b) {
  const C = CLASSROOM, { X0, X1 } = ROOM, crown = C.spring + C.rise, D = C.door;
  b.room(C.name, X0, X1, -C.recess.deep, 28, 0, crown + 0.1); b.room(C.cloak, X1 + 0.2, C.far, Y - 2.8, Y + 2.8, 0, 9);
  C.way = passage(b, { start: [X1, MID], heading: 180, floor: 0, run: [{ go: X1 - X0 }], half: MID, spring: C.spring, rise: C.rise, power: 2.6, wall: WALL, vault: WALL, trim: STONE, base: 'c#a7b29a/0.62', ground: 'floor', zone: [[0, C.name]], ribs: [8.65, 16.15, 23.2, 30],
    openings: C.recesses.map(x => ({ s: X1 - x, side: 'L', ...C.recess, wall: 'plaster#b4c4b2' })) });
  b.finishes({ [C.name]: { trim: STONE }, [C.cloak]: { trim: STONE } });
  const end = { ax: 'Y', t: 1.1, a: -0.6, b: 28.6, h0: -0.6, h1: crown + 0.5, fl: 0, trim: STONE, wood: STONE, base: false };
  b.wall({ ...end, c: X0 - 0.55, neg: WALL, pos: WALL });
  b.wall({ ...end, c: X1 + 0.55, neg: WALL, pos: WALL, opens: [{ kind: 'cased', arch: D.rise, at: Y - D.half, w: 2 * D.half, head: D.spring + D.rise, case: 'plain', inside: true, threshold: false }] });
  for (const s of [-1, 1]) { for (const [out, h0, h1] of [[0.1, -0.26, -0.14], [0.2, -0.14, 0.12]]) { const a = Y + s * (D.half - out * 0.4), c = Y + s * (D.half + 0.42 + out); b.box(STONE, X1 - 0.08 - out, X1 + 1.18 + out, Math.min(a, c), Math.max(a, c), D.spring + h0, D.spring + h1, { collide: false }); } }      // (the arch stands on a stepped stone each side)
  b.box('floor', X1 - 0.02, X1 + 1.12, Y - D.half, Y + D.half, -0.3, 0.001, { collide: false }); b.surface(X1 - 0.2, X1 + 1.3, Y - D.half, Y + D.half, 0);
  C.lobby = passage(b, { start: [C.far, Y], heading: 180, floor: 0, run: [{ go: C.far - X1 - 1.1 }], half: 2.7, spring: 6.5, rise: 2.4, wall: WALL, vault: WALL, trim: STONE, base: 'oak_light', ground: 'slate_floor', zone: [[0, C.cloak]], ends: [{ half: 2.3, spring: 4.7, rise: 2.3 }, D] });
}
