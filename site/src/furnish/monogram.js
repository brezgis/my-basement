// monogram.js: the house's A, in the bath-house's own tile.
//
// At Anna's House an A is set in a round of glazed tile in the brick of the front walk. Down here it is made of what the
// pools are made of: small square tesserae in the basin's celadon, the border's deep sea-green and a line of ochre.
//   layMonogram   the A in a round of tesserae, laid flat: on the bed of the warm pool and of the edge pool (seen
//                 through the water), and set into the paving at the head of the warm pool's steps
//   layFrieze     the pool room's high frieze: a running band in which the A is the unit (upright ones joined foot to
//                 foot, so that the spaces between them are the same letter upside down)
//   layLife       a few odd tiles in a floor or a wall: a glider, or the pulsar (the one that looks like a flower), from
//                 Conway's game, in the border's blue-green. Small: found, not shown.
//   layStars      the lookout's floor: the sky round the pole in tesserae, and the moon's phases round it
// Everything is laid a hair proud of its ground with a polygon offset (coplanar sheets flicker).
import * as THREE from 'three';

const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const CELADON = [143, 189, 180], DEEP = [38, 92, 86], OCHRE = [196, 150, 62], CREAM = [232, 223, 204], GROUT = '#3b4a47';
const shade = (rgb, k) => `rgb(${rgb.map(v => Math.round(Math.max(0, Math.min(255, v * k)))).join(',')})`;

// The letter: a Roman A drawn as three strokes (a hairline up, a stem down, a bar), with small flat serifs.
function letterA(g, cx, cy, h) {
  const w = h * 0.86, top = cy - h / 2, bot = cy + h / 2, thin = h * 0.075, thick = h * 0.17, ser = h * 0.05;
  g.beginPath();
  g.moveTo(cx - thin * 0.2, top); g.lineTo(cx + thick * 0.55, top);                                    // the apex, a little flat
  g.lineTo(cx + w / 2, bot - ser); g.lineTo(cx + w / 2 + ser * 1.4, bot - ser); g.lineTo(cx + w / 2 + ser * 1.4, bot); g.lineTo(cx + w / 2 - thick - ser * 1.8, bot); g.lineTo(cx + w / 2 - thick - ser * 1.8, bot - ser); g.lineTo(cx + w / 2 - thick, bot - ser);      // the stem and its foot
  g.lineTo(cx + thick * 0.05, top + h * 0.3);                                                          // up the inside of the stem
  g.lineTo(cx - w / 2 + thin + ser * 0.4, bot - ser); g.lineTo(cx - w / 2 + thin + ser * 1.6, bot - ser); g.lineTo(cx - w / 2 + thin + ser * 1.6, bot); g.lineTo(cx - w / 2 - ser * 1.4, bot); g.lineTo(cx - w / 2 - ser * 1.4, bot - ser); g.lineTo(cx - w / 2, bot - ser);      // the hairline's foot
  g.closePath(); g.fill();
  const yb = cy + h * 0.2, k = y => (y - top) / (bot - ser - top);                                     // the bar, from stroke to stroke
  g.fillRect(cx - (w / 2) * k(yb) + thin * 0.3, yb - h * 0.035, w * k(yb) - thick * 0.9, h * 0.07);
}

// A round of tesserae, N px across, n tiles across; outside the round it is clear.
export function drawMonogram(N = 1024, n = 64, seed = 71) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = rng(seed);
  const m = document.createElement('canvas'); m.width = m.height = N; const mg = m.getContext('2d', { willReadFrequently: true });
  mg.fillStyle = '#000'; mg.fillRect(0, 0, N, N); mg.fillStyle = '#fff'; letterA(mg, N / 2, N / 2 + N * 0.01, N * 0.5);
  const M = mg.getImageData(0, 0, N, N).data, inA = (x, y) => x >= 0 && y >= 0 && x < N && y < N && M[((y | 0) * N + (x | 0)) * 4] > 127;
  const s = N / n, R = N / 2 - 2;
  g.clearRect(0, 0, N, N); g.fillStyle = GROUT; g.beginPath(); g.arc(N / 2, N / 2, R, 0, 7); g.fill();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (i + 0.5) * s, y = (j + 0.5) * s, d = Math.hypot(x - N / 2, y - N / 2) / R;
    if (d > 0.985) continue;
    let near = false; for (const [a, b] of [[s, 0], [-s, 0], [0, s], [0, -s], [s, s], [-s, -s], [s, -s], [-s, s]]) near ||= inA(x + a, y + b);
    const col = inA(x, y) ? shade(DEEP, 0.82 + r() * 0.36) : near ? shade(CREAM, 0.9 + r() * 0.14)
      : d > 0.93 ? shade(DEEP, 0.85 + r() * 0.3) : d > 0.875 ? shade(OCHRE, 0.88 + r() * 0.22) : d > 0.82 ? shade(DEEP, 0.85 + r() * 0.3)
      : shade(CELADON, 0.9 + r() * 0.16 + (r() < 0.06 ? 0.1 : 0));
    const gap = s * 0.09, jx = (r() - 0.5) * s * 0.06, jy = (r() - 0.5) * s * 0.06;
    g.fillStyle = col; g.fillRect(i * s + gap + jx, j * s + gap + jy, s - gap * 2, s - gap * 2);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(i * s + gap + jx, j * s + gap + jy, s - gap * 2, (s - gap * 2) * 0.3);      // the glaze, catching the light
  }
  return c;
}

const tex = (canvas, repeat) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(repeat, 1); } return t; };
const tileMat = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.32, metalness: 0, envMapIntensity: 0.5, transparent: !!o.clear, alphaTest: o.clear ? 0.5 : 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
// a rectangle in the world: centre c, half-vectors u (the picture's right) and v (the picture's top)
const quad = (c, u, v) => { const g = new THREE.BufferGeometry(), P = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...P(-1, -1), ...P(1, -1), ...P(1, 1), ...P(-1, 1)], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
const add = (ctx, g, m, name) => { const mesh = new THREE.Mesh(g, m);      // (drawn from both sides: the caller's vectors may wind it either way)
  mesh.name = name; mesh.receiveShadow = true; m.side = THREE.DoubleSide; ctx.scene.add(mesh); return mesh; };

let roundTex = null;
// The round, at plan [X, Y], height h, `size` feet across; `top` is the plan direction [dX, dY] of the letter's head.
export function layMonogram(ctx, X, Y, h, size, top = [1, 0], name = 'monogram') {
  roundTex ??= tex(drawMonogram());
  const k = size / 2 / Math.hypot(top[0], top[1]), vX = top[0] * k, vY = top[1] * k;      // v (the head) in plan; u is v turned a quarter (the letter read from above)
  return add(ctx, quad([Y, h + 0.012, X], [-vX, 0, vY], [vY, 0, vX]), tileMat(roundTex, { clear: true }), name);      // (world x = plan Y, world z = plan X)
}

// The frieze: one period is an A and the gap after it (the same letter upside down), `ph` px high.
function drawFrieze(ph = 192) {
  const n = 12, s = ph / n, pw = s * 14, c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d'), r = rng(909);
  g.fillStyle = GROUT; g.fillRect(0, 0, pw, ph);
  for (let i = 0; i < 14; i++) for (let j = 0; j < n; j++) {
    // rows 0 and n-1: a line of ochre; between them a zigzag (up over seven tiles, down over seven) two tiles thick, and a bar across the upright A
    const edge = j === 0 || j === n - 1, t = i < 7 ? i : 13 - i, yz = 9.6 - t * 1.33, on = !edge && j >= 1.4 && Math.abs(j - yz) < 1.05, bar = !edge && j === 7 && t >= 3;
    const col = edge ? shade(OCHRE, 0.85 + r() * 0.25) : on || bar ? shade(CREAM, 0.88 + r() * 0.14) : shade(DEEP, 0.95 + r() * 0.4);
    const gap = s * 0.09; g.fillStyle = col; g.fillRect(i * s + gap, j * s + gap, s - gap * 2, s - gap * 2);
  }
  return c;
}
// A length of it on a wall: from plan [X0, Y0] to [X1, Y1] (along the wall's face, as seen left to right), bottom h, `tall` feet.
export function layFrieze(ctx, X0, Y0, X1, Y1, h, tall = 0.6) {
  const L = Math.hypot(X1 - X0, Y1 - Y0), period = tall * 14 / 12, t = tex(drawFrieze(), Math.max(1, Math.round(L / period)));
  return add(ctx, quad([(Y0 + Y1) / 2, h + tall / 2, (X0 + X1) / 2], [(Y1 - Y0) / 2, 0, (X1 - X0) / 2], [0, tall / 2, 0]), tileMat(t), 'A frieze');
}

// ---- mosaic from a cartoon -----------------------------------------------------------------------------------------
// As a mosaicist works: the design is painted first, flat (the cartoon), and then set in tesserae, each taking the
// colour under its middle. Here the tesserae lie in a square grid, or (polar: a part of the radius) in a grid at the
// centre and in concentric rings outside that, which is how a round emblem's borders are laid. Clear where the cartoon is.
function mosaic(cartoon, px, o = {}) {
  const W = cartoon.width, H = cartoon.height, src = cartoon.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(o.seed ?? 5), gap = px * 0.085;
  const at = (x, y) => { const i = ((y | 0) * W + (x | 0)) * 4; return x < 0 || y < 0 || x >= W || y >= H || src[i + 3] < 128 ? null : [src[i], src[i + 1], src[i + 2]]; };
  const tess = (x, y, rot, w, h) => { const col = at(x, y); if (!col) return; const k = 0.88 + r() * 0.24;
    g.save(); g.translate(x + (r() - 0.5) * px * 0.05, y + (r() - 0.5) * px * 0.05); g.rotate(rot + (r() - 0.5) * 0.05);
    g.fillStyle = GROUT; g.fillRect(-w / 2 - 0.5, -h / 2 - 0.5, w + 1, h + 1); g.fillStyle = shade(col, k); g.fillRect(-w / 2 + gap, -h / 2 + gap, w - 2 * gap, h - 2 * gap);
    g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(-w / 2 + gap, -h / 2 + gap, w - 2 * gap, (h - 2 * gap) * 0.3); g.restore(); };
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2, pol = o.polar ? o.polar * R : Infinity;
  for (let j = 0; j < H / px; j++) for (let i = 0; i < W / px; i++) { const x = (i + 0.5) * px, y = (j + 0.5) * px; if (Math.hypot(x - cx, y - cy) < pol - px * 0.35) tess(x, y, 0, px, px); }
  if (o.polar) for (let rad = pol + px * 0.5; rad < R; rad += px) { const m = Math.round(2 * Math.PI * rad / px), w = 2 * Math.PI * rad / m; for (let k = 0; k < m; k++) { const a = (k + (Math.round(rad / px) % 2) * 0.5) / m * Math.PI * 2; tess(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, a + Math.PI / 2, w, px); } }
  return c;
}
const rgb = c => `rgb(${c.join(',')})`, SAGE = [150, 185, 140], LEAF = [60, 120, 96], CHAR = [44, 52, 62], TERRA = [196, 120, 84], PALE = [196, 222, 212];
const ell = (g, x, y, rx, ry, rot, col) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fillStyle = rgb(col); g.fill(); };
const tri = (g, pts, col) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = rgb(col); g.fill(); };
// a leaf on a stem: from (x, y), pointing along angle a, length l
const leafAt = (g, x, y, a, l, col = LEAF, vein = SAGE) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); g.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); g.fillStyle = rgb(col); g.fill(); g.strokeStyle = rgb(vein); g.lineWidth = l * 0.07; g.beginPath(); g.moveTo(l * 0.1, 0); g.lineTo(l * 0.85, 0); g.stroke(); g.restore(); };
// The four creatures of the house's medallion (the front walk's round of tile: a moth, a bee, a starling, a kitten),
// drawn plainly enough to be set in tesserae. (x, y) is the middle, s a size in px.
const CREATURE = {
  starling(g, x, y, s) { tri(g, [[x - 0.7 * s, y + 0.05 * s], [x - 1.5 * s, y + 0.5 * s], [x - 0.6 * s, y + 0.4 * s]], CHAR); ell(g, x, y, 0.95 * s, 0.55 * s, -0.3, CHAR); ell(g, x - 0.12 * s, y + 0.06 * s, 0.6 * s, 0.3 * s, -0.12, [52, 84, 96]);
    ell(g, x + 0.72 * s, y - 0.5 * s, 0.34 * s, 0.32 * s, 0, CHAR); tri(g, [[x + 0.98 * s, y - 0.62 * s], [x + 1.55 * s, y - 0.42 * s], [x + 0.98 * s, y - 0.36 * s]], OCHRE); ell(g, x + 0.8 * s, y - 0.56 * s, 0.07 * s, 0.07 * s, 0, CREAM);
    for (const [dx, dy] of [[-0.3, -0.2], [0.1, -0.28], [0.35, 0.05], [-0.05, 0.25], [-0.5, 0.12], [0.5, -0.2], [0.2, 0.3], [-0.2, 0.02]]) ell(g, x + dx * s, y + dy * s, 0.055 * s, 0.055 * s, 0, CREAM);
    g.strokeStyle = rgb(OCHRE); g.lineWidth = 0.09 * s; for (const dx of [0.0, 0.3]) { g.beginPath(); g.moveTo(x + dx * s, y + 0.45 * s); g.lineTo(x + (dx + 0.05) * s, y + 0.95 * s); g.stroke(); } },
  bee(g, x, y, s) { for (const sx of [-1, 1]) { ell(g, x + sx * 0.15 * s, y - 0.62 * s, 0.62 * s, 0.32 * s, sx * 0.55 - 0.2, CREAM); ell(g, x + sx * 0.15 * s, y - 0.62 * s, 0.4 * s, 0.17 * s, sx * 0.55 - 0.2, PALE); }
    g.save(); g.beginPath(); g.ellipse(x - 0.35 * s, y, 0.75 * s, 0.48 * s, 0.12, 0, 7); g.clip(); g.fillStyle = rgb(OCHRE); g.fillRect(x - 1.3 * s, y - s, 2.6 * s, 2 * s); g.fillStyle = rgb(CHAR); for (const k of [-0.85, -0.42, 0.0]) g.fillRect(x + k * s, y - s, 0.2 * s, 2 * s); g.restore();
    ell(g, x + 0.5 * s, y - 0.08 * s, 0.36 * s, 0.34 * s, 0, CHAR); ell(g, x + 0.95 * s, y - 0.1 * s, 0.24 * s, 0.24 * s, 0, CHAR); ell(g, x + 1.02 * s, y - 0.16 * s, 0.06 * s, 0.06 * s, 0, CREAM);
    g.strokeStyle = rgb(CHAR); g.lineWidth = 0.06 * s; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + 1.05 * s, y - 0.28 * s); g.quadraticCurveTo(x + 1.3 * s, y - (0.6 + d * 0.12) * s, x + 1.5 * s, y - (0.5 + d * 0.15) * s); g.stroke(); } },
  moth(g, x, y, s) { for (const sx of [-1, 1]) { tri(g, [[x, y - 0.25 * s], [x + sx * 1.35 * s, y - 0.85 * s], [x + sx * 1.0 * s, y + 0.15 * s], [x, y + 0.1 * s]], SAGE); tri(g, [[x, y + 0.05 * s], [x + sx * 0.95 * s, y + 0.2 * s], [x + sx * 0.6 * s, y + 0.8 * s], [x + sx * 0.5 * s, y + 1.35 * s], [x + sx * 0.25 * s, y + 0.7 * s]], [176, 205, 160]);
      g.strokeStyle = rgb(TERRA); g.lineWidth = 0.1 * s; g.beginPath(); g.moveTo(x, y - 0.27 * s); g.lineTo(x + sx * 1.35 * s, y - 0.87 * s); g.stroke(); ell(g, x + sx * 0.7 * s, y - 0.32 * s, 0.14 * s, 0.14 * s, 0, OCHRE); ell(g, x + sx * 0.7 * s, y - 0.32 * s, 0.06 * s, 0.06 * s, 0, CHAR); ell(g, x + sx * 0.5 * s, y + 0.5 * s, 0.09 * s, 0.09 * s, 0, OCHRE);
      g.strokeStyle = rgb(CREAM); g.lineWidth = 0.06 * s; g.beginPath(); g.moveTo(x + sx * 0.06 * s, y - 0.5 * s); g.quadraticCurveTo(x + sx * 0.3 * s, y - 0.95 * s, x + sx * 0.55 * s, y - 0.9 * s); g.stroke(); }
    ell(g, x, y, 0.15 * s, 0.55 * s, 0, CREAM); },
  kitten(g, x, y, s) { const FUR = [214, 150, 96], DARK = [170, 104, 62];
    g.strokeStyle = rgb(FUR); g.lineWidth = 0.22 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 0.45 * s, y + 0.75 * s); g.quadraticCurveTo(x - 1.3 * s, y + 0.9 * s, x - 1.15 * s, y + 0.1 * s); g.stroke(); g.lineCap = 'butt';
    ell(g, x, y + 0.3 * s, 0.62 * s, 0.72 * s, 0, FUR); ell(g, x + 0.1 * s, y - 0.55 * s, 0.5 * s, 0.44 * s, 0, FUR);
    for (const sx of [-1, 1]) { tri(g, [[x + 0.1 * s + sx * 0.45 * s, y - 0.75 * s], [x + 0.1 * s + sx * 0.42 * s, y - 1.25 * s], [x + 0.1 * s + sx * 0.08 * s, y - 0.92 * s]], FUR); ell(g, x + 0.1 * s + sx * 0.2 * s, y - 0.58 * s, 0.065 * s, 0.085 * s, 0, CHAR); ell(g, x + sx * 0.25 * s, y + 0.95 * s, 0.2 * s, 0.12 * s, 0, CREAM); }
    ell(g, x + 0.1 * s, y - 0.42 * s, 0.06 * s, 0.045 * s, 0, TERRA); ell(g, x + 0.02 * s, y + 0.3 * s, 0.3 * s, 0.42 * s, 0, CREAM);
    g.strokeStyle = rgb(DARK); g.lineWidth = 0.08 * s; for (const k of [-0.1, 0.15, 0.4]) { g.beginPath(); g.moveTo(x - 0.6 * s, y + k * s); g.lineTo(x - 0.33 * s, y + (k + 0.06) * s); g.stroke(); } },
};

// The emblem on the warm pool's bed: a script A, written as with a pointed pen (hairline going up, swelling coming
// down), its three strokes ending in loops, and a vine growing out of two of them. Not in a round, not on a ground of
// its own: the letter and the leaves are set straight into the bed's tile, with a line of cream round the strokes so
// that they read through the water.
export function drawEmblem(N = 2048, n = 150) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), U = N * 0.345, C = N / 2, tile = N / n;
  const P = ([x, y]) => [C + x * U, C + y * U];
  const bez = (p0, p1, p2, p3, t) => { const m = 1 - t; return [m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]; };
  // a pen stroke along a chain of cubics [[p0, c1, c2, p1], ...]: thin going up or across, swelling going down
  const pts = segs => { const out = []; for (const sg of segs) for (let k = 0; k <= 60; k++) out.push(bez(...sg, k / 60)); return out; };
  const pen = (segs, col, thin, thick, grow = 0) => { const q = pts(segs); g.fillStyle = col;
    for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b2 = q[Math.min(q.length - 1, i + 1)], dx = b2[0] - a[0], dy = b2[1] - a[1], d = Math.hypot(dx, dy) || 1, down = Math.max(0, dy / d), ends = Math.min(1, i / 14, (q.length - 1 - i) / 14);
      const w = (thin + (thick - thin) * Math.pow(down, 1.6)) * (0.55 + 0.45 * ends) + grow, [x, y] = P(q[i]); g.beginPath(); g.arc(x, y, w * U / 2, 0, 7); g.fill(); } };
  // the three strokes (x right, y down; the letter about 2 units high)
  const UP = [[[-0.62, 0.86], [-1.02, 0.98], [-1.12, 0.5], [-0.78, 0.44]], [[-0.78, 0.44], [-0.48, 0.4], [-0.5, 0.74], [-0.3, 0.3]], [[-0.3, 0.3], [-0.12, -0.1], [0.06, -0.62], [0.2, -0.98]]];
  const DOWN = [[[0.2, -0.98], [0.24, -0.5], [0.34, 0.2], [0.46, 0.68]], [[0.46, 0.68], [0.54, 0.98], [0.86, 1.0], [0.98, 0.72]], [[0.98, 0.72], [1.04, 0.56], [0.9, 0.46], [0.8, 0.56]]];
  const BAR = [[[-0.98, 0.02], [-0.9, -0.22], [-0.6, -0.16], [-0.42, 0.06]], [[-0.42, 0.06], [-0.1, 0.42], [0.36, 0.3], [0.7, 0.02]], [[0.7, 0.02], [0.92, -0.16], [1.12, -0.12], [1.06, 0.06]], [[1.06, 0.06], [1.0, 0.2], [0.84, 0.12], [0.9, 0.0]]];
  // the vine: a tendril from the foot loop round under the letter, and one from the bar's end up and over it
  const V1 = [[[-0.92, 0.86], [-1.3, 1.1], [-0.7, 1.36], [-0.1, 1.22]], [[-0.1, 1.22], [0.4, 1.1], [0.9, 1.3], [1.24, 1.08]]];
  const V2 = [[[1.08, -0.02], [1.4, -0.3], [1.18, -0.86], [0.76, -1.02]], [[0.76, -1.02], [0.4, -1.16], [0.0, -1.3], [-0.42, -1.14]], [[-0.42, -1.14], [-0.74, -1.02], [-0.86, -0.72], [-0.66, -0.6]]];
  const DEEPc = rgb(DEEP), CR = rgb(CREAM), k1 = 2.3 * tile / U;                       // (the cream line: a little over two tesserae wide in all)
  const leaves = (segs, every, len, start = 0) => { const q = pts(segs); for (let i = 10 + start; i < q.length - 6; i += every) { const a = q[i - 2], b2 = q[i + 2], t = Math.atan2(b2[1] - a[1], b2[0] - a[0]), side = (Math.round(i / every) % 2 ? 1 : -1), [x, y] = P(q[i]);
    leafAt(g, x, y, t - side * 0.95, len * U, (Math.round(i / every) % 3) ? LEAF : [84, 150, 118]); if (Math.round(i / every) % 3 === 0) { g.beginPath(); g.arc(x + Math.cos(t + side * 1.3) * 0.07 * U, y + Math.sin(t + side * 1.3) * 0.07 * U, 0.028 * U, 0, 7); g.fillStyle = rgb(OCHRE); g.fill(); } } };
  // cream first, everywhere a little wider; then the vine; then the letter over it
  for (const sg of [V1, V2]) pen(sg, CR, 0.03, 0.03, k1 * 0.8);
  pen(UP, CR, 0.034, 0.06, k1); pen(BAR, CR, 0.034, 0.075, k1); pen(DOWN, CR, 0.04, 0.2, k1);
  for (const sg of [V1, V2]) pen(sg, rgb(LEAF), 0.03, 0.03);
  leaves(V1, 15, 0.2); leaves(V2, 16, 0.19, 4);
  pen(UP, DEEPc, 0.034, 0.06); pen(BAR, DEEPc, 0.034, 0.075); pen(DOWN, DEEPc, 0.04, 0.2);
  // a line of gold down the swell of the stem, and a drop of it in each loop
  { const q = pts([DOWN[0]]); g.strokeStyle = rgb(OCHRE); g.lineWidth = 1.15 * tile; g.beginPath(); for (let i = 14; i < q.length - 8; i++) { const [x, y] = P([q[i][0] - 0.035, q[i][1]]); i === 14 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    for (const d of [[-0.82, 0.68], [0.86, 0.74], [0.97, -0.02]]) { const [x, y] = P(d); g.beginPath(); g.arc(x, y, 0.036 * U, 0, 7); g.fillStyle = rgb(OCHRE); g.fill(); } }
  return mosaic(c, tile, { seed: 71 });
}
// A small round with one of the creatures in it, for paving
export function drawCreatureRound(kind, N = 1024, n = 52) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = N / 2;
  for (const [rad, col] of [[0.995, DEEP], [0.93, OCHRE], [0.885, DEEP], [0.84, PALE]]) { g.beginPath(); g.arc(R, R, rad * R, 0, 7); g.fillStyle = rgb(col); g.fill(); }
  CREATURE[kind](g, R - 0.04 * R, R + 0.08 * R, 0.36 * R);
  return mosaic(c, N / n, { polar: 0.84, seed: 19 });
}
// A panel for a wall: the vine running its length, and two of the creatures on it. `w` by `h` feet, tesserae `t` feet.
export function drawPanel(kinds, w, h, t = 0.055) {
  const px = 16, W = Math.round(w / t) * px, H = Math.round(h / t) * px, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), u = px / t, r = rng(kinds.join('').length * 7 + 3);
  g.fillStyle = rgb(DEEP); g.fillRect(0, 0, W, H); g.fillStyle = rgb(OCHRE); g.fillRect(px * 3, px * 3, W - px * 6, H - px * 6); g.fillStyle = rgb(PALE); g.fillRect(px * 4, px * 4, W - px * 8, H - px * 8);
  // the vine: one long stem in slow curves, side shoots, leaves, berries
  const y0 = H * 0.6, A = H * 0.12, K = Math.PI * 2 / (W * 0.4), stem = x => y0 + A * Math.sin(x * K + 0.6) + 0.04 * H * Math.sin(x * K * 2.3);
  g.strokeStyle = rgb(LEAF); g.lineWidth = 0.1 * u; g.beginPath(); for (let x = px * 5; x <= W - px * 5; x += 4) (x === px * 5 ? g.moveTo(x, stem(x)) : g.lineTo(x, stem(x))); g.stroke();
  for (let x = px * 8; x < W - px * 8; x += 0.36 * u) { const y = stem(x), sl = Math.atan2(stem(x + 4) - stem(x - 4), 8), side = (Math.round(x / (0.36 * u)) % 2 ? 1 : -1);
    leafAt(g, x, y, sl - side * 1.05, (0.5 + r() * 0.16) * u, r() < 0.5 ? LEAF : [84, 150, 118]);
    if (r() < 0.45) { const bx = x + Math.cos(sl + side * 1.2) * 0.22 * u, by = y + Math.sin(sl + side * 1.2) * 0.22 * u; ell(g, bx, by, 0.06 * u, 0.06 * u, 0, r() < 0.6 ? OCHRE : TERRA); } }
  // the creatures: the first on the stem (or under it), the second in the air
  const xa = W * 0.3, xb = W * 0.72, s = 0.72 * u;
  if (kinds[0] === 'starling') CREATURE.starling(g, xa, stem(xa) - 0.95 * s, s); else CREATURE.kitten(g, xa, H - px * 5 - 1.05 * s, s);
  CREATURE[kinds[1]](g, xb, H * 0.3, kinds[1] === 'bee' ? s * 0.55 : s * 0.62);
  return mosaic(c, px, { seed: kinds[0].length });
}
const made = {};
// The warm pool's emblem, or a creature's round, laid flat as layMonogram's
export function layRound(ctx, what, X, Y, h, size, top = [1, 0]) {
  const t = made[what] ??= tex(what === 'emblem' ? drawEmblem() : drawCreatureRound(what));
  const k = size / 2 / Math.hypot(top[0], top[1]), vX = top[0] * k, vY = top[1] * k;
  return add(ctx, quad([Y, h + 0.012, X], [-vX, 0, vY], [vY, 0, vX]), tileMat(t, { clear: true }), 'tile round: ' + what);
}
// A panel on a wall that runs along plan Y at plan X = `X` (its face toward +X if face > 0): centre Y, centre height
export function layPanel(ctx, kinds, X, Y, face, hc, w, h) {
  const t = tex(drawPanel(kinds, w, h));
  return add(ctx, quad([Y, hc, X], [-face * w / 2, 0, 0], [0, h / 2, 0]), tileMat(t), 'tile panel: ' + kinds.join(' and '));      // (u: the picture's right is the viewer's right as she faces the wall)
}

// ---- the sky round the pole -----------------------------------------------------------------------------------------
// The stars of the northern sky down to 52 degrees from the pole, in the round of the lookout's floor: the five figures
// round the pole (the Little Bear with the pole star at the end of its tail, the Great Bear, its
// Dipper's two pointers in line with the pole star; Cassiopeia's W across the pole from it; Cepheus; the Dragon winding
// between the two Bears), drawn as Stellarium's modern sky draws them; and round them, in the border, the moon's eight
// phases. Positions (right ascension in hours, declination in degrees) and magnitudes from the HYG database (v4.0, after
// Hipparcos); each figure is a list of indices into SKY. Laid as seen from above: a chart held up to the sky has east
// on the left, and a floor looked down on has it the other way round, as a celestial globe has (the hours go round
// clockwise). The Dipper is toward the top of the round.
const SKY = [[0.153,59.15,2.28],[0.675,56.54,2.24],[0.945,60.72,2.15],[1.430,60.23,2.66],[1.907,63.67,3.35],[2.530,89.26,1.97],[8.504,60.72,3.35],[8.987,48.04,3.12],[9.060,47.16,3.57],[9.525,63.06,3.65],[9.548,51.68,3.17],[9.850,59.04,3.78],[9.868,54.06,4.55],[10.285,42.91,3.45],[10.372,41.50,3.06],[11.031,56.38,2.34],[11.062,61.75,1.81],[11.161,44.50,3.00],[11.523,69.33,3.82],[11.768,47.78,3.69],[11.897,53.70,2.41],[12.257,57.03,3.32],[12.558,69.79,3.85],[12.900,55.96,1.76],[13.399,54.92,2.23],[13.792,49.31,1.85],[14.073,64.38,3.67],[14.845,74.16,2.07],[15.345,71.83,3.00],[15.415,58.97,3.29],[15.734,77.79,4.29],[16.032,58.56,4.01],[16.292,75.75,4.95],[16.400,61.51,2.73],[16.766,82.04,4.21],[17.146,65.72,3.17],[17.507,52.30,2.79],[17.537,86.59,4.35],[17.538,55.17,4.86],[17.892,56.87,3.73],[17.943,51.49,2.24],[18.351,72.73,3.55],[19.209,67.66,3.07],[19.259,73.36,4.45],[19.803,70.27,3.84],[21.310,62.59,2.45],[21.478,70.56,3.23],[22.181,58.20,3.39],[22.828,66.20,3.50],[23.656,77.63,3.21]];
const FIGURES = [[5,37,34,30,32,28,27,30],[25,24,23,21,16,15,20,21],[20,19,17,13],[17,14],[15,12,10,8],[10,7],[12,11,6,9,16],[4,3,2,1,0],[47,48,46,45,47],[48,49,46],[39,40,36,38,39,42,44,43,41,35,33,31,29,26,22,18]];
const FIELD = [[0.550,62.93,4.17],[0.616,53.90,3.69],[0.745,48.28,4.48],[0.818,57.81,3.46],[0.830,41.08,4.53],[0.946,38.50,3.86],[1.146,86.26,4.24],[1.158,47.24,4.26],[1.185,55.15,4.34],[1.613,41.41,4.10],[1.633,48.63,3.59],[1.728,50.69,4.01],[2.033,70.91,4.49],[2.057,72.42,3.95],[2.065,42.33,2.10],[2.484,67.40,4.46],[2.737,49.23,4.10],[2.843,38.32,4.22],[2.845,55.90,3.77],[2.904,52.76,3.93],[3.080,53.51,2.91],[3.086,38.84,3.32],[3.136,40.96,2.09],[3.151,49.61,4.05],[3.158,44.86,3.79],[3.405,49.86,1.79],[3.485,59.94,4.21],[3.498,58.88,4.55],[3.510,47.99,4.36],[3.608,48.19,4.32],[3.715,47.79,3.01],[3.753,42.58,3.77],[3.825,65.53,4.39],[3.839,71.33,4.59],[3.964,40.01,2.90],[4.110,50.35,4.25],[4.144,47.71,3.96],[4.248,48.41,4.12],[4.612,41.27,4.25],[4.901,66.34,4.26],[4.955,53.75,4.43],[5.033,43.82,3.03],[5.041,41.08,3.69],[5.057,60.44,4.03],[5.109,41.23,3.18],[5.278,46.00,0.08],[5.820,39.18,4.51],[5.858,39.15,3.97],[5.992,54.28,3.72],[5.992,44.95,1.90],[5.999,45.94,4.30],[6.327,59.01,4.44],[6.955,58.42,4.35],[7.001,76.98,4.55],[8.381,43.19,4.25],[8.670,64.33,4.59],[9.011,41.78,3.96],[9.109,38.45,4.56],[9.148,51.60,4.46],[9.575,69.83,4.54],[9.580,52.05,4.47],[9.618,81.33,4.28],[12.562,41.36,4.24],[12.934,38.32,2.89],[13.420,54.99,3.99],[13.857,64.72,4.58],[14.225,51.79,4.53],[14.273,46.09,4.18],[14.420,51.85,4.04],[14.459,75.70,4.25],[14.535,38.31,3.04],[15.032,40.39,3.49],[16.146,44.94,4.23],[16.329,46.31,3.91],[16.568,42.44,4.20],[16.715,38.92,3.48],[17.658,46.01,3.82],[17.699,72.15,4.57],[18.346,71.34,4.22],[18.616,38.78,0.03],[18.740,39.61,4.59],[18.922,43.95,4.08],[19.229,39.15,4.43],[19.273,38.13,4.35],[19.285,53.37,3.80],[19.495,51.73,3.76],[19.607,50.22,4.49],[19.750,45.13,2.86],[20.047,67.87,4.51],[20.148,77.71,4.38],[20.223,56.57,4.28],[20.227,46.74,3.80],[20.258,47.71,3.96],[20.370,40.26,2.23],[20.493,62.99,4.21],[20.691,45.28,1.25],[20.755,61.84,3.41],[20.756,57.58,4.52],[20.953,41.17,3.94],[21.082,43.93,3.72],[21.110,47.65,4.56],[21.247,38.05,3.74],[21.290,39.40,4.22],[21.566,45.59,3.98],[21.699,71.31,4.55],[21.725,58.78,4.23],[21.758,61.12,4.25],[21.780,49.31,4.23],[22.063,64.63,4.26],[22.231,39.72,4.50],[22.250,57.04,4.18],[22.350,46.54,4.55],[22.393,52.23,4.42],[22.409,49.48,4.55],[22.486,58.41,4.07],[22.492,47.71,4.34],[22.508,43.12,4.52],[22.521,50.28,3.76],[22.675,44.28,4.50],[23.032,42.33,3.62],[23.132,75.39,4.41],[23.209,49.41,4.53],[23.626,46.46,3.81],[23.636,43.27,4.29],[23.674,44.33,4.15],[23.906,57.50,4.51]];
function drawStars(N = 2048, n = 132) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = N / 2, tile = N / n, NIGHT = [28, 38, 58];
  const disc = (r, col) => { g.beginPath(); g.arc(R, R, r * R, 0, 7); g.fillStyle = rgb(col); g.fill(); };
  disc(0.998, DEEP); disc(0.975, OCHRE); disc(0.958, DEEP); disc(0.852, OCHRE); disc(0.836, NIGHT);
  const S = 0.8 * R / 52, at = (ra, dec) => { const r = (90 - dec) * S, a = (ra * 15 + 90) * Math.PI / 180; return [R + r * Math.cos(a), R + r * Math.sin(a)]; };
  // a faint circle at sixty degrees, and the pole
  g.strokeStyle = rgb([44, 58, 82]); g.lineWidth = tile * 0.9; g.beginPath(); g.arc(R, R, 30 * S, 0, 7); g.stroke();
  for (const [ra, dec, m] of FIELD) { const [x, y] = at(ra, dec); g.beginPath(); g.arc(x, y, tile * (m < 4 ? 0.7 : 0.55), 0, 7); g.fillStyle = rgb([150, 160, 170]); g.fill(); }
  g.strokeStyle = rgb([118, 162, 154]); g.lineWidth = tile * 1.05; g.lineCap = g.lineJoin = 'round';
  for (const f of FIGURES) { g.beginPath(); f.forEach((i, k) => { const [x, y] = at(SKY[i][0], SKY[i][1]); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  for (const [ra, dec, m] of SKY) {
    const [x, y] = at(ra, dec), r = tile * Math.max(0.85, Math.min(2.1, 2.55 - 0.48 * m));
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = rgb(m < 2.6 ? [240, 226, 190] : CREAM); g.fill();
    if (m < 2.1) { g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fillStyle = rgb(OCHRE); g.fill(); }
  }
  { const [x, y] = at(SKY[POLE][0], SKY[POLE][1]), r = tile * 3.2; g.fillStyle = rgb([240, 226, 190]);      // the pole star: four points
    g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * 0.32 : r; k ? g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)) : g.moveTo(x + q, y); } g.closePath(); g.fill(); }
  // the moon round the border: new at the bottom, waxing up the left (lit on its right, as it is seen from the north),
  // full at the top, waning down the right
  for (let k = 0; k < 8; k++) {
    const ph = k / 8, a = Math.PI / 2 + k * Math.PI / 4, x = R + 0.905 * R * Math.cos(a), y = R + 0.905 * R * Math.sin(a), r = 0.047 * R;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = rgb(CHAR); g.fill();
    if (k === 0) { g.strokeStyle = rgb(PALE); g.lineWidth = tile * 0.9; g.beginPath(); g.arc(x, y, r - tile * 0.5, 0, 7); g.stroke(); continue; }
    const wax = ph < 0.5, cs = Math.cos(2 * Math.PI * ph), side = wax ? 1 : -1;
    g.beginPath();
    for (let i = 0; i <= 24; i++) { const t = -Math.PI / 2 + Math.PI * i / 24; g.lineTo(x + side * r * Math.cos(t), y + r * Math.sin(t)); }      // the lit limb
    for (let i = 24; i >= 0; i--) { const t = -Math.PI / 2 + Math.PI * i / 24; g.lineTo(x + side * cs * r * Math.cos(t), y + r * Math.sin(t)); }      // the terminator
    g.closePath(); g.fillStyle = rgb([240, 226, 190]); g.fill();
  }
  return mosaic(c, tile, { polar: 0.836, seed: 61 });
}
const POLE = SKY.findIndex(([ra, dec]) => dec > 89);
// The round at plan [X, Y], height h, `size` feet across, the top of the chart toward plan direction `top`
export function layStars(ctx, X, Y, h, size, top = [1, 0]) {
  const t = made.stars ??= tex(drawStars());
  const k = size / 2 / Math.hypot(top[0], top[1]), vX = top[0] * k, vY = top[1] * k;
  return add(ctx, quad([Y, h + 0.012, X], [-vX, 0, vY], [vY, 0, vX]), tileMat(t, { clear: true }), 'tile round: the sky');
}

// Conway's game, in a handful of tiles.
const GLIDER = ['.#.', '..#', '###'];
const PULSAR = ['..###...###..', '.............', '#....#.#....#', '#....#.#....#', '#....#.#....#', '..###...###..', '.............', '..###...###..', '#....#.#....#', '#....#.#....#', '#....#.#....#', '.............', '..###...###..'];
function drawLife(rows, seed) {
  const n = rows.length, s = 24, c = document.createElement('canvas'); c.width = c.height = n * s; const g = c.getContext('2d'), r = rng(seed);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (rows[j][i] === '#') {
    g.fillStyle = GROUT; g.fillRect(i * s, j * s, s, s); g.fillStyle = shade(r() < 0.5 ? DEEP : [47, 106, 99], 0.9 + r() * 0.5); g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(i * s + 2, j * s + 2, s - 4, 6);
  }
  return c;
}
// kind 'glider' | 'pulsar'; on a floor at plan [X, Y], height h, each tile `cell` feet, turned `turn` quarter turns
export function layLife(ctx, kind, X, Y, h, cell = 0.17, turn = 0) {
  const rows = kind === 'pulsar' ? PULSAR : GLIDER, half = rows.length * cell / 2, a = turn * Math.PI / 2, u = [Math.cos(a) * half, Math.sin(a) * half];
  return add(ctx, quad([Y, h + 0.01, X], [u[1], 0, u[0]], [u[0], 0, -u[1]]), tileMat(tex(drawLife(rows, 31 + rows.length + turn)), { clear: true }), 'life ' + kind);
}
