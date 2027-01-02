// The courtyard's wall as something to grow on (the vine, grounds_court.js): a point of it and its openings, measured
// along it in feet. u runs along the wall from the middle of the north doors, east positive; v is the height.
// The wall is buildings/spanya.js's: flat facets between three straight bays, [from, to, facets, upper windows] as its
// ARCS, and openings as it cuts them. Only the northern half is here.

import { COURT } from '../campus.js';

const DEG = Math.PI / 180, R = COURT.r, T = 1.5, BAY = 4.45, F1 = 0.4, F2 = 13.5, ROUND = R - T / 2;
const dB = Math.asin(BAY / R) / DEG, aP = Math.acos(17 / R) / DEG, aH = Math.asin(12.5 / R) / DEG, SILL = [2.2, 1.0, 2.8, 0.6, 2.2, 3.0];
const ARCS = [[2, 180 - aH, 180 - aP, 1, [0]], [3, 180 - aP, 90 + dB, 3, [1, 2]], [4, 90 - dB, aP, 3, [0, 1]], [5, aP, aH, 1, [0]]];      // (k, its place in that list, chooses its sills)
export const bearing = u => 90 - u / ROUND / DEG;

export function courtWall() {
  const faces = [{ mid: 90, lo: 90 - dB, hi: 90 + dB, d: Math.sqrt(R * R - BAY * BAY) - T / 2 }], shut = [], uOf = b => (90 - b) * DEG * ROUND;
  const hole = (f, x0, x1, v0, v1) => { const q = [x0, x1].map(x => uOf(f.mid - Math.atan2(x, f.d) / DEG)); shut.push([Math.min(...q), Math.max(...q), v0, v1]); };
  hole(faces[0], -3.3, 3.3, 0, F1 + 9.95); hole(faces[0], -2.75, 2.75, F2 + 0.9, F2 + 6.9);
  for (const [k, from, to, n, wins] of ARCS) for (let i = 0; i < n; i++) {
    const da = (to - from) / n, mid = from + (i + 0.5) * da, half = Math.abs(da) / 2 * DEG, f = { mid, lo: mid - Math.abs(da) / 2, hi: mid + Math.abs(da) / 2, d: (R - T / 2) * Math.cos(half) }, h = (R + T / 2) * Math.sin(half);
    faces.push(f);
    const low = n === 1 ? 1.5 : i === 0 || i === n - 1 ? 1 : 0.5; hole(f, -h + low, h - low, F1 + 1, F1 + 11);
    const j = wins.indexOf(i); if (j >= 0) { const m = 0.9 + ((k + j) % 2) * 0.5, s = SILL[(k * 2 + j) % 6]; hole(f, -h + m, h - m, F2 + s, F2 + Math.min(7.4, s + 4 + ((k + j) % 3) * 0.4)); }
  }
  // and what hangs on it: the lanterns beside the doors, the strings' eye-bolts
  for (const s of [-1, 1]) shut.push([s * 3.85 - 0.42, s * 3.85 + 0.42, 4.6, 8.3]);
  for (const b of [42, 66, 114, 138]) shut.push([uOf(b) - 0.2, uOf(b) + 0.2, 12.4, 12.9]);
  const at = (u, v) => {
    const b = bearing(u), f = faces.find(q => b >= q.lo - 1e-6 && b <= q.hi + 1e-6) ?? { mid: b, d: R - T / 2 }, l = f.d / Math.cos((b - f.mid) * DEG), X = COURT.X + l * Math.cos(b * DEG), Y = COURT.Y + l * Math.sin(b * DEG);
    return { p: [Y, v, X], n: [-Math.sin(f.mid * DEG), 0, -Math.cos(f.mid * DEG)] };
  };
  return { at, shut };
}
