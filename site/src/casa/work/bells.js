// The bells: thirteen pairs, an octave of tones and semitones from middle C (doh, re, mi, fah, soh, lah, ti, doh, and
// doh#, re#, fah#, soh#, lah#: Handbook pp. 61-63, Fig. 27). The control set stands on a board painted like a keyboard,
// white for the tones and black for the semitones; its bells' stems are white and black to match. The working set is all
// alike, natural wood, and nothing on a bell says what it is (Nienhuis 0063A0: thirteen pairs, two mallets, a damper).
// They are worked where they stand, at their own table.
//
// "The child strikes with a small hammer the first note of the series already arranged (doh). Then among a second
// series of corresponding bells which ... are mixed together upon the table, he tries, by striking the bells one after
// the other, to find the sound which is the same ... he puts the bell thus chosen opposite the first one upon the
// board." (Handbook p. 62.) The control is the ear alone.
//
// Press on a bell to strike it with the mallet; with Shift held (or the right button), the damper is laid on it and it
// stops. Carry a working bell and let go of it opposite a bell of the board. X mixes the eight working bells of the
// tones on the table again.
//
// Local coordinates: the table top at y = 0, x to the worker's right, +z toward the worker.

import * as THREE from 'three';
import { cm, beech, mesh, paintMat, rbox, rnd, merged } from './parts.js';

const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', "C'"];
const SHARP = [false, true, false, true, false, false, true, false, true, false, true, false, false];
export const FREQ = n => 261.63 * Math.pow(2, n / 12);
export function make(api) {
  const CELL = cm(10.8), N = 13, X0 = -((N - 1) / 2) * CELL, BACK = -0.42, FRONT = -0.02;
  const group = new THREE.Group(), wood = beech(), metal = paintMat('#d8d2c4', 0.3, 0.7), white = paintMat('#f3efe6', 0.45), black = paintMat('#1d1b19', 0.45), natural = beech();
  // ---- the two boards: the keyboard (the control) and a plain one before it ---------------------------------------
  const boardTex = (() => { const c = document.createElement('canvas'); c.width = 13 * 40; c.height = 48; const g = c.getContext('2d'); g.fillStyle = '#d7bf95'; g.fillRect(0, 0, c.width, c.height); for (let i = 0; i < N; i++) { g.fillStyle = SHARP[i] ? '#1e1c1a' : '#f4f0e8'; g.fillRect(i * 40 + 2, 4, 36, 40); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const board = (z, painted) => { const m = mesh(new THREE.BoxGeometry(N * CELL + 0.08, cm(1.6), cm(13)), painted ? [wood, wood, new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.6 }), wood, wood, wood] : wood); m.position.set(0, cm(0.8), z); group.add(m); };
  board(BACK, true); board(FRONT, false);
  const TOPB = cm(1.6);
  // ---- a bell: a round foot, a turned stem, the mushroom of bell metal, a little finial --------------------------------
  const footGeo = new THREE.CylinderGeometry(cm(3.8), cm(4.1), cm(1.6), 28).translate(0, cm(0.8), 0);
  const stemGeo = new THREE.LatheGeometry([[cm(1.1), 0], [cm(0.75), cm(1.2)], [cm(0.65), cm(6)], [cm(0.8), cm(8.6)], [cm(0.5), cm(9.4)], [0, cm(9.4)]].map(([r, y]) => new THREE.Vector2(r, y)), 18).translate(0, cm(1.6), 0);
  const cupGeo = new THREE.LatheGeometry([[0, 0], [cm(4.3), 0], [cm(4.25), cm(0.6)], [cm(3.7), cm(2.4)], [cm(2.4), cm(3.7)], [cm(0.8), cm(4.2)], [0, cm(4.25)]].map(([r, y]) => new THREE.Vector2(r, y)), 32).translate(0, cm(9.8), 0);
  const bells = [], pieces = [];
  // (each bell is two meshes: its wood, foot and stem together, and its metal, the cup with the finial)
  const woodGeo = merged([footGeo, stemGeo]), metalGeo = merged([cupGeo, new THREE.SphereGeometry(cm(0.7), 12, 8).translate(0, cm(14.2), 0)]);
  function makeBell(n, set) {
    const g = new THREE.Group(), base = set === 'control' ? (SHARP[n] ? black : white) : natural;
    const stand = mesh(woodGeo, base), cup = mesh(metalGeo, metal);
    g.add(stand, cup); group.add(g);
    const b = { n, set, g, cup, x: 0, z: 0, slot: -1, wob: 0, ph: 0, sound: null };
    for (const m of [stand, cup]) { m.userData.bell = bells.length; pieces.push(m); }
    bells.push(b); return b;
  }
  for (let n = 0; n < N; n++) makeBell(n, 'control');
  for (let n = 0; n < N; n++) makeBell(n, 'working');
  const slotX = i => X0 + i * CELL;
  const set = (b, x, z) => { b.x = x; b.z = z; b.g.position.set(x, b.slot >= 0 || b.set === 'control' ? TOPB : 0, z); };
  const control = n => bells[n], working = () => bells.filter(b => b.set === 'working');
  // ---- the mallet and the damper, on the table at the right ------------------------------------------------------------
  const mallet = new THREE.Group(); { const h = mesh(new THREE.CylinderGeometry(cm(0.35), cm(0.35), cm(24), 8).rotateZ(Math.PI / 2), wood); h.position.x = -cm(12); const head = mesh(new THREE.SphereGeometry(cm(1.3), 14, 10), wood); mallet.add(h, head); } group.add(mallet);
  const damper = new THREE.Group(); { const h = mesh(new THREE.CylinderGeometry(cm(0.35), cm(0.35), cm(22), 8).rotateZ(Math.PI / 2), wood); h.position.x = -cm(11); const felt = mesh(rbox(cm(1.2), cm(1.6), cm(5), 0.004), paintMat('#2a2624', 0.95)); damper.add(h, felt); } group.add(damper);
  const REST = { m: new THREE.Vector3(2.2, cm(1.3), 0.5), d: new THREE.Vector3(2.2, cm(0.8), 0.68) };
  mallet.position.copy(REST.m); damper.position.copy(REST.d);
  async function strike(b, damp) {
    const tool = damp ? damper : mallet, rest = damp ? REST.d : REST.m;
    const at = new THREE.Vector3(b.g.position.x + cm(6.2), b.g.position.y + cm(11.5), b.g.position.z + cm(1));
    await api.tween(tool, at, 0.16, { lift: 0.04 });
    if (damp) { b.sound?.damp(); b.sound = null; b.wob = 0; }
    else { b.sound?.damp(); b.sound = api.sound?.bell?.(FREQ(b.n), { pan: Math.max(-0.8, Math.min(0.8, b.x / 2)) }) ?? null; b.wob = 1; b.ph = 0; api.emit('strike', W, { n: b.n, set: b.set }); }
    api.tween(tool, rest, 0.3, { lift: 0.04 });
  }
  function arrange(mode) {
    for (const b of bells) { b.slot = b.set === 'working' ? b.n : -1; set(b, slotX(b.n), b.set === 'control' ? BACK : FRONT); }
    if (mode === 'mixed') mix();
  }
  // the eight working bells of the tones off the board and mixed on the table, here and there in front of it
  function mix(seed = Date.now() % 997) {
    const r = rnd(seed), tones = working().filter(b => !SHARP[b.n]), xs = [];
    for (let i = 0; i < tones.length; i++) { let x; for (let k = 0; k < 200; k++) { x = -2.1 + r() * 4.2; if (xs.every(o => Math.abs(o - x) > cm(10))) break; } xs.push(x); }
    tones.forEach((b, i) => { b.slot = -1; set(b, xs[i], 0.42 + (r() < 0.5 ? 0 : 0.16)); });
  }
  const slotted = i => bells.find(b => b.set === 'working' && b.slot === i);
  const W = {
    id: 'bells', name: 'the bells', the: 'the bells', kind: 'fixed', group, pieces, aimSize: 1.6, lookIn: -0.1, lookH: 0.0, lean: 0, seatBack: 3.3, eye: 4.6,
    keys: 'press on a bell to strike it, with Shift to damp it · carry a working bell to the board, opposite its pair · X mixes them',
    arrange,
    grabbable: m => bells[m.userData.bell]?.set === 'working',
    pick(m, h, e) { const b = bells[m.userData.bell]; if (!b || b.set !== 'working' || e?.shiftKey || e?.button === 2) return null; return b; },
    dragHeight: () => cm(4),
    lift(b) { b.slot = -1; b.sound?.damp(); b.sound = null; b.wob = 0; },
    move(b, p) { b.x = p.x; b.z = p.z; b.g.position.set(p.x, cm(4), p.z); },
    drop(b, p) {
      // opposite a bell of the board (on the plain board, in line with it), if that place is free: it is set there
      if (Math.abs(p.z - FRONT) < cm(9)) { const i = Math.round((p.x - X0) / CELL); if (i >= 0 && i < N && !slotted(i)) { b.slot = i; set(b, slotX(i), FRONT); api.sound?.knock?.(0.3, 0.3); return i === b.n ? 'paired' : 'placed'; } }
      // anywhere else on the table in front, clear of the others
      b.slot = -1; let x = Math.max(-2.3, Math.min(2.3, p.x)), z = Math.max(0.25, Math.min(0.75, p.z));
      for (let it = 0; it < 20; it++) { const o = working().find(o => o !== b && o.slot < 0 && Math.hypot(o.x - x, o.z - z) < cm(9)); if (!o) break; x += (x >= o.x ? 1 : -1) * cm(9.5); }
      set(b, x, z); api.sound?.knock?.(0.3, 0.3); return 'table';
    },
    tap(b, h, e) { const m = h?.object; const bb = b ?? (m ? bells[m.userData.bell] : null); if (bb) strike(bb, !!(e?.shift || e?.shiftKey || e?.button === 2)); },
    key(e) { if (e.code === 'KeyX' && !e.repeat) { mix(); api.sound?.knock?.(0.3, 0.3); return true; } return false; },
    hint: () => '',
    done: () => bells.filter(b => b.set === 'working' && !SHARP[b.n]).every(b => b.slot === b.n),
    pairs: () => [0, 2, 4, 5, 7, 9, 11, 12].map(i => { const b = slotted(i); return b ? (b.n === i ? 'same' : 'other') : 'empty'; }),
    facts() { const p = W.pairs(); const f = []; if (W.done()) f.push('paired'); else if (p.includes('other')) f.push('mismatch'); return f; },
    save: () => bells.filter(b => b.set === 'working').map(b => [b.slot, +b.x.toFixed(4), +b.z.toFixed(4)]),
    restore(s) { working().forEach((b, i) => { const [slot, x, z] = s[i]; b.slot = slot; set(b, x, z); }); },
    update(t, dt) { for (const b of bells) if (b.wob > 0.001) { b.ph += dt * 26; b.wob *= Math.exp(-dt * 1.6); b.cup.rotation.z = Math.sin(b.ph) * 0.02 * b.wob; } else if (b.cup.rotation.z) b.cup.rotation.z = 0; },
    bells, strike, mix, slotX, NOTES, FREQ,
  };
  arrange('home');
  return W;
}
