// What display.js only marked: the beads, and the things that are painted. Made once the scene exists (room.js's
// b.later), in the room's plan frame (ctx.frame: x = X, y = h, z = -Y).
//
//   the beads at rest       one InstancedMesh: every bead of the bead cabinet's chains and the bead stair (some 3,500),
//                           a 20-sided bead each, one draw call
//   squares and cubes       blocks of beads, each a box whose faces carry a painted grid of beads, all in one mesh
//   lettering and pictures  the sandpaper numerals and letters, the Seguin boards, the hundred board, the two globes,
//                           the puzzle maps, the botany leaf, and Raphael's tondo: canvases on planes
//
// The globes and maps are drawn from the land of the house's antique globe (site/assets/tex/globe_antique.jpg), sea
// and land told apart by their colour; the continents in the Montessori colours (Africa green, Europe red, Asia yellow,
// North America orange, South America pink, Australia brown, Antarctica white).

import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { chalkTools } from 'shared/boards.js';
import { BEADS, BLOCKS, SIGNS, GLOBES, MAPS, LEAVES, SEG, HUNDRED, TONDO, cm } from './display.js';

export const FONT = { cursive: '"Schoolhand", "Pacifico", cursive', numerals: '600 1px Fraunces, Georgia, serif' };
let fontLoad = null;
export function loadSchoolhand() {
  return (fontLoad ??= (async () => { try { const f = new FontFace('Schoolhand', 'url(../engine/assets/fonts/pacifico-400.woff2)'); await f.load(); document.fonts.add(f); } catch (e) { console.warn('schoolhand', e); } })());
}
const canvasTex = (w, h, draw, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = o.aniso ?? 4; return t; };
// a flat painted card lying on (or standing against) something, in a display frame f at local (x, y, z): w across, h deep
function card(ctx, f, x, y, z, w, h, tex, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.85, transparent: !!o.alpha, alphaTest: o.alpha ? 0.5 : 0 }));
  const [X, Y] = f.map(x, y), yaw = Math.atan2(f.dir[0], f.dir[1]);      // the frame's +y in the plan
  m.position.set(X, f.h + z, -Y);
  if (o.upright) m.rotation.set(0, -yaw + Math.PI, 0, 'YXZ'); else m.rotation.set(-Math.PI / 2, 0, -yaw + Math.PI, 'YXZ');
  m.receiveShadow = true; ctx.frame.add(m); return m;
}

export async function paintRoom(ctx) {
  await loadSchoolhand();
  beads(ctx); blocks(ctx);
  for (const s of SIGNS) sign(ctx, s);
  for (const s of SEG) seguin(ctx, s);
  for (const h of HUNDRED) hundredBoard(ctx, h);
  for (const l of LEAVES) card(ctx, l.f, l.x, l.y, l.z, cm(15), cm(15), canvasTex(256, 256, (g, W) => { g.fillStyle = '#3d7a46'; g.fillRect(0, 0, W, W); g.fillStyle = '#2f6a3a'; g.beginPath(); g.ellipse(W / 2, W / 2, W * 0.18, W * 0.38, 0.3, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#d8c59a'; g.lineWidth = 6; g.stroke(); }));
  tondo(ctx);
  const land = await landMask();
  for (const g of GLOBES) globe(ctx, g, land);
  for (const m of MAPS) puzzleMap(ctx, m, land);
  ctx.shadowsDirty?.();
}

// ---- beads -------------------------------------------------------------------------------------------------------------
export function beadGeometry(r, detail = 0) { const g = mergeVertices(new THREE.IcosahedronGeometry(r, detail).deleteAttribute('uv').deleteAttribute('normal')); g.computeVertexNormals(); return g; }
let beadMat = null;
export const beadMaterial = () => (beadMat ??= new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.32, metalness: 0.05, envMapIntensity: 1.2 }));
function beads(ctx) {
  if (!BEADS.length) return;
  const m = new THREE.InstancedMesh(beadGeometry(BEADS[0][4]), beadMaterial(), BEADS.length), M = new THREE.Matrix4(), c = new THREE.Color();
  BEADS.forEach(([X, Y, h, col], i) => { m.setMatrixAt(i, M.makeTranslation(X, h, -Y)); m.setColorAt(i, c.set(col)); });
  m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); m.name = 'beads at rest';
  ctx.frame.add(m);
}
// A block of beads: nx by ny bars (and nz layers), its faces painted with the beads' rounds. One mesh for them all.
export function beadGridTexture() {
  return canvasTex(64, 64, (g, W) => {
    g.fillStyle = '#5a4a38'; g.fillRect(0, 0, W, W);
    const gr = g.createRadialGradient(W * 0.38, W * 0.36, W * 0.04, W / 2, W / 2, W * 0.48); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#e2e2e2'); gr.addColorStop(1, '#8c8c8c');
    g.fillStyle = gr; g.beginPath(); g.arc(W / 2, W / 2, W * 0.46, 0, Math.PI * 2); g.fill();
  });
}
export function beadBlockGeometry(nx, ny, nz, colour) {
  const p = cm(0.82), g = new THREE.BoxGeometry(nx * p, nz * p, ny * p), uv = g.attributes.uv, n = g.attributes.normal, col = new Float32Array(uv.count * 3), c = new THREE.Color(colour);
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), [u, v] = ax > 0.5 ? [ny, nz] : ay > 0.5 ? [nx, ny] : [nx, nz];
    uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
let blockMat = null;
export function beadBlockMaterial() { if (blockMat) return blockMat; const t = beadGridTexture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return (blockMat = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.35, metalness: 0.05 })); }
function blocks(ctx) {
  if (!BLOCKS.length) return;
  const gs = BLOCKS.map(b => { const g = beadBlockGeometry(b.nx, b.ny, b.nz, b.colour); g.rotateY((b.q % 2) * Math.PI / 2); g.translate(b.X, b.h + b.nz * cm(0.82) / 2, -b.Y); return g; });
  const m = new THREE.Mesh(mergeGeometries(gs), beadBlockMaterial()); m.receiveShadow = true; m.name = 'bead blocks'; ctx.frame.add(m);
}

// ---- lettering ----------------------------------------------------------------------------------------------------------------
// The sandpaper numerals and letters: the figure cut from fine sandpaper, glued on a board (numerals green, consonants
// pink, vowels blue). The blackboard: clean, a little chalk dust from the last wiping.
function sign(ctx, s) {
  if (s.kind === 'numeral' || s.kind === 'sandletter') {
    const ground = s.kind === 'numeral' ? '#3d8a4e' : s.ch.match(/[aeiou]/) ? '#2d5ca8' : '#ea7880';
    const t = canvasTex(256, 352, (g, W, H) => {
      g.fillStyle = ground; g.fillRect(0, 0, W, H);
      g.fillStyle = '#cdb994'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = s.kind === 'numeral' ? `600 ${H * 0.72}px Fraunces, Georgia, serif` : `${H * 0.58}px ${FONT.cursive}`;
      g.fillText(s.ch, W / 2, s.kind === 'numeral' ? H * 0.78 : H * 0.62);
      // the sandpaper's grain
      const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 2] > 110 && Math.abs(d[i] - 205) < 30) { const k = (Math.random() - 0.5) * 40; d[i] += k; d[i + 1] += k; d[i + 2] += k; } g.putImageData(id, 0, 0);
    });
    card(ctx, s.f, s.x, s.y, s.z, s.w * 0.96, s.h * 0.96, t, { rough: 0.95 });
  } else if (s.kind === 'drawing') {      // a sheet of paper with a leaf on it, outlined and half coloured
    const t = canvasTex(384, 288, (g, W, H) => {
      g.fillStyle = '#f5f0e4'; g.fillRect(0, 0, W, H); const leaf = () => { g.beginPath(); g.moveTo(70, 200); g.bezierCurveTo(90, 90, 210, 50, 320, 70); g.bezierCurveTo(290, 170, 190, 235, 70, 200); g.closePath(); };
      g.save(); leaf(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 74; i++) { const x = 60 + i * 2.1 + Math.sin(i * 7) * 4; g.strokeStyle = ['#5f8f4a', '#76a257', '#4f7f45'][i % 3]; g.globalAlpha = 0.5; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 250 + Math.sin(i * 3) * 5); g.lineTo(x + 62 + Math.sin(i * 5) * 8, 40); g.stroke(); } g.restore();
      g.strokeStyle = '#3f5f3a'; g.lineWidth = 2.6; leaf(); g.stroke(); g.beginPath(); g.moveTo(40, 226); g.quadraticCurveTo(150, 150, 320, 70); g.stroke(); g.lineWidth = 1.5; for (const k of [0.3, 0.45, 0.6, 0.75]) { const x = 40 + 280 * k, y = 226 - 156 * k - 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26 + s * 6, y - 8 + s * 26); g.stroke(); } }
    });
    card(ctx, s.f, s.x, s.y, s.z, s.w, s.h, t, { rough: 0.95 });
  } else if (s.kind === 'blackboard') {
    const t = canvasTex(1176, 768, (g, W, H) => { g.fillStyle = '#262b29'; g.fillRect(0, 0, W, H); g.globalAlpha = 0.05; for (let i = 0; i < 18; i++) { g.fillStyle = '#e8e4da'; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, 60 + Math.random() * 80, 14 + Math.random() * 10, Math.random() * 0.3, 0, Math.PI * 2); g.fill(); }  g.globalAlpha = 1; onTheBoard(g, W, H); });
    card(ctx, s.f, s.x, s.y, s.z, s.w, s.h, t, { upright: true, rough: 0.9 });
  }
}
// On the blackboard: a row of letters between ruled lines, a word made of them, and a leaf with the names of its parts.
// (In inches on the slate: chalkTools, boards.js.)
function onTheBoard(g, W, H) {
  const w = 58.8, h = 38.4; g.save(); g.scale(W / w, H / h); const c = chalkTools(g, w, h, { seed: 9, hand: 'neat' }), { pink, blue, green } = c.col, soft = { col: blue, lw: 0.12 };
  for (const y of [9.5, 15.5, 25, 31]) c.line(3, y, 30, y, soft);
  [['a', 5], ['e', 10.5], ['f', 15.5], ['l', 20.5], ['o', 25.5]].forEach(([ch, x]) => c.text(ch, x, 15, 7.6, { f: FONT.cursive, w: 400, ...('aeo'.includes(ch) ? { col: pink } : {}), a: 'center' }));
  c.text('leaf', 16, 30.5, 8.4, { f: FONT.cursive, w: 400, a: 'center' });
  // the leaf, its stalk down to the left
  const side = s => [[38, 27], [38.4 + s * 3, 22.5 - s], [43 + s * 5.2, 15 + s * 3.4], [48 + s * 2.6, 8.4 + s * 1.8], [51.5, 5]];
  c.curve([...side(-1), ...side(1).reverse()], { fill: green, lw: 0.26, close: true }); c.curve([[34.6, 32], [36.4, 29.6], [38, 27], [43.6, 17], [51.5, 5]], { lw: 0.3 });
  for (const [x, y] of [[40.4, 22.8], [42.8, 18.6], [45.3, 14.4], [47.8, 10.5]]) for (const s of [-1, 1]) c.curve([[x, y], [x + 1 + s * 1.3, y - 1.6 + s * 0.7], [x + 1.6 + s * 2.6, y - 3 + s * 1.9]], { lw: 0.14 });
  for (const [t, x, y, a, b] of [['tip', 54, 9.5, 52, 6], ['edge', 52.6, 21, 50, 17.2], ['vein', 48, 28, 44.8, 20], ['stalk', 39.5, 35, 36.2, 31]]) { c.text(t, x, y, 3.6, { a: 'center' }); c.line(x - (t === 'stalk' ? 2.8 : 0), y - (t === 'stalk' ? 1 : 2.6), a, b, { lw: 0.12 }); }
  g.restore();
}
// The Seguin boards: the teens (a 10 printed on each of nine panels, and number tiles 1-9 to slide over the 0) or the
// tens (10 to 90). Shown standing, the tiles in their box.
function seguin(ctx, s) {
  const t = canvasTex(256, 420, (g, W, H) => {
    g.fillStyle = '#e6c99a'; g.fillRect(0, 0, W, H);
    g.font = `600 ${H * 0.13}px Fraunces, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 5; i++) { const y = H - (i + 0.5) * (H / 5.2) - 6; g.fillStyle = '#f7f3ea'; g.fillRect(W * 0.1, y - H * 0.075, W * 0.8, H * 0.15); g.fillStyle = '#28333f'; g.fillText(s.tens ? String((i + 1) * 10) : '10', W / 2, y + 2); }
  });
  card(ctx, s.f, s.x, s.y, s.z + cm(22), cm(24), cm(44), t, { upright: true });
}
function hundredBoard(ctx, h) {
  const t = canvasTex(512, 512, (g, W) => {
    g.fillStyle = '#e6c99a'; g.fillRect(0, 0, W, W); g.strokeStyle = '#a8865a'; g.lineWidth = 2;
    for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(W * 0.06 + i * W * 0.088, W * 0.06); g.lineTo(W * 0.06 + i * W * 0.088, W * 0.94); g.stroke(); g.beginPath(); g.moveTo(W * 0.06, W * 0.06 + i * W * 0.088); g.lineTo(W * 0.94, W * 0.06 + i * W * 0.088); g.stroke(); }
    g.font = `600 ${W * 0.045}px Fraunces, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2b2b';
    for (let n = 1; n <= 37; n++) { const r = Math.floor((n - 1) / 10), c = (n - 1) % 10; g.fillStyle = '#fbf8f1'; g.fillRect(W * 0.06 + c * W * 0.088 + 3, W * 0.06 + r * W * 0.088 + 3, W * 0.088 - 6, W * 0.088 - 6); g.fillStyle = '#2b2b2b'; g.fillText(String(n), W * 0.06 + (c + 0.5) * W * 0.088, W * 0.06 + (r + 0.55) * W * 0.088); }
  });
  card(ctx, h.f, h.x, h.y, h.z, cm(45), cm(45), t);
}

// ---- Raphael's tondo, in a round gilt frame -----------------------------------------------------------------------------
function tondo(ctx) {
  const T = TONDO, R = T.r, g = new THREE.Group();
  g.position.set(T.X - 0.05, T.h, -T.Y); g.rotation.y = -Math.PI / 2;      // on the right-hand wall (X 38), facing -X
  // (the scan is the round painting on a square of grey: it is drawn into a round, the rest left clear)
  const c = document.createElement('canvas'); c.width = c.height = 1024; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const img = new Image(); img.onload = () => { const g2 = c.getContext('2d'); g2.save(); g2.beginPath(); g2.arc(512, 512, 506, 0, Math.PI * 2); g2.clip(); g2.drawImage(img, -18, -18, 1060, 1060); g2.restore(); tex.needsUpdate = true; }; img.src = '../site/assets/art/raphael_madonna_della_seggiola.jpg';
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.9, R * 1.9), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, alphaTest: 0.5, color: 0xffffff }));
  pic.position.z = 0.085; g.add(pic);
  const gilt = new THREE.MeshStandardMaterial({ color: 0xb88f45, roughness: 0.35, metalness: 0.9 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.985, R * 0.075, 14, 72), gilt); ring.position.z = 0.08; g.add(ring);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.04, R * 1.04, 0.06, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6d5428, roughness: 0.5, metalness: 0.6 })); back.position.z = 0.03; g.add(back);
  g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  ctx.frame.add(g);
  const p = ctx.toWorld(T.X - 0.1, T.Y, T.h);
  ctx.interact.push({ x: p.x, y: p.y, z: p.z, reach: 9, size: 1.2, label: () => 'about this picture', act: () => ctx.flash('Madonna della Seggiola · Raphael, 1513–14. Montessori chose it as the emblem of the Children’s Houses.', 7000) });
}

// ---- the land, from the antique globe; the continents by where they are ---------------------------------------------------
async function landMask() {
  const img = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = '../site/assets/tex/globe_antique.jpg'; });
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  if (!img) return { W, H, at: () => 0 };
  g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2]; m[i] = r > gg + 6 || (r > 200 && gg > 190) ? 1 : 0; }
  // (the parallels and the coastline's ink are thin: a pixel of sea between land on both sides is land)
  return { W, H, m, at: (lon, lat) => { const x = Math.floor(((lon + 180) / 360) * W) % W, y = Math.min(H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * H))); return m[y * W + x]; } };
}
export const CONTINENT = { africa: '#3d8a4e', europe: '#c8322b', asia: '#f0c52c', namerica: '#e48a2a', samerica: '#ec8fa8', australia: '#7a4d2f', antarctica: '#f4f1ea' };
export function continentOf(lon, lat) {
  if (lat < -60) return 'antarctica';
  if (lon < -25 && lon > -170) return lat > 12 || (lat > 7 && lon < -77) ? 'namerica' : 'samerica';
  if (lon <= -170 || lon > 165) return lat < -10 ? 'australia' : lat > 50 ? 'asia' : 'australia';
  if (lat < -10 && lon > 110) return 'australia';
  if (lon > 110 && lat < 0 && lat > -12 && lon > 130) return 'australia';
  if (lon >= -25 && lon < 60) { if (lat > 36 && (lon < 28 || (lat > 41 && lon < 45))) return lon > 40 && lat < 47 ? 'asia' : 'europe'; if (lat > 30 && lon > 34) return 'asia'; if (lat > 12 && lon > 37) return 'asia'; return 'africa'; }
  if (lat > 52 && lon < 60) return 'europe';
  return 'asia';
}
function globe(ctx, G, land) {
  const W = 512, H = 256;
  const tex = canvasTex(W, H, (g) => {
    const im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const lon = (x / W) * 360 - 180, lat = 90 - (y / H) * 180, on = land.at(lon, lat), i = (y * W + x) * 4;
      let c;
      if (G.kind === 'sand') c = on ? [205 + Math.random() * 30 - 15, 185 + Math.random() * 30 - 15, 150 + Math.random() * 30 - 15] : [70, 130, 190];
      else c = on ? new THREE.Color(CONTINENT[continentOf(lon, lat)]).toArray().map(v => v * 255) : [86, 146, 200];
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(G.r, 40, 26), new THREE.MeshStandardMaterial({ map: tex, roughness: G.kind === 'sand' ? 0.8 : 0.45 }));
  const [X, Y] = G.f.map(G.x, G.y); m.position.set(X, G.f.h + G.z, -Y); m.rotation.set(0.41, 1.1 + G.x, 0); m.castShadow = true; m.receiveShadow = true;
  ctx.frame.add(m);
  // the axle and the meridian ring
  const arc = new THREE.Mesh(new THREE.TorusGeometry(G.r + 0.012, 0.006, 6, 48, Math.PI), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.4, metalness: 0.8 }));
  arc.position.copy(m.position); arc.rotation.set(0, Math.atan2(G.f.dir[0], G.f.dir[1]) + Math.PI / 2, 0.41 + Math.PI / 2); ctx.frame.add(arc);
}
// The puzzle maps: the world in two hemispheres; Europe, its countries each a colour (pieces as the map's own, approximate:
// here each piece is the land nearest one capital)
function puzzleMap(ctx, M, land) {
  const W = 512, H = Math.round(512 * M.h / M.w);
  const tex = canvasTex(W, H, g => {
    g.fillStyle = '#e8c99a'; g.fillRect(0, 0, W, H);
    const im = g.getImageData(0, 0, W, H), d = im.data;
    const put = (x, y, c) => { const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; };
    if (M.kind === 'world') {
      const R = Math.min(W / 4.3, H / 2.2);
      for (const [cx, lon0] of [[W * 0.27, -90], [W * 0.73, 70]]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = (x - cx) / R, v = (H / 2 - y) / R, rr = u * u + v * v; if (rr > 1) continue;
        const lat = Math.asin(v) * 180 / Math.PI, lon = lon0 + Math.atan2(u, Math.sqrt(1 - rr)) * 180 / Math.PI;
        put(x, y, land.at(lon, lat) ? new THREE.Color(CONTINENT[continentOf(lon, lat)]).toArray().map(c => c * 255) : [93, 150, 203]);
      }
    } else {
      const CAP = [[2.35, 48.85, '#c8322b'], [-3.7, 40.4, '#f0c52c'], [-9.1, 38.7, '#3d8a4e'], [12.5, 41.9, '#3d8a4e'], [13.4, 52.5, '#e48a2a'], [21.0, 52.2, '#ec8fa8'], [30.5, 50.45, '#f0c52c'], [18.1, 59.3, '#2d5ca8'], [10.75, 59.9, '#ec8fa8'], [24.9, 60.2, '#f2ede3'], [-0.1, 51.5, '#7a3c8f'], [-6.3, 53.35, '#3d8a4e'], [16.4, 48.2, '#c8322b'], [7.45, 46.95, '#7a3c8f'], [23.7, 37.98, '#2d5ca8'], [26.1, 44.4, '#e48a2a'], [19.05, 47.5, '#3d8a4e'], [14.4, 50.1, '#2d5ca8'], [20.5, 44.8, '#ec8fa8'], [23.3, 42.7, '#7a3c8f'], [37.6, 55.75, '#3d8a4e'], [4.35, 50.85, '#f0c52c'], [4.9, 52.4, '#e48a2a'], [12.55, 55.7, '#7a4d2f'], [28.0, 53.9, '#7a4d2f'], [32.85, 39.9, '#7a4d2f'], [-21.9, 64.1, '#e48a2a']];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const lon = -25 + (x / W) * 70, lat = 72 - (y / H) * 38; if (!land.at(lon, lat)) { put(x, y, [93, 150, 203]); continue; }
        let best = CAP[0], bd = 1e9; for (const c of CAP) { const dd = (c[0] - lon) ** 2 * Math.cos(lat * Math.PI / 180) ** 2 + (c[1] - lat) ** 2; if (dd < bd) { bd = dd; best = c; } }
        put(x, y, new THREE.Color(best[2]).toArray().map(c => c * 255));
      }
    }
    g.putImageData(im, 0, 0);
  });
  card(ctx, M.f, M.x, M.y, M.z, M.w, M.h, tex);
}
