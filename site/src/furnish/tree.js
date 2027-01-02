// tree: The Tree Room, off the stair's second landing.
import * as THREE from 'three';
import { makeFir } from 'shared/tree/fir.js';
import { makeBulbs, makeReflections } from 'shared/tree/bulbs.js';
import { makeStand } from 'shared/tree/stand.js';
import { musicBox } from 'shared/tree/music_box.js';
import { makeSkirt } from 'shared/tree/skirt.js';
import { makeOrnaments, makeMoon } from 'shared/tree/ornaments.js';
import { showCard } from 'shared/engine/card.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeFlames, makeCandleFlames, NOISE } from 'shared/flame.js';
import { skin } from 'shared/round_room.js';
import { curvedSeat } from 'shared/kit/curved_seat.js';
import { along, pegRail, mittenPair, scarf, narrowBench } from 'shared/kit/knitted.js';
import { wovenCushion } from 'shared/kit/woven_cushion.js';
import { framedPage, framedText, brassPlate, foldedCard } from 'shared/kit/document.js';
import { carvedHearth, logBasket, poker } from 'shared/kit/carved_hearth.js';
import { burningLogs } from 'shared/kit/firewood.js';
import { ORNAMENTS, PAPERS, FAMILY, CITIES, WEAVES, MITTENS, RAIL } from './tree_text.js';

const BRASS = 'c#a8863f/0.38/1';
const Q = new URLSearchParams(globalThis.location?.search ?? '');
export const TREE = { X: -7.2, Y: 50.75, R: 11.5, back: 66.2, end: 0.9, r: 4.0, H: 11.9, foot: 1.07 };      // the middle of the round room (buildings/spanya.js), its radius, and the tree: how wide, how tall, how high its stand holds it
const MODELS = { boar: 'assets/models/tree_boar/boar.glb', yavuz: 'assets/models/tree_boar/yavuz.glb' };                                                        // ornaments with a model of their own: { kind: 'assets/models/...glb' }
const MOON = 0xffcf8c;                                                    // the lamp in the moon at the top
const PILE = 0.07;                                                        // how deep the carpet is
const TURN = 240;                                                         // seconds to one turn: a degree and a half a second
const COLOURS = [0xf01a0c, 0xff8a12, 0x12a032, 0x1c38f0, 0xff8a12, 0xf01a0c, 0x12a032, 0xff8a12, 0xe8365c, 0x1c38f0, 0xf01a0c];      // painted glass: deep red, amber, green, blue, and a little rose
const still = Q.get('turn') === '0' || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function (f) {
  const R = f.room('The Tree Room'), F = R.floor, { X, Y, r, H, foot } = TREE, c = f.world(X, Y, F + foot);

  room(f, F);

  // The tree's lamps light the room as eight coloured lights, each at the place of one of its bulbs: they go round with it.
  const lights = Array.from({ length: 8 }, (_, i) => { const l = f.lamp(X, Y, F + foot + 2 + (i % 4) * 1.9, { power: [0.85, 0.75, 0.7, 0.62][i % 4], kind: 'glow' }); l.reach = 17; l.r0 = 1.1; l.tint = 0xffffff; return l; });

  // and the moon's own lamp, over the middle of the tree: it lights the star of the dome and the ribs near it
  { const l = f.lamp(X, Y, F + foot + H + 0.96, { power: 0.5, kind: 'glow' }); l.reach = 9; l.r0 = 1.2; l.tint = MOON; }

  const casts = fetch('assets/models/tree_casts/casts.json').then(r => r.json()).catch(() => ({}));

  f.later(ctx => {
    const q = ctx.QUALITY ?? ctx.quality ?? {}, tier = q.name ?? Q.get('quality') ?? 'high';
    const twigs = new THREE.TextureLoader().load('assets/tex/fir_twigs.webp'); twigs.colorSpace = THREE.SRGBColorSpace; twigs.anisotropy = Math.min(8, q.aniso ?? 8);
    const tree = makeFir({ height: H, radius: r, twigs, colours: COLOURS, bulbs: 190, uneven: 0.35, seed: 11, detail: { high: 1, medium: 0.62, low: 0.34 }[tier] ?? 1, smooth: tier !== 'low', show: ORNAMENTS.filter(e => e.kind), eye: { r: 7.6, y: 4.85 - foot }, topper: { y: H + 0.96, colour: MOON, power: 0.9 } });
    const lamps = makeBulbs(tree.lamps, { light: tree.light, size: 0.25, glow: 0.66, strength: 0.5, sides: tier === 'low' ? 6 : 10 }); tree.group.add(lamps.group);
    tree.group.position.set(c.x, c.y, c.z); ctx.scene.add(tree.group); ctx.track(tree.group, 'r:The Tree Room');
    const stand = makeStand({ r: 1.3, h: 0.72, cup: 0.62, trunk: 0.19 }), floor = new THREE.Group(); floor.position.set(c.x, c.y - foot + PILE, c.z); floor.add(stand.still); stand.turning.position.y = -foot + PILE; tree.group.add(stand.turning);
    if (Q.get('skirt') !== '0') floor.add(makeSkirt({ inner: 1.42, outer: 4.7, res: tier === 'low' ? 0.5 : 1 }));
    ctx.scene.add(floor); ctx.track(floor, 'r:The Tree Room');
    { const a = (X0, X1, h0, h1) => { const p = f.world(X0, 31.5, h0), q = f.world(X1, 31.5, h1); return [Math.min(p.z, q.z) + 0.1, Math.max(p.z, q.z) - 0.1, p.y + 0.1, q.y - 0.1]; };      // (the panes either side of the door)
      tree.group.add(makeReflections(tree.lamps, { light: tree.light, plane: f.world(X, 31.5, 0).x, side: Math.sign(c.x - f.world(X, 31.5, 0).x), panes: [a(X - 2.51, X - 1.61, 10.85, 17.6), a(X + 1.61, X + 2.51, 10.85, 17.6)] })); }
    const moon = makeMoon({ size: 1.5, light: tree.light, colour: MOON, glow: 0.5 }); moon.position.y = H - 0.12; tree.group.add(moon);
    const items = [], item = (x, y, z, r, o) => { const it = { x, y, z, size: Math.max(0.34, r * 1.25), reach: 7, tree: true, at: o.fixed ? null : [x, y, z], label: () => o.label ?? 'look closely', act: () => showCard(o) }; items.push(it); ctx.interact.push(it); return it; };
    let set = null;
    const own = Promise.all(Object.entries(MODELS).map(([k, url]) => import('three/addons/loaders/GLTFLoader.js').then(m => new m.GLTFLoader().loadAsync(url)).then(g => [k, g.scene]).catch(e => (console.warn('ornament', k, e), null)))).then(l => Object.fromEntries(l.filter(Boolean)));
    ctx.arrive(Promise.all([casts, own]).then(([c, models]) => {
      set = makeOrnaments(tree, { casts: c, models, special: ORNAMENTS.filter(e => e.kind), baubles: tier === 'low' ? 56 : 84, roses: tier === 'low' ? 46 : 72, small: tier === 'low', seed: 5 });
      tree.group.add(set.group); tree.stats.ornaments = set.stats.triangles;
      for (const e of ORNAMENTS) { const w = set.special[e.id]; if (e.title && w) item(w.x, w.y, w.z, w.r, e); }
      place();
    }));
    { const e = ORNAMENTS.find(v => v.id === 'moon'); item(0, H + 0.6, 0, 0.5, e).reach = 12; }
    { const e = ORNAMENTS.find(v => v.id === 'stand'), it = item(0, 0, 0, 0.4, { ...e, fixed: true }); Object.assign(it, { x: c.x, y: c.y - foot + 0.6, z: c.z, size: 1.4, reach: 8 }); }
    // the key in the stand: wound by hand, it plays one tune and runs down. It is silent otherwise.
    const box = musicBox(), loud = () => ctx.sound?.isMuted?.() ? 0 : 0.8 * (ctx.sound?.volume?.() ?? 1); let wound = -1;
    { const k = stand.key.position; ctx.interact.push({ x: c.x + k.x, y: c.y - foot + PILE + k.y + 0.2, z: c.z + k.z, size: 0.7, reach: 7, label: () => 'wind the stand', act: () => { if (box.wind(loud())) wound = 0; } }); }
    // each of the room's eight lights takes the bulb nearest to where it should be, and its colour
    const spots = lights.map((l, i) => { const a = i * 2.399, y = 2 + (i % 4) * 2.1, x = Math.cos(a) * tree.reach(y), z = Math.sin(a) * tree.reach(y); let b = null, bd = 99; for (const k of tree.lamps) { const d = Math.hypot(k.x - x, k.y - y, k.z - z); if (d < bd && !k.taken) { bd = d; b = k; } } b.taken = true; l.tint = b.hue; return b; });
    // One slow, even turn by the clock, which never waits for anybody. It begins when the tree is first seen, and the time a
    // page spends out of sight is left out. What can be looked at goes round with it, and is offered only from its own side.
    const START = -Math.PI / 2, FAR = 1e6; let turn = START, from = null, last = 0;
    const place = () => { const k = Math.cos(turn), s = Math.sin(turn), e = from === null ? { x: c.x + 9, z: c.z } : ctx.walker.pos, ex = e.x - c.x, ez = e.z - c.z, el = Math.hypot(ex, ez) || 1; tree.group.rotation.y = turn;
      for (const it of items) if (it.at) { const [x, y, z] = it.at, X = x * k + z * s, Z = z * k - x * s, d = Math.hypot(X, Z), near = d < 0.3 || (X * ex + Z * ez) / (d * el) > 0.45; it.x = near ? c.x + X : FAR; it.y = c.y + y; it.z = c.z + Z; }
      return lights.map((l, i) => { const b = spots[i]; l.x = c.x + b.x * k + b.z * s; l.y = c.y + b.y; l.z = c.z - b.x * s + b.z * k; return [l, l.x, l.y, l.z]; }); };
    place(); window.__tree = { tree, lamps, stats: tree.stats, items, set: () => set, angle: () => turn };
    ctx.animated.push((t, dt = 0.016) => {
      if (box.playing()) { ctx.sound?.hush?.(1); const w = ctx.walker?.pos, d = w ? Math.hypot(w.x - c.x, w.z - c.z) : 0; box.level(loud() * Math.max(0, Math.min(1, 1.5 - d / 22))); }
      if (wound >= 0) { wound += dt; stand.key.rotation.y = -Math.floor(Math.min(wound, 1.3) / 0.13) * 0.7; if (wound > 1.4) wound = -1; }
      if (from !== null && t - last > 1) from += t - last; last = t;
      if (!tree.group.visible) return;
      from ??= t; if (!still) turn = START + (t - from) % TURN / TURN * Math.PI * 2;
      set?.update(still ? 0 : t); ctx.roomLight?.move(place());
    });
  });
}

// A small fire: a few charred logs on the dogs over a bed of embers that breathes, and low flames along them that rise and sink
// slowly. Its lamp is in the coals, and reaches the underside of the opening, the hearth and a little of the floor.
function embers(f, X, Y, h, dx, dy) {
  const lamp = f.lamp(X + dx * 0.15, Y + dy * 0.15, h + 0.42, { power: 0.2, kind: 'candle' }); lamp.reach = 6; lamp.r0 = 0.9; lamp.tint = 0xff7a34;
  f.later(ctx => {
    lamp.kind = 'fire';      // (only now: the engine builds a hearth of its own at the first fire it finds, as in the suite: up_west.js)
    const o = f.world(X, Y, h), q = f.world(X + dx, Y + dy, h), g = new THREE.Group(), uT = { value: 0 }; g.position.set(o.x, o.y, o.z); g.rotation.y = Math.atan2(q.x - o.x, q.z - o.z);
    const logs = burningLogs(ctx.materials.bark, 1.35, 0.6); logs.position.y = 0.2; g.add(logs);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uT }, transparent: true, depthWrite: false, fog: false,
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT; varying vec2 vU;
${NOISE}
void main() { vec2 d = (vU - 0.5) * 2.0; float e = 1.0 - smoothstep(0.5, 1.0, length(d) + 0.25 * (noise(vU * 9.0) - 0.5)), c = smoothstep(0.38, 0.72, noise(vU * vec2(22.0, 12.0))), b = 0.45 + 0.55 * fbm(vU * 4.0 + vec2(uT * 0.16, -uT * 0.1));
  vec3 ash = vec3(0.05, 0.032, 0.022) * (0.6 + noise(vU * 40.0)); gl_FragColor = vec4(ash + mix(vec3(0.5, 0.05, 0.004), vec3(1.0, 0.36, 0.06), c * b) * (0.22 + c) * b * 1.1, e);
  #include <colorspace_fragment>
}` })); bed.position.y = 0.05; g.add(bed);
    const flame = makeFlames(THREE, mergeGeometries, uT, [[0, 0, 0, 1.35, 1.42, 0], [0, 0.18, 0.12, 1.05, 1.1, 3.7], [0, -0.22, -0.1, 1.0, 1.22, 8.1]], 0.02); flame.position.y = 0.24; g.add(flame);
    ctx.scene.add(g); ctx.track(g, 'r:The Tree Room');
    ctx.animated.push(t => { if (!g.visible) return; uT.value = t; const s = Math.sin(t * 0.21) + Math.sin(t * 0.137 + 2) + 0.5 * Math.sin(t * 0.53), k = 0.86 + 0.07 * s; flame.scale.set(0.94 + 0.06 * k, k, 1); });
  });
}

// What stands in the room. Its middle is the tree's, and everything else keeps to the recesses in its wall, so that the way
// round is clear: the fire to the west, the sofa to the east, a chair by the stair's side, the papers on the far wall.
function room(f, F) {
  const K = f.kit, { X, Y, R } = TREE, c = K.fr(X, Y, F, 0), on = (deg, out = 0, r = R) => K.frAt(X + Math.cos(deg * Math.PI / 180) * (r - out), Y + Math.sin(deg * Math.PI / 180) * (r - out), F, deg + 90);
  { const full = Array.from({ length: 73 }, (_, i) => i / 72 * 2 * Math.PI), ring = (r, z) => full.map(a => [Math.cos(a) * r, Math.sin(a) * r, z]);      // the carpet: a wide ring, its edges rolled under
    for (const q of [[ring(2.4, PILE), ring(10.2, PILE)], [ring(10.2, PILE), ring(10.25, 0.03), ring(10.25, 0)]]) K.put(c, 'wool#a99a80', skin(q, [0, 0, 60])); }
  for (let i = -5; i <= 5; i++) { const y = i * 0.6, h = Math.sqrt(3.5 * 3.5 - y * y); c.block(-h, h, y - 0.31, y + 0.31, 0, 9); }

  // the fire: a carved breast of pale stone in the west recess, low embers, and the family on the shelf with a candle
  { const w = K.fr(X - 13.75, Y, F, 3), H = carvedHearth(K, w, { w: 6.56, tall: 4.4, centre: 13.75, face: 12.15, step: 11.25, relief: 'hearth_relief' }), [x, y] = w.map(H.x, H.y), [x1, y1] = w.map(H.x, H.y + 1);
    embers(f, x, y, F + H.z, x1 - x, y1 - y); logBasket(K, w, 2.62, 2.36, H.z); poker(K, w, -2.95, 2.5, H.z, { lean: 0.22 });
    for (const q of FAMILY) if (q.file) { K.standingFrame(w, q.x, q.y, H.shelf + 0.012, q.w, q.tall, q.file, { frame: q.frame, border: q.border, mat: q.mat, turn: q.turn, lean: 0.15, strut: true }); f.label(w, q.x, q.y + 0.1, H.shelf + 0.1 + q.tall / 2, { ...q.card, size: 0.5, reach: 7 }); }
    for (const q of CITIES) { foldedCard(K, w, q.x, q.y, H.shelf + 0.012, { mat: 'old_cards', part: q.part, open: q.open, shadow: 'contact', turn: q.turn }); f.label(w, q.x - 0.25, q.y + 0.4, H.shelf + 0.45, { ...q.card, size: 0.5, reach: 7 }); }
    K.pictureLight(w.sub(0, -0.22), 0, H.shelf + 1.25, { w: 2.4, out: 0.8, power: 0.3, tint: 0xffd9a8 });      // (one brass light over all of them)
    K.put(w, BRASS, K.geom.lathe([[0, 0], [0.2, 0], [0.21, 0.02], [0.19, 0.035], [0.07, 0.03], [0.055, 0.06], [0.075, 0.1], [0.06, 0.11], [0, 0.1]], { seg: 20 }), { at: [-0.1, 0.78, H.shelf + 0.012] }); K.put(w, 'c#efe4ca/0.6', K.geom.lathe([[0.052, 0.07], [0.05, 0.38], [0.03, 0.4], [0, 0.385]], { seg: 12 }), { at: [-0.1, 0.78, H.shelf + 0.012] });
    const [cx, cy] = w.map(-0.1, 0.78), flame = f.lamp(cx, cy, F + H.shelf + 0.5, { power: 0.18, kind: 'candle' }); flame.r0 = 1.25; flame.reach = 7;      // (soft at close range, so that the photograph beside it is not burnt out)
    f.later(ctx => { const p = f.world(cx, cy, F + H.shelf + 0.42); makeCandleFlames(ctx, [{ x: p.x, y: p.y, z: p.z, s: 0.85 }], { name: 'mantel', lamps: false }); }); }

  curvedSeat(K, c, { r0: 11.5, r1: 14.24, from: -15.3, to: 15.3, h: 1.6, back: 3.0, fabric: 'c#727b56', label: 'sit by the tree' });
  // cushions of Latvian cloth: a large and a small one at one end, and at the other a long low one before the stars
  { const l = K.fr(X + 14.28, Y, F, 1); K.sconce(l, 0, 4.95, { kind: 'shade', lit: true, power: 0.34 }); }      // a small shaded lamp on the wall over the sofa
  K.sconce(on(308, 0, 14.48), 0, 5.1, { kind: 'shade', lit: true, power: 0.26 });      // and one over the armchair
  K.sconce(K.fr(X - 3.35, 37.9, F, 3), 0, 5.5, { kind: 'shade', lit: true, power: 0.3 });      // and one on the way in, so that the steps are seen from both ends
  const cloth = (fr, q) => { wovenCushion(K, fr, { mat: 'weaves', ...q }); f.label(fr, q.x ?? 0, (q.y ?? 0) + 0.45, q.z + q.h * 0.6, { ...q.card, size: Math.max(q.w, q.h) * 0.62, reach: 6.5 }); };
  for (const q of WEAVES.sofa) { const a = q.deg * Math.PI / 180, d = 14.24 - 1.2 - q.out; cloth(K.frAt(X + Math.cos(a) * d, Y + Math.sin(a) * d, F, q.deg + 90), { ...q, z: 1.65 }); }

  { const a = on(308, 0, 14.25).sub(-0.42, 0); K.armchair(a, 'c#8f6443'); cloth(a, { ...WEAVES.chair, y: 1.55, z: 1.52 }); K.throwBlanket(a, -1.56, -0.96, 0.75, 2.05, 2.1, 'c#b39a68', { over: 'arm', drop: { l: 0.62, r: 0.5 }, rho: 0.17, folds: 0.085, wrinkle: 0.035, rz: 0.07 }); }

  // mittens on the wall between the fire and the door: a peg rail that follows it, six pairs, a scarf and one free peg, over a bench
  { const w = along(K, { c, r: R, mid: 225 }), z = 5.2, pegs = pegRail(K, w, { z, length: 8.8, pegs: 8 }); narrowBench(K, w, { length: 5.2, label: 'sit by the fire' });
    pegs.forEach((s, i) => { const fr = w.at(s), q = MITTENS[i]; if (q === 'scarf') scarf(K, fr, { z, mat: 'c#64783c', stripes: [[0.1, 0.18, 'c#e2d3a8'], [0.24, 0.36, 'c#8a2a25'], [0.42, 0.5, 'c#e2d3a8']] }); else if (q) mittenPair(K, fr, { z, seed: i, shadow: 'contact', ...q }); }); for (const s of [-2.2, 2.2]) K.pictureLight(w.at(s), 0, z + 0.7, { w: 1.9, out: 1.0, power: 0.5, tint: 0xffdfb4 });      // (two brass lights, so that the patterns can be read)
    f.label(w.at(0), 0, 0.3, z - 0.8, { ...RAIL, size: 2, reach: 8 }); }

  // the papers: the page of 1584 with its translation, and across the way in from them the two plaques
  const page = on(56.5, 0.12), text = on(37.5, 0.12), frame = { mount: 0.3, lamp: 1.5, power: 0.28 }, P = PAPERS;
  framedPage(f, page, 0, 5.15, 1.95, 2.514, 'russow_1584_f34v', { ...frame, card: P.russow.card }); framedText(f, text, 0, 5.15, 1.95, 2.514, P.russow.text, { ...frame, card: P.russow.card });
  for (const [deg, q] of [[142.5, P.tallinn], [126.5, P.riga]]) { const w = on(deg, 0.07); brassPlate(f, w, 0, 5.75, 2.15, 1.5, q.plate, { lamp: 1.5, power: 0.28 }); f.label(w, 0, 0.15, 5.75, { ...q.card, reach: 6, size: 0.8 });
    framedPage(f, w, 0, 4.1, 1.95, 1.95 * 470 / 1620, q.slug, { mount: 0.12, border: 0.1, card: q.card }); brassPlate(f, w, 0, 3.42, 1.25, 0.17, { title: q.label }, { small: true }); }

  // the far landing's recess: one picture under its own lamp
  framedPage(f, K.fr(X, TREE.back + TREE.end, 10, 2), 0, 4.55, 3.3, 3.3 * 1167 / 1700, 'purvitis_winter', { mount: 0.001, border: 0.22, frame: 'walnut', lamp: 2.0, power: 0.34, glow: 0.45, card: P.winter });
}
