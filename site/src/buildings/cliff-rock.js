// The rock of the island round the place, as the building asks for it: cliff-plan.js has the sums, cliff-field.js the shape,
// cliff-mason.js the workers' side. cliffRock writes where the ledges, the lookout and the cave's mouth are into FIT at once
// (cliff-walks.js lays the stone there) and sets the masons going, or fetches what they made before (assets/rock/cliff.rock: after any change to the rock, run
// node engine/tools/bake_rock.mjs site/assets/rock/cliff.rock); their skin joins the building before the first picture.

import { planCliff, PIECES } from './cliff-plan.js';
import { FIT } from './cliff-walks.js';
import { ASPECT } from '../grounds/old_cave_panels.js';
import { quarry, together } from 'shared/rock/quarry.js';

// the cave's own skin and its paintings' sheets, for old_cave_life.js, as a promise of { rock: geometry, sheets }; and the rounds of what
// lives on the rock, and the places where something grows on it, in the world, for the grounds
export const CAVE = {};

// o: { court, facadeY, wallTop, left, right } the cut (cliff-plan.js); shaft: { X, Y, r, h } the chapel's light shaft
export function cliffRock(b, { shaft, ...cliff }) {
  Object.assign(FIT, (({ west, east, mouth, lookout }) => ({ west, east, mouth, lookout }))(planCliff(cliff)));
  const cave = new URLSearchParams(location.search).get('cave') !== '0', jobs = PIECES.map((_, piece) => ({ piece, cliff, shaft, cave, aspect: piece ? null : ASPECT }));
  const cut = quarry({ open: () => new Worker(new URL('./cliff-mason.js', import.meta.url), { type: 'module' }), jobs, here: async job => (await import('./cliff-mason.js')).work(job), baked: 'assets/rock/cliff.rock' });
  CAVE.skin = cut.then(r => ({ rock: together(r, 1), sheets: r[0].sheets }));
  const o = b.world(0, 0, 0), e = (X, Y, h) => { const p = b.world(X, Y, h); return [p.x - o.x, p.y - o.y, p.z - o.z]; }, ex = e(1, 0, 0), ey = e(0, 0, 1), ez = e(0, -1, 0);
  const out = (a, k) => { for (let i = 0; i < a.length; i += 3) { const [x, y, z] = [a[i], a[i + 1], a[i + 2]]; a[i] = ex[0] * x + ey[0] * y + ez[0] * z + k * o.x; a[i + 1] = ex[1] * x + ey[1] * y + ez[1] * z + k * o.y; a[i + 2] = ex[2] * x + ey[2] * y + ez[2] * z + k * o.z; } };
  cut.then(r => { CAVE.growing = r.flatMap(p => p.growing); for (const c of CAVE.growing) { out(c.p, 1); out(c.n, 0); } CAVE.wall = r.find(p => p.wall)?.wall ?? null; if (CAVE.wall) out(CAVE.wall, 1); });
  CAVE.rounds = cut.then(r => r.flatMap(p => p.rounds)).then(list => { for (const c of list) { out(c.trail.p, 1); out(c.trail.n, 0); } return list; });
  b.awaits(cut.then(r => { const skins = [0, 2, 3, 4, 5].map(k => together(r, k)); for (const g of skins) g.userData.whole = true; globalThis.__cliff = { tris: r.map(p => p.stats.tris), ms: r.map(p => Math.round(p.ms)), points: r.map(p => p.stats.points), holes: r.map(p => p.stats.holes) }; return () => { for (const g of skins) b.mesh('rockface', g); }; }));
}
