import { SKY } from './options.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Builder } from 'shared/builder.js';
import { makeMaterials } from './materials.js';
import { layGrounds } from './grounds.js';
import { buildCampus, groundsLife, groundAt, wearAt, outlineAt, TREES, ISLAND, RIM, placeName } from './campus.js';
import { buildIsland } from 'shared/island.js';
import { makeTrees } from 'shared/trees.js';
import { bringToLife } from 'shared/life.js';
import { Walker, eyeHeight, setEyeHeight } from 'shared/walk.js';
import { buildSky } from 'shared/sky.js';
import { makeSound } from 'shared/sound.js';
import { makeAbout } from './about.js';
import { namedView, statsDump, VIEWS } from './perf.js';
import { makeVisibility } from 'shared/visibility.js';
import { chooseQuality, rememberSlow, QUALITY_OPTIONS, storedChoice, chooseTier, takeContext } from 'shared/quality.js';
import { setTextureTier, sharpenTextures, sharpenNear, markDressed } from 'shared/textures.js';
import { local } from 'shared/engine/store.js';
import { early } from 'shared/engine/load.js';
import { keepForLater } from 'shared/engine/later.js';
import { openPlace } from 'shared/engine/ready.js';
import { makeMarks } from 'shared/engine/marks.js';
import { FrameClock } from 'shared/engine/frame_clock.js';
import { makeSharpness } from 'shared/engine/sharpness.js';
import { HL, installHouseLight, inDarkRoom, setHourLight, makeLampPool, makeExposure, makeWindowGlow, makeVignette, makeHalos } from 'shared/lighting.js';
import { makeRoomLight } from 'shared/roomlight.js';
import { WATER } from 'shared/water.js';
import { makeWarmer } from 'shared/engine/warm.js';
import { shaderAsk } from 'shared/engine/opening.js';
import { makeShade } from 'shared/shade.js';

import { loadFonts } from 'shared/fonts.js';
import { makePost } from 'shared/engine/post.js';
import { makeFrameMeter } from 'shared/engine/frame.js';
import { openStage } from 'shared/engine/stage.js';
import { pictureInfo } from 'shared/engine/picinfo.js';
import { showCurios } from 'shared/curios.js';
import { CURIOS } from './curios.js';

// Every label, leaf and painted stone on the island is painted on a 2D canvas and handed to the renderer as
// a texture. Browsers keep such canvases on the graphics card unless told otherwise, and a card that is
// short of memory can silently drop them: the canvas comes back blank, and trees lose their leaves or signs
// go black. Kept in ordinary memory they cannot be lost, and they upload to WebGL without a read-back.
{ const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, opts) { return get.call(this, type, type === '2d' ? { willReadFrequently: true, ...opts } : opts); }; }
if (!new URLSearchParams(location.search).has('rock')) early('assets/rock/cliff.rock');      // (the building waits for its cliff: cliff-rock.js)
const roomLightFile = new URLSearchParams(location.search).has('nobake') ? null : early('assets/light/rooms.bin').then(r => (r.ok ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : null)).catch(() => null);
await loadFonts();      // anything lettered is painted at start-up: the typeface first (fonts.js)
const Q = new URLSearchParams(location.search);
if (Q.has('loadlog')) { const M = THREE.DefaultLoadingManager, open = new Map(), s0 = M.itemStart, e0 = M.itemEnd; window.__loadlog = []; M.itemStart = u => { open.set(u, performance.now()); s0(u); }; M.itemEnd = u => { window.__loadlog.push([u.slice(-60), Math.round(open.get(u)), Math.round(performance.now())]); open.delete(u); e0(u); }; window.__loadopen = () => [...open.keys()]; }      // (?loadlog: what the threshold is waiting for, and when each came)
const $ = id => document.getElementById(id);
const sound = makeSound();

// ---- Renderer -------------------------------------------------------------------
// Sharpness is traded for speed automatically: the drawing resolution starts
// modest and drops further if the frame rate cannot keep up.
// The quality tier (quality.js) sets the starting resolution, antialiasing, shadow detail
// and texture sizes; ?quality=low|medium|high forces one.
const QUALITY = chooseQuality(Q);
setTextureTier(QUALITY.tex);
// ?post=1: drawn small into a picture of its own, then enlarged and sharpened to a canvas at the screen's own pixels
// (post.js); otherwise the canvas itself is the small picture and the browser stretches it.
const POST = Q.get('post') === '1';
const renderer = new THREE.WebGLRenderer({ antialias: QUALITY.antialias && !POST, powerPreference: 'high-performance', ...(POST ? {} : takeContext(QUALITY.antialias)) });
renderer.debug.checkShaderErrors = Q.has('shaders');      // (?shaders: ask after each shader whether it compiled. Asking makes the page wait for it.)
if (POST) renderer.setPixelRatio(Math.min(devicePixelRatio, Number(Q.get('out') ?? 2)));
renderer.setSize(innerWidth, innerHeight);
let post = null;
const sharp = makeSharpness({ quality: QUALITY, renderer, Q, cap: POST ? Math.min(1, QUALITY.ratio) : Infinity, set: r => { if (post) post.setScale(r); else if (!POST) renderer.setPixelRatio(r); }, onSlow: () => rememberSlow(QUALITY.name) });      // how sharply it is drawn: measured before the place opens (engine/sharpness.js)
if (POST) post = makePost(renderer, { scale: sharp.ratio, samples: QUALITY.antialias ? 4 : 0, sharp: Number(Q.get('sharp') ?? 0.6) });
post?.setSize(innerWidth, innerHeight);
const draw = () => (post ? post.render(scene, camera) : renderer.render(scene, camera));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
// Solid things are drawn nearest first. (three's own order is by material and only then by distance, which saves a
// few changes of state and shades a wall in full before the furniture in front of it is drawn over it: nearest first,
// what is hidden is thrown out by the depth test before it is shaded. A fifth to a quarter less time on the graphics
// card in the Hall and the Pool on a desktop card, nothing either way in the courtyard; the same picture. But it costs
// a little more processor time in changes of state, and a laptop's tiled graphics chip discards hidden surfaces by
// itself: so it is only for trying, ?sort=1.)
if (Q.get('sort') === '1') renderer.setOpaqueSort((a, b) => (a.groupOrder !== b.groupOrder ? a.groupOrder - b.groupOrder : a.renderOrder !== b.renderOrder ? a.renderOrder - b.renderOrder : a.z !== b.z ? a.z - b.z : a.id - b.id));
renderer.shadowMap.type = QUALITY.softShadow ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.25, 3000);

// ---- Sky, sun and the hour ---------------------------------------------------------
// The light follows the visitor's own clock (see sky.js).
const sky = buildSky(scene, renderer, new THREE.Vector3(0, 8, 0), SKY);
const sun = sky.sun, day = sky.state;
sun.shadow.mapSize.set(QUALITY.shadow, QUALITY.shadow);
const now = new Date();
// The school keeps the visitor's own clock, as the house and the town do (so they agree when you travel
// between them); ?time=17.5 or ?time=dusk sets it, and [ and ] and the settings card move it.
let hour = Q.has('time') ? (Q.get('time') === 'dusk' ? sky.dusk : Number(Q.get('time'))) : now.getHours() + now.getMinutes() / 60;
function setHour(h) {
  sky.setHour(h); hour = day.hour;
  setHourLight(day, materials);
  const hh = Math.floor(hour), mm = String(Math.floor((hour % 1) * 60)).padStart(2, '0');
  const part = hour < 5 ? 'at night' : hour < 12 ? 'in the morning' : hour < 17 ? 'in the afternoon' : hour < 21 ? 'in the evening' : 'at night';
  $('clock').textContent = `${((hh + 11) % 12) + 1}:${mm} ${part}`;
}

// ---- The buildings, the grounds and the trees ------------------------------------------
// ?only=stone (or snow,library) builds only those buildings; ?sites pegs out every site's allowance;
// ?facing=stone:north turns a site to face another way (a test).
const builder = new Builder();
builder.zone = 'shell';                                   // a building's own fabric is always drawn (see visibility.js)
const { STAGE, mark } = makeMarks();      // start-up timings, for perf.js
mark('start');
const askShaders = shaderAsk(renderer, scene, camera);      // shaders compiled in the background while the place is built (engine/opening.js)
const stage = openStage({ mark, own: !Q.has('at') && !Q.has('view'), onEarlyEnter: () => sound.start(), early: Q.get('early') === '1', warm: false, readyText: 'Come down' });      // the place opens on a picture before it is furnished (engine/stage.js): the photos are counted from here
const { pause, arrive, whenIn } = stage;      // (between one piece of building and the next: the page is never held for long)
// The furniture comes after the picture. A plain visit opens on the island seen from above, where no room can be
// seen into: so the buildings are built bare, the island is drawn and the threshold lifts, and what stands in the
// rooms is made behind that picture, a furnish file at a time (campus.js furnishRest), before anything else is set
// going. Any address that asks for a particular view or test builds everything at once, as before (so does ?stream=0).
const PLAIN = new Set(['pool', 'nobitmap', 'shaders', 'from', 'fps', 'quality', 'time', 'stages', 'loadlog', 'welcome', 'stream', 'aa', 'lamps', 'tex', 'shadow', 'ratio', 'taps', 'boxes', 'soft', 'light', 'post', 'sharp', 'out', 'ahead', 'ease', 'early', 'ready', 'first', 'leaves', 'openair']);
const STREAM = Q.has('stream') ? Q.get('stream') !== '0' : [...Q.keys()].every(k => PLAIN.has(k));
// Whoever arrives by the cellar doors looks down the stair: what stands in it, in the laundry off it and in the hall at its foot
// is there when the screen lifts, and so is the meadow about the doors. The rest is sent for the moment it has (engine/later.js).
const FIRST = ['The Stair', 'The Laundry', 'The Linen Closet', 'The Hall'];
if (STREAM) { let first = null; keepForLater((x, y, z) => { first ??= house.rooms.filter(r => FIRST.includes(r.name)); return !(y > 20 && z < 14) && !first.some(r => x > r.x0 - 0.7 && x < r.x1 + 0.7 && z > r.z0 - 0.7 && z < r.z1 + 0.7 && y > r.y0 - 1 && y < r.y1 + 1); }); }
const house = await buildCampus(builder, { pause, defer: STREAM, only: Q.has('only') ? Q.get('only').split(',') : null, marks: Q.has('sites'), facing: Q.has('facing') ? Object.fromEntries(Q.get('facing').split(',').map(p => p.split(':'))) : null }); mark('house'); await pause();
const TREE_EYE = 1.75;      // how far the eye opens in the Tree Room, the same at every hour: it has no window, and its lights are always on
const TREE_FILL = 0.85;      // how much of the worked-out light fills the Tree Room: low, so that the tree and the lamps over the papers light it
// The heated pool's light, in two numbers: how much of it there is (1: as bright as the rooms about it), and how yellow
// (0: as its lamps are, 1: candle yellow). ?pool=0.7,0.4 tries others.
const [POOL_LEVEL, POOL_WARMTH] = Q.has('pool') ? Q.get('pool').split(',').map(Number) : [0.48, 0.6];
const roomLight = Q.get('light') === 'old' ? null : makeRoomLight({ rooms: house.rooms, boxes: house.boxes, file: roomLightFile, join: [['The Listening Room', 'The Gallery'], ['The Snail Walk', 'The Lower Snail Walk']], alwaysOn: 0.75, only: r => r.name !== 'The Old Cave', lift: { 'The Chapel': 1.9, 'The Stair': 1.3, 'The Consulting Room': 1.5, 'The Banya': 1.35, 'The Tea Room': 1.35, 'The Tree Room': TREE_FILL, 'The Snail Walk': 0.7, 'The Cinema': 0.25 }, steady: { 'The Tree Room': 0.6, 'The Snail Walk': 0.35, 'The Cinema': 0.3, 'The Cloakroom': 0.5, 'Casa dei Bambini': 0.75 }, more: house.corners ?? [], mood: { 'Casa dei Bambini': { level: 1.8, warm: -0.35 }, 'The Pool': { level: POOL_LEVEL, warm: POOL_WARMTH, day: 0.6, night: 0.8 }, 'The East Suite': { level: 1.15, warm: -0.75 }, 'The Quiet Room': { level: 1.15, warm: -0.35 } } });      // the light in every room, worked out beforehand from what gives it (engine/src/roomlight.js); the lamps are lit by day too: it is underground
installHouseLight(house.boxes, undefined, undefined, { light: roomLight, water: WATER, rooms: false, lanterns: true });                                                // indoor light, patched into the shaders before anything compiles (lighting.js)
const { surfaces, rooms, lamps, spawn, items } = house;
const vis = makeVisibility({ rooms, portals: house.portals, footprints: house.footprints, quality: QUALITY, court: true });
builder.zone = null; builder.zoner = vis.zoner;          // anything added from here on goes to the zone it stands in
for (const l of lamps) l.kind = l.fire ? 'fire' : (l.kind ?? 'fill');
lamps.push(...items.lamps); items.lamps = lamps; mark('furnish');
const GROUNDS_FITTED = true;      // (the plan was made smaller on 21 November: the garden is laid again for it; ?grounds=1 shows it meanwhile)
const garden = Q.get('grounds') === '0' || (!GROUNDS_FITTED && Q.get('grounds') !== '1') ? null : layGrounds(builder, items);      // the courtyard's garden and the meadow (grounds.js)      // the walks, the dial, the seat, the Landing, the planting (grounds.js)
const materials = makeMaterials(renderer, QUALITY);
const zoned = builder.finalize(scene, materials); mark('finalize'); await pause();
// Everything outdoors hangs from one group, hidden whenever no window or outside door is in view.
const outdoors = new THREE.Group(); outdoors.name = 'outdoors'; scene.add(outdoors);

if (Q.get('trees') !== '0') makeTrees(outdoors, materials, builder.colliders, TREES);
mark('trees'); await pause();

// The ground: a floating island (island.js, as at the house and the town), except that here the land has a
// shape (it rises a little toward Snow Hall) and the paths across the green are worn into it (campus.js).
// (No island of its own is drawn: this place is cut into the side of the house's island, and all that is seen of that
// is the cliff, which is the building's: no grass stands out of it, only stone and earth all round.)
if (Q.get('island') === '1') buildIsland({ ISLAND, outlineAt, materials, outdoors, height: groundAt, wear: wearAt });

mark('island'); await pause();
const ABOVE = [-128, 24, 60], ABOVE_AT = [28, 19, 60];      // (Spanya has no top: seen from the south, level with the cut, never from above)
const exposure = makeExposure(Q);
const winGlow = makeWindowGlow({ scene: outdoors, materials, windows: house.windows, clear: [16, 90] });
// (the lamp pool's lights stand in the scene before any shader is asked for: a shader is made for the number of lights
// there are. Its comment is below, with the other lamps.)
const lampPool = makeLampPool({ scene, lamps, vis, size: QUALITY.lamps, day, camera });
if (house.furnishRest) {
  camera.near = 2; camera.updateProjectionMatrix(); camera.position.set(...ABOVE); camera.lookAt(...ABOVE_AT);
  sky.setHour(hour); setHourLight(sky.state, materials); sun.shadow.needsUpdate = true;
  askShaders();      // the outsides' shaders compile in the background while the rooms are furnished
  await stage.furnish(house.furnishRest(), {
    picture: () => {
      exposure.update(renderer, 'out', sky.state, 1, true);
      winGlow.update(sky.state.night, true, 1 - THREE.MathUtils.smoothstep(sky.state.light, 0.42, 0.97));
      sky.update(0, 0, camera); draw();
    },
    each: step => { if (step === 'built') zoned.push(...builder.finalize(scene, materials)); },
  });
  sun.shadow.needsUpdate = true;
}
askShaders();      // (and the rooms', while everything else is set going)
const doorBodies = [];
items.curios = CURIOS;      // (the museum objects: fetched as she comes near, and each worth a closer look: shared/curios.js)
const life = bringToLife({ doorBodies, scene, outdoors, vis, quality: QUALITY, renderer, camera, items, garden: null, materials, doors: house.doors, colliders: builder.colliders, onChange: () => { sun.shadow.needsUpdate = true; } });

// What the parts that move and answer back are given (b.later in a building; the grounds).
const ctx = { THREE, quality: QUALITY, standing: stage.standing, pause, arrive, whenIn, doorBodies, scene, camera, renderer, materials, house, items, roomLight, flash: t => flash(t), sky, zoom: on => { const fov = on === true ? 13 : on; camera.fov = fov || WALK_FOV; camera.updateProjectionMatrix(); walker.lookScale = on ? 0.22 * fov / 13 : 1; ctx.zoomed = !!on; }, colliders: builder.colliders, interact: life.interact, animated: life.animated, loadModel: life.loadModel, track: life.track, zoneAt: life.zoneAt, sound, day, get walker() { return walker; }, get mode() { return mode; }, get aimed() { return aimed; }, get flashlight() { return torch.intensity > 0; } };
pictureInfo({ extras: items.extras ?? [], interact: life.interact, say: t => window.houseUI?.toast?.(t, 6000) });      // E on a hung picture: its title, artist and year (engine/picinfo.js)
showCurios({ table: CURIOS, models: items.models, load: life.models.load, interact: life.interact, animated: life.animated, renderer, scene, camera });
mark('life'); await pause();
askShaders();
groundsLife(ctx);                                                             // the breeze in the trees
try { await garden?.setup?.(Object.create(ctx, { scene: { value: outdoors } })); } catch (e) { console.error('grounds', e); }      // the grounds' own things go in the outdoors group
mark('gardenSetup'); await pause();
askShaders();
for (const f of items.later ?? []) { try { f(ctx); } catch (e) { console.warn('building', e); } await pause(); }      // what the buildings set going once the scene exists (b.later)
mark('later'); await pause();
// A mesh made without a material stops three.js drawing anything at all. While rooms are still being furnished that
// happens: so such a mesh is given plain grey and named in the console, and the page goes on.
{ const fallback = new THREE.MeshStandardMaterial({ color: 0x7d7770, roughness: 0.9 }), sweep = () => scene.traverse(o => { if ((o.isMesh || o.isLine || o.isPoints) && !o.material) { o.material = fallback; const w = o.getWorldPosition(new THREE.Vector3()); console.error('a mesh with no material at plan X ' + w.z.toFixed(1) + ', Y ' + w.x.toFixed(1) + ', h ' + w.y.toFixed(1) + ' (zone ' + (o.userData.zone ?? '?') + '): drawn grey'); } }); sweep(); setInterval(sweep, 2000); }
arrive(import('shared/guestbook.js').then(m => { window.__guestbook = m; }).catch(e => console.warn('guest book', e)));      // the guest book on the concierge's desk (guestbook.js): the Hall's furniture opens it with window.__guestbook.open()
arrive(import('shared/engine/clear_view.js').then(m => m.setupClearView(ctx)).catch(e => console.warn('clear view', e)));      // (nothing of the page over a film)
arrive(import('shared/engine/reticle.js').then(m => m.setupReticle(ctx)).catch(e => console.warn('reticle', e)));      // the mark in the middle, and the ring on what it has hold of
$('enter').addEventListener('click', () => { try { local.setItem('welcomed', '1'); } catch { /* private window */ } });      // (no fade: the view does not change)

// ---- Lamps ---------------------------------------------------------------------------
// Only four lights are ever lit (three on the low tier), shared out among the lamps nearest
// you, the room you are in first; each fades out before it is moved, so nothing pops. By day
// soft fills stand in for daylight bouncing round the rooms; from dusk the lamps, candles and
// fire take over. Glows, indoor light and the window light are in lighting.js.
const vignette = makeVignette();
const halos = makeHalos({ scene, lamps, day });
const shade = Q.get('shade') === '0' ? null : makeShade({ scene, rooms, colliders: builder.colliders, lampPool, camera, light: HL });      // soft shade on the floor under the furniture (shade.js)
const warmer = makeWarmer({ renderer, scene, camera, range: 60 });      // textures and shaders made ready a little ahead of the visitor (warm.js)

// ---- Two ways of looking: circling outside, and walking -----------------------------
const WALK_FOV = Number(Q.get('fov') ?? 56);
// Circling outside, nothing is nearer than the trees: a near plane of 2 ft rather than 0.25 gives the
// depth buffer eight times the precision at a distance, where the garden's layers lie close together.
const ORBIT_NEAR = 2; camera.near = ORBIT_NEAR; camera.updateProjectionMatrix();
const walker = new Walker(camera, renderer.domElement, { colliders: builder.colliders, surfaces });
life.attend?.(walker);      // doors that open toward the visitor ease them back a step (life.js)
for (const s of garden?.surfaces ?? []) surfaces.push(s);
walker.rim = null;
// Whoever does get under the floors (there is nothing down there but the sunken ground) is set back where they last
// stood on something built; and whoever falls right out of the world, at the top of the stair.
{ let good = null;
  setInterval(() => { if (mode !== 'walk') return; const p = walker.pos, g = groundAt(p.x, p.z);
    if (p.y < -30) { walker.place(spawn.x, spawn.y ?? 0, spawn.z, spawn.yaw); walker.vy = 0; walker.grounded = true; return; }
    if (walker.grounded && p.y > g + 0.2) good = [p.x, p.y, p.z];
    else if (g < -2 && p.y < g + 0.6 && good) { walker.pos.set(good[0], good[1] + 0.05, good[2]); walker.vy = 0; walker.grounded = true; } }, 250); }
walker.ground = groundAt;                                 // the land rises a little toward Snow Hall (campus.js)

// A lantern to carry in the dark (F): a warm glow all round, with the lantern itself
// held low at the edge of view. Its light is one of the lamp pool's four while it is lit.
scene.add(camera);
const torch = { get intensity() { return lampPool.lanternOn ? 1 : 0; } };
const lanternMesh = new THREE.Group();
{
  const brass = new THREE.MeshStandardMaterial({ color: 0x6b5330, roughness: 0.5, metalness: 0.8 }), glow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  const cage = (y, h, r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), brass); m.position.y = y; lanternMesh.add(m); };
  cage(0.19, 0.03, 0.1); cage(-0.19, 0.04, 0.1); cage(0.26, 0.08, 0.04);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.36, 0.012), brass); p.position.set(Math.cos(i * Math.PI / 2 + 0.78) * 0.095, 0, Math.sin(i * Math.PI / 2 + 0.78) * 0.095); lanternMesh.add(p); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 16), brass); ring.position.y = 0.36; lanternMesh.add(ring);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glow); flame.scale.set(0.8, 1.5, 0.8); lanternMesh.add(flame);
  lanternMesh.position.set(0.62, -0.62, -1.25); lanternMesh.visible = false;
}
camera.add(lanternMesh);
if (Q.has('lantern')) { lampPool.setLantern(true, { at: [0.62, -0.42, -1.25] }); lanternMesh.visible = true; }      // ?lantern: lit from the start (test shots)
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.target.set(...ABOVE_AT); orbit.enableDamping = true; orbit.autoRotate = false; orbit.enabled = false;
orbit.minPolarAngle = Math.PI / 2 - 0.1; orbit.maxPolarAngle = Math.PI / 2 + 0.25; orbit.minDistance = 90; orbit.maxDistance = 240;
orbit.minAzimuthAngle = -Math.PI / 2 - 0.6; orbit.maxAzimuthAngle = -Math.PI / 2 + 0.6;      // (and nobody drags it round to the back, or up over the top)
camera.position.set(...ABOVE);

if (Q.has('cam')) { camera.position.set(...Q.get('cam').split(',').map(Number)); orbit.autoRotate = false; }      // a fixed outside viewpoint, for test shots
// The place opens on the stair, facing down it, since a view from outside that then turned round was confusing: the visitor already stands
// under the cellar doors, looking down the flight, with the card over the view; 'Go down' only lets go of them. Until
// then the mode is 'stand'. ('orbit' is the view from outside: O, or ?at=above, ?at=air, ?cam=.)
let mode = Q.has('cam') ? 'orbit' : 'stand';
const DOWN = innerWidth < innerHeight ? -0.8 : -0.44;      // (how far the eye is bent to the steps: further on a phone, where the card stands over the lower half)
function walk(place = true) {
  mode = 'walk'; orbit.enabled = false; walker.enabled = true; camera.fov = WALK_FOV; camera.near = 0.25; camera.updateProjectionMatrix();
  if (place) walker.place(spawn.x, spawn.y ?? 0, spawn.z, spawn.yaw, DOWN);
  document.body.classList.add('walking');
}
function overview() {
  mode = 'orbit'; walker.enabled = false; walker.seated = null; orbit.enabled = true; camera.fov = 42; camera.near = ORBIT_NEAR; camera.updateProjectionMatrix();
  camera.position.set(...ABOVE); document.exitPointerLock?.(); document.body.classList.remove('walking');
}

const flash = text => { window.houseUI ? window.houseUI.toast(text) : ($('clock').textContent = text); };      // ui.js hook: passing notes go to the toast
sound.onNote = flash;

const ray = new THREE.Raycaster(), mid = new THREE.Vector2(0, 0);

// Sources and citations (I), also reachable from labels in the house
const about = makeAbout();

let aimed = null;
function use() {
  if (mode !== 'walk') return;
  if (ctx.capture?.()) return;                                   // a game in progress takes the click (chess.js)
  if (walker.seated) { if (aimed) aimed.act(); else if (ctx.holding?.()) ctx.sip?.(); else walker.seated = null; return; }      // sat down, you can still use what is in front of you, or drink what you hold; otherwise E stands you up
  if (!aimed) { ctx.sip?.(); return; }                           // nothing in front of you: a sip of what you are holding (hold.js)
  if (aimed.seat) walker.sit(aimed.seat); else aimed.act();
}
const touch = 'ontouchstart' in window;
$('enter').addEventListener('click', () => { walk(); sound.start(); if (!touch) renderer.domElement.requestPointerLock?.()?.catch?.(() => {}); });      // (refused when the press was made for the visitor a moment late: the next click on the picture asks again)
renderer.domElement.addEventListener('click', () => {
  if (mode !== 'walk' || ctx.working?.()) return;      // (at work on a material: the pointer is its own, casa/work/core.js)
  if (!touch && document.pointerLockElement !== renderer.domElement) { renderer.domElement.requestPointerLock?.(); return; }
  use();
});
addEventListener('keydown', e => {
  if (e.code === 'KeyO') mode === 'walk' ? overview() : walk();
  if (e.code === 'KeyI') about.toggle();
  if (e.code === 'Escape' && about.open) about.hide();
  if (about.open) return;
  if (e.code === 'KeyE') use();
  if (e.code === 'KeyF') { lampPool.setLantern(!lampPool.lanternOn, { at: [0.62, -0.42, -1.25] }); lanternMesh.visible = lampPool.lanternOn; flash(lampPool.lanternOn ? 'lantern lit' : 'lantern out'); }
  if (e.code === 'KeyM') flash(sound.toggleMute() ? 'sound off' : 'sound on');
  if (e.code === 'BracketRight') { setHour(hour + 0.5); ctx.hourMoved = true; }
  if (e.code === 'BracketLeft') { setHour(hour - 0.5); ctx.hourMoved = true; }
  if (e.code === 'Minus' || e.code === 'Equal') { const v = setEyeHeight(eyeHeight() + (e.code === 'Equal' ? 0.1 : -0.1)); flash(`eye height ${Math.floor(v)}'-${Math.round((v % 1) * 12)}"`); }      // ui.js hook: was a direct write to #clock
});

// ?view=x,feetY,z,yaw,pitch drops you somewhere directly (used for test shots); ?at=name uses a named one (perf.js)
function setView(v) {
  if (v.walk) { walk(false); walker.place(...v.walk); }
  else { overview(); orbit.autoRotate = false; camera.position.set(...v.orbit.slice(0, 3)); orbit.target.set(...v.orbit.slice(3)); orbit.update(); }
}
if (Q.has('at') && namedView(Q.get('at'))) { setView(namedView(Q.get('at'))); if (Q.has('view') === false) Q.set('view', '1'); }
else if (Q.has('view')) {
  const [x, y, z, yaw = 0, pitch = 0] = Q.get('view').split(',').map(Number);
  walk(false); walker.place(x, y, z, yaw, pitch);
}
if (!Q.has('view') && !Q.has('at') && Q.get('from') === 'house') walk();      // down the cellar stair from the house: no welcome card, straight onto the stair
if (mode === 'stand') { camera.fov = WALK_FOV; camera.near = 0.25; camera.updateProjectionMatrix(); walker.place(spawn.x, spawn.y ?? 0, spawn.z, spawn.yaw, DOWN); }
stage.stand();
if ((Q.has('view') || Q.has('at')) && Q.has('open')) for (const d of house.doors) if (!d.fixed) { d.isOpen = true; d.stop.off = true; }

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); post?.setSize(innerWidth, innerHeight);
});

// ---- What to draw this frame (visibility.js) -------------------------------------------
const REACH = QUALITY.reach;
const smallNear = Q.get('ahead') === '0' ? () => 34 * QUALITY.reach : () => 34 * REACH;      // clutter further off than this is not drawn (the tier's own reach, not the slow-frame one: life.js SMALL_NEAR)
for (const m of zoned) { m.geometry.computeBoundingBox(); m.userData.box = m.geometry.boundingBox; m.userData.small = vis.isSmall(m.userData.zone); if (/Old Cave/.test(m.userData.zone)) inDarkRoom(m); }
const cullOff = Q.get('cull') === '0';
function cullScene(all = cullOff) {
  vis.update(camera);
  const eye = camera.position, SMALL_NEAR = smallNear();
  // From the air the place is drawn plainly, as Anna's House is: no clutter in the rooms, and the windows are panes
  // (nearly opaque by day, warm and see-through by night), not views into every room.
  const far = mode === 'orbit' && !all, glass = materials.glass;
  globalThis.__fromAir = far;      // (and the doors stand shut: life.js)
  if (glass) { glass.userData.o0 ??= glass.opacity; const o = far ? 0.42 + 0.44 * Math.min(1, day.light ?? 1) : glass.userData.o0; if (glass.opacity !== o) glass.opacity = o; }
  for (const m of zoned) { const z = m.userData.zone, b = m.userData.box; m.visible = all || (vis.shows(z) && !(far && m.userData.small) && (!m.userData.small || vis.occupied(z) || b.distanceToPoint(eye) < SMALL_NEAR) && vis.inView(z, b)); }
  outdoors.visible = all || vis.state.out;
  sky.setOutdoors?.(all || vis.state.out);
  life.cull(all);
}
// When the sun's shadows are redrawn, rooms and garden out of sight must still cast theirs. The
// renderer makes its list of what to draw before it draws the shadow map, and reads `visible`
// again for the shadow map: so everything is shown at that moment, which puts it all in the
// shadows without drawing it all in the picture (drawing it all, as this used to, sent every
// texture in the house to the graphics card in one frame: a stall of up to a second). The next
// frame's cullScene puts things back. (This leans on the order of work in three r170's
// WebGLRenderer.render: projectObject, then shadowMap.render. If that changes, shadows of
// things out of view go missing; nothing worse.)
{
  const update = sun.shadow.updateMatrices.bind(sun.shadow);
  sun.shadow.updateMatrices = (light, vp) => {
    for (const m of zoned) m.visible = true;
    outdoors.visible = true; life.cull(true);
    update(light, vp);
  };
}

// ---- Loop -----------------------------------------------------------------------------
const clock = new FrameClock();
let caption = '', shown = '';
const fpsBox = Q.has('fps') ? $('room') : null;
setHour(hour);

const meter = makeFrameMeter();      // (where a frame's time goes, for the ?fps caption: engine/frame.js)
const loop = now => {
  meter.begin();
  const raw = clock.tick(now), dt = Math.min(raw, 0.05), t = clock.elapsedTime;
  sharp.turn();
  let where = 'out', eyeWhere = 'out';
  if (mode !== 'orbit') {
    walker.update(dt);      // (standing at the opening it is not enabled, and only holds the eye where it is)
    const p = walker.pos;
    // In the thickness of a wall between two rooms the feet are in neither room's box: that used to count as out of
    // doors, and every cased opening dimmed the picture by a fifth and brought it back (the eye, the window glow and
    // the sound all followed it). Whoever is in no box but in a doorway with no outdoors on either side (visibility.js,
    // as of the last frame) is still in the room they were in.
    const hereNow = vis.state.here, doorOut = hereNow.includes('out');
    const r = rooms.find(r => p.x >= r.x0 && p.x <= r.x1 && p.z >= r.z0 && p.z <= r.z1 && p.y >= r.y0 && p.y <= r.y1) ?? (!doorOut && hereNow.length ? ctx.room ?? rooms.find(q => 'r:' + q.name === hereNow[0]) ?? null : null);
    const name = r ? r.name : placeName(p.x, p.z);
    if (name !== caption && !fpsBox) { caption = name; $('room').textContent = name; }
    where = r ? 'in' : 'out';
    // ...and in an outside doorway the eye is half way between the two (lighting.js has a level for it), so going
    // out or in is two smaller changes, each eased, not one
    // (a doorway only: standing at a window is standing in the room)
    const inDoor = doorOut && hereNow.length > 1 && vis.portals.some(q => q.kind !== 'win' && (q.a === 'out' || q.b === 'out') && q.box.distanceToPoint(camera.position) < 0.9);
    eyeWhere = perf.frames && inDoor ? 'half' : where;
    ctx.room = r ?? null;
    aimed = mode === 'walk' && !ctx.working?.() ? life.target(camera) : null; if (walker.seated && aimed?.seat) aimed = null;      // (no hopping from seat to seat)
    const hint = ctx.hint?.();                                     // a game in progress says what to do (chess.js)
    const text = hint ? hint : aimed ? aimed.label() : walker.seated && !ctx.working?.() ? 'stand up' : '';
    if (text !== shown) { shown = text; $('prompt').innerHTML = text ? (hint ? text : `<b>E</b>${text}`) : ''; $('prompt').classList.toggle('on', !!text); }
  } else orbit.update(dt);
  // Eyes adjust: rooms are far dimmer than the garden, and night dimmer still (lighting.js).
  exposure.update(renderer, mode !== 'orbit' ? eyeWhere : where, day, dt, Q.has('view'), mode === 'walk' && eyeWhere === 'in' && ctx.room?.name === 'The Tree Room' ? TREE_EYE : null);
  lampPool.update(camera.position, Q.has('view') ? 1 : dt, t);
  winGlow.update(day.night, where === 'out', 1 - THREE.MathUtils.smoothstep(day.light, 0.42, 0.97));      // third: how far the lamps are on (as lighting.js lampOn)
  vignette.set(day.night);
  halos.update(t);
  shade?.update(1 - THREE.MathUtils.smoothstep(day.light, 0.42, 0.97), dt);      // as lighting.js lampOn
  life.update(t, dt);
  sound.update(dt, { where, light: day.light, walking: mode === 'walk', room: ctx.room, pos: camera.position });
  sky.update(dt, t, camera);
  // The first frame: every shader the place needs is compiled now, behind the welcome, rather than
  // one by one as rooms are first seen
  if (!perf.frames && !cullOff) { mark('loop'); cullScene(true); renderer.compile(scene, camera); warmer.settle(); mark('compiled'); }
  cullScene();
  meter.draw(); draw(); meter.end();
  if (mode === 'walk') warmer.update(dt);      // (the opening view was made ready whole: engine/ready.js)
  perf.frames++; perf.lastCalls = renderer.info.render.calls; perf.lastTris = renderer.info.render.triangles;
  if (perf.firstFrameMs === undefined) { perf.firstFrameMs = Math.round(performance.now()); }
  if (Q.has('stages') && perf.frames === 3) console.log('STAGES', JSON.stringify(STAGE), 'first frame', perf.firstFrameMs, 'calls', renderer.info.render.calls, 'tris', renderer.info.render.triangles, 'tex', renderer.info.memory.textures, 'geo', renderer.info.memory.geometries, 'programs', renderer.info.programs.length);

  const fps = sharp.frame(raw); if (fps && fpsBox) fpsBox.textContent = sharp.text(fps, meter, perf);
};

// ---- Measuring (perf.js): ?statsdump visits the test viewpoints and writes the numbers into the page
let loading = 0;
THREE.DefaultLoadingManager.onStart = () => { loading++; stage.loading(); };
THREE.DefaultLoadingManager.onProgress = (url, done, total) => { loading = total - done; };
const perf = { quality: QUALITY.name, gpu: QUALITY.gpu, stages: STAGE, visTime: () => vis.visMs(), resetVisTime: () => vis.resetMs(), vis, frames: 0, items, renderer, scene, camera, setView, setHour: h => setHour(h), pending: () => loading + life.pending() };
window.__house = perf; perf.post = post; perf.light = { HL, lampPool, sun, exposure, roomLight }; perf.campus = house; perf.walker = walker; perf.groundAt = groundAt; perf.life = life; perf.loading = () => loading; perf.colliders = builder.colliders; perf.surfaces = surfaces;      // for looking at one light at a time (tools/evaljs.sh)
// Which lamps the pool would light at each test viewpoint, for checking its choices (?statsdump's eval=)
perf.lampChoice = (names = Object.keys(VIEWS), h) => { if (h !== undefined) setHour(h); const out = {}; for (const n of names) { setView(VIEWS[n]); camera.updateMatrixWorld(); vis.update(camera); out[n] = (vis.state.here.join('+') || 'out').replace(/r:/g, '') + ' -> ' + lampPool.choose(camera.position, QUALITY.lamps).map(lampPool.describe).join(', '); } return out; };
// Walking by program, for tests (engine/tools/drive.py, engine/tools/walk.js): the real walker, with its collisions, stairs
// and the lie of the land, turned toward a point and walked until it is there (or stops getting nearer).
//   await __house.walkTo(x, z, { run, near, timeout })  ->  { x, y, z, arrived, place }      __house.use() presses E
perf.use = () => use();
perf.walkTo = (x, z, o = {}) => new Promise(done => {
  if (mode !== 'walk') walk(false);
  const t0 = performance.now(), near = o.near ?? 1, key = o.run ? 'ShiftLeft' : null; let best = Infinity, stuck = 0;
  walker.keys.add('KeyW'); if (key) walker.keys.add(key);
  const tick = () => {
    const dx = x - walker.pos.x, dz = z - walker.pos.z, d = Math.hypot(dx, dz);
    walker.yaw = Math.atan2(-dx, -dz); walker.pitch = o.pitch ?? 0;
    if (d < best - 0.02) { best = d; stuck = 0; } else stuck++;
    if (d < near || stuck > 90 || performance.now() - t0 > (o.timeout ?? 60000)) {
      walker.keys.delete('KeyW'); if (key) walker.keys.delete(key);
      return done({ x: +walker.pos.x.toFixed(2), y: +walker.pos.y.toFixed(2), z: +walker.pos.z.toFixed(2), arrived: d < near, place: $('room').textContent });
    }
    requestAnimationFrame(tick);
  };
  tick();
});
if (Q.has('statsdump')) statsDump(perf, Q.get('statsdump') || null, (Q.get('hours') ?? '13,22').split(',').map(Number));

if (Q.has('view') || Q.has('at') || Q.has('shot')) { renderer.domElement.style.transition = 'none'; document.body.classList.add('ready'); }
if (Q.has('shot')) document.body.classList.add('shot');      // ?shot: the view from above with no invitation over it (test pictures)
window.house = { ctx, setHour: h => { setHour(h); ctx.hourMoved = true; }, get hour() { return hour; } };
ctx.hourMoved = Q.has('time'); ctx.hourNow = () => hour;      // (for the airship, one day: so the sky is the same at both ends)
// ?keys=KeyE:2000,KeyF:4500 presses keys at those milliseconds after start-up (test shots of things that need a key;
// Run20:5000 runs the place's life on by 20 seconds at once: the headless renderer draws only a few frames)
let testT = 1000;
if (Q.has('keys')) for (const k of Q.get('keys').split(',')) { const [code, ms] = k.split(':'); setTimeout(() => /^Run/.test(code) ? (() => { for (let i = 0; i < Number(code.slice(3)) * 20; i++) { testT += 0.05; life.update(testT, 0.05); } draw(); })() : dispatchEvent(new KeyboardEvent('keydown', { code, key: code.replace(/^(Key|Digit)/, '').toLowerCase(), bubbles: true })), Number(ms)); setTimeout(() => console.log('KEY', code, 'frames', perf.frames, 'mode', mode, 'aimed', aimed?.label?.()), Number(ms) + 300); }
// The quality choice for the settings card (quality.js); changing it reloads the page
window.house.quality = { options: QUALITY_OPTIONS, get: () => storedChoice() ?? 'auto', set: v => { chooseTier(v); location.reload(); }, get current() { return QUALITY.name; } };

// Everything the first minute needs, made ready behind the threshold (engine/ready.js): the view down the stair, and the rooms below it.
await openPlace({ stage, renderer, scene, camera, warmer, life, rooms, sharp, cull: cullScene, loop, perf, sun, mark, cullOff, staged: STREAM,
  from: mode !== 'orbit' ? { x: walker.pos.x, y: walker.pos.y, z: walker.pos.z, yaw: walker.yaw } : spawn, eye: eyeHeight(), fov: WALK_FOV, walking: () => mode === 'walk', ui: () => import('./ui.js'),
  light: () => { life.update(0.001, 0.001); lampPool.update(camera.position, 1, 0); exposure.update(renderer, mode === 'orbit' ? 'out' : 'in', day, 1, true); } });
