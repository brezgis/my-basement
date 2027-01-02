// The interface (engine/src/ui.js), with what it says here.

import { startUI } from 'shared/ui.js';
import { aboutPanel } from './about.js';

startUI({
  about: () => aboutPanel,
  mark: 'doors', title: 'Anna’s Basement', card: "Rooms cut into the rock under the cellar doors of Anna's House.",
  come: 'Come down', brought: 'things brought down', shut: 'The doors would not open this time. Reload the page to try again.',
  above: 'step outside to see the cliff, and back',
  keys: [['G', 'ring for Ding, from anywhere'], ['T', 'yes to a towel, when Terry offers one']],
});
