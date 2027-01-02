// Whoever plays for the silent films in the Cinema: a folder (robokit/morphs/folder.js) in burgundy, whose petals hang over the
// stool like the tails of a concert coat. Their hands go to the notes one hears, and the keys go down under them.
// While nobody is there they are a bud. Between films they sit half closed. When a film without sound begins they open, look
// up at the screen and play, and at the end they turn round and bow. For a film that brings its own music they fold their hands.
//
//   const who = hirePianist(ctx, { matrix, film, zone, audience, away });
//     matrix     the piano's own frame (kit/piano.js): x along the keys, y out to the player, z up
//     film       film.js. Made without `piano`, since the music is played here
//     audience   { x, z } the middle of the seats: that is where the bow goes      away(p): how many feet from the room, 0 inside
import * as THREE from 'three';
import { useThree } from 'shared/robokit/parts.js';
import { folder } from 'shared/robokit/morphs/folder.js';
import { makeBubbles } from 'shared/faculty/bubbles.js';
import { pianoKeys, keyAt } from 'shared/kit/piano.js';
import { makeRecital, twoHands } from 'shared/recital.js';
import { PROGRAMME, ANY } from './piano_music.js';

export const NAME = 'The pianist';      // (a name of their own can be put here, and it is used everywhere)
const LOOK = { petalColours: ['#6d2539', '#dcc3b0'], tails: 0.26, waist: '#4a1828', hat: 'beret', hatColour: '#6d2539', faceColour: '#e9dcc8', colour: '#6d2539', belly: '#e9dcc8', trim: '#b8934f', vein: '#8a4a4c', ring: '#ffc98a', eye: '#ffdcae', eyeW: 38, eyeH: 38, eyeR: 19, gap: 42, blush: true, glove: '#f1e8d8' };
const LINES = ['I watch the film while I play, and I have never yet known how it ends.', 'Somebody has to tell the audience when to be frightened, and I do it with my left hand.', 'I turn the pages for the sound of it. I know all of this by heart.', 'They were never silent, you know. There was always somebody like me beside the screen.', 'Please choose a long one. My hands are warm.'];
const AFTER = ['Thank you for staying to the end. I saw you look at the screen and not at me, which is how it should be.', 'I played one wrong note in the middle. You were very kind about it.', 'That was lovely. I should like to know what happened in the parts where I was turning pages.'];
const OWN = ['That one brought its own music. I am not hurt, and I only mention it.', 'The skeletons played on each other’s ribs. I use a piano, because I was properly brought up.'];
const SEAT = 2.95, HIGH = 0.58, HANG = 2.22;      // (how far out the stool is, how high they float over the floor, and how far down the petals hang)
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, soft = (dt, r) => 1 - Math.exp(-dt * r);

export function hirePianist(ctx, { matrix, film, zone, audience, away }) {
  useThree(THREE);
  const P = (x, y, z, v = new THREE.Vector3()) => v.set(x, y, z).applyMatrix4(matrix), seat = P(0, SEAT, 0), yawTo = p => Math.atan2(p.x - seat.x, p.z - seat.z), home = yawTo(P(0, 0, 0)), screen = film.mesh.getWorldPosition(new THREE.Vector3()), toScreen = wrap(yawTo(screen) - home), toSeats = yawTo(audience);
  const body = folder(LOOK), recital = makeRecital(ctx, { at: P(0, 0.6, 2.6) }), tracks = new WeakMap(); ctx.scene.add(body.root); ctx.track?.(body.root, zone); const faceMesh = body.face.mesh; faceMesh.userData.ownLight = true; body.root.position.copy(P(0, SEAT, HIGH)); body.root.rotation.y = home;
  const handsOf = list => { let h = tracks.get(list); if (!h) tracks.set(list, h = plan(list)); return h; };
  pianoKeys(ctx, THREE, matrix, { zone, notes: () => (recital.sounding ? recital.now() : null) });
  const page = makePage(ctx, matrix, zone), bubbles = makeBubbles(THREE, ctx.camera, false, { colliders: ctx.colliders }), bubble = bubbles.make(NAME), head = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3();
  const hands = [1, 0].map(k => ({ it: body.hands[k], side: k ? 1 : -1, p: new THREE.Vector3(), i: 0, turning: -1 }));      // (the left hand first, as in twoHands. x runs to their left)
  let mode = 'bud', since = 0, now = 0, started = false, own = false, yaw = home, up = 0, upAim = 0, upAt = 0, lean = 0, beat = 0, sway = 0, dark = 0, say = null, lineAt = 0, list = null, seenAt = -99, k = 0, oldBreath = false;
  const silent = () => film.it?.gain === 0 && !film.short, to = m => { if (m !== mode) { mode = m; since = now; } };
  const bags = new Map(), fresh = a => { let b = bags.get(a); if (!b?.length) bags.set(a, b = a.map((_, i) => i).sort(() => Math.random() - 0.5)); return a[b.pop()]; };

  function follow(here) {
    const s = film.state, runs = s === 'playing' && !film.video.paused;
    if (s === 'playing' && silent()) { if (!started) { started = true; recital.play(PROGRAMME[film.it.title] ?? ANY); } recital.hold(!runs); to(runs ? 'play' : 'held'); }
    else if (s === 'paused') { recital.hold(true); to(started ? 'held' : 'watch'); }
    else if (s === 'playing') { own = true; to('watch'); }
    else {
      if (started || mode === 'watch') { const ended = s === 'waiting'; recital.stop(); if (ended && here) { if (started) to('bow'); say = started ? AFTER : OWN; lineAt = now + 11; } started = false; }
      if (s === 'coming') { say = null; bubble.quiet?.(); to(silent() ? 'ready' : 'watch'); }
      else if (mode !== 'bow' || now - since > 5.2) { if (here) seenAt = now; to(now - seenAt < 4 ? 'rest' : 'bud'); }
      if (s === 'waiting') own = false;
    }
  }

  // where a hand is at a moment of the music, in the piano's frame
  function onKeys(h, t, out) {
    const e = h.list, n = e.length; if (!n) return out.set(h.side * 0.5, 1.72, 2.56); if (t < (e[h.i]?.on ?? 0) - 1) h.i = 0; while (h.i < n - 1 && e[h.i + 1].on <= t) h.i++;
    const a = e[h.i], b = e[h.i + 1]; if (t < a.on) { const u = smooth((t - a.on + 0.5) / 0.45); return out.set(a.x, 1.64 - 0.05 * u, 2.62 - 0.14 * u); }
    const gap = b ? b.on - a.on : 9, far = b ? Math.abs(b.x - a.x) : 0, go = Math.min(0.1 + 0.16 * far + 0.1, gap * 0.75), u = b ? smooth((t - (b.on - go)) / (go * 0.92)) : 0, down = t < a.off && u < 0.1 ? 1 : 0, hit = Math.exp(-(t - a.on) * 9) * a.vel / 127;
    const top = q => 2.452 + (q.black ? 0.05 : 0), z = top(a) + (top(b ?? a) - top(a)) * u + Math.sin(Math.PI * u) * (0.045 + 0.09 * Math.min(1, far)) + (down ? -0.028 - 0.016 * hit : 0.02 + 0.07 * smooth((t - a.off) * 1.6) * (1 - u));
    return out.set(a.x + ((b ? b.x : a.x) - a.x) * u, 1.6 - 0.1 * (a.black ? 1 - u : 0) - 0.1 * (b?.black ? u : 0), z);
  }

  function update(t, dt = 0.016) {
    now = t; dt = Math.min(dt, 0.1); const p = ctx.walker?.pos, d = ctx.mode === 'walk' && p ? away(p) : 99, here = d < 0.5; follow(here); const s = recital.now(), T = t - since;
    bubbles.update(t); if (d > 45 || !body.root.visible) { bubble.quiet?.(); return; }
    if (s && s.list !== list) { list = s.list; const two = handsOf(list); hands.forEach((h, i) => { h.list = two[i]; h.i = 0; h.turning = -1; }); k = 0; }
    const breath = mode === 'play' && !s; if (breath && !oldBreath && recital.element.src) hands[1].turning = t + 0.5; oldBreath = breath;      // (a page is turned between two pieces)

    // how busy the music is, and how hard it is struck
    let busy = 0; if (s && mode === 'play') { const q = s.list; if (k && q[k - 1]?.on > s.t + 1) k = 0; while (k < q.length && q[k].on <= s.t) { beat = Math.max(beat, (q[k].vel - 50) / 77); k++; } let j = k; while (j < q.length && q[j].on < s.t + 1.5) j++; let i = k; while (i > 0 && q[i - 1].on > s.t - 1) i--; busy = (j - i) / 2.5;
      const turn = list.turns?.find(q => s.t > q.t && s.t < q.t + 0.12); if (turn && hands[turn.h].turning < 0) hands[turn.h].turning = t; }
    beat *= Math.exp(-dt * 5); const quick = mode === 'play' ? smooth((busy - 7) / 7) : 0; lean += ((mode === 'play' ? 0.04 + 0.15 * quick : mode === 'watch' ? -0.07 : 0) - lean) * soft(dt, 1.6);

    // up at the picture, and down at the keys for a moment
    if (t > upAt) { const was = upAim; upAim = mode === 'play' ? (was ? 0 : 1) : 1; upAt = t + (mode !== 'play' ? 1 : upAim ? 3 + 4 * Math.random() - 1.5 * quick : 1.4 + 1.3 * Math.random() + quick); }
    // to whom they turn: the keys, the seats for a bow, or a visitor who stands near while nothing is on
    let aim = home, look = 0, lookY = 0.55; const v0 = p && here ? wrap(yawTo(p) - home) : null, close = here && Math.hypot(p.x - seat.x, p.z - seat.z) < 11;
    if (mode === 'bow') aim = T < 3.6 ? toSeats : home; if ((mode === 'rest' || mode === 'held') && close && v0 !== null) aim = home + v0; const aside = mode === 'watch' && v0 !== null && T > 6 && (T - 6) % 17 < 2.8; if (mode === 'watch') aim = aside ? home + v0 : home + toScreen * 0.6;      // (now and then a look over the shoulder, to see whether anybody else has noticed)
    const wantUp = mode === 'play' ? upAim : mode === 'ready' ? 1 : mode === 'watch' && !aside ? 1 : 0; up += (wantUp - up) * soft(dt, 3);
    yaw += wrap(aim - yaw) * soft(dt, mode === 'bow' || mode === 'watch' ? 3.2 : 1.8); const rest = wrap(home + toScreen - yaw), headTo = up * Math.max(-0.75, Math.min(0.75, rest * 0.7));
    if (up > 0.02) { look = Math.max(-1, Math.min(1, (rest - headTo) * 1.3)) * up; lookY = 0.55 * (1 - up) - 0.55 * up; } else if (mode === 'rest' || mode === 'held' || aside) { look = v0 !== null && (close || aside) ? Math.max(-1, Math.min(1, wrap(home + v0 - yaw) * 1.4)) : 0; lookY = close || aside ? 0 : 0.3; } if (mode === 'bow') { look = 0; lookY = 0.1; }
    const bend = lean + (mode === 'bow' ? 0.5 * smooth((T - 0.9) / 0.7) * (1 - smooth((T - 2.3) / 0.8)) : 0), flare = mode === 'bow' ? smooth((T - 0.5) / 0.6) * (1 - smooth((T - 2.8) / 0.7)) : 0, mid = mode === 'play' && s ? (hands[0].p.x + hands[1].p.x) / 2 : 0; sway += (mid - sway) * soft(dt, 1.5);

    body.root.position.set(...P(0.16 * sway, SEAT - 0.1 * lean, HIGH, v)); body.root.rotation.y = yaw;
    const open = mode === 'bud' ? 0 : mode === 'rest' ? 0.45 : 1, leaf = (i, az, q) => { const c = Math.cos(az), air = 0.035 * Math.sin(q * 1.1 + i * 1.3); if (mode === 'bud') return 0; if (mode === 'rest') return 0.62 + 0.42 * Math.max(0, c) + air; return HANG - 0.1 * Math.max(0, c) + air * 0.6 - 1.5 * Math.max(0, bend) * Math.max(0, c) - 0.12 * beat * Math.max(0, -c) - 0.62 * flare * Math.max(0, 1 - 1.6 * Math.max(0, Math.cos(yaw + headTo + az - home) + 0.35)); };
    body.animate({ t, dt, yaw, head: headTo, open, petal: leaf, bend, nod: 0.3 * beat });
    body.ring.material.opacity *= 1 - 0.65 * dark;

    // the hands: on the keys, at a page, folded, or resting, and eased so that none of it jumps
    const inner = body.inner; inner.updateWorldMatrix(true, false);
    hands.forEach((h, i) => {
      if (mode === 'bud') { h.p.copy(matrixOf(w.copy(h.it.position))); return; }
      let rate = 9; const inBody = (x, y, z) => matrixOf(w.set(x, y, z)), P0 = h.goal ??= new THREE.Vector3();
      if (h.turning >= 0 && t > h.turning + 1.15) h.turning = -1;
      if (h.turning >= 0 && t >= h.turning && (mode === 'play')) { const u = smooth((t - h.turning - 0.3) / 0.6); P0.set(-0.6 + 1.15 * u, 1.36 + 0.4 * Math.sin(Math.PI * u), 3.3 + 0.1 * Math.sin(Math.PI * u)); if (t - h.turning > 0.3) page.turn(u); rate = 14; if (u >= 1) page.turn(null); }
      else if (mode === 'play' && s) { onKeys(h, s.t, P0); rate = 34; }
      else if (mode === 'play' || mode === 'ready') P0.set(h.side * 0.5, 1.68, 2.62);
      else if (mode === 'held') P0.set(h.p.x, 1.74, 2.64);
      else if (mode === 'bow') P0.copy(i ? inBody(h.side * 0.1, 2.3, 0.56) : inBody(h.side * 0.85, 2.05, 0.1));
      else P0.copy(inBody(h.side * (mode === 'watch' ? 0.105 : 0.2), mode === 'watch' ? 2.2 : 2.12, mode === 'watch' ? 0.56 : 0.5));
      h.p.lerp(P0, soft(dt, mode === 'play' && t - since < 0.8 ? 7 : rate)); h.it.position.copy(toBody(w.copy(h.p)));
    });
    if (mode !== 'play') page.turn(null);

    // the face keeps a little light of its own in the dark room, and less of it than in the lit one
    dark += ((film.state === 'playing' ? 1 : 0) - dark) * soft(dt, 0.8); body.face.mat.emissiveIntensity = 1.25 - 0.8 * dark;
    const can = here && (mode === 'rest' || mode === 'bow' && T > 4), speak = bubble.talking(t);
    if (can && say && t > lineAt) { if (Math.hypot(p.x - seat.x, p.z - seat.z) < 26) bubble.say(fresh(say), undefined, t); say = null; }
    body.faceTick({ t, dt, expr: mode === 'bow' || speak ? 'happy' : mode === 'watch' ? 'sass' : mode === 'play' && quick > 0.6 && up < 0.3 ? 'focus' : 'neutral', look, lookY, speak });
    body.talkAt(head); item.x = head.x; item.z = head.z; item.y = head.y - 0.6; item.reach = can ? 7 : 0; if (!can && film.state !== 'waiting') bubble.quiet?.(); bubbles.place(bubble, head, t, can);
  }
  const inv = new THREE.Matrix4().copy(matrix).invert(), matrixOf = q => body.inner.localToWorld(q).applyMatrix4(inv), toBody = q => body.inner.worldToLocal(q.applyMatrix4(matrix));
  const item = { x: seat.x, y: seat.y + 3.4, z: seat.z, reach: 7, size: 0.9, label: () => (item.reach ? (NAME === 'The pianist' ? 'talk to the pianist' : `talk to ${NAME}`) : ''), act: () => { say = null; bubble.say(fresh(LINES), undefined, now); } }; ctx.interact.push(item);
  ctx.colliders.push({ x0: seat.x - 0.75, x1: seat.x + 0.75, z0: seat.z - 0.75, z1: seat.z + 0.75, y0: seat.y, y1: seat.y + 4.5, staff: true });
  ctx.animated.push(update); for (let i = 0; i < 60; i++) body.animate({ t: i / 30, dt: 1 / 30, yaw: home, open: 0, petal: () => 0 });      // (a bud before anybody comes)
  return { body, recital, matrix, get mode() { return mode; } };
}

// Both hands through a whole piece, and the moments when one of them is free long enough to turn a page
function plan(list) {
  const two = twoHands(list, keyAt), turns = []; let last = -12; const free = two.flatMap((h, k) => h.slice(0, -1).map((e, i) => ({ h: k, t: e.off + 0.05, long: h[i + 1].on - e.off })).filter(q => q.long > 1.3)).sort((a, b) => a.t - b.t);
  for (const q of free) if (q.t - last > 24) { turns.push(q); last = q.t; } list.turns = turns; return two;
}

// The page that is being turned: it stands out from the music and comes down on the other side, and is not there otherwise
function makePage(ctx, matrix, zone) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 326; const g = c.getContext('2d'); g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, 256, 326); g.strokeStyle = 'rgba(58,47,38,.75)'; g.lineWidth = 1; for (let r = 0; r < 4; r++) for (const d of [0, 6]) for (let i = 0; i < 5; i++) { const y = 26 + r * 74 + (i + d) * 5; g.beginPath(); g.moveTo(16, y); g.lineTo(240, y); g.stroke(); } g.fillStyle = '#3a2f26'; for (let i = 0; i < 90; i++) { g.beginPath(); g.ellipse(24 + (i * 47) % 208, 24 + (i % 4) * 74 + ((i * 31) % 20) * 2.6, 3, 2.2, -0.3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const N = 12, geo = new THREE.PlaneGeometry(0.65, 0.82, N, 1), pos = geo.attributes.position, m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); m.applyMatrix4(matrix); m.frustumCulled = false; m.visible = false; const group = new THREE.Group(); group.add(m); ctx.scene.add(group); ctx.track?.(group, zone);
  return { turn(u) { m.visible = u !== null && u < 1; if (!m.visible) return; const a = Math.PI * u; for (let i = 0; i <= N; i++) { let x = 0, y = 0; for (let j = 0; j < i; j++) { const b = a - 0.9 * Math.sin(a) * (j / N); x -= Math.cos(b) * 0.65 / N; y += Math.sin(b) * 0.65 / N; } for (const r of [0, 1]) pos.setXYZ(r * (N + 1) + i, x, 1.2 + Math.max(0.004, y), 3.17 + (r ? -0.41 : 0.41)); } pos.needsUpdate = true; geo.computeVertexNormals(); } };
}
