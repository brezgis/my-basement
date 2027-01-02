// The pink tower: ten wooden cubes painted pink, their sides from 10 cm down to 1 cm (Method p. 193; Handbook p. 34).
// "With these cubes the child builds a tower, first laying on the ground (upon a carpet) the largest cube, and then
// placing on the top of it all the others in their order of size to the very smallest." It is worked on a rug.
//
// It can be built in any order. A cube set down with its middle over the top of another stays there, however much it
// overhangs (a large cube on a small one simply looks wrong); one set down with its middle off the edge goes down beside
// it, onto the rug. Montessori is clear that the tower has no control of error in itself: "It is the child's eye alone
// which can furnish the control" (Handbook p. 35). And, as she says the children do, K knocks it down (p. 34).
//
// Local coordinates: the rug's (or the stand's) surface at y = 0, x to the worker's right, +z toward the worker.

import * as THREE from 'three';
import { cm, rbox, paintMat, mesh, rnd, scatter } from './parts.js';

export function make(api) {
  const S = k => cm(k + 1), N = 10;
  const group = new THREE.Group(), mat = paintMat('#ec7c86', 0.62);
  const cubes = [], pieces = [];
  for (let k = 0; k < N; k++) {
    const s = S(k), m = mesh(rbox(s, s, s, Math.min(0.004, s * 0.05)), mat);
    m.userData.k = k; group.add(m); pieces.push(m);
    cubes.push({ k, s, x: 0, z: 0, y: 0, on: -1, m });
  }
  const set = (c, x, y, z) => { c.x = x; c.y = y; c.z = z; c.m.position.set(x, y + c.s / 2, z); };
  const topOf = c => c.y + c.s;
  const above = c => cubes.filter(o => o.on === c.k);
  function stackTop(c) { let t = c; for (let guard = 0; guard < 12; guard++) { const a = above(t)[0]; if (!a) break; t = a; } return t; }
  function build(x = 0, z = 0) { let y = 0, prev = -1; for (let k = N - 1; k >= 0; k--) { set(cubes[k], x, y, z); cubes[k].on = prev; prev = k; y += cubes[k].s; } }
  let laidSeed = 1;
  function arrange(mode) {
    if (mode === 'home') { build(0, 0); return; }
    // set down on a rug: the cubes as they are brought, one at a time, and put down here and there on it
    const r = rnd(97 + (laidSeed++)), pos = scatter(cubes.map(c => c.s / 2 + 0.02).reverse(), -1.75, 1.75, -1.1, 0.75, r);
    pos.reverse().forEach((p, k) => { set(cubes[k], p.x, 0, p.z); cubes[k].on = -1; });
  }
  // where the pointer comes down: the first top face of a cube that its ray meets (the highest), else the rug
  function landing(ray, except) {
    if (!ray) return null;
    let best = null;
    for (const c of cubes) {
      if (c === except || dependsOn(c, except) || Math.abs(ray.direction.y) < 1e-4) continue;
      const t = (topOf(c) - ray.origin.y) / ray.direction.y; if (t < 0) continue;
      const x = ray.origin.x + ray.direction.x * t, z = ray.origin.z + ray.direction.z * t;
      if (Math.abs(x - c.x) <= c.s / 2 && Math.abs(z - c.z) <= c.s / 2 && (!best || topOf(c) > best.y)) best = new THREE.Vector3(x, topOf(c), z);
    }
    if (best) return best;
    const t = -ray.origin.y / ray.direction.y; return t > 0 ? new THREE.Vector3(ray.origin.x + ray.direction.x * t, 0, ray.origin.z + ray.direction.z * t) : null;
  }
  // the cube under a point, at its top: the highest top face whose square contains (x, z)
  function supportAt(x, z, except) {
    let best = null;
    for (const c of cubes) { if (c === except || dependsOn(c, except)) continue; if (Math.abs(x - c.x) <= c.s / 2 && Math.abs(z - c.z) <= c.s / 2 && (!best || topOf(c) > topOf(best))) best = c; }
    return best;
  }
  function dependsOn(c, base) { let t = c; for (let g = 0; g < 12 && t; g++) { if (t.on === base?.k) return true; t = t.on >= 0 ? cubes[t.on] : null; } return false; }
  // nothing of `c` may stand inside another cube on the same level: slide it aside, a little at a time
  function clear(c) {
    for (let it = 0; it < 30; it++) {
      let moved = false;
      for (const o of cubes) {
        if (o === c || Math.abs(o.y - c.y) > 0.02 && !(o.y < topOf(c) - 0.002 && topOf(o) > c.y + 0.002)) continue;
        const dx = c.x - o.x, dz = c.z - o.z, need = (c.s + o.s) / 2 + 0.01;
        if (Math.abs(dx) < need && Math.abs(dz) < need) { if (Math.abs(dx) / need > Math.abs(dz) / need) c.x = o.x + Math.sign(dx || 1) * need; else c.z = o.z + Math.sign(dz || 1) * need; moved = true; }
      }
      if (!moved) break;
    }
    set(c, c.x, c.y, c.z);
  }
  let held = null;
  const W = {
    id: 'tower', name: 'the pink tower', the: 'the pink tower', kind: 'rug', size: [3.6, 2.4], aimSize: 1.0, group, pieces,
    keys: 'press on a cube and carry it; let go to set it down · K knocks the tower down', lookIn: -0.05, lookH: 0.4,
    arrange,
    // a cube with others on it cannot be lifted out from under them: you take the top one of its stack
    pick(m) { const c = stackTop(cubes[m.userData.k]); held = c; return c; },
    grabbable: () => true,
    dragHeight: () => Math.max(...cubes.map(topOf)) + 0.06,
    lift(c) { if (c.on >= 0) c.on = -1; for (const o of above(c)) o.on = -1; },
    move(c, p, ray) { const q = landing(ray, c) ?? p; c.x = q.x; c.z = q.z; c.m.position.set(q.x, q.y + c.s / 2 + 0.06, q.z); },
    drop(c, p0, ray) {
      c.m.quaternion.identity();
      const p = landing(ray, c) ?? p0, sup = supportAt(p.x, p.z, c);
      let r;
      if (sup) {
        // laid on top: a careful hand sets it square (within a quarter of the smaller side, it is put straight)
        const t = Math.min(c.s, sup.s) * 0.25; let x = p.x, z = p.z;
        if (Math.abs(x - sup.x) < t && Math.abs(z - sup.z) < t) { x = sup.x; z = sup.z; }
        set(c, x, topOf(sup), z); c.on = sup.k; r = c.s > sup.s ? 'larger on smaller' : sup.k === c.k + 1 ? 'in order' : 'on another';
      } else {
        // off any top: down onto the rug, beside whatever is there
        set(c, p.x, 0, p.z); c.on = -1; clear(c); r = 'on the rug';
        const fell = cubes.some(o => o !== c && Math.abs(p.x - o.x) < (o.s + c.s) / 2 && Math.abs(p.z - o.z) < (o.s + c.s) / 2 && topOf(o) > 0.01);
        if (fell) r = 'slid off';
      }
      c.x = Math.max(-2.0, Math.min(2.0, c.x)); c.z = Math.max(-1.3, Math.min(1.3, c.z)); set(c, c.x, c.y, c.z);
      api.sound?.knock?.(c.k / 9, r === 'on the rug' ? 0.3 : 0.6);
      held = null; return r;
    },
    cancel() { held = null; },
    key(e) { if (e.code === 'KeyK' && !e.repeat) { knock(); return true; } return false; },
    hint() { return ''; },
    done: () => built(),
    built: () => built(),
    save: () => cubes.map(c => [+c.x.toFixed(4), +c.y.toFixed(4), +c.z.toFixed(4), c.on]),
    restore(s) { s.forEach(([x, y, z, on], k) => { set(cubes[k], x, y, z); cubes[k].on = on; }); },
    // for the guide: the moves of a presentation, largest first, each to its place on the one below
    plan(at = [0.6, -0.35]) { const out = []; let y = 0; for (let k = N - 1; k >= 0; k--) { out.push({ c: cubes[k], to: new THREE.Vector3(at[0], y, at[1]) }); y += cubes[k].s; } return out; },
    cubes, set, knock: () => knock(), S,
    // what was noticed, for the guide (not praise: what she saw)
    facts() {
      const f = [];
      if (built()) f.push('built');
      const order = cubes.slice().filter(c => c.on >= 0 || c.y > 0).length;
      if (!built() && cubes.some(c => c.on >= 0 && cubes[c.on].s < c.s)) f.push('larger on smaller');
      if (knocked) f.push('knocked');
      void order; return f;
    },
  };
  function built() {
    let c = cubes[N - 1]; if (c.on !== -1 || c.y > 0.001) return false;
    for (let k = N - 2; k >= 0; k--) { const d = cubes[k]; if (d.on !== k + 1 || Math.abs(d.x - c.x) > cm(0.6) || Math.abs(d.z - c.z) > cm(0.6)) return false; c = d; }
    return true;
  }
  let knocked = 0;
  function knock() {
    if (!cubes.some(c => c.on >= 0)) return;
    knocked++;
    const base = cubes.filter(c => c.on >= 0).sort((a, b) => a.y - b.y);
    const r = rnd(1000 + knocked);
    for (const c of base) {
      const a = r() * Math.PI * 2, d = 0.35 + r() * 0.9, x = Math.max(-1.9, Math.min(1.9, c.x + Math.cos(a) * d)), z = Math.max(-1.2, Math.min(1.2, c.z + Math.sin(a) * d));
      c.on = -1; c.x = x; c.z = z; c.y = 0; clear(c);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 1.2 - 0.6, 0));
      api.tween(c.m, new THREE.Vector3(c.x, c.s / 2, c.z), 0.35 + r() * 0.25, { lift: 0.25 + r() * 0.2, quat: q });
      setTimeout(() => api.sound?.knock?.(c.k / 9, 0.5), 300 + r() * 250);
    }
    api.save();
  }
  build();
  return W;
}
