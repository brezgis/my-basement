// laundry.js: The Laundry and The Linen Closet, off the first landing of the stair down (see the README at the root).
//
// THE LAUNDRY, a laundry of dreams thirteen feet by seventeen, inside the rock, so lit as if by a skylight. After the
// laundries and sculleries of English country houses (the Victorian laundry at Erddig, the scullery at Lanhydrock: a
// deep fireclay sink where the window would be, a "Sheila Maid" airer hauled up on a rope, a long table to fold on) and the
// American service rooms of the 1910s and 20s with their floors of one-inch unglazed hexagons, where the shop's name
// was set in the tiles at the door. One idea: a bright, airy room you would happily fold sheets in.
//   the floor   one-inch white hexagons, a black band round the room, black flowers in the field, and ANNA'S /
//               BASEMENT set in black hexes in a ruled panel on the door's own centre line, to be read from the landing
//   north wall  (facing the door) William Morris's Willow Bough (1887) above a white tiled upstand; under an oak
//               counter a washer and a dryer in cream enamel with brass-ringed glass doors (E: a wash, a dry); a
//               Belfast sink with a brass bridge tap (E: the tap) under Berthe Morisot's Hanging the Laundry out to Dry,
//               a drying green outside Paris in 1875; sage cupboards; an oak shelf each side with jars of soap flakes, pegs and blue
//   west wall   the ironing board and the iron, Hokusai's women stretching cloth to dry above it; a Shaker peg rail
//               with a linen apron, a string bag of lemons and a washboard; a stool; a lidded hamper in the corner
//   overhead    the laylight (frosted glass in an oak coffer: daylight by day, warm lamps after dark) over the folding
//               table (oak, a linen pad, baskets beneath); the Sheila Maid over the west aisle with sheets and tea towels
//   east wall   open oak shelves of towels and sheets, baskets, jars and a cream wireless; the closet's door; a clock
//   south wall  lost socks on a line of pegs; and outside, on the landing, LAUNDRY in tin letters standing on the door's frame
//   dado        tongue and groove round the plain walls, painted a soft willow green from the paper's leaves
// THE LINEN CLOSET: oak shelves floor to ceiling on two walls: sheets, towels, blankets, spare robes, labelled baskets;
//   brooms, a carpet beater and a dustpan on pegs; a step stool; a schoolhouse light, always on.
//
// STAFF POSTS (Dolly, the laundry's own robot, works these: staff/cast.js)
//   The Laundry      X -32.8, Y 43.5, facing south (the folding table)      the laundress: folds sheets and towels on the
//                                                                            linen pad; takes them from the dryer (X -35.9,
//                                                                            Y 45.6, facing north) and from the Sheila Maid
//                                                                            (X -35.6, Y 40.1, facing west: she lowers it)
//   The Laundry      X -33.0, Y 45.7, facing north (the sink)               rinses, soaks, starts a wash (washer X -38.2)
//   The Linen Closet X -23.5, Y 41.8, facing north (the shelves)            puts away and fetches: robes, towels, sheets
//   Things to serve from: the folded stacks on the folding table (X -34.1, Y 41.2, h 23.03), the towel shelves on the
//   laundry's east wall (X -27.2, Y 33.8 to 36.9), the closet's shelves (robes: X -23, Y 44.3, h 26.9).
import { M, machine, dadoRound, basket, hamper, jar, jug, shelving, pegRail, apron, stringBag, washboard, ironingBoard, foldingTable, sheilaMaid, radio, laylightFrame, miteredTrim, broom, beater, dustpan, stepStool, stack } from './laundry_parts.js';
import { hexFloor, paintedCeiling, wallpaper, laylight, machines, tap, clock } from './laundry_fx.js';
import { litPicture, litWall } from 'shared/picture_light.js';
import { standingLetters } from 'shared/kit/letters.js';
import { band } from 'shared/kit/band.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sock as sockGeo } from 'shared/kit/linen.js';
import * as THREE from 'three';

export default function (f) {
  const K = f.kit, D = f.draw, R = f.room('The Laundry'), C = f.room('The Linen Closet');
  const F = R.floor, H = R.ceil - F;                                  // 20, 8.6
  const DOOR = -32.8;                                                 // the middle of the door from the landing: of the table, the letters over it and the lettering in the floor too
  const { X0, X1, Y0, Y1 } = R;                                       // -39.5, -26.5, 32, 49
  const N = X => f.fr(X, Y1, F, 2);                                   // on the north wall, facing the room (x runs to -X)
  const Wf = Y => f.fr(X0, Y, F, 3);                                  // on the west wall (x runs to -Y)
  const S = X => f.fr(X, Y0, F, 0);                                   // on the south wall (x runs to +X)
  const E = Y => f.fr(X1, Y, F, 1);                                   // on the east wall (x runs to +Y)

  // ==== the north wall: the run of counter, machines and sink, the painting, the paper ===============================
  // the machines' bay, X -39.45 .. -34.6, under an oak counter with an end panel each side
  const MB = N(-37.0);                                                // x = -37 - X
  const washer = machine(K, MB, 1.2, 'washer'), dryer = machine(K, MB, -1.15, 'dryer');
  MB.bev(M.OAK, 2.32, 2.45, 0.02, 2.04, 0, 2.88, 0.012, { grain: 'z' }); MB.bev(M.OAK, -2.42, -2.3, 0.02, 2.04, 0, 2.88, 0.012, { grain: 'z' });
  MB.bev(M.OAK, -2.4, 2.47, 0.01, 2.08, 2.88, 3.02, 0.02, { grain: 'x' });
  MB.block(-2.4, 2.47, 0, 2.08, 0, 3.02);
  // the sink, and the cupboards to the east (the kit's: fireclay apron sink, brass bridge tap, sage doors, oak top)
  const SK = N(-33.0);
  K.cabinets(SK, 3.1, { top: M.OAK, paint: M.PAINT, sink: { x: 0, apron: true, tap: M.BRASS } });
  const EC = N(-28.95);
  K.cabinets(EC, 4.8, { top: M.OAK, paint: M.PAINT });
  // a white tiled upstand behind the counter, a bullnose on it, the paper above, a cornice
  f.box('c#f1ede4/0.3', X0 + 0.03, X1, Y1 - 0.06, Y1 - 0.002, F + 3.03, F + 3.72);
  for (const [k, z] of [[0, 3.26], [1, 3.49]]) f.box('c#d3cdc1/0.8', X0 + 0.03, X1, Y1 - 0.066, Y1 - 0.06, F + z - 0.008, F + z + 0.008);
  for (let r = 0; r < 3; r++) for (let x = X0 + 0.03 + (r % 2 ? 0.25 : 0.5); x < X1; x += 0.5) f.box('c#d3cdc1/0.8', x - 0.008, x + 0.008, Y1 - 0.066, Y1 - 0.06, F + [3.03, 3.268, 3.498][r], F + [3.252, 3.482, 3.72][r]);
  f.box(M.WHITE, X0 + 0.03, X1, Y1 - 0.1, Y1 - 0.002, F + 3.72, F + 3.8);
  // over the sink, where a window would be: the outdoors, as a painter saw it on a washing day
  f.framed(SK, 0, 5.85, 2.95, 2.95 * 1299 / 1600, 'la_morisot_laundry', { frame: M.OAK, mat: 0, border: 0.17, glass: false, title: 'Hanging the Laundry out to Dry',
    kicker: 'Berthe Morisot, 1875', text: 'Washing day on the plain outside Paris, where the laundries hung the city\'s linen out to dry. Women pin up sheets among the market gardens, a cart waits for the dry ones, and factory smoke stands along the horizon.', foot: 'National Gallery of Art, Washington, 1985.64.28, Collection of Mr. and Mrs. Paul Mellon (CC0).' });
  // a brass light over it: what a window there would have done, it does: down the canvas, the tiles, the tap and the sink's edge
  const PW = 2.95, PH = 2.95 * 1299 / 1600; K.pictureLight(SK, 0, 5.85 + PH / 2 + 0.17, { w: 1.9, power: 0.42, tint: 0xfff0de });
  // oak shelves each side of it
  const SW = N(-37.0), SE = N(-28.95);
  K.openShelves(SW, 4.5, [5.35], { fill: false, wood: M.OAK, d: 0.85 });
  K.openShelves(SE, 4.0, [5.35], { fill: false, wood: M.OAK, d: 0.85 });
  const zs = 5.45;
  jar(K, SW, 1.85, 0.42, zs, 0.62, 0.18, 'c#f5f2ea/0.9'); jar(K, SW, 1.38, 0.42, zs, 0.5, 0.16, 'c#b48a58/0.8', 0.8); jar(K, SW, 0.95, 0.42, zs, 0.44, 0.15, 'c#8fa9c9/0.8', 0.6);
  stack(K, SW, 0.05, 0.42, zs, 4, [M.LINEN, M.BLUE, M.LINEN, M.LINEN2], { w: 0.9, d: 0.62, t: 0.07 });
  basket(K, SW, -1.4, 0.42, zs, 1.05, 0.66, 0.42, M.TOWEL);
  K.pottedPlant(SE, 1.4, 0.4, zs, 'trailing', { size: 0.9, wall: true, pot: 'c#d8cfc0/0.6', block: false });
  stack(K, SE, 0.15, 0.42, zs, 3, [M.TOWEL, M.TOWEL2, M.TOWEL], { w: 1.0, d: 0.66, t: 0.13 });
  jug(K, SE, -0.95, 0.42, zs, 0.7); jar(K, SE, -1.55, 0.42, zs, 0.5, 0.14, 'c#6a4a2c/0.3', 0.85);
  // on the counters: a basket of clean washing on the machines, towels; a fern by the sink (it likes the steam), soap
  basket(K, MB, 1.2, 1.0, 3.02, 1.65, 1.1, 0.5, M.LINEN, { heap: 0.12, fine: true });
  stack(K, MB, -1.15, 1.0, 3.02, 4, [M.TOWEL, M.TOWEL, M.TOWEL2, M.TOWEL], { w: 1.1, d: 0.85, t: 0.14, fine: true });
  K.pottedPlant(EC, 0.95, 0.95, 3.02, 'fern', { size: 0.78, pot: 'c#b8755a/0.8', block: false });
  K.soapDish(EC, 1.95, 1.3, 3.02); K.posy(EC, -1.3, 0.7, 3.02, ['c#f2ead8/0.8', 'c#e7c64a/0.8', 'c#f2ead8/0.8']);
  stack(K, EC, -0.48, 1.0, 3.02, 3, [M.LINEN, M.BLUE, M.LINEN], { w: 0.85, d: 0.7, t: 0.06 });
  // a rag rug at the sink
  f.rug(-35.0, -30.9, 44.9, 46.7, F + 0.035, 'mat');

  // Close-fitted painted boards and continuous crown around both rooms.
  for (const room of [R, C]) {
    const { X0: x0, X1: x1, Y0: y0, Y1: y1, ceil } = room;
    const frame = f.fr(0, 0, ceil, 0);
    miteredTrim(K, frame, M.WHITE, x0, x1, y0, y1, [
      [0, -0.29], [0.045, -0.29], [0.061, -0.265], [0.061, -0.233], [0.084, -0.214],
      [0.147, -0.178], [0.187, -0.127], [0.207, -0.096], [0.239, -0.083],
      [0.239, -0.015], [0.206, 0.003],
    ]);
  }
  // ==== the dado, round every wall that is not a counter, and round the closet, broken only by the doors ===============
  const LDOOR = [DOOR - 1.89, DOOR + 1.89, 31, 32.5], CDOOR = [-27, -25.5, 39 - 0.39, 41.6 + 0.39];
  dadoRound(K, f.fr(0, 0, F, 0), [[X1, Y1 - 2.0], [X1, Y0], [X0, Y0], [X0, Y1 - 2.0]], [LDOOR, CDOOR]);
  dadoRound(K, f.fr(0, 0, C.floor, 0), [[C.X0, C.Y0], [C.X0, C.Y1], [C.X1, C.Y1], [C.X1, C.Y0]], [CDOOR], { closed: true });
  // ==== the west wall: the ironing, the peg rail =====================================================================
  const IB = Wf(38.1);                                                 // x = 38.1 - Y (Y 36.0 .. 40.2: the washer has 2.7 ft clear before it)
  ironingBoard(K, IB, 1.05);
  f.framed(Wf(38.3), 0, 5.35, 2.4, 1.6, 'la_hokusai_stretching_cloth', { frame: M.OAK, title: 'Women on a Veranda Stretching Cloth to Dry',
    kicker: 'Katsushika Hokusai, about 1799', text: 'A surimono, a privately printed woodblock print for the New Year: women on a veranda pull a long bolt of cloth straight to dry in the wind over the river.', foot: 'Art Institute of Chicago, 1925.3292 (CC0).' });
  const PR = Wf(34.8);                                                 // x = 34.8 - Y
  pegRail(K, PR, -1.4, 2.0, 5.6, [-1.1, -0.1, 0.9, 1.75]);
  apron(K, PR, -1.1, 5.6, M.BLUE); stringBag(K, PR, -0.1, 5.6); washboard(K, PR, 0.9, 5.6);
  K.stool(f.fr(-38.65, 34.75, F, 3), 0, 0, { h: 2.05, wood: M.OAK });
  hamper(K, f.fr(-38.55, 33.0, F, 0), 0, 0, 0.62, 2.0);

  // ==== the folding table, and over it the laylight; the Sheila Maid over the west aisle =================================
  const TC = [DOOR, 41.2], I = f.fr(TC[0], TC[1], F, 0);
  const tb = foldingTable(K, I, 4.2, 2.2);
  stack(K, I, -1.3, 0.05, tb.top, 5, [M.LINEN, M.LINEN, M.BLUE, M.LINEN, M.LINEN2], { w: 1.05, d: 0.8, t: 0.095, fine: true });
  basket(K, I, 0.55, 0.0, tb.top, 1.6, 1.1, 0.55, M.LINEN, { heap: 0.14, fine: true });
  stack(K, I, 1.72, 0.02, tb.top, 1, [M.BLUE], { w: 0.6, d: 0.95, t: 0.05, fine: true });      // a tea towel, pressed and folded
  for (const [x, fill] of [[-1.28, M.TOWEL], [0, M.LINEN2], [1.28, null]]) basket(K, I, x, 0, tb.shelf, 1.1, 1.4, 0.8, fill);
  const LL = f.fr(TC[0], TC[1], F, 0), lay = laylightFrame(K, LL, 5.4, 3.4, H, 3, 2);
  f.lamp(TC[0], TC[1], F + 7.1, { power: 0.95, kind: 'lantern' }).r0 = 2.4;      // the one lamp the engine lights here: as if from the laylight
  const RKY = 42.6, RK = f.fr(-37.0, RKY, F, 1);                                  // x = Y - RKY, y = -(X + 37)
  sheilaMaid(K, RK, 5.0, 6.9, H, Y0 - RKY, 4.4);
  K.hangingTowel(RK, -0.6, 0, 6.9, 2.8, 0.82, M.LINEN);
  K.hangingTowel(RK, 1.6, -0.6, 6.9, 0.75, 0.62, M.BLUE); K.hangingTowel(RK, 0.7, -0.6, 6.9, 0.75, 0.62, M.LINEN);
  K.hangingTowel(RK, -1.6, 0.6, 6.9, 1.05, 0.58, M.LINEN2); K.hangingTowel(RK, 1.5, 0.3, 6.9, 0.9, 0.7, M.TOWEL);

  // ==== the east wall: towel shelves; the clock over the closet's door ================================================
  const ES = f.fr(X1 - 0.17, 35.325, F, 1), bay = shelving(ES, 6.05, 1.25, [0.32, 1.55, 2.8, 4.05, 5.3, 6.55], 7.4, 2);      // x = Y - 35.325
  for (let i = 0; i < 2; i++) {
    const x = bay(i);
    basket(K, ES, x - 0.72, 0.62, 0.32, 1.3, 1.0, 0.85, i ? M.LINEN2 : M.TOWEL); basket(K, ES, x + 0.72, 0.62, 0.32, 1.3, 1.0, 0.85, i ? null : M.LINEN);
    for (const dx of [-0.72, 0.72]) stack(K, ES, x + dx, 0.6, 1.55, 3, i ? [M.TOWEL2, M.TOWEL, M.TOWEL2, M.TOWEL] : [M.TOWEL, M.TOWEL, M.TOWEL, M.TOWEL], { w: 1.15, d: 0.95, t: 0.17 });
    for (const dx of [-0.72, 0.72]) stack(K, ES, x + dx, 0.6, 2.8, 4, [M.LINEN, M.BLUE, M.LINEN, M.LINEN], { w: 1.15, d: 0.95, t: 0.14 });
  }
  { const x0 = bay(0), x1 = bay(1);
    jar(K, ES, x0 - 0.9, 0.55, 4.05, 0.62, 0.2, 'c#f5f2ea/0.9'); jar(K, ES, x0 - 0.35, 0.55, 4.05, 0.55, 0.18, 'c#b48a58/0.8', 0.8); jar(K, ES, x0 + 0.2, 0.55, 4.05, 0.48, 0.17, 'c#efe6cf/0.9', 0.7);
    K.soapDish(ES, x0 + 0.85, 0.6, 4.05);
    radio(K, ES, x1 - 0.35, 0.6, 4.05); K.pottedPlant(ES, x1 + 0.85, 0.72, 4.05, 'leafy', { size: 0.5, pot: 'c#d8cfc0/0.6', block: false });
    stack(K, ES, x0 - 0.5, 0.6, 5.3, 3, [M.WOOL, M.LINEN, M.WOOL2], { w: 1.2, d: 0.9, t: 0.16 }); basket(K, ES, x0 + 0.75, 0.6, 5.3, 1.0, 0.85, 0.6, M.BLUE);
    stack(K, ES, x1 - 0.6, 0.6, 5.3, 4, [M.TOWEL, M.TOWEL2, M.TOWEL, M.TOWEL], { w: 1.1, d: 0.9, t: 0.15 }); jug(K, ES, x1 + 0.7, 0.6, 5.3, 0.75);
    basket(K, ES, x0, 0.6, 6.55, 1.6, 0.95, 0.65, null); basket(K, ES, x1, 0.6, 6.55, 1.6, 0.95, 0.65, M.LINEN2); }
  const CL = E(40.3);
  f.sign(CL, 0, 7.75, 0.66, 0.66, (g, w) => {
    const c = w / 2; g.fillStyle = '#b8955e'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#f7f3ea'; g.beginPath(); g.arc(c, c, c * 0.99, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1d1a17'; g.lineWidth = w * 0.012; g.beginPath(); g.arc(c, c, c * 0.86, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#1d1a17'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${Math.round(w * 0.11)}px ${D.F.goudy}`;
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), c + Math.sin(a) * c * 0.68, c - Math.cos(a) * c * 0.68 + w * 0.008); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = c * (i % 5 ? 0.8 : 0.77); g.lineWidth = i % 5 ? 1 : 2.5; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * c * 0.85, c - Math.cos(a) * c * 0.85); g.stroke(); }
  }, { y: 0.05, rough: 0.4, text: 'the clock' });
  K.put(CL, M.OAK, K.geom.lathe([[0.36, 0], [0.47, 0], [0.48, 0.05], [0.45, 0.1], [0.38, 0.1], [0.36, 0.08]], { seg: 28 }), { rx: -Math.PI / 2, at: [0, 0, 7.75] });
  K.put(CL, M.OAK, K.geom.lathe([[0, 0], [0.37, 0], [0.37, 0.04], [0, 0.04]], { seg: 28 }), { rx: -Math.PI / 2, at: [0, 0, 7.75] });

  // ==== the south wall inside: lost socks on a line of pegs (the room's one joke) ================================
  { const So = S(-29.3), z = 5.0;
    for (const x of [-1.25, 1.25]) K.put(So, M.BRASS, K.geom.sweep([[x, 0.01, z], [x, 0.12, z], [x, 0.14, z + 0.06]], 0.02, { seg: 6, bend: true }));
    K.put(So, M.CORD, K.geom.sweep(Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [-1.25 + 2.5 * u, 0.12, z - Math.sin(u * Math.PI) * 0.08]; }), 0.009, { seg: 3 }));
    const sock = (x, col, flip) => { const zz = z - Math.sin(((x + 1.25) / 2.5) * Math.PI) * 0.08;
      K.put(So, col, sockGeo({ to: flip ? -1 : 1, foot: 0.33, long: 0.56 + 0.12 * Math.abs(Math.sin(x * 9)) }), { at: [x, 0.13, zz + 0.03], ry: (flip ? 1 : -1) * 0.05 });
      So.box(M.OAK, x - 0.03, x + 0.03, 0.06, 0.2, zz - 0.07, zz + 0.1); };
    sock(-0.9, 'c#b5835f/0.95', false); sock(-0.25, 'c#7a93ad/0.95', false); sock(0.35, 'c#e9e2d2/0.95', false); sock(1.05, 'c#8f9f86/0.95', true);
    f.sign(So, 0, 6.0, 2.3, 0.62, (g, w, h) => {
      g.fillStyle = '#f3ecdc'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#7a93ad'; g.lineWidth = h * 0.04; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2f3e52';
      g.font = `600 ${Math.round(h * 0.36)}px ${D.F.caveat}`; g.fillText('Lost socks', w / 2, h * 0.36);
      g.font = `italic ${Math.round(h * 0.24)}px ${D.F.goudy}`; g.fillStyle = '#5d4a36'; g.fillText('seeking their sole mates', w / 2, h * 0.72);
    }, { board: 'c#e9e0cc/0.7', thick: 0.04, text: 'Lost socks, seeking their sole mates' });
  }
  // ==== on the landing: LAUNDRY in tin letters, standing along the top of the door's frame ================================
  { const P = f.fr(DOOR, Y0 - 1.0, F, 2), top = 7.36, hw = 1.9;      // (the landing's side of the wall, its face at Y 31; the casing's head comes to 7.36)
    // a ledge on it, deep enough to stand them on
    K.put(f.fr(0, 0, F, 0), 'oak_light', band([[DOOR + hw, Y0 - 1], [DOOR - hw, Y0 - 1]], [[-0.02, top - 0.11], [0.125, top - 0.11], [0.15, top - 0.085], [0.2, top - 0.05], [0.245, top - 0.045], [0.25, top - 0.035], [0.25, top + 0.005], [0.24, top + 0.015], [-0.02, top + 0.015]]));
    f.later(async ctx => {
      await document.fonts?.load?.(`900 100px ${D.F.fraunces}`).catch(() => {});
      // (hot pink, lime, white: paint only, no light of their own. The lamps here are amber and the picture's tones pale what is
      // bright, so the pink is mixed toward blue and the lime toward green, and FULL is how much of the light each paint gives back)
      const L = standingLetters('LAUNDRY', { h: 0.6, deep: 0.11, font: `900 ${D.F.fraunces}`, leans: 4, seed: 12, gap: 0.1, ledge: { w: 3.72, deep: 0.235 }, margin: 0.11 }), INK = ['#ff00c8', '#6cf000', '#f2f5ff'], FULL = [1.5, 1.7, 1.15], TIN = [0, 1, 2, 0, 1, 2, 0].map(i => INK[i]), edge = new THREE.Color('#57504a'), q = new THREE.Color();
      const parts = L.letters.map((g, i) => {      // enamel: worn through to the tin along the edges, and here and there on the face
        const p = g.attributes.position, c = new Float32Array(p.count * 3), face = new THREE.Color(TIN[i]).multiplyScalar(FULL[i % 3]);
        for (let k = 0; k < p.count; k++) { const w = Math.sin(p.getX(k) * 61 + i) * Math.sin(p.getZ(k) * 83 + i * 2); q.copy(face).lerp(edge, (Math.abs(g.attributes.normal.getY(k)) < 0.9 ? 0.1 : 0) + (w > 0.9 ? 0.2 : 0)); q.toArray(c, k * 3); }
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g.index ? g.toNonIndexed() : g;
      });
      const place = (x, y, z) => { const [X, Y] = P.map(x, y); return f.world(X, Y, P.h + z); }, g = mergeGeometries(parts), p = g.attributes.position, c0 = place(0, 0.1, top + 0.3), zone = ctx.zoneAt(c0.x, c0.y, c0.z, 1);
      // the shade they throw on the stone behind them: their own outline, soft, a little higher and to one side (the candles of the landing stand lower than they do)
      { const c2 = document.createElement('canvas'), W2 = L.width + 0.5, H2 = 1.0, S = 1024 / W2; c2.width = 1024; c2.height = Math.round(H2 * S); const q = c2.getContext('2d'); q.filter = `blur(${(0.03 * S).toFixed(1)}px)`; q.fillStyle = '#140a05'; q.beginPath();
        const X = i => (p.getX(i) + W2 / 2 + 0.06) * S, Y = i => c2.height - (p.getZ(i) + 0.1 + 0.11) * S; for (let i = 0; i < p.count; i += 3) { if (g.attributes.normal.getY(i) < 0.9) continue; q.moveTo(X(i), Y(i)); q.lineTo(X(i + 1), Y(i + 1)); q.lineTo(X(i + 2), Y(i + 2)); q.closePath(); } q.fill();
        const V = [[-W2 / 2, 0], [W2 / 2, 0], [W2 / 2, H2], [-W2 / 2, H2]].map(([x, z]) => place(x, 0.05, top + 0.015 - 0.1 + z)), six = [0, 1, 2, 0, 2, 3], sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.Float32BufferAttribute(six.flatMap(i => [V[i].x, V[i].y, V[i].z]), 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(six.flatMap(i => [[0, 0], [1, 0], [1, 1], [0, 1]][i]), 2));
        const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c2), color: 0, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.name = 'letters shade'; ctx.scene.add(m); ctx.track?.(m, zone); }
      for (let k = 0; k < p.count; k++) { const w = place(p.getX(k), (0.235 - L.deep) / 2 + p.getY(k), top + 0.015 + p.getZ(k)); p.setXYZ(k, w.x, w.y, w.z); } g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMapIntensity: 0.4 })); m.name = 'laundry letters'; m.castShadow = m.receiveShadow = true; ctx.scene.add(m); ctx.track?.(m, zone);
      // the shade they lay on the ledge (seen only from above: from below it showed through, as a pale band across their feet)
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 32; const d = cv.getContext('2d'); d.filter = 'blur(4px)'; d.fillStyle = 'rgba(20,12,6,.6)'; for (const [x, w] of L.lie) d.fillRect((x / L.width * 0.94 + 0.5) * 512, 8, w / L.width * 0.94 * 512, 15);
      const hx = L.width / 0.94 / 2, Q = [[-hx, 0.03], [hx, 0.03], [hx, 0.245], [-hx, 0.245]].map(([x, y]) => place(x, y, top + 0.018)), UV = [[0, 0], [1, 0], [1, 1], [0, 1]], sg = new THREE.BufferGeometry(), six = [0, 1, 2, 0, 2, 3];
      sg.setAttribute('position', new THREE.Float32BufferAttribute(six.flatMap(k => [Q[k].x, Q[k].y, Q[k].z]), 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(six.flatMap(k => UV[k]), 2));
      sg.computeVertexNormals();
      const sm = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: 0, transparent: true, depthWrite: false, side: sg.attributes.normal.getY(0) > 0 ? THREE.FrontSide : THREE.BackSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sm.name = 'letters shade'; ctx.scene.add(sm); ctx.track?.(sm, zone);
    });
  }

  // ==== THE LINEN CLOSET ===============================================================================================
  { const CF = C.floor, CN = f.fr(-23.0, C.Y1 - 0.17, CF, 2), CE = f.fr(C.X1 - 0.17, 40.0, CF, 1);      // north (x = -23 - X), east (x = Y - 40)
    const zc = [0.32, 1.65, 2.95, 4.25, 5.55, 6.85];
    const bN = shelving(CN, 5.9, 1.45, zc, 8.15, 2), bE = shelving(CE, 6.9, 1.45, zc, 8.15, 2);
    const tags = [];
    const fill = (fr, bx, k) => {
      for (let i = 0; i < 2; i++) {
        const x = bx(i), lo = (a, b) => [x - 0.68, x + 0.68].forEach((xx, j) => a(xx, j, b));
        lo((xx, j) => basket(K, fr, xx, 0.75, zc[0], 1.18, 1.15, 0.9, j ? M.LINEN2 : M.WOOL));
        lo((xx, j) => stack(K, fr, xx, 0.72, zc[1], 3, j ? [M.WOOL2, M.WOOL] : [M.WOOL, M.WOOL3, M.WOOL], { w: 1.2, d: 1.1, t: 0.3 }));      // blankets
        lo((xx) => stack(K, fr, xx, 0.72, zc[2], 5, [M.LINEN, M.LINEN, M.BLUE, M.LINEN, M.LINEN], { w: 1.2, d: 1.05, t: 0.16 }));      // sheets
        lo((xx, j) => stack(K, fr, xx, 0.72, zc[3], 4, j ? [M.TOWEL2, M.TOWEL, M.TOWEL2, M.TOWEL] : [M.TOWEL, M.TOWEL, M.TOWEL, M.TOWEL], { w: 1.2, d: 1.0, t: 0.22 }));
        lo((xx, j) => { basket(K, fr, xx, 0.75, zc[4], 1.15, 1.05, 0.6, j ? M.LINEN : null); tags.push([fr, xx, 1.3, zc[4] + 0.35]); });
        lo((xx, j) => stack(K, fr, xx, 0.72, zc[5], 2, [M.TOWEL, M.TOWEL], { w: 1.2, d: 1.05, t: 0.36 }));      // spare robes, folded
      }
    };
    fill(CN, bN, 0); fill(CE, bE, 1);
    const LABELS = ['TEA TOWELS', 'NAPKINS', 'PILLOWCASES', 'GUEST SOAP', 'CANDLES', 'DUSTERS', 'LAVENDER', 'SPARE SOCKS'];
    tags.forEach(([fr, x, y, z], i) => f.sign(fr.sub(x, y + 0.02, 0, 0), 0, z, 0.62, 0.24, (g, w, h) => {
      g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a7a62'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = '#2b2620'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${Math.round(h * 0.52)}px ${D.F.caveat}`; g.fillText(LABELS[i % LABELS.length].toLowerCase().replace(/^./, c => c.toUpperCase()), w / 2, h * 0.55, w * 0.9);
    }, { text: LABELS[i % LABELS.length] }));
    // a robe on a hook between the door and the shelves (there is room for one); brooms on a peg rail on the south wall; the step stool; the light
    const RW = f.fr(C.X0, 42.72, CF, 3);                                // x = 42.72 - Y
    K.put(RW, M.BRASS, K.geom.sweep([[0, 0.0, 6.05], [0, 0.1, 6.0], [0, 0.18, 6.0], [0, 0.23, 6.06], [0, 0.23, 6.12]], 0.022, { seg: 8, bend: true })); K.coatOnPeg(RW, 0, 0.12, 6.0, M.TOWEL, 'robe');
    const BR = f.fr(-23.7, C.Y0, CF, 0);                                 // x = X + 23.7
    pegRail(K, BR, -2.1, 2.1, 5.6, [-1.6, -0.6, 0.5, 1.5]);
    broom(K, BR, -1.6, 5.6); beater(K, BR, -0.6, 5.6); dustpan(K, BR, 0.3, 5.6); broom(K, BR, 1.5, 5.6);
    stepStool(f.fr(-22.25, 37.45, CF, 1), 0, 0);
    K.ceilingLight(f.fr(-23.7, 40.3, CF, 0), 0, 0, C.ceil - CF, { kind: 'schoolhouse', lit: true, drop: 1.3 });
    const lp = K.lamps[K.lamps.length - 1]; if (lp) { lp.kind = 'lantern'; lp.power = 0.55; }      // (on at every hour: it is a cupboard)
  }

  // ==== what is drawn on canvases, glows and moves ======================================================================
  const mapPt = (fr, x, y, z) => { const [X, Y] = fr.map(x, y); return [X, Y, fr.h + z]; };
  const wD = mapPt(MB, ...washer.door), dD = mapPt(MB, ...dryer.door), wL = mapPt(MB, ...washer.lamp), dL = mapPt(MB, ...dryer.lamp);
  const mouth = mapPt(SK, 0, 1.05, 3.75), tapAt = mapPt(SK, 0, 0.5, 4.0);
  f.later(ctx => {
    const Wp = (X, Y, h) => f.world(X, Y, h);
    for (const room of [R, C]) paintedCeiling(ctx, Wp, room);
    hexFloor(ctx, Wp, { X0: X0, X1: C.X1, Y0: Y0, Y1: Y1, h: F + 0.03, rooms: [[X0 + 0.01, X1, Y0 + 0.02, Y1 - 0.01, 'laundry'], [C.X0, C.X1 - 0.01, C.Y0 + 0.01, C.Y1 - 0.01, 'closet']], panel: { X: DOOR, Y: 36.5 } });
    // the picture light at work: on the canvas, on the paper round it, and on the tiles below (the rest of that wall a shade darker than the others)
    { const at = (y, z) => Wp(...SK.map(0, y), SK.h + z), p = at(0.062, 5.85), q = at(1.062, 5.85), rotY = Math.atan2(q.x - p.x, q.z - p.z), lampZ = 5.85 + PH / 2 + 0.17 + 0.3;
      litPicture(ctx, { url: '../site/assets/art/la_morisot_laundry.jpg', at: p, rotY, w: PW, h: PH, day: [0xf4f6ff, 0.55], night: [0xfff0dc, 0.46], rest: 0.46 });
      litWall(ctx, { at: at(0.034, 6.11), rotY, w: X1 - X0 - 0.02, h: 4.6, lamp: [0, lampZ - 6.11], reach: [3.9, 5.8], far: 0.48 }); litWall(ctx, { at: at(0.072, 3.38), rotY, w: X1 - X0 - 0.06, h: 0.68, lamp: [0, lampZ - 3.38], reach: [4.4, 13], far: 0.52 }); }
    wallpaper(ctx, Wp, { y: Y1 - 0.02, tw: 1.443, th: 1.458, url: '../site/assets/tex/laundry_willow_bough.jpg', room: R,
      rects: [[X0, X1, F + 3.8, F + 8.42]] });
    laylight(ctx, Wp, { X0: TC[0] + lay.inner[0], X1: TC[0] + lay.inner[1], Y0: TC[1] + lay.inner[2], Y1: TC[1] + lay.inner[3], h: F + lay.zg, panes: lay.panes.map(([a, b, c, d]) => [TC[0] + a, TC[0] + b, TC[1] + c, TC[1] + d]) });
    machines(ctx, Wp, [{ kind: 'washer', X: wD[0], Y: wD[1], h: wD[2], axis: [0, -1], r: washer.r, depth: 1.25, lamp: wL }, { kind: 'dryer', X: dD[0], Y: dD[1], h: dD[2], axis: [0, -1], r: dryer.r, depth: 1.25, lamp: dL }]);
    tap(ctx, Wp, { mouth, floor: F + 2.25, at: tapAt });
    clockFace(ctx, Wp);
  });
  // the clock's face: white enamel, black numerals, on the lettering sheet; its hands are laundry_fx.js's
  function clockFace(ctx, Wp) { clock(ctx, Wp, { at: [X1 - 0.07, 40.3, F + 7.75], out: [-1, 0], r: 0.33 }); }
}
