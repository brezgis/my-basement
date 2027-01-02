// stair_hall: the three drawings hung on the stair, in the manner of an architect's office of about 1910: the plan of the
// ground storey, the long section along the way in, and the plan of the upper storey. Everything that is a figure is
// read from the building as it was built (f.survey(): its walls, doors, flights, rooms and furniture) and from the
// walks' own record (cliff-walks.js FIT), so that the sheets follow the building; only the words and where they stand
// are written here. The drawing itself is the engine's (shared/draughting.js). Each is drawn when the stair's lettering
// is made, and once more when the last room has been furnished.

import { drawingSheet, planOn, sectionOn } from 'shared/draughting.js';
// (campus.js's figures and the walks' record come by spanya.js's note of the site: importing them here would go round in a ring)
let COURT, DOORS, MEADOW, FRONT, FIT, WALKS;

const OFFICE = 'OFFICE OF WORKS BELOW', SHEETS = 3;
const STAMP = { ring: 'EXAMINED BY LAMPLIGHT · AND FOUND DRY · ', lines: ['PASSED', 'mostly', 'No. 30'] };
const clean = n => n.replace(/^The /, '').toUpperCase();

// The storey a room is on: the rooms off the stair's landings are drawn with the ground storey, each cut above its own floor
const flat = S => S.rooms.find(r => r.name === 'The Hall'), upper = S => S.rooms.find(r => r.name === 'The Suite');
const landings = S => S.flights.filter(f => f.ax === 'X' && f.lo < DOORS.Y && f.hi > DOORS.Y && f.from < flat(S).X0).sort((a, b) => b.from - a.from);      // the three flights of the way in, from the foot up

// the paths outside: each walk's ledge as it was cut, with its risers, as far as the sheet goes
const ledges = () => ['west', 'east'].filter(k => FIT[k]).map(k => {
  const F = FIT[k], C = F.cols.slice(1, F.treads.at(-1).c1 + 1), walk = WALKS[k], back = [...walk.map(p => [p[0], Math.min(p[2], FRONT)]), ...C.map(c => c.back)];
  return { back, pts: [...walk.map(p => [p[0], p[1]]), ...C.map(c => c.out), ...back.slice().reverse()], treads: F.treads.slice(1).map(t => [C[t.c0]?.out, C[t.c0]?.back]).filter(t => t[0]) };
});
// the cliff's line, at the height of the cut: the outermost rock in every two feet of it, and the back of a path where there is one
function cliff(S, h, X0, X1, paths = []) {
  const lines = S.cuts.find(c => c.h !== undefined && Math.abs(c.h - h) < 0.1)?.lines ?? [], n = Math.ceil((X1 - X0) / 2), out = Array(n + 1).fill(null);
  for (const [xa, ya, xb, yb] of lines) for (const [x, y] of [[xa, ya], [xb, yb]]) { const i = Math.round((x - X0) / 2); if (i >= 0 && i <= n && y > -40) out[i] = Math.min(out[i] ?? 99, y); }
  const pts = []; let last = null; out.forEach((y, i) => { const X = X0 + i * 2; if (X > 13 && X < 107.5) y = FRONT; else y = y === null || y > FRONT + 6 ? last ?? FRONT : y; for (const l of paths) { const q = l.back.filter(p => Math.abs(p[0] - X) < 2.4).map(p => p[1]); if (q.length && (X < 13 || X > 107.5)) y = Math.min(...q) - 0.7; } last = y; pts.push([X, y]); });
  return pts;
}
const block = (D, x0, y0, x1, y1, title, sub, n, more = []) => D.titleBlock(x0, y0, x1, y1, { office: OFFICE, title: title, sub, sheet: `${n}/${SHEETS}`, signed: ['Approved', 'Cosima'],
  rows: [['Measured', 'Dolly, with a washing line'], ['Drawn', 'Hush, without comment'], ['Checked', 'Ding, seven times'], ...more] });
const sheet = (survey, draw, paper = '#ebe1ca') => { const d = (g, W, H) => { const S = survey(); ({ COURT, DOORS, MEADOW, FRONT, FIT, WALKS } = S.notes.find(n => n.kind === 'site')); d.late = S.settled ? null : S.ready; g.save(); draw(drawingSheet(g, W, H, { seed: 17, paper }), S, W, H); g.restore(); }; return d; };
function heading(D, x, y, a, b, k = 1) { D.letters('ANNA’S BASEMENT', x, y, 66 * k, { sp: 0.13 }); D.line([[x - 120 * D.u * k, y + 47 * D.u * k], [x + 120 * D.u * k, y + 47 * D.u * k]], D.PEN.fine); D.letters(a, x, y + 84 * D.u * k, 40 * k, { it: true }); if (b) D.letters(b, x, y + 130 * D.u * k, 24 * k, { it: true }); }

// ---- sheet 1: the ground storey, and the way in to it ---------------------------------------------------------------
export const groundPlan = S => sheet(S, (D, S, W, H) => {
  const u = D.u, B = D.border(), F1 = flat(S).floor, F2 = upper(S).floor, L = landings(S), west = flat(S).X0 - 2;
  const cut = (X, Y, w) => { if (X > west || X > -4 && Y > 45) return F1 + 4; const r = S.rooms.find(q => q.name !== 'The Stair' && q.name !== 'The Old Cave' && X > q.X0 - 2 && X < q.X1 + 2 && Y > q.Y0 - 2 && Y < q.Y1 + 2 && q.X1 < west + 4); if (r) return r.floor + 4; const f = L.find(q => X > q.to - 0.01); return !f ? L[2].h1 - 1 : X > f.from ? f.h0 + 4 : Math.min(f.h1 + 1, MEADOW - 1); };
  const on = (n, r) => n !== 'The Old Cave' && (r.floor === undefined || r.X1 < west + 4 || (r.floor < F2 - 1 && r.floor < F1 + 4));
  const names = { 'The Hall': { text: 'HALL', at: [24.5, 33] }, 'The Listening Room': { text: 'LISTENING\nROOM', at: [27, 54], it: false }, 'The Cave': { text: 'CAVE', size: 18, at: [6.6, 60] }, 'The Chapel': { text: 'CHAPEL', at: [60, 107.5] }, 'The Pool': { text: 'POOL', at: [60, 56.5] },
    'The Tea Room': { text: 'TEA\nROOM', at: [95, 30], it: false, size: 22 }, 'The Banya': { text: 'BANYA', at: [95, 48] }, 'The Parnaya': { text: 'PARNAYA', size: 17 }, 'The Treatment Room': { text: 'TREATMENT\nROOM', size: 13, it: false, at: [101, 63.5] }, 'The Laundry': { text: 'LAUNDRY', size: 17 }, 'The Linen Closet': { text: 'linen', size: 15, it: true },
    'The Snail Walk': { text: 'SNAIL\nWALK', size: 13, it: false }, 'The Lower Snail Walk': { text: 'LOWER SNAIL WALK', size: 14, it: false }, 'The Cinema': { text: 'CINEMA', size: 26 }, 'The Cloakroom': { text: 'coats', size: 13, it: true }, 'Casa dei Bambini': { text: 'CASA DEI\nBAMBINI', size: 21, it: false },
    'The Stair': null, 'The Tree Room': { text: 'TREE\nROOM', size: 17, it: false }, court: { text: 'COURTYARD\nopen to the sky', at: [60, 33], size: 30 }, edge: { text: 'WARM POOL', at: [60, 8.1], size: 15, clear: false } };
  for (const n of S.notes) if (n.kind === 'room' && n.ring && names[n.name]) names[n.name].at = [n.ring.X, n.ring.Y];
  for (const r of S.rooms) if (on(r.name, r) && !(r.name in names)) names[r.name] = { text: clean(r.name), size: Math.min(20, (r.X1 - r.X0) * 1.5) };      // (a room that was not here when this was written)
  const paths = ledges(), E = cliff(S, F1 + 4, -92, 122, paths), box = [B.x0 + 4 * u, B.y0 + 4 * u, B.x1 - 4 * u, B.y1 - 10 * u], view = [-90, 120, -14, 121];
  const { P, s } = planOn(D, S, { box, view, cut, rooms: on, names, edge: E, ledges: paths, dot: [(L[2].from + L[1].to) / 2, DOORS.Y], dotSize: 8 });
  const say = (t, X, Y, k = 20, q = {}) => D.letters(t, ...P(X, Y), k, { it: true, ...q });
  say('the cellar doors', -47.5, 33.6, 19); say('the way in', 5, 34, 19); say('You are here.', -32.2, 21.3, 19, { col: D.RED });
  if (FIT.lookout) say('the Lookout', FIT.lookout.X, FIT.lookout.Y, 19); if (FIT.mouth) say('to the Old Cave', 112, -3.6, 19);
  say('the clouds', 60, -4.5, 26, { sp: 0.3 });
  heading(D, ...P(-60, 6.5), 'Plan of the Ground Storey', 'cut four feet above each floor', 0.68);
  D.scaleBar(...P(-5, -12), s, 30, {}); D.northPoint(...P(-80, 45), 44);
  const [bx, by] = P(81, 114.5); block(D, bx, by, B.x1, by + 322 * u, 'GROUND STOREY', 'with the walks and the way in', 1, [['Ceilings', `${Math.round(flat(S).ceil - F1)} feet in the hall`]]);
  D.stamp(...P(-76, 72), 70, STAMP);
});

// ---- sheet 2: the long section, along the way in and across the courtyard, looking north -----------------------------------
export const longSection = (S, at) => sheet(S, (D, S, W, H) => {
  const u = D.u, B = D.border(), F1 = flat(S).floor, L = landings(S), west = flat(S).X0, view = [-64, 112, -8, 42];
  const top = L[2].h1, roof = S.notes.find(n => n.kind === 'soffit'), holes = [[[L[2].to - 2, top], ...roof.pts, [west, F1],
    [L[0].from, F1], [L[0].to, L[0].h1], [L[1].from, L[1].h0], [L[1].to, L[1].h1], [L[2].from, L[2].h0], [L[2].to, top]]];
  const box = [B.x0 + 2 * u, B.y0 + 92 * u, B.x1 - 2 * u, B.y1 - 6 * u];
  const names = { 'The Hall': { text: 'HALL', size: 21, at: [21, 6] }, 'The Suite': { text: 'SUITE', size: 19 }, 'The Tea Room': { text: 'TEA ROOM', size: 21, at: [99.6, 6] }, court: { text: 'COURTYARD', at: [60, 26], size: 26 } };
  const { P, s } = sectionOn(D, S, { box, view, Y: DOORS.Y, names, holes, shaped: ['The Stair'], rooms: n => n !== 'The Stair' && n !== 'The Old Cave', air: [{ X: COURT.X, h0: 0.34, h1: 45, reach: COURT.r + 1.5 }], doors: w => w.ax === 'X' && w.c > DOORS.Y && w.c < DOORS.Y + 5 && w.b < west + 1, ground: 0.34, curveTop: MEADOW,
    bays: w => w.ax === 'X' && Math.abs(w.c - (COURT.Y + Math.sqrt(COURT.r ** 2 - 4.45 ** 2))) < 0.3 && w.a > 50 && w.b < 70, wall: (a, b) => a > west - 2.2, slab: l => !(l.b < west && l.h1 > 20.5), dot: [at, L[1].h0 + (L[1].h1 - L[1].h0) * (L[1].from - at) / (L[1].from - L[1].to) + 3.6], dotSize: 7 });
  D.line(roof.pts.map(p => P(...p)), D.PEN.mid); D.line(roof.doors.map(p => P(...p)), D.PEN.heavy);
  D.fill([[L[2].from, L[1].h1], [L[1].to, L[1].h1], [L[1].to, L[1].h1 - 0.35], [L[2].from, L[1].h1 - 0.35]].map(p => P(...p)));
  const mid = (a, b) => (a + b) / 2, say = (t, X, h, k = 19, q = {}) => { const [x, y] = P(X, h), w = t.length * 0.24 * k * u, e = k * 0.62 * u; D.fill([[x - w, y - e], [x + w, y - e], [x + w, y + e], [x - w, y + e]], D.PAPER, 0.82); D.letters(t, x, y, k, { it: true, ...q }); };
  say('the cellar doors', L[2].to + 3, top + 6); say('first landing', mid(L[2].from, L[1].to), L[1].h1 - 2.4); say('second landing', mid(L[1].from, L[0].to), L[0].h1 - 2.4); say('You are here.', at + 2, L[1].h0 + 17.4, 19, { col: D.RED });
  // the heights, on a staff at the left
  const X = -62; D.line([P(X, 0), P(X, top)], D.PEN.fine); for (const [h, t] of [[0, 'courtyard, 0'], [L[0].h1, `${Math.round(L[0].h1)} ft`], [L[1].h1, `${Math.round(L[1].h1)} ft`], [top, `${Math.round(top)} ft`]]) { D.line([P(X - 0.8, h), P(X + 0.8, h)], D.PEN.fine); D.letters(t, ...P(X + 1.6, h), 16, { it: true, a: 'left' }); }
  const cx = (B.x0 + B.x1) / 2 - 60 * u; D.letters('SECTION ALONG THE WAY IN', cx, B.y0 + 34 * u, 46, { sp: 0.14 }); D.letters('looking north, from the cellar doors to the tea room', cx, B.y0 + 76 * u, 25, { it: true });
  D.scaleBar(P(-58, 0)[0], B.y1 - 34 * u, s, 30); block(D, B.x1 - 400 * u, B.y0, B.x1, B.y0 + 250 * u, 'SECTION', 'on the axis of the courtyard', 2, []); D.stamp(B.x0 + 120 * u, B.y0 + 96 * u, 66, { ...STAMP, turn: 0.13 });
});

// ---- sheet 3: the upper storey ------------------------------------------------------------------------------------------
export const upperPlan = S => sheet(S, (D, S, W, H) => {
  const u = D.u, B = D.border(), F2 = upper(S).floor, lo = flat(S).floor, view = [-2, 122, 3, 80];
  const on = (n, r) => n !== 'The Old Cave' && n !== 'The Stair' && r.X0 > 11 && ((r.floor > F2 - 1 && r.floor < F2 + 4) || n === 'The Listening Room' && r.floor < F2 && r.floor > lo + 4);
  const names = { 'The Suite': { text: 'SUITE', at: [30.5, 32] }, 'The Bath': { text: 'BATH', size: 18 }, 'The Gallery': { text: 'GALLERY', size: 20, at: [19.3, 47] }, 'The Consulting Room': { text: 'CONSULTING\nROOM', size: 19, it: false, at: [34, 48] }, 'The Quiet Room': { text: 'QUIET ROOM', size: 28, at: [60, 65] },
    'The East Suite': { text: 'EAST SUITE', size: 24, at: [90, 57] }, 'The East Bath': { text: 'BATH', size: 18 }, 'The Listening Room': { text: 'open to the\nlistening room', it: true, size: 17, at: [34, 66.6], fixed: true }, court: { text: 'the courtyard, below', it: true, at: [60, 32], size: 24 } };
  for (const r of S.rooms) if (on(r.name, r) && !(r.name in names)) names[r.name] = { text: clean(r.name), size: 18 };
  const box = [B.x0 + 4 * u, B.y0 + 150 * u, B.x1 - 4 * u, B.y1 - 8 * u];
  const { P, s } = planOn(D, S, { box, view, cut: F2 + 4, rooms: on, names, edge: cliff(S, F2 + 4, -4, 124), reach: 7, plain: ['The Listening Room'], notes: n => n.kind === 'paving' || n.name === 'edge pool' });
  heading(D, (B.x0 + B.x1) / 2 - 90 * u, B.y0 + 54 * u, 'Plan of the Upper Storey', null, 0.95);
  D.scaleBar(...P(14, 8), s, 20); D.northPoint(B.x0 + 74 * u, B.y0 + 92 * u, 42); block(D, B.x1 - 400 * u, B.y0, B.x1, B.y0 + 300 * u, 'UPPER STOREY', 'the bedrooms and the quiet rooms', 3, [['Noise', 'None was found.']]); D.stamp(...P(112.5, 33), 70, { ...STAMP, turn: -0.3 });
}, '#d8ccb0');      // (it hangs under the landing's lamp, which bleached a paler sheet)
