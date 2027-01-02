// Tessa's body, from the robots' shared kit (shared/robokit: shells, a face screen that blinks and speaks, a ring of
// light underneath, two mitten hands): a tall, slim robot in a long smock, warm-coloured, a cloud of copper curls with a
// pencil stuck through them, round spectacles, a necklace of ten golden beads (a ten-bar), and a small notebook.
//
// Her smock is printed, as Ms Frizzle's dresses are, and like hers it changes: it shows whichever material you last
// worked with (setPattern): pink cubes for the tower, beech cylinders, the binomial's red, blue and black, golden beads,
// keys and bells, pink and blue cursive letters; and, before you have worked with anything, the bead stair.
//
// Feet; she faces +z in her own frame; y = 0 is the floor under her.

import * as THREE from 'three';
import { useThree, paint, xform as T, merge, solid, mesh, sph, cyl } from 'shared/robokit/parts.js';
import { makeShell } from 'shared/robokit/shell.js';
import { makeFace } from 'shared/robokit/face.js';
import { loadSchoolhand, FONT } from '../paint.js';

const HOVER = 0.75;      // the hem of her smock above the floor (she floats; the ring of light is under it)
export function buildGuide() {
  useThree(THREE);
  const root = new THREE.Group(), bob = new THREE.Group(); root.add(bob); bob.position.y = HOVER;
  // ---- the smock: turned, long, a little A-line, its own printed cloth ---------------------------------------------
  const prof = [[0.0, 0.0], [0.62, 0.0], [0.64, 0.06], [0.6, 0.5], [0.53, 1.2], [0.46, 1.9], [0.43, 2.3], [0.44, 2.6], [0.4, 2.9], [0.28, 3.05], [0.12, 3.12], [0.0, 3.13]];
  const smockGeo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40);
  const cloth = document.createElement('canvas'); cloth.width = 512; cloth.height = 512;
  const clothTex = new THREE.CanvasTexture(cloth); clothTex.colorSpace = THREE.SRGBColorSpace; clothTex.wrapS = clothTex.wrapT = THREE.RepeatWrapping; clothTex.repeat.set(4, 3); clothTex.anisotropy = 4;
  const smock = new THREE.Mesh(smockGeo, new THREE.MeshStandardMaterial({ map: clothTex, roughness: 0.82, envMapIntensity: 0.4 }));
  smock.castShadow = true; smock.receiveShadow = true; bob.add(smock);
  // ---- the head and the rest, vertex-coloured on the kit's one material ----------------------------------------------
  const parts = [], R = 0.4, SH = makeShell(R, R * 1.08, R * 0.98), HEAD_Y = 3.55;
  const SKIN = '#f0dcc2', COPPER = '#b8532c', COLLAR = '#f6efe2', GOLD = '#d9a02e';
  parts.push(T(paint(SH.body(26, 18), SKIN), { p: [0, HEAD_Y, 0] }));
  // a white collar where the smock meets the neck
  parts.push(T(paint(new THREE.TorusGeometry(0.2, 0.05, 8, 28), COLLAR), { p: [0, 3.1, 0], r: [Math.PI / 2, 0, 0] }));
  parts.push(T(paint(cyl(0.12, 0.15, 0.25, 16), SKIN), { p: [0, 3.2, 0] }));
  // the curls: a soft cloud of copper over the top and the back of the head
  const rr = mulberry(11);
  for (let i = 0; i < 46; i++) {
    const a = rr() * Math.PI * 2, up = 0.15 + rr() * 0.95, back = Math.cos(a) < 0.2 || up > 0.7;
    if (!back) continue;
    const ph = Math.acos(Math.min(1, up)), p = SH.polar ? SH.polar(ph, a + Math.PI, 0.02) : [Math.sin(ph) * Math.sin(a) * R, Math.cos(ph) * R, Math.sin(ph) * Math.cos(a) * R];
    parts.push(T(paint(sph(0.075 + rr() * 0.05, 10, 8), rr() < 0.5 ? COPPER : '#a8481f'), { p: [p[0], HEAD_Y + p[1], p[2]] }));
  }
  // a pencil, through the curls
  parts.push(T(paint(cyl(0.018, 0.018, 0.5, 6), '#e0b23a'), { p: [0.08, HEAD_Y + 0.38, -0.2], r: [0.5, 0, 1.15] }));
  parts.push(T(paint(new THREE.ConeGeometry(0.018, 0.05, 6), '#e9d2a8'), { p: [0.31, HEAD_Y + 0.5, -0.12], r: [0.5, 0, 1.15 - Math.PI / 2 + Math.PI] }));
  // the necklace: a ten-bar of golden beads, hung across the front of the smock
  for (let i = 0; i < 10; i++) { const t = (i - 4.5) / 4.5, x = t * 0.24, y = 2.82 - (1 - t * t) * 0.1; parts.push(T(paint(sph(0.032, 10, 8), GOLD), { p: [x, y, 0.36 + (1 - t * t) * 0.02] })); }
  // the face: a rounded screen in a soft bezel, round spectacles drawn on it
  const face = makeFace({ eye: '#ffe0b8', gap: 44, eyeW: 30, eyeH: 38, specs: 'rgba(255,224,184,.7)', blush: 'rgba(255,140,120,.35)', bg: '#140d0f' });
  { const sc = SH.screen(-0.02, 0.2, 0.86, { seg: 36, rings: 4 }); sc.face.translate(0, HEAD_Y, 0); sc.bezel.translate(0, HEAD_Y, 0); parts.push(paint(sc.bezel, '#3a2a26')); face.mesh = mesh(sc.face, face.mat); }
  // the ring of light under her hem
  const ring = new THREE.Mesh(T(new THREE.TorusGeometry(0.36, 0.03, 8, 36), { r: [Math.PI / 2, 0, 0] }), new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false, transparent: true, opacity: 0.8 }));
  ring.position.y = -0.12; bob.add(ring);
  const body = mesh(merge(parts)); bob.add(body, face.mesh);
  // ---- hands, and what is in them ------------------------------------------------------------------------------------
  const handGeo = paint(T(sph(0.11, 12, 9), { s: [1, 0.85, 1.15] }), SKIN);
  const REST = { L: new THREE.Vector3(-0.55, 1.75, 0.22), R: new THREE.Vector3(0.55, 1.75, 0.22) };
  const hands = ['L', 'R'].map(k => { const h = new THREE.Group(); h.position.copy(REST[k]); h.add(mesh(handGeo)); bob.add(h); return h; });
  // the notebook (in her left hand while she observes), the watering can (only on her rounds)
  const notebook = new THREE.Group();
  { const cover = mesh(paint(new THREE.BoxGeometry(0.34, 0.03, 0.46), '#7a2f36')), pages = mesh(paint(new THREE.BoxGeometry(0.31, 0.025, 0.43), '#f3ecdc')); pages.position.y = 0.02; notebook.add(cover, pages); notebook.rotation.set(-0.9, 0.2, 0); notebook.position.set(0.12, 0.05, 0.12); hands[0].add(notebook); }
  const can = new THREE.Group();
  { const b = mesh(paint(cyl(0.16, 0.18, 0.32, 16), '#6f8a6a')); b.position.y = -0.1; const sp = mesh(paint(cyl(0.02, 0.03, 0.4, 6), '#6f8a6a')); sp.position.set(0, -0.02, 0.28); sp.rotation.x = 1.0; const hd = mesh(paint(new THREE.TorusGeometry(0.12, 0.02, 6, 16, Math.PI), '#6f8a6a')); hd.position.y = 0.08; can.add(b, sp, hd); can.visible = false; hands[1].add(can); }
  root.traverse(o => { if (o.isMesh) { o.castShadow = o !== ring; o.receiveShadow = true; } });

  // ---- the printed smock --------------------------------------------------------------------------------------------
  let pattern = '';
  function setPattern(kind = 'stair') {
    if (kind === pattern) return; pattern = kind;
    const g = cloth.getContext('2d'), W = 512;
    const ground = { tower: '#2f5d62', cylinders: '#8a3f2e', binomial: '#efe4cc', golden: '#283f63', bells: '#d9a441', alphabet: '#f1e5cf', stair: '#5e2a42' }[kind] ?? '#5e2a42';
    g.fillStyle = ground; g.fillRect(0, 0, W, W);
    const r = mulberry(kind.length * 31 + 7);
    const motifs = 12;
    for (let i = 0; i < motifs; i++) {
      const x = ((i % 4) + 0.5 + (Math.floor(i / 4) % 2) * 0.5) * (W / 4) % W, y = (Math.floor(i / 4) + 0.5) * (W / 3), rot = (r() - 0.5) * 0.6;
      g.save(); g.translate(x, y); g.rotate(rot);
      if (kind === 'tower') { let yy = 40; for (let k = 10; k >= 1; k--) { const s = 2 + k * 2.6; g.fillStyle = '#ee8e98'; g.fillRect(-s / 2, yy - s, s, s); g.strokeStyle = 'rgba(90,30,40,.55)'; g.lineWidth = 1.2; g.strokeRect(-s / 2, yy - s, s, s); yy -= s; } }
      else if (kind === 'cylinders') { for (let k = 0; k < 5; k++) { const d = 6 + k * 6; g.fillStyle = '#e9cf9e'; g.beginPath(); g.ellipse(-48 + k * 22, 10, d / 2, d / 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a6825a'; g.beginPath(); g.arc(-48 + k * 22, 10 - d / 5, 2.5, 0, 7); g.fill(); } }
      else if (kind === 'binomial') { const a = 34, b = 24; g.fillStyle = '#c8322b'; g.fillRect(-a, -a, a, a); g.fillStyle = '#1d1c1b'; g.fillRect(0, -a, b, a); g.fillRect(-a, 0, a, b); g.fillStyle = '#2d5ca8'; g.fillRect(0, 0, b, b); }
      else if (kind === 'golden') { g.fillStyle = '#e4ad3a'; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(-40 + k * 9, -20, 4, 0, 7); g.fill(); } for (let a = 0; a < 5; a++) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-20 + k * 9, 0 + a * 9, 4, 0, 7); g.fill(); } }
      else if (kind === 'bells') { for (let k = 0; k < 7; k++) { g.fillStyle = [0, 1, 0, 1, 0, 0, 1][k] ? '#1d1b19' : '#f6f2ea'; g.fillRect(-50 + k * 14, -30, 12, 34); } g.fillStyle = '#d7d2c6'; g.beginPath(); g.ellipse(0, 26, 18, 10, 0, Math.PI, 0); g.fill(); g.fillRect(-2, 26, 4, 18); }
      else if (kind === 'alphabet') { g.font = `56px ${FONT.cursive}`; g.textAlign = 'center'; const ch = 'abcdefghijklmnopqrstuvwxyz'[Math.floor(r() * 26)]; g.fillStyle = 'aeiou'.includes(ch) ? '#2a9bd6' : '#e57aa0'; g.fillText(ch, 0, 18); }
      else { const C = ['#c8322b', '#3d8f48', '#ec8fa8', '#f0c52c', '#7cc3e6', '#7a3c8f', '#f2efe8', '#6b4128', '#24387a']; for (let n = 1; n <= 9; n++) { g.fillStyle = C[n - 1]; for (let k = 0; k < n; k++) { g.beginPath(); g.arc(-40 + k * 8.5, -40 + n * 9, 3.6, 0, 7); g.fill(); } } }
      g.restore();
    }
    clothTex.needsUpdate = true;
  }
  loadSchoolhand().then(() => { const p = pattern; pattern = ''; setPattern(p || 'stair'); });
  setPattern('stair');
  return { root, bob, smock, body, face, ring, hands, REST, notebook, can, setPattern, get pattern() { return pattern; }, HEAD_Y, top: HOVER + HEAD_Y + 0.55, R: 0.75 };
}
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
