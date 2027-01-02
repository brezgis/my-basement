// Marquee, the usher of the Cinema: a stooper (robokit/morphs/stooper.js) in warm plum with a cap and a torch. They stand at
// the side of the room, since their neck would be in the way anywhere else, and go to the last row while a film is on. They greet once a visit, say a word about the
// film somebody chooses, and can put one on. While a film plays they sink down, fold the neck and say nothing.
// Nothing here is made before somebody comes to the room, and nothing is said unless a visitor is near.
import * as THREE from 'three';
import { useThree } from 'shared/robokit/parts.js';
import { stooper } from 'shared/robokit/morphs/stooper.js';
import { attendVisitor, engageVisitor } from 'shared/robokit/attend.js';
import { makeBubbles } from 'shared/faculty/bubbles.js';
import { makeTalk } from 'shared/faculty/talk.js';

const LOOK = { colour: '#7a5468', belly: '#d9c8a8', neck: 2.35, neckColours: ['#c2a468', '#7a5468'], hat: 'pillbox', hatColour: '#5b3348', hatTrim: '#c3a05c', specs: false, lids: 0.34, badge: '#c9a45c', bow: '#a04452', ring: '#ffc98a', eye: '#ffe9c6', eyeW: 42, eyeH: 42, gap: 42, glove: '#f8f3e8', tool: 'torch', size: 1.12 };
const GREET = ['Welcome to the Cinema. I am Marquee, and nobody sits behind me twice.', 'Come in and sit anywhere you like. I have already judged every seat.', 'You are just in time, because nothing here starts before you do.', 'Do come in. I stand at the side because people have spoken to me about my neck.'];
const IDLE = ['Somebody has left a scarf on the first seat. I am an usher and not a wardrobe.', 'There is popcorn on the carpet again. I have a long neck and a long memory.', '*The torch goes along under the seats and finds nothing worth mentioning.*', 'The glove by the front row has been there for weeks. I have grown fond of it.'];
const AFTER = ['That was the end. You may clap, and I will pass it on to the piano.', 'It is over, and nobody talked. I am proud of us.', 'Please take your time. The stars are coming up again.'];
const COMMENT = {
  'A Trip to the Moon': 'The Moon gets a rocket in the eye in this one. I have always been on the side of the Moon.',
  'The Insects’ Christmas': 'The whole cast of this one could sit on your hand. I have known larger actors who did less.',
  'The Night Before Christmas': 'A devil steals the moon in this one. I have counted ours, and I will count it again afterwards.',
  'Sherlock Jr.': 'A projectionist falls asleep at work in this one. I find it very hard to watch.',
  'The Cameraman’s Revenge': 'It is about a jealous beetle. You will have an opinion about his marriage within a minute.',
  'Big Business': 'Two men sell Christmas trees under the sun of California. It goes as well as you would think.',
  'The Skeleton Dance': 'Those skeletons keep better time than anybody who has sat in this room.',
  'The Dragonfly and the Ant': 'It is five minutes long and it is about being unprepared. Try not to take it personally.',
  'One Week': 'They build a house from a kit with the wrong numbers. Please do not get ideas about this basement.',
  'The Conquest of the Pole': 'There is a hungry giant in this one. I would finish the popcorn before he arrives.',
};
const BUSY = '*Marquee raises one glove to where a finger would be, and points at the screen.*';
const pick = a => a[Math.floor(Math.random() * a.length)], wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// at: { x, y, z, yaw } in the world     room(): whether the visitor is in the room      pages(reply): the films as a card
// watch: { x, y, z, yaw } the place by the last row where they see the films
export function usher(ctx, { at, yaw: home, watch, zone, film, films, inRoom }) {
  useThree(THREE);
  const H = { ctx, now: 0, visitor: { present: false, x: 0, z: 0, f: 0, fx: 0, fz: -1, speed: 0 }, events: { choices: 0 } }, v = H.visitor; H.talk = makeTalk(H, false); H.bubbles = makeBubbles(THREE, ctx.camera, false, { colliders: ctx.colliders });
  const body = stooper(LOOK), dir = new THREE.Vector3(), head = new THREE.Vector3(), bags = new Map(); ctx.scene.add(body.root); ctx.track?.(body.root, zone);
  const fresh = list => { let b = bags.get(list); if (!b?.length) bags.set(list, b = list.map((_, i) => i).sort(() => Math.random() - 0.5)); return list[b.pop()]; };      // (nothing twice until all of it has been said)
  // the list of films, three to a page, for a card of things to say: theirs, and the one of the printed programmes
  const pages = (said, from = 0) => [...films.slice(from, from + 3).map((q, i) => ({ text: `${q.title}, ${q.year}`, act: () => { film.put(from + i); said?.(q); } })), ...(films.length > 3 ? [{ text: 'Turn the page.', act: () => pages(said, from + 3 < films.length ? from + 3 : 0) }] : [])];
  const printed = { name: 'The programme', spec: { name: 'The programme' }, x: 0, z: 0, f: 0, talkReach: 7, line() {}, dialogue: () => pages() };      // (a leaflet talks as a person does, as far as the card knows)

  const me = { name: 'Marquee', spec: { name: 'Marquee', field: 'the usher' }, x: at.x, z: at.z, f: 0, yaw: home, talkReach: 13, bubble: H.bubbles.make('Marquee'), attn: {}, eng: {}, expr: 'dry', exprTo: 0, y: at.y, sat: false, replyTo: 0, bow: 0, idleAt: 0, greeted: 0, sunk: 0, was: film.state };
  me.bubble.far = 30;
  me.say = (text, expr = 'sass', hold = 2.5) => { me.bubble.say(text, undefined, H.now); me.expr = expr === 'happy' ? 'soft' : expr; me.exprTo = H.now + (expr === 'sass' ? 1.3 : 4); me.replyTo = H.now + hold; me.idleAt = H.now + 70 + Math.random() * 60; if (!/^\*/.test(text)) ctx.sound?.chirp?.([58, 65, 61], 0.035); };
  me.line = () => {};      // (walking away from the card is an answer, and nobody is called after)
  const quiet = () => film.state === 'playing' && !film.short, offer = () => { const q = films[(film.now + 1 + Math.floor(Math.random() * (films.length - 1))) % films.length]; me.say(`I recommend ${q.title}. ${q.line}`, 'happy', 8); return [{ text: 'Please put it on.', act: () => film.put(films.indexOf(q)) }, { text: 'I would like a different one.', act: offer }]; };
  const TOPICS = [
    { text: 'I have a ticket.', act: () => { me.bow = H.now + 5; me.say(pick(['*The head comes all the way down to the ticket.* This one is for a performance in another century. I shall allow it.', '*The neck bends, and the torch goes on.* This is a leaf. It is a very good leaf, so please go in.']), 'focus', 6); } },
    { text: 'What is that on the ceiling?', act: () => { me.say('That is the sky over Paris on the evening of 28 December 1895. The brothers Lumière showed films in a basement that night, so we feel at home under it.', 'happy', 9); return [{ text: 'Is all of it real?', act: () => me.say('Every star is where it stood, except for one small animal. I do not discuss the animal.') }, { text: 'It is very beautiful.', act: () => me.say('It is. I have the best view of it, and I do not apologise.', 'happy') }]; } },
    { text: 'Do you ever sit down?', act: () => me.say('I sat down once. Everybody behind me asked for their money back, and the seats are free.') },
    { text: 'Who plays the piano?', act: () => me.say('Somebody far gentler than I am. They take no requests, and I admire that very much.') },
  ];
  let asked = 0;
  me.dialogue = () => {
    if (film.state === 'playing') { me.bubble.say(BUSY, undefined, H.now); me.replyTo = H.now + 3; return [{ text: 'Please stop the film for a moment.', act: () => film.toggle() }, { text: 'I would like to see another film.', act: () => pages() }]; }
    const n = TOPICS.length, two = [0, 1].map(i => TOPICS[(asked + i) % n]); asked += 2;
    return [{ text: 'What should I watch?', act: offer }, { text: 'I would like to choose a film.', act: () => pages() }, ...two];
  };
  const block = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0, staff: true }, stand = () => Object.assign(block, { x0: me.x - 0.5, x1: me.x + 0.5, z0: me.z - 0.5, z1: me.z + 0.5, y0: me.y, y1: me.y + 5 }); stand(); ctx.colliders.push(block);
  const item = { x: at.x, y: at.y + 4.4, z: at.z, reach: 8, size: 1.5, label: () => (H.talk.robot === me ? 'say the next thing' : 'talk to Marquee'), act: () => H.talk.press(me) }; ctx.interact.push(item);

  let px = 0, pz = 0;
  function update(t, dt = 0.016) {
    H.now = t; const p = ctx.walker?.pos, here = ctx.mode === 'walk' && p && inRoom(p); v.present = !!here; if (p) { v.speed = Math.hypot(p.x - px, p.z - pz) / Math.max(dt, 1e-3); px = v.x = p.x; pz = v.z = p.z; } ctx.camera.getWorldDirection(dir); v.fx = dir.x; v.fz = dir.z;
    const d = Math.hypot(v.x - me.x, v.z - me.z), still = quiet(), talking = H.talk.robot === me || t < me.replyTo;
    // a film somebody has chosen: one remark while it is on its way, and a word when it is over
    if (film.state !== me.was) { if (film.state === 'coming' && here && d < 30 && me.was !== 'playing') me.bubble.quiet(), me.say(COMMENT[films[film.now].title] ?? 'A good choice. I was about to choose it for you.', 'sass', 5); if (film.state === 'waiting' && me.was === '' && here && d < 30 && me.played) me.say(fresh(AFTER), 'happy', 5); me.was = film.state; }
    me.played = film.state === 'playing' ? true : film.state === 'waiting' ? false : me.played;
    if (!still && here && d < 21 && !talking) { if (!me.greeted) { me.greeted = t; me.say(fresh(GREET), 'happy', 4); } else if (d < 12 && t > me.idleAt && !me.bubble.talking(t)) me.say(fresh(IDLE), 'sass', 0); }
    me.eng = engageVisitor(me.eng, me, v, dt, { talking, near: 6.5, far: 9, atAWalk: true }); me.attn = attendVisitor(me.attn, me, v, dt, { reach: still ? 5 : 13, talking, hold: me.eng.on, busy: false });
    const goal = still ? watch : at, gx = goal.x - me.x, gz = goal.z - me.z, far = Math.hypot(gx, gz), go = far > 0.05 && !talking ? Math.min(2.2, 0.4 + far) : 0, wait = go && Math.hypot(v.x - me.x - gx / far * 1.5, v.z - me.z - gz / far * 1.5) < 2.2;      // (they do not go through a visitor)
    if (go && !wait) { const s = Math.min(far, go * dt); me.x += gx / far * s; me.z += gz / far * s; stand(); } const part = Math.min(1, Math.hypot(me.x - at.x, me.z - at.z) / Math.max(0.1, Math.hypot(watch.x - at.x, watch.z - at.z))); me.y = at.y + (watch.y - at.y) * Math.min(1, Math.max(0, part * 3 - 0.9));
    if (still && !talking) me.attn.yaw = null;      // (their eyes are on the screen)
    const seated = !!ctx.walker?.seated; if (seated && !me.sat && here && !still) { me.expr = 'soft'; me.exprTo = t + 4; } me.sat = seated;
    const want = me.attn.yaw !== null ? me.attn.yaw : go && !wait ? Math.atan2(gx, gz) : still ? watch.yaw : home; me.yaw += wrap(want - me.yaw) * Math.min(1, dt * (me.attn.yaw !== null ? me.attn.rate : 1.2));
    me.sunk += ((still && !talking && far < 0.5 ? 1 : 0) - me.sunk) * Math.min(1, dt * 1.1);
    const speak = me.bubble.talking(t), near = me.attn.w * Math.max(0, 1 - d / 11), room = Math.max(0, Math.min(1, (d - 3.4) / 1.8)), swan = still ? 0 : room * (t < me.bow ? 1 : (speak || H.talk.robot === me ? 0.62 : 0.16) * near);      // (one soft curve down to a little below the visitor's eyes and to one side, up again after the line, and never close)
    body.root.position.set(me.x, me.y, me.z); body.root.rotation.y = me.yaw;
    body.animate({ t, dt, yaw: me.yaw, speak, swan, aside: 0.75 * Math.min(1, swan * 1.6), speed: go && !wait ? go : 0, sit: me.sunk, drop: 1.05, head: still && !talking ? 0 : me.attn.head, act: t < me.bow ? 'read' : null }); body.faceTick({ t, dt, expr: t < me.exprTo ? me.expr : still && !talking ? 'soft' : 'dry', look: still && !talking ? 0 : me.attn.eye, speak, w: me.attn.w });
    for (const q of body.faces) q.mat.emissiveIntensity = 1.25 * (1 - 0.72 * me.sunk); if (body.ring) body.ring.material.opacity *= 1 - 0.8 * me.sunk;      // (dim while a film is on)
    body.talkAt(head); item.x = head.x; item.z = head.z; item.y = head.y - 0.75; H.bubbles.place(me.bubble, head, t, here && body.root.visible); H.talk.update(); H.bubbles.update(t);
  }
  for (const q of body.faces) q.mesh.userData.ownLight = true;      // (sink.js leaves the eyes to them)
  return { update, body, me, printed: (x, z) => { Object.assign(printed, { x, z }); H.talk.press(printed); }, showing: () => H.talk.robot === printed };
}
