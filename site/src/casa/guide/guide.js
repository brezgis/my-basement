// Tessa, the guide (they). In a Montessori room the adult is the guide (Montessori's word was "directress"): they prepare
// the room and keep it, show a material once, slowly and almost without words, and then step back and watch.
//
//   The day: they sit in the observation chair by the door and watch, and write something down. On their rounds they water
//   the plants, set square any material that came back to its shelf askew, and roll up a rug that was left out empty.
//   You: once a visit, when you come near, they offer a lesson. E opens the card of things to say (faculty/talk.js). A
//   lesson is given in three periods (lessons.js). A presentation fetches a material from its shelf, lays it out and shows
//   it without a word, until they say "Now it is yours" and go back to the chair.
//   While you are working they do not come near you and speak to nobody. When you get up they may say what they noticed:
//   never "good", only what they saw. The smock shows whatever you last worked with.
//   Nothing is said by the clock alone, nobody is called after, and nothing here runs while nobody is near the room.
//   They are a body to the walker (walk.js bodies): you slow as you come up to them and stop a step short.
//
// Test hooks: ?talk (her card open), ?work=tower:demo (she presents the tower), __house.guide.

import * as THREE from 'three';
import { attendVisitor, engageVisitor } from 'shared/robokit/attend.js';
import { makeFaceLife, talkMouth } from 'shared/robokit/face.js';
import { makeBubbles } from 'shared/robokit/bubbles.js';
import { makeTalk } from 'shared/faculty/talk.js';
import { buildGuide } from './body.js';
import { NAME, ROLE, LINES, TOPICS, QUOTE, SHOWS } from './lines.js';
import { makeLessons } from './lessons.js';
import { CHAIR, BASKET } from '../room.js';
import { PLANTS } from '../display.js';
import { local } from 'shared/engine/store.js';

const SPEED = 2.1, R = 0.85;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const bags = new Map(), pick = a => { let b = bags.get(a); if (!b?.length) bags.set(a, b = a.map((_, i) => i).sort(() => Math.random() - 0.5)); return a[b.pop()]; };      // (nothing twice until all of it has been used)
const sleep = s => new Promise(r => setTimeout(r, s * 1000));

export function hireGuide(ctx, works) {
  const { camera, frame, Q } = ctx;
  const B = buildGuide(); frame.add(B.root);
  const me = { X: CHAIR.X - 1.6, Y: CHAIR.Y - 0.5, yaw: 0, sit: 0, sitTo: 0, hands: 'rest', kneel: false };
  const yawToward = (X, Y) => Math.atan2(X - me.X, -(Y - me.Y));      // her rotation.y to face a plan point (her front is +z)
  me.yaw = yawToward(CHAIR.faces[0], CHAIR.faces[1]);

  // ---- the plan of the floor, for finding her way (half-foot squares; furniture and walls are in the way) -------------
  const CELL = 0.5, GX = 77, GY = 57;
  let grid = null, avoidV = null;
  function makeGrid() {
    grid = new Uint8Array(GX * GY);
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const X = i * CELL, Y = j * CELL; if (X < R || X > 38 - R || Y < R || Y > 28 - R) grid[j * GX + i] = 1; }
    if (avoidV) for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) if (Math.hypot(i * CELL - avoidV[0], j * CELL - avoidV[1]) < 2.4) grid[j * GX + i] = 1;
    for (const c of ctx.colliders) {
      if (c.staff || c.guide || c.off || c.y1 < 0.25 || c.y0 > 5.2) continue;
      const a = ctx.toPlan(new THREE.Vector3(c.x0, 0, c.z0)), b = ctx.toPlan(new THREE.Vector3(c.x1, 0, c.z1));
      const X0 = Math.min(a.X, b.X) - R, X1 = Math.max(a.X, b.X) + R, Y0 = Math.min(a.Y, b.Y) - R, Y1 = Math.max(a.Y, b.Y) + R;
      if (X1 < -2 || X0 > 40 || Y1 < -2 || Y0 > 30) continue;
      for (let j = Math.max(0, Math.floor(Y0 / CELL)); j <= Math.min(GY - 1, Math.ceil(Y1 / CELL)); j++) for (let i = Math.max(0, Math.floor(X0 / CELL)); i <= Math.min(GX - 1, Math.ceil(X1 / CELL)); i++) {
        const X = i * CELL, Y = j * CELL; if (X > X0 && X < X1 && Y > Y0 && Y < Y1) grid[j * GX + i] = 1;
      }
    }
  }
  const free = (i, j) => i >= 0 && j >= 0 && i < GX && j < GY && !grid[j * GX + i];
  function nearestFree(X, Y) {
    const i0 = Math.round(X / CELL), j0 = Math.round(Y / CELL);
    if (free(i0, j0)) return [i0, j0];
    for (let r = 1; r < 20; r++) { let best = null, bd = Infinity; for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) if (free(i, j)) { const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd) { bd = d; best = [i, j]; } } if (best) return best; }
    return [i0, j0];
  }
  function findPath(X, Y) {
    makeGrid();
    const [si, sj] = nearestFree(me.X, me.Y), [ti, tj] = nearestFree(X, Y), N = GX * GY, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), open = [], closed = new Uint8Array(N);
    const s = sj * GX + si, t = tj * GX + ti; g[s] = 0; open.push([Math.hypot(ti - si, tj - sj), s]);
    while (open.length) {
      let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
      const [, c] = open.splice(bi, 1)[0]; if (closed[c]) continue; closed[c] = 1; if (c === t) break;
      const ci = c % GX, cj = (c / GX) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (!free(ni, nj)) continue;
        if (di && dj && (!free(ci + di, cj) || !free(ci, cj + dj))) continue;
        const n = nj * GX + ni, ng = g[c] + (di && dj ? 1.414 : 1); if (ng < g[n]) { g[n] = ng; from[n] = c; open.push([ng + Math.hypot(ti - ni, tj - nj), n]); }
      }
    }
    if (from[t] < 0 && t !== s) return [[X, Y]];
    const cells = []; for (let c = t; c !== -1 && c !== s; c = from[c]) cells.push(c); cells.reverse();
    const pts = cells.map(c => [(c % GX) * CELL, ((c / GX) | 0) * CELL]);
    // pulled taut: a point is kept only where the straight way on to the next would cross something
    const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CELL * 0.5)); for (let k = 1; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; if (!free(Math.round(x / CELL), Math.round(y / CELL))) return false; } return true; };
    const out = []; let cur = [me.X, me.Y];
    for (let k = 0; k < pts.length; k++) { const nxt = pts[k + 1]; if (!nxt || !clear(cur, nxt)) { out.push(pts[k]); cur = pts[k]; } }
    out.push([X, Y]);
    return out;
  }

  // ---- the visitor ----------------------------------------------------------------------------------------------------
  const V = { present: false, X: 0, Y: 0, x: 0, z: 0, fx: 0, fz: 1, speed: 0, px: 0, pz: 0 };
  function watchVisitor(dt) {
    const w = ctx.walker; V.present = !!w && ctx.mode === 'walk';
    if (!V.present) return;
    const p = ctx.toPlan(w.pos); if (p.X > 38.6 || p.X < -1 || p.Y < -1.5 || p.Y > 29 || Math.abs(p.h - 5) > 6) { V.present = false; return; }      // (only somebody in this room)
    const f = ctx.toPlan(w.pos.clone().add(new THREE.Vector3(-Math.sin(w.yaw), 0, -Math.cos(w.yaw))));
    V.X = p.X; V.Y = p.Y; V.x = p.X; V.z = -p.Y; V.fx = f.X - p.X; V.fz = -(f.Y - p.Y);
    const d = Math.hypot(V.x - V.px, V.z - V.pz); V.speed = V.speed * 0.8 + Math.min(20, d / Math.max(dt, 1e-3)) * 0.2; V.px = V.x; V.pz = V.z;
  }
  const distV = () => Math.hypot(V.X - me.X, V.Y - me.Y);
  const near = d => V.present && distV() < d;

  // ---- speech -----------------------------------------------------------------------------------------------------------
  const bubbles = makeBubbles(THREE, camera), bub = bubbles.make(NAME);
  let clock = 0, lastSaid = -1e9;
  const fill = (s, o = {}) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
  function say(text, o = {}) {
    if (!text) return;
    const t = fill(text, o);
    bub.say(t, o.secs, clock); lastSaid = clock;
    if (o.cite) cites.set(t, o.cite);
  }
  // a quotation carries its source, small, under it (added when the line is shown, which may be a moment later)
  const cites = new Map();
  function citeShown() {
    const src = cites.get(bub.text); if (!src || !bub.card || bub.card.querySelector('.cite')) return;
    const c = document.createElement('span'); c.className = 'cite'; c.style.cssText = 'display:block;margin-top:5px;font-size:12.5px;font-style:italic;color:#d9b48c'; c.textContent = src; bub.card.appendChild(c); bub.h = null;
  }
  const quote = key => { const [q, src] = QUOTE[key]; say('“' + q + '”', { cite: src, secs: Math.min(16, 4 + q.length * 0.06) }); };
  const line = (kind, o) => { const L = LINES[kind]; if (L) say(pick(L), o); };

  // ---- the card of things to say (the basement's own, faculty/talk.js) ------------------------------------------------------
  const H = { now: 0, visitor: { present: false, x: 0, z: 0, f: 0, fx: 0, fz: 0 }, events: { choices: 0 } };
  const talk = makeTalk(H, false);
  let talking = false, presenting = false, teaching = false, asking = null;
  const showsCard = (list = Object.keys(SHOWS)) => {
    const avail = list.filter(id => { const w = works?.get(id); return w && (w.state === 'shelf' || w.kind === 'fixed') && !w.busy; });
    const opts = avail.slice(0, 3).map(id => ({ text: SHOWS[id].q, act: () => { present(id); return null; } }));
    if (avail.length > 3) opts.push({ text: 'Please show me something else.', act: () => showsCard(avail.slice(3)) });
    if (!opts.length) opts.push({ text: 'Everything is out already, I see.', act: () => { say('Then something has to go back to its shelf first.'); return null; } });
    return opts;
  };
  const lessonsCard = () => { const l = lessons?.list() ?? []; return l.length ? l.map(x => ({ text: x.q, act: () => { teach(x.id); return null; } })) : [{ text: 'I will wait until you are free.', act: () => null }]; };
  let round = 0;
  const robot = {
    name: NAME, spec: { name: NAME, field: ROLE }, f: 0, talkReach: 12,
    get x() { return me.X; }, get z() { return -me.Y; },
    dialogue() {
      talking = true; round++;
      const as = t => ({ text: t.q, act: () => answer(t) });
      const M = TOPICS.more, set = round % 4 === 1 ? TOPICS.first : [TOPICS.first[0], ...(round % 4 === 2 ? [TOPICS.areas, M[4], M[0]] : round % 4 === 3 ? [TOPICS.first[1], M[1], M[2]] : [TOPICS.areas, M[3], { q: 'What did Dr. Montessori write?', next: TOPICS.montessori }])];
      return set.map(as);
    },
    line() { talking = false; },      // (walking away is an answer)
    cardClosed() { talking = false; if (!teaching && near(9) && Math.random() < 0.6) setTimeout(() => line('bye'), 600); },
  };
  function answer(t) {
    if (t.show) return showsCard();
    if (t.teach) return lessonsCard();
    if (t.quote) quote(t.quote);
    else if (Array.isArray(t.a)) { say(t.a[0]); t.a.slice(1).forEach((s, i) => setTimeout(() => near(13) && !presenting && say(s), (5.5 + i * 5) * 1000)); }
    else if (t.a) say(t.a);
    if (t.next) return t.next.map(n => ({ text: n.q, act: () => answer(n) }));
    talking = false; return null;
  }
  const at = () => ctx.toWorld(me.X, me.Y, 0);
  ctx.interact.push({ reach: 7, size: 1.4, label: () => `talk to ${NAME}`, hidden: () => presenting || teaching || !!ctx.works?.working || !!works?.carried,
    get x() { return at().x; }, get y() { return at().y + 4.1 - me.sit * 0.9; }, get z() { return at().z; },
    act: () => { talking = true; talk.press(robot); } });

  // ---- her body in the walker's way ------------------------------------------------------------------------------------------
  const box = { x0: 0, x1: 0, y0: -100, y1: -99, z0: 0, z1: 0, staff: true, guide: true }; ctx.colliders.push(box);
  const soft = { x: 0, z: 0, r: 2.4, y0: -100, y1: -99, off: false, who: robot };
  function bodyUpdate() {
    const w = ctx.walker; if (w?.bodies && !w.bodies.includes(soft)) w.bodies.push(soft);
    const p = at(); box.x0 = p.x - 0.7; box.x1 = p.x + 0.7; box.z0 = p.z - 0.7; box.z1 = p.z + 0.7; box.y0 = p.y + 0.6; box.y1 = p.y + 5.4;
    soft.x = p.x; soft.z = p.z; soft.y0 = p.y + 0.6; soft.y1 = p.y + 5.4;
  }

  // ---- moving: along a path at her own pace, waiting on the visitor; turning; sitting ------------------------------------------
  let engaged = {}, att = {}, expr = 'neutral';
  const life = makeFaceLife('tessa', 0);
  let cancelToken = 0;
  const alive = tok => tok === cancelToken;
  const ticks = [], frameTick = () => new Promise(r => ticks.push(r));
  let frameDt = 1 / 60;
  async function waitWhileEngaged(tok) { while (alive(tok) && (engaged.on || talking) && !presenting) await sleep(0.2); }
  async function walkTo(X, Y, tok, o = {}) {
    if (me.sit > 0.05) { me.sitTo = 0; await sleep(0.9); }
    const path = findPath(X, Y); avoidV = null;
    let waited = 0;
    for (const [px, py] of path) {
      for (;;) {
        if (!alive(tok)) return false;
        if (!o.ignoreVisitor) await waitWhileEngaged(tok);
        const dx = px - me.X, dy = py - me.Y, d = Math.hypot(dx, dy);
        if (d < 0.08) break;
        // somebody just ahead: she waits a polite step back from them
        const ahead = !o.ignoreVisitor && (o.tries ?? 0) < 4 && V.present && distV() < 2.6 && (V.X - me.X) * dx + (V.Y - me.Y) * dy > 0;      // (after a few tries round, she goes by, close)
        if (ahead) { waited += 0.3; await sleep(0.3); if (waited > 1.8 && (o.tries ?? 0) < 4) { avoidV = [V.X, V.Y]; return walkTo(X, Y, tok, { ...o, tries: (o.tries ?? 0) + 1 }); } continue; }
        const step = Math.min(d, SPEED * (o.slow ?? 1) * Math.min(0.05, frameDt));
        me.X += (dx / d) * step; me.Y += (dy / d) * step;
        me.yaw += wrap(yawToward(px, py) - me.yaw) * 0.18;
        await frameTick();
      }
    }
    return true;
  }
  async function turnTo(X, Y, tok) { const want = yawToward(X, Y); for (let k = 0; k < 60 && alive(tok); k++) { me.yaw += wrap(want - me.yaw) * 0.15; if (Math.abs(wrap(want - me.yaw)) < 0.02) break; await frameTick(); } }

  // ---- her rounds -------------------------------------------------------------------------------------------------------
  let task = null, lastRound = -1e9;
  async function observe(tok) {
    const [cx, cy] = [CHAIR.X, CHAIR.Y];
    if (Math.hypot(me.X - cx, me.Y - cy) > 0.3) { if (!(await walkTo(cx - 1.0, cy - 0.7, tok))) return; for (let k = 0; k < 30 && alive(tok); k++) { me.X += (cx - me.X) * 0.12; me.Y += (cy - me.Y) * 0.12; await frameTick(); } }
    if (!alive(tok)) return;
    me.X = cx; me.Y = cy; await turnTo(CHAIR.faces[0], CHAIR.faces[1], tok);
    me.sitTo = 1; me.hands = 'write';
    const until = clock + 25 + Math.random() * 50;
    const since = clock;
    while (alive(tok) && clock < until) {
      await sleep(1);
      if (clock - since > 10 && (works?.emptyRugs().length || works?.works.some(w => w.state === 'shelf' && w.crooked))) break;      // the room wants seeing to
    }
  }
  async function tendPlant(tok) {
    const p = pick(PLANTS); if (!p) return;
    if (ctx.works?.working && Math.hypot(V.X - p.stand[0], V.Y - p.stand[1]) < 9) return;
    me.hands = 'can'; B.can.visible = true;
    if (await walkTo(p.stand[0], p.stand[1], tok)) { await turnTo(p.X, p.Y, tok); me.hands = 'water'; await sleep(4); }
    B.can.visible = false; me.hands = 'rest';
  }
  async function straighten(tok) {
    const w = works?.works.find(w => w.state === 'shelf' && w.crooked); if (!w) return false;
    const s = works.homeOf(w), d = [Math.cos(s.a), Math.sin(s.a)], X = s.X + d[0] * 1.9, Y = s.Y + d[1] * 1.9;
    if (ctx.works?.working && Math.hypot(V.X - X, V.Y - Y) < 9) return false;
    if (!(await walkTo(X, Y, tok))) return true;
    await turnTo(s.X, s.Y, tok); me.hands = 'forward'; await sleep(1.2); works.straighten(w); await sleep(1); me.hands = 'rest';
    return true;
  }
  async function rollRug(tok) {
    const sp = works?.emptyRugs()[0]; if (!sp) return false;
    if (ctx.works?.working && Math.hypot(V.X - sp.X, V.Y - sp.Y) < 9) return false;
    const X = sp.X + sp.dir[0] * 2.2, Y = sp.Y + sp.dir[1] * 2.2;
    if (!(await walkTo(X, Y, tok))) return true;
    await turnTo(sp.X, sp.Y, tok); me.hands = 'forward'; me.kneel = true; await sleep(0.8);
    const m = works.rugs.get(sp.id); if (m) for (let k = 0; k <= 30 && alive(tok); k++) { m.scale.z = Math.max(0.05, 1 - k / 30); await frameTick(); }
    works.rollUp(sp); me.kneel = false;
    me.hands = 'carry'; await walkTo(BASKET.X - 1.4, BASKET.Y - 1.2, tok); me.hands = 'rest';
    return true;
  }
  async function rounds(tok) {
    // the room first: a rug left out empty, a material back askew; then a plant now and then; mostly, the chair
    if (await rollRug(tok)) return;
    if (await straighten(tok)) return;
    if (Math.random() < 0.3 && clock - lastRound > 40) { lastRound = clock; await tendPlant(tok); return; }
    await observe(tok);
  }

  // ---- noticing: after you have worked, she may come by -------------------------------------------------------------------
  let noticeQueue = null;
  works?.on(ev => {
    if (ev.by === 'guide' || ev.by === 'program') return;
    if (ev.type === 'took' || ev.type === 'sat') { B.setPattern(ev.work.id); save(); if (ev.type === 'sat') { ev.work.sat0 = clock; ev.work.moves0 = ev.work.moves; ev.work.strikes = 0; } }
    if (ev.type === 'strike' && ev.set === 'control' && ev.n === 0 && !presenting) ev.work.strikes = (ev.work.strikes ?? 0) + 1;
    if (ev.type === 'stood' && ev.work && !presenting && (ev.work.moves - (ev.work.moves0 ?? 0) >= 3 || ev.work.done() || (ev.work.id === 'alphabet' && ev.work.words().length))) noticeQueue = { w: ev.work, at: clock + 2.5 + Math.random() * 2, mins: Math.round((clock - (ev.work.sat0 ?? clock)) / 60) };
  });
  function noticeLine(n) {
    const w = n.w, f = w.facts?.() ?? [];
    if (n.mins >= 4 && Math.random() < 0.5) return [pick(LINES.noticeLong), { mins: n.mins }];
    if (w.id === 'tower') return f.includes('built') ? [pick(f.includes('knocked') ? LINES.noticeKnock : LINES.noticeTower)] : f.includes('larger on smaller') ? [pick(LINES.noticeTowerOdd)] : null;
    if (w.id === 'cylinders') return f.includes('home') ? [pick(LINES.noticeCylinders)] : f.includes('left over') ? [pick(LINES.noticeCylindersOdd)] : null;
    if (w.id === 'binomial') return f.includes('closed') || f.includes('built') ? [pick(LINES.noticeBinomial)] : f.includes('does not fit') ? [pick(LINES.noticeBinomialOdd)] : null;
    if (w.id === 'bells') return f.includes('paired') ? [w.strikes > 1 ? LINES.noticeBells[1] : LINES.noticeBells[0], { n: w.strikes }] : f.includes('mismatch') ? [pick(LINES.noticeBellsOdd)] : null;
    if (w.id === 'golden') return f.includes('composed') ? [LINES.noticeGolden[0], { number: numberWords(w.number()) }] : f.includes('not yet') ? [pick(LINES.noticeGoldenOdd)] : null;
    if (w.id === 'alphabet') { const ws = w.words(); return ws.length ? [pick(LINES.noticeAlphabet), { words: ws.map(x => [...x].join('-')).join(', ') }] : null; }
    return null;
  }
  async function comeBy(n, tok) {
    const L = noticeLine(n); if (!L || !V.present || ctx.works?.working) return;
    const ang = Math.atan2(me.Y - V.Y, me.X - V.X), X = V.X + Math.cos(ang) * 7, Y = V.Y + Math.sin(ang) * 7;      // (nobody comes too close)
    if (distV() > 9 && (!(await walkTo(X, Y, tok)) || ctx.works?.working)) return;
    await turnTo(V.X, V.Y, tok);
    say(L[0], L[1]); await sleep(5);
    if (n.w.id === 'tower' && (n.w.facts?.() ?? []).includes('knocked') && Math.random() < 0.6) { quote('knock'); await sleep(9); }
    else if (Math.random() < 0.2) { line('stopsHerself'); await sleep(6); }
  }
  function numberWords(n) {
    const U = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const two = x => (x < 20 ? U[x] : T[Math.floor(x / 10)] + (x % 10 ? '-' + U[x % 10] : ''));
    const th = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), r = n % 100, out = [];
    if (th) out.push(U[th] + ' thousand'); if (h) out.push(U[h] + ' hundred'); if (r) out.push((out.length ? 'and ' : '') + two(r));
    const s = out.join(', ').replace(', and', ' and') + '.'; return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // ---- presentations -------------------------------------------------------------------------------------------------------
  const handFollow = { L: null, R: null };
  async function present(id) {
    const w = works?.get(id); if (!w || presenting) return;
    cancelToken++; const tok = cancelToken; presenting = true; talking = false; talk.close?.();
    me.sitTo = 0; B.setPattern(id); save();
    try {
      line('presentStart'); await sleep(1.2);
      if (id === 'tower') await presentTower(w, tok);
      else if (w.kind === 'fixed') await presentAtTable(w, tok);
      else await presentCarried(w, tok);
      if (alive(tok)) { await sleep(1.2); line('yours'); await sleep(2.5); }
    } catch (e) { console.warn('presentation', e); }
    presenting = false; me.kneel = false; me.hands = 'rest'; handFollow.L = handFollow.R = null; w.busy = false;
    if (alive(tok)) cancelToken++;
  }
  const visitorNear = () => [V.present ? V.X : 19, V.present ? V.Y : 14];
  // where she stands (or kneels) to show a material laid at a place: beside the worker's place, to its left
  const besidePlace = sp => { const dx = -sp.dir[1], dy = sp.dir[0]; return [sp.seat.X + dx * 1.7, sp.seat.Y + dy * 1.7]; };
  async function fetchFromShelf(w, tok) {
    const s = works.homeOf(w), d = [Math.cos(s.a), Math.sin(s.a)];
    if (!(await walkTo(s.X + d[0] * 1.9, s.Y + d[1] * 1.9, tok))) return false;
    await turnTo(s.X, s.Y, tok); me.hands = 'forward'; await sleep(0.8);
    return true;
  }
  async function presentCarried(w, tok) {
    if (!(await fetchFromShelf(w, tok))) return;
    w.busy = true; works.takeUp(w, B.bob, new THREE.Vector3(0, 1.75, 0.62), Math.PI); me.hands = 'carry';
    const sp = works.freeSpot(w.kind, visitorNear(), w); if (!sp) { works.putBack(w, { by: 'guide' }); return; }
    const [bx, by] = besidePlace(sp);
    if (!(await walkTo(bx, by, tok))) return;
    await turnTo(sp.X, sp.Y, tok);
    if (sp.kind === 'rug') { await unrollRug(sp, tok); me.kneel = true; }
    works.setDown(w, sp, { by: 'guide' }); me.hands = 'rest';
    await sleep(1.0);
    await presentAtTable(w, tok);
    me.kneel = false;
  }
  async function unrollRug(sp, tok) {
    me.hands = 'forward'; const m = works.unroll(sp); m.scale.z = 0.05;
    for (let k = 0; k <= 30 && alive(tok); k++) { m.scale.z = Math.max(0.05, k / 30); await frameTick(); }
    m.scale.z = 1;
  }
  // a piece moved slowly by her hand: the hand goes to it, they move together, the hand lets go
  async function handMove(obj, to, o = {}) { handFollow.R = obj; await works.tween(obj, to, o.dur ?? 1.4, { lift: o.lift ?? 0.12, quat: o.quat }); await sleep(o.after ?? 0.35); handFollow.R = null; }
  async function presentTower(w, tok) {
    // a rug first; then the cubes, one at a time, carried in both hands from the stand to the rug; then the tower, slowly
    const s0 = works.homeOf(w), sp = works.freeSpot('rug', [s0.X, s0.Y - 4], w); if (!sp) return;
    const s = s0, d = [Math.cos(s.a), Math.sin(s.a)], atShelf = [s.X + d[0] * 1.9, s.Y + d[1] * 1.9], [bx, by] = besidePlace(sp);
    if (!(await walkTo(bx, by, tok))) return;
    await turnTo(sp.X, sp.Y, tok); await unrollRug(sp, tok); me.hands = 'rest';
    w.busy = true;
    const pos = [];
    for (let k = 9; k >= 0; k--) { let p; for (let n = 0; n < 300; n++) { p = [-1.6 + Math.random() * 3.2, -1.0 + Math.random() * 1.7]; if (pos.every(q => !q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.5)) break; } pos[k] = p; }
    const rugGroup = new THREE.Group(); rugGroup.position.set(sp.X, sp.h, -sp.Y); rugGroup.rotation.y = works.yawFor(sp.dir); frame.add(rugGroup); rugGroup.updateMatrixWorld(true);
    for (let k = 9; k >= 0 && alive(tok); k--) {
      if (!(await walkTo(...atShelf, tok))) break;
      await turnTo(s.X, s.Y, tok); me.hands = 'forward'; await sleep(0.6);
      const c = w.cubes[k]; B.bob.attach(c.m); await works.tween(c.m, new THREE.Vector3(0, 1.85, 0.5), 0.5); me.hands = 'carry';
      if (!(await walkTo(bx, by, tok))) break;
      await turnTo(sp.X, sp.Y, tok); me.hands = 'forward';
      rugGroup.attach(c.m); await works.tween(c.m, new THREE.Vector3(pos[k][0], c.s / 2, pos[k][1]), 0.9, { lift: 0.15, quat: new THREE.Quaternion() });
      ctx.sound?.knock?.(k / 9, 0.4); me.hands = 'rest';
    }
    // all on the rug (or as far as she got): the tower's own group stands there now, with each cube where she set it
    works.setDown(w, sp, { keep: true, by: 'guide' }); w.group.updateMatrixWorld(true);
    for (let k = 0; k < 10; k++) { const c = w.cubes[k]; w.group.attach(c.m); if (pos[k] && c.m.parent === w.group) { c.on = -1; c.x = pos[k][0]; c.z = pos[k][1]; c.y = 0; c.m.position.set(c.x, c.s / 2, c.z); c.m.quaternion.identity(); } }
    frame.remove(rugGroup);
    if (!alive(tok)) return;
    me.kneel = true; await sleep(1.5); line('presentWatch'); await sleep(1.5);
    for (const m of w.plan([0.7, -0.4])) {
      if (!alive(tok)) return;
      const c = m.c; m.to.y += c.s / 2;
      handFollow.L = c.m; await handMove(c.m, m.to, { dur: 1.6, lift: 0.2, after: 0.6 }); handFollow.L = null;
      c.x = m.to.x; c.z = m.to.z; c.y = m.to.y - c.s / 2; ctx.sound?.knock?.(c.k / 9, 0.35);
    }
    for (let k = 0; k < 9; k++) w.cubes[k].on = k + 1; w.cubes[9].on = -1;
    works.save(); await sleep(2.5);
  }
  async function presentAtTable(w, tok) {
    if (w.kind === 'fixed') { const s = works.homeOf(w), d = [Math.cos(s.a), Math.sin(s.a)], X = s.X + d[0] * 1.7 - d[1] * 1.6, Y = s.Y + d[1] * 1.7 + d[0] * 1.6; if (!(await walkTo(X, Y, tok))) return; await turnTo(s.X, s.Y, tok); }
    w.busy = true; me.hands = 'rest';
    try { await DEMOS[w.id]?.(w, tok); } finally { w.busy = false; }
    works.save();
  }
  // the presentations' own movements: slow, in order, by the material's own rules
  const DEMOS = {
    async cylinders(w, tok) {
      // out, one at a time by the knob, into a row on the table; then back, each into its own hole
      for (let j = 9; j >= 0 && alive(tok); j--) { const c = w.cyls[j]; c.sock = -1; await handMove(c.g, new THREE.Vector3(-0.8 + (9 - j) * 0.17, 0, 0.35), { dur: 1.1, lift: 0.15, after: 0.25 }); c.x = c.g.position.x; c.z = c.g.position.z; c.y = 0; }
      await sleep(1.2);
      for (let j = 0; j < 10 && alive(tok); j++) { const c = w.cyls[j], s = w.sock(j); await handMove(c.g, new THREE.Vector3(s.x, 0.017, s.z), { dur: 1.1, lift: 0.22, after: 0.3 }); w.seatIn(c, j); ctx.sound?.knock?.(0.3, 0.3); }
    },
    async binomial(w, tok) {
      w.setLid(false); await sleep(1); w.sides.forEach(s => w.setSide(s, true)); await sleep(1.2);
      let n = 0;
      for (const i of [7, 6, 5, 4, 3, 2, 1, 0]) { if (!alive(tok)) return; const k = w.blocks[i], to = new THREE.Vector3(0.1 + (n % 4) * 0.19, w.dimsOf(k)[1] / 2, 0.12 + Math.floor(n / 4) * 0.22); n++; k.place = null; await handMove(k.m, to, { dur: 1.1, lift: 0.15, after: 0.2 }); k.x = to.x; k.y = to.y; k.z = to.z; }
      await sleep(1.5);
      for (const i of [0, 1, 2, 3, 4, 5, 6, 7]) { if (!alive(tok)) return; const k = w.blocks[i], o = w.oct(k.D.at), d = w.dimsOf(k); await handMove(k.m, new THREE.Vector3(w.BX + o.min[0] + d[0] / 2, o.min[1] + d[1] / 2, w.BZ + o.min[2] + d[2] / 2), { dur: 1.2, lift: 0.2, after: 0.3 }); w.putIn(k, k.D.at); ctx.sound?.knock?.(0.3, 0.3); }
      await sleep(0.8); w.sides.forEach(s => w.setSide(s, false)); await sleep(0.8); w.setLid(true);
    },
    async golden(w, tok) {
      w.setNumber(1324); await sleep(1.5); say('One thousand, three hundred and twenty-four.'); await sleep(3);
      for (const [k, n] of [[3, 1], [2, 3], [1, 2], [0, 4]]) for (let i = 0; i < n && alive(tok); i++) { w.tapItem(k); await sleep(1.0); }
      await sleep(1.2); w.key({ code: 'KeyC' }); await sleep(3.5); w.key({ code: 'KeyC' });
    },
    async bells(w, tok) {
      // doh on the board; the working bells struck one after another until its twin is heard; set opposite; both struck
      if (w.done()) w.mix(); await sleep(1.2);
      const C0 = w.bells[0]; await w.strike(C0); await sleep(1.6); say('This is doh.');
      const tones = w.bells.filter(b => b.set === 'working' && [0, 2, 4, 5, 7, 9, 11, 12].includes(b.n)).sort((a, b) => a.x - b.x);
      for (const b of tones) {
        if (!alive(tok)) return;
        await w.strike(b); await sleep(1.3);
        if (b.n === 0) { await w.strike(C0); await sleep(1.4); await w.strike(b, true); await handMove(b.g, new THREE.Vector3(w.slotX(0), 0.0525, -0.02), { dur: 1.3 }); b.slot = 0; b.x = w.slotX(0); b.z = -0.02; break; }
        await w.strike(b, true); await sleep(0.4);
      }
      await sleep(1); await w.strike(C0); await sleep(0.9); await w.strike(w.bells.find(b => b.set === 'working' && b.n === 0)); await sleep(2);
    },
    async alphabet(w, tok) {
      say('The word is cup.'); await sleep(2); say('I hear three sounds in it.'); await sleep(2.2);
      for (const ch of 'cup') { if (!alive(tok)) return; const l = w.take(ch); if (l) { handFollow.R = l.m; await sleep(1.1); handFollow.R = null; } await sleep(0.9); }
      await sleep(1.5);
    },
  };

  // ---- lessons in names (lessons.js) -------------------------------------------------------------------------------------
  const mark = new THREE.Object3D(); frame.add(mark);
  const touch = (p, up = 0.1) => { if (!p) { handFollow.R = null; return; } mark.position.copy(p).add(new THREE.Vector3(0, up, 0)); handFollow.R = mark; };
  const ask = names => new Promise(done => { let said = false; talk.open(robot, names.map((text, i) => ({ text, act: () => { said = true; done(i); return null; } }))); (async () => { while (talk.robot === robot && !said) await sleep(0.2); if (!said) done(null); })(); });
  let lesson = 0; const lessons = works ? makeLessons({ ctx, works, visitor: V, say, line, ask, touch, walkTo: (X, Y) => walkTo(X, Y, lesson), turnTo: (X, Y) => turnTo(X, Y, lesson) }) : null;
  async function teach(id) {
    if (presenting || teaching || !lessons) return;
    const tok = lesson = ++cancelToken; teaching = presenting = true; talking = false; me.sitTo = 0;
    try { await lessons.give(id, () => alive(tok)); } catch (e) { console.warn('lesson', e); }
    teaching = presenting = false; me.hands = 'rest'; handFollow.L = handFollow.R = null; if (alive(tok)) cancelToken++;
  }

  // ---- the hooks for testing ------------------------------------------------------------------------------------------------
  const want = Q.get('work'); if (want?.endsWith(':demo')) setTimeout(() => present(want.split(':')[0]), 1500);
  if (Q.has('talk')) setTimeout(() => { cancelToken++; me.X = 31; me.Y = 15; me.sit = me.sitTo = 0; talking = true; talk.press(robot); }, 1500);

  // ---- every frame ---------------------------------------------------------------------------------------------------------
  let greeted = false, offered = false, saidBusy = false;
  { let o = null; try { o = JSON.parse(local.getItem('guide') ?? 'null'); } catch { o = null; } if (o?.pattern) B.setPattern(o.pattern); }
  function save() { try { local.setItem('guide', JSON.stringify({ pattern: B.pattern })); } catch { /* private */ } }
  const tmpV = new THREE.Vector3();
  const HANDS = { rest: [[-0.55, 1.72, 0.2], [0.55, 1.72, 0.2]], carry: [[-0.32, 1.75, 0.55], [0.32, 1.75, 0.55]], forward: [[-0.3, 1.55, 0.75], [0.3, 1.55, 0.75]], write: [[-0.22, 2.05, 0.5], [0.12, 2.0, 0.55]], can: [[-0.55, 1.72, 0.2], [0.5, 1.6, 0.35]], water: [[-0.55, 1.72, 0.2], [0.35, 2.0, 0.75]] };
  ctx.animated.push((t, dt) => {
    clock += dt; H.now = clock; frameDt = dt;
    if (ctx.camera.position.distanceTo(at()) > 60) return;      // (nobody near: nothing moves)
    watchVisitor(dt);
    Object.assign(H.visitor, { present: V.present, x: V.x, z: V.z, fx: V.fx, fz: V.fz, f: 0 });
    talk.update();
    // engaged: she stops and turns when you come up to her (not while she presents; and you, at work, she leaves alone)
    const Vm = ctx.works?.working ? { ...V, present: false } : V;      // (you at work: she does not turn to you, nor stop beside you)
    engaged = engageVisitor(engaged, { x: me.X, z: -me.Y }, Vm, dt, { talking: talking || talk.robot === robot, near: 5.5, far: 8 });
    att = attendVisitor(att, { x: me.X, z: -me.Y, yaw: me.yaw }, Vm, dt, { reach: 9, hold: engaged.on && !presenting, talking, keepWorking: presenting });
    if (att.yaw !== null && att.yaw !== undefined && !presenting && (engaged.on || talking)) me.yaw += wrap(att.yaw - me.yaw) * Math.min(1, dt * (att.rate ?? 1.5));
    // giving way: walked into for a second or more, she steps aside
    if (ctx.walker?.pressing?.who === robot && ctx.walker.pressT > 1.0 && !presenting && me.sit < 0.1) { const ang = Math.atan2(me.Y - V.Y, me.X - V.X) + 1.2; me.X += Math.cos(ang) * dt * 2; me.Y += Math.sin(ang) * dt * 2; }
    // a greeting the first time you come in; the offer when you come up to her
    if (V.present && !greeted) { greeted = true; const h = ctx.hourNow?.() ?? 12; const met = local.getItem('met'); setTimeout(() => clock - lastSaid > 8 && line(met ? 'greetAgain' : h < 5 ? 'greetNight' : h < 12 ? 'greetMorning' : h < 17 ? 'greetAfternoon' : h < 21.5 ? 'greetEvening' : 'greetNight'), 1500); try { local.setItem('met', '1'); } catch { /* private */ } }
    if (presenting && !teaching && engaged.near && !saidBusy && distV() < 4.5) { saidBusy = true; line('busy'); }
    if (!presenting) saidBusy = false;
    const nearNow = engaged.on && !talking && !presenting && !ctx.works?.working && !works?.carried;
    if (nearNow && !offered && distV() < 7.5 && clock - lastSaid > 5) { offered = true; line('offer'); }      // (once a visit)
    // the task: her rounds, unless a presentation or coming by has the floor
    if (!task && !presenting) {
      const tok = ++cancelToken, n = noticeQueue && clock >= noticeQueue.at && !ctx.works?.working ? noticeQueue : null;
      if (n) noticeQueue = null;
      task = (n ? comeBy(n, tok) : rounds(tok)).catch(e => console.warn('guide', e)).finally(() => { task = null; });
    }
    for (const r of ticks.splice(0)) r();
    // sitting in her chair, and kneeling at a rug, by degrees
    if (me.sitTo > 0 && (engaged.on || talking)) me.sitTo = 1;
    const want = me.kneel ? 1 : me.sitTo;
    me.sit += (want - me.sit) * Math.min(1, dt * 2.5);
    // the body
    B.root.position.set(me.X, 0, -me.Y); B.root.rotation.y = me.yaw;
    const hover = 0.75 + Math.sin(clock * 1.3) * 0.025;
    B.bob.position.y = me.kneel ? hover - me.sit * 0.55 : hover + me.sit * (1.5 - hover);
    B.smock.scale.y = 1 - 0.28 * me.sit; B.body.position.y = -0.88 * me.sit; B.face.mesh.position.y = -0.88 * me.sit;
    const HP = HANDS[me.hands] ?? HANDS.rest;
    B.hands.forEach((h, i) => {
      const follow = i ? handFollow.R : handFollow.L;
      let target;
      if (follow) { follow.getWorldPosition(tmpV); target = B.bob.worldToLocal(tmpV.clone()).add(new THREE.Vector3(i ? 0.07 : -0.07, 0.05, 0)); }
      else target = new THREE.Vector3(HP[i][0] + (me.hands === 'write' && i ? Math.sin(clock * 3) * 0.03 : 0), HP[i][1] - 0.88 * me.sit, HP[i][2]);
      h.position.lerp(target, Math.min(1, dt * (follow ? 12 : 4)));
    });
    B.notebook.visible = !presenting && me.hands !== 'carry' && me.hands !== 'forward';
    // the face
    const talkingNow = bub.talking(clock);
    const L = life.step(clock, dt, { w: att.w ?? 0, eye: att.eye ?? 0, work: presenting || me.hands === 'write' ? 0.8 : null });
    expr = presenting && (handFollow.R || handFollow.L) ? 'focus' : talkingNow && !/^\*/.test(bub.text) ? 'happy' : 'neutral';
    B.face.draw(expr, L.lx, L.shut, { ly: L.ly, mouth: talkingNow && !/^\*/.test(bub.text) && clock - lastSaid < Math.min(4, bub.text.length * 0.06) ? talkMouth(clock) : 0 });
    // her words over her head, while you can see her
    const head = ctx.toWorld(me.X, me.Y, B.top - me.sit * 0.9 + 0.3);
    head.y += 0.45 * (me.sit ?? 0);      // (sitting, their words hang clear of their hair)
    if (lessons?.over) head.copy(ctx.toWorld(lessons.over.X, lessons.over.Y, lessons.over.h));      // (in a lesson they hang over what is being named)
    bubbles.place(bub, head, clock, V.present && distV() < 26); bubbles.update(clock); citeShown();
    bodyUpdate();
  });
  ctx.guide = { me, B, present, say, line, quote, robot, talk, teach, lessons, get said() { return bub.log.map(l => l[1]); }, get presenting() { return presenting; }, get engaged() { return engaged; }, findPath };
  if (window.__house) window.__house.guide = ctx.guide;
  return ctx.guide;
}
