// The first knobbed cylinder block: a block of beech 55 x 8 x 6 cm holding ten cylinders, all 55 mm high, their diameters
// from 1 cm to 5.5 cm by half centimetres, each lifted by a little knob (Method pp. 191-192; Handbook pp. 29-33, Fig. 5).
// It is worked at a table: "The exercise consists in taking out the cylinders, mixing them and putting them back in the
// right place."
//
// Its control of error is in itself (Handbook pp. 31-33): a cylinder too large for a hole will not go in, and rests on
// top of it; one too small slips in (loose, with room round it), and so takes a place that is not its own; and at the
// end one cylinder is left with no hole that will take it. Nothing else is said.
//
// Local coordinates: the table top at y = 0, x to the worker's right, +z toward the worker. The block lies across,
// the thinnest cylinder on the left (as Fig. 5).

import * as THREE from 'three';
import { cm, beech, paintMat, mesh, rbox, rnd, scatter, merged } from './parts.js';

export function make(api) {
  const L = cm(55), W = cm(8), H = cm(6), DEPTH = cm(5.5), PITCH = cm(5.3), FIRST = cm(3.6), N = 10, BZ = -0.32;
  const sock = i => ({ x: -L / 2 + FIRST + i * PITCH, z: BZ, d: cm(1 + 0.5 * i) + cm(0.08) });
  const group = new THREE.Group(), wood = beech(), dark = paintMat('#6b4a2e', 0.6);
  // the block: a box with ten round holes, made as a slab with holes and the walls of the holes
  {
    const shape = new THREE.Shape(); shape.moveTo(-L / 2, -W / 2); shape.lineTo(L / 2, -W / 2); shape.lineTo(L / 2, W / 2); shape.lineTo(-L / 2, W / 2); shape.closePath();
    for (let i = 0; i < N; i++) { const s = sock(i), h = new THREE.Path(); h.absarc(s.x, 0, s.d / 2, 0, Math.PI * 2, true); shape.holes.push(h); }
    const top = new THREE.ExtrudeGeometry(shape, { depth: H - DEPTH + 0.002, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 24 });
    top.rotateX(-Math.PI / 2); top.translate(0, DEPTH, BZ);
    const blk = mesh(top, wood); blk.userData.noShadow = false; group.add(blk);
    const body = mesh(rbox(L, DEPTH, W, 0.003), wood); body.position.set(0, DEPTH / 2, BZ); group.add(body);
    group.add(mesh(merged(Array.from({ length: N }, (_, i) => { const s = sock(i); return new THREE.CircleGeometry(s.d / 2, 24).rotateX(-Math.PI / 2).translate(s.x, DEPTH + 0.001, s.z); })), dark));
  }
  // the cylinders, each with its knob
  const cyls = [], pieces = [];
  for (let j = 0; j < N; j++) {
    const d = cm(1 + 0.5 * j), h = DEPTH, g = new THREE.Group();
    const knob = new THREE.LatheGeometry([[0, 0], [cm(0.32), 0], [cm(0.28), cm(0.65)], [cm(0.55), cm(0.95)], [cm(0.5), cm(1.45)], [0, cm(1.6)]].map(([r, y]) => new THREE.Vector2(r, y)), 14).translate(0, h, 0);
    const body = mesh(merged([new THREE.CylinderGeometry(d / 2, d / 2, h, 28).translate(0, h / 2, 0), knob]), wood); g.add(body);
    body.userData.j = j; pieces.push(body); group.add(g);
    cyls.push({ j, d, h, g, x: 0, z: 0, y: 0, sock: -1 });
  }
  const set = (c, x, y, z) => { c.x = x; c.y = y; c.z = z; c.g.position.set(x, y, z); };
  const occupant = k => cyls.find(c => c.sock === k);
  function seat(c, k, from) {
    const s = sock(k), slack = Math.max(0, (s.d - c.d) / 2);
    // a cylinder too small for its hole lies against the side it was let down nearest
    let ox = 0, oz = 0; if (slack > 0.0005 && from) { const dx = from.x - s.x, dz = from.z - s.z, l = Math.hypot(dx, dz) || 1; ox = (dx / l) * slack; oz = (dz / l) * slack; }
    c.sock = k; set(c, s.x + ox, H - DEPTH, s.z + oz);
  }
  function arrange(mode) {
    for (const c of cyls) seat(c, c.j);
    if (mode === 'mixed') mix();
  }
  function mix(seed = Date.now() % 9973) {
    const r = rnd(seed), pos = scatter(cyls.map(c => c.d / 2 + 0.03), -0.8, 0.8, -0.12, 0.55, r);
    cyls.forEach((c, i) => { c.sock = -1; set(c, pos[i].x, 0, pos[i].z); });
  }
  // where the pointer comes down: the top of the block, else the table
  function landing(ray) {
    if (!ray || Math.abs(ray.direction.y) < 1e-4) return null;
    const tB = (H - ray.origin.y) / ray.direction.y, xb = ray.origin.x + ray.direction.x * tB, zb = ray.origin.z + ray.direction.z * tB;
    if (tB > 0 && Math.abs(xb) <= L / 2 && Math.abs(zb - BZ) <= W / 2) return new THREE.Vector3(xb, H, zb);
    const t = -ray.origin.y / ray.direction.y; return t > 0 ? new THREE.Vector3(ray.origin.x + ray.direction.x * t, 0, ray.origin.z + ray.direction.z * t) : null;
  }
  function apart(c) {
    for (let it = 0; it < 20; it++) {
      let moved = false;
      for (const o of cyls) { if (o === c || o.sock >= 0 || o.y !== c.y) continue; const dx = c.x - o.x, dz = c.z - o.z, l = Math.hypot(dx, dz), need = (c.d + o.d) / 2 + 0.01; if (l < need) { const k = (need - l) / (l || 1); c.x += (dx || 0.01) * k; c.z += dz * k; moved = true; } }
      if (!moved) break;
    }
    c.x = Math.max(-0.92, Math.min(0.92, c.x)); c.z = Math.max(-0.95, Math.min(0.9, c.z)); set(c, c.x, c.y, c.z);
  }
  const W_ = {
    id: 'cylinders', name: 'the first cylinder block', the: 'the cylinder block', kind: 'table', size: [1.9, 1.9], aimSize: 1.0, group, pieces,
    keys: 'press on a cylinder by its knob, carry it, let go over a hole · X takes them all out and mixes them', lookIn: 0.1, lookH: 0.05, lean: 0.2,
    arrange,
    pick(m) { const c = cyls[m.userData.j]; return c; },
    dragHeight: () => H + DEPTH + 0.1,
    lift(c) { c.sock = -1; },
    move(c, p, ray) { const q = landing(ray) ?? p; set(c, q.x, q.y + 0.09, q.z); },
    drop(c, p0, ray) {
      const p = landing(ray) ?? p0;
      if (p.y > 0.001) {
        // over the block: the nearest hole, if the cylinder's middle is over it
        let k = -1, best = Infinity;
        for (let i = 0; i < N; i++) { const s = sock(i), dd = Math.hypot(p.x - s.x, p.z - s.z); if (dd < Math.max(s.d / 2, cm(1.4)) && dd < best) { best = dd; k = i; } }
        if (k >= 0) {
          const s = sock(k), occ = occupant(k);
          if (!occ && c.d <= s.d + 0.0001) { seat(c, k, p); api.sound?.knock?.(0.25 + 0.05 * c.j, 0.35); return c.j === k ? 'home' : 'loose'; }
          // too wide, or the hole is taken: it stands on the block over the hole
          c.sock = -1; set(c, s.x, H + (occ ? 0 : 0), s.z); api.sound?.knock?.(0.3, 0.5); return occ ? 'on another' : 'too wide';
        }
        c.sock = -1; set(c, p.x, H, p.z); api.sound?.knock?.(0.3, 0.4); return 'on the block';
      }
      c.sock = -1; set(c, p.x, 0, p.z); apart(c); api.sound?.knock?.(0.3, 0.4); return 'on the table';
    },
    key(e) { if (e.code === 'KeyX' && !e.repeat) { mix(); api.sound?.knock?.(0.4, 0.3); return true; } return false; },
    hint() { const out = cyls.filter(c => c.sock < 0).length; return out ? '' : ''; },
    done: () => cyls.every(c => c.sock === c.j),
    // the error the block shows: cylinders that slipped into holes too big for them, and those left with nowhere to go
    facts() { const f = []; if (cyls.every(c => c.sock === c.j)) f.push('home'); if (cyls.some(c => c.sock >= 0 && c.sock !== c.j)) f.push('loose'); if (cyls.some(c => c.sock < 0 && c.y > 0.01)) f.push('left over'); return f; },
    save: () => cyls.map(c => [c.sock, +c.x.toFixed(4), +c.y.toFixed(4), +c.z.toFixed(4)]),
    restore(s) { s.forEach(([k, x, y, z], j) => { const c = cyls[j]; c.sock = k; set(c, x, y, z); }); },
    cyls, sock, mix, seatIn: seat,
  };
  arrange('home');
  return W_;
}
