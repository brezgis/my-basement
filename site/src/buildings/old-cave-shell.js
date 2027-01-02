// The Old Cave, as the building knows it: from the slot in the back of the east walk's last landing (cliff-field.js cuts
// it in the cliff's skin), a way in that bends twice and a gallery in two levels (grounds/old_cave_form.js has the shape
// and the plan, and says why). Here, from that one field: at build, the boxes the cave is lit and drawn by, its doorway
// to the open air and its lamps; once the place is dressed (or at once, if the visitor is near), the floor to stand on and
// what stops the visitor. The rock itself is meshed off the main thread once the place is dressed, with all the rest of
// what is in it (grounds/old_cave.js, old_cave_life.js); the fire, the stones to sit on and the stone lamps are
// grounds_edges.js's.

import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { caveForm, PLAN } from '../grounds/old_cave_form.js';
import { oldCave } from '../grounds/old_cave.js';
import { openThreshold, roomLight } from 'shared/lighting.js';
import { FIT } from './cliff-walks.js';
import { dressed } from 'shared/engine/load.js';

export function oldCaveShell(b, M) {
  const T0 = performance.now(), F = caveForm(M), F0 = M.floor, { sdf, floorAt } = F, n = M.n;
  const inside = (X, Y, k = 0) => (X - M.X) ** 2 + (Y - M.Y) ** 2 > 144 || (X - M.X) * n[0] + (Y - M.Y) * n[1] < -k;      // in from the cliff's face at the mouth (the face there, not its plane run on across the island)
  // ---- the floor to stand on and what stops the visitor: laid once the place is dressed (or at once if the visitor is
  // already near), from the field, so that none of it holds up the start ----
  const G = 0.5, bx = F.box, PX0 = Math.floor(bx.X0) - 2, PY0 = Math.floor(bx.Y0) - 2;
  const lobeX = [...PLAN.lobes.map(L => F.P(L.t + L.a + 1, L.s)[0]), ...PLAN.way.map(w => M.X + w.p[0] + w.w + 1)];
  const nx = Math.ceil((Math.min(bx.X1, Math.max(...lobeX)) - PX0) / G) + 4, ny = Math.ceil((bx.Y1 + 2 - PY0) / G);
  const at = (i, j) => [PX0 + (i + 0.5) * G, PY0 + (j + 0.5) * G];
  let laid = null;
  const lay = () => { if (laid) return laid; const t0 = performance.now();
    // the plan of it, in half-foot cells: where there is floor, where the visitor may stand
    const fl = new Float32Array(nx * ny), air = new Uint8Array(nx * ny), open = new Uint8Array(nx * ny);
    const poolNear = (X, Y) => { const [t, s] = F.TS(X, Y); return F.pools.some(p => F.poolLocal(p, t, s) < (p.olms ? 1.18 : 1.35)); };
    // (first in two-foot squares, at waist height: a square well inside the rock is passed over whole)
    const C = 4, cx = Math.ceil(nx / C), deep = new Uint8Array(cx * Math.ceil(ny / C));
    for (let J = 0; J * C < ny; J++) for (let I = 0; I < cx; I++) { const X = PX0 + (I + 0.5) * C * G, Y = PY0 + (J + 0.5) * C * G; deep[I + J * cx] = sdf(X, Y, floorAt(X, Y) + 2.6, true) > 2.2 ? 1 : 0; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const [X, Y] = at(i, j), q = i + j * nx;
      if (deep[Math.floor(i / C) + Math.floor(j / C) * cx] || !inside(X, Y, -0.6)) continue;
      const f = floorAt(X, Y); fl[q] = f;
      const mid = sdf(X, Y, f + 2.6, true); if (mid > 0.6 && sdf(X, Y, f + 0.8, true) > 0.3) continue;      // (rock all through: quick)
      air[q] = mid < 0 || sdf(X, Y, f + 0.8, true) < 0 ? 1 : 0;
      // free from the knee to over the head (the walker meets rock between 1.4 and 5.7 ft over its feet), and not a pool
      // (well inside the air at the waist, only the head need be looked at)
      open[q] = air[q] && mid < -0.08 && !poolNear(X, Y) && (mid < -1.3 ? [5.5] : [1.6, 3.6, 5.5]).every(z => sdf(X, Y, f + z, true) < -0.08) ? 1 : 0;
    }
    // where the visitor's middle can be (clear of every blocked cell next to it), the roof must be over the eye with a
    // little room (6.15 ft: the alcove is a stoop for the tallest eye the settings allow, 6.4): where it is not, blocked
    const blocked = (i, j) => i < 0 || j < 0 || i >= nx || j >= ny || !open[i + j * nx];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = i + j * nx; if (!open[q]) continue;
      let clear = true; for (let dj = -1; dj <= 1 && clear; dj++) for (let di = -1; di <= 1; di++) if (blocked(i + di, j + dj)) { clear = false; break; }
      const [X, Y] = at(i, j);
      if (clear && sdf(X, Y, fl[q] + 6.15, true) > -0.1) open[q] = 2;      // (a little room for the rock's own roughness, which the plain field leaves out; marked, then shut below)
    }
    for (let q = 0; q < open.length; q++) if (open[q] === 2) open[q] = 0;
    // to stand on: the floor in foot-square tiles, run together along X where level
    // (each tile at the highest of the floor under it, so that where a step crosses it one stands on the upper tread and
    // never in the rock; and where the floor under it falls further, a second at the lowest, so that from below a riser
    // is always something to stand on, never a hole)
    { const T = 1.0, mx = Math.ceil(nx * G / T), my = Math.ceil(ny * G / T);
      for (const layer of ['hi', 'lo']) for (let j = 0; j < my; j++) { let run = null;
        const flush = () => { if (run) b.surface(run.x0, run.x1, run.y0, run.y0 + T, run.h, { bare: true }); run = null; };
        for (let i = 0; i < mx; i++) {
          const X = PX0 + (i + 0.5) * T, Y = PY0 + (j + 0.5) * T, ci = Math.floor((X - PX0) / G), cj = Math.floor((Y - PY0) / G);
          let any = false; for (let dj = -2; dj <= 2 && !any; dj++) for (let di = -2; di <= 2; di++) { const ii = ci + di, jj = cj + dj; if (ii >= 0 && jj >= 0 && ii < nx && jj < ny && air[ii + jj * nx]) { any = true; break; } }
          const hs = any && inside(X, Y, -0.5) ? [floorAt(X, Y), ...[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([u, v]) => floorAt(X + u, Y + v))] : null;
          const hi = hs && Math.max(...hs), lo = hs && Math.min(...hs);
          if (!hs || (layer === 'lo' && hi - lo < 0.3)) { flush(); continue; }
          const h = Math.round((layer === 'hi' ? hi : lo) * 50) / 50, x0 = PX0 + i * T;
          if (run && Math.abs(run.h - h) < 0.021) run.x1 = x0 + T; else { flush(); run = { x0, x1: x0 + T, y0: PY0 + j * T, h }; }
        }
        flush(); }
    }
    // what stops the visitor: every blocked cell beside an open one (in from the face: outside it, the walk's own rails),
    // run together along X
    let walls = 0;
    for (let j = 0; j < ny; j++) { let run = null;
      const flush = () => { if (run) { b.block(run.x0, run.x1, run.y0, run.y0 + G, run.lo - 1, run.hi + 9); walls++; } run = null; };
      for (let i = 0; i < nx; i++) {
        const q = i + j * nx, [X, Y] = at(i, j);
        let edge = false; if (!open[q] && inside(X, Y, 0.1)) for (let dj = -1; dj <= 1 && !edge; dj++) for (let di = -1; di <= 1; di++) if (!blocked(i + di, j + dj)) { edge = true; break; }
        if (!edge) { flush(); continue; }
        const f = air[q] ? fl[q] : Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([di, dj]) => (open[(i + di) + (j + dj) * nx] ? fl[(i + di) + (j + dj) * nx] : 99)));
        if (run) { run.x1 = PX0 + (i + 1) * G; run.lo = Math.min(run.lo, f); run.hi = Math.max(run.hi, f); } else run = { x0: PX0 + i * G, x1: PX0 + (i + 1) * G, y0: PY0 + j * G, lo: f, hi: f };
      }
      flush(); }
    laid = { ms: +(performance.now() - t0).toFixed(1), walls }; if (FIT.cave) FIT.cave.stats.ground = laid; return laid;
  };
  // ---- the boxes it is lit and drawn by (one room, The Old Cave) ----
  // Over the plan in squares, each as high as the air in it (its floor to the roof of the part of the cave it is in, and
  // a little more), run together along X where they match, and never out past the cliff's face at the mouth: so that the
  // rock is lit as the inside of one room, with no hard-edged wedges, and the cliff outside as out of doors. The aven's
  // upper chimney is left to the sky. (The roofs are the shape's own numbers, not looked for: this is at the start.)
  const S = 2.5, rooms = [], cap = F0 + 21;
  const roofOf = (X, Y) => { let hi = -99; const [t, s] = F.TS(X, Y);
    for (const L of PLAN.lobes) { let x = t - L.t, y = s - L.s; if (L.across) [x, y] = [y, -x]; if ((x / (L.a + 1.2)) ** 2 + (y / (L.b + 1.2)) ** 2 < 1) hi = Math.max(hi, F0 + L.f + L.c + L.v); }
    for (const sg of F.segs) { const u = Math.max(0, Math.min(1, ((X - sg.A.X) * sg.dx + (Y - sg.A.Y) * sg.dy) / sg.L2)); if (Math.hypot(sg.A.X + sg.dx * u - X, sg.A.Y + sg.dy * u - Y) < sg.A.w + 1.2) hi = Math.max(hi, F0 + sg.A.f + sg.A.c + sg.A.v); }
    for (const A of F.AV) if (Math.hypot(X - A.X, Y - A.Y) < A.r + 1.5 && A.h < F0 + 17) hi = Math.max(hi, Math.min(cap, A.h + 4));
    return hi; };
  { const XR = Math.max(...lobeX, ...F.AV.filter(A => A.h < F0 + 17).map(A => A.X + A.r + 2)), sx = Math.ceil((XR - PX0) / S), sy = Math.ceil((ny * G) / S), cell = [];
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      let lo = 99, hi = -99;
      for (const [u, v] of [[0.22, 0.25], [0.78, 0.4], [0.35, 0.78], [0.8, 0.82]]) {
        const X = PX0 + (i + u) * S, Y = PY0 + (j + v) * S; if (!inside(X, Y, 0.4)) continue;
        const f = floorAt(X, Y); if (sdf(X, Y, f + 2.4, true) > 0.9) continue;
        lo = Math.min(lo, f); hi = Math.max(hi, roofOf(X, Y));
      }
      const x0 = PX0 + i * S, y0 = PY0 + j * S, ok = [[0, 0], [S, 0], [0, S], [S, S]].every(([a, c]) => inside(x0 + a, y0 + c, 0.25));
      // (and the aven's walls, which lean out over the wet end beyond its floor)
      for (let k = 0; k < F.AV.length - 1; k++) for (let u = 0; u <= 1; u += 0.25) { const A = F.AV[k], B = F.AV[k + 1], h = A.h + (B.h - A.h) * u; if (h > F0 + 15) continue;      // (below where it nears the cliff's face)
        if (Math.hypot(x0 + S / 2 - (A.X + (B.X - A.X) * u), y0 + S / 2 - (A.Y + (B.Y - A.Y) * u)) < A.r + 1.6) { lo = Math.min(lo, h - 2, F0 + PLAN.lobes.find(L => L.id === 'far').f); hi = Math.max(hi, h + 4); } }
      cell.push(lo < 99 && ok ? [lo, Math.min(cap, Math.max(hi + 0.9, lo + 8.6))] : null);
    }
    // (and a square further out all round, as high and as low as those beside it: the walls themselves, which would else be
    // lit as out of doors wherever the rock's roughness took them over the edge of a box)
    { const was = cell.slice(); for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) { let lo = 99, hi = -99;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const c = i + di >= 0 && j + dj >= 0 && i + di < sx && j + dj < sy ? was[i + di + (j + dj) * sx] : null; if (c) { lo = Math.min(lo, c[0]); hi = Math.max(hi, c[1]); } }
      const x0 = PX0 + i * S, y0 = PY0 + j * S; if (lo < 99 && [[0, 0], [S, 0], [0, S], [S, S]].every(([a, c]) => inside(x0 + a, y0 + c, 0.25))) cell[i + j * sx] = [lo, hi]; } }
    for (let j = 0; j < sy; j++) { let run = null;
      const flush = () => { if (run) rooms.push(run); run = null; };
      for (let i = 0; i < sx; i++) { const c = cell[i + j * sx];
        if (!c) { flush(); continue; }
        if (run && Math.abs(run.lo - c[0]) < 1.4 && Math.abs(run.hi - c[1]) < 3.5) { run.X1 += S; run.lo = Math.min(run.lo, c[0]); run.hi = Math.max(run.hi, c[1]); }
        else { flush(); run = { X0: PX0 + i * S, X1: PX0 + (i + 1) * S, Y0: PY0 + j * S, Y1: PY0 + (j + 1) * S, lo: c[0], hi: c[1] }; } }
      flush(); }
    // rows with the same run along X become one box
    for (let k = 0; k < rooms.length; k++) for (let m = k + 1; m < rooms.length; m++) { const A = rooms[k], B = rooms[m];
      if (Math.abs(A.X0 - B.X0) < 1e-6 && Math.abs(A.X1 - B.X1) < 1e-6 && Math.abs(A.Y1 - B.Y0) < 1e-6 && Math.abs(A.lo - B.lo) < 1.4 && Math.abs(A.hi - B.hi) < 3.5) {
        A.Y1 = B.Y1; A.lo = Math.min(A.lo, B.lo); A.hi = Math.max(A.hi, B.hi); rooms.splice(m, 1); m = k; } }
  }
  for (const r of rooms) b.room('The Old Cave', r.X0, r.X1, r.Y0, r.Y1, r.lo, r.hi, { over: 0.2, pad: 0.05, shade: [F0 - 20, F0 + 40] });      // (the rock has its own dark in its hollows; measured box by box, the corners' shade drew the boxes' edges on the roof)
  // (it is never day in it)
  roomLight({ name: 'The Old Cave', boxes: rooms.map(r => { const a = b.world(r.X0, r.Y0, r.lo), c = b.world(r.X1, r.Y1, r.hi); return { world: { x0: Math.min(a.x, c.x), x1: Math.max(a.x, c.x), z0: Math.min(a.z, c.z), z1: Math.max(a.z, c.z), y0: a.y, y1: c.y } }; }) }, { night: 0.6, dark: true });
  // the doorway to the open air: across the way in, a little in from the face (the walk on one side, the room on the
  // other); and over the first few feet the inside comes on by degrees (lighting.js, openThreshold), so that the day
  // and the lantern across the ledge carry a little way in and fade, instead of stopping at the edge of a box
  { const w = F.wayAt(0.75), half = 3.6, ax = Math.abs(w.dir[0]) > Math.abs(w.dir[1]) ? 'X' : 'Y';
    b.portal(w.X - half, w.X + half, w.Y - half, w.Y + half, F0, F0 + 8, ax, 'door');
    const w0 = b.world(M.X, M.Y, F0), w1 = b.world(M.X - n[0], M.Y - n[1], F0), c = b.world(M.X - n[0] * 4, M.Y - n[1] * 4, F0);
    openThreshold(w0, [w1.x - w0.x, w1.z - w0.z], 0.4, 6.5, [c.x - 9, c.x + 9, c.z - 9, c.z + 9]); }
  // a block fallen from the brow, half across the slot's foot on its south side: the way in is round it
  { const [a, z] = M.foot, W = Math.hypot(z[0] - a[0], z[1] - a[1]), e = [(z[0] - a[0]) / W, (z[1] - a[1]) / W];
    const X = a[0] + e[0] * 1.5 + n[0] * 0.5, Y = a[1] + e[1] * 1.5 + n[1] * 0.5;
    let g = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z2 = p.getZ(i), k = 0.84 + 0.11 * Math.sin(x * 2.6 + 1) * Math.cos(z2 * 2.2) + 0.08 * Math.sin(y * 4.1 + x * 2) + 0.06 * Math.sign(Math.sin(x * 1.9 + z2 * 3.1 + y * 2.3));
      p.setXYZ(i, x * k * 1.5, Math.max(-0.3, y) * k * 1.1, z2 * k * 0.95); }      // (broken-faced, its foot sunk; long along the slot)
    g.rotateY(Math.atan2(e[1], e[0]) + 0.25); g.translate(X, F0 + 0.4, -Y); g.computeVertexNormals();
    b.mesh('bedrock', g.toNonIndexed());
    b.block(X - 1.2, X + 1.2, Y - 1.2, Y + 1.2, F0 - 0.5, F0 + 2.0); }
  // the fire is the chamber's light, low (grounds_edges.js lays it), raking across the floor and up the painted wall and
  // leaving the far end to the dark; round the second bend a little of it on the rock, all that is seen from the mouth
  const [hX, hY] = F.P(PLAN.hearth.t, PLAN.hearth.s);
  b.lamp(hX, hY, F0 + 1.5, { power: 2.2, kind: 'candle', dark: true });
  b.fill(hX, hY, F0 + 7, 0.12);
  { const w = F.wayAt(6.6); b.lamp(w.X + w.dir[1] * 0.5, w.Y - w.dir[0] * 0.5, w.f + 2.2, { power: 0.4, kind: 'candle', dark: true }); }

  // what the rest is built from (grounds_edges.js, grounds/old_cave.js and old_cave_life.js)
  FIT.cave = { form: F, plan: PLAN, floor: F0, X: hX, Y: hY, H: 12, rooms, way: F.segs.map(s => [s.A.X, s.A.Y]),
    stats: { ms: 0, rooms: rooms.length, ground: null } };
  oldCave(b, F);
  b.later(ctx => {      // (the floor and the walls: once dressed, or at once if the visitor is near)
    const m = b.world(M.X, M.Y, F0), near = () => { const c = ctx.camera.position; return Math.hypot(c.x - m.x, c.z - m.z) < 75 && Math.abs(c.y - m.y) < 40; };
    if (near()) lay(); else { dressed.then(() => setTimeout(lay, 250)); ctx.animated.push(() => { if (!laid && near()) lay(); }); }
  });
  FIT.cave.stats.ms = +(performance.now() - T0).toFixed(1);
}
