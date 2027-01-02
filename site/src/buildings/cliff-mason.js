// The cliff's mason, off the main thread: given the numbers of the plan, he works out the field (cliff-field.js, with the Old
// Cave in it) and meshes his own piece of it; the one who has the cave also casts its paintings onto the rock, and each lays
// the rounds of the snails and salamanders that live on his (cliff-creatures.js). Only relative
// imports: a worker has no import map. Where there is no worker, cliff-rock.js calls work() itself.

import { meshField, arraysOf } from '../../../engine/src/rock/mesher.js';
import { layTrail, landOn, sheetOn } from '../../../engine/src/rock/trails.js';
import { creaturesOn, growingOn, behindSeat } from './cliff-creatures.js';
import { planCliff, PIECES } from './cliff-plan.js';
import { cliffField } from './cliff-field.js';
import { caveForm, onRock, PLAN } from '../grounds/old_cave_form.js';

export const CELL = 0.5, LEVELS = 6, BIG = CELL * 2 ** LEVELS;      // (the cave's cell, and the largest: 32 ft)
const ALL = [-264, -96, -288, 384, 544, 224];

export function work(job) {
  const t0 = performance.now(), plan = planCliff(job.cliff), cave = job.cave === false ? null : caveForm(plan.mouth), F = cliffField(plan, { cave, shaft: job.shaft });
  const mine = PIECES[job.piece], box = ALL.map((v, i) => (i < 3 ? Math.max(v, mine[i] - BIG) : Math.min(v, mine[i] + BIG)));
  const part = (X, Y, h) => { const a = PIECES[0]; if (job.piece && X >= a[0] && X < a[3] && Y >= a[1] && Y < a[4] && h >= a[2] && h < a[5]) return -1; return F.partOf(X, Y, h); };
  const made = meshField({ sdf: F.sdf, box, cell: CELL, levels: LEVELS, emit: mine, size: F.size, slope: 1, margin: 0.5, part, colour: F.colour });
  let sheets = null; if (!job.piece && cave && job.aspect) { const R = onRock(cave); sheets = PLAN.paintings.map(p => R.sheet(p, job.aspect[p.id])); }
  // (the rounds of the creatures that live on this piece)
  const inside = (q, a) => q.every((v, i) => v >= a[i] && v < a[i + 3]), of = q => PIECES.findIndex(a => inside(q, a));
  const rounds = creaturesOn(plan, cave).filter(c => of(c.from) === job.piece).map(c => ({ kind: c.kind, seed: c.seed, trail: layTrail(made.parts, c) })).filter(c => c.trail || console.warn('no rock for a', c.kind, c.seed));
  const growing = growingOn().filter(c => of(c.from) === job.piece).map(c => ({ what: c.what, k: c.k, ...landOn(made.parts, c) })).filter(c => c.p);
  // (and the wall behind the lookout's seat, for what climbs it)
  const wall = plan.lookout && of([...plan.lookout.at(Math.PI / 2, 5), plan.lookout.h + 5]) === job.piece ? sheetOn(made.parts, behindSeat(plan.lookout)) : null;
  return { ...made, sheets, rounds, growing, wall, ms: performance.now() - t0 };
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = ({ data }) => {
  let made; try { made = work(data); } catch (e) { console.warn('the cliff', e); self.postMessage({ failed: String(e) }); return; }
  self.postMessage(made, [...arraysOf(made.parts), ...(made.sheets ?? []).flatMap(s => [s.position.buffer, s.normal.buffer, s.uv.buffer, s.index.buffer]), ...made.rounds.flatMap(c => [c.trail.p.buffer, c.trail.n.buffer])]);
};
