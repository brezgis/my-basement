// The lesson in three periods, as Maria Montessori took it over from Édouard Séguin (The Montessori Method, 1912, trans.
// Anne E. George, pp. 177-178). First the guide names two or three things and touches each. Then they ask for one of them by
// its name, and the visitor points at it. Last they touch one and ask what it is called. A name that does not come is given
// again, one step back, and nobody is told that an answer was wrong. If the same name does not come a second time the
// lesson ends, since the book asks the teacher not to insist. Whoever walks away has ended it too, and is not called after.
//
//   const L = makeLessons({ ... });  L.list()  the lessons whose material is free   await L.give(id, going)
//
// Each thing has its name, the place to point at (`at()`, in the room's own group) and, for the bells, its sound.
import * as THREE from 'three';
import { MAPS } from '../display.js';

const sleep = s => new Promise(r => setTimeout(r, s * 1000)), shuffled = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

export function makeLessons({ ctx, works, visitor, say, line, walkTo, turnTo, ask, touch }) {
  const { frame } = ctx, tmp = new THREE.Vector3(), inv = new THREE.Matrix4();
  const of = o => () => { o.getWorldPosition(tmp); return tmp.clone().applyMatrix4(inv.copy(frame.matrixWorld).invert()); };
  const tower = works.get('tower'), bells = works.get('bells'), world = MAPS.find(m => m.kind === 'world');
  // a place on the map of the two hemispheres, as paint.js draws it (each half looks straight at its middle line)
  const onMap = (lon, lat) => () => {
    const R = Math.min(1 / 4.3, M_RATIO() / 2.2), east = lon > -20, d = (lon - (east ? 70 : -90)) * Math.PI / 180, p = lat * Math.PI / 180;
    const u = (east ? 0.73 : 0.27) + R * Math.cos(p) * Math.sin(d), v = R * Math.sin(p), [X, Y] = world.f.map(world.x + (0.5 - u) * world.w, world.y - v * world.w);
    return new THREE.Vector3(X, world.f.h + world.z + 0.02, -Y);
  }, M_RATIO = () => world.h / world.w;
  const bell = (n, name) => { const b = bells?.bells.find(b => b.set === 'control' && b.n === n); return b && { name, at: of(b.g), up: 0.3, sound: () => bells.strike(b) }; };
  const LESSONS = [
    world && { id: 'map', q: 'Please teach me three names on the map.', place: () => [world.f, world.x], free: () => true, start: 'Then please come to the map with me. I will give you three names.',
      tell: n => `This is ${n}.`, give: n => `Please point at ${n}.`, what: 'What is this called?', end: 'Those are three of the seven. The globes beside them know the rest, and you may turn to them whenever you like.',
      things: [{ name: 'South America', at: onMap(-60, -14) }, { name: 'Africa', at: onMap(20, 4) }, { name: 'Asia', at: onMap(92, 42) }] },
    bells && { id: 'bells', q: 'Please teach me the names of three bells.', place: () => null, work: bells, free: () => true, start: 'Then please come to the bells with me. I will give you three names.',
      tell: n => `This is ${n}.`, give: n => `Please point at ${n}.`, what: 'What is this one called?', end: 'Those are the names. The bells are yours now, and they sound best when nobody is in a hurry.',
      things: [bell(0, 'doh'), bell(4, 'mi'), bell(7, 'soh')] },
    tower && { id: 'tower', q: 'Please teach me two words with the pink cubes.', place: () => null, work: tower, free: () => true, start: 'Then please come to the pink cubes with me. I have only two words this time.',
      tell: n => `This one is ${n}.`, give: n => `Please point at the ${n} one.`, what: 'What is this one like?', end: 'Those are the two words. The cubes between them are yours to put in order.',
      things: [{ name: 'large', at: of(tower.cubes[9].m), up: 0.25 }, { name: 'small', at: of(tower.cubes[1].m), up: 0.12 }] },
  ].filter(l => l && l.things.every(Boolean));

  // ---- pointing: while the guide waits for it, each thing of the lesson can be pointed at ----
  let wait = null, over = null;      // (over: where the guide's words hang meanwhile, since the visitor looks at the things and not at the guide)
  for (const L of LESSONS) L.things.forEach((t, i) => {
    const w = new THREE.Vector3(), at = () => w.copy(t.at()).applyMatrix4(frame.matrixWorld);
    ctx.interact.push({ reach: 8, size: 0.34, get x() { return at().x; }, get y() { return at().y + 0.03; }, get z() { return at().z; }, hidden: () => wait?.L !== L, label: () => 'point at this one', act: () => { const r = wait?.done; wait = null; t.sound?.(); r?.(i); } });
  });
  // the middle of the things, where somebody stands for it, and where the guide does
  function station(L) {
    const p = L.things.map(t => t.at()).reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(L.things.length), P = [p.x, -p.z];
    const s = L.work && works.homeOf(L.work), spot = L.work?.spot && works.spotById(L.work.spot), f = L.place()?.[0], d = spot ? spot.dir : f ? [f.dir[0], f.dir[1]] : [Math.cos(s.a), Math.sin(s.a)];
    const out = spot ? 2.0 : 1.9, side = spot ? 2.9 : L.id === 'bells' ? 3.1 : 2.1;
    return { X: P[0], Y: P[1], stand: [P[0] + d[0] * out - d[1] * side, P[1] + d[1] * out + d[0] * side] };
  }
  const list = () => LESSONS.filter(l => !l.work || (!l.work.busy && l.work.state !== 'carried' && works.working !== l.work));

  async function give(id, going) {
    const L = LESSONS.find(l => l.id === id); if (!L) return; const S = station(L);
    const here = () => going() && visitor.present && Math.hypot(visitor.X - S.X, visitor.Y - S.Y) < 10.5;
    const pause = async s => { for (let t = 0; t < s && here(); t += 0.1) await sleep(0.1); return here(); };
    const point = () => new Promise(done => { const w = wait = { L, done }; (async () => { for (let t = 0; t < 180 && wait === w && here(); t += 0.2) await sleep(0.2); if (wait === w) { wait = null; done(null); } })(); });
    const show = async t => { touch(t.at(), t.up); if (!(await pause(0.7))) return false; t.sound?.(); if (t.sound && !(await pause(0.9))) return false; return here(); };
    say(L.start); if (L.work) L.work.busy = true;
    const high = Math.max(...L.things.map(t => t.at().y + (t.up ?? 0)));
    try {
      if (!(await walkTo(...S.stand))) return; await turnTo(S.X, S.Y);
      for (let t = 0; t < 45 && going() && !(visitor.present && Math.hypot(visitor.X - S.X, visitor.Y - S.Y) < 7.5); t += 0.2) await sleep(0.2);      // (they wait for the visitor to come over, and say nothing about it)
      if (!here() || Math.hypot(visitor.X - S.X, visitor.Y - S.Y) > 7.8) return;
      over = { X: S.X, Y: S.Y, h: high + 0.9 };
      // the first period
      for (const t of L.things) { if (!(await show(t))) return; say(L.tell(t.name)); if (!(await pause(3.0))) return; }
      touch(null);
      // the second, and the third: false when somebody has left, 'rest' when a name did not come twice
      const missed = new Map(), again = t => { const n = (missed.get(t) ?? 0) + 1; missed.set(t, n); return n > 1; };
      const second = async t => {
        for (;;) {
          say(L.give(t.name)); const i = await point(); if (i === null) return false;
          if (L.things[i] === t) { touch(t.at(), t.up); line('nod'); if (!(await pause(1.6))) return false; touch(null); return true; }
          say(L.tell(L.things[i].name)); if (!(await pause(2.6))) return false;      // (what was pointed at has a name as well)
          if (!(await show(t))) return false; say(L.tell(t.name)); if (!(await pause(2.8))) return false; touch(null);
          if (again(t)) return 'rest';
        }
      };
      for (const t of shuffled(L.things)) { const r = await second(t); if (!r) return; if (r === 'rest') { line('rest'); await pause(4); return; } }
      for (const t of shuffled(L.things)) {
        if (!(await show(t))) return; say(L.what);
        const names = shuffled(L.things), i = await ask(names.map(n => `${n.name[0].toUpperCase()}${n.name.slice(1)}.`)); if (i === null || !here()) return;
        if (names[i] === t) { line('nod'); if (!(await pause(1.5))) return; continue; }
        say(L.tell(t.name)); if (!(await pause(2.8))) return; touch(null);
        if (again(t)) { line('rest'); await pause(4); return; }
        const r = await second(t); if (!r) return; if (r === 'rest') { line('rest'); await pause(4); return; }
      }
      touch(null); say(L.end); await pause(3.5);
    } finally { wait = over = null; touch(null); if (L.work) L.work.busy = false; }
  }
  return { list, give, get over() { return over; }, get waiting() { return wait?.L.id ?? null; } };
}
