// stair_hall: concealed light, and candle flames. An amber wash laid on a wall (or a ceiling, or a floor) from a hidden strip: bright at
// the strip and falling away from it, additive, drawn after the wall it lies on (engine/src/concealed.js draws it, as in every room here). A line may slope (the
// stair's handrail and cove follow the pitch), and may wash downward as well as up.
//
//   wash(ctx, f, items, at)
//     items: { a: [X, Y, h], b: [X, Y, h], n: [nx, ny], d: [dx, dy, dh], k }
//       a, b  the strip's two ends (plan X, Y and height h);  n  the plan direction into the room (the quad is laid
//       0.03 ft off the surface that way);  d  the direction and length the light spreads over the surface from the
//       strip (e.g. [0, 0, -3] down a wall, [0, -2.2, 0] across a ceiling);  k  brightness
//     at: [X, Y, h], a point of the room the wash belongs to (for the zones)

import { makeCandleFlames } from 'shared/flame.js';
import { concealedLight } from 'shared/concealed.js';

export const wash = (ctx, f, items, at) => concealedLight(ctx, items.map(({ a, b, n, d, k }) => { const A = f.world(...a), B = f.world(...b), D = f.world(a[0] + d[0], a[1] + d[1], a[2] + d[2]), N = f.world(a[0] + n[0], a[1] + n[1], a[2]); return { a: [A.x, A.y, A.z], b: [B.x, B.y, B.z], d: [D.x - A.x, D.y - A.y, D.z - A.z], n: [N.x - A.x, 0, N.z - A.z], k }; }), { at: f.world(...at), name: 'hall' });

// ---- candle flames --------------------------------------------------------------------------------------------------
// list: [{ X, Y, h, s }] (plan; the wick's tip); W = (X, Y, h) => f.world(X, Y, h); at: a world point of the room
// (the house's own candles, every one of a room in one draw: engine/src/flame.js. The places are given in plan.)
export const flames = (ctx, W, list, at) => makeCandleFlames(ctx, list.map(c => ({ ...W(c.X, c.Y, c.h), s: c.s, r0: c.r0, halo: c.halo })), { at, name: 'hall' });

