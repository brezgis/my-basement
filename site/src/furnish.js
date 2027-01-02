// What stands in the rooms (engine/src/furnish.js does the work; furnish/index.js lists the files).

import { useFurniture } from 'shared/furnish.js';
import { FURNISH, START } from './furnish/index.js';

useFurniture({ files: FURNISH, start: START,
  // the bathhouse staff are hired after the furniture has registered its footprints
  also: (ctx, plans, inTurn, Q) => { if (Q.get('staff') !== '0') import('./staff.js').then(m => inTurn('staff', () => m.hireStaff(ctx, plans, Q.get('staff') || '1'))).catch(e => console.warn('staff', e)); } });

export * from 'shared/furnish.js';
