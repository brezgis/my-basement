// The Old Cave once the scene exists (old_cave_form.js has the shape and the plan; read it first). Made a moment after the
// place is dressed, or at once if the visitor is already near, so that none of it holds up the start:
//
//   the rock       the cave's skin: a part of the cliff's, meshed with it in the workers (buildings/cliff-rock.js), so that
//                  the one runs into the other at the mouth and at the aven
//                  with its colour over it in the vertices: dry and warm at the shelf, soot over the fire, damp and darker
//                  toward the water, calcite pale down the cascade, the curtain and the wet stone by the Return
//   the calcite    a column, stalactites (the longest over the broad pool, which drips), soda straws round the aven's
//                  foot, a few stalagmites, the gours' crenellated rims: one mesh, paler and smoother by vertex colour
//   the paintings  Grotte du Calcul's panels and the glyphs of emergence (old_cave_panels.js), painted once, in a worker,
//                  when the visitor first comes near (nearest first), and laid on the rock itself: each a sheet cast onto
//                  the field from in front of it, a hair proud of the face, shown once its pigment has come
//   the light      by day a shaft down the aven onto the broad pool, and its patch on the water
//   the water      the gours, still and dark, each spilling a film into the next; a drop from the longest stalactite
//                  every few seconds and a ring that spreads and goes
//   the creatures  three olms in the broad pool (pale, pink-gilled, slow, mostly still), glow-worm threads, and two cave
//                  salamanders (buildings/cliff-creatures.js); glow-worm threads on the wet end's roof, three bats asleep in the bell-hole over the way in
// All of it is drawn only while the cave can be seen (ctx.track, and near: none of it from the courtyard), and moves only
// while the visitor is in or near it.
//
// Coordinates: built in the building's own frame (x = plan X, y = height, z = -plan Y, as spanya.js's raw geometry)
// and carried into the world by `basis` (old_cave.js).

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dressed } from 'shared/engine/load.js';
import { PLAN, onRock } from './old_cave_form.js';
import { CAVE } from '../buildings/cliff-rock.js';
import { PLAQUES, ASPECT, AUTHORED } from './old_cave_panels.js';      // (its plaques and sizes; the painting itself is done in old_cave_bake.js)
import { makeOlm, makeSalamander, makeSleepingBat } from 'shared/creatures/cave.js';
import { indoorLit, inDarkRoom } from 'shared/lighting.js';      // (lit as the rooms are: without it, the open sky's light and reflections came in through the rock)

const D = Math.PI / 180, TAU = Math.PI * 2;
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const raw = (X, Y, h) => V(X, h, -Y);      // plan to the building's own frame

// What the card says when you look at a painting (E): its own title, date and plaque, from old_cave_panels.js
const FOOT = 'From Grotte du Calcul, Anna’s painted cave of computation: the history of computing, if it happened 17,000 years earlier.';
const FOOT_NEW = 'New to this cave, in Grotte du Calcul’s hand and pigments: a glyph of emergence.';
const NEW = new Set(['dappled', 'murmuration', 'ants']);
const PX_FT = 150;      // texels to the foot of wall (crisp at two feet; the strokes are soft daubs)

export function caveLife(ctx, F, basis) {
  const M = new THREE.Matrix4().makeBasis(V(...basis.ex), V(...basis.ey), V(...basis.ez)).setPosition(V(...basis.o));
  const F0 = F.F0, { sdf, floorAt } = F;
  const [hX, hY] = F.P(PLAN.hearth.t, PLAN.hearth.s), [fX, fY] = F.P(16, 1);
  const mid = raw(hX, hY, F0 + 4).applyMatrix4(M), far = raw(fX, fY, F0 + 4).applyMatrix4(M), mouth = raw(F.M.X, F.M.Y, F0 + 4).applyMatrix4(M);
  const zone = ctx.zoneAt?.(mid.x, mid.y, mid.z, 2);      // (as the room's big things: drawn whenever the cave can be seen, and near)
  // near enough to be drawn at all: the walk's last flight up to the mouth, and the cave itself (never the courtyard)
  const seen = () => { const c = ctx.camera.position; return c.distanceTo(mouth) < 70 || c.distanceTo(mid) < 45 || c.distanceTo(far) < 45; };
  let built = false, near = false, painting = null;
  const go = () => { if (built) return; built = true; const t0 = performance.now(); try { build(); } catch (e) { console.warn('old cave', e); } globalThis.__oldCave.ms = +(performance.now() - t0).toFixed(1); };
  const PAINT_NEAR = 55;      // (feet from the chamber, and on its level: the paints are ground as the visitor comes along the walk)
  dressed.then(() => setTimeout(go, 400));
  ctx.animated.push(() => { const c = ctx.camera.position, d = Math.min(c.distanceTo(mid), c.distanceTo(mouth)); if (!built && d < 50) go(); if (built && painting && d < PAINT_NEAR && Math.abs(c.y - mid.y) < 16) { const p = painting; painting = null; p(); } });

  // ---- for test pictures: where things are, and views between them ----
  // __oldCave.at(name) -> [X, Y, h] (plan): a painting's id, a pool's id ('A'..'D'), 'mouth', 'hearth', 'column', 'alcove',
  // 'bats', 'aven', 'way3' (a point of the way in), or [t, s] in the gallery's frame (h: its floor)
  // __oldCave.view(from, to, toHeight = 5 over the floor there, eye = 4.85) -> a ?view= string standing at the one and looking at the other
  const where = a => {
    if (Array.isArray(a)) { const [X, Y] = F.P(a[0], a[1]); return [X, Y, a[2] ?? floorAt(X, Y)]; }
    if (/^way[\d.]+$/.test(a)) { const w = F.wayAt(+a.slice(3)); return [w.X, w.Y, w.f]; }
    const pt = PLAN.paintings.find(p => p.id === a); if (pt) return R.place(pt, ASPECT[pt.id]).c;
    const pool = F.pools.find(p => p.id === a); if (pool) return [pool.X, pool.Y, F0 + pool.water];
    const named = { mouth: [F.M.X, F.M.Y], hearth: F.P(PLAN.hearth.t, PLAN.hearth.s), column: F.P(PLAN.column.t, PLAN.column.s), alcove: F.P(6.5, 7.0), bats: F.P(PLAN.bats.t, PLAN.bats.s), aven: [F.AV[0].X, F.AV[0].Y] }[a];
    if (!named) throw new Error('old cave: no place called ' + a);
    return [named[0], named[1], floorAt(named[0], named[1])];
  };
  const view = (a, b, h1 = 5, eye = 4.85) => {
    const [X, Y, h] = where(a), [tX, tY, th] = where(b), p = raw(X, Y, h).applyMatrix4(M), t = raw(tX, tY, th + (typeof b === 'string' && (PLAN.paintings.some(q => q.id === b)) ? 0 : h1)).applyMatrix4(M), d = t.clone().sub(p);
    return [p.x, p.y, p.z, Math.atan2(-d.x, -d.z), Math.atan2(t.y - (p.y + eye), Math.hypot(d.x, d.z))].map(v => +v.toFixed(3)).join(','); };
  globalThis.__oldCave = { at: where, view, form: F, plan: PLAN };

  // ---- on the rock: where a line from a point meets it, and which way its face looks (old_cave_form.js) ----
  const R = onRock(F), { hit, normalAt } = R, roofOver = (X, Y, from) => hit(X, Y, from, 0, 0, 1, 40);

  function build() {
    const add = (obj, name) => { obj.name = name; ctx.scene.add(inDarkRoom(obj)); if (zone && ctx.track) ctx.track(obj, zone, seen); else ctx.animated.push(() => { obj.visible = seen(); }); return obj; };
    const r = rng(7311);

    // ---- the skin: a part of the cliff's own, meshed with it (buildings/cliff-rock.js), put in place when it comes ----
    const A9 = F.AV.at(-2), avenTop = V(A9.X, A9.h, -A9.Y);
    CAVE.skin.then(({ rock: g, sheets }) => {
      g.applyMatrix4(M); g.computeBoundingSphere();
      const mesh = add(new THREE.Mesh(g, ctx.materials.rockface), 'old cave rock'); mesh.receiveShadow = true;
      globalThis.__oldCave.rock = { tris: g.index.count / 3 };
      if (sheets) panelsFrom(sheets);
    });

    // ---- calcite: every formation in one geometry, its colour in the vertices -----------------------------------------
    const parts = [];
    const CREAM = new THREE.Color().setRGB(1.3, 1.2, 1.02), HONEY = new THREE.Color().setRGB(1.05, 0.88, 0.66), OCHRE = new THREE.Color().setRGB(0.85, 0.6, 0.42), WET = new THREE.Color().setRGB(1.4, 1.34, 1.22);      // (multiplying the rock's own colour; wet calcite no paler than the rock round it: pale cream read as plaster)
    const paint = (g, fn) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let q = 0; q < p.count; q++) { fn(col, p.getX(q), p.getY(q), p.getZ(q), q); c.set([col.r, col.g, col.b], q * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
    // a hanging or standing cone of calcite: from `base` along `dir` for `len`, radius r0 at the root, a little wavy
    function spike(base, dir, len, r0, seed, o = {}) {
      const q = rng(seed), n = o.seg ?? 7, rows = o.rows ?? 7, pos = [], idx = [], dirN = dir.clone().normalize();
      const side = Math.abs(dirN.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), u = new THREE.Vector3().crossVectors(dirN, side).normalize(), w = new THREE.Vector3().crossVectors(dirN, u);
      const ph = q() * 6, bend = V((q() - 0.5) * 0.12, 0, (q() - 0.5) * 0.12).multiplyScalar(len);
      for (let j = 0; j <= rows; j++) {
        const t = j / rows, along = -0.35 + (len + 0.35) * t, rad = j === rows ? 0.004 : r0 * Math.pow(1 - t * 0.97, o.pow ?? 1.5) * (1 + 0.12 * Math.sin(t * 9 + ph)) + 0.006;
        const c = base.clone().addScaledVector(dirN, Math.max(along, -0.35)).addScaledVector(bend, t * t);
        for (let m = 0; m < n; m++) { const a = (m / n) * TAU, rr = rad * (1 + 0.1 * Math.sin(a * 3 + ph + t * 4)); pos.push(...c.clone().addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr).toArray()); }
      }
      for (let j = 0; j < rows; j++) for (let m = 0; m < n; m++) { const a = j * n + m, b = j * n + (m + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const tone = o.tone ?? HONEY;
      return paint(g, (col, x, y, z, k) => { const t = Math.floor(k / n) / rows; col.copy(tone).lerp(WET, Math.pow(t, 1.5) * 0.6).multiplyScalar(0.9 + 0.1 * Math.sin(t * 20 + ph)); });
    }
    // hang one from the roof over (X, Y), if the roof there is at least `minH` over the floor; its tip
    const hang = (X, Y, len, r0, seed, tone, minH = 7.2) => {
      const f = floorAt(X, Y), top = roofOver(X, Y, f + 1.5); if (!top || top[2] - len - f < minH) return null;
      parts.push(spike(raw(X, Y, top[2] + 0.25), V(0, -1, 0), len + 0.25, r0, seed, { tone })); return raw(X, Y, top[2] - len);
    };
    const stand = (X, Y, len, r0, seed, tone = HONEY) => { parts.push(spike(raw(X, Y, floorAt(X, Y) - 0.05), V(0, 1, 0), len, r0, seed, { tone, pow: 1.1 })); };

    // stalactites: a cluster over the broad pool (the longest drips), soda straws round the aven's foot, a few on the
    // pinch's roof and the near end's
    const Dp = F.pools.find(p => p.olms);
    let dripTip = null;
    for (let n = 0; n < 9; n++) { const a = r() * TAU, d = 0.6 + r() * 1.3; hang(Dp.X + Math.cos(a) * d, Dp.Y + Math.sin(a) * d, 0.3 + r() * 1.1, 0.06 + r() * 0.08, 100 + n, n % 3 ? HONEY : CREAM, 4); }
    { const [X, Y] = F.P(PLAN.pools[3].t - 0.6, PLAN.pools[3].s - 0.3); dripTip = hang(X, Y, 1.4, 0.13, 99, HONEY, 4) ?? raw(X, Y, F0 + 6); }
    for (let n = 0; n < 22; n++) { const A0 = F.AV[0], a = r() * TAU, d = A0.r * (0.75 + r() * 0.35); hang(A0.X + Math.cos(a) * d, A0.Y + Math.sin(a) * d, 0.15 + r() * 0.45, 0.02 + r() * 0.012, 200 + n, CREAM, 5); }
    for (let n = 0; n < 8; n++) { const [X, Y] = F.P(5.5 + r() * 6, -2.5 + r() * 5); hang(X, Y, 0.4 + r() * 1.0, 0.07 + r() * 0.08, 300 + n, n % 3 ? HONEY : OCHRE); }
    for (let n = 0; n < 6; n++) { const [X, Y] = F.P(-6 + r() * 8, -3 + r() * 7); hang(X, Y, 0.3 + r() * 0.6, 0.05 + r() * 0.06, 400 + n, OCHRE, 7.6); }
    // stalagmites, small and few: on the gours' mound, by the column, at the wet end's walls
    for (const [t, s, len, r0, seed, tone] of [[19.9, 4.3, 0.7, 0.2, 500, CREAM], [20.3, 3.3, 0.45, 0.15, 501, CREAM], [9.3, 3.5, 0.9, 0.22, 502], [9.0, 1.9, 0.6, 0.18, 503], [14.0, -3.6, 0.5, 0.17, 504], [-7.5, 3.4, 0.6, 0.2, 505]]) { const [X, Y] = F.P(t, s); stand(X, Y, len, r0, seed, tone ?? HONEY); }

    // the column: a stalactite and a stalagmite grown into one, ringed and lobed
    { const [cx, cy] = F.P(PLAN.column.t, PLAN.column.s), fl = floorAt(cx, cy), top = (roofOver(cx, cy, fl + 2)?.[2] ?? fl + 8) + 0.5;
      const H = top - fl + 0.2, n = 16, rows = 48, pos = [], idx = [], R0 = PLAN.column.r;
      for (let j = 0; j <= rows; j++) { const t = j / rows, h = t * H;
        for (let m = 0; m < n; m++) { const a = (m / n) * TAU, rad = R0 * 0.5 + 0.45 * Math.exp(-h / 0.7) + 0.75 * Math.exp(-(H - h) / 1.0) + 0.07 * Math.sin(h * 4.3 + a) + 0.1 * Math.sin(a * 3 + h * 0.8) + 0.07 * Math.sin(a * 7 - h * 2) + 0.05 * Math.max(0, Math.sin(a * 11 + Math.sin(h * 2)));      // (ringed, lobed, fluted with drip runnels)
          pos.push(cx + Math.cos(a) * rad, fl - 0.1 + h, -(cy + Math.sin(a) * rad)); } }
      for (let j = 0; j < rows; j++) for (let m = 0; m < n; m++) { const a = j * n + m, b = j * n + (m + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      parts.push(paint(g, (col, x, y) => { const h = y - fl, band = 0.5 + 0.5 * Math.sin(h * 3.1 + Math.sin(h * 0.7) * 2); col.copy(CREAM).lerp(HONEY, band * 0.6).lerp(OCHRE, Math.max(0, Math.sin(h * 1.3 + 1)) * 0.25); })); }

    // the gours: a crenellated dam of calcite round each, the water held to its crest
    const outline = (p, a, k = 1) => { const lob = 1 + 0.08 * Math.sin(3 * a + p.t) + 0.05 * Math.sin(5 * a + p.s * 2) + 0.03 * Math.sin(9 * a), x = p.a * Math.cos(a) * lob * k, y = p.b * Math.sin(a) * lob * k;
      const dt = x * p.ca - y * p.sa, ds = x * p.sa + y * p.ca; return F.P(p.t + dt, p.s + ds); };
    for (const p of F.pools) {
      const W = F0 + p.water, n = 72, prof = [[-0.12, -0.14], [-0.04, 0.0], [0.0, 0.03], [0.05, 0.036], [0.13, 0.012], [0.3, -0.07], [0.52, -0.24]], pos = [], idx = [];
      for (let m = 0; m <= n; m++) { const a = (m / n) * TAU, [X, Y] = outline(p, a), [X2, Y2] = outline(p, a, 1.1), dx = X2 - X, dy = Y2 - Y, l = Math.hypot(dx, dy) || 1, crest = 0.012 * Math.sin(a * 37) + 0.008 * Math.sin(a * 91);
        for (const [d, h] of prof) pos.push(X + dx / l * d, W + h + (h > 0 ? crest : 0), -(Y + dy / l * d)); }
      const np = prof.length; for (let m = 0; m < n; m++) for (let j = 0; j < np - 1; j++) { const a = m * np + j, b = a + np; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      parts.push(paint(g, (col, x, y) => { const h = y - W; col.copy(HONEY).lerp(CREAM, Math.min(1, 0.6 + h * 8)).multiplyScalar(0.88 + 0.12 * Math.sin(x * 9 + y * 30)); }));
    }
    const calcite = ctx.materials.calcite;
    const rockGeo = mergeGeometries(parts.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; }), false);
    rockGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rockGeo.attributes.position.count * 2), 2));
    rockGeo.applyMatrix4(M); rockGeo.computeBoundingSphere();
    add(new THREE.Mesh(rockGeo, calcite), 'cave calcite').receiveShadow = true;

    // ---- the day down the aven: a shaft from where it comes out of the rock to the broad pool, and its patch ----------
    const U = { uK: { value: 0 }, uT: { value: 0 } };
    { const top = avenTop, bot = raw(Dp.X, Dp.Y, F0 + Dp.water), axis = top.clone().sub(bot), len = axis.length();
      const g = new THREE.CylinderGeometry(1.2, 1.9, len, 24, 6, true); g.translate(0, len / 2, 0);
      const along = g.attributes.position, t = new Float32Array(along.count); for (let q = 0; q < along.count; q++) t[q] = 1 - along.getY(q) / len; g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.clone().normalize())); g.translate(bot.x, bot.y, bot.z); g.applyMatrix4(M);
      const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
        vertexShader: 'attribute float aT; varying float vT; varying vec3 vN, vV; void main() { vT = aT; vec4 w = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); gl_Position = projectionMatrix * w; }',
        fragmentShader: 'uniform float uK, uT; varying float vT; varying vec3 vN, vV; void main() { float e = pow(abs(dot(vN, vV)), 2.2); float a = uK * e * smoothstep(0.0, 0.1, vT) * (1.0 - smoothstep(0.75, 1.0, vT)) * (0.85 + 0.15 * sin(vT * 23.0 + uT * 0.4)); gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * a * 0.075, 1.0); }' });
      add(new THREE.Mesh(g, mat), 'cave window shaft').renderOrder = 7;
      const pg = new THREE.CircleGeometry(1, 40); pg.rotateX(-Math.PI / 2); pg.scale(1.7, 1, 1.4); pg.translate(bot.x, bot.y + 0.012, bot.z); pg.applyMatrix4(M);
      const pm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uK, uT; varying vec2 vU; void main() { float r = length(vU - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.9, 0.74) * uK * 0.16 * (1.0 - smoothstep(0.15, 1.0, r)) * (0.9 + 0.1 * sin(uT * 1.3 + vU.x * 9.0)), 1.0); }' });
      add(new THREE.Mesh(pg, pm), 'cave window patch').renderOrder = 5;
      const e = top.clone().applyMatrix4(M), b = bot.clone().applyMatrix4(M), d = e.clone().sub(b);      // (a test view up the aven: __oldCave.up)
      const st = b.clone().addScaledVector(d.clone().setY(0).normalize(), -3.2);
      globalThis.__oldCave.up = [st.x, floorAt(...[Dp.X, Dp.Y]) + 0.2, st.z, Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.92].map(v => +v.toFixed(3)).join(','); }

    // ---- the paintings, cast onto the rock (in the worker: old_cave_form.js, onRock().sheet) -------------------------
    // (each a sheet over the face, 0.06 ft proud of it; it joins the scene only once its pigment has come: a transparent
    // material with no map yet is a pale sheet)
    const panels = [], maxAniso = ctx.renderer?.capabilities?.getMaxAnisotropy?.() ?? 8;
    function panelsFrom(sheets) {
      const T0 = performance.now();
      for (const sh of sheets) {
        const pt = PLAN.paintings.find(p => p.id === sh.id), g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(sh.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(sh.normal, 3)); g.setAttribute('uv', new THREE.BufferAttribute(sh.uv, 2)); g.setIndex(new THREE.BufferAttribute(sh.index, 1));
        g.applyMatrix4(M);
        const { c, n } = sh, centre = raw(c[0] + n[0] * 0.3, c[1] + n[1] * 0.3, c[2] + n[2] * 0.3).applyMatrix4(M);
        panels.push({ id: pt.id, g, centre, k: Math.min(2048, pt.w * PX_FT) / AUTHORED[pt.id] });
        if (pt.card === false) continue;
        const P = PLAQUES[pt.id], card = { title: P.title, kicker: [P.date, P.who].filter(Boolean).join(' · '), text: P.body, foot: NEW.has(pt.id) ? FOOT_NEW : FOOT };
        ctx.interact?.push({ x: centre.x, y: centre.y, z: centre.z, reach: 10, size: Math.min(2.4, pt.w * 0.4), label: () => 'look at the painting', act: () => import('shared/engine/card.js').then(m => m.showCard(card)).catch(() => ctx.flash?.(card.title)) });
      }
      stats.panels = panels.length; stats.setupMs = Math.round(performance.now() - T0); stats.misses = Object.fromEntries(sheets.filter(q => q.misses).map(q => [q.id, q.misses]));
      painting = startPainting;
    }
    // the painting itself waits for the visitor to come near (the animated hook above calls this once), then goes to a
    // worker or two, nearest panel first; what comes back is put on the GPU one panel a frame
    const arrived = [], stats = globalThis.__oldCave.paint = { panels: 0, painted: 0, texels: 0, ms: 0 };
    ctx.animated.push(() => { const a = arrived.shift(); if (!a) return;
      const p = panels.find(q => q.id === a.id), tex = new THREE.DataTexture(a.data, a.width, a.height);
      tex.flipY = true; tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = Math.min(8, maxAniso); tex.needsUpdate = true;
      tex.onUpdate = () => { tex.image.data = null; };      // (once on the GPU, let go of the copy)
      const mat = indoorLit(new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.97, metalness: 0, envMapIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      add(new THREE.Mesh(p.g, mat), 'cave painting ' + p.id).renderOrder = 2;
      stats.painted++; stats.texels += a.width * a.height; if (stats.painted === panels.length) stats.ms = Math.round(performance.now() - stats.t0); });
    const startPainting = () => {
      stats.t0 = performance.now();
      const c = ctx.camera.position, queue = panels.slice().sort((a, b) => a.centre.distanceToSquared(c) - b.centre.distanceToSquared(c)).map(p => ({ id: p.id, k: p.k }));
      const onMain = () => import('./old_cave_panels.js').then(m => { const step = () => { const j = queue.shift(); if (!j) return; try { arrived.push({ id: j.id, ...m.bakePanel(j.id, j.k) }); } catch (e) { console.warn('old cave: could not paint ' + j.id, e); } setTimeout(step, 30); }; step(); });
      let workers = [];
      try {
        if (typeof OffscreenCanvas === 'undefined') throw new Error('no OffscreenCanvas');
        for (let n = 0; n < 2; n++) { const w = new Worker(new URL('./old_cave_bake.js', import.meta.url), { type: 'module' });
          const next = () => { const j = w.job = queue.shift(); if (j) w.postMessage(j); else w.terminate(); };
          w.onmessage = ({ data }) => { w.job = null; arrived.push(data); next(); };
          w.onerror = e => { e.preventDefault?.(); if (!workers.length) return; for (const x of workers) { x.terminate(); if (x.job) queue.unshift(x.job); } workers = []; onMain(); };      // (a worker that cannot paint: the rest is painted here, a panel at a time)
          workers.push(w); next(); }
      } catch (e) { for (const x of workers) x.terminate(); workers = []; onMain(); }
    };

    // ---- water: the gours, each spilling into the next; the drip ---------------------------------------------------------
    const life = new THREE.Group(); life.matrixAutoUpdate = false; life.matrix.copy(M); life.matrixWorldNeedsUpdate = true; add(life, 'cave life');
    const waterMat = indoorLit(new THREE.MeshStandardMaterial({ color: 0x1c2f2b, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.34, envMapIntensity: 0.3, depthWrite: false }));
    for (const p of F.pools) {
      const n = 48, pos = [raw(p.X, p.Y, F0 + p.water).toArray()]; for (let m = 0; m <= n; m++) { const [X, Y] = outline(p, m / n * TAU, 0.995); pos.push(raw(X, Y, F0 + p.water).toArray()); }
      const idx = []; for (let m = 1; m <= n; m++) idx.push(0, m, m + 1);      // (facing up)
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setIndex(idx); g.computeVertexNormals();
      const w = new THREE.Mesh(g, waterMat); w.renderOrder = 4; life.add(w);
    }
    // the films over each dam into the pool below: a thin moving sheen down the lip
    { const pos = [], tv = [], idx = [], P = F.pools;
      for (let k = 0; k < P.length - 1; k++) {
        const A = P[k], B = P[k + 1]; let best = null;
        for (let m = 0; m < 96; m++) { const a = m / 96 * TAU, [X, Y] = outline(A, a, 1.06), d = Math.hypot(X - B.X, Y - B.Y); if (!best || d < best.d) best = { a, d }; }
        for (let side = -3; side <= 3; side++) { const a = best.a + side * 0.07, [X0, Y0] = outline(A, a, 1.0), [X1, Y1] = outline(A, a, 1.32), base = pos.length / 3;
          for (let j = 0; j <= 4; j++) { const u = j / 4, X = X0 + (X1 - X0) * u, Y = Y0 + (Y1 - Y0) * u, top = F0 + A.water + 0.075;
            pos.push(...raw(X, Y, u < 0.15 ? top : Math.min(top, Math.max(floorAt(X, Y), F0 + B.water) + 0.035)).toArray()); tv.push(u); }
          if (side > -3) for (let j = 0; j < 4; j++) { const a2 = base + j, b2 = base - 5 + j; idx.push(b2, a2, a2 + 1, b2, a2 + 1, b2 + 1); } }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(tv, 1)); g.setIndex(idx);
      const fm = new THREE.ShaderMaterial({ uniforms: { uT: U.uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
        vertexShader: 'attribute float aT; varying float vT; varying vec3 vP; void main() { vT = aT; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uT; varying float vT; varying vec3 vP; void main() { float s = 0.5 + 0.5 * sin(vT * 26.0 - uT * 5.0 + vP.x * 9.0 + vP.z * 7.0); gl_FragColor = vec4(vec3(0.55, 0.52, 0.46) * (0.1 + 0.22 * s * s) * (1.0 - smoothstep(0.7, 1.0, vT)), 1.0); }' });
      const films = new THREE.Mesh(g, fm); films.renderOrder = 5; life.add(films); }
    const DW = F0 + Dp.water;
    const ripples = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff4e0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.visible = false; m.renderOrder = 5; life.add(m); return { m, t: 9 }; });
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), indoorLit(new THREE.MeshStandardMaterial({ color: 0xf4f0e8, roughness: 0.05, transparent: true, opacity: 0.8 }))); drop.visible = false; life.add(drop);
    const DRIP = { next: 3, fall: -1, x: dripTip.x, z: dripTip.z, y0: dripTip.y - 0.03 };
    let ri = 0;
    const splash = (x, z, k) => { const p = ripples[ri++ % ripples.length]; p.m.position.set(x, DW + 0.004, z); p.t = 0; p.k = k; p.m.visible = true; };

    // ---- the creatures -----------------------------------------------------------------------------------------------
    // the olms, in the broad pool: kept to its inside (in the gallery's frame), mostly resting on the bottom
    const olms = [0, 1, 2].map(n => makeOlm(n, indoorLit));
    const inPool = (x, z, k = 0.72) => { const [t, s] = F.TS(x, -z); return F.poolLocal(Dp, t, s) < k; };
    const pickSpot = q => { for (let n = 0; n < 30; n++) { const [X, Y] = F.P(Dp.t + (q() * 2 - 1) * Dp.a * 0.75, Dp.s + (q() * 2 - 1) * Dp.b * 0.75); if (inPool(X, -Y, 0.6)) return V(X, 0, -Y); } return V(Dp.X, 0, -Dp.Y); };
    const oq = rng(919);
    for (const o of olms) { const p = pickSpot(oq); o.x = p.x; o.z = p.z; o.ang = oq() * TAU; o.rest = 2 + oq() * 20; o.target = null; o.y = DW - 0.28 - oq() * 0.06; o.mesh.position.set(o.x, o.y, o.z); life.add(o.mesh); }

    // three bats asleep in the bell-hole over the way in, where the fire reaches: findable, if you look up
    const batsAt = [];
    { const [bx, by] = F.P(PLAN.bats.t, PLAN.bats.s), base = floorAt(bx, by);
      for (let n = 0; n < 3; n++) { const X = bx + [0, 0.42, -0.3][n], Y = by + [0, 0.15, 0.36][n], top = roofOver(X, Y, base + 3); if (!top) continue;
        const b = makeSleepingBat(n, indoorLit), p = raw(X, Y, top[2] - 0.02); b.position.copy(p); b.rotation.y = n * 1.7; b.userData.s = 1.5; life.add(b); batsAt.push(b); }
      if (batsAt.length) { const c = batsAt[0].position.clone().applyMatrix4(M);
        ctx.interact?.push({ x: c.x, y: c.y - 1.5, z: c.z, reach: 12, size: 1.2, label: () => 'look up at the bats', act: () => ctx.flash?.('Greater horseshoe bats, asleep, each wrapped whole in its wings') }); } }

    // glow-worm threads on the wet end's roof: a silk thread beaded with drops below each light
    const glow = { value: 1 };
    { const pts = [], kind = [], lines = [], q = rng(4242), G = PLAN.glow;
      for (let n = 0; n < 160 && pts.length < 600; n++) { const [X, Y] = F.P(G.t0 + q() * (G.t1 - G.t0), -4 + q() * 8.5), f = floorAt(X, Y), top = roofOver(X, Y, f + 2); if (!top || top[2] - f < G.h0) continue;
        const nn = normalAt(...top), p = raw(top[0] + nn[0] * 0.03, top[1] + nn[1] * 0.03, top[2] + nn[2] * 0.03);
        pts.push(p.x, p.y - 0.02, p.z); kind.push(1);
        const len = 0.12 + q() * q() * 0.9; lines.push(p.x, p.y - 0.02, p.z, p.x, p.y - 0.02 - len, p.z);
        for (let d = 0.06 + q() * 0.04; d < len; d += 0.05 + q() * 0.05) { pts.push(p.x + (q() - 0.5) * 0.004, p.y - 0.02 - d, p.z); kind.push(0); } }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
      life.add(Object.assign(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xc8d4d0, transparent: true, opacity: 0.08, depthWrite: false })), { name: 'glow-worm silk' }));
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pg.setAttribute('aK', new THREE.Float32BufferAttribute(kind, 1));
      const ph = new Float32Array(kind.length); for (let n = 0; n < ph.length; n++) ph[n] = q() * 50; pg.setAttribute('aP', new THREE.BufferAttribute(ph, 1));
      const pm = new THREE.ShaderMaterial({ uniforms: { uG: glow, uT: U.uT, uPx: { value: (ctx.renderer?.domElement?.height ?? 900) * 0.5 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
        vertexShader: 'attribute float aK, aP; uniform float uT, uPx; varying float vK, vA; void main() { vK = aK; vA = aK > 0.5 ? 0.75 + 0.25 * sin(uT * 0.21 + aP) : 0.22; vec4 w = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp((aK > 0.5 ? 0.09 : 0.03) * uPx / -w.z, 1.5, 14.0); gl_Position = projectionMatrix * w; }',
        fragmentShader: 'uniform float uG; varying float vK, vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.1, 1.0, r)) * vA * uG; vec3 c = vK > 0.5 ? vec3(0.45, 0.95, 1.0) : vec3(0.35, 0.65, 0.7); gl_FragColor = vec4(c * a, 1.0); }' });
      const glows = new THREE.Points(pg, pm); glows.name = 'glow-worms'; glows.renderOrder = 6; life.add(glows); }
    inDarkRoom(life);
    life.updateMatrixWorld(true);

    // ---- what moves, while the visitor is in the cave or at its mouth -----------------------------------------------
    const local = new THREE.Vector3(), Minv = M.clone().invert();
    ctx.animated.push((t, dt = 1 / 60) => {
      const c = ctx.camera.position; near = (c.distanceTo(mid) < 34 || c.distanceTo(far) < 30 || c.distanceTo(mouth) < 12) && Math.abs(c.y - mid.y) < 22;
      if (!near) return;
      dt = Math.min(dt, 0.1);
      const day = ctx.day?.light ?? 0.5;
      U.uT.value = t; U.uK.value = Math.max(0, Math.min(1, (day - 0.18) / 0.5));
      glow.value = 1 - 0.55 * U.uK.value;
      local.copy(c).applyMatrix4(Minv);
      // the drip: a drop gathers, falls, rings the water, and a plink if you are there to hear it
      if (DRIP.fall < 0) { DRIP.next -= dt; drop.visible = DRIP.next < 0.8; drop.position.set(DRIP.x, DRIP.y0 - 0.01 * Math.max(0, 0.8 - DRIP.next), DRIP.z); if (DRIP.next <= 0) DRIP.fall = 0; }
      else { DRIP.fall += dt; const y = DRIP.y0 - 16 * DRIP.fall * DRIP.fall; drop.position.y = y;
        if (y <= DW) { DRIP.fall = -1; DRIP.next = 4 + Math.random() * 7; drop.visible = false; splash(DRIP.x, DRIP.z, 1); setTimeout(() => splash(DRIP.x, DRIP.z, 0.5), 260);
          const d = local.distanceTo(V(DRIP.x, DW, DRIP.z)); if (d < 30) ctx.sound?.note?.(88 + Math.floor(Math.random() * 6), 0, 0.42, 0.05 / (1 + d * d / 60)); } }
      for (const p of ripples) { if (p.t > 4) { p.m.visible = false; continue; } p.t += dt; const s = 0.05 + p.t * 0.34; p.m.scale.setScalar(s); p.m.material.opacity = 0.32 * p.k * Math.pow(Math.max(0, 1 - p.t / 3.6), 1.6); }
      // the olms: long rests on the bottom, a slow swim to somewhere else in the pool, gills breathing
      for (const o of olms) {
        if (o.target) { const dx = o.target.x - o.x, dz = o.target.z - o.z, d = Math.hypot(dx, dz), want = Math.atan2(-dz, dx);
          let da = ((want - o.ang + Math.PI) % TAU + TAU) % TAU - Math.PI; o.ang += Math.max(-0.5 * dt, Math.min(0.5 * dt, da));
          const sp = (Math.abs(da) > 1 ? 0.03 : 0.11) * Math.min(1, d * 2.5), nx = o.x + Math.cos(o.ang) * sp * dt, nz = o.z - Math.sin(o.ang) * sp * dt; o.swim += dt * 5.5; o.amp += (0.045 - o.amp) * dt;
          if (inPool(nx, nz, 0.8)) { o.x = nx; o.z = nz; }
          if (d < 0.06 || !inPool(nx, nz, 0.8)) { o.target = null; o.rest = 6 + Math.random() * 40; } }
        else { o.rest -= dt; o.amp += (0.006 - o.amp) * dt * 0.8; o.swim += dt * 0.8; if (o.rest <= 0) o.target = pickSpot(Math.random); }
        o.mesh.position.set(o.x, o.y, o.z); o.mesh.rotation.y = o.ang; o.bend(o.swim, o.amp, t);
      }
      // the bats: breathing, now and then a shiver
      for (let n = 0; n < batsAt.length; n++) { const b = batsAt[n], k = b.userData.s, s = k * (1 + 0.025 * Math.sin(t * 1.4 + n * 2)); b.scale.set(s, k, s); b.rotation.z = Math.sin(t * 0.07 + n) > 0.995 ? 0.06 * Math.sin(t * 30) : 0; }
    });
  }
}
