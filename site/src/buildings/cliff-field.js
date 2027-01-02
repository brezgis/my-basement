// The cliff as a field of rock (engine/src/rock/field.js): the whole island with the place cut into it, below nought in the
// air and above it in the stone. All of it is one skin, meshed once in a worker (cliff-mason.js): the face above, the cut
// with its vault and its cheeks, the two ledges the walks run on, what the terrace stands on and everything under it down to
// the roots of the island, and the Old Cave (grounds/old_cave_form.js). There is nothing to join, so nothing can gape.
//
// Where the rock meets masonry it runs on behind it: the paving, the stone lips, the parapets and the walls of the house are
// laid over its edge (cliff-walks.js, spanya.js), and what is hidden behind them is left out (partOf).
//
//   the face      as cliff-plan.js has it, since the ledges were set out on that; with beds and blocks of its own
//   the cut       between the cheeks, back to the house's front, and round the courtyard under the vault
//   the ledges    cut in to their back line under an arched brow, and carried on a corbel of rock out past the parapet
//   below         a ragged shelf round the foot of the terrace's wall, a cliff broken by buttresses and gullies, a broad
//                 ledge or two where earth gathers, and then the underside, drawing in to one great root and lesser ones
//
// Plan feet as spanya.js. No imports but the engine's and the plan's: a worker loads it.

import { clamp, mix, ease, sstep, smin, smax, vnoise, fbm, noise1, ridged, strata, runOf } from '../../../engine/src/rock/field.js';
import { CY, westWalk, eastWalk, cliffFootY, relief } from './cliff-plan.js';

// The roots of the island: [X, Y, how broad at the top, how deep it goes, how soon it draws in]
const ROOTS = [[84, 222, 178, 262, 0.95], [-34, 104, 108, 158, 1.05], [156, 100, 112, 196, 0.95], [-82, 214, 104, 206, 0.9], [214, 236, 98, 172, 1.05], [18, 320, 116, 214, 0.95], [140, 332, 88, 168, 1.05], [58, 82, 86, 142, 0.9]];

// cliffField(plan, { cave, shaft }) -> { sdf, partOf, size, colour, plan, shelfAt }
// plan: planCliff's; cave: caveForm's, or null; shaft: { X, Y, r, h } the light shaft that comes up through the rock
export function cliffField(plan, { cave = null, shaft = null } = {}) {
  const { cx, cy, centreY, radius, backY, vaultR, archRadius, archLeft, archRight, spring, archHeight, left, right, west, east } = plan;
  const DECK = 23.55, WALL = 24.2;      // (the terrace's edge, and a line in the thickness of the courtyard's wall)

  // ---- the outer edge of everything that is walked on, from the lookout round the terrace to the cave ----
  // foot: the underside of the stone lip there; low: how far under it the rock outside begins; stand: how far out it stands
  const edge = [];
  { const foot = (F, i) => { const c = F.cols[i], T = F.treads; if (c.k < 0) return F.cols.find(q => q.k === T.length - 1).h; return c.k > 0 && i === T[c.k].c0 ? Math.min(T[c.k - 1].h, T[c.k].h) : T[c.k].h; };
    const add = (X, Y, h, low, stand, lean) => edge.push({ X, Y, foot: CY + h, low, stand, lean });
    west.cols.map((c, i) => [c, i]).reverse().forEach(([c, i]) => add(...c.out, foot(west, i), 0.72, 0.5, c.look !== undefined ? 0.42 : 0.5));
    add(19.2, 3.4, 0, 0.75, 0.7, 0.2); add(20.4, 9.5, 0, 3.4, 1.0, 0);
    for (let k = 0; k <= 12; k++) { const x0 = Math.sqrt(DECK * DECK - (cy - 9.5) ** 2), a = Math.asin(x0 / DECK) * (k / 6 - 1); add(cx + DECK * Math.sin(a), cy - DECK * Math.cos(a), 0, k && k < 12 ? 3.3 : 3.6, 1.6, 0); }
    add(100.8, 9.5, 0, 3.6, 1.0, 0); add(102, 3.6, 0, 0.75, 0.7, 0.2);
    east.cols.forEach((c, i) => add(...c.out, foot(east, i), 0.72, 0.5, 0.5)); }
  const rim = runOf(edge, 26), eo = {}, skirt = runOf(edge.filter((_, i) => i % 4 === 0 || i === edge.length - 1), 62), so = {};
  // ---- the two ledges: their back lines, their floors and the brow over them ----
  const ledges = [west, east].map(F => {
    const pts = F.cols.map(c => ({ X: c.back[0], Y: c.back[1], h: CY + c.h, roof: c.roof ?? CY + c.h + 8, k: c.k })), n = pts.length, low = pts.map((_, i) => Math.min(...pts.slice(Math.max(0, i - 1), i + 3).map(p => p.h)));
    const a = pts[n - 2], b = pts[n - 1], l = Math.hypot(b.X - a.X, b.Y - a.Y), xs = pts.map(p => p.X), ys = pts.map(p => p.Y);
    return { run: runOf(pts, 24), low, side: F.dir < 0 ? -1 : 1, end: [b.X, b.Y, (b.X - a.X) / l, (b.Y - a.Y) / l], o: {}, box: [Math.min(...xs) - 18, Math.max(...xs) + 18, Math.min(...ys) - 18, Math.max(...ys) + 18, CY - 2, Math.max(...pts.map(p => p.roof)) + 6] };
  });

  // ---- the island's own face, uncut ----
  function mass(X, Y, h) {
    const dx = X - cx, dy = centreY - Y, a = Math.atan2(dx, dy), ca = Math.cos(a), sa = Math.sin(a), r = Math.hypot(dx, dy), s = a * radius;
    const shoulder = 32 * Math.max(0, ca) ** 4 * ease(Math.abs(sa) * 4), wide = 1 + 0.045 * Math.sin(3 * a + 1) + 0.027 * Math.sin(7 * a);
    const near = ca > 0 ? (1 - ease((Math.abs(dx) - 112) / 50)) * ease((h + 30) / 24) * (1 - ease((h - 34) / 26)) : 0;
    const up = ease((h - 62) / 130), rad = (radius * wide + shoulder + 5 * Math.sin(5 * a + h * 0.033) + near * 1.6 * relief(70 * a, h) + (1 - near) * (9 * fbm(X / 61, Y / 61 + 3, h / 47) + 4.5 * (ridged(s / 26 + 2, h / 70, 8.8) - 0.5))) * (1 - 0.42 * up * up);
    let d = rad - r;
    // across the front it follows the plan's own line: out to the foot of the terrace, back under the brow
    const x = clamp(X, left, right), local = ca > 0 ? 1 - ease(Math.abs(X - x) / 32) : 0;
    if (local > 0 && h > -76) {
      const wing = Math.max(archLeft - x, x - archRight, 0), roof = spring(x) + (wing ? -ease(wing / 7) * (x < cx ? 4.4 : 7.5) : archHeight(Math.acos(clamp((cx - x) / archRadius, -1, 1))));
      const w = local * ease((h + 76) / 66) * (1 - ease((h - mix(28, roof, local)) / 52));
      if (w > 0) { const fl = mix(-7, -6.8 + 1.4 * relief(x, -4), local), rf = mix(28, roof, local), f = ease((h - fl) / (rf - fl)), front = Math.min(7.9, 4.5 + 1.8 * Math.sin(x * 0.25) + 1.3 * relief(x, roof));
        const foot = cliffFootY(x, Math.min(9, cy - Math.sqrt(Math.max(0, 625 - (x - cx) ** 2))));
        d = mix(d, Y - (mix(foot, front, f) + Math.sin(f * Math.PI) * 0.8 * relief(x, h)), w); }
    }
    // the top: a broken crown, and no flat anywhere
    if (h > 90) d = smin(d, (Math.max(128 + 40 * fbm(X / 90 + 3, Y / 90, 1.7) + 26 * (1 - Math.min(1, r / 200)), 172 - 0.5 * Math.hypot(X - 60, Y - 99.5)) - h) * 0.8, 26);
    // ---- below the terrace ----
    const aside = ease((Math.abs(X - cx) - 50) / 16), front = Y < 70 ? 1 - ease((Math.abs(X - cx) - 50) / 30) : 0, deep = ease((-3 + aside * (4 + 13 * noise1(s / 21, 12)) - h) / (15 + 13 * aside));
    if (deep > 0) {
      // buttresses and the gullies between them; the two broad ledges, each dying out where a gully cuts it
      const rib = ridged(s / 31 + 0.35 * vnoise(s / 60, h / 40, 2), h / 150, 5.3), rib2 = ridged(s / 11.5 + 4, h / 64, 9.1);
      const n1 = noise1(s / 37, 1), n2 = noise1(s / 52, 2);
      const h1 = -15 + 4.5 * n1 + 2 * noise1(s / 13, 3), h2 = -43 + 11 * n2 + 4 * noise1(s / 17, 4);
      const w1 = (8.5 + 6 * noise1(s / 29, 5)) * ease((rib - 0.3) / 0.45), w2 = (13 + 8 * noise1(s / 43, 6)) * ease((rib - 0.22) / 0.5);
      const cutIn = rib - 0.55; d += deep * (15 * (cutIn < 0 ? cutIn * (1 - 0.65 * front) : cutIn) + 4.2 * (rib2 - 0.55));
      d += w1 * ease((h1 + 1.8 - h) / 4.2) * (1 - 0.75 * ease((h1 - 9 - h) / 15)) + w2 * ease((h2 + 2.4 - h) / 6) * (1 - 0.55 * ease((h2 - 16 - h) / 30));
      d += deep * (16 * fbm(X / 46, Y / 46, h / 34) * ease(-h / 46) + 3.4 * fbm(X / 13 + 3, Y / 13, h / 11));
      // the underside: one great root and the lesser ones
      let u = -1e9; for (const [px, py, R, D, p] of ROOTS) { const q = clamp(-h / D, 0, 1.25); u = smax(u, (R * (1 - q ** p) - Math.hypot(X - px + 7 * vnoise(h / 31, px, 1), Y - py + 7 * vnoise(h / 31, py, 2))) * 0.86, 9); }
      u += 15 * fbm(X / 27, Y / 27 + 5, h / 42) + 9 * (ridged(X / 31, Y / 31, h / 110) - 0.5);
      d = smin(d, u, 9);
    }
    return d;
  }
  // the beds and blocks it is made of, and its roughness: how far out (+) the stone stands from that face
  function grain(X, Y, h, near = true) {
    const s = Math.atan2(X - cx, centreY - Y) * radius, dip = h + 0.055 * X + 0.03 * Y + 1.3 * Math.sin(X * 0.05 + 1) * Math.sin(Y * 0.043);
    const big = ease((-6 - h) / 30), q = 1 + 0.9 * big;
    let g = strata(s, dip, { thick: 5.2, amp: 1.7 * q, blocks: 10, seed: 1 });
    const far = Math.max(ease((-10 - h) / 24), ease((h - 44) / 30), ease((Math.abs(X - cx) - 118) / 40)); if (far > 0) g += far * strata(s + 70, dip + 6, { thick: 17, amp: 7.5, blocks: 38, seed: 3 });
    if (near) g += 0.55 * strata(s + 31, dip + 1.1, { thick: 1.9, amp: 1.0, blocks: 4.3, seed: 2 }) + 0.42 * fbm(X * 0.36, Y * 0.36, h * 0.42);
    return g;
  }

  // ---- what is cut out of it ----
  const phiAt = (x, w) => Math.acos(clamp((cx - x) / w, -1, 1));
  function roofOf(X, Y) {      // the underside of the brow, and of the vault over the courtyard
    const x = clamp(X, left, right), wing = Math.max(archLeft - x, x - archRight, 0);
    if (Y <= backY || wing) return spring(x) + (wing ? -ease(wing / 7) * (x < cx ? 4.4 : 7.5) : archHeight(phiAt(x, archRadius)));
    const w = Math.sqrt(Math.max(0.01, vaultR * vaultR - (Y - cy) ** 2)), phi = phiAt(x, w), inset = ease((Y - backY) / 4);
    return spring(x) - inset * (1.8 + 1.1 * relief(x, Y)) + archHeight(phi) * w / archRadius + Math.sin(phi) * Math.min(1, w / 7) * inset * (1.6 * relief(x, Y) + 1.4 * Math.abs(Math.sin(x * 0.38 - Y * 0.18)));
  }
  const lipOf = (X, Y) => spring(clamp(X, left, right)) - ease((Y - backY) / 4) * (1.8 + 1.1 * relief(X, Y));      // (the ragged edge of rock that comes down over the head of the courtyard's wall)
  const basin = (X, Y) => { const dx = X - cx; if (Math.abs(dx) > 12.4) return 9; const br = cy - Math.sqrt(DECK * DECK - dx * dx); return Y - (br + 7.7 * Math.sin(Math.PI * clamp((dx + 11.8) / 23.6, 0, 1)) + 0.9); };
  const out = (X, Y) => { rim.near(X, Y, eo); return eo.d === Infinity ? 99 : -eo.signed; };

  // blocks that have come down from above and lie where a ledge caught them: [X, Y, how large], and found once how high
  const fallen = [[31, 2, 2.0], [35, -0.5, 1.2], [70, 0.6, 1.5], [88, 2.5, 2.3], [44, -9, 3.0], [62, -14, 2.1], [18, -13, 3.3], [25, -9, 1.6], [70, -8, 1.3], [96, -4, 1.7], [-4, -16, 2.6], [120, -14, 2.4]].map(([X, Y, r], i) => ({ X, Y, r, i, h: null, c: Math.cos(i * 2.1), s: Math.sin(i * 2.1) }));
  const sdf = (X, Y, h) => { let d = bare(X, Y, h); if (h < -3 && h > -60 && Y < 12) for (const q of fallen) { const dx = X - q.X, dy = Y - q.Y, R = q.r * 2.2; if (dx > R || dx < -R || dy > R || dy < -R || q.h === null || Math.abs(h - q.h) > R) continue;
    // (a broken cube, leaning, its corners gone)
    const u = dx * q.c + dy * q.s, v = -dx * q.s + dy * q.c, z = h - q.h + 0.22 * u - 0.15 * v, k = Math.max(Math.abs(u) * 0.78, Math.abs(v), Math.abs(z) * 1.18), l = Math.hypot(u * 0.72, v * 0.9, z) * 0.78;
    d = smax(d, q.r - mix(k, l, 0.45) + 0.22 * fbm(X * 0.7 + q.i, Y * 0.7, h * 0.7), 0.35); } return d; };
  function bare(X, Y, h) {
    let d = mass(X, Y, h);
    if (d < -34 || d > 60) return d;
    const near = h > -60 && Y < 60 || h > 0;
    d += grain(X, Y, h, near);
    // what the walks and the terrace stand on: out past their edge, and then leaning back into the face
    const o = Y < 34 && h < 34 && h > -44 ? out(X, Y) : 99;
    if (o < 20) {
      const foot = rim.at(eo, 'foot'), low = rim.at(eo, 'low'), stand = rim.at(eo, 'stand'), lean = rim.at(eo, 'lean'), s = eo.s, under = foot - h;
      if (under > -3 && o > -16) {
        const rough = 0.5 * fbm(X * 0.42, Y * 0.42, h * 0.5) + 0.35 * strata(s, h, { thick: 2.6, amp: 1, blocks: 5, seed: 7 });
        const reach = stand + Math.max(0, rough) * Math.min(1, under) - lean * Math.max(0, under - 1.4) - 0.5 * Math.max(0, under - 8 - 5 * noise1(s / 9, 9)) + (low > 2 ? 0.5 * Math.min(5, Math.max(0, under - low)) : 0);
        const top = o < -0.1 ? foot - 0.25 : foot - low - (low > 2 ? 1.7 * (0.5 + 0.5 * noise1(s / 6.5, 8)) : 0) - Math.max(0, o) * 0.3;
        d = smax(d, Math.min(reach - o, top - h, o + 16), 0.5 + 0.45 * clamp(under - 4, 0, 9));
      }
    }
    // and below that the face does not drop sheer: it goes down by broad broken ledges, each cut through by the gullies
    // between the buttresses, and only under the second of them draws in over the drop
    if (h < -4 && h > -88 && Y < 40 && Math.abs(X - cx) < 150) { skirt.near(X, Y, so);
      if (so.d < 60) { const s = so.s, e = so.signed > 0 ? -so.d : so.d, rib = ease((0.5 + 0.62 * noise1(s / 15, 41) + 0.25 * noise1(s / 5.2, 42)) / 0.8), rib3 = ease((0.6 + 0.6 * noise1(s / 23 + 3, 43) + 0.2 * noise1(s / 7, 44)) / 0.85);
        const ha = -10.5 + 3.2 * noise1(s / 17, 45) + 1.2 * noise1(s / 4.5, 46), hb = -27 + 6 * noise1(s / 27, 47) + 1.6 * noise1(s / 6.5, 48);
        const R = 0.8 + (3 + 8.5 * rib) * ease((ha - h) / 3.4) + (4 + 13 * rib3) * ease((hb - h) / 4.5) + 0.07 * Math.min(40, ha - h) - 62 * ease((-41 - h) / 46) + 2.6 * fbm(X / 9, Y / 9, h / 8) + 1.6 * strata(s, h, { thick: 4.4, amp: 1, blocks: 8, seed: 49 }) - 0.14 * Math.max(0, e - 6) * ease((ha - h) / 2);
        d = smax(d, Math.min(R - e, e + 24) * 0.62, 2.5); } }
    // the cut: between the cheeks as far as the house's front, and the courtyard's round
    if (h > -9 && h < 72 && X > left - 6 && X < right + 6 && Y < cy + 27) {
      const ragged = 0.9 * strata(Y * 1.3 + 40, h, { thick: 3.6, amp: 1.5, blocks: 6, seed: X < cx ? 12 : 13 }) + 0.5 * fbm(X * 0.4, Y * 0.4, h * 0.4), tight = sstep(9.5, 14.5, Y);
      // (at the back corners the rock comes over the end of the house's front, and never short of it)
      const l = left + mix(Math.max(-1.1, ragged), 0.15 + 0.25 * Math.abs(ragged), tight), rr = right - mix(Math.max(-1.1, ragged), 0.1 + 0.2 * Math.abs(ragged), tight) - 1.75 * sstep(11.5, 15.4, Y);
      const r = Math.hypot(X - cx, Y - cy), lip = lipOf(X, Y);
      const plan0 = Math.min(Math.max(l - X, X - rr, Y - (h < 40 ? 18.6 : backY)), r - mix(WALL, vaultR, sstep(lip - 0.35, lip + 0.35, h)));
      if (plan0 < 9) {
        // its floor: under the paving, under the pool's bed, and outside the terrace's wall where the rock there begins
        let floor = Math.max(0.1 - h, 0);      // (taken with the corbels above: here only what stands up past the paving's level goes)
        if (o < 20) { const low = rim.at(eo, 'low'), foot = rim.at(eo, 'foot'), t = foot - low - (low > 2 ? 1.7 * (0.5 + 0.5 * noise1(eo.s / 6.5, 8)) : 0) - Math.max(0, o) * 0.3; floor = o < -0.1 ? Math.min(0.1 - h, Math.max(basin(X, Y), -3.1 - h)) : t - h; } else floor = 0.1 - h;
        const roof = (h - roofOf(X, Y) - 0.8 * fbm(X * 0.22, Y * 0.22, h * 0.25) - 0.35 * strata(X + Y, h, { thick: 2.8, amp: 1, blocks: 7, seed: 15 })) * 0.62;
        d = Math.min(d, smax(smax(plan0, roof, h > 8 ? 1.6 : 0.01), floor, 0.05));
      }
    }
    // the ledges: back to their line, up to the brow; the rock stands over the paving's back edge and never short of it
    for (const L of ledges) {
      const B = L.box; if (X < B[0] || X > B[1] || Y < B[2] || Y > B[3] || h < B[4] || h > B[5]) continue;
      const q = L.run.near(X, Y, L.o); if (q.d > 20) continue;
      // (its floor is under the tread here, which where the steps fan round a corner is neither the one nearest at the back nor
      // the one nearest at the front, but lies between: so under the lower of those two)
      const fl = Math.min(L.low[q.i], L.low[q.i + 1], o < 20 ? rim.at(eo, 'foot') : 1e9) - 0.3, roof = L.run.at(q, 'roof'), up = h - L.run.at(q, 'h'), into = q.signed * L.side;
      const rough = 0.55 * strata(q.s, h, { thick: 2.3, amp: 1, blocks: 4.6, seed: 21 }) + 0.45 * fbm(X * 0.5, Y * 0.5, h * 0.5);
      const wall = into + mix(0.16, Math.max(-0.75, rough), ease((up - 0.15) / 1.6)) , brow = (h - roof - 0.9 * fbm(X * 0.25, Y * 0.25, 3.3) + 0.11 * Math.max(0, -into - 1)) * 0.8;
      const past = q.i === L.run.pts.length - 2 && q.u >= 1 ? (X - L.end[0]) * L.end[2] + (Y - L.end[1]) * L.end[3] : -9;
      d = Math.min(d, smax(smax(smax(wall, brow, 3.2), fl - h, 0.05), past, 0.5));
    }
    // the light shaft up to the meadow
    if (shaft && h > 20) { const q = Math.hypot(X - shaft.X, Y - shaft.Y); if (q < shaft.r + 6) d = Math.min(d, Math.max(q - shaft.r, shaft.h - h)); }
    if (cave) { const c = cave.sdf(X, Y, h); if (c < 6) d = smin(d, c, 0.5); }
    return d;
  }

  for (const q of fallen) { let h = -4; while (h > -58 && bare(q.X, q.Y, h) < 0) h -= 0.25; if (h > -58) q.h = h + q.r * 0.55; }

  // ---- what is hidden behind masonry, and is left out; the cave's own rock is a part by itself ----
  function partOf(X, Y, h) {
    const r = Math.hypot(X - cx, Y - cy);
    if (h > -4 && h < 40 && Y < cy + 26 && X > left - 2 && X < right + 2) {
      if (Y > 16.8 && r > 24 && h < roofOf(X, backY) + (r < 27 ? -0.4 : 1.5) && Y < 21) return -1;      // (the house's front: the rock goes on into the thickness of it)
      // (the courtyard: its wall, its paving, and so all that is between them. The skin is coarse back here, where nobody
      // sees it, and rounds the corner at the foot of the wall: left in for that, it came up through the paving)
      if (Y > 15.4 && X > left + 2 && X < right - 2 && h < (r < 23.55 ? 8 : lipOf(X, Y) - (Y < 17.6 ? 1.2 : 0.15))) return -1;      // (and in the corner where the round wall meets the front, no higher than the stone is sure to reach)
      if (h < 0.2 && h > -9 && X > left + 2 && X < right - 2 && Y < 15 && out(X, Y) < -1.5) return -1;      // (under the paving)
    }
    if (shaft && h > shaft.h && Math.hypot(X - shaft.X, Y - shaft.Y) < shaft.r + 0.6) return -1;
    if (cave && cave.within(X, Y, h)) return 1;
    // (the rest in pieces, so that what is behind one is not drawn: the back and the crown, what is below, the two sides, the middle)
    return Y > 64 || h > 72 ? 2 : h < -12 ? 3 : X < cx - 46 ? 4 : X > cx + 46 ? 5 : 0;
  }

  // ---- how fine: by how far off the nearest place to stand is ----
  const size = (X, Y, h) => {
    rim.near(X, Y, eo); let e = eo.d === Infinity ? 40 + Math.max(0, Math.abs(X - cx) - 120, Y - 60) * 0.5 : Math.hypot(Math.max(0, eo.signed < 0 ? eo.d : eo.d - 24), h - rim.at(eo, 'foot') - 4 > 0 ? Math.max(0, h - rim.at(eo, 'foot') - 12) : rim.at(eo, 'foot') - 2 - h);
    if (cave) { const c = cave.box; const q = Math.hypot(Math.max(0, c.X0 - X, X - c.X1), Math.max(0, c.Y0 - Y, Y - c.Y1), Math.max(0, c.h0 - h, h - c.h1)); if (q < 3 && cave.sdf(X, Y, h, true) < 3) return cave.cell ?? 0.5; e = Math.min(e, 15 + q); }
    return Math.max(1, e * 0.095);
  };

  // ---- its colour, over the photograph's: paler hard beds and browner soft ones, rust down the joints, grey where it weathers, moss and
  // earth on what faces up below the terrace, the damp under the pool's brink; and darker in the hollows ----
  const colour = (X, Y, h, n, open) => {
    const inCave = cave && h < cave.F0 + 19 && cave.sdf(X, Y, h, true) < 1.6 ? sstep(-0.6, -7, (X - cave.M.X) * cave.M.n[0] + (Y - cave.M.Y) * cave.M.n[1]) * sstep(cave.F0 + 19, cave.F0 + 13, h) : 0;
    const s = Math.atan2(X - cx, centreY - Y) * radius, dip = h + 0.055 * X + 0.03 * Y, bed = strata(s, dip, { thick: 5.2, amp: 1, blocks: 30, seed: 1 });
    const t = 1 + 0.2 * bed + 0.1 * fbm(X / 9, Y / 9, h / 7); let r = t * 1.1, g = t * 1.13, b = t * 1.19;
    const grey = sstep(0.05, 0.5, vnoise(X / 23 + 5, Y / 23, h / 17)) * 0.5; const l = (r + g + b) / 3; r = mix(r, l * 0.96, grey); g = mix(g, l * 0.97, grey); b = mix(b, l * 0.99, grey);
    const stain = sstep(0.25, 0.75, vnoise(s / 3.1, h / 26, 4.4)) * (1 - Math.abs(n[2])) * 0.34; r *= 1 - 0.3 * stain; g *= 1 - 0.5 * stain; b *= 1 - 0.68 * stain;
    const below = sstep(-1, -9, h);
    // (earth and moss on the ledges, thinner up by the walks)
    const flat = sstep(0.5, 0.86, n[2]) * (0.25 + 0.75 * below) * sstep(-0.35, 0.3, vnoise(X / 5, Y / 5, h / 5)) * (Y < 120 ? 1 : 0.6); r = mix(r, 0.5 * t, flat * 0.85); g = mix(g, 0.56 * t, flat * 0.85); b = mix(b, 0.3 * t, flat * 0.85);
    // (what the pool lets over its brink: a dark wet fan down the rock under it, green at its edges)
    const wet = below * sstep(13, 4, Math.abs(X - cx - 2.5 * noise1(h / 9, 31)) + 2.5 * noise1(X / 1.7, 30) + 0.02 * h) * sstep(-78, -24, h) * (Y < 30 ? 1 : 0); r *= 1 - 0.5 * wet; g *= 1 - 0.42 * wet; b *= 1 - 0.42 * wet;
    // (the cave's own rock comes on over its first few feet: the last number is how much of the photograph's grain shows, less where it is painted)
    if (inCave > 0) { const c = cave.tone(X, Y, h); r = mix(r, c[0], inCave); g = mix(g, c[1], inCave); b = mix(b, c[2], inCave); }
    // (there is no ground below the island: what hangs over is lit from the clouds under it)
    open *= mix(1 + 0.95 * sstep(0.05, 0.75, -n[2]), 1, inCave);
    return [r * open, g * open, b * open, 1 - inCave * (0.08 + 0.52 * (1 - (inCave > 0 ? cave.calm(X, Y, h) : 1)))];
  };
  return { sdf, partOf, size, colour, plan, out, roofOf, lipOf, mass, edge };
}
