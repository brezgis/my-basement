// Who works here, for the library's showroom (engine/showroom/). Nothing else reads this file.
import { CAST } from './staff/cast.js';

export default { people: CAST.map(({ name, role, look }) => ({ name, line: `${name} ${/^the (analyst|concierge)$/.test(role) ? 'is' : 'looks after'} ${/^the /.test(role) ? role : `the ${role}`}.`, kind: 'staff', look })) };
