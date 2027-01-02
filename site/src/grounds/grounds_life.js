// The animals of the terrace (grounds.js loads this once its planting is built). Most are the lab's and the house's own
// (creatures/: the crew in kit.js loads each only when the visitor is outdoors and near, at the right hour); the snails
// and salamanders are creatures/crawlers.js's, and the frog is made here after the house's.
//
//   by day        sparrows on the flags and the parapet, a robin on the pots' rims and the boulder, a blackbird turning
//                 over the moss in the pine's bowl and the flags (it flies up into the pine); butterflies over the pots'
//                 white flowers, some crossing to the parapet and out over the drop; a dragonfly over the brink at
//                 midday; three swallows hawking across the clouds outside the mouth of the grotto in the afternoon;
//                 two snails, one creeping round a pot's rim and one on the damp flags by the tub (a faint trail behind)
//   at dusk       a hedgehog crossing the south of the terrace; bats out over the drop, beyond the parapet
//   at night      fireflies among the pots, moths at the hanging lanterns, the frog by the tub (it sits under the fern
//                 pots from dusk; come close and it hops off to another)
// Nothing flies overhead at night inside the terrace (under a low roof of rock it is unsettling).

import { creatureKit } from 'shared/creatures/kit.js';
import { fireflies, butterflies, swallows, bats, moths, dragonflies } from 'shared/creatures/swarms.js';
import { sparrows, robin, blackbird } from 'shared/creatures/birds.js';
import { hedgehog } from 'shared/creatures/beasts.js';
import { crawlers, flatTrail } from 'shared/creatures/crawlers.js';
import { CAVE } from '../buildings/cliff-rock.js';
import { hoppingFrog } from 'shared/creatures/frogs.js';
import { COURT } from '../campus.js';

const PAVE = 0.34;

export function animals(ctx, E, meadowOn = false) {
  const day = ctx.day, hour = () => day.hour ?? 12;
  const kit = creatureKit(ctx, { groundAt: (x, z) => E.level(x, z) + 0.05 });
  const sunny = () => day.light > 0.7 && hour() >= 8.5 && hour() < 18, afternoon = () => day.light > 0.7 && hour() >= 13.5, light = () => day.light > 0.45;
  const dusk = () => hour() >= 12 && day.light < 0.6 && day.light > 0.08, night = () => day.light < 0.35;
  const [cx, cz] = [COURT.Y, COURT.X], inCourt = ([x, , z]) => Math.hypot(x - cx, z - cz) < COURT.r;
  const court = E.fireflies.filter(inCourt);
  if (court.length) fireflies(kit, { name: 'court fireflies', spots: () => court, x: cx, z: cz, from: 0.4, when: () => day.night > 0.3 && ctx.mode !== 'orbit' });

  // butterflies: the pots' flowers, and a list that runs from the south-west pots along the parapet's top and out into
  // the air beyond it (they drift out through the mouth and come back)
  const flowers = E.flowers.court.slice().sort((a, b) => Math.atan2(a[0] - cx, a[2] - cz) - Math.atan2(b[0] - cx, b[2] - cz));
  const clumps = (list, n) => { const out = []; for (let k = 0; k < n; k++) { const c = list[Math.floor((k + 0.5) / n * list.length)]; if (c) out.push(list.filter(p => Math.hypot(p[0] - c[0], p[2] - c[2]) < 14).slice(0, 40)); } return out.filter(l => l.length > 2); };
  const out = []; for (let i = 0; i < 9; i++) { const a = (215 + i * 13) * Math.PI / 180, rr = COURT.r + (i % 3) * 6; out.push([cx + Math.sin(a) * rr, PAVE + 3 + (i % 4) * 1.5, cz + Math.cos(a) * rr]); }
  if (flowers.length > 3) butterflies(kit, { name: 'court butterflies', seed: 777, x: cx, z: cz, n: 7, load: 170, live: 150, flowers: () => [...clumps(flowers, 3), [...flowers.filter(f => f[0] < cx - 6).slice(0, 8), ...out]], when: sunny });

  // birds
  const pine = E.pineTree ? [E.pineTree] : [];
  sparrows(kit, { name: 'court sparrows', x: cx + 2, z: cz - 2, r: 13, n: 4, trees: pine, perches: E.perches.slice(-2), load: 170, live: 140, when: light });
  if (E.perches.length) robin(kit, { name: 'court robin', perches: E.perches, face: Math.PI, forage: { x: cx + 3, z: cz - 6, r: 7 }, load: 170, live: 140, when: light });
  if (E.pineTree) blackbird(kit, { name: 'court blackbird', field: { x: cx - 2, z: cz + 4, r: 10 }, hide: [E.pineTree.x - 4, E.pineTree.y + 13, E.pineTree.z - 3], load: 170, live: 140, when: () => day.light > 0.3 });
  // outside the mouth: swallows across the clouds by day, bats at dusk (the ground there is the meadow's height: the air
  // below the cliff is given as a negative height above it)
  swallows(kit, { name: 'mouth swallows', x: cx - 40, z: cz, rx: 30, rz: 45, y: -14, amp: 6, n: 3, load: 260, live: 240, when: afternoon });
  bats(kit, { name: 'mouth bats', beats: [[cx - 32, cz - 18, 9, -18, 0], [cx - 38, cz + 12, 11, -16, 2], [cx - 30, cz + 2, 8, -21, 4]], load: 220, live: 200, when: dusk });
  // and nearer: a pair of swallows looping round the courtyard itself at the height of the upper windows, and a pair along
  // the cliff's face past the fronts' outer windows; at dusk two bats take the courtyard over and two more the face
  swallows(kit, { name: 'court swallows', x: cx + 1, z: cz, rx: 13, rz: 16, y: 13, amp: 4, n: 2, load: 200, live: 180, when: afternoon });
  swallows(kit, { name: 'face swallows', x: cx - 28, z: cz, rx: 5, rz: 54, y: -17, amp: 5, n: 2, load: 260, live: 240, when: afternoon });
  bats(kit, { name: 'court bats', beats: [[cx + 4, cz - 9, 7, 13, 1], [cx - 3, cz + 9, 8, 15, 3]], load: 200, live: 180, when: dusk });
  bats(kit, { name: 'face bats', beats: [[cx - 27, cz - 30, 8, -16, 5], [cx - 27, cz + 30, 8, -17, 1]], load: 240, live: 220, when: dusk });
  // a dragonfly over the brink at midday, between the loungers and the parapet
  dragonflies(kit, { name: 'brink dragonfly', x: cx - 16, z: cz - 3, y: PAVE + 0.2, at: (a, s) => [cx - 15 - Math.sin(a) * 4 * s, cz - 3 + Math.cos(a) * 8 * s], n: 1, when: () => day.light > 0.75 && hour() >= 10.5 && hour() < 16.5 });
  // moths at the hanging lanterns after dark
  const lamps = E.S.flames ?? [];
  if (lamps.length) moths(kit, { name: 'lantern moths', lamps: lamps.slice(0, 6), rest: 0.75, when: () => day.light < 0.4 });
  // a hedgehog crossing the south of the terrace from dusk, from the west pots to the east
  hedgehog(kit, { name: 'terrace hedgehog', a: [cx - 9, cz - 17], b: [cx - 7, cz + 17], w: 2, glow: 0.35, when: dusk });

  onTheRock(ctx, E).catch(e => console.warn('grounds: nothing on the rock', e));
  frog(kit, E, night);

  if (meadowOn) {
    const meadow = E.fireflies.filter(p => !inCourt(p));
    if (meadow.length) fireflies(kit, { name: 'meadow fireflies', seed: 4242, spots: () => meadow, x: 60, z: -20, load: 400, live: 400, from: 0.4, when: () => day.night > 0.3 && ctx.mode !== 'orbit' });
  }
}

// ---- Snails and salamanders: on the rock all round (buildings/cliff-creatures.js says where), one round a pot's rim, one on
// the damp flags by the tub, and one on the courtyard's wall ------------------------------------------------------------------
async function onTheRock(ctx, E) {
  const list = (await CAVE.rounds) ?? [], rim = (E.rims ?? []).find(p => p.kind === 'pot' || p.kind === 'urn');
  if (rim) list.push({ kind: 'banded', seed: 61, scale: 0.85, trail: flatTrail([rim.x, rim.y + 0.004, rim.z], [0, 1, 0], rim.r, rim.r) });
  if (E.tub) list.push({ kind: 'banded', seed: 62, trail: flatTrail([E.tub.x - 1.6, PAVE + 0.006, E.tub.z + 5.6], [0, 1, 0], 1.5, 0.9, 32, 0.6) });      // (east of the barrel, clear of its turned stair)
  globalThis.__crawl = crawlers(Object.create(ctx, { scene: { value: Object.getPrototypeOf(ctx).scene ?? ctx.scene } }), list);      // (for test pictures)
}

// ---- The frog: sits in the shade of the fern pots and by the tub from dusk; come close and it hops to another -------------
function frog(kit, E, when) {
  const rims = (E.rims ?? []).filter(p => p.kind === 'jar');
  hoppingFrog(kit, { name: 'terrace frog', y: PAVE, when, spots: [...rims.slice(0, 4).map(p => [p.x + p.r + 0.9, p.z + 0.3]), ...(E.tub ? [[E.tub.x + 3.4, E.tub.z - 1.2]] : [])] });
}
