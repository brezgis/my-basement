// Work: taking a material from its shelf, carrying it, laying it out on a table or on a rug, working with it by hand,
// and putting it back. One way of doing all this for every material; each material (tower.js, cylinders.js, binomial.js,
// golden.js, bells.js, alphabet.js) is its pieces and its rule.
//
// As in a Montessori room:
//   - E on a material on its shelf takes it; it is carried in both hands at the bottom of the view.
//   - Carrying it, E at a free place sets it down: at a table (a place at it, with a chair), or for the floor materials
//     on a rug, which comes out of the basket by the door and is unrolled there.
//   - E on a material that is out sits you down to it (at a rug, you kneel). The pointer is free: press on a piece to
//     take it up, move, let go to put it down. The material shows the error itself; nothing says "wrong".
//     The wheel leans you in and back. P puts the material together again and takes it up to carry back;
//     E, Esc or a step stands you up and leaves it as it is.
//   - Carrying it to its own place on the shelf, E puts it back. The rug, now empty, is rolled up and returned (the
//     guide does that, if you leave it).
// A material left out stays out, as it was left, between visits (saved in this browser: shared/engine/store.js).
//
// Test hooks: ?work=tower (sit straight down to the tower, laid out at the nearest free place), __house.works (the
// manager), __house.works.get('tower').

import * as THREE from 'three';
import { SLOTS, BASKET_AT } from '../display.js';
import { TABLES, RUGS } from '../room.js';

const TOP = 2.42, RUG_H = 0.03;
const MODULES = ['tower', 'cylinders', 'binomial', 'golden', 'bells', 'alphabet'];

export async function setupWorks(ctx) {
  const { camera, frame, local, Q } = ctx;
  // ---- places to work: a seat at each table, and the four rug places -----------------------------------------------
  const spots = [];
  for (const t of TABLES) t.seats.forEach((s, i) => {
    if (s.taken) return;      // (somebody's work lies there)
    const X = t.X + s.dx, Y = t.Y + s.side * 0.15, sy = s.side;      // the work lies on the sitter's half of the table
    spots.push({ id: `${t.id}${i}`, kind: 'table', X, Y, h: TOP, dir: [0, sy], seat: { X, Y: t.Y + sy * (t.d / 2 + 0.55), h: 0, eye: 4.0 }, max: [s.dx ? 1.9 : t.w - 0.2, t.d - 0.2] });
  });
  for (const r of RUGS) {
    const long = r.w >= r.d, dir = long ? [0, r.Y > 14 ? -1 : 1] : [r.X > 19 ? -1 : 1, 0];
    spots.push({ id: r.id, kind: 'rug', X: r.X, Y: r.Y, h: RUG_H, dir, rug: r, seat: { X: r.X + dir[0] * ((long ? r.d : r.w) / 2 + 0.45), Y: r.Y + dir[1] * ((long ? r.d : r.w) / 2 + 0.45), h: 0, eye: 2.95 }, max: [long ? r.w : r.d, long ? r.d : r.w] });
  }
  const spotById = id => spots.find(s => s.id === id);
  const yawFor = d => Math.atan2(d[0], -d[1]);      // turns a group's +z (toward the sitter) to point along plan direction d

  // ---- rugs: rolled in the basket, unrolled where a floor material is laid ---------------------------------------------
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x8c9192, roughness: 1 });
  { const m = ctx.materials?.make?.('wool#7f8486'); if (m?.map) { rugMat.map = m.map; rugMat.color.copy(m.color); } }
  const rugs = new Map(), rolled = [], NRUGS = 4;
  for (let i = 0; i < NRUGS; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.8, 16), rugMat), a = (i / NRUGS) * Math.PI * 2 + 0.4;
    m.position.set(BASKET_AT.X + Math.cos(a) * 0.22, 1.45, -(BASKET_AT.Y + Math.sin(a) * 0.22)); m.rotation.set(Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1);
    m.castShadow = true; frame.add(m); rolled.push(m);
  }
  function unroll(spot) {
    if (rugs.has(spot.id)) return rugs.get(spot.id);
    const r = spot.rug, m = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.03, r.d), rugMat);
    m.position.set(r.X, 0.015, -r.Y); m.receiveShadow = true; frame.add(m); rugs.set(spot.id, m);
    const roll = rolled.find(x => x.visible); if (roll) roll.visible = false;
    return m;
  }
  function rollUp(spot) { const m = rugs.get(spot.id); if (!m) return; frame.remove(m); rugs.delete(spot.id); const roll = rolled.find(x => !x.visible); if (roll) roll.visible = true; save(); }

  // ---- the works ------------------------------------------------------------------------------------------------------
  const listeners = [];
  const emit = (type, w, o = {}) => { for (const f of listeners) try { f({ type, work: w, id: w?.id, ...o }); } catch (e) { console.warn(e); } };
  const tweens = [];
  // move an object to a position in its parent (and turn it) over dur seconds, easing; resolves when there
  function tween(obj, to, dur = 0.35, o = {}) {
    return new Promise(done => {
      for (const t of tweens) if (t.obj === obj) { t.dead = true; t.done(); }
      tweens.push({ obj, from: obj.position.clone(), to: to.clone(), q0: obj.quaternion.clone(), q1: o.quat ?? obj.quaternion.clone(), t: 0, dur: Math.max(0.01, dur), lift: o.lift ?? 0, done });
    });
  }
  let clock = 0;
  const api = { ctx, THREE, tween, sound: ctx.sound, emit: (type, w, o) => emit(type, w, o), save: () => save(), get now() { return clock; } };
  const works = [];
  for (const name of MODULES) {
    try {
      const w = (await import(`./${name}.js`)).make(api);
      Object.assign(w, { module: name, state: 'shelf', spot: null, moves: 0, crooked: 0 });
      w.group.name = 'work ' + w.id;
      w.group.traverse(o => { if (o.isMesh) { o.castShadow = o.userData.noShadow ? false : true; o.receiveShadow = true; } });
      frame.add(w.group); works.push(w);
    } catch (e) { console.error('work ' + name, e); }
  }
  const get = id => works.find(w => w.id === id);
  const homeOf = w => SLOTS[w.slot ?? w.id];
  function placeHome(w) {
    const s = homeOf(w); if (!s) return;
    if (w.group.parent !== frame) frame.add(w.group);
    w.group.position.set(s.X, s.h, -s.Y); w.group.rotation.set(0, yawFor([Math.cos(s.a), Math.sin(s.a)]) + (w.crooked ?? 0), 0); w.group.scale.setScalar(1);
    w.arrange('home');
  }
  function placeAt(w, spot) {
    if (w.group.parent !== frame) frame.add(w.group);
    w.group.position.set(spot.X, spot.h, -spot.Y); w.group.rotation.set(0, yawFor(spot.dir), 0); w.group.scale.setScalar(1);
  }
  const busy = spot => works.some(w => w.spot === spot.id && w.state === 'out');
  const fits = (w, spot) => !w.size || (w.size[0] <= spot.max[0] + 0.01 && w.size[1] <= spot.max[1] + 0.01);

  // ---- carrying, setting down, putting back ----------------------------------------------------------------------------------
  let carried = null, working = null;
  const HOLD = new THREE.Vector3(0, -1.0, -1.7);
  function leaveSpot(w) { if (!w.spot) return; w.spot = null; blockOf(w, null); }      // (a rug left empty stays down: the guide rolls it up and takes it back)
  function carry(w) {
    if (carried) return false;
    leaveSpot(w); w.arrange('home'); w.crooked = 0;
    camera.add(w.group); w.group.position.copy(HOLD).add(w.carryOffset ?? new THREE.Vector3()); w.group.rotation.set(0.3, 0, 0); w.group.scale.setScalar(1);
    w.state = 'carried'; carried = w; ctx.sound?.knock?.(0.4, 0.3);
    emit('took', w); save(); ctx.shadowsDirty?.();
    return true;
  }
  function setDown(w, spot, o = {}) {
    if (spot.kind === 'rug') unroll(spot);
    placeAt(w, spot); w.state = 'out'; w.spot = spot.id; w.moves = 0; w.wasDone = false; w.startedAt = clock;
    if (!o.keep) w.arrange('out', spot);
    if (carried === w) carried = null;
    ctx.sound?.knock?.(0.6, 0.5); blockOf(w, spot); emit('laid', w, { spot: spot.id, by: o.by ?? 'visitor' }); save(); ctx.shadowsDirty?.();
  }
  function putBack(w, o = {}) {
    leaveSpot(w);
    w.crooked = o.by === 'guide' ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.05 + Math.random() * 0.05);      // (put back by a visitor's hands, it stands a little askew: the guide will see to it)
    placeHome(w); w.state = 'shelf'; if (carried === w) carried = null;
    ctx.sound?.knock?.(0.5, 0.4); emit('putback', w, { by: o.by ?? 'visitor' }); save(); ctx.shadowsDirty?.();
  }
  function straighten(w) { if (w.state !== 'shelf' || !w.crooked) return; w.crooked = 0; placeHome(w); save(); ctx.shadowsDirty?.(); }
  // a low obstacle under a floor material laid out, so that nobody walks through the tower
  const blocks = new Map();
  function blockOf(w, spot) {
    const old = blocks.get(w.id); if (old) { const i = ctx.colliders.indexOf(old); if (i >= 0) ctx.colliders.splice(i, 1); blocks.delete(w.id); }
    if (!spot || spot.kind !== 'rug') return;
    const r = spot.rug, a = ctx.toWorld(r.X - r.w / 2 + 0.35, r.Y - r.d / 2 + 0.35, 0), b = ctx.toWorld(r.X + r.w / 2 - 0.35, r.Y + r.d / 2 - 0.35, 0);
    const c = { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), y0: a.y, y1: a.y + 0.7, low: true, work: w.id };
    ctx.colliders.push(c); blocks.set(w.id, c);
  }

  // ---- what E offers ------------------------------------------------------------------------------------------------------
  const tmp = new THREE.Vector3();
  for (const w of works) {
    const s = homeOf(w); if (!s) continue;
    const p = ctx.toWorld(s.X, s.Y, s.h + 0.25);
    if (w.kind === 'fixed') ctx.interact.push({ x: p.x, y: p.y, z: p.z, reach: 6.5, size: 1.6, hidden: () => !!(carried || working || w.busy), label: () => `sit down to ${w.the}`, act: () => sit(w) });
    else ctx.interact.push({ x: p.x, y: p.y, z: p.z, reach: 6.5, size: w.aimSize ?? 0.9,
      hidden: () => !((w.state === 'shelf' && !carried && !working && !w.busy) || carried === w),
      label: () => (carried === w ? `put ${w.the} back` : `take ${w.the}`),
      act: () => { if (carried === w) putBack(w); else if (w.state === 'shelf' && !carried) carry(w); } });
    // E on it when it is out: sit (or kneel) down to it
    const ent = { reach: 6.5, size: 1.3, hidden: () => !(w.state === 'out' && !carried && !working && !w.busy), label: () => (spotById(w.spot)?.kind === 'rug' ? `kneel at ${w.the}` : `sit down to ${w.the}`), act: () => sit(w) };
    for (const [k, f] of [['x', v => v.x], ['y', v => v.y + 0.3], ['z', v => v.z]]) Object.defineProperty(ent, k, { get: () => f(w.group.getWorldPosition(tmp)) });
    ctx.interact.push(ent);
  }
  for (const spot of spots) {
    const p = ctx.toWorld(spot.X, spot.Y, spot.h + 0.15);
    ctx.interact.push({ x: p.x, y: p.y, z: p.z, reach: 7, size: spot.kind === 'rug' ? 1.7 : 1.1,
      hidden: () => !(carried && carried.kind === spot.kind && !busy(spot) && fits(carried, spot)),
      label: () => (spot.kind === 'rug' && !rugs.has(spot.id) ? `unroll a rug and set ${carried?.the} down here` : `set ${carried?.the} down here`),
      act: () => { if (carried) setDown(carried, spot); } });
  }

  // ---- working: seated (or kneeling) at it, the pointer free --------------------------------------------------------------------
  const seat0 = {}, seatNow = {};
  let leaning = 0;
  function seatFor(w) {
    if (w.kind === 'fixed') { const s = homeOf(w), d = [Math.cos(s.a), Math.sin(s.a)], back = w.seatBack ?? 1.6; return { X: s.X + d[0] * back, Y: s.Y + d[1] * back, h: 0, eye: w.eye ?? 4.05, dir: d, at: s }; }
    const sp = spotById(w.spot); return { ...sp.seat, dir: sp.dir, at: sp };
  }
  function sit(w) {
    if (working || carried) return;
    const S = seatFor(w), eye = ctx.toWorld(S.X, S.Y, S.h + S.eye), look = ctx.toWorld(S.at.X - S.dir[0] * (w.lookIn ?? 0.15), S.at.Y - S.dir[1] * (w.lookIn ?? 0.15), S.at.h + (w.lookH ?? 0.1));
    const dx = look.x - eye.x, dz = look.z - eye.z, dy = look.y - eye.y;
    Object.assign(seat0, { x: eye.x, y: eye.y, z: eye.z, yaw: Math.atan2(-dx, -dz), label: w.name });
    Object.assign(seatNow, seat0); leaning = 0;
    ctx.walker.sit(seatNow); ctx.walker.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    working = w; lean(w.lean ?? 0);
    working = w; w.sittings = (w.sittings ?? 0) + 1;
    document.exitPointerLock?.(); ctx.walker.keys?.clear?.(); canvas.style.cursor = '';
    emit('sat', w); showBar(true);
  }
  function stand() {
    if (!working) return;
    const w = working; working = null; drag = null; canvas.style.cursor = '';
    if (ctx.walker.seated) ctx.walker.seated = null;
    showBar(false); emit('stood', w); save();
  }
  ctx.working = () => !!working;
  const hint0 = ctx.hint, capture0 = ctx.capture;      // (a host's own hooks, if it has them, go on working)
  ctx.hint = () => (working ? null : hint0?.() ?? null);      // (what a material has to say goes in the line of keys at the foot of the view)
  ctx.capture = () => (working ? false : capture0?.() ?? false);
  ctx.animated.push(() => { if (working && !ctx.walker.seated) stand(); });

  // the pointer: a ray into the work, and a level plane to carry a piece along
  const canvas = ctx.renderer.domElement, ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3();
  let drag = null, downAt = null;
  function cast(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray; }
  function pickAt(e) { cast(e); const hits = ray.intersectObjects(working.pieces.filter(p => p.visible), false); return hits.length ? hits[0] : null; }
  function planePoint(e, y) {
    const w = working; w.group.updateMatrixWorld(true);
    const n = new THREE.Vector3(0, 1, 0).transformDirection(w.group.matrixWorld), o = w.group.localToWorld(new THREE.Vector3(0, y, 0));
    plane.setFromNormalAndCoplanarPoint(n, o); cast(e);
    if (!ray.ray.intersectPlane(plane, hit)) return null;
    return w.group.worldToLocal(hit.clone());
  }
  // the pointer's ray in the work's own coordinates (what it points at, under the piece being carried)
  function localRay() { const w = working, o = w.group.worldToLocal(ray.ray.origin.clone()), d = w.group.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(o).normalize(); return new THREE.Ray(o, d); }
  // (the same, by program: for the tools and the guide, a pointer at a point of the work given in its own coordinates)
  const mine = e => working && e.target === canvas;
  addEventListener('pointerdown', e => {
    if (!mine(e)) return; e.preventDefault(); e.stopPropagation();
    const h = pickAt(e); downAt = { x: e.clientX, y: e.clientY, h, button: e.button, shift: e.shiftKey };
    if (!h || e.button === 2) return;
    const handle = working.pick(h.object, h, e); if (!handle) return;
    const y = working.dragHeight?.(handle) ?? 0.15, p0 = planePoint(e, y); if (!p0) return;
    drag = { handle, y, moved: false, last: p0, grab: working.grabOffset?.(handle, p0) ?? new THREE.Vector3() };
    canvas.setPointerCapture?.(e.pointerId);
  }, { capture: true });
  addEventListener('pointermove', e => {
    if (!working) return;
    if (!drag) { if (e.target === canvas) { const h = pickAt(e); canvas.style.cursor = h && working.grabbable?.(h.object) !== false ? 'grab' : ''; } return; }
    const p = planePoint(e, drag.y); if (!p) return;
    if (!drag.moved && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4) { drag.moved = true; working.lift?.(drag.handle); }
    if (drag.moved) { drag.last = p.add(drag.grab); drag.ray = localRay(); working.move(drag.handle, drag.last, drag.ray); canvas.style.cursor = 'grabbing'; }
  }, { capture: true });
  addEventListener('pointerup', e => {
    if (!working) return;
    if (drag) {
      const d = drag; drag = null; canvas.style.cursor = '';
      if (d.moved) { const r = working.drop(d.handle, d.last, d.ray); working.moves++; emit('move', working, { result: r }); afterMove(); }
      else { working.cancel?.(d.handle); if (working.tap) { working.tap(d.handle, downAt.h, downAt); afterMove(); } }
    } else if (downAt?.h && working.tap && e.target === canvas) { working.tap(null, downAt.h, downAt); afterMove(); }
    downAt = null;
  }, { capture: true });
  for (const t of ['mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu'])
    addEventListener(t, e => { if (!mine(e)) return; e.stopPropagation(); if (t !== 'mouseup') e.preventDefault(); }, { capture: true });
  function lean(k) {
    leaning = Math.max(0, Math.min(0.6, k));
    const S = seatFor(working), at = ctx.toWorld(S.at.X, S.at.Y, S.at.h + 0.3);
    seatNow.x = seat0.x + (at.x - seat0.x) * leaning; seatNow.y = seat0.y + (at.y - seat0.y) * leaning; seatNow.z = seat0.z + (at.z - seat0.z) * leaning;
  }
  addEventListener('wheel', e => { if (working) lean(leaning + (e.deltaY < 0 ? 0.08 : -0.08)); }, { passive: true });
  addEventListener('keydown', e => {
    if (!working) return;
    if (e.code === 'Escape') { e.preventDefault(); stand(); return; }
    if (working.key?.(e)) { e.preventDefault(); e.stopImmediatePropagation(); afterMove(); return; }
    if (e.code === (working.typing ? 'Tab' : 'KeyP') && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); gather(working); }
  }, true);
  function afterMove() {
    const w = working; if (!w) return;
    save(); ctx.shadowsDirty?.();
    const d = !!w.done();
    if (d && !w.wasDone) { w.wasDone = true; w.finishedAt = clock; emit('done', w); }
    if (!d) w.wasDone = false;
  }
  // P: the material put together again and taken up in both hands, to carry back (the bells are put back where they stand)
  function gather(w) {
    stand();
    if (w.kind === 'fixed') { w.arrange('home'); ctx.sound?.knock?.(0.4, 0.3); emit('putback', w); save(); return; }
    carry(w);
  }

  // ---- the line of keys while working ------------------------------------------------------------------------------------------
  let bar = null;
  function showBar(on) {
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'work-bar';
      const st = document.createElement('style'); st.textContent = `#work-bar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); padding: 5px 14px; border-radius: 3px; background: rgba(24,17,12,.55); color: #f4ead8; font: italic 14px var(--serif); opacity: 0; transition: opacity .4s; pointer-events: none; z-index: 4; max-width: calc(100vw - 32px); text-align: center; } #work-bar.on { opacity: .95; }`;
      document.head.append(st); document.body.append(bar);
    }
    bar.textContent = on ? `${working?.keys ? working.keys + ' · ' : ''}the wheel leans you in · ${working?.typing ? 'Tab' : 'P'} puts it away · Esc to stand` : '';
    bar.classList.toggle('on', !!on);
  }

  // ---- saving ---------------------------------------------------------------------------------------------------------
  let saveT = null;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const out = { v: 1, works: works.map(w => ({ id: w.id, state: w.state === 'carried' ? 'shelf' : w.state, spot: w.spot, crooked: w.crooked ?? 0, s: w.state === 'out' || w.kind === 'fixed' ? w.save() : null })), rugs: [...rugs.keys()] };
      try { local.setItem('works', JSON.stringify(out)); } catch { /* private */ }
    }, 250);
  }
  function load() {
    let o = null; try { o = JSON.parse(local.getItem('works') ?? 'null'); } catch { o = null; }
    for (const w of works) placeHome(w);
    if (!o?.works) return;
    for (const s of o.works) {
      const w = get(s.id); if (!w) continue;
      const sp = s.spot && spotById(s.spot);
      if (s.state === 'out' && sp) { if (sp.kind === 'rug') unroll(sp); placeAt(w, sp); w.state = 'out'; w.spot = sp.id; w.arrange('out', sp); if (s.s) try { w.restore(s.s); } catch (e) { console.warn('restore ' + w.id, e); } blockOf(w, sp); }
      else if (w.kind === 'fixed' && s.s) { try { w.restore(s.s); } catch { /* as it was */ } }
      else if (s.crooked) { w.crooked = s.crooked; placeHome(w); }
    }
    for (const id of o.rugs ?? []) { const sp = spotById(id); if (sp && !rugs.has(id)) unroll(sp); }
  }
  load();

  // ---- every frame ------------------------------------------------------------------------------------------------------
  ctx.animated.push((t, dt) => {
    clock += dt;
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      if (tw.dead) { tweens.splice(i, 1); continue; }
      tw.t = Math.min(1, tw.t + dt / tw.dur); const k = tw.t < 0.5 ? 2 * tw.t * tw.t : 1 - (-2 * tw.t + 2) ** 2 / 2;
      tw.obj.position.lerpVectors(tw.from, tw.to, k); if (tw.lift) tw.obj.position.y += Math.sin(Math.PI * tw.t) * tw.lift;
      tw.obj.quaternion.slerpQuaternions(tw.q0, tw.q1, k);
      if (tw.t >= 1) { tweens.splice(i, 1); tw.done(); ctx.shadowsDirty?.(); }
    }
    for (const w of works) w.update?.(t, dt);
    if (working) { ctx.walker.seated = seatNow; if (bar) { const h = working.hint?.() ?? '', t = `${h ? h + ' · ' : ''}${working.keys ? working.keys + ' · ' : ''}the wheel leans you in · ${working.typing ? 'Tab' : 'P'} puts it away · Esc to stand`; if (bar.textContent !== t) bar.textContent = t; } }
  });

  // ---- the manager, for the guide and the tools ------------------------------------------------------------------------------
  const M = {
    works, spots, get, spotById, homeOf, carry, setDown, putBack, straighten, placeHome, placeAt, unroll, rollUp, rugs, tween, sit, stand, save, yawFor,
    on: f => listeners.push(f),
    get carried() { return carried; }, get working() { return working; },
    freeSpot(kind, near, w) { let best = null, bd = Infinity; for (const s of spots) if (s.kind === kind && !busy(s) && (!w || fits(w, s))) { const d = near ? Math.hypot(s.X - near[0], s.Y - near[1]) : 0; if (d < bd) { bd = d; best = s; } } return best; },
    emptyRugs() { return [...rugs.keys()].filter(id => !works.some(w => w.spot === id && w.state === 'out')).map(spotById); },
    // the guide takes a material in her hands: it is hers until she sets it down (guide.js)
    takeUp(w, parent, at, rot = 0) { leaveSpot(w); w.arrange('home'); parent.add(w.group); w.group.position.copy(at); w.group.rotation.set(0, rot, 0); w.group.scale.setScalar(1); w.state = 'carried'; w.carrier = 'guide'; ctx.shadowsDirty?.(); },
    // by program, as a pointer would: work w, piece handle from w.pick, dropped at local point p
    pointerMove(w, handle, p) { const r0 = new THREE.Ray(p.clone().add(new THREE.Vector3(0, 6, 0)), new THREE.Vector3(0, -1, 0)); w.lift?.(handle); w.move(handle, p, r0); const r = w.drop(handle, p, r0); w.moves++; emit('move', w, { result: r, by: 'program' }); save(); return r; },
  };
  const want = Q.get('work');
  if (want) setTimeout(() => {
    const [id, how] = want.split(':'), w = get(id); if (!w || how === 'demo') return;
    if (w.kind === 'fixed') { sit(w); return; }
    if (w.state !== 'out') { const sp = M.freeSpot(w.kind, [19, 14], w); if (sp) setDown(w, sp); }
    if (how !== 'out') sit(w);
  }, 400);
  return M;
}
