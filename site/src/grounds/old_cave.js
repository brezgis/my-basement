// The Old Cave, made a place worth finding: small, natural in its shape, with formations, paintings and creatures in it.
//
// Its shape and the plan of what is where are old_cave_form.js's (read that first); buildings/old-cave-shell.js lays the
// floor, the walls to stop at, the boxes and the fire's light from it, and calls oldCave(b, F) with the field. Here, at
// build: the stone lamps' light, the day down the aven, what else stops the visitor (the column), the aven's opening to
// the sky; and, once the place is dressed, the rest (old_cave_life.js): the rock itself, the calcite, the paintings, the
// water and the creatures.
//
//   the way in     a slot in the cliff, a low stoop with the floor dipping, a widening where the first hands are
//                  stencilled (a small lamp on a ledge), a squeeze past a hanging curtain of flowstone, out into the
//                  near end
//   the near end   the dry shelf: the hearth and its stones, the long painted wall above a ledge (the Great Tape-Beast,
//                  the ants' short way in the shadow under the ledge, King − Man + Woman by the lamp beyond), the
//                  Dappled Horse and its signs and the Mirror Oracle at the west end, two bats in a bell-hole overhead
//   the pinch      the column, and behind it the low alcove of the Green Sleeper; the Shaft Scene on the south wall
//   the wet end    four steps down; the Return past the corner, the First Bug low under it by the salamander's wet stone,
//                  a slab fallen from the roof leaning on the wall; the cascade down the end wall out of the aven, the
//                  gours terracing down from its foot to the broad pool of the olms; the Wheeling Herd on the end wall;
//                  glow-worms on the roof; up the aven, the sky

import { PLAN } from './old_cave_form.js';
import { FIT } from '../buildings/cliff-walks.js';

export function oldCave(b, F) {
  const F0 = F.F0;
  // ---- what stops the visitor, beyond the rock's own walls: the column ----
  { const [cx, cy] = F.P(PLAN.column.t, PLAN.column.s), r = PLAN.column.r + 0.1; b.block(cx - r, cx + r, cy - r, cy + r, F0 - 1, F0 + 12); }
  // ---- light: the stone lamps by the paintings are real flames (grounds_edges.js lays them); the day down the aven ----
  for (const L of PLAN.lamps) { const [x, y] = F.P(L.t, L.s); b.lamp(x, y, F.floorAt(x, y) + 2.6, { power: L.p, kind: 'candle', dark: true }); }
  { const w = F.wayAt(PLAN.niche.way), [x, y] = [w.X + w.dir[1] * PLAN.niche.side * (w.w - 0.9), w.Y - w.dir[0] * PLAN.niche.side * (w.w - 0.9)]; b.lamp(x, y, w.f + 2.4, { power: PLAN.niche.p, kind: 'candle', dark: true }); }
  // the aven: an opening out of the room at the top of its boxes (old-cave-shell.js leaves the upper chimney out of them),
  // so that what is out of doors (the sky) is drawn while it can be seen up it
  { const at = h => { const k = Math.max(1, F.AV.findIndex(a => a.h > h)), A = F.AV[k - 1], B = F.AV[k], u = Math.min(1, Math.max(0, (h - A.h) / (B.h - A.h))); return [A.X + (B.X - A.X) * u, A.Y + (B.Y - A.Y) * u, A.r + (B.r - A.r) * u]; };
    let top = F0 + 12; for (let h = F0 + 10; h < F0 + 21; h += 0.5) { const [x, y] = at(h); if ((FIT.cave?.rooms ?? []).some(r => x > r.X0 && x < r.X1 && y > r.Y0 && y < r.Y1 && h < r.hi - 0.1)) top = h; }
    const [x, y, r] = at(top), R = r + 0.5;
    b.portal(x - R, x + R, y - R, y + R, top - 0.6, top + 3.5, 'h', 'win'); }

  // ---- the rest is made once the scene exists, off the critical start (old_cave_life.js) ----
  const o = b.world(0, 0, 0), e = (X1, Y1, h1) => { const p = b.world(X1, Y1, h1); return [p.x - o.x, p.y - o.y, p.z - o.z]; };
  const basis = { o: [o.x, o.y, o.z], ex: e(1, 0, 0), ey: e(0, 0, 1), ez: e(0, -1, 0) };      // building (x, h, z = -Y) -> world
  b.later(ctx => { import('./old_cave_life.js').then(m => m.caveLife(ctx, F, basis)).catch(err => console.warn('old cave', err)); });
}
