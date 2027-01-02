// The large moveable alphabet: cursive letters cut out, the consonants pink and the vowels blue, each in its own
// compartment of a long box (Nienhuis 0059A4; the box of compartments, Nienhuis's Large Movable Alphabet Box). With it a
// child who cannot yet write builds words, as they sound: she says the word slowly to herself, hears its first sound,
// finds that letter, lays it down, and goes on. Montessori's own alphabet of 1912 was the other way round in colour
// ("the consonants in blue enamel, the vowels in red", Method p. 261); today's is as here.
//
// It is worked on a rug. Type, and the letter is taken from its compartment and laid at the end of the line you are
// building; the space bar leaves a gap; Enter begins a line below; Backspace takes the last letter back to its place.
// Or press on a compartment to take a letter, and carry letters about the rug by hand; set one down on the box and it
// goes home. Tab puts the whole alphabet away. Nothing is spelled for you and nothing is marked: it is read back exactly
// as it was laid, if the guide comes by.
//
// Local coordinates: the rug's surface at y = 0, x to the worker's right, +z toward the worker.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cm, beech, mesh, paintMat, rbox } from './parts.js';
import { loadSchoolhand, FONT } from '../paint.js';

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const VOWEL = c => 'aeiou'.includes(c);
export function make(api) {
  const group = new THREE.Group(), wood = beech();
  // ---- the box: two halves of compartments, open, its lid leaning behind -------------------------------------------
  const COLS = 7, ROWS = 4, CW = cm(9.2), CD = cm(8.6), BW = COLS * CW + cm(2), BD = ROWS * CD + cm(2), BH = cm(4.5), BZ = -0.78;
  const box = new THREE.Group(); box.position.set(-0.35, 0, BZ); group.add(box);
  { const base = mesh(rbox(BW, cm(1), BD, 0.004), wood); base.position.y = cm(0.5); box.add(base);
    for (let i = 0; i <= COLS; i++) { const p = mesh(new THREE.BoxGeometry(cm(0.6), BH, BD), wood); p.position.set(-BW / 2 + cm(1) + i * CW, BH / 2, 0); box.add(p); }
    for (let j = 0; j <= ROWS; j++) { const p = mesh(new THREE.BoxGeometry(BW, BH, cm(0.6)), wood); p.position.set(0, BH / 2, -BD / 2 + cm(1) + j * CD); box.add(p); }
    const lid = mesh(rbox(BW, cm(1), BD, 0.004), wood); lid.position.set(0, BD / 2 * 0.95, -BD / 2 - cm(2)); lid.rotation.x = -1.35; box.add(lid);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(BW, BD).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = BH * 0.6; hit.userData.box = true; box.add(hit); }
  const cellOf = ch => { const i = LETTERS.indexOf(ch); return { c: i % COLS, r: Math.floor(i / COLS) }; };
  const cellPos = ch => { const { c, r } = cellOf(ch); return new THREE.Vector3(box.position.x - BW / 2 + cm(1) + (c + 0.5) * CW, cm(1.2), BZ - BD / 2 + cm(1) + (r + 0.5) * CD); };
  // ---- the letters: one sheet of glyphs, two colours, each letter a cut-out lying flat --------------------------------
  const G = 96, sheet = document.createElement('canvas'); sheet.width = G * 8; sheet.height = G * 4;
  const advance = {};
  const tex = new THREE.CanvasTexture(sheet); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const drawSheet = () => {
    const g = sheet.getContext('2d'); g.clearRect(0, 0, sheet.width, sheet.height); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${G * 0.62}px ${FONT.cursive}`;
    [...LETTERS].forEach((ch, i) => { g.fillText(ch, (i % 8 + 0.5) * G, Math.floor(i / 8) * G + G * 0.68); advance[ch] = Math.min(1, g.measureText(ch).width / G + 0.08); });
    tex.needsUpdate = true;
  };
  drawSheet(); loadSchoolhand().then(drawSheet);
  const L = cm(9);      // the side of one letter's square: a tall letter is about 7 cm
  const mats = { pink: new THREE.MeshStandardMaterial({ color: new THREE.Color('#ea7aa0').multiplyScalar(0.85), map: tex, alphaTest: 0.5, roughness: 0.55, side: THREE.DoubleSide }), blue: new THREE.MeshStandardMaterial({ color: new THREE.Color('#2a9bd6').multiplyScalar(0.85), map: tex, alphaTest: 0.5, roughness: 0.55, side: THREE.DoubleSide }) };
  const shade = new THREE.MeshBasicMaterial({ color: 0x000000, map: tex, alphaTest: 0.5, transparent: true, opacity: 0.35, depthWrite: false });
  const geoFor = ch => { const i = LETTERS.indexOf(ch), g = new THREE.PlaneGeometry(L, L).rotateX(-Math.PI / 2), uv = g.attributes.uv, u0 = (i % 8) / 8, v0 = 1 - (Math.floor(i / 8) + 1) / 4; for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) / 8, v0 + uv.getY(k) / 4); return g; };
  const geos = Object.fromEntries([...LETTERS].map(ch => [ch, geoFor(ch)]));
  const letters = [], pieces = [];
  for (const ch of LETTERS) for (let k = 0; k < (VOWEL(ch) ? 6 : 4); k++) {
    const m = new THREE.Mesh(geos[ch], VOWEL(ch) ? mats.blue : mats.pink); m.receiveShadow = true; m.userData.letter = letters.length;
    const s = new THREE.Mesh(geos[ch], shade); s.position.set(0.004, -0.0035, 0.004); s.renderOrder = 1; m.add(s);
    group.add(m); pieces.push(m);
    letters.push({ ch, k, m, out: false, x: 0, z: 0 });
  }
  // the little box of objects to spell: a cup, a jug, a pot and a pen
  { const o = new THREE.Group(), tray = mesh(rbox(cm(22), cm(3), cm(14), 0.003), wood); tray.position.y = cm(1.5); o.add(tray);
    const cup = mesh(new THREE.LatheGeometry([[0, 0], [cm(1.2), 0], [cm(1.6), cm(2.4)], [cm(1.5), cm(2.4)], [cm(1.1), cm(0.3)], [0, cm(0.3)]].map(([r, y]) => new THREE.Vector2(r, y)), 16), paintMat('#f2efe8', 0.3)); cup.position.set(-cm(6.5), cm(3), 0);
    const jug = mesh(new THREE.LatheGeometry([[0, 0], [cm(1.3), 0], [cm(1.5), cm(1.6)], [cm(0.9), cm(3)], [cm(1.1), cm(3.4)], [0, cm(3.3)]].map(([r, y]) => new THREE.Vector2(r, y)), 16), paintMat('#3f6fa8', 0.35)); jug.position.set(-cm(2), cm(3), 0);
    const pot = mesh(new THREE.LatheGeometry([[0, 0], [cm(1.4), 0], [cm(1.7), cm(1.2)], [cm(1.5), cm(2.2)], [cm(0.5), cm(2.6)], [cm(0.3), cm(3)], [0, cm(3)]].map(([r, y]) => new THREE.Vector2(r, y)), 16), paintMat('#b8755a', 0.7)); pot.position.set(cm(2.5), cm(3), 0);
    const pen = mesh(new THREE.CylinderGeometry(cm(0.4), cm(0.4), cm(11), 8).rotateZ(Math.PI / 2), paintMat('#2b2a28', 0.3)); pen.position.set(cm(2), cm(3.5), cm(4)); pen.rotation.y = 0.4;
    o.add(cup, jug, pot, pen); o.position.set(box.position.x + BW / 2 + 0.38, 0, BZ + 0.1); group.add(o); }
  // The letters at home in the box are drawn together, two meshes (the pink and the blue), not a hundred: a letter has a
  // mesh of its own only while it is out of the box or on its way.
  const heap = { pink: new THREE.Mesh(new THREE.BufferGeometry(), mats.pink), blue: new THREE.Mesh(new THREE.BufferGeometry(), mats.blue) };
  for (const m of Object.values(heap)) { m.receiveShadow = true; m.userData.noShadow = true; group.add(m); }
  let heapDirty = true, moving = 0;
  function rebuildHeap() {
    heapDirty = false;
    for (const col of ['pink', 'blue']) {
      const gs = letters.filter(l => !l.out && !l.flying && (VOWEL(l.ch) ? 'blue' : 'pink') === col).map(l => { const g = geos[l.ch].clone(); g.applyMatrix4(new THREE.Matrix4().compose(home(l), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (l.k - 1.5) * 0.08, 0)), new THREE.Vector3(1, 1, 1))); return g; });
      heap[col].geometry.dispose(); heap[col].geometry = gs.length ? mergeGeometries(gs) : new THREE.BufferGeometry();
    }
    for (const l of letters) l.m.visible = l.out || !!l.flying;
  }
  // where a letter is: in its compartment, a little heap; or out on the rug
  const home = l => { const p = cellPos(l.ch); p.x += (l.k % 2) * cm(1.2) - cm(0.6); p.z += (l.k % 3) * cm(0.8) - cm(0.8); p.y += l.k * cm(0.35); return p; };
  const showHome = (l, now) => { const p = home(l); l.out = false; l.m.rotation.set(0, (l.k - 1.5) * 0.08, 0); heapDirty = true; if (now) { l.m.position.copy(p); l.flying = false; } else { l.flying = true; l.m.visible = true; api.tween(l.m, p, 0.35, { lift: 0.06 }).then(() => { l.flying = false; heapDirty = true; }); } };
  const showOut = (l, x, z, now) => { if (!l.out) { l.m.position.copy(home(l)); } l.out = true; l.x = x; l.z = z; l.m.visible = true; heapDirty = true; const p = new THREE.Vector3(x, 0.004, z); l.m.rotation.set(0, 0, 0); if (now) l.m.position.copy(p); else api.tween(l.m, p, 0.4, { lift: 0.08 }); };
  // the line being built
  const LINE0 = { x: -1.5, z: -0.12 }, GAP = cm(3.5), LINEH = cm(11);
  let caret = { x: LINE0.x, z: LINE0.z }, laid = [];
  function take(ch) {
    const l = letters.find(o => o.ch === ch && !o.out); if (!l) return null;
    showOut(l, caret.x + (advance[ch] ?? 0.6) * L / 2, caret.z); caret.x += (advance[ch] ?? 0.6) * L; laid.push(l); api.sound?.knock?.(0.05, 0.15); return l;
  }
  function back() { const l = laid.pop(); if (!l) return; showHome(l); caret.x = l.x - (advance[l.ch] ?? 0.6) * L / 2; caret.z = l.z; }
  // the words as they lie: letters in rows, gaps between words
  function words() {
    const out = letters.filter(l => l.out).sort((a, b) => (Math.abs(a.z - b.z) > LINEH * 0.5 ? a.z - b.z : a.x - b.x));
    const lines = []; for (const l of out) { const last = lines.at(-1); if (last && Math.abs(last.at(-1).z - l.z) < LINEH * 0.5) last.push(l); else lines.push([l]); }
    const ws = []; for (const ln of lines) { let w = ln[0].ch; for (let i = 1; i < ln.length; i++) { if (ln[i].x - ln[i - 1].x > ((advance[ln[i].ch] ?? 0.6) + (advance[ln[i - 1].ch] ?? 0.6)) * L / 2 + cm(1.8)) { ws.push(w); w = ''; } w += ln[i].ch; } ws.push(w); }
    return ws.filter(Boolean);
  }
  const W = {
    id: 'alphabet', name: 'the moveable alphabet', the: 'the moveable alphabet', kind: 'rug', size: [3.6, 2.4], aimSize: 1.2, group, pieces, typing: true,
    keys: 'type to lay letters out · Space a gap · Enter a new line · Backspace takes the last back · carry letters by hand', lookIn: 0.25, lookH: 0, lean: 0.12,
    arrange(mode) { for (const l of letters) showHome(l, true); caret = { ...LINE0 }; laid = []; },
    grabbable: () => true,
    pick(m) { const l = letters[m.userData.letter]; if (!l || !l.out) return null; laid = laid.filter(o => o !== l); return l; },
    dragHeight: () => 0.06,
    move(l, p) { l.m.position.set(p.x, 0.05, p.z); },
    drop(l, p) {
      if (Math.abs(p.x - box.position.x) < BW / 2 && Math.abs(p.z - BZ) < BD / 2) { showHome(l); return 'home'; }
      showOut(l, Math.max(-1.9, Math.min(1.9, p.x)), Math.max(-0.4, Math.min(1.2, p.z)), true); return 'laid';
    },
    tap(_, h) { const m = h?.object; if (!m?.userData.box) return; const lp = box.worldToLocal(h.point.clone()); const c = Math.floor((lp.x + BW / 2 - cm(1)) / CW), r = Math.floor((lp.z + BD / 2 - cm(1)) / CD), i = r * COLS + c; if (c >= 0 && c < COLS && r >= 0 && i < 26) take(LETTERS[i]); },
    key(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const ch = e.key?.length === 1 ? e.key.toLowerCase() : '';
      if (ch && LETTERS.includes(ch)) { take(ch); return true; }
      if (e.code === 'Space') { caret.x += GAP; return true; }
      if (e.code === 'Enter') { caret = { x: LINE0.x, z: caret.z + LINEH }; return true; }
      if (e.code === 'Backspace') { back(); return true; }
      return false;
    },
    hint: () => '',
    done: () => false,
    words,
    facts() { const w = words(); return w.length ? ['words'] : []; },
    save: () => ({ caret, out: letters.map((l, i) => (l.out ? [i, +l.x.toFixed(4), +l.z.toFixed(4)] : null)).filter(Boolean), laid: laid.map(l => letters.indexOf(l)) }),
    restore(s) { for (const l of letters) showHome(l, true); for (const [i, x, z] of s.out) if (letters[i]) showOut(letters[i], x, z, true); caret = s.caret; laid = (s.laid ?? []).map(i => letters[i]).filter(Boolean); },
    update() { if (heapDirty) rebuildHeap(); },
    take, letters, newLine() { caret = { x: LINE0.x, z: caret.z + LINEH }; }, space() { caret.x += GAP; },
  };
  W.arrange('home');
  return W;
}
