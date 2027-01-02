// cinema: two rows of plush seats, the screen and its curtain, the programme, and the bar (cinema_bar.js).
// Its shape is buildings/cinema.js. Frame C: x to the right as one comes in, y into the room, z up from the low floor.
import { F } from 'shared/fonts.js';
import * as THREE from 'three';
import { makeCurtain } from 'shared/curtain.js';
import { makeFilm } from 'shared/film.js';
import { CINEMA } from '../buildings/cinema.js';
import { FILMS, OPENING } from './films.js';
import { bar } from './cinema_bar.js';
import { things, wornPath } from './cinema_things.js';
import { usher } from './cinema_usher.js';
import { hirePianist } from './cinema_pianist.js';
import { sinkRoom } from 'shared/sink.js';
import { kaya, yavuz } from './cinema_boars.js';
import { OUTLINE, FINE } from './cinema_snail.js';
import { starChart } from 'shared/starchart.js';
import { WALK } from '../buildings/snail_walk.js';

const BRASS = 'c#b08d4a/0.3/1', WOOD = 'walnut', SEAT = 'worn_plush#74484f', DRAPE = 'plush#6c434b', PIPE = 'c#63404a/0.7', GOLD = 'c#b98f3c/0.6', CARPET = 'wool#7c5759', FONT = F.goudy, DROP = CINEMA.drop;
const TEST = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('film'), films = TEST ? [{ title: 'A test', by: '', year: '', src: TEST }] : FILMS;      // (?film=address: any file, for a look at the room)

export default function (f) {
  const K = f.kit, { bev, lathe, merge, sweep, grid } = K.geom, P = CINEMA.way, { half, arch, screen, stage, rise, long, lobby, step } = CINEMA, [x0, y0] = P.at(0, 0);
  const C = K.frAt(x0, y0, CINEMA.floor, 90), put = (m, g, t) => K.put(C, m, g, t), turned = (x, y, z, deg) => { const [X, Y] = C.map(x, y); return K.frAt(X, Y, CINEMA.floor + z, 90 + deg); };

  const fan = (x, y, z, flip) => grid(Array.from({ length: 5 }, (_, j) => Array.from({ length: 25 }, (_, i) => { const a = Math.PI * i / 24, r = j / 4, p = 1 - 0.07 * r * Math.abs(Math.cos(a * 6)); return [x + 0.3 * r * p * Math.cos(a), y - 0.1 * r * Math.sin(a), z + 0.25 * r * p * Math.sin(a)]; })), { flip });

  const low = [];      // (the lamps by the floor, which stay at a glimmer while a film is on)
  // the step: the back of the room stands a little higher, with a brass nosing and low lamps in its front
  { const w = half + 0.2; put(CARPET, bev(-w, w, -0.02, step - 0.05, 0, DROP, 0.006, { grain: 'x' })); put(BRASS, bev(-half, half, step - 0.06, step + 0.02, DROP - 0.05, DROP + 0.012, 0.01)); put(WOOD, bev(-half, half, step - 0.05, step, 0, DROP - 0.05, 0.004, { grain: 'x' }));
    for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) { put(BRASS, bev(x - 0.3, x + 0.3, step, step + 0.03, 0.2, 0.4, 0.008)); put('glow', bev(x - 0.24, x + 0.24, step + 0.03, step + 0.036, 0.24, 0.35, 0.002)); K.lampAt(C, x, step + 0.3, 0.3, 0.12); Object.assign(K.lamps.at(-1), { reach: 4, r0: 0.35 }); low.push(K.lamps.at(-1)); } }
  for (const s of [CINEMA.ribs[0], CINEMA.ribs[2]]) for (const side of ['L', 'R']) { K.sconce(P.frame(s, side), 0, 6.6, { lit: true, metal: BRASS, power: 0.4 }); }

  // low lamps along both walls, so that one finds the way in the dark
  for (const s of [3, 6.2, 11.8, 17.4, 23]) for (const side of ['L', 'R']) { const w = P.frame(s, side), z = s < step ? DROP : 0; K.put(w, BRASS, lathe([[0, 0.98], [0.2, 0.94], [0.24, 0.86], [0.23, 0.85], [0.19, 0.92], [0, 0.95]], { seg: 24 }), { at: [0, 0.16, z] }); K.put(w, BRASS, bev(-0.05, 0.05, 0, 0.16, 0.78, 0.96, 0.01), { at: [0, 0, z] }); K.put(w, 'glow', lathe([[0, 0.8], [0.06, 0.82], [0.08, 0.88], [0, 0.93]], { seg: 16 }), { at: [0, 0.16, z] }); K.lampAt(w, 0, 0.3, z + 0.7, 0.14); Object.assign(K.lamps.at(-1), { reach: 4.5, r0: 0.3 }); low.push(K.lamps.at(-1)); }
  // footlights behind small brass shells along the edge of the stage, for the curtain while it is closed
  for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) { const y = stage + 0.55; put(GOLD, fan(x, y, rise + 0.02)); put(GOLD, fan(x, y + 0.02, rise + 0.02, true)); put('glow', lathe([[0, 0], [0.09, 0.02], [0.1, 0.08], [0, 0.14]], { seg: 16 }), { at: [x, y + 0.14, rise + 0.02] }); K.lampAt(C, x, y + 0.5, rise + 0.35, 0.34); Object.assign(K.lamps.at(-1), { reach: 9, r0: 0.5 }); }

  // six seats in two rows, set on a slight curve, and a small table between each two
  const numbers = [], tables = [];
  for (const [y, z] of [[6.6, DROP], [15.4, 0]]) {
    for (const x of [-5, 0, 5]) { const w = turned(x, y + Math.abs(x) * 0.07, z, -x * 1.3); seat(K, w, numbers.length !== 3 && numbers.length !== 5); numbers.push(w); }
    for (const x of [-2.5, 2.5]) { const t = turned(x, y + 1.9, z, 0); tables.push(t); K.put(t, WOOD, lathe([[0, 0], [0.42, 0], [0.44, 0.05], [0.3, 0.12], [0.09, 0.22], [0.07, 1.0], [0.1, 1.65], [0.3, 1.74], [0, 1.74]], { seg: 32 })); K.put(t, BRASS, lathe([[0, 1.74], [0.56, 1.74], [0.58, 1.77], [0.58, 1.81], [0.56, 1.83], [0, 1.83]], { seg: 40 })); t.block(-0.45, 0.45, -0.45, 0.45, 0, 1.83, { low: true }); } }

  // the stage, and the dark behind the arch
  { const far = long + screen.back, top = arch.spring + arch.rise + 0.3; put(WOOD, bev(-half + 0.02, half - 0.02, stage, long + 0.02, 0, rise, 0.03, { grain: 'x' })); put(BRASS, bev(-half + 0.02, half - 0.02, stage - 0.02, stage + 0.05, rise - 0.03, rise + 0.02, 0.01));
    put('c#0c0a0b/0.95', merge([bev(-8.2, 8.2, far, far + 0.1, 0, top, 0.01), bev(-8.3, -8.2, long + 0.01, far, 0, top, 0.01), bev(8.2, 8.3, long + 0.01, far, 0, top, 0.01), bev(-8.2, 8.2, long + 0.01, far, top, top + 0.1, 0.01), bev(-8.2, 8.2, long + 0.03, far, rise - 0.1, rise, 0.01)])); }

  // the rail of the curtain in the way in, which follows the arch
  put(BRASS, sweep(Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (0.04 + 0.92 * i / 40); return [2.42 * Math.cos(a), 0.33 - lobby, DROP + 5.1 + 2.42 * Math.sin(a)]; }), 0.045, { caps: true }));

  const left = things(f, C, P, turned, numbers, tables, backAt), walk = WALK.way, board = walk.frame(walk.length - 3.15, 'R'); programmeCase(f, board);
  for (const t of tables) { const a = t === tables[0] || t === tables[2] ? -0.5 : 0.4; K.put(t, 'c#d9cba6/0.9', K.geom.bev(-0.15, 0.15, -0.21, 0.21, 1.83, 1.838, 0.002), { rz: a, at: [t === tables[0] ? -0.28 : -0.14, -0.14, 0] }); K.put(t, 'c#5f4047/0.9', K.geom.bev(-0.1, 0.1, 0.07, 0.1, 1.838, 1.84, 0.0005), { rz: a, at: [t === tables[0] ? -0.28 : -0.14, -0.14, 0] }); }
  ceilingCards(f, P);

  const B = bar(f, C);
  f.later(ctx => {
    const zone = `r:${CINEMA.name}:big`, M = f.matrix(C), Mi = M.clone().invert(), place = (x, y, z, deg = 0) => f.matrix(turned(x, y, z, deg)), at = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M), q = new THREE.Vector3(), local = p => q.set(p.x, p.y, p.z).applyMatrix4(Mi);
    wornPath(ctx, M, zone); const sky = ceiling(ctx, P, zone);
    let showing = () => false;
    // the curtain at the end of the hall parts for whoever comes, and nothing behind it is drawn while it is closed
    const door = makeCurtain(ctx, { matrix: place(0, 0.5 - lobby, DROP, 180), half: 2.6, top: x => 5.24 + 2.5 * Math.sqrt(Math.max(0, 1 - (x / 2.6) ** 2)), mat: DRAPE, folds: 6, gathered: 0.42, deep: 0.11, tied: { z: 3.5, spread: 0.8, cord: GOLD }, hem: { mat: GOLD, h: 0.16 }, speed: 0.8 });
    const front = makeCurtain(ctx, { matrix: place(0, long + 0.55, rise, 180), half: arch.half + 0.42, tall: arch.spring + arch.rise - rise + 1, mat: DRAPE, folds: 11, gathered: 1.3, deep: 0.27, hem: { mat: GOLD, h: 0.42 }, speed: 0.28, zone });
    plates(ctx, f, numbers, zone); kaya(ctx, f.matrix(numbers[3]), { zone }); yavuz(ctx, f.matrix(numbers[5]), { zone, look: -0.42 });
    ctx.animated.push(() => { const p = ctx.mode === 'walk' && ctx.walker?.pos ? local(ctx.walker.pos) : null; door.aim = p && p.y > -lobby - 7 && Math.abs(p.x) < half + 1 && p.y < (showing() ? 2.6 : long + 1) ? 1 : 0;      // (while a film is on it falls shut behind them)
      CINEMA.door.shut = door.at === 0; });
    const away = p => { const v = local(p); return Math.hypot(Math.max(0, Math.abs(v.x) - half), Math.max(0, -v.y), Math.max(0, v.y - long)); };
    if (films.length) {
      // the picture, and its light on the seats
      const lamps = [-3.6, 3.6].map(x => { const v = at(x, stage - 1.5, 6); return { x: v.x, y: v.y, z: v.z, power: 2.4, kind: 'lantern', room: CINEMA.name, reach: 26, r0: 3, cone: 0, tint: 0xffffff }; }); ctx.house.lamps.push(...lamps);
      const notice = panel(ctx, place(0, long - 0.2, 5.0, 180), 6.6, 2.9, drawNotice, zone, 155, 0.1); notice.visible = false;
      const film = makeFilm(ctx, { films, opening: OPENING, ask: !TEST, matrix: place(0, long + screen.back - 0.06, screen.low + screen.h / 2, 180), w: screen.w, h: screen.h, lamps, curtain: front, away, zone, changed: m => { notice.visible = m.state === 'missing'; } }); globalThis.__film = film;
      const v = at(0, long, screen.low + 4.6); ctx.interact.push({ x: v.x, y: v.y, z: v.z, reach: 30, size: 3.6, label: () => (film.short && film.state === 'playing' ? 'go on to the film' : { playing: 'pause the film', paused: 'go on with the film', missing: 'ask for the film again', waiting: `put on ${films[film.now].title}` }[film.state] ?? ''), act: () => (film.short && film.state === 'playing' ? film.skip() : film.toggle()) });
      programme(ctx, f.matrix(board), film); globalThis.__pianist = hirePianist(ctx, { matrix: f.matrix(left.piano), film, zone, audience: at(0, 11, 0), away });
      // the room goes dark while a film is on and somebody is there to see it, and the lights come up slowly afterwards
      showing = () => film.state === 'playing' && !!ctx.walker?.pos && away(ctx.walker.pos) < 1;
      const lights = sinkRoom(ctx, { room: CINEMA.name, inside: p => { const v = local(p); return Math.abs(v.x) < half + 0.6 && v.y > -0.3 && v.y < long + 2; }, keep: [[lamps, 1], [low, 0.13], [left.lamps, 0.1]] }); let dark = 0;
      ctx.animated.push((t, dt) => { const to = showing() ? 1 : 0; dark += Math.sign(to - dark) * Math.min(Math.abs(to - dark), (dt ?? 0.016) * (to ? 0.26 : 0.17)); sky.want(away(ctx.walker?.pos ?? M.elements) < 40); const k = dark * dark * (3 - 2 * dark); lights.level(k); sky.level(1 - k);      // (its stars stay: small quiet lights over the dark room)
      });
      // nothing of the page lies over the picture
      const eye = new THREE.Vector3(), pic = at(0, long, screen.low + screen.h / 2); let told = false;
      (ctx.clearFor ??= []).push(() => showing() && dark > 0.3 && (ctx.camera.getWorldDirection(eye), eye.dot(q.copy(pic).sub(ctx.camera.position).normalize()) > 0.84));
      ctx.animated.push(() => { if (!told && film.state === 'playing' && showing()) { told = true; ctx.flash?.('E stops the film and lets it go on.'); } });
      // the usher, and a printed programme on each small table, so that one can choose from a seat
      let who = null; const post = at(10.15, 18.0, 0), face = at(1, 5, DROP), last = at(10.25, 7.0, DROP), shown = at(0, long, 0);      // (seen whole from the door; by the last row while a film is on)
      ctx.animated.push((t, dt) => { const p = ctx.walker?.pos, d = ctx.mode === 'walk' && p ? away(p) : 99; if (!who && d < 9) who = usher(ctx, { at: post, yaw: Math.atan2(face.x - post.x, face.z - post.z), watch: Object.assign(last, { yaw: Math.atan2(shown.x - last.x, shown.z - last.z) }), zone, film, films, inRoom: p => away(p) < 0.5 }); if (who && d < 30) who.update(t, dt); });
      for (const t of tables) { const v = new THREE.Vector3(0, 0, 1.9).applyMatrix4(f.matrix(t)); ctx.interact.push({ x: v.x, y: v.y, z: v.z, reach: 5.5, size: 0.5, label: () => (who?.showing() ? 'read the next line' : 'choose a film'), act: () => who?.printed(v.x, v.z) }); }
    }
    B.run(ctx, zone);
  });
}

// One seat: a deep armchair whose back is one curved shell with soft channels on both of its faces, like a scallop, round
// shoulders, rolled arms, piping along every edge, and its number on a brass plate behind
const BACK = { n: 7, half: 1.72, z0: 0.34, top: a => 3.82 - 0.95 * Math.abs(a) ** 3.4, mid: (a, z) => 0.6 - 0.125 * (z - 0.9) + 0.34 * a * a };
export function backAt(a, b, face, over = false) {      // a: -1..1 across, b: 0..1 up, face: 1 the front, -1 the rear, 0 the edge between them. over: as a cloth lies on it, which does not go down into the channels
  const z = BACK.z0 + b * (BACK.top(a) - BACK.z0), fan = 0.9 + 0.1 * b, edge = Math.sqrt(Math.max(0, 1 - Math.abs(a) ** 7)) * Math.sqrt(Math.max(0, 1 - b ** 14)), puff = Math.abs(Math.sin(Math.PI * BACK.n * (a + 1) / 2)) ** 0.6, p = over ? 0.74 + 0.26 * puff : puff;
  return [a * BACK.half * fan, BACK.mid(a, z) + face * edge * (0.2 + 0.15 * p), z + 0.05 * p * b ** 6];
}
function seat(K, w, free = true) {
  const { softBox, lathe, bev, grid, sweep } = K.geom, W = 1.72, put = (m, g, t) => K.put(w, m, g, t), NA = BACK.n * 8, UP = [0, 0.2, 0.4, 0.55, 0.68, 0.78, 0.86, 0.92, 0.96, 0.985, 1];
  put(WOOD, bev(-W + 0.15, W - 0.15, 0.45, 3.0, 0.08, 0.3, 0.03, { grain: 'x' })); for (const x of [-1, 1]) for (const y of [0.6, 2.85]) put(BRASS, lathe([[0, 0], [0.1, 0], [0.12, 0.03], [0.07, 0.1], [0, 0.1]], { seg: 16 }), { at: [x * (W - 0.3), y, 0] });
  put(SEAT, softBox(-W + 0.06, W - 0.06, 0.5, 3.12, 0.26, 0.98, 0.14, { n: [3, 3, 1] }));
  // the cushion, full and a little worn in
  put(SEAT, softBox(-1.06, 1.06, 0.7, 3.3, 0.9, 1.6, 0.27, { k: 4, n: [6, 6, 1], crown: 0.15, bulge: 0.05, sag: [[0, 0.05, 0.05, 0.7]] }));
  // the back: its front, its rear, and the piping where they meet
  const across = i => -Math.cos(Math.PI * i / NA);
  for (const face of [1, -1]) put(SEAT, grid(UP.map(b => Array.from({ length: NA + 1 }, (_, i) => backAt(across(i) * 0.5 + (i / NA * 2 - 1) * 0.5, b, face))), { flip: face > 0 }));
  { const rim = []; for (let i = 0; i <= 8; i++) rim.push(backAt(-1, i / 8, 0)); for (let i = 1; i < 56; i++) rim.push(backAt(-1 + i / 28, 1, 0)); for (let i = 8; i >= 0; i--) rim.push(backAt(1, i / 8, 0)); put(PIPE, sweep(rim, 0.03, { seg: 6 })); }
  // the arms: rolled over at the top, with a round front and a brass button
  for (const s of [-1, 1]) { const x = s * 1.38;
    put(SEAT, softBox(x - 0.29, x + 0.29, 0.55, 3.08, 0.3, 2.0, 0.16, { k: 3, n: [1, 4, 2], bulge: 0.02 }));
    put(SEAT, sweep([0.45, 0.6, 1.2, 1.9, 2.6, 2.95, 3.08, 3.16, 3.2].map(y => [x, y, 2.02]), (t, j) => [0.3, 0.35, 0.37, 0.375, 0.37, 0.365, 0.34, 0.27, 0.14][j], { seg: 20, caps: true }));
    put(PIPE, sweep(Array.from({ length: 29 }, (_, i) => { const a = Math.PI * 2 * i / 28; return [x + 0.345 * Math.cos(a), 3.07, 2.02 + 0.345 * Math.sin(a)]; }), 0.022, { seg: 6 })); put(BRASS, lathe([[0, 0], [0.05, 0], [0.045, 0.025], [0, 0.035]], { seg: 14 }), { rx: -Math.PI / 2, at: [x, 3.19, 2.02] }); }
  w.block(-W - 0.05, W + 0.05, -0.05, 3.2, 0, 2.4); if (free) K.seat(w, 0, 1.6, 1.58, 'sit down for the film');      // (two seats are taken by boars)
}
// the numbers of the seats: engraved on small brass plates, all of them one mesh
function plates(ctx, f, seats, zone) {
  const S = 128, c = document.createElement('canvas'); c.width = S * seats.length; c.height = S; const g = c.getContext('2d'), pos = [], uv = [], idx = [], nor = [], R = 0.17, N = 28;
  seats.forEach((w, k) => { const M = f.matrix(w), x = S * (k + 0.5), [, y, z] = backAt(0, 0.8, -1), p = (a, r) => new THREE.Vector3(r * Math.cos(a), y - 0.035, z + r * Math.sin(a)).applyMatrix4(M), n = new THREE.Vector3(0, -1, 0).transformDirection(M), at = pos.length / 3;
    g.fillStyle = '#c29a52'; g.fillRect(S * k, 0, S, S); g.strokeStyle = '#5c4218'; g.lineWidth = 3; g.beginPath(); g.arc(x, S / 2, S * 0.42, 0, 7); g.stroke(); g.fillStyle = '#3a2a10'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `76px ${FONT}`; g.fillText(String(k + 1), x, S * 0.53);
    for (let i = -1; i < N; i++) { const a = i / N * Math.PI * 2, r = i < 0 ? 0 : 1, q = p(a, r * R); pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); uv.push((k + 0.5 + 0.49 * r * Math.cos(a)) / seats.length, 0.5 + 0.49 * r * Math.sin(a)); if (i >= 0) idx.push(at, at + 1 + i, at + 1 + (i + 1) % N); } });
  const t = new THREE.CanvasTexture(c), geo = new THREE.BufferGeometry(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.35 })); m.frustumCulled = false; ctx.scene.add(m); ctx.track?.(m, zone);
}

// ---- printed things ---------------------------------------------------------------------------------------------------------
function panel(ctx, matrix, w, h, draw, zone, px = 300, glow = 0) { const c = document.createElement('canvas'); c.width = w * px; c.height = h * px; draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2).rotateZ(Math.PI), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, ...(glow ? { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow } : {}) })), g = new THREE.Group(); g.add(m); g.applyMatrix4(matrix); ctx.scene.add(g); ctx.track?.(g, zone); return m; }
const paper = (g, w, h, e) => { g.fillStyle = '#efe3c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a1f2b'; g.lineWidth = e / 4; g.strokeRect(e, e, w - 2 * e, h - 2 * e); g.fillStyle = '#21140f'; };
function drawNotice(g, w, h) { paper(g, w, h, 26); g.textAlign = 'center'; g.font = `84px ${FONT}`; g.fillText('The film has not come.', w / 2, h * 0.46); g.font = `italic 44px ${FONT}`; g.fillText('Please choose another one on the programme.', w / 2, h * 0.7); }
// The programme, in a shallow glass case with a light of its own beside the curtain in the hall. A visitor puts a film on by
// pointing at it
const CASE = { w: 2.62, h: 4.72, z: 3.72, line: 0.385, top: 0.62 };
function programmeCase(f, w) {
  const K = f.kit, { bev } = K.geom, { w: W, h: H, z } = CASE, x = W / 2 + 0.1, z0 = z - H / 2 - 0.1, z1 = z + H / 2 + 0.24, b = (...a) => bev(...a, 0.02, { grain: 'x' });
  K.put(w, WOOD, b(-x, x, 0.004, 0.03, z0, z1)); for (const s of [-1, 1]) K.put(w, WOOD, bev(...[s * (x + 0.02), s * (x - 0.07)].sort((p, q) => p - q), 0.004, 0.22, z0, z1, 0.02, { grain: 'z' })); K.put(w, WOOD, b(-x - 0.02, x + 0.02, 0.004, 0.22, z0 - 0.02, z0 + 0.07)); K.put(w, WOOD, b(-x - 0.07, x + 0.07, 0.004, 0.27, z1 - 0.06, z1 + 0.05));
  K.put(w, BRASS, bev(-x + 0.08, x - 0.08, 0.17, 0.2, z1 - 0.16, z1 - 0.06, 0.005)); K.put(w, 'glow', bev(-x + 0.12, x - 0.12, 0.1, 0.16, z1 - 0.12, z1 - 0.08, 0.004)); K.lampAt(w, 0, 0.55, z1 - 0.1, 0.07); Object.assign(K.lamps.at(-1), { reach: 6, r0: 0.5 });
}
function programme(ctx, m, film) {
  const { w: W, h: H, z: zc, line: LINE, top: TOP } = CASE, zone = `r:${WALK.lower}:big`;
  panel(ctx, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.04, zc)), W, H, (g, cw, ch) => { const u = cw / W, say = (t, x, y, size, style = '', most = 2.3) => { g.font = `${style} ${size * u}px ${FONT}`; g.fillText(t, x * u, y * u, most * u); }; paper(g, cw, ch, 0.055 * u); g.textAlign = 'center'; say('The programme', W / 2, 0.41, 0.23);
    films.forEach((q, i) => { const y = TOP + 0.13 + i * LINE; g.textAlign = 'left'; say(q.title, 0.2, y, 0.142, '', 1.85); say([q.by, q.country, q.long].filter(Boolean).join(', '), 0.2, y + 0.105, 0.08, 'italic'); say(q.line ?? '', 0.2, y + 0.2, 0.085); g.textAlign = 'right'; say(q.year, W - 0.2, y, 0.13); });
    g.textAlign = 'center'; say('The films are in the public domain in the United States, and', W / 2, H - 0.19, 0.074, 'italic'); say('they are played from Wikimedia Commons.', W / 2, H - 0.11, 0.074, 'italic'); }, zone, 430, 0.03);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.05, H + 0.1).rotateX(Math.PI / 2).rotateZ(Math.PI), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.045, roughness: 0.08, metalness: 0, depthWrite: false })); pane.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.18, zc))); ctx.scene.add(pane); ctx.track?.(pane, zone);
  films.forEach((q, i) => { const v = new THREE.Vector3(0, 0.1, zc + H / 2 - TOP - 0.2 - i * LINE).applyMatrix4(m); ctx.interact.push({ x: v.x, y: v.y, z: v.z, reach: 6, size: 0.22, label: () => (film.now === i && film.state === 'playing' && !film.short ? `${q.title} is on` : `put on ${q.title}`), act: () => { film.put(i); ctx.flash?.(`${q.title} begins behind the curtain.`); } }); });
}

// ---- the ceiling --------------------------------------------------------------------------------------------------------------
// The sky over Paris at nine in the evening of 28 December 1895 (shared/starchart.js). The screen stands to the south, as the sky
// does for somebody who faces it: Orion and the Bull are upright over the first rows. SKY: how far in from the door the zenith is,
// how far to the right of the middle, and how many degrees go to a foot, so that no rib crosses a face.
// The snail is the painter's own: it stands upright for somebody who looks at the screen, a little ahead of the Hare
const SKY = { in: 9.6, right: 5.6, scale: 3.3 }, SNAIL = { middle: [-1.3, -18.3], size: 0.95, right: [-1, 0], up: [0, 1],
  points: [[-1.7, -0.72], [-0.75, -0.78], [0.55, -0.78], [1.25, -0.6], [1.5, 0.12], [1.98, 0.62], [1.45, 0.7], [0.78, 0.0], [0.42, 0.66], [-0.28, 0.86], [-0.9, 0.42], [-0.92, -0.25], [-0.4, -0.5], [0.16, -0.24], [0.1, 0.24], [-0.34, 0.24]],
  strokes: OUTLINE, fine: FINE };
const snail = () => { const put = ([a, b]) => [0, 1].map(k => SNAIL.middle[k] + SNAIL.size * (a * SNAIL.right[k] + b * SNAIL.up[k])), all = l => l.map(q => q.map(put)); return { points: SNAIL.points.map(put), strokes: all(SNAIL.strokes), fine: all(SNAIL.fine) }; };
function ceiling(ctx, P, zone) {
  // the vault is drawn in flat strips, and the sky lies on those. wide: how far along the curve each strip begins
  const W = (X, Y, h) => new THREE.Vector3(Y, h, X), N = 30, U = Array.from({ length: N + 1 }, (_, i) => -Math.cos(i / N * Math.PI) * P.half), edge = U.map(u => P.vault(0, u)[2]), wide = [0]; for (let i = 1; i <= N; i++) wide.push(wide[i - 1] + Math.hypot(U[i] - U[i - 1], edge[i] - edge[i - 1])); const mid = wide[N] / 2, v = P.vault(0, 0)[2] - edge[N / 2];
  const surface = (east, north) => { const s = SKY.in - north, a = mid - SKY.right + east; if (s < 0.25 || s > P.length - 0.25 || a < 0.5 || a > wide[N] - 0.5 || CINEMA.ribs.some(r => Math.abs(r - s) < 0.27)) return null; let i = 1; while (wide[i] < a) i++; const t = (a - wide[i - 1]) / (wide[i] - wide[i - 1]), at = k => { const [X, Y] = P.at(s, U[k]); return W(X, Y, edge[k] + v); }, p0 = at(i - 1), p1 = at(i), along = W(...P.at(s + 1, 0), 0).sub(W(...P.at(s, 0), 0)), n = along.cross(p1.clone().sub(p0)).normalize(); if (n.y > 0) n.negate(); return { p: p0.lerp(p1, t).addScaledVector(n, 0.014), n }; };
  let sky = null, asked = false, level = 1;
  return { level(k) { level = k; sky?.level(k); }, want(near) { if (asked || !near) return; asked = true;
    starChart({ at: { lat: 48.8704, lon: 2.3306, date: new Date(Date.UTC(1895, 11, 28, 20, 50, 39)) }, surface, scale: SKY.scale, art: ['ori', 'tau', 'gem', 'per', 'lep'], bold: 1.9, glows: 13, drawn: [snail()], size: 1.15 }).then(s => { sky = s; s.level(level); ctx.scene.add(s.group); ctx.track?.(s.group, zone); }).catch(() => {}); } };
}
function ceilingCards(f, P) {
  const fr = f.kit.frAt(...P.at(CINEMA.long / 2, 0), 0, 90), top = P.vault(CINEMA.long / 2, 0)[2] - fr.h;
  f.label(fr, 0, 0, top, { label: 'read about the sky', reach: 15, size: 2.2, title: 'The sky over Paris', kicker: 'Nine in the evening, 28 December 1895', text: 'On this evening the brothers Lumière showed their films to a paying public, in a room under the Grand Café. The stars stand here as they stood above the roof, and the screen is to the south. Orion meets the Bull in the middle, with the Hare at his feet. The Twins and Perseus are higher up. The brighter ones are larger, and thirteen of the brightest are small lights. The gold figures were drawn after Urania’s Mirror, a set of star cards that Sidney Hall engraved in London in 1825. The great ceiling of Grand Central Terminal in New York shows most of its sky the wrong way round. This one is the right way round.', foot: 'The stars come from the Bright Star Catalogue.' });
  const [e, n] = SNAIL.middle, s = SKY.in - n, u = e - SKY.right; f.label(f.kit.frAt(...P.at(s, u), 0, 90), 0, 0, P.vault(s, u)[2] - fr.h, { label: 'look at the small figure', reach: 15, size: 1.0, title: 'The Snail', text: 'This figure is in no catalogue, and its stars were never in the sky. Somebody painted it here a little ahead of the Hare, and nobody has asked for it to be removed.' });
}
