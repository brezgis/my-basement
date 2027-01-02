// The golden beads: the decimal system in the hand. Units (one bead), ten-bars (ten on a wire), hundred-squares (ten bars
// wired side by side) and thousand-cubes (ten squares), in glass beads of honey gold (Nienhuis 0083GC); and the large
// number cards, units and thousands in green, tens in blue, hundreds in red (the photograph on the reference board).
// It is worked at a table, as in the bank game: a number is laid out in its cards, superimposed (here 2,345: the 2000
// card, the 300 over it, the 40 over that, the 5 on top; this bank keeps three thousand-cubes, so the thousands go to three); the worker fetches from the bank, onto a tray, the quantity
// the cards say.
//
// Its control is the counting: C lays it out to be checked, the cards drawn apart over four columns and what is on the
// tray set out under them (the thousand-cubes under the thousands card, and so on), where any difference is plain to
// see; C again puts the cards together. Nothing says whether it is right. N lays out another number.
//
// Local coordinates: the table top at y = 0, x to the worker's right, +z toward the worker.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cm, beech, mesh, paintMat, rbox } from './parts.js';
import { beadGeometry, beadBlockGeometry, beadBlockMaterial } from '../paint.js';

const GOLD = '#d9a02e', P = cm(0.82), R = cm(0.38);
const CARD = { 0: '#3d8a4e', 1: '#2d5ca8', 2: '#c8322b', 3: '#3d8a4e' };      // units, tens, hundreds, thousands
export function make(api) {
  const group = new THREE.Group(), wood = beech(), goldMat = paintMat('#f0b43a', 0.25, 0.1);
  goldMat.color.set(GOLD).multiplyScalar(1.05);
  const blockMat = beadBlockMaterial();
  // ---- the trays: the bank behind, the worker's own in front ---------------------------------------------------------
  const tray = (w, d) => { const g = new THREE.Group(); const b = mesh(rbox(w, 0.025, d, 0.006), wood); b.position.y = 0.0125; g.add(b); for (const [x, z, ww, dd] of [[0, -d / 2, w, 0.03], [0, d / 2, w, 0.03], [-w / 2, 0, 0.03, d], [w / 2, 0, 0.03, d]]) { const r = mesh(rbox(ww, 0.06, dd, 0.006), wood); r.position.set(x, 0.03, z); g.add(r); } return g; };
  const BANK = { x: 0.0, z: -0.55, w: 1.78, d: 0.62 }, MINE = { x: -0.32, z: 0.4, w: 1.0, d: 0.62 };
  const bankT = tray(BANK.w, BANK.d); bankT.position.set(BANK.x, 0, BANK.z); group.add(bankT);
  const mineT = tray(MINE.w, MINE.d); mineT.position.set(MINE.x, 0, MINE.z); group.add(mineT);
  // a little dish for the units in the bank
  { const d = mesh(new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.11, 0.03], [0.1, 0.031], [0, 0.005]].map(([r, y]) => new THREE.Vector2(r, y)), 20), wood); d.position.set(BANK.x + 0.66, 0.025, BANK.z); group.add(d); }
  // ---- the beads ----------------------------------------------------------------------------------------------------
  const unitGeo = beadGeometry(R, 1);
  const barGeo = mergeGeometries(Array.from({ length: 10 }, (_, i) => beadGeometry(R, 1).translate((i - 4.5) * P, 0, 0)));
  const sq = beadBlockGeometry(10, 10, 1, GOLD), cube = beadBlockGeometry(10, 10, 10, GOLD);
  const items = [], pieces = [];
  const KINDS = [{ k: 3, geo: cube, mat: blockMat, h: 10 * P }, { k: 2, geo: sq, mat: blockMat, h: P }, { k: 1, geo: barGeo, mat: goldMat, h: 2 * R }, { k: 0, geo: unitGeo, mat: goldMat, h: 2 * R }];
  for (const K of KINDS) for (let n = 0; n < (K.k === 3 ? 3 : 9); n++) {
    const m = mesh(K.geo, K.mat); m.userData.item = items.length; group.add(m); pieces.push(m);
    items.push({ k: K.k, n, m, h: K.h, where: 'bank' });
  }
  // where an item stands: in the bank by its kind and number; on the tray in its column (thousands on the left); or, laid
  // out to be checked, under its card
  // the bank, left to right: three thousand-cubes, the hundred-squares in a pile with the units' dish before them, the ten-bars
  const bankPos = it => {
    if (it.k === 3) return new THREE.Vector3(-0.7 + it.n * 0.29, 0.03 + it.h / 2, BANK.z);
    if (it.k === 2) return new THREE.Vector3(0.22, 0.03 + P / 2 + it.n * (P + 0.002), BANK.z - 0.1);
    if (it.k === 1) return new THREE.Vector3(0.47 + it.n * 0.03, 0.03 + R, BANK.z);
    return new THREE.Vector3(0.22 + (it.n ? Math.cos(it.n * 2.4) * 0.045 : 0), 0.03 + R + (it.n > 6 ? 1.6 * R : 0), BANK.z + 0.2 + (it.n ? Math.sin(it.n * 2.4) * 0.045 : 0));
  };
  const COLX = k => MINE.x - MINE.w / 2 + 0.17 + (3 - k) * 0.25;
  const mineIndex = it => items.filter(o => o.k === it.k && o.where === 'mine').indexOf(it);
  // laid out to be checked: under its card, the cards set apart in a row across the table
  const cardX = k => { let x = -0.85; for (let j = 3; j > k; j--) x += CW * (j + 1) + 0.03; return x + CW * (k + 1) / 2; };
  const minePos = it => {
    const i = mineIndex(it);
    if (spread) {
      const x = cardX(it.k);
      if (it.k === 3) return new THREE.Vector3(x - 0.15 + i * 0.29, it.h / 2, 0.38);
      if (it.k === 2) return new THREE.Vector3(x, P / 2 + i * (P + 0.002), 0.38);
      if (it.k === 1) return new THREE.Vector3(x - 0.11 + i * 0.03, R, 0.38);
      return new THREE.Vector3(x - 0.04 + (i % 3) * 0.04, R, 0.28 + Math.floor(i / 3) * 0.04);
    }
    const x = COLX(it.k);
    if (it.k === 3) return new THREE.Vector3(x, 0.025 + it.h / 2 + (i % 2) * (it.h + 0.003), MINE.z + (i < 2 ? -0.15 : 0.15));
    if (it.k === 2) return new THREE.Vector3(x, 0.025 + P / 2 + i * (P + 0.002), MINE.z - 0.15);
    if (it.k === 1) return new THREE.Vector3(x - 0.11 + i * 0.03, 0.025 + R, MINE.z);
    return new THREE.Vector3(x - 0.04 + (i % 3) * 0.04, 0.025 + R, MINE.z - 0.15 + Math.floor(i / 3) * 0.04);
  };
  const rotFor = it => (it.k === 1 ? new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)) : new THREE.Quaternion());
  // ---- the large number cards ----------------------------------------------------------------------------------------
  const CW = cm(5), CH = cm(7.5);
  const cardTex = (k, d) => { const c = document.createElement('canvas'), w = 64 * (k + 1), h = 96; c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8cdb8'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); g.fillStyle = CARD[k]; g.font = '600 64px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const s = String(d) + '0'.repeat(k); [...s].forEach((ch, i) => g.fillText(ch, 32 + i * 64, 76)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const cards = [0, 1, 2, 3].map(k => { const m = new THREE.Mesh(new THREE.BoxGeometry(CW * (k + 1), 0.004, CH), [0, 0, new THREE.MeshStandardMaterial({ roughness: 0.7 }), 0, 0, 0].map(x => x || paintMat('#efe9dc', 0.8))); m.castShadow = false; m.receiveShadow = true; m.userData.card = k; group.add(m); pieces.push(m); return { k, m, d: 0 }; });
  let digits = [3, 4, 5, 2], spread = false;      // units, tens, hundreds, thousands: 2,345
  const CARDS = { x: 0.68, z: 0.42 };
  function layCards() {
    for (const c of cards) {
      c.m.visible = digits[c.k] > 0;
      if (c.m.visible) { c.m.material[2].map?.dispose?.(); c.m.material[2].map = cardTex(c.k, digits[c.k]); c.m.material[2].needsUpdate = true; }
      // superimposed: right edges together, the thousands card at the bottom
      const y = spread ? 0.003 : 0.003 + (3 - c.k) * 0.0045, to = spread ? new THREE.Vector3(cardX(c.k), y, -0.12) : new THREE.Vector3(CARDS.x + CW / 2 - CW * (c.k + 1) / 2, y, CARDS.z);
      api.tween(c.m, to, 0.4);
    }
  }
  function show(it, now) { const p = it.where === 'bank' ? bankPos(it) : minePos(it), q = rotFor(it); if (now) { it.m.position.copy(p); it.m.quaternion.copy(q); } else api.tween(it.m, p, 0.45, { lift: 0.1, quat: q }); }
  function relayout(now) { for (const it of items) show(it, now); }
  function newNumber(r = Math.random) { digits = [0, 1, 2, 3].map(k => (k === 3 ? 1 + Math.floor(r() * 3) : r() < 0.15 ? 0 : 1 + Math.floor(r() * 9))); if (digits.every(d => !d)) digits[0] = 7; spread = false; layCards(); }
  const count = k => items.filter(it => it.k === k && it.where === 'mine').length;
  const W = {
    id: 'golden', name: 'the golden beads', the: 'the golden beads', kind: 'table', size: [1.9, 1.9], aimSize: 1.2, group, pieces,
    keys: 'press on beads in the bank to take them to your tray, on the tray to put them back · C sets it out to check · N another number', lookIn: 0.0, lookH: 0.0, lean: 0.15,
    arrange(mode) { for (const it of items) it.where = 'bank'; spread = false; if (mode === 'out') newNumber(); else layCards(); relayout(true); },
    pick: () => null, grabbable: m => m.userData.item !== undefined || m.userData.card !== undefined,
    tap(_, h) {
      const m = h?.object; if (!m) return;
      if (m.userData.card !== undefined) { spread = !spread; layCards(); relayout(); api.sound?.knock?.(0.1, 0.2); return; }
      const it = items[m.userData.item]; if (!it) return;
      it.where = it.where === 'bank' ? 'mine' : 'bank'; relayout(); api.sound?.knock?.(it.k / 4, 0.25);
      if (spread) { spread = false; layCards(); }
    },
    key(e) {
      if (e.code === 'KeyC' && !e.repeat) { spread = !spread; layCards(); relayout(); return true; }
      if (e.code === 'KeyN' && !e.repeat) { for (const it of items) it.where = 'bank'; newNumber(); relayout(); return true; }
      return false;
    },
    hint: () => '',
    done: () => [0, 1, 2, 3].every(k => count(k) === digits[k]),
    number: () => digits[3] * 1000 + digits[2] * 100 + digits[1] * 10 + digits[0],
    counts: () => [0, 1, 2, 3].map(count),
    facts() { const f = []; if (W.done()) f.push('composed'); else if (items.some(it => it.where === 'mine')) f.push('not yet'); if (spread) f.push('laid out'); return f; },
    save: () => ({ digits, spread, mine: items.filter(it => it.where === 'mine').map(it => items.indexOf(it)) }),
    restore(s) { digits = s.digits; spread = s.spread; for (const it of items) it.where = 'bank'; for (const i of s.mine) if (items[i]) items[i].where = 'mine'; layCards(); relayout(true); },
    items, cards, setNumber(n) { digits = [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100) % 10, Math.min(3, Math.floor(n / 1000) % 10)]; spread = false; layCards(); },
    tapItem(k) { const it = items.find(o => o.k === k && o.where === 'bank'); if (it) { it.where = 'mine'; relayout(); api.sound?.knock?.(k / 4, 0.25); } return it; },
  };
  layCards(); relayout(true);
  return W;
}
