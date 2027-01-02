// The Old Cave's painter, off the main thread: given { id, k } it paints that panel (old_cave_panels.js) at k times its
// authored size and answers { id, width, height, data } with the weathered pixels, handed over rather than copied.
// (After Grotte du Calcul's bake-worker.js. Only relative imports: a worker has no import map.)

import { bakePanel } from './old_cave_panels.js';

self.onmessage = ({ data: job }) => {
  const r = bakePanel(job.id, job.k);
  self.postMessage({ id: job.id, ...r }, [r.data.buffer]);
};
