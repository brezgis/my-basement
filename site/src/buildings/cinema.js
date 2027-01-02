// The Cinema, behind the curtain at the end of the Snail Walk: a vaulted room with a low step between its two rows, tall
// panels of plain woven cloth between its ribs, and a flat arch over the stage at its far end. Its shape is the shared passage
// (engine/src/passage.js), twice: the short way in, and the room. What stands in it is furnish/cinema.js.
import { passage } from 'shared/passage.js';

const CARPET = 'wool#7c5759';
export const CINEMA = { name: 'The Cinema', half: 11, long: 33, way: null, door: null, floor: 0, drop: 0.6, step: 13.5, lobby: 5, stage: 29.6, rise: 1.1,      // (drop: how much lower the front is; step, stage: how far in they are)
  screen: { w: 13, h: 9.75, low: 1.35, back: 1.5 }, arch: { half: 7.6, spring: 9, rise: 3, power: 3.2 }, vault: { spring: 9.2, rise: 4, power: 2.6 }, panels: [4.1, 9.7, 15.3, 20.9, 26.4], ribs: [6.9, 12.5, 18.1, 23.65] };

export default function cinema(b, { X, Y, floor }) {      // X, Y: the middle of the arch at the end of the hall, which runs west
  const C = CINEMA, { name, half, long, lobby, arch, vault, screen } = C, low = floor - C.drop, x = X - lobby, far = long + screen.back; C.floor = low;
  C.door = b.portal(X - 0.2, X + 0.2, Y - 2.5, Y + 2.5, floor, floor + 7.6, 'X'); C.door.shut = true;      // (the curtain is closed until somebody comes: furnish/cinema.js)
  b.room(name, x, X, Y - 2.6, Y + 2.6, low, floor + 8, { music: false }); b.room(name, x - far - 0.2, x, Y - half - 0.5, Y + half + 0.5, low, low + vault.spring + vault.rise + 0.4, { music: false });
  passage(b, { start: [X, Y], heading: 180, floor, run: [{ go: lobby }], half: 2.5, spring: 5.1, rise: 2.5, power: 2, moulding: false, wall: 'plaster', trim: 'limestone_smooth', base: 'oak_light', ground: CARPET, zone: [[0, 'The Lower Snail Walk'], [0.5, name]] });      // (its first foot is drawn with the hall: it lies outside the closed curtain)
  b.finishes({ [name]: { trim: 'c#b3a47e/0.7' } });
  C.way = passage(b, { start: [x, Y], heading: 180, floor: low, run: [{ go: long }], half, ...vault, wall: 'plaster#7b7862', vault: 'c#36535e/0.95', trim: 'c#b3a47e/0.7', base: 'walnut', ground: CARPET, zone: [[0, name]], ribs: C.ribs, bands: true,
    openings: C.panels.flatMap(s => ['L', 'R'].map(side => ({ s, side, half: 1.85, spring: 6.3, rise: 1.85, deep: 0.3, wall: 'linen#b3ab90' }))), ends: [{ half: 2.5, spring: 5.1 + C.drop, rise: 2.5 }, arch] });
  // the back of the room is higher, and the stage stops a visitor
  const at = C.way.at; b.surfacePolygon([at(-0.1, -half - 0.1), at(C.step, -half - 0.1), at(C.step, half + 0.1), at(-0.1, half + 0.1)], floor);
  b.block(x - far, x - C.stage, Y - half, Y + half, low, low + 12);
}
