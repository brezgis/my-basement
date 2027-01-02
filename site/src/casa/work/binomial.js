// The binomial cube: (a + b)³ cut into its eight terms, in a box whose lid shows the top layer. A red cube a³, a blue
// cube b³, three prisms a²b (their a by a faces red, the rest black) and three ab² (their b by b faces blue, the rest
// black). Two sides of the box open on hinges; the lid lifts off. It is a sensorial material at three: the child takes
// the blocks out and builds the cube again in the box, matching the lid. (Nienhuis 013100; the sizes, a = 4 cm and
// b = 3 cm, are read from the makers' photographs: the whole cube about 7 cm.)
//
// The box corrects: a block goes into a place only if it fits there, and set down where it does not fit it stands up
// out of the box, askew; a block small enough for a bigger place slips in loose, and leaves a gap that the next block
// cannot fill. Built rightly, the top layer is the lid's picture. R turns the block in your hand about the upright, T
// tips it over. Press on the lid or on a hinged side to lift it off or open it.
//
// Local coordinates: the table top at y = 0, x to the worker's right, +z toward the worker.

import * as THREE from 'three';
import { cm, beech, mesh, rbox, faceBox, rnd, scatter } from './parts.js';

const RED = '#c8322b', BLUE = '#2d5ca8', BLACK = '#1d1c1b';
export function make(api) {
  const a = cm(4), b = cm(3), S = a + b, t = cm(0.55), base = cm(0.6), BX = -0.18, BZ = -0.22;
  const group = new THREE.Group(), wood = beech();
  // ---- the box: a base, two fixed sides (left, back), two hinged ones (right, front), and the lid ----------------------
  const box = new THREE.Group(); box.position.set(BX, 0, BZ); group.add(box);
  const outer = S + 2 * t;
  const baseM = mesh(rbox(outer, base, outer, 0.002), wood); baseM.position.y = base / 2; box.add(baseM);
  const wall = (w, h, d) => mesh(new THREE.BoxGeometry(w, h, d), wood);
  { const l = wall(t, S, S + t); l.position.set(-S / 2 - t / 2, base + S / 2, -t / 2); box.add(l); const k = wall(S, S, t); k.position.set(0, base + S / 2, -S / 2 - t / 2); box.add(k); }
  // the hinged sides turn about their outer foot, and lie flat on the table when open
  const hinge = axis => {
    const p = new THREE.Group(), w = axis === 'x' ? wall(t, S, S + t) : wall(S + 2 * t, S, t);
    if (axis === 'x') { p.position.set(S / 2 + t, base, 0); w.position.set(-t / 2, S / 2, -t / 2); } else { p.position.set(0, base, S / 2 + t); w.position.set(0, S / 2, -t / 2); }
    p.add(w); box.add(p); return { p, w, open: false, axis };
  };
  const sides = [hinge('x'), hinge('z')];
  const setSide = (s, open, now) => { s.open = open; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(s.axis === 'z' && open ? Math.PI / 2 : 0, 0, s.axis === 'x' && open ? -Math.PI / 2 : 0)); if (now) s.p.quaternion.copy(q); else api.tween(s.p, s.p.position, 0.4, { quat: q }); };
  // the lid, its top painted with the top layer: a² red at the back left, b² blue at the front right, ab black between
  const lidTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const A = 128 * a / S; g.fillStyle = BLACK; g.fillRect(0, 0, 128, 128); g.fillStyle = RED; g.fillRect(0, 0, A, A); g.fillStyle = BLUE; g.fillRect(A, A, 128 - A, 128 - A); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.strokeRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
  const lid = new THREE.Group(); group.add(lid);
  { const plate = mesh(rbox(outer, cm(0.6), outer, 0.002), wood); plate.position.y = cm(0.3); lid.add(plate); const inset = new THREE.Mesh(new THREE.PlaneGeometry(S * 0.82, S * 0.82).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.5 })); inset.position.y = cm(0.6) + 0.0006; lid.add(inset); plate.userData.lid = true; inset.userData.lid = true; }
  let lidOn = true;
  const boxTop = base + S;
  const setLid = (on, now) => { lidOn = on; const to = on ? new THREE.Vector3(BX, boxTop, BZ) : new THREE.Vector3(BX - outer - 0.12, 0, BZ + 0.05); if (now) lid.position.copy(to); else api.tween(lid, to, 0.45, { lift: on ? 0.05 : 0.08 }); };
  // ---- the eight blocks -------------------------------------------------------------------------------------------------
  // base dims along x, y, z, and where each belongs ([ix, iy, iz]: 0 the a part, 1 the b part of each edge)
  const DEF = [
    { d: [a, a, a], faces: 'all-red', at: [0, 0, 0] },
    { d: [a, a, b], faces: 'z-red', at: [0, 0, 1] }, { d: [a, b, a], faces: 'y-red', at: [0, 1, 0] }, { d: [b, a, a], faces: 'x-red', at: [1, 0, 0] },
    { d: [a, b, b], faces: 'x-blue', at: [0, 1, 1] }, { d: [b, a, b], faces: 'y-blue', at: [1, 0, 1] }, { d: [b, b, a], faces: 'z-blue', at: [1, 1, 0] },
    { d: [b, b, b], faces: 'all-blue', at: [1, 1, 1] },
  ];
  const facesOf = f => { if (f === 'all-red') return { dflt: RED }; if (f === 'all-blue') return { dflt: BLUE }; const [ax, col] = f.split('-'), c = col === 'red' ? RED : BLUE; return { ['p' + ax]: c, ['n' + ax]: c, dflt: BLACK }; };
  const blocks = DEF.map((D, i) => { const F = facesOf(D.faces), m = mesh(faceBox(D.d[0] - 0.0008, D.d[1] - 0.0008, D.d[2] - 0.0008, F, F.dflt, 0.0012), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 })); m.userData.i = i; group.add(m); return { i, D, m, q: new THREE.Quaternion(), place: null, atop: false, x: 0, y: 0, z: 0 }; });
  const pieces = [...blocks.map(k => k.m), ...lid.children, ...sides.map(s => s.w)];
  const dimsOf = k => { const v = new THREE.Vector3(...k.D.d).applyQuaternion(k.q); return [Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)]; };
  const oct = ([ix, iy, iz]) => ({ min: [-S / 2 + (ix ? a : 0), base + (iy ? a : 0), -S / 2 + (iz ? a : 0)], d: [ix ? b : a, iy ? b : a, iz ? b : a] });
  const show = k => { k.m.position.set(k.x, k.y, k.z); k.m.quaternion.copy(k.q); if (k.atop) k.m.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.2, -0.09))); };
  function putIn(k, place) {
    const o = oct(place), d = dimsOf(k); k.place = place; k.atop = false;
    k.x = BX + o.min[0] + d[0] / 2; k.y = o.min[1] + d[1] / 2; k.z = BZ + o.min[2] + d[2] / 2; show(k);
  }
  const at = place => blocks.find(k => k.place && k.place.every((v, j) => v === place[j]));
  function arrange(mode) {
    for (const k of blocks) { k.q.identity(); putIn(k, k.D.at); }
    sides.forEach(s => setSide(s, false, true)); setLid(true, true);
    if (mode === 'out') { /* as it comes off the shelf: closed, the lid on */ }
  }
  function takeAllOut(seed = 3) {
    sides.forEach(s => setSide(s, true)); setLid(false);
    const r = rnd(seed), pos = scatter(blocks.map(k => Math.max(...k.D.d) / 2 + 0.02), 0.0, 0.62, -0.42, 0.38, r);
    blocks.forEach((k, i) => { k.place = null; k.atop = false; k.x = pos[i].x; k.z = pos[i].z; k.y = dimsOf(k)[1] / 2; api.tween(k.m, new THREE.Vector3(k.x, k.y, k.z), 0.4 + i * 0.05, { lift: 0.12, quat: k.q.clone() }); });
  }
  // where the pointer comes down: the open top of the box, else the table
  function landing(ray) {
    if (!ray || Math.abs(ray.direction.y) < 1e-4) return null;
    const tb = (boxTop - ray.origin.y) / ray.direction.y, x = ray.origin.x + ray.direction.x * tb, z = ray.origin.z + ray.direction.z * tb;
    if (tb > 0 && Math.abs(x - BX) <= outer / 2 && Math.abs(z - BZ) <= outer / 2) return new THREE.Vector3(x, boxTop, z);
    const t0 = -ray.origin.y / ray.direction.y; return t0 > 0 ? new THREE.Vector3(ray.origin.x + ray.direction.x * t0, 0, ray.origin.z + ray.direction.z * t0) : null;
  }
  let sel = null;
  const W = {
    id: 'binomial', name: 'the binomial cube', the: 'the binomial cube', kind: 'table', size: [1.9, 1.9], aimSize: 0.7, group, pieces,
    keys: 'press on the lid or a side to open it · carry a block, R turns it, T tips it · X takes them all out', lookIn: 0.0, lookH: 0.05, lean: 0.4,
    arrange,
    grabbable: m => m.userData.i !== undefined,
    pick(m) { if (m.userData.i === undefined) return null; const k = blocks[m.userData.i]; if (lidOn && k.place) return null; sel = k; return k; },
    dragHeight: () => boxTop + 0.16,
    lift(k) { k.place = null; k.atop = false; },
    move(k, p, ray) { const q = landing(ray) ?? p; k.x = q.x; k.z = q.z; k.y = q.y + dimsOf(k)[1] / 2 + 0.08; show(k); },
    drop(k, p0, ray) {
      const p = landing(ray) ?? p0, d = dimsOf(k);
      k.m.quaternion.copy(k.q);
      if (p.y > 0.001) {
        // over the box: the column it is let down into, the lowest place free in it, and whether it fits there
        const lx = p.x - BX, lz = p.z - BZ, ix = lx < -S / 2 + a ? 0 : 1, iz = lz < -S / 2 + a ? 0 : 1;
        const iy = !at([ix, 0, iz]) ? 0 : !at([ix, 1, iz]) ? 1 : -1;
        if (iy >= 0 && !lidOn) {
          const o = oct([ix, iy, iz]);
          if (d.every((v, j) => v <= o.d[j] + 0.0005)) { putIn(k, [ix, iy, iz]); api.sound?.knock?.(0.3, 0.4); return k.place.every((v, j) => v === k.D.at[j]) && d.every((v, j) => Math.abs(v - o.d[j]) < 0.0005) ? 'in' : 'loose'; }
        }
        // it does not go in: it stands on the box, askew
        k.place = null; k.atop = true; k.x = p.x; k.z = p.z; k.y = boxTop + d[1] / 2 + 0.004; show(k); api.sound?.knock?.(0.3, 0.5); return 'does not fit';
      }
      k.place = null; k.atop = false; k.x = Math.max(-0.9, Math.min(0.9, p.x)); k.z = Math.max(-0.9, Math.min(0.9, p.z)); k.y = d[1] / 2; show(k); api.sound?.knock?.(0.3, 0.3); return 'on the table';
    },
    tap(k, h) {
      const m = h?.object; if (!m) return;
      if (m.userData.lid) { if (lidOn) setLid(false); else if (!blocks.some(x => x.atop)) setLid(true); api.sound?.knock?.(0.5, 0.3); return; }
      const s = sides.find(s => s.w === m); if (s) { setSide(s, !s.open); api.sound?.knock?.(0.5, 0.3); }
    },
    key(e) {
      if ((e.code === 'KeyR' || e.code === 'KeyT') && sel && !sel.place) { const ax = e.code === 'KeyR' ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0); sel.q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, Math.PI / 2)); const d = dimsOf(sel); if (!sel.atop) sel.y = Math.max(sel.y, d[1] / 2); show(sel); return true; }
      if (e.code === 'KeyX' && !e.repeat) { takeAllOut(Date.now() % 997); return true; }
      return false;
    },
    hint: () => '',
    done: () => blocks.every(k => k.place && k.place.every((v, j) => v === k.D.at[j]) && dimsOf(k).every((v, j) => Math.abs(v - k.D.d[j]) < 0.0005)),
    facts() { const f = []; if (W.done()) f.push(lidOn ? 'closed' : 'built'); if (blocks.some(k => k.atop)) f.push('does not fit'); return f; },
    save: () => ({ lid: lidOn, sides: sides.map(s => s.open), b: blocks.map(k => [k.q.toArray().map(v => +v.toFixed(4)), k.place, k.atop, +k.x.toFixed(4), +k.y.toFixed(4), +k.z.toFixed(4)]) }),
    restore(s) { setLid(s.lid, true); s.sides.forEach((o, i) => setSide(sides[i], o, true)); s.b.forEach(([q, place, atop, x, y, z], i) => { const k = blocks[i]; k.q.fromArray(q); if (place) putIn(k, place); else { k.place = null; k.atop = atop; k.x = x; k.y = y; k.z = z; show(k); } }); },
    blocks, takeAllOut, setLid, sides, setSide, putIn, dimsOf, oct, BX, BZ, boxTop,
  };
  arrange('home');
  return W;
}
