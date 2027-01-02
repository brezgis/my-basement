// Measuring. A set of named test viewpoints (the landing, the green, the air, and one at each building's
// door: campus.js fills VIEWS in), and a stats dump that visits each of them in turn and writes what one
// frame there costs (draw calls, triangles, textures and geometry in memory, lights, the CPU time of the
// visibility code) as JSON into <pre id="statsdump">.
//
//   ?at=snow                    stand at a named viewpoint (a site's id puts you at its door)
//   ?statsdump                  visit every viewpoint by day and at night
//   ?statsdump=landing,green    only these
//   ?statsdump&hours=13         only this hour

import { statsDump as measure } from 'shared/measure.js';

// walk: [x, feetY, z, yaw, pitch]   (yaw 0 looks toward -z, west; PI/2 looks toward -x, south)
// orbit: [camX, camY, camZ, targetX, targetY, targetZ]
export const VIEWS = {};
export function namedView(name) { return VIEWS[name] ?? null; }

export const statsDump = (H, which, hours) => measure(VIEWS, H, which, hours);
