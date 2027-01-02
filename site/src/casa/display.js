// The room's shelves and everything on them: exactly one of each material, at its true size, in its area's order (left
// to right, top to bottom, simple to complex), as Montessori's books and the makers' photographs show them (the
// reference board; assets/credits/casa_dei_bambini.md). Sizes are given in centimetres where the books give them (cm()).
//
// What stands still is built into the room's geometry here, through the kit's frames (the basement's kit/README.md):
// it costs nothing per frame and merges with the rest. The six materials that can be worked (work/) are NOT built
// here: their places on the shelves are recorded in SLOTS, and work/core.js stands each one there itself. The beads
// (the bead cabinet's chains, the bead stair) are gathered in BEADS and drawn as one instanced mesh (beads.js), and
// the squares and cubes of beads as BLOCKS; lettering and pictures painted on things are gathered in SIGNS, GLOBES,
// MAPS, LEAVES (paint.js).
//
// Frames on a wall face into the room. Seen by someone standing at a shelf, its left end is the frame's +x (sx below).

import { BEECH, BEECH_DARK, workTable } from './room.js';

export const cm = v => v * 0.0328084;
export const SLOTS = {};            // id -> { X, Y, h, a, q }: where a working material stands on its shelf (plan feet; a: the plan angle it faces)
export const BEADS = [];            // [X, Y, h, colour, r]: beads at rest (plan feet), drawn by beads.js
export const WIRES = [];            // [X0, Y0, X1, Y1, h]: the wire through a bar of beads
export const BLOCKS = [];           // squares and cubes of beads, drawn as bead-textured blocks (beads.js)
export const SHELVES = [];          // the shelf fronts, for the guide's rounds: { id, X, Y, a, area }
export const SIGNS = [], GLOBES = [], MAPS = [], LEAVES = [], SEG = [], HUNDRED = [];
export const PLANTS = [], BASKET_AT = {}, TONDO = {};

// Colours, from the makers' photographs (the board's swatches)
export const C = {
  pink: 'c#ea7880/0.5', brown: 'c#5b3823/0.55', red: 'c#b8352c/0.45', blue: 'c#2d5ca8/0.45', green: 'c#3d8a4e/0.5', yellow: 'c#e7b92c/0.5',
  beech: 'c#e3c597/0.55', beechDark: 'c#c9a575/0.55', white: 'c#f2ede3/0.5', black: 'c#1e1c1a/0.5', sand: 'c#c9b28c/0.97',
  metal: 'c#c4c2bd/0.25/1', brass: 'c#c19a4e/0.3/1', glass: 'c#dfe9ea/0.05', grey: 'c#8d8a85/0.8', paper: 'c#f3eee2/0.85', ochre: 'c#cf9a3c/0.6',
};
export const BEAD = { red: '#c8322b', green: '#3d8f48', pink: '#ec8fa8', yellow: '#f0c52c', lightblue: '#7cc3e6', purple: '#7a3c8f', white: '#f2efe8', brown: '#6b4128', darkblue: '#24387a', gold: '#d9a02e' };
export const STAIR = [null, 'red', 'green', 'pink', 'yellow', 'lightblue', 'purple', 'white', 'brown', 'darkblue', 'gold'];

// A low open shelf of beech, an adult's: back, ends and top, the shelves, a plinth; it stands with its back to the
// wall frame's origin (y = 0) and its front at y = d. levels: the heights of the shelves' tops (the last is the top).
export function shelfUnit(f, w, d = 1.25, levels = [0.34, 1.36, 2.38, 3.4], o = {}) {
  const m = o.wood ?? BEECH, t = 0.075, top = levels[levels.length - 1];
  f.bev(m, -w / 2, -w / 2 + t, 0.02, d, 0, top - 0.07, 0.01, { grain: 'z' });
  f.bev(m, w / 2 - t, w / 2, 0.02, d, 0, top - 0.07, 0.01, { grain: 'z' });
  f.bev(m, -w / 2 - 0.02, w / 2 + 0.02, 0.0, d + 0.03, top - 0.07, top, 0.012, { grain: 'x' });
  f.bev(m, -w / 2 + t, w / 2 - t, d - 0.08, d - 0.02, 0.04, levels[0] - 0.07, 0.008, { grain: 'x' });      // the plinth's face
  f.bev(o.back ?? 'oak_light#efdcbc', -w / 2 + t, w / 2 - t, 0.02, 0.06, levels[0] - 0.07, top - 0.07, 0.004, { grain: 'x' });
  if (o.free) f.bev(m, -w / 2 + t, w / 2 - t, -0.01, 0.03, 0, top - 0.07, 0.008, { grain: 'x' });      // (it stands out into the room, and its back is seen)
  for (const z of levels.slice(0, -1)) f.bev(m, -w / 2 + t - 0.004, w / 2 - t + 0.004, 0.06, d - 0.01, z - 0.065, z, 0.008, { grain: 'x' });
  f.block(-w / 2, w / 2, 0, d, 0, top);
  return { w, d, levels };
}
const sx = (u, w) => w / 2 - u;      // u: feet from a shelf's left end, as you face it

// ---- small makers (in a frame's own feet: x along, y depth, z up) ------------------------------------------------------
const box = (f, m, x, y, z, w, d, h, e = 0.006) => f.bev(m, x - w / 2, x + w / 2, y - d / 2, y + d / 2, z, z + h, Math.max(0.0005, Math.min(e, w / 3, d / 3, h / 3)));
export const tray = (f, x, y, z, w, d, m = C.beech, rim = 0.07) => {
  box(f, m, x, y, z, w, d, 0.03);
  for (const s of [-1, 1]) { box(f, m, x, y + s * (d / 2 - 0.02), z + 0.03, w, 0.04, rim - 0.03); box(f, m, x + s * (w / 2 - 0.02), y, z + 0.03, 0.04, d - 0.08, rim - 0.03); }
};
const jug = (f, x, y, z, s, m) => f.lathe(m, x, y, [[0, 0], [0.11 * s, 0], [0.12 * s, 0.02 * s], [0.13 * s, 0.14 * s], [0.1 * s, 0.25 * s], [0.085 * s, 0.31 * s], [0.095 * s, 0.34 * s], [0.08 * s, 0.34 * s], [0, 0.33 * s]].map(([r, h]) => [r, h + z]), { seg: 18 });
const bowl = (f, x, y, z, r, m) => f.lathe(m, x, y, [[0, 0], [r * 0.55, 0], [r * 0.9, r * 0.35], [r, r * 0.55], [r * 0.93, r * 0.56], [0, r * 0.12]].map(([a, h]) => [a, h + z]), { seg: 20 });
const lift = (prof, z) => prof.map(([r, h]) => [r, h + z]);
function sphereProf(r) { const p = []; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; p.push([r * Math.cos(a), r + r * Math.sin(a)]); } p[0][0] = 0; p[8][0] = 0; return p; }

// ---- the five areas -----------------------------------------------------------------------------------------------
// walls: the back (the plan's Y 28) faces -Y: q 2; the left (X 0) faces +X: q 3; the front (Y 0, the windows) faces +Y:
// q 0; the right (X 38) faces -X: q 1
export function buildDisplays(b) {
  const K = b.kit, fr = (X, Y, q) => b.fr(X, Y, 0, q);
  practicalLife(b, K, fr);
  sensorial(b, K, fr);
  mathematics(b, K, fr);
  language(b, K, fr);
  culture(b, K, fr);
  furnishings(b, K, fr);
}
// a slot for a working material: (frame f, local x, y, z) -> plan, facing out of the shelf (+y of the frame)
function slot(id, f, x, y, z) { const [X, Y] = f.map(x, y), d = f.dir; SLOTS[id] = { X, Y, h: f.h + z, a: Math.atan2(d[1], d[0]), q: f.q }; }

// ---- Practical life: pouring, spooning, polishing, flowers, the dressing frames ------------------------------------------
function practicalLife(b, K, fr) {
  const w = 4.4, f = fr(26.6, 27.95, 2), U = shelfUnit(f, w), [L0, L1, L2, TOPZ] = U.levels;
  SHELVES.push({ id: 'pl', X: 26.6, Y: 26.4, a: -Math.PI / 2, area: 'practical life' });
  // top: flower arranging: two small vases, a little jug, on a tray; and the room's own vase with flowers in it
  tray(f, sx(0.9, w), 0.62, TOPZ, 1.05, 0.7);
  for (const [dx, s] of [[-0.25, 0.55], [0.05, 0.42]]) f.lathe(C.glass, sx(0.9, w) + dx, 0.62, lift([[0, 0], [0.14 * s, 0], [0.18 * s, 0.4 * s], [0.1 * s, 1.0 * s], [0.12 * s, 1.2 * s], [0, 1.16 * s]], TOPZ + 0.03), { seg: 14 });
  jug(f, sx(1.2, w), 0.55, TOPZ + 0.03, 0.55, C.white);
  K.posy(f, sx(3.4, w), 0.6, TOPZ, ['c#f2ead8/0.8', 'c#e8b4b8/0.8', 'c#e7c64a/0.8']);
  // shelf 3: pouring (two glass jugs on a tray, one with water in it) and spooning (two bowls, beans, a spoon)
  tray(f, sx(0.8, w), 0.6, L2, cm(30), cm(20));
  for (const dx of [-0.17, 0.17]) jug(f, sx(0.8, w) + dx, 0.6, L2 + 0.03, 0.5, C.glass);
  f.cyl('c#bcd3d6/0.1', sx(0.8, w) + 0.17, 0.6, L2 + 0.04, L2 + 0.1, 0.05, 0.058, 14);
  tray(f, sx(2.0, w), 0.6, L2, cm(30), cm(20));
  bowl(f, sx(2.0, w) + 0.17, 0.6, L2 + 0.03, 0.12, C.white); bowl(f, sx(2.0, w) - 0.17, 0.6, L2 + 0.03, 0.12, C.white);
  for (let i = 0; i < 9; i++) f.cyl(C.ochre, sx(2.0, w) + 0.17 + Math.cos(i * 2.4) * 0.04, 0.6 + Math.sin(i * 2.4) * 0.04, L2 + 0.06, L2 + 0.075, 0.012, 0.012, 6);
  box(f, C.metal, sx(2.0, w), 0.6, L2 + 0.11, 0.2, 0.025, 0.01);
  // a basket of cloths for spills
  f.lathe('wicker', sx(3.4, w), 0.6, lift([[0, 0], [0.32, 0], [0.36, 0.22], [0.34, 0.24], [0, 0.04]], L2), { seg: 18 });
  for (let i = 0; i < 3; i++) box(f, 'c#f4efe3/0.95', sx(3.4, w) - 0.1 + i * 0.1, 0.6, L2 + 0.06 + i * 0.035, 0.28, 0.28, 0.03, 0.01);
  // shelf 2: polishing (a brass bowl, polish, a cloth, on a tray), and a tray for washing a table: a jug, a bowl, a sponge
  tray(f, sx(0.9, w), 0.6, L1, 1.0, 0.68);
  bowl(f, sx(0.9, w) + 0.15, 0.6, L1 + 0.03, 0.14, C.brass);
  f.cyl('c#f1ead8/0.8', sx(0.9, w) - 0.2, 0.58, L1 + 0.03, L1 + 0.13, 0.06, 0.06, 14);
  box(f, 'c#e9c9c9/0.95', sx(0.9, w) - 0.22, 0.75, L1 + 0.03, 0.22, 0.18, 0.02, 0.008);
  tray(f, sx(2.6, w), 0.6, L1, 1.25, 0.72);
  jug(f, sx(2.6, w) - 0.3, 0.6, L1 + 0.03, 0.62, C.white); bowl(f, sx(2.6, w) + 0.1, 0.6, L1 + 0.03, 0.2, C.white);
  box(f, 'c#e8d36a/0.95', sx(2.6, w) + 0.42, 0.6, L1 + 0.03, 0.14, 0.09, 0.05, 0.01);
  // shelf 1: the dressing frames, six frames of 30 cm on their rack: buttons, bows, laces, a zip, hooks, snaps
  {
    const x0 = sx(2.2, w), W = cm(31), H = cm(31);
    for (let i = 0; i < 6; i++) {
      const x = x0 + 1.35 - i * 0.54, z = L0 + 0.02, cl = ['c#e6dccb/0.95', 'c#c4523e/0.95', 'c#e8e2d4/0.95', 'c#3b5b85/0.95', 'c#d6b48a/0.95', 'c#6e7f58/0.95'][i];
      f.box(C.beech, x - 0.02, x + 0.02, 0.12, 0.12 + W, z, z + H);
      f.box(cl, x - 0.026, x + 0.026, 0.16, 0.08 + W, z + 0.04, z + H - 0.04);
    }
  }
  // the washstand in the corner: painted wood, open below, with a basin of white enamel let into it, a jug, a soap dish, a pail
  // under it and a towel on its rail
  {
    const g = fr(36.5, 27.95, 2), PAINT = 'c#6f8f94/0.5', RIM = 'c#27406b/0.3', ENAMEL = 'c#f6f4ee/0.16', top = 2.5;
    for (const x of [-1.05, 1.05]) for (const y of [0.16, 1.52]) g.lathe(PAINT, x, y, [[0, 0], [0.05, 0], [0.075, 0.06], [0.06, 0.16], [0.08, 0.5], [0.085, 1.5], [0.07, 1.56], [0.085, 1.62], [0.085, top - 0.1], [0, top - 0.1]], { seg: 14 });
    for (const y of [0.14, 1.52]) g.bev(PAINT, -1.0, 1.0, y - 0.035, y + 0.035, top - 0.5, top - 0.09, 0.01); for (const x of [-1.05, 1.05]) g.bev(PAINT, x - 0.035, x + 0.035, 0.18, 1.5, top - 0.5, top - 0.09, 0.01);
    for (let i = 0; i < 5; i++) g.bev(PAINT, -1.05, 1.05, 0.2 + i * 0.27, 0.43 + i * 0.27, 0.52, 0.58, 0.01);
    g.bev(PAINT, -1.2, 1.2, 0.02, 1.68, top - 0.1, top, 0.02); g.bev(PAINT, -1.2, 1.2, 0.02, 0.08, top, top + 0.62, 0.02);
    const basin = (x, y, r) => { g.lathe(ENAMEL, x, y, [[r * 0.5, top + 0.02], [r * 0.62, top + 0.02], [r * 0.86, top + 0.16], [r, top + 0.27], [r * 1.12, top + 0.285], [r * 1.12, top + 0.3], [r * 0.97, top + 0.3], [r * 0.8, top + 0.14], [r * 0.5, top + 0.045], [0, top + 0.04]], { seg: 32 }); g.lathe(RIM, x, y, [[r * 1.1, top + 0.278], [r * 1.145, top + 0.285], [r * 1.145, top + 0.302], [r * 1.1, top + 0.31]], { seg: 32 }); };
    basin(0.35, 0.86, 0.5); g.lathe('c#bfd6d8/0.06', 0.35, 0.86, [[0.4, top + 0.17], [0, top + 0.172]], { seg: 24 });
    const jugAt = (x, y, z, s) => { g.lathe(ENAMEL, x, y, [[0, z], [0.2 * s, z], [0.24 * s, z + 0.03], [0.25 * s, z + 0.3 * s], [0.17 * s, z + 0.66 * s], [0.14 * s, z + 0.82 * s], [0.19 * s, z + 0.97 * s], [0.17 * s, z + 0.97 * s], [0.12 * s, z + 0.82 * s], [0, z + 0.7 * s]], { seg: 24 }); g.lathe(RIM, x, y, [[0.175 * s, z + 0.96 * s], [0.2 * s, z + 0.965 * s], [0.2 * s, z + 0.985 * s], [0.175 * s, z + 0.99 * s]], { seg: 24 });
      K.put(g, ENAMEL, K.geom.sweep([[x - 0.15 * s, y, z + 0.85 * s], [x - 0.36 * s, y, z + 0.86 * s], [x - 0.42 * s, y, z + 0.64 * s], [x - 0.36 * s, y, z + 0.4 * s], [x - 0.22 * s, y, z + 0.32 * s]], 0.022, { seg: 8 })); };
    jugAt(-0.68, 0.72, top, 0.92);
    g.lathe(ENAMEL, -0.55, 1.32, [[0, top], [0.13, top], [0.17, top + 0.05], [0.16, top + 0.055], [0, top + 0.02]], { seg: 20 }); g.bev('c#d9b98a/0.5', -0.64, -0.46, 1.27, 1.37, top + 0.03, top + 0.085, 0.02);
    g.lathe(ENAMEL, 0.3, 0.85, [[0, 0.58], [0.32, 0.58], [0.42, 1.2], [0.44, 1.21], [0.4, 1.2], [0.3, 0.62], [0, 0.62]], { seg: 26 }); g.lathe(RIM, 0.3, 0.85, [[0.415, 1.19], [0.45, 1.2], [0.45, 1.22], [0.415, 1.225]], { seg: 26 });
    for (const y of [0.34, 1.26]) g.box(C.brass, 1.13, 1.33, y - 0.02, y + 0.02, 2.12, 2.16);
    g.box(C.brass, 1.29, 1.33, 0.3, 1.3, 2.12, 2.16); g.box('linen#efe9dc', 1.27, 1.35, 0.45, 1.15, 1.15, 2.18);
    g.block(-1.2, 1.2, 0, 1.7, 0, 2.65);
    SHELVES.push({ id: 'sink', X: 36.5, Y: 26.0, a: -Math.PI / 2, area: 'practical life' });
  }
}

// ---- Sensorial ----------------------------------------------------------------------------------------------------------
function sensorial(b, K, fr) {
  // the bells, on a table of their own along the wall (work/bells.js)
  {
    const f = fr(4.3, 27.95, 2);
    workTable(K, f.sub(0, 1.0, 0, 0), 5.0, 1.8);
    slot('bells', f, 0, 1.0, 2.42);
    K.diningChair(f, 0, 2.6, { dq: 2, back: 'spindle', pad: false, wood: BEECH, sit: false });
    SHELVES.push({ id: 'bells', X: 4.3, Y: 25.9, a: -Math.PI / 2, area: 'sensorial' });
  }
  // a low stand: the pink tower (work/tower.js) and the brown stair, ten prisms 20 cm long, 10 cm to 1 cm square (Method p. 192)
  {
    const f = fr(11.2, 27.95, 2), w = 3.4, d = 1.5, top = 0.95;
    f.bev(BEECH, -w / 2, w / 2, 0.05, d, top - 0.08, top, 0.015); f.bev(BEECH, -w / 2, w / 2, 0.05, 0.12, 0.05, top - 0.08, 0.01);
    for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) f.bev(BEECH, x - 0.06, x + 0.06, 0.05, d, 0, top - 0.08, 0.01, { grain: 'z' });
    f.bev(BEECH, -w / 2 + 0.1, w / 2 - 0.1, 0.12, d, 0.05, 0.11, 0.01);
    f.block(-w / 2, w / 2, 0, d, 0, top);
    slot('tower', f, 1.05, 0.8, top);
    let x = 0.4;                                                          // the stair, standing as a stair, the thickest on the left
    for (let k = 10; k >= 1; k--) { const s = cm(k); box(f, C.brown, x - s / 2, 0.8, top, s, cm(20), s, 0.004); x -= s + 0.01; }
    SHELVES.push({ id: 'tower', X: 11.2, Y: 26.2, a: -Math.PI / 2, area: 'sensorial' });
  }
  // the long shelf: the cylinder blocks; the knobless cylinders; the colour tablets; the sound boxes and the fabrics
  {
    const w = 6.0, f = fr(16.0, 27.95, 2), U = shelfUnit(f, w), [L0, L1, L2, TOPZ] = U.levels;
    SHELVES.push({ id: 's2', X: 16.0, Y: 26.4, a: -Math.PI / 2, area: 'sensorial' });
    // top: the four knobbed cylinder blocks, 55 x 8 x 6 cm (Method p. 191); block 1 is worked (work/cylinders.js)
    const step = cm(55) + 0.1, first = sx(0.15 + cm(55) / 2, w) + 0.0;
    slot('cylinders', f, first, 0.62, TOPZ);
    for (let i = 1; i < 4; i++) cylinderBlock(f, first - i * step, 0.62, TOPZ, i + 1);
    // shelf 3: the knobless cylinders, four boxes: yellow, red, green, blue
    [C.yellow, C.red, C.green, C.blue].forEach((col, i) => knobless(f, sx(0.8 + i * 1.45, w), 0.6, L2, col, i));
    // shelf 2: the colour tablets: box 1 (three pairs), box 2 (eleven pairs), box 3 (nine colours in seven shades)
    colourBox(f, sx(0.55, w), 0.6, L1, 1); colourBox(f, sx(1.75, w), 0.6, L1, 2); colourBox(f, sx(3.8, w), 0.6, L1, 3);
    // shelf 1: the sound cylinders, two boxes of six (red lids, blue lids), the fabric box, the touch boards
    for (const [u, lid] of [[0.7, C.red], [1.6, C.blue]]) {
      box(f, C.beech, sx(u, w), 0.6, L0, cm(26), cm(9), cm(10));
      for (let i = 0; i < 6; i++) { const x = sx(u, w) - cm(10.5) + i * cm(4.2); f.cyl('c#d8c7a8/0.6', x, 0.6, L0 + cm(2), L0 + cm(11.5), cm(1.8), cm(1.8), 14); f.cyl(lid, x, 0.6, L0 + cm(11.5), L0 + cm(12.3), cm(1.85), cm(1.85), 14); }
    }
    box(f, C.beech, sx(3.0, w), 0.6, L0, 1.0, 0.7, 0.3);
    for (let i = 0; i < 5; i++) box(f, ['c#7a3b46/0.9', 'c#d8cbb0/0.95', 'c#45607a/0.9', 'c#b58f4a/0.9', 'c#e5e0d6/0.95'][i], sx(3.0, w) - 0.36 + i * 0.18, 0.6, L0 + 0.3, 0.15, 0.4, 0.015, 0.004);
    box(f, 'c#c9b8a0/0.95', sx(4.6, w), 0.6, L0, 0.9, 0.55, 0.12);
  }
  // the third shelf: the binomial cube (work/binomial.js), the trinomial cube, the geometric solids, the constructive
  // triangles, the baric tablets, the smelling and tasting bottles
  {
    const w = 4.0, f = fr(22.9, 25.9, 1), U = shelfUnit(f, w, undefined, undefined, { free: true }), [L0, L1, L2, TOPZ] = U.levels;
    SHELVES.push({ id: 's3', X: 21.2, Y: 25.9, a: Math.PI, area: 'sensorial' });
    slot('binomial', f, sx(0.5, w), 0.62, TOPZ);
    trinomial(f, sx(1.2, w), 0.62, TOPZ);
    // the geometric solids, pale blue, in a basket: sphere, cube, cone, cylinder, square pyramid
    f.lathe('wicker', sx(2.9, w), 0.62, lift([[0, 0], [0.48, 0], [0.5, 0.18], [0.47, 0.19], [0, 0.04]], TOPZ), { seg: 20 });
    const SB = 'c#8fb6d6/0.5', z0 = TOPZ + 0.05;
    f.lathe(SB, sx(2.65, w), 0.5, lift(sphereProf(cm(3.5)), z0), { seg: 16 });
    box(f, SB, sx(3.05, w), 0.48, z0, cm(6), cm(6), cm(6), 0.003);
    f.lathe(SB, sx(2.9, w), 0.8, lift([[0, 0], [cm(3), 0], [0, cm(12)]], z0), { seg: 18 });
    f.cyl(SB, sx(3.2, w), 0.74, z0, z0 + cm(12), cm(3), cm(3), 16);
    f.lathe(SB, sx(2.6, w), 0.78, lift([[0, 0], [cm(4.2), 0], [0, cm(12)]], z0), { seg: 4 });
    // shelf 3: the constructive triangles: the triangular box, and the first rectangular box
    triBox(f, sx(0.9, w), 0.6, L2);
    box(f, C.beech, sx(2.7, w), 0.6, L2, cm(36), cm(24), cm(6));
    for (let i = 0; i < 5; i++) box(f, [C.yellow, C.grey, C.green, C.red, C.blue][i], sx(2.7, w) + cm(14) - i * cm(7), 0.6, L2 + cm(5), cm(6), cm(20), cm(1.4), 0.003);
    // shelf 2: the baric tablets, three woods, and the mystery bag
    for (let i = 0; i < 3; i++) {
      box(f, C.beech, sx(0.7 + i * 0.95, w), 0.6, L1, cm(22), cm(16), cm(5));
      for (let j = 0; j < 6; j++) box(f, ['c#f0dfbf/0.6', 'c#c79563/0.6', 'c#7a4d2f/0.6'][i], sx(0.7 + i * 0.95, w) + cm(8) - (j % 3) * cm(8), 0.6 - cm(3.6) + Math.floor(j / 3) * cm(7.2), L1 + cm(1.5), cm(6), cm(8), cm(0.6), 0.002);
    }
    f.lathe('linen#9a5a3e', sx(3.5, w), 0.6, lift([[0, 0], [0.2, 0], [0.24, 0.12], [0.2, 0.3], [0.07, 0.38], [0.09, 0.45], [0, 0.45]], L1), { seg: 16 });
    // shelf 1: the smelling bottles and the tasting bottles, in two boxes
    for (const [u, top] of [[1.0, C.white], [2.6, C.black]]) {
      box(f, C.beech, sx(u, w), 0.6, L0, cm(30), cm(12), cm(4));
      for (let i = 0; i < 6; i++) { const x = sx(u, w) - cm(12.5) + i * cm(5); f.cyl('c#e6eef0/0.1', x, 0.6, L0 + cm(1), L0 + cm(9), cm(1.9), cm(1.9), 12); f.cyl(top, x, 0.6, L0 + cm(9), L0 + cm(10.5), cm(1.4), cm(1.4), 12); }
    }
  }
  // the geometric cabinet: six drawers of insets (Handbook Figs. 16, 17), the presentation tray on top: circle, square, triangle
  {
    const f = fr(20.15, 27.95, 2), w = cm(64), d = cm(50), h = cm(64);
    f.bev(BEECH, -w / 2, w / 2, 0.04, d, 0, h, 0.01);
    for (let i = 0; i < 6; i++) { const dz = (h - 0.1) / 6, z0 = 0.05 + i * dz; f.bev(C.beech, -w / 2 + 0.05, w / 2 - 0.05, d, d + 0.02, z0 + 0.01, z0 + dz - 0.01, 0.004); f.cyl(C.beechDark, 0, d + 0.04, z0 + dz / 2 - 0.015, z0 + dz / 2 + 0.015, 0.025, 0.025, 8); }
    tray(f, 0, d / 2, h, cm(54), cm(20), C.beech, 0.05);
    for (let i = 0; i < 3; i++) { const x = -cm(17) + i * cm(17); box(f, C.beech, x, d / 2, h + 0.03, cm(14), cm(14), 0.03); f.cyl(C.blue, x, d / 2, h + 0.06, h + 0.07, cm(5), cm(5), [24, 4, 3][i]); f.cyl(C.beechDark, x, d / 2, h + 0.07, h + 0.1, 0.012, 0.012, 6); }
    f.block(-w / 2, w / 2, 0, d, 0, h);
    SHELVES.push({ id: 'geo', X: 20.15, Y: 26.2, a: -Math.PI / 2, area: 'sensorial' });
  }
  // the red rods, on a low rack: ten rods 10 cm to 1 m, red, 2.5 cm square (today's; the Method's were 3 cm and striped)
  {
    const f = fr(7.8, 26.05, 3), r = cm(2.5);
    f.bev(BEECH, -1.85, 1.85, 0.04, 0.95, 0, 0.12, 0.01);
    for (const x of [-1.75, 1.75]) f.bev(BEECH, x - 0.06, x + 0.06, 0.04, 0.95, 0.12, 1.25, 0.008, { grain: 'z' });
    f.bev(BEECH, -1.85, 1.85, 0.04, 0.12, 0.12, 1.25, 0.008);
    for (let k = 10; k >= 1; k--) box(f, C.red, 1.62 - cm(10 * k) / 2, 0.3 + (10 - k) * 0.055, 0.12 + (10 - k) * 0.098, cm(10 * k), r, r, 0.003);
    f.block(-1.85, 1.85, 0, 0.95, 0, 1.25);
    SHELVES.push({ id: 'rods', X: 9.2, Y: 26.05, a: 0, area: 'sensorial' });
  }
}

// A knobbed cylinder block: 55 x 8 x 6 cm, ten sockets, ten cylinders (Method pp. 191-192). kind 1: diameters 1 to 5.5 cm,
// all 5.5 cm high; 2: diameter 2.7 cm, heights 1 to 5.5; 3: both from 1 to 5.5; 4: diameters 1 to 5.5, heights 5.5 to 1
export function cylinderSpec(kind, i) {
  const k = i / 9, D = 1 + 4.5 * k;
  return kind === 1 ? { d: cm(D), h: cm(5.5) } : kind === 2 ? { d: cm(2.7), h: cm(1 + 4.5 * k) } : kind === 3 ? { d: cm(D), h: cm(D) } : { d: cm(D), h: cm(5.5 - 4.5 * k) };
}
export const BLOCK = { L: cm(55), W: cm(8), H: cm(6), pitch: cm(5.3), first: cm(3.6), depth: cm(5.5) };
function cylinderBlock(f, x, y, z, kind) {
  const { L, W, H } = BLOCK;
  f.bev(BEECH, x - L / 2, x + L / 2, y - W / 2, y + W / 2, z, z + H, 0.008);
  for (let i = 0; i < 10; i++) {
    const s = cylinderSpec(kind, i), cx = x + L / 2 - BLOCK.first - i * BLOCK.pitch, top = z + H - BLOCK.depth + s.h;      // each sits in a socket 5.5 cm deep
    f.cyl('c#4a3422/0.95', cx, y, z + H - 0.003, z + H + 0.001, s.d / 2 + 0.006, s.d / 2 + 0.006, 20);
    f.cyl(C.beech, cx, y, z + H, Math.max(z + H + 0.002, top), s.d / 2, s.d / 2, 20);
    f.lathe(C.beechDark, cx, y, lift([[0, 0], [cm(0.35), 0], [cm(0.3), cm(0.7)], [cm(0.6), cm(1.0)], [cm(0.55), cm(1.5)], [0, cm(1.7)]], Math.max(z + H, top)), { seg: 10 });
  }
}
function knobless(f, x, y, z, col, i) {
  box(f, C.beech, x, y, z, 1.3, 0.5, cm(1.5));
  const kind = [3, 1, 4, 2][i];
  for (let j = 0; j < 10; j++) { const s = cylinderSpec(kind, j), cx = x + 0.58 - j * 0.128; f.cyl(col, cx, y, z + cm(1.5), z + cm(1.5) + s.h, s.d / 2, s.d / 2, 18); }
}
function colourBox(f, x, y, z, n) {
  const w = n === 3 ? 1.95 : n === 2 ? 1.05 : 0.55, base = n === 3 ? 0.66 : 0.5;
  box(f, C.beech, x, y, z, w, base, cm(4));
  const H = ['#c8322b', '#f0c52c', '#2d5ca8', '#3d8f48', '#e48a2a', '#7a3c8f', '#6b4128', '#ec8fa8', '#8d8a85'];
  if (n === 3) {
    for (let col = 0; col < 9; col++) for (let k = 0; k < 7; k++) {
      const gx = x + w / 2 - 0.06 - (col + 0.5) * ((w - 0.12) / 9), gy = y - base / 2 + 0.07 + k * ((base - 0.12) / 7);
      box(f, 'c#' + shadeOf(H[col], 0.35 + k * 0.13).slice(1) + '/0.6', gx, gy, z + cm(1), (w - 0.12) / 9 * 0.8, cm(1.4), cm(7), 0.002);
    }
  } else {
    const cols = n === 1 ? ['#c8322b', '#f0c52c', '#2d5ca8'] : ['#c8322b', '#f0c52c', '#2d5ca8', '#3d8f48', '#e48a2a', '#7a3c8f', '#ec8fa8', '#6b4128', '#8d8a85', '#f2efe8', '#1e1c1a'];
    cols.forEach((c, i) => { for (const r of [0, 1]) { const gx = x + w / 2 - 0.05 - (i + 0.5) * ((w - 0.1) / cols.length); box(f, 'c#' + c.slice(1) + '/0.6', gx, y - 0.06 + r * 0.13, z + cm(1), (w - 0.1) / cols.length * 0.72, cm(1.4), cm(7), 0.002); } });
  }
}
function shadeOf(hex, k) { const v = parseInt(hex.slice(1), 16), ch = s => { const c = (v >> s) & 255; return Math.round(Math.max(0, Math.min(255, k < 1 ? c * (0.3 + 0.7 * k) : c + (255 - c) * (k - 1) * 1.1))); }; return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0'); }
function triBox(f, x, y, z) {
  const R = cm(16);
  f.lathe(C.beech, x, y, lift([[0, 0], [R, 0], [R, cm(6)], [0, cm(6)]], z), { seg: 3 });
  f.lathe(C.green, x, y, lift([[0, 0], [R * 0.8, 0], [R * 0.8, cm(0.8)], [0, cm(0.8)]], z + cm(6)), { seg: 3 });
}
// The trinomial cube, in its box, the lid on: (a + b + c)^3 cut in 27 blocks; the lid shows the top layer
function trinomial(f, x, y, z) {
  const s = cm(9.6), a = cm(4.6), bb = cm(3.2), c = cm(1.8);
  box(f, C.beech, x, y, z, s + 0.05, s + 0.05, s + 0.01, 0.006);
  const cols = [[C.red, C.black, C.black], [C.black, C.blue, C.black], [C.black, C.black, C.yellow]];
  let px = x - s / 2;
  [a, bb, c].forEach((wx, i) => { let py = y - s / 2; [a, bb, c].forEach((wy, j) => { box(f, cols[i][j], px + wx / 2, py + wy / 2, z + s + 0.01, wx - 0.006, wy - 0.006, 0.004, 0.001); py += wy; }); px += wx; });
}

// ---- Mathematics ----------------------------------------------------------------------------------------------------------
function mathematics(b, K, fr) {
  // the number rods, on a rack against the wall: ten rods 10 cm to 1 m, red and blue by the decimetre (Method p. 193)
  {
    const f = fr(0.05, 12.7, 3), r = cm(3);
    f.bev(BEECH, -1.85, 1.85, 0.04, 0.95, 0, 0.12, 0.01);
    for (const x of [-1.75, 1.75]) f.bev(BEECH, x - 0.06, x + 0.06, 0.04, 0.95, 0.12, 1.3, 0.008, { grain: 'z' });
    f.bev(BEECH, -1.85, 1.85, 0.04, 0.12, 0.12, 1.3, 0.008);
    for (let k = 10; k >= 1; k--) for (let s = 0; s < k; s++) box(f, s % 2 ? C.blue : C.red, 1.62 - cm(10) * (s + 0.5), 0.3 + (10 - k) * 0.055, 0.12 + (10 - k) * 0.1, cm(10) - 0.003, r, r, 0.003);
    f.block(-1.85, 1.85, 0, 0.95, 0, 1.3);
    SHELVES.push({ id: 'nrods', X: 1.2, Y: 12.7, a: 0, area: 'mathematics' });
  }
  // shelf 1: sandpaper numerals, spindle boxes, cards and counters
  {
    const w = 5.0, f = fr(2.65, 8.4, 0), U = shelfUnit(f, w, undefined, undefined, { free: true }), [L0, L1, L2, TOPZ] = U.levels;
    SHELVES.push({ id: 'm1', X: 2.65, Y: 9.9, a: Math.PI / 2, area: 'mathematics' });
    box(f, C.beech, sx(0.9, w), 0.62, TOPZ, cm(18), cm(30), cm(8));
    for (let i = 0; i < 10; i++) box(f, C.green, sx(0.9, w), 0.62 - cm(12) + i * cm(2.6), TOPZ + cm(1), cm(16), cm(0.5), cm(22), 0.001);
    numeralBoard(f, sx(2.2, w), 0.6, TOPZ, '3'); numeralBoard(f, sx(2.95, w), 0.6, TOPZ, '7');
    for (let k = 0; k < 2; k++) {
      const x = sx(1.0 + k * 1.35, w); box(f, C.beech, x, 0.6, L2, cm(36), cm(18), cm(9));
      for (let j = 1; j < 5; j++) box(f, C.beech, x - cm(18) + j * cm(7.2), 0.6, L2 + cm(1), cm(0.6), cm(16), cm(8));
    }
    f.lathe('wicker', sx(3.9, w), 0.6, lift([[0, 0], [0.24, 0], [0.26, 0.15], [0.24, 0.16], [0, 0.03]], L2), { seg: 16 });
    for (let i = 0; i < 18; i++) { const a = i * 0.7; box(f, 'c#d8b98a/0.7', sx(3.9, w) + Math.cos(a) * 0.08, 0.6 + Math.sin(a) * 0.08, L2 + 0.05 + (i % 4) * 0.012, cm(25), cm(0.9), cm(0.9), 0.002); }
    box(f, C.beech, sx(1.2, w), 0.6, L1, cm(28), cm(18), cm(5));
    for (let i = 0; i < 10; i++) box(f, C.paper, sx(1.2, w) - cm(12) + i * cm(2.6), 0.6, L1 + cm(1), cm(1), cm(8), cm(6), 0.001);
    bowl(f, sx(2.8, w), 0.6, L1, 0.2, C.white);
    for (let i = 0; i < 12; i++) f.cyl(C.red, sx(2.8, w) + Math.cos(i * 2.3) * 0.08, 0.6 + Math.sin(i * 2.3) * 0.08, L1 + 0.05, L1 + 0.06, cm(1), cm(1), 10);
    bowl(f, sx(1.5, w), 0.6, L0, 0.25, C.beech);
  }
  // shelf 2 (deeper, for the boards): the golden beads (work/golden.js), the Seguin boards, the hundred board, the bead stair
  {
    const w = 5.0, d = 1.6, f = fr(0.03, 17.5, 3), U = shelfUnit(f, w, d), [L0, L1, L2, TOPZ] = U.levels;
    SHELVES.push({ id: 'm2', X: 1.7, Y: 17.5, a: 0, area: 'mathematics' });
    slot('golden', f, sx(1.15, w), 0.85, TOPZ);
    // the bead stair, 1 to 9, in its box: 1 red, 2 green, 3 pink, 4 yellow, 5 light blue, 6 purple, 7 white, 8 brown, 9 dark blue
    { const x0 = sx(3.4, w), y0 = 1.1; box(f, C.beech, x0, y0, TOPZ, cm(14), cm(24), cm(2.5));
      for (let n = 1; n <= 9; n++) beadBar(f, x0 + cm(5.5) - (n - 1) * cm(1.35), y0 - cm(9.6), TOPZ + cm(1.2), n, STAIR[n], 'y'); }
    // the Seguin boards, standing against the wall: the teens (11 to 19) and the tens (10 to 90)
    for (const [u, tens] of [[2.6, false], [4.35, true]]) {
      const x = sx(u, w);
      f.bev(C.beech, x - cm(13), x + cm(13), 0.08, 0.16, TOPZ, TOPZ + cm(48), 0.006);
      for (let i = 0; i < 5; i++) box(f, C.white, x, 0.165, TOPZ + cm(3.5) + i * cm(9), cm(22), cm(0.3), cm(7.5), 0.001);
      SEG.push({ f, x, y: 0.1675, z: TOPZ + cm(3.5), tens });
    }
    // shelf 3: the hundred board and its box of tiles
    box(f, C.beech, sx(1.4, w), 0.8, L2, cm(46), cm(46), cm(1.5));
    HUNDRED.push({ f, x: sx(1.4, w), y: 0.8, z: L2 + cm(1.5) + 0.002 });
    box(f, C.beech, sx(3.4, w), 0.8, L2, cm(26), cm(26), cm(6));
    // shelf 2: the short bead chains in a dish, and the arrows
    bowl(f, sx(1.4, w), 0.8, L1, 0.26, C.beech);
    box(f, C.beech, sx(3.4, w), 0.8, L1, cm(30), cm(20), cm(4));
  }
  beadCabinet(b, fr(0.03, 22.3, 3));
}
// a bar of n beads lying along the frame's axis ('x' or 'y') from (x, y), its underside at height z
function beadBar(f, x, y, z, n, colour, ax = 'x') {
  const r = cm(0.38), p = cm(0.82);
  for (let i = 0; i < n; i++) { const [a, c] = f.map(ax === 'x' ? x - i * p : x, ax === 'y' ? y + i * p : y); BEADS.push([a, c, f.h + z + r, BEAD[colour] ?? colour, r]); }
  const [a0, c0] = f.map(x, y), [a1, c1] = f.map(ax === 'x' ? x - (n - 1) * p : x, ax === 'y' ? y + (n - 1) * p : y);
  WIRES.push([a0, c0, a1, c1, f.h + z + r]);
}
// The bead cabinet: for each number 1 to 10, its short chain (n x n) and long chain (n x n x n) hanging from the back, and
// its square and cube on the shelves below.
function beadCabinet(b, f) {
  const w = 3.9, d = 1.5, h = 5.4;
  f.bev(BEECH, -w / 2, -w / 2 + 0.08, 0.03, d, 0, h, 0.01, { grain: 'z' }); f.bev(BEECH, w / 2 - 0.08, w / 2, 0.03, d, 0, h, 0.01, { grain: 'z' });
  f.bev(BEECH, -w / 2, w / 2, 0.0, d + 0.03, h - 0.08, h, 0.012); f.bev('oak_light#efdcbc', -w / 2 + 0.08, w / 2 - 0.08, 0.03, 0.08, 0.3, h - 0.08, 0.004);
  const Lz = [0.3, 0.95, 1.6, 2.25];
  for (const z of Lz) f.bev(BEECH, -w / 2 + 0.08, w / 2 - 0.08, 0.08, d, z - 0.06, z, 0.008);
  f.bev(BEECH, -w / 2 + 0.08, w / 2 - 0.08, d - 0.08, d - 0.02, 0.03, 0.24, 0.006);
  f.bev(BEECH, -w / 2 + 0.08, w / 2 - 0.08, 0.06, 0.2, h - 0.42, h - 0.34, 0.006);      // the rail the chains hang from
  const p = cm(0.82), r = cm(0.38);
  for (let k = 1; k <= 10; k++) {
    const colour = BEAD[STAIR[k]], x = w / 2 - 0.3 - (k - 1) * 0.34, top = h - 0.42;
    // the long chain (k cubed beads), hung in folds: strands side by side, each a few bars long, down to the counter
    const room = Math.floor((top - Lz[3] - 0.15) / p), total = k * k * k, strands = Math.ceil(total / room);
    for (let s = 0, left = total; s < strands; s++) {
      const n = Math.min(room, left); left -= n;
      const xx = x - 0.05 + (s % 4) * 0.035, yy = 0.24 + Math.floor(s / 4) * 0.035;
      for (let i = 0; i < n; i++) { const [a, c] = f.map(xx, yy); BEADS.push([a, c, f.h + top - 0.02 - i * p, colour, r]); }
    }
    // the short chain (k squared beads), in front
    for (let i = 0, n = Math.min(k * k, room); i < n; i++) { const [a, c] = f.map(x + 0.1, 0.55); BEADS.push([a, c, f.h + top - 0.02 - i * p, colour, r]); }
  }
  // the squares (k bars of k) on the upper shelves and the cubes (k squares of k) on the lower, as solid blocks of beads
  for (let k = 1; k <= 10; k++) {
    const colour = BEAD[STAIR[k]], i = (k - 1) % 5, row = k <= 5 ? 0 : 1, x = w / 2 - 0.45 - i * 0.72;
    beadBlock(f, x, 0.75, Lz[2 + row], k, k, 1, colour);
    beadBlock(f, x, 0.75, Lz[row], k, k, k, colour);
  }
  f.block(-w / 2, w / 2, 0, d, 0, h);
  SHELVES.push({ id: 'cabinet', X: 1.6, Y: 22.3, a: 0, area: 'mathematics' });
}
function beadBlock(f, x, y, z, nx, ny, nz, colour) { const [X, Y] = f.map(x, y); BLOCKS.push({ X, Y, h: f.h + z, nx, ny, nz, colour, q: f.q }); }
function numeralBoard(f, x, y, z, ch) { box(f, C.green, x, y, z, cm(16), cm(22), cm(0.5)); SIGNS.push({ f, x, y, z: z + cm(0.5) + 0.002, w: cm(16), h: cm(22), kind: 'numeral', ch }); }

// ---- Language -----------------------------------------------------------------------------------------------------------
function language(b, K, fr) {
  const lv = [0.34, 1.3, 2.25];
  {
    const w = 6.0, f = fr(4.6, 0.05, 0), U = shelfUnit(f, w, 1.2, lv), [L0, L1, TOPZ] = U.levels;
    SHELVES.push({ id: 'l1', X: 4.6, Y: 1.4, a: Math.PI / 2, area: 'language' });
    // top: the sandpaper letters in their two boxes (consonants on pink boards, vowels on blue), two of them out on show
    for (const [u, col] of [[0.7, C.pink], [1.7, C.blue]]) {
      box(f, C.beech, sx(u, w), 0.6, TOPZ, cm(20), cm(30), cm(9));
      for (let i = 0; i < 12; i++) box(f, col, sx(u, w), 0.6 - cm(13) + i * cm(2.2), TOPZ + cm(1), cm(17), cm(0.5), cm(22), 0.001);
    }
    box(f, C.pink, sx(2.7, w), 0.55, TOPZ, cm(17), cm(22), cm(0.6)); SIGNS.push({ f, x: sx(2.7, w), y: 0.55, z: TOPZ + cm(0.6) + 0.002, w: cm(17), h: cm(22), kind: 'sandletter', ch: 'm' });
    box(f, C.blue, sx(3.4, w), 0.55, TOPZ, cm(17), cm(22), cm(0.6)); SIGNS.push({ f, x: sx(3.4, w), y: 0.55, z: TOPZ + cm(0.6) + 0.002, w: cm(17), h: cm(22), kind: 'sandletter', ch: 'a' });
    tray(f, sx(4.8, w), 0.6, TOPZ, cm(34), cm(24), C.beech, 0.06); box(f, 'c#e9d8b2/1', sx(4.8, w), 0.6, TOPZ + 0.03, cm(30), cm(20), 0.012, 0.002);
    // shelf 2: the large moveable alphabet in its box (work/alphabet.js), and the box of small objects to spell
    slot('alphabet', f, sx(1.55, w), 0.6, L1);
    box(f, C.beech, sx(3.9, w), 0.6, L1, cm(24), cm(16), cm(9));
    // shelf 1: small slates and chalk; books for the youngest readers, face out
    for (let i = 0; i < 3; i++) box(f, 'c#2b3330/0.8', sx(1.0, w), 0.4 + i * 0.03, L0 + i * 0.012, cm(30), cm(22), cm(1), 0.003);
    for (let i = 0; i < 3; i++) box(f, ['c#c86a4a/0.8', 'c#5d7f9c/0.8', 'c#e2c65a/0.8'][i], sx(2.6 + i * 1.1, w), 0.35, L0, cm(22), cm(1.2), cm(28), 0.003);
  }
  {
    const w = 6.0, f = fr(15.4, 4.6, 1), U = shelfUnit(f, w, 1.2, lv, { free: true }), [L0, L1, TOPZ] = U.levels;
    SHELVES.push({ id: 'l2', X: 14.0, Y: 4.6, a: Math.PI, area: 'language' });
    // top: the metal insets on their two sloping stands, five each: pink frames, blue insets, brass knobs
    for (const u of [1.2, 3.3]) {
      const x = sx(u, w);
      f.bev(C.beech, x - 0.85, x + 0.85, 0.3, 0.95, TOPZ, TOPZ + 0.06, 0.008);
      for (let i = 0; i < 5; i++) {
        const cx = x + 0.66 - i * 0.33, z = TOPZ + 0.06;
        f.box(C.pink, cx - cm(7), cx + cm(7), 0.37, 0.37 + cm(14), z, z + 0.012);
        f.cyl(C.blue, cx, 0.37 + cm(7), z + 0.012, z + 0.022, cm(5), cm(5), [32, 4, 3, 5, 6][i]);
        f.cyl(C.brass, cx, 0.37 + cm(7), z + 0.022, z + 0.05, cm(0.5), cm(0.5), 8);
      }
    }
    tray(f, sx(5.2, w), 0.6, TOPZ, cm(30), cm(24)); for (let i = 0; i < 5; i++) box(f, C.paper, sx(5.2, w), 0.6, TOPZ + 0.03 + i * 0.002, cm(14), cm(14), 0.002, 0.0005);
    for (let i = 0; i < 6; i++) f.cyl(['c#c8322b/0.5', 'c#2d5ca8/0.5', 'c#3d8f48/0.5', 'c#f0c52c/0.5', 'c#7a3c8f/0.5', 'c#e48a2a/0.5'][i], sx(5.2, w) + 0.22 + (i % 3) * 0.025, 0.52 + Math.floor(i / 3) * 0.025, TOPZ + 0.03, TOPZ + 0.3, 0.012, 0.012, 6);
    // shelf 2: the grammar symbols: a black pyramid (the noun), a blue one (the adjective), a small black one (the article),
    // a red sphere (the verb), an orange one (the adverb), on their tray
    { const x = sx(1.2, w), z = L1 + cm(2);
      box(f, C.beech, x, 0.6, L1, cm(44), cm(22), cm(2));
      f.lathe(C.black, x + 0.42, 0.6, lift([[0, 0], [cm(4.2), 0], [0, cm(7)]], z), { seg: 3 });
      f.lathe(C.blue, x + 0.18, 0.6, lift([[0, 0], [cm(3.3), 0], [0, cm(5.5)]], z), { seg: 3 });
      f.lathe(C.black, x - 0.02, 0.6, lift([[0, 0], [cm(2.4), 0], [0, cm(4)]], z), { seg: 3 });
      f.lathe(C.red, x - 0.25, 0.6, lift(sphereProf(cm(3.2)), z), { seg: 18 });
      f.lathe('c#e48a2a/0.5', x - 0.47, 0.6, lift(sphereProf(cm(2.2)), z), { seg: 14 }); }
    box(f, C.beech, sx(3.3, w), 0.6, L1, cm(30), cm(18), cm(7));
    box(f, 'c#a8452f/0.8', sx(4.8, w), 0.6, L1, cm(22), cm(16), cm(14)); f.lathe('c#3f3a36/0.7', sx(4.8, w), 0.6, lift([[cm(13), 0], [0, cm(7)]], L1 + cm(14)), { seg: 4 });
    for (let i = 0; i < 4; i++) box(f, ['c#c86a4a/0.8', 'c#5d7f9c/0.8', 'c#e2c65a/0.8', 'c#6d8a5a/0.8'][i], sx(0.8 + i * 1.3, w), 0.35, L0, cm(22), cm(1.2), cm(28), 0.003);
  }
}

// ---- Culture: geography, botany ---------------------------------------------------------------------------------------------
function culture(b, K, fr) {
  const lv = [0.34, 1.3, 2.25];
  {
    const w = 6.0, f = fr(18.2, 0.05, 0), U = shelfUnit(f, w, 1.2, lv), [L0, L1, TOPZ] = U.levels;
    SHELVES.push({ id: 'c1', X: 18.2, Y: 1.4, a: Math.PI / 2, area: 'culture' });
    // top: the two globes: the sandpaper globe (the land rough, the water blue) and the globe of the continents
    for (const [u, kind] of [[0.9, 'sand'], [2.2, 'continents']]) {
      const x = sx(u, w);
      f.lathe(C.beechDark, x, 0.6, lift([[0, 0], [0.2, 0], [0.2, 0.04], [0.04, 0.08], [0.03, 0.2], [0, 0.2]], TOPZ), { seg: 16 });
      GLOBES.push({ f, x, y: 0.6, z: TOPZ + 0.2 + cm(16), r: cm(16), kind });
    }
    // the puzzle map of the world in two hemispheres, on its frame
    box(f, C.beech, sx(4.4, w), 0.6, TOPZ, cm(60), cm(32), cm(1.6)); MAPS.push({ f, x: sx(4.4, w), y: 0.6, z: TOPZ + cm(1.6) + 0.002, w: cm(57), h: cm(29), kind: 'world' });
    // shelf 2: the land and water forms; the flags on their stand
    tray(f, sx(1.2, w), 0.6, L1, cm(40), cm(30), C.white, 0.06);
    box(f, 'c#a37d4f/0.95', sx(1.2, w), 0.6, L1 + 0.03, cm(30), cm(20), cm(3), 0.003);
    jug(f, sx(2.4, w), 0.6, L1, 0.55, C.glass);
    box(f, C.beech, sx(4.2, w), 0.6, L1, cm(30), cm(12), cm(4));
    for (let i = 0; i < 9; i++) { const x = sx(4.2, w) - cm(12) + (i % 5) * cm(6), y = 0.6 - cm(2.5) + Math.floor(i / 5) * cm(5); f.cyl(C.beechDark, x, y, L1 + cm(4), L1 + cm(20), 0.006, 0.006, 4); box(f, ['c#c8322b/0.6', 'c#2d5ca8/0.6', 'c#f2ede3/0.6', 'c#3d8f48/0.6', 'c#f0c52c/0.6'][i % 5], x + cm(2), y, L1 + cm(15), cm(4), 0.004, cm(2.6), 0.001); }
    tray(f, sx(1.5, w), 0.6, L0, cm(40), cm(30), C.white, 0.06); tray(f, sx(3.5, w), 0.6, L0, cm(40), cm(30), C.white, 0.06);
  }
  // the cabinet of puzzle maps: the continents in shallow drawers, Europe out on top
  {
    const f = fr(25.5, 0.05, 0), w = cm(78), d = cm(60), h = 2.15;
    f.bev(BEECH, -w / 2, w / 2, 0.04, d, 0, h, 0.01);
    for (let i = 0; i < 7; i++) { const dz = (h - 0.3) / 7, z0 = 0.15 + i * dz; f.bev(C.beech, -w / 2 + 0.05, w / 2 - 0.05, d, d + 0.02, z0 + 0.01, z0 + dz - 0.01, 0.004); f.cyl(C.beechDark, 0, d + 0.04, z0 + dz / 2 - 0.02, z0 + dz / 2 + 0.02, 0.02, 0.02, 8); }
    MAPS.push({ f, x: 0, y: d / 2, z: h + 0.002, w: w - 0.1, h: d - 0.1, kind: 'europe' });
    f.block(-w / 2, w / 2, 0, d, 0, h);
    SHELVES.push({ id: 'maps', X: 25.5, Y: 1.4, a: Math.PI / 2, area: 'culture' });
  }
  // the botany cabinet: the leaf shapes in three drawers, one out; a bean sprouting in a jar
  {
    const w = 3.6, f = fr(29.75, 3.3, 1), U = shelfUnit(f, w, 1.2, lv, { free: true }), [L0, L1, TOPZ] = U.levels;
    SHELVES.push({ id: 'c2', X: 28.2, Y: 3.3, a: Math.PI, area: 'culture' });
    { const x = sx(1.1, w); f.bev(BEECH, x - cm(22), x + cm(22), 0.15, 0.15 + cm(26), TOPZ, TOPZ + cm(22), 0.008);
      for (let i = 0; i < 3; i++) f.bev(C.beech, x - cm(20), x + cm(20), 0.15 + cm(26), 0.15 + cm(27), TOPZ + 0.02 + i * cm(7), TOPZ + cm(6.6) + i * cm(7), 0.003);
      box(f, C.green, x, 0.15 + cm(13), TOPZ + cm(22), cm(16), cm(16), cm(0.5)); LEAVES.push({ f, x, y: 0.15 + cm(13), z: TOPZ + cm(22.5) + 0.002 }); }
    f.cyl(C.glass, sx(2.6, w), 0.6, TOPZ, TOPZ + 0.36, 0.12, 0.12, 16); f.cyl('c#7a5a3a/1', sx(2.6, w), 0.6, TOPZ + 0.01, TOPZ + 0.08, 0.11, 0.11, 16);
    f.cyl('c#5f8f3e/0.7', sx(2.6, w), 0.6, TOPZ + 0.08, TOPZ + 0.3, 0.008, 0.008, 5);
    box(f, C.beech, sx(1.2, w), 0.6, L1, cm(30), cm(22), cm(5));
    f.cyl(C.black, sx(2.6, w), 0.6, L1, L1 + 0.02, cm(5), cm(5), 18); f.cyl(C.glass, sx(2.6, w), 0.6, L1 + 0.02, L1 + 0.03, cm(4.5), cm(4.5), 18);
    for (let i = 0; i < 2; i++) box(f, ['c#6d8a5a/0.8', 'c#a85a3a/0.8'][i], sx(1.0 + i * 1.5, w), 0.35, L0, cm(22), cm(1.2), cm(28), 0.003);
  }
}

// ---- Everything else: the reading corner, the guide's chair, the rugs' basket, plants, pictures, the blackboard -------------------
function furnishings(b, K, fr) {
  // the reading corner, in the window light at the front right: a bookcase of real books, an armchair, a lamp, a rug
  K.bookcase(fr(37.95, 3.7, 1), 5.0, 4.4, { d: 1.0, wood: BEECH, fill: 0.85 });
  K.armchair(K.frAt ? K.frAt(31.9, 6.7, 0, 118) : b.fr(31.9, 6.7, 0, 0), 'linen#8f9a7c', 'linen#d9b68a');
  K.sideTable?.(b.fr(36.6, 7.4, 0, 1), 0, 0, { h: 1.5 });
  K.tableLamp(b.fr(36.6, 7.4, 0, 1), 0, 0, 1.5, 'c#d8cdb8/0.4', { base: 'column', wood: BEECH_DARK });
  K.rug(30.6, 36.6, 1.0, 7.6, 0, 'mat');
  // the guide's observation chair: an armchair of beech by the door, turned to the room; her notebook's stand beside it
  K.chair(b.fr(35.6, 16.4, 0, 1), 0, 0, { kind: 'captain', wood: BEECH, deg: -24, sit: false });
  b.box(C.beech, 36.3, 37.0, 14.6, 15.3, 1.72, 1.8); b.box('c#cfb991/0.9', 36.35, 36.95, 14.65, 15.25, 0, 1.72); b.block(36.3, 37.0, 14.6, 15.3, 0, 1.8);
  // the basket of rolled work rugs, inside the door
  { const f = b.fr(36.9, 18.6, 0, 0);
    f.lathe('wicker', 0, 0, [[0, 0], [0.55, 0], [0.6, 0.9], [0.62, 0.92], [0.56, 0.93], [0, 0.06]], { seg: 22 });
    f.block(-0.62, 0.62, -0.62, 0.62, 0, 0.9, { low: true });
    Object.assign(BASKET_AT, { X: 36.9, Y: 18.6, h: 0.9 }); }
  // a low blackboard on the left wall ("so hung as to be easily used by the smallest child", Method p. 82): here an adult's,
  // its foot at 2 ft 5; chalk and the white cloths in their case
  { const f = fr(0.03, 4.6, 3);
    f.bev(BEECH, -2.6, 2.6, 0.0, 0.08, 2.4, 5.9, 0.01);
    f.box('c#262b29/0.85', -2.45, 2.45, 0.08, 0.1, 2.55, 5.75);
    f.bev(BEECH, -2.5, 2.5, 0.0, 0.28, 2.36, 2.46, 0.01);
    for (let i = 0; i < 3; i++) f.cyl(C.white, -1.5 + i * 0.1, 0.2, 2.46, 2.48, cm(0.5), cm(0.5), 6);
    box(f, 'c#f4f0e8/0.95', 1.6, 0.18, 2.46, 0.35, 0.15, 0.04, 0.005);
    f.block(-2.6, 2.6, 0, 0.3, 2.3, 6);
    SIGNS.push({ f, x: 0, y: 0.102, z: 4.15, w: 4.9, h: 3.2, kind: 'blackboard' }); }
  // plants: a fig in the window corner, a snake plant by the blackboard, small pots on the shelves
  K.pottedPlant(b.fr(36.6, 10.4, 0, 1), 0, 0, 0, 'leafy', { size: 1.5 });
  K.pottedPlant(b.fr(1.3, 1.3, 0, 0), 0, 0, 0, 'snake', { size: 1.15 });
  K.pottedPlant(b.fr(29.15, 4.7, 0, 1), 0, 0, 2.25, 'trailing', { size: 0.55 });
  K.pottedPlant(b.fr(22.3, 24.3, 0, 1), 0, 0, 3.4, 'leafy', { size: 0.5 });
  K.pottedPlant(b.fr(0.55, 9.05, 0, 0), 0, 0, 3.4, 'trailing', { size: 0.5 });
  K.pottedPlant(b.fr(7.2, 0.65, 0, 0), 0, 0, 2.25, 'leafy', { size: 0.45 });
  PLANTS.push({ id: 'fig', X: 36.6, Y: 10.4, h: 3.2, stand: [35.0, 10.4] }, { id: 'shelf', X: 22.3, Y: 24.3, h: 4.0, stand: [22.3, 22.0] }, { id: 'snake', X: 1.3, Y: 1.6, h: 2.2, stand: [2.6, 3.4] }, { id: 'window', X: 29.15, Y: 4.7, h: 2.8, stand: [27.2, 4.7] });
  // pictures at eye level, few: Vermeer's milkmaid over practical life, a rose of Redouté's over the sensorial shelves,
  // Chardin's boy with his house of cards over the mathematics; and by the guide's chair Raphael's Madonna della Seggiola, which
  // Montessori chose as the emblem of the Children's Houses (Method p. 82), round as it is (paint.js)
  K.picture(fr(26.6, 27.95, 2), 'milkmaid', 0, 5.4, 1.62, 1.82, { frame: 'c#3a2a1e/0.5', border: 0.16 });
  K.picture(fr(16.0, 27.95, 2), 'redoute_rose', 0, 5.5, 1.2, 1.73, { frame: 'c#d9c49a/0.4', mat: 0.18, border: 0.1 });
  K.picture(fr(0.03, 17.5, 3), 'chardin_house_of_cards', 0, 6.25, 1.62, 2.03, { frame: 'c#c3a05a/0.35/1', border: 0.14 });
  Object.assign(TONDO, { X: 37.97, Y: 11.6, h: 5.5, r: 1.1 });
}
