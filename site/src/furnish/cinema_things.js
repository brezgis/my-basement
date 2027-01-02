// What people have left in the cinema, and what it works with: the piano beside the stage, a coat and a scarf, a blanket,
// opera glasses, ticket stubs, some popcorn on the floor, a path worn in the carpet, film cans and umbrellas.
// Frame C as in cinema.js. turned(x, y, z, deg) gives a frame anywhere in the room.
import * as THREE from 'three';
import { F } from 'shared/fonts.js';
import { uprightPiano } from 'shared/kit/piano.js';
import { drape } from 'shared/kit/drape.js';
import { makeBelongings } from 'shared/kit/belongings.js';
import { CINEMA } from '../buildings/cinema.js';

const BRASS = 'c#b08d4a/0.3/1', TIN = 'c#b4b2a8/0.42/0.7', FONT = F.goudy, DROP = CINEMA.drop, rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// The posters: side, alcove, picture, width, height, title, maker and year, a few words, a note, and the height of the middle
// A warm sheet hangs opposite a cool one, and never two loud ones side by side
const POSTERS = [
  ['L', 0, 'poster_pecheur_d_islande', 2.200, 3.044, 'Pêcheur d’Islande', 'Henri-Edmond Rudaux, 1924', 'A fisherman from Brittany says goodbye before he sails to the waters of Iceland. Jacques de Baroncelli made the film after the novel by Pierre Loti.'],
  ['L', 1, 'poster_les_vampires', 1.993, 3.050, 'Les Vampires', 'Achille Mauzan, 1916', 'Louis Feuillade made this story of a band of thieves in many parts for Gaumont. This sheet is for the part called Les Yeux qui fascinent, and the woman in black is played by Musidora.'],
  ['L', 2, 'poster_conquete_du_pole', 2.007, 3.050, 'À la conquête du Pôle Nord', 'France, 1912', 'The sun has a face, and the whole Arctic lies below a balloon. The sheet calls the film a fantastic adventure after the imagination of Jules Verne.', 'Wikimedia Commons names it as a poster for The Conquest of the Pole by Georges Méliès. The sheet itself does not name him, so it is not certain that it belongs to his film.'],
  ['L', 3, 'poster_inhumaine', 2.200, 2.960, 'L’Inhumaine', 'Georges Djo-Bourgeois, 1924', 'Marcel L’Herbier’s film is about a singer whom many men admire and who cares for none of them. Painters and architects of the time built its rooms, and the poster is made of the same shapes.'],
  ['L', 4, 'poster_phono_cinema_theatre', 1.272, 2.500, 'Phono-Cinéma-Théâtre', 'François Flameng, 1900', 'At the Exposition of 1900 in Paris one could see famous actors and singers move on a screen and hear them from a phonograph. The list names Sarah Bernhardt first.', null, 6.35],
  ['R', 0, 'lumiere_poster_1895', 1.95, 2.602, 'The first poster for the cinema', 'Henri Brispot, 1895', 'People crowd to a door where the brothers Lumière show moving pictures. On the evening of 28 December 1895 they showed them to a paying public in a room under the Grand Café in Paris.'],
  ['R', 1, 'poster_filibus', 2.200, 3.044, 'Filibus', 'Italy, 1915', 'Filibus is a thief with many faces who comes down from an airship in a basket. The film was made by Mario Roncoroni.', 'The sheet belongs to the Eye Filmmuseum in Amsterdam.'],
  ['R', 2, 'poster_poule_aux_oeufs_d_or', 2.200, 2.823, 'La Poule aux œufs d’or', 'Cândido de Faria, 1905', 'A hen that lays golden eggs makes her owner rich, and it does him no good. Gaston Velle made the film for Pathé, with tricks and painted colours.', 'The sheet belongs to the Eye Filmmuseum in Amsterdam.'],
  ['R', 3, 'poster_sherlock_jr', 1.936, 3.050, 'Sherlock Jr.', 'United States, 1924', 'Buster Keaton plays a man who shows films and wishes to be a detective. He falls asleep at his work and walks into the picture on the screen.', 'The poster was printed in colour. Only a copy in black and white could be found.'],
  ['R', 4, 'poster_big_business', 2.127, 3.050, 'Big Business', 'United States, 1929', 'Stan Laurel and Oliver Hardy sell Christmas trees from door to door in California. One customer does not want a tree, and the afternoon becomes expensive for everybody.'],
];

export function things(f, C, P, turned, seats, tables, backAt) {
  const K = f.kit, B = makeBelongings(K), { lathe, merge, bev, sweep, xf } = K.geom;
  const piano = P.frame(26.3, 'L', 0.16); const from = K.lamps.length; uprightPiano(K, piano, { score, lamp: 0.34, metal: BRASS }); const pianoLamp = K.lamps[from];
  { const [X, Y] = piano.map(0, 2.95), s = K.frAt(X, Y, piano.h, piano.q * 90 + 180); K.put(s, 'walnut', merge([lathe([[0, 1.36], [0.56, 1.36], [0.58, 1.42], [0.56, 1.5], [0, 1.5]], { seg: 36 }), lathe([[0, 0.42], [0.1, 0.42], [0.13, 0.52], [0.07, 0.62], [0.06, 1.2], [0.13, 1.36], [0, 1.36]], { seg: 20 }), ...[0, 1, 2].map(i => xf(sweep([[0.05, 0, 0.55], [0.3, 0, 0.42], [0.45, 0, 0.12], [0.58, 0, 0.03]], (t, j) => [0.06, 0.05, 0.045, 0.04][j], { seg: 10, caps: true }), { rz: i * 2.094 + 0.5 }))]));
    K.put(s, 'worn_plush#74484f', lathe([[0, 1.5], [0.52, 1.5], [0.57, 1.56], [0.56, 1.64], [0.46, 1.7], [0, 1.72]], { seg: 36 })); s.block(-0.5, 0.5, -0.5, 0.5, 0, 1.7, { low: true }); }

  // a woollen throw and a scarf over the back of the first seat, and a blanket over the arm of another. Each lies on the seat's own shape
  { const over = (w, a0, a1, front, rear, o, bands) => { const UP = [0, 0.15, 0.3, 0.42, 0.54, 0.64, 0.73, 0.81, 0.875, 0.925, 0.96, 0.982, 0.994, 1].map(t => [front + (1 - front) * t, 1]), DN = UP.slice(0, -1).reverse().map(([b]) => [rear + (1 - rear) * (b - front) / (1 - front), -1]);
      for (const [mat, part] of bands) K.put(w, mat, drape((u, [b, face]) => backAt(a0 + (a1 - a0) * u, b, face, true), { rows: [...UP, ...DN], up: [0, 0.4, 9], part, ...o })); };
    over(seats[0], -0.94, -0.15, 0.5, 0.36, { nu: 28, fold: 0.045, waves: 3.5, seed: 2 }, [['wool#6e7468', [0.12, 0.88]], ['wool#a98f66', [0, 0.12]], ['wool#a98f66', [0.88, 1]]]);
    over(seats[0], 0.3, 0.52, 0.44, 0.52, { nu: 8, fold: 0.03, waves: 1.2, seed: 5, thick: 0.035 }, [['wool#7d4f3f', [0, 1]]]);
    const r = 0.385, rows = [...[0.8, 1.05, 1.3, 1.55, 1.8].map(z => [-r, z]), ...Array.from({ length: 13 }, (_, i) => { const t = Math.PI * (1 - i / 12); return [r * Math.cos(t), 2.02 + r * Math.sin(t)]; }), [r, 1.93], [r, 1.84], [r - 0.01, 1.76]], arm = part => drape((u, [x, z]) => [1.38 - x, 1.15 + 1.45 * u, z], { rows, up: [1.38, 1.9, 9], nu: 26, fold: 0.05, waves: 3, seed: 7, part });
    K.put(seats[4], 'wool#8d9a8c', arm([0.1, 1])); K.put(seats[4], 'wool#5f4047', arm([0, 0.1])); }
  B.glove(turned(7.7, 17.0, 0, 20), 0, 0, 0.012, 'c#4a342a/0.7', { rz: 0.6 });

  // opera glasses on one small table, and stubs of tickets there and on the floor
  { const t = tables[0], z = 1.85, tube = s => merge([lathe([[0.05, 0], [0.085, 0], [0.085, 0.1], [0.068, 0.12], [0.06, 0.24], [0.07, 0.25], [0.07, 0.3], [0.05, 0.3]], { seg: 24 }).rotateX(-Math.PI / 2).translate(s * 0.1, 0.12, 0.085)]); K.put(t, 'c#d8cdb4/0.3', merge([tube(-1), tube(1)]), { rz: 0.5, at: [0.14, 0.02, z] });
    K.put(t, BRASS, merge([bev(-0.05, 0.05, -0.06, -0.03, 0.06, 0.1, 0.005), bev(-0.05, 0.05, 0.06, 0.09, 0.06, 0.1, 0.005), ...[-1, 1].map(s => lathe([[0.052, 0], [0.09, 0], [0.09, 0.025], [0.052, 0.025]], { seg: 24 }).rotateX(-Math.PI / 2).translate(s * 0.1, 0.125, 0.085))]), { rz: 0.5, at: [0.14, 0.02, z] }); }
  const stub = (fr, x, y, z, rz) => K.put(fr, 'c#c9b98f/0.9', bev(-0.11, 0.11, -0.055, 0.055, 0, 0.004, 0.001), { rz, at: [x, y, z] });
  stub(tables[0], -0.22, 0.2, 1.832, 0.5); stub(tables[3], 0.16, -0.2, 1.832, -0.9); stub(tables[3], 0.22, -0.1, 1.838, 0.2); stub(C, 1.1, 4.7, DROP + 0.012, 1.1); stub(C, -7.6, 12.2, DROP + 0.012, 0.3); stub(C, 7.3, 18.9, 0.012, 2.0);

  // popcorn that missed: a little by the machine, and a few along the way to the seats
  { const r = rng(91), bit = (x, y, z) => { const s = 0.026 + 0.016 * r(), g = merge([0, 1, 2].map(i => new THREE.IcosahedronGeometry(s * (1 - 0.18 * i), 1).translate((r() - 0.5) * s * 1.5, (r() - 0.5) * s * 1.5, s * 0.6 + r() * s * 0.5))); return g.translate(x, y, z); }, all = [];
    for (let i = 0; i < 9; i++) all.push(bit(-5.4 + 0.5 * r(), 1.25 + 0.7 * r(), DROP + 3.05)); for (let i = 0; i < 17; i++) { const q = r(); all.push(bit(-6.2 + 1.6 * r() + q * 1.2, 2.35 + 3.0 * q * q, DROP + 0.01)); } K.put(C, 'c#eadcb0/0.9', merge(all)); }

  // cans of film by the stage, with one lid off, and the umbrellas in the corner behind the bar
  { const t = turned(9.7, 28.3, 0, 15), can = (x, y, z, r, rz = 0) => { K.put(t, TIN, lathe([[0, 0], [r, 0], [r + 0.012, 0.012], [r + 0.012, 0.075], [r + 0.02, 0.08], [r + 0.02, 0.15], [r, 0.162], [r - 0.06, 0.162], [r - 0.08, 0.15], [0, 0.15]], { seg: 44 }), { at: [x, y, z] }); K.put(t, 'c#d9cba6/0.9', bev(-0.24, 0.24, -0.09, 0.09, 0.15, 0.154, 0.001), { rz, at: [x, y, z] }); };
    [[0, 0, 0.58], [0.05, 0.02, 0.58], [-0.03, 0.05, 0.58], [0.02, -0.03, 0.46], [-0.06, 0.02, 0.46]].forEach(([x, y, r], i) => can(x, y, i * 0.165, r, i * 1.3)); t.block(-0.6, 0.6, -0.6, 0.6, 0, 0.9, { low: true });
    // a paper label round the front of each can, and on the top one a reel with some film still on it
    [0, 1, 2].forEach(i => K.put(t, 'c#d9cba6/0.9', sweep(Array.from({ length: 9 }, (_, k) => { const a = -1.95 + i * 0.25 + k * 0.09; return [0.603 * Math.cos(a) + [0, 0.05, -0.03][i], 0.603 * Math.sin(a) + [0, 0.02, 0.05][i], i * 0.165 + 0.04]; }), 0.028, { seg: 6 })));
    const disc = z => merge([lathe([[0.36, z], [0.42, z], [0.42, z + 0.012], [0.36, z + 0.012]], { seg: 44 }), lathe([[0.05, z], [0.13, z], [0.13, z + 0.012], [0.05, z + 0.012]], { seg: 24 }), ...[0, 1, 2, 3, 4].map(k => bev(0.1, 0.38, -0.045, 0.045, z, z + 0.012, 0.003).rotateZ(k * 1.2566))]);
    K.put(t, TIN, merge([disc(0), disc(0.115), lathe([[0.05, 0], [0.09, 0], [0.09, 0.12], [0.05, 0.12]], { seg: 20 })]), { at: [-0.06, 0.02, 0.83] }); K.put(t, 'c#2b211c/0.35', lathe([[0.09, 0.013], [0.3, 0.013], [0.3, 0.114], [0.09, 0.114]], { seg: 44 }), { at: [-0.06, 0.02, 0.83] }); }
  K.umbrellaStand(turned(10.38, 0.62, DROP, 0), 0, 0);

  // a poster in each alcove, all with their middles on one line, each under its own small lamp
  POSTERS.forEach(([side, i, slug, w, tall, title, kicker, text, foot, z = 4.95]) => { const a = P.frame(CINEMA.panels[i], side, -0.3); f.framed(a, 0, z, w, tall, slug, { frame: 'walnut#5a3e2c', mat: 0, border: 0.13, title, kicker, text, foot: `${foot ?? ''} The picture comes from Wikimedia Commons and is in the public domain in the United States.`.trim(), reach: 7 });
    K.pictureLight(a, 0, z + tall / 2 + 0.13, { w: Math.min(1.3, w * 0.7), power: 0.22, metal: BRASS }); });
  return { piano, lamps: [pianoLamp] };
}

// The music on the desk: the opening tune of Satie's first Gymnopédie over a bass that is only hinted at
function score(g, w, h) {
  g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,50,30,.16)'; g.fillRect(w / 2 - 2, 0, 4, h); g.strokeStyle = g.fillStyle = '#3a2f26'; const S = h * 0.021;
  g.textAlign = 'center'; g.font = `${h * 0.07}px ${FONT}`; g.fillText('Gymnopédie No. 1', w * 0.25, h * 0.1); g.font = `italic ${h * 0.045}px ${FONT}`; g.fillText('Erik Satie', w * 0.25, h * 0.16);
  const TUNE = [[], [], [], [], [[1, 4], [2, 6]], [[0, 5], [1, 4], [2, 1]], [[0, 0], [1, 1], [2, 2]], [[0, -1, 1]]];      // (steps above the middle line of the staff)
  for (const page of [0, 1]) for (let row = 0; row < (page ? 4 : 3); row++) { const x0 = w * (0.04 + page * 0.5), x1 = x0 + w * 0.42, y = h * ((page ? 0.14 : 0.3) + row * 0.22), bars = 2; g.lineWidth = Math.max(1, h * 0.0022);
    for (const d of [0, 6]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x0, y + (i + d) * S); g.lineTo(x1, y + (i + d) * S); g.stroke(); }
    for (let b = 0; b <= bars; b++) { const x = x0 + (x1 - x0) * b / bars; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 10 * S); g.stroke(); }
    for (let b = 0; b < bars; b++) { const n = page * 6 + row * 2 + b, X = q => x0 + (x1 - x0) * (b + 0.16 + q * 0.28) / bars, head = (x, v, open) => { g.beginPath(); g.ellipse(x, v, S * 0.62, S * 0.45, -0.3, 0, 7); open ? g.stroke() : g.fill(); }; for (const [q, v, long] of TUNE[n % 8]) { const yy = y + (2 - v / 2) * S; head(X(q), yy, long); g.beginPath(); g.moveTo(X(q) + S * 0.55, yy); g.lineTo(X(q) + S * 0.55, yy - S * 3); g.stroke(); }
      head(X(0), y + (n % 2 ? 9 : 7.5) * S, true); for (const v of [6, 7, 8]) head(X(1), y + v * S, true); } }
}

// The path that feet have worn in the carpet: from the door, round the seats and down to the front. One picture for both levels
export function wornPath(ctx, M, zone) {
  const { half, step, stage } = CINEMA, px = 14, c = document.createElement('canvas'); c.width = 2 * half * px; c.height = Math.ceil(stage * px); const g = c.getContext('2d'), r = rng(5); g.lineCap = g.lineJoin = 'round';
  const way = (pts, w, a) => { const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3((x + half) * px, y * px, 0))).getPoints(40); for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(255,255,255,${a / 7})`; g.lineWidth = w * px * (1 - k * 0.12); g.beginPath(); curve.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); } };
  for (const s of [-1, 1]) { way([[0, 0.2], [s * 1.5, 3.6], [s * 5, 4.4], [s * 7.6, 6], [s * 8.3, 10.5], [s * 8, 14], [s * 7.8, 18]], 1.7, 0.26); way([[s * 7.8, 18], [s * 5, 20.4], [0, 20.8]], 1.5, 0.2); way([[s * 8, 11.6], [s * 4, 11.9], [0, 12]], 1.4, 0.2); }
  way([[-5, 3.2], [0, 3.7], [5, 3.2]], 1.9, 0.22); { const d = g.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] *= 0.72 + 0.5 * r(); g.putImageData(d, 0, 0); }
  const t = new THREE.CanvasTexture(c), m = new THREE.MeshStandardMaterial({ map: t, color: 0x8d7a70, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const pos = [], uv = [], idx = [], nor = []; for (const [y0, y1, z] of [[0.05, step - 0.08, CINEMA.drop + 0.012], [step + 0.02, stage, 0.012]]) { const at = pos.length / 3; for (const [x, y] of [[-half, y0], [half, y0], [half, y1], [-half, y1]]) { const p = new THREE.Vector3(x, y, z).applyMatrix4(M); pos.push(p.x, p.y, p.z); nor.push(0, 1, 0); uv.push((x + half) / (2 * half), 1 - y / stage); } idx.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const b = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) b.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); b.setIndex(idx); const o = new THREE.Mesh(b, m); o.receiveShadow = true; ctx.scene.add(o); ctx.track?.(o, zone);
}
