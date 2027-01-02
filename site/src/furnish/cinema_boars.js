// Kaya and Yavuz as soft toys, for two seats of the Cinema: the boars of Göbekli Tepe with their outline kept and everything
// else gone soft. Kaya crouches with his long snout shut and a box of popcorn between his feet. Yavuz sits up, one seat away,
// with a mouth that is open and made of felt, and has one eye on his brother.
//
//   kaya(ctx, matrix, o)      yavuz(ctx, matrix, o)
//     matrix   the seat's frame in the world (x across it, y out from its back, z up from its floor), as f.matrix(seat) gives it
//     o: { zone,               what it is drawn with
//          z (1.51), y (1.95)  how high the cushion is where the toy sits, and how far out from the seat's back
//          lean, turn          a little more to one side, and a turn of the whole toy (radians)
//          look                the turn of Yavuz's head, toward +x if it is over 0 (0.5)
//          near (42) }         nothing is made until a visitor is this close, in feet
//   Each gives { item, squash() }. E squashes the toy, lets it come back, and then shows its card.
//
// The body is a field of soft shapes run together, cut into a mesh once. Over it lie two thin coats of the same mesh that are
// only dots, which is what a short pile looks like. A boar is one mesh of fur and one of felt, buttons and thread.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { showCard } from 'shared/engine/card.js';

// ---- the field: f forward, v up, w to the side (feet) ------------------------------------------------------------------------
const egg = (c, r, k = 0.05) => ({ k, d: p => { const a = Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]), b = Math.hypot((p[0] - c[0]) / r[0] ** 2, (p[1] - c[1]) / r[1] ** 2, (p[2] - c[2]) / r[2] ** 2); return b < 1e-6 ? -Math.min(...r) : a * (a - 1) / b; } });
const limb = (a, b, ra, rb, k = 0.05) => { const q = b.map((v, i) => v - a[i]), l = q[0] ** 2 + q[1] ** 2 + q[2] ** 2; return { k, d: p => { const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * q[0] + (p[1] - a[1]) * q[1] + (p[2] - a[2]) * q[2]) / l)); return Math.hypot(p[0] - a[0] - q[0] * t, p[1] - a[1] - q[1] * t, p[2] - a[2] - q[2] * t) - ra - (rb - ra) * t; } }; };
const pair = (fn, ...a) => [1, -1].map(s => fn(...a.map(v => (Array.isArray(v) && v.length === 3 && !v.size ? [v[0], v[1], v[2] * s] : v))));
const size = (...r) => Object.assign(r, { size: true });
const join = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
const field = parts => p => parts.reduce((d, q) => join(d, q.d(p), q.k), 9);

// the field cut into a mesh: a point in every cell that the surface goes through, and a square across every edge that it crosses
function cut(d, [lo, hi], s) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / s) + 1), at = (i, j, k) => i + n[0] * (j + n[1] * k), D = new Float32Array(n[0] * n[1] * n[2]), cell = new Map(), pts = [], tri = [];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) D[at(i, j, k)] = d([lo[0] + i * s, lo[1] + j * s, lo[2] + k * s]);
  const point = (i, j, k) => { const key = at(i, j, k); let v = cell.get(key); if (v !== undefined) return v; const c = [0, 0, 0]; let m = 0;
    for (let e = 0; e < 12; e++) { const ax = e >> 2, u = (ax + 1) % 3, w = (ax + 2) % 3, a = [i, j, k]; a[u] += e & 1; a[w] += e >> 1 & 1; const b = a.slice(); b[ax]++; const x = D[at(...a)], y = D[at(...b)]; if (x < 0 === y < 0) continue; const t = x / (x - y); for (let q = 0; q < 3; q++) c[q] += a[q] + (q === ax ? t : 0); m++; }
    cell.set(key, v = pts.length); pts.push(c.map((x, q) => lo[q] + x / m * s)); return v; };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) for (let ax = 0; ax < 3; ax++) { const a = [i, j, k], b = [i, j, k]; b[ax]++; const x = D[at(...a)] < 0, y = D[at(...b)] < 0; if (x === y) continue;
    const u = (ax + 1) % 3, w = (ax + 2) % 3, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([m, o]) => { const c = a.slice(); c[u] -= m; c[w] -= o; return point(...c); }); tri.push(...(x ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]])); }
  // (each point drawn onto the surface itself, and its way out taken from the field)
  const out = p => { const e = 0.006, g = [0, 1, 2].map(i => { const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; return d(a) - d(b); }), l = Math.hypot(...g) || 1; return g.map(v => v / l); };
  for (let r = 0; r < 2; r++) for (const p of pts) { const g = out(p), v = d(p); for (let i = 0; i < 3; i++) p[i] -= g[i] * v; }
  return { pts, tri, nor: pts.map(out), out };
}

// ---- the fur: the body, and two coats of dots over it -------------------------------------------------------------------------
let pile = null;
function pileMap() {      // (a small square of hairs: how likely each spot is to be there in a higher coat, and a little light and dark)
  if (pile) return pile; const S = 128, a = new Uint8Array(S * S * 4).fill(0), h = new Float32Array(S * S); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 2300; i++) { const x = r() * S, y = r() * S, v = 0.45 + 0.55 * r(), R = 1.5 + 0.7 * r(); for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const X = Math.floor(x) + j, Y = Math.floor(y) + k, q = v * Math.max(0, 1 - Math.hypot(X + 0.5 - x, Y + 0.5 - y) / R), t = (X + S) % S + S * ((Y + S) % S); h[t] = Math.max(h[t], q); } }
  for (let i = 0; i < S * S; i++) { const c = 205 + 50 * Math.min(1, h[i] * 1.5); a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = c; a[i * 4 + 3] = Math.max(34, 255 * Math.min(1, h[i] * 1.25));      // (never quite nothing, so that the lowest coat is whole)
  }
  pile = new THREE.DataTexture(a, S, S); pile.wrapS = pile.wrapT = THREE.RepeatWrapping; pile.magFilter = THREE.LinearFilter; pile.minFilter = THREE.LinearMipmapLinearFilter; pile.generateMipmaps = true; pile.anisotropy = 4; pile.needsUpdate = true; return pile;
}
const COATS = [[0, 0.9, 9], [0.01, 0.98, 1.7], [0.019, 1.08, 1.0]];      // how far out, how light, how many of the hairs reach it
function fur({ pts, tri, nor }, tint) {
  const P = [], N = [], U = [], C = [], col = pts.map((p, i) => tint(p, nor[i]));
  for (const [out, light, much] of COATS) for (let t = 0; t < tri.length; t += 3) { const v = [tri[t], tri[t + 1], tri[t + 2]]; if (out && v.every(i => col[i][3])) continue;
    const a = [0, 1, 2].map(q => Math.abs(nor[v[0]][q] + nor[v[1]][q] + nor[v[2]][q])), ax = a.indexOf(Math.max(...a));
    for (const i of v) { const p = pts[i], n = nor[i], c = col[i], bare = c[3], r = bare ? 0 : out; P.push(...p.map((x, q) => x + n[q] * r)); N.push(...n); U.push(p[(ax + 1) % 3] * 4.6, p[(ax + 2) % 3] * 4.6); const l = (bare ? 1 : light) * (0.55 + 0.45 * Math.min(1, Math.max(0, p[1]) / 0.13)); C.push(c[0] * l, c[1] * l, c[2] * l, much); } }
  const g = new THREE.BufferGeometry(); for (const [k, v, m] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, m)); return g;
}

// ---- felt, buttons and thread ---------------------------------------------------------------------------------------------------
const rgb = h => new THREE.Color(h), M4 = (...c) => new THREE.Matrix4().makeBasis(...c.slice(0, 3).map(v => new THREE.Vector3(...v))).setPosition(...c[3]);
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function bits(body, d) {
  const felt = [], shiny = [], still = [];      // (still: what stands beside the toy and is not squashed with it)
  const add = (list, g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = rgb(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g); };
  // the nearest place on the body to a point, `off` above it
  const on = (p, off = 0) => { p = p.slice(); for (let i = 0; i < 5; i++) { const g = body.out(p), v = d(p); p = p.map((x, q) => x - g[q] * v); } const n = body.out(p); return { p: p.map((x, q) => x + n[q] * off), n }; };
  // a frame that stands on the body there: its third way is out, and its first as near to `along` as it can be
  const stand = (p, off, along) => { const o = on(p, off), y = unit(cross(o.n, along)), x = cross(y, o.n); return M4(x, y, o.n, o.p); };
  // a seam: short stitches over a line that is given by a few points and laid on the body
  const seam = (line, hex, { every = 0.034, long = 0.021, r = 0.0042, off = 0.012 } = {}) => { const c = new THREE.CatmullRomCurve3(line.map(p => new THREE.Vector3(...p))), L = c.getLength(), n = Math.max(2, Math.round(L / every));
    for (let i = 0; i < n; i++) { const a = on(c.getPointAt((i + 0.5 - long / every / 2) / n).toArray(), off), b = on(c.getPointAt(Math.min(1, (i + 0.5 + long / every / 2) / n)).toArray(), off), t = unit(b.p.map((v, q) => v - a.p[q])), s = cross(a.n, t), l = Math.hypot(...b.p.map((v, q) => v - a.p[q]));
      add(felt, new THREE.CylinderGeometry(r, r, l, 3, 1, true).applyMatrix4(M4(s, t, unit(cross(s, t)), a.p.map((v, q) => (v + b.p[q]) / 2))), hex); } };
  // a button for an eye: domed, in a dark felt ring
  const eye = (p, r, ring) => { const m = stand(p, 0.012, [1, 0, 0]); add(felt, new THREE.CylinderGeometry(r * 1.42, r * 1.5, 0.014, 18).rotateX(Math.PI / 2).applyMatrix4(m), ring); add(shiny, new THREE.SphereGeometry(r, 14, 6, 0, 7, 0, Math.PI / 2).scale(1, 0.62, 1).rotateX(Math.PI / 2).translate(0, 0, 0.006).applyMatrix4(m), '#17110f'); };
  // a leaf of felt with two faces, cupped: an ear (w wide, h high)
  const leaf = (m, w, h, outer, inner, cup = 0.35) => { const face = (off, flip) => { const P = [], I = [], A = 6, B = 6; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const t = j / B, x = (i / A * 2 - 1), ww = w / 2 * Math.pow(Math.max(0, Math.sin(Math.PI * (0.24 + 0.76 * t))), 0.6) * (t > 0.999 ? 0 : 1); P.push(x * ww, t * h, cup * w * x * x * (1 - 0.4 * t) + off * (1 - Math.abs(x) ** 3) * (1 - t ** 4) - 0.25 * h * t * t); } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = i + j * (A + 1), b = a + 1, c = a + A + 1, e = c + 1; I.push(...(flip ? [a, c, b, b, c, e] : [a, b, c, b, e, c])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g.applyMatrix4(m); }; add(felt, face(0.014, false), inner); add(felt, face(-0.014, true), outer); };
  // the snout: a soft disc of felt, a little wider than high, and two nostrils sewn on it
  const snout = (at, way, w, h, hex, dark) => { const y = unit([-way[1], way[0], 0]), x = cross(y, way), m = M4(x, y, way, at); add(felt, new THREE.SphereGeometry(1, 20, 10).scale(w, h, 0.034).applyMatrix4(m), hex); for (const s of [-1, 1]) add(felt, new THREE.SphereGeometry(1, 10, 6).scale(w * 0.17, h * 0.3, 0.012).rotateZ(s * 0.25).translate(s * w * 0.4, h * 0.02, 0.029).applyMatrix4(m), dark); };
  // a sheet of felt with a cut edge: at(i, j) gives its middle, and it is t thick
  const sheet = (at, nu, nv, t, hex) => {
    const G = [], P = [], I = [], V = (...a) => new THREE.Vector3(...a), id = (i, j, f) => i + j * (nu + 1) + f * (nu + 1) * (nv + 1); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) G.push(V(...at(i, j)));
    const g = (i, j) => G[Math.min(nu, Math.max(0, i)) + Math.min(nv, Math.max(0, j)) * (nu + 1)];
    for (const f of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const n = g(i + 1, j).clone().sub(g(i - 1, j)).cross(g(i, j + 1).clone().sub(g(i, j - 1))).normalize(); P.push(...g(i, j).clone().addScaledVector(n, f * t / 2).toArray()); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const f of [0, 1]) { const a = id(i, j, f), b = id(i + 1, j, f), c = id(i, j + 1, f), q = id(i + 1, j + 1, f); I.push(...(f ? [a, c, b, b, c, q] : [a, b, c, b, q, c])); }
    const face = new THREE.BufferGeometry(); face.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); face.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); const rim = face.clone(); face.setIndex(I); face.computeVertexNormals(); add(felt, face, hex);
    const R = [], edge = (a, b) => { const [p, q] = [id(...a, 0), id(...b, 0)], m = (nu + 1) * (nv + 1); R.push(p, p + m, q, q, p + m, q + m); }; for (let i = 0; i < nu; i++) { edge([i, 0], [i + 1, 0]); edge([i + 1, nv], [i, nv]); } for (let j = 0; j < nv; j++) { edge([0, j + 1], [0, j]); edge([nu, j], [nu, j + 1]); }
    rim.setIndex(R); const cutEdge = rim.toNonIndexed(); cutEdge.computeVertexNormals(); add(felt, cutEdge, hex); };
  const tail = (line, r, hex) => add(felt, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line.map(p => new THREE.Vector3(...p))), 16, r, 6), hex);
  return { felt, shiny, still, add, on, stand, seam, eye, leaf, snout, sheet, tail };
}

// ---- a toy on its seat -------------------------------------------------------------------------------------------------------------
function toy(ctx, matrix, o, make, card) {
  const { zone, z = 1.51, y = 1.95, lean = 0, turn = 0, near = 42 } = o, e = new THREE.Vector3(0, y, z).applyMatrix4(matrix), root = new THREE.Group(), soft = new THREE.Group(); let made = false, t0 = null, now = 0;
  const squash = () => { t0 = now; }, item = { x: e.x, y: e.y + 0.55, z: e.z, reach: 6, size: 0.6, label: () => card.label, act: () => { squash(); ctx.sound?.tap?.(); setTimeout(() => showCard(card), 520); } };
  const build = () => {
    made = true; const { furry, felt, shiny, still } = make(o);
    const hair = new THREE.MeshStandardMaterial({ map: pileMap(), vertexColors: true, alphaTest: 0.5, roughness: 1, envMapIntensity: 0.25 }), cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.3 }), glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16 });
    for (const part of [[furry, hair], [mergeGeometries(felt), cloth], [mergeGeometries(shiny), glass], ...(still.length ? [[mergeGeometries(still), cloth, root]] : [])]) { const [g, m, to = soft] = part, q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; to.add(q); }
    // (from the toy's ways to the seat's: forward is out from the back, its side is across)
    const own = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)).premultiply(new THREE.Matrix4().makeRotationZ(-turn)).premultiply(new THREE.Matrix4().makeRotationY(lean)).setPosition(0, y, z);
    root.matrixAutoUpdate = false; root.matrix.multiplyMatrices(matrix, own); root.add(soft); ctx.scene.add(root); ctx.track?.(root, zone); root.updateMatrixWorld(true);
  };
  ctx.interact.push(item);
  ctx.animated.push((t, dt = 0.016) => { now = t; const p = ctx.walker?.pos; if (!made) { if (p && ctx.mode === 'walk' && Math.hypot(p.x - e.x, p.z - e.z) < near && Math.abs(p.y - e.y) < 9) build(); return; }
    if (t0 === null) return; const a = t - t0, k = a < 0.11 ? Math.sin(a / 0.11 * Math.PI / 2) : Math.exp(-3.4 * (a - 0.11)) * Math.cos(10 * (a - 0.11)); if (a > 2) { t0 = null; soft.scale.set(1, 1, 1); return; } soft.scale.set(1 + 0.1 * k, 1 - 0.24 * k, 1 + 0.12 * k); });
  return { item, squash, root };
}

// (unevenly stuffed: a few slow bumps, which every old toy has)
const slack = (d, by) => p => d(p) + by * Math.sin(7.3 * p[0] + 1.1) * Math.sin(8.1 * p[1] + 0.4) * Math.cos(6.4 * p[2] + 0.7 + 2 * p[0]);
const soil = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t)));
const turned = (c, yaw, nod = 0) => { const [cy, sy, cn, sn] = [Math.cos(yaw), Math.sin(yaw), Math.cos(nod), Math.sin(nod)]; return { out: ([f, v, w]) => { const a = f * cn - v * sn, b = f * sn + v * cn; return [c[0] + a * cy - w * sy, c[1] + b, c[2] + a * sy + w * cy]; }, in: ([f, v, w]) => { const x = f - c[0], y = v - c[1], q = w - c[2], a = x * cy + q * sy; return [a * cn + y * sn, -a * sn + y * cn, -x * sy + q * cy]; } }; };
const within = (h, parts) => { const d = field(parts); return p => d(h.in(p)); };

// ---- Kaya ----------------------------------------------------------------------------------------------------------------------------
function makeKaya() {
  const H = turned([0.16, 0.62, 0], 0.03, 0.06);
  const trunk = field([egg([-0.14, 0.37, 0], [0.5, 0.345, 0.255]), egg([-0.44, 0.34, 0], [0.29, 0.325, 0.265], 0.1), egg([0.04, 0.53, 0], [0.31, 0.32, 0.235], 0.12), ...pair(egg, [-0.44, 0.22, 0.175], size(0.215, 0.235, 0.125), 0.035),
    ...pair(limb, [0.07, 0.36, 0.145], [0.4, 0.1, 0.17], 0.135, 0.1, 0.06), ...pair(egg, [0.43, 0.085, 0.172], size(0.12, 0.09, 0.098), 0.05), ...pair(limb, [-0.44, 0.085, 0.235], [-0.16, 0.08, 0.265], 0.085, 0.08, 0.03)]);
  const head = within(H, [egg([0.08, 0.05, 0], [0.27, 0.255, 0.212]), ...pair(egg, [0.17, -0.05, 0.09], size(0.16, 0.14, 0.11), 0.08), limb([0.24, 0.0, 0], [0.64, -0.135, 0], 0.178, 0.122, 0.12)]);
  const d = slack(p => Math.max(join(trunk(p), head(p), 0.075), -p[1] + 0.004), 0.009), body = cut(d, [[-0.86, -0.06, -0.48], [0.98, 1.1, 0.48]], 0.0535), B = bits(body, d), h = H.out;
  const base = rgb('#cdb08c'), pale = rgb('#e0cbab'), dusk = rgb('#b3926e');
  const furry = fur(body, (p, n) => { const c = soil(soil(base, pale, -n[1] * 0.8), dusk, 0.55 * Math.max(0, n[1]) * Math.max(0, 1 - Math.abs(p[2]) * 9) + 0.12 * Math.sin(p[0] * 9 + p[2] * 5)); return [c.r, c.g, c.b, 0]; });
  const THREAD = '#5f4430';
  B.snout(h([0.757, -0.17, 0]), unit([H.out([1, -0.3, 0])[0] - H.out([0, 0, 0])[0], H.out([1, -0.3, 0])[1] - H.out([0, 0, 0])[1], 0.02]), 0.112, 0.098, '#a9775f', '#4a2f27');
  for (const s of [1, -1]) {
    B.eye(h([0.235, 0.085, 0.2 * s]), 0.031, '#7c5d45');
    { const m = B.stand(h([-0.02, 0.3, 0.09 * s]), -0.02, [0, 0, 1]), q = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0)); B.leaf(m.multiply(q).multiply(new THREE.Matrix4().makeRotationZ(-0.35 * s)), 0.13, 0.15, '#b8946f', '#b07a66'); }
    B.seam([h([0.7, -0.215, 0.1 * s]), h([0.58, -0.205, 0.15 * s]), h([0.44, -0.16, 0.19 * s]), h([0.33, -0.09, 0.21 * s])], THREAD, { every: 0.03, r: 0.005 });      // (the mouth, which is shut and pleased about it)
    B.seam([h([0.66, -0.02, 0.07 * s]), h([0.4, 0.13, 0.1 * s]), h([0.15, 0.3, 0.12 * s]), h([-0.06, 0.33, 0.15 * s])], THREAD);      // (the two sides of the strip that runs up over the head)
    B.seam(Array.from({ length: 9 }, (_, i) => { const a = -0.5 + 4.1 * i / 8; return [-0.44 + 0.215 * Math.cos(a), 0.23 + 0.235 * Math.sin(a), 0.33 * s]; }), THREAD);
    B.seam([[0.5, 0.2, 0.2 * s], [0.3, 0.3, 0.27 * s], [0.12, 0.47, 0.3 * s], [-0.02, 0.57, 0.3 * s]], THREAD); for (const k of [-1, 0, 1]) B.seam([[0.45, 0.2, (0.172 + 0.035 * k) * s], [0.54, 0.11, (0.172 + 0.035 * k) * s]], THREAD, { every: 0.05, long: 0.045, r: 0.005, off: 0.019 });
  }
  B.seam([[0.0, 0.9, 0], [-0.2, 0.8, 0], [-0.45, 0.72, 0], [-0.68, 0.55, 0], [-0.76, 0.3, 0]], THREAD);
  B.tail([[-0.71, 0.5, 0], [-0.79, 0.47, 0.02], [-0.82, 0.4, 0.06], [-0.8, 0.35, 0.02], [-0.78, 0.38, -0.02]], 0.016, '#b8946f');
  popcorn(B, [0.7, 0, -0.31]); return { body, furry, ...B };
}
// A small striped box of popcorn with its foot at p, well filled
function popcorn(B, p) {
  const T = 0.34, a = 0.1, b = 0.14, N = 5, side = (s, x0, x1, hex) => { const q = [[a * x0, 0, a], [a * x1, 0, a], [b * x1, T, b], [b * x0, T, b]], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].flatMap(i => q[i]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(24), 2)); g.computeVertexNormals(); g.rotateY(s * Math.PI / 2 + 0.18); g.translate(...p); B.add(B.still, g, hex); };
  for (let s = 0; s < 4; s++) for (let i = 0; i < N; i++) side(s, -1 + 2 * i / N, -1 + 2 * (i + 1) / N, (i + s) % 2 ? '#f3e8cf' : '#8c2431');
  let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) { const x = (r() * 2 - 1) * 0.115, z = (r() * 2 - 1) * 0.115, k = 0.024 + 0.012 * r(), up = T - 0.01 + 0.07 * (1 - (x * x + z * z) * 38) + 0.012 * r(); for (let j = 0; j < 2; j++) B.add(B.still, new THREE.IcosahedronGeometry(k * (1 - 0.2 * j), 0).rotateX(r() * 6).translate(p[0] + x + (r() - 0.5) * k * 1.5, p[1] + up + j * k * 0.5, p[2] + z + (r() - 0.5) * k * 1.5), r() > 0.25 ? '#f1e2b8' : '#e6c987'); }
}

// ---- Yavuz ---------------------------------------------------------------------------------------------------------------------------
function makeYavuz({ look = 0.5 }) {
  const H = turned([0.13, 0.86, 0], look, 0.05), h = H.out;
  const trunk = field([egg([-0.34, 0.29, 0], [0.36, 0.3, 0.285]), limb([-0.24, 0.42, 0], [0.03, 0.7, 0], 0.27, 0.225, 0.12), egg([0.07, 0.47, 0], [0.2, 0.3, 0.215], 0.08), ...pair(egg, [-0.3, 0.2, 0.215], size(0.24, 0.215, 0.12), 0.035),
    ...pair(limb, [0.0, 0.66, 0.2], [0.13, 0.2, 0.225], 0.115, 0.1, 0.035), ...pair(limb, [0.13, 0.15, 0.225], [0.44, 0.1, 0.19], 0.105, 0.098, 0.04), ...pair(limb, [-0.3, 0.085, 0.27], [0.0, 0.08, 0.33], 0.085, 0.078, 0.03)]);
  const skull = field([egg([0.07, 0.07, 0], [0.265, 0.245, 0.222]), limb([0.2, 0.085, 0], [0.585, 0.05, 0], 0.158, 0.103, 0.1), ...pair(egg, [0.13, -0.03, 0.12], size(0.16, 0.15, 0.1), 0.08), limb([0.14, -0.13, 0], [0.47, -0.225, 0], 0.13, 0.078, 0.07)]);
  const gape = field([limb([0.24, -0.058, 0], [0.7, -0.11, 0], 0.034, 0.095, 0.02)]), mouth = p => { const q = H.in(p); return Math.max(gape([q[0], q[1], 0]), 0.2 - q[0] - 0.02); };
  const head = p => { const q = H.in(p), a = skull(q), b = 0.012 - mouth(p), k = 0.03, m = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + m * m * k / 4; };
  const d = slack(p => Math.max(join(trunk(p), head(p), 0.07), -p[1] + 0.004), 0.009), body = cut(d, [[-0.8, -0.06, -0.62], [0.98, 1.36, 0.62]], 0.0595), B = bits(body, d);
  const base = rgb('#a68a78'), pale = rgb('#bfa692'), red = rgb('#9c5a45'), inner = rgb('#8d7464');
  const furry = fur(body, (p, n) => { const q = H.in(p), inside = mouth(p) < 0.02 && q[0] > 0.17 && Math.abs(q[1] + 0.08) < 0.13 && skull(q) < 0.02; if (inside) return [inner.r, inner.g, inner.b, 1]; const c = soil(soil(base, pale, -n[1] * 0.8), red, 0.25 * Math.max(0, n[1]) * Math.max(0, 1 - Math.abs(q[2]) * 6) + 0.12 * Math.sin(p[0] * 8 + p[1] * 6)); return [c.r, c.g, c.b, 0]; });
  const THREAD = '#4d3229', way = [1, -0.06, 0], o0 = h([0, 0, 0]), wv = unit(h(way).map((v, i) => v - o0[i]));
  // (the head is turned, so its snout is set by its own ways and not by the body's)
  { const side = unit(h([0, 0, 1]).map((v, i) => v - o0[i])), up = unit(cross(side, wv)), m = M4(side, up, wv, h([0.738, 0.045, 0])); B.add(B.felt, new THREE.SphereGeometry(1, 18, 8).scale(0.1, 0.088, 0.034).applyMatrix4(m), '#8d5a4b'); for (const s of [-1, 1]) B.add(B.felt, new THREE.SphereGeometry(1, 10, 6).scale(0.017, 0.027, 0.012).translate(s * 0.04, 0.004, 0.029).applyMatrix4(m), '#3c2420');
    // the tongue: a strip of red felt, folded out over the lower jaw
    const T = [[0.26, -0.09], [0.38, -0.096], [0.47, -0.1], [0.545, -0.104], [0.592, -0.135], [0.602, -0.18], [0.59, -0.222]], P = [], I = [], A = 6; for (const off of [0.011, -0.011]) { const at = P.length / 3; T.forEach(([f, v], j) => { for (let i = 0; i <= A; i++) { const x = i / A * 2 - 1, w = 0.056 * (j === T.length - 1 ? 0.55 : j === T.length - 2 ? 0.9 : 1), e = Math.sqrt(1 - x ** 4); P.push(...h([f + (j > 3 ? off * e : 0), v + (j > 3 ? 0 : off * e) + 0.012 * x * x, x * w + 0.034 * (j / 6) ** 2])); } }); for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < A; i++) { const a = at + i + j * (A + 1), b = a + 1, c = a + A + 1, q = c + 1; I.push(...(off > 0 ? [a, b, c, b, q, c] : [a, c, b, b, c, q])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); B.add(B.felt, g, '#c2402f');
    // the mouth: one piece of red felt, laid in from the upper lip round the corner to the lower one, with its cut edge showing
    const t = f => Math.min(1, Math.max(0, (f - 0.24) / 0.46)), lip = (f, up, out = 0) => -0.058 - 0.052 * t(f) + up * (0.028 + 0.061 * t(f) + out);
    const wide = (f, v, off) => { let a = 0, b = 0.35; if (skull([f, v, 0]) > off) return 0; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (skull([f, v, m]) > off) b = m; else a = m; } return a; };
    const end = up => { let f = 0.3; while (f < 0.72 && skull([f, lip(f, up), 0]) < 0) f += 0.004; return f; }, tip = { 1: end(1), [-1]: end(-1) }, N = 12, K = 6, U = [];
    for (let i = 0; i < N; i++) { const f = 0.24 + (tip[1] - 0.24) * Math.cos(i / N * Math.PI / 2); U.push([f, lip(f, 1)]); } for (let i = 0; i <= K; i++) { const a = Math.PI * (0.5 + i / K); U.push([0.24 + 0.028 * Math.cos(a), -0.058 + 0.028 * Math.sin(a)]); } for (let i = 1; i <= N; i++) { const f = 0.24 + (tip[-1] - 0.24) * Math.sin(i / N * Math.PI / 2); U.push([f, lip(f, -1)]); }
    const half = U.map(([f, v]) => Math.max(0.012, wide(f, v, v > -0.058 - 0.052 * t(f) ? 0.002 : 0.012))); B.sheet((i, j) => h([...U[j], half[j] * (i / 3 - 1)]), 6, U.length - 1, 0.01, '#a8322b');
    for (const s of [1, -1]) B.seam([...[0.6, 0.5, 0.4, 0.3].map(f => [f, lip(f, 1, 0.044)]), [0.205, -0.01], [0.175, -0.058], [0.205, -0.1], ...[0.3, 0.4, 0.47].map(f => [f, lip(f, -1, 0.034)])].map(([f, v]) => h([f, v, s * Math.max(0.03, wide(f, v, 0))])), '#3d2620', { every: 0.036, long: 0.024, r: 0.0055, off: 0.016 });
    // the teeth: a strip of cream felt above and one below, cut in zigzags by somebody who did not measure
    for (const [up, teeth, seed] of [[1, 9, 2], [-1, 8, 5]]) { const line = []; for (let i = -30; i <= 30; i++) { const f = 0.285 + (tip[up] - 0.025 - 0.285) * Math.cos(i / 30 * Math.PI / 2), v = lip(f, up); line.push(new THREE.Vector3(f, v, Math.sign(i) * Math.max(0, wide(f, v, 0) + (up > 0 ? 0.004 : -0.008)))); }
      const c = new THREE.CatmullRomCurve3(line), n = teeth * 6, at = Array.from({ length: n + 1 }, (_, i) => c.getPointAt(i / n)); B.sheet((i, j) => { const q = at[i], k = Math.min(teeth - 1, Math.floor(i / 6)), x = (i - k * 6) / 6, tall = Math.min(0.045, 0.62 * (0.028 + 0.061 * t(q.x))) * (1 + 0.16 * Math.sin(seed + k * 2.4)), e = 0.007 + tall * (1 - Math.abs(2 * x - 1) ** 1.4); return h([q.x, q.y - up * (e * j / 2 + 0.006), q.z * (1 - 0.05 * j / 2)]); }, n, 2, 0.014, '#e9dcc0'); } }
  for (const s of [1, -1]) {
    B.eye(h([0.235, 0.15, 0.17 * s]), 0.029, '#7d4a3a');
    B.seam([h([0.345, 0.17, 0.1 * s]), h([0.265, 0.215, 0.15 * s]), h([0.17, 0.235, 0.19 * s])], THREAD, { every: 0.05, long: 0.046, r: 0.008, off: 0.017 });      // (a brow, sewn on a little too low, which is where the stern look comes from)
    { const m = B.stand(h([-0.02, 0.22, 0.17 * s]), -0.02, [0, 0, 1]), q = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -1, 0)); B.leaf(m.multiply(q).multiply(new THREE.Matrix4().makeRotationZ(-0.3 * s)), 0.14, 0.15, '#927462', '#a05f4e'); }
    B.seam([h([0.6, 0.13, 0.05 * s]), h([0.38, 0.22, 0.07 * s]), h([0.15, 0.31, 0.1 * s]), h([-0.06, 0.3, 0.12 * s])], THREAD);
    B.seam(Array.from({ length: 9 }, (_, i) => { const a = -0.4 + 3.9 * i / 8; return [-0.3 + 0.24 * Math.cos(a), 0.21 + 0.215 * Math.sin(a), 0.38 * s]; }), THREAD);
    B.seam([[0.16, 0.3, 0.33 * s], [0.13, 0.5, 0.34 * s], [0.04, 0.72, 0.33 * s], [-0.08, 0.77, 0.27 * s], [-0.13, 0.6, 0.3 * s], [-0.02, 0.35, 0.33 * s]], THREAD); for (const k of [-1, 0, 1]) B.seam([[0.45, 0.2, (0.19 + 0.033 * k) * s], [0.54, 0.11, (0.19 + 0.033 * k) * s]], THREAD, { every: 0.05, long: 0.045, r: 0.005, off: 0.019 });
  }
  B.seam([[-0.12, 0.9, 0], [-0.32, 0.74, 0], [-0.55, 0.58, 0], [-0.7, 0.35, 0]], THREAD); B.seam([[0.24, 0.66, 0], [0.27, 0.45, 0], [0.24, 0.25, 0]], THREAD);
  B.tail([[-0.66, 0.42, 0], [-0.75, 0.38, 0.02], [-0.78, 0.31, 0.05], [-0.75, 0.27, 0.01], [-0.74, 0.3, -0.03]], 0.015, '#927462');
  return { body, furry, ...B };
}

// ---- what is said about them ---------------------------------------------------------------------------------------------------------
const KAYA = { label: 'squeeze Kaya', title: 'Kaya, as a soft toy', kicker: 'Plush and felt, after a boar of about 8500 BCE',
  text: 'The real Kaya is a limestone boar from Göbekli Tepe, and he has been crouching for more than ten thousand years. This one is stuffed, so he finds it easier. He has the good seat and a box of popcorn, and he has not offered any to his brother.' };
const YAVUZ = { label: 'squeeze Yavuz', title: 'Yavuz, as a soft toy', kicker: 'Plush and felt, after a painted boar found in 2023',
  text: 'Yavuz is Kaya\'s brother. The stone one still has traces of red on his tongue, so this one was given a tongue of red felt. His teeth are felt too, and they have never frightened anybody. He was not invited, and he would like it known that he can see the popcorn.' };
export const kaya = (ctx, matrix, o = {}) => toy(ctx, matrix, { lean: 0.07, turn: 0.05, ...o }, makeKaya, KAYA);
export const yavuz = (ctx, matrix, o = {}) => toy(ctx, matrix, { y: 1.75, lean: -0.03, ...o }, makeYavuz, YAVUZ);
