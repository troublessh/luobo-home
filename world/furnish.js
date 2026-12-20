// Furniture for the villa: dense, tidy, lived-in groups per room —
// study desk with monitors and a server rack, living-room sofa and
// TV wall, gym with the pets' corner in the living room, terrace loungers
// and the tiled pool interior. Night lighting is baked per room so
// the glass facade glows after dark.
import * as THREE from 'three';
import { BoxBatch } from '@engine/world/blocks.js';
import { POOL, POOL_LAMPS, MAILBOX, PORTAL, LOFT, STAIRS, GARAGE, COURT, COFFEE } from './layout.js';

const L = {
  wood: { tex: 'wood_panel' },
  floor: { tex: 'wood_floor' },
  walnut: { tex: 'walnut' },
  maple: { tex: 'maple' },
  plaster: { tex: 'plaster' },
  black: { tex: 'black_metal' },
  steel: { tex: 'steel' },
  chrome: { tex: 'chrome', metal: true },
  velvet: { tex: 'velvet' },
  linen: { tex: 'linen' },
  leather: { tex: 'leather' },
  books: { tex: 'bookshelf' },
  hedge: { tex: 'hedge' },
  stone: { tex: 'travertine' },
  poolTile: { tex: 'pool_tile' },
  poolDeep: { tex: 'pool_deep' },
  screen: { tex: 'screen', emissive: 0.85 },
  paint: (tint) => ({ tex: 'paint', tint }),
  light: (tint, emissive = 1) => ({ tex: 'paint', tint, emissive }),
};

export function furnish({ layer }) {
  const B = new BoxBatch(layer), roof = new BoxBatch(layer);
  const batches = { static: B, roof, wallN: new BoxBatch(layer), wallS: new BoxBatch(layer), wallE: new BoxBatch(layer), wallW: new BoxBatch(layer) };
  const obstacles = [], lights = [], lighting = [], hotspots = [], planes = [], surfaces = {};
  const bake = (id, x, y, z, power, radius, direction = null) => lighting.push({ id, position: [x, y, z], power, radius, direction });
  const foot = (x, z, w, d, level = 0) => obstacles.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, level });
  const hot = (id, x, y, z, w, h, d) => hotspots.push({ id, box: new THREE.Box3(new THREE.Vector3(x - w / 2, y, z - d / 2), new THREE.Vector3(x + w / 2, y + h, z + d / 2)) });

  // Realtime lights support moving characters and pets; the
  // architectural light is baked.
  for (const [x, z, power] of [[-7.5, -6, 55], [0, -6, 60], [7.5, -6, 50], [0, 11, 35]]) {
    const light = new THREE.PointLight(0xffe6c4, 0, 26, 2);
    light.position.set(x, 4.6, z); light.userData = { base: power, day: 0.15, priority: 1 }; lights.push(light);
  }

  const pendant = (x, z, id) => {
    B.box(x, 4.55, z, 0.05, 3.45, 0.05, L.black); // rod up to the slim roof at y=8
    B.box(x, 4.25, z, 0.55, 0.3, 0.55, L.black);
    B.box(x, 4.12, z, 0.42, 0.13, 0.42, L.light(0xffdfae, 1.3));
    bake(id, x, 3.9, z, 2.6, 11, [0, -1, 0]);
  };
  const plant = (x, z, s = 1) => {
    B.box(x, 0, z, 0.55 * s, 0.5 * s, 0.55 * s, L.paint(0xb8b0a2));
    B.box(x, 0.5 * s, z, 0.12, 0.7 * s, 0.12, L.walnut);
    B.box(x, 1.1 * s, z, 0.85 * s, 0.8 * s, 0.85 * s, L.hedge);
    B.box(x + 0.2 * s, 1.75 * s, z - 0.15 * s, 0.55 * s, 0.55 * s, 0.55 * s, L.hedge);
    foot(x, z, 0.7 * s, 0.7 * s);
  };
  const floorLamp = (x, z, id) => {
    B.box(x, 0, z, 0.4, 0.06, 0.4, L.black);
    B.box(x, 0.06, z, 0.07, 1.5, 0.07, L.black);
    B.box(x, 1.56, z, 0.45, 0.4, 0.45, L.light(0xffe9c4, 1.1));
    foot(x, z, 0.45, 0.45);
    bake(id, x, 1.8, z, 1.4, 7, [0, -1, 0]);
  };
  const rug = (x, z, w, d, tint) => B.box(x, 0, z, w, 0.03, d, L.paint(tint));

  // Open glass front doors, swung back against the piers.
  for (const x of [-1.45, 1.45]) batches.wallS.box(x, 0, 2.35, 0.85, 3, 0.08, { tex: 'glass' });
  batches.wallS.box(0, 2.95, 2.1, 2.3, 0.12, 0.18, L.black);
  // The west door (to the covered walk), leaves swung back the same way.
  for (const z of [-6.45, -3.55]) batches.wallW.box(-11.65, 0, z, 0.08, 3, 0.85, { tex: 'glass' });
  batches.wallW.box(-10.9, 2.95, -5, 0.18, 0.12, 2.3, L.black);

  // Slim black pillars — the only ones in the glass. Interior
  // partitions (centres x = -3.5 / 4.5) keep just two 0.18 m
  // floor-to-ceiling door-jamb pillars each; everything else is
  // glass. The south facade gets four matching slim pillars where
  // the partitions and front door meet it.
  for (const px of [-3.5, 4.5]) {
    for (const z of [-1.09, 1.09]) B.box(px, 0, z, 0.18, 8, 0.18, L.black);
  }
  for (const x of [-3.5, -1.09, 1.09, 4.5]) {
    batches.wallS.box(x, 0, 2.5, 0.18, 7, 0.18, L.black);
  }
  // Matching slim pillars on the north and side walls, where the
  // old 1 m voxel columns used to stand.
  for (const x of [-9.5, -4.5, -2.5, 3.5, 5.5, 9.5]) {
    batches.wallN.box(x, 0, -12.15, 0.18, 7, 0.18, L.black);
  }
  for (const z of [-8.5, -1.5]) {
    batches.wallW.box(-11.15, 0, z, 0.18, 7, 0.18, L.black);
    batches.wallE.box(10.85, 0, z, 0.18, 7, 0.18, L.black);
  }

  // ---------- Study (west): projects desk + notes corner ----------
  rug(-7.5, -6.8, 4.6, 5.2, 0x9db3a8);
  // Desk along the north wall with dual monitors and a laptop.
  B.box(-7.5, 0.74, -10.9, 3.6, 0.09, 1.05, L.walnut);
  for (const x of [-9.15, -5.85]) B.box(x, 0, -10.9, 0.1, 0.74, 0.95, L.black);
  foot(-7.5, -10.9, 3.7, 1.15);
  for (const x of [-8.3, -6.7]) {
    B.box(x, 0.83, -11.15, 0.5, 0.06, 0.3, L.black);
    B.box(x, 0.89, -11.2, 0.08, 0.35, 0.08, L.black);
    B.box(x, 1.05, -11.22, 1.35, 0.82, 0.06, L.black);
    B.box(x, 1.1, -11.18, 1.24, 0.72, 0.03, L.screen);
  }
  B.box(-7.5, 0.83, -10.75, 0.85, 0.04, 0.32, L.black); // keyboard
  B.box(-5.95, 0.83, -10.8, 0.62, 0.04, 0.44, L.steel); // laptop
  B.box(-5.95, 0.87, -11.0, 0.62, 0.42, 0.03, L.screen);
  B.box(-9.0, 0.83, -10.75, 0.16, 0.22, 0.16, L.paint(0xc0392b)); // mug
  // Office chair.
  B.box(-7.5, 0.45, -9.75, 0.62, 0.1, 0.58, L.leather);
  B.box(-7.5, 0.55, -9.42, 0.62, 0.75, 0.1, L.leather);
  B.box(-7.5, 0, -9.75, 0.1, 0.45, 0.1, L.chrome);
  foot(-7.5, -9.7, 0.75, 0.8);
  // Bookshelves down the west wall (the notes corner) and north-west.
  // Three units, spaced out — the middle gap is the west door.
  for (const z of [-7.2, -3.6, -1.4]) {
    B.box(-10.62, 0, z, 0.55, 2.5, 1.65, L.books);
    foot(-10.62, z, 0.65, 1.75);
  }
  B.box(-10.3, 0, -11.4, 1.3, 2.5, 0.55, L.books); foot(-10.3, -11.4, 1.4, 0.65);
  // Reading chair + side table facing the shelves.
  B.box(-9.15, 0.18, -2.6, 0.85, 0.5, 0.85, L.velvet);
  B.box(-8.68, 0.18, -2.6, 0.18, 0.85, 0.85, L.velvet);
  foot(-9.1, -2.6, 1.0, 0.95);
  B.box(-9.15, 0, -1.45, 0.5, 0.55, 0.5, L.walnut); foot(-9.15, -1.45, 0.55, 0.55);
  B.box(-9.15, 0.55, -1.45, 0.34, 0.07, 0.26, L.paint(0x2e6f8e));
  // Server rack against the partition: black cabinet, status lights.
  B.box(-4.85, 0, -8.2, 0.75, 2.3, 1.7, L.black); foot(-4.85, -8.2, 0.85, 1.8);
  for (let i = 0; i < 6; i++) {
    B.box(-5.24, 0.35 + i * 0.32, -8.2, 0.03, 0.2, 1.45, L.steel);
    B.box(-5.26, 0.42 + i * 0.32, -8.75, 0.03, 0.06, 0.06, L.light(i % 2 ? 0x7dff9a : 0xffc46b, 1.4));
    B.box(-5.26, 0.42 + i * 0.32, -7.65, 0.03, 0.06, 0.06, L.light(0x8fd3ff, 1.4));
  }
  plant(-10.2, 1.2, 1.1);
  floorLamp(-5.3, -11.2, 'study-lamp');
  pendant(-7.5, -6, 'study-pendant');
  bake('study', -7.5, 3.2, -8, 2.2, 11, [0, -1, 0]);
  hot('works', -7.5, 0, -9.5, 4, 2, 3);
  hot('blog', -9.8, 0, -4.3, 2, 2.5, 7.6);

  // ---------- Living room (centre): about ----------
  rug(0, -6.6, 5.2, 4.6, 0xd8cfc0);
  // Wood-slat TV wall on the north side.
  for (let x = -2.7; x <= 2.7; x += 0.45) B.box(x, 0, -11.82, 0.3, 4.2, 0.1, L.wood);
  B.box(0, 1.15, -11.68, 3.4, 1.95, 0.1, L.black);
  B.box(0, 1.22, -11.62, 3.26, 1.81, 0.04, L.screen);
  B.box(0, 0, -11.25, 4.2, 0.5, 0.55, L.walnut); foot(0, -11.25, 4.3, 0.65);
  B.box(-1.7, 0.5, -11.25, 0.5, 0.35, 0.4, L.books);
  B.box(1.75, 0.5, -11.25, 0.34, 0.5, 0.34, L.paint(0x8a9a5b));
  // Sofa facing the TV, coffee table, armchairs.
  B.box(0, 0.22, -5.4, 3.7, 0.5, 1.1, L.velvet);
  B.box(0, 0.22, -4.78, 3.7, 0.85, 0.24, L.velvet);
  for (const x of [-1.95, 1.95]) B.box(x, 0.22, -5.4, 0.3, 0.72, 1.1, L.velvet);
  for (const x of [-0.92, 0.92]) B.box(x, 0.72, -5.35, 1.65, 0.16, 0.95, L.paint(0xe6ddcb));
  foot(0, -5.35, 4.25, 1.35);
  B.box(0, 0.38, -7.25, 1.9, 0.08, 0.95, L.walnut);
  for (const x of [-0.85, 0.85]) B.box(x, 0, -7.25, 0.09, 0.38, 0.85, L.black);
  foot(0, -7.25, 2.0, 1.05);
  B.box(-0.4, 0.46, -7.25, 0.5, 0.07, 0.36, L.paint(0xc0392b));
  B.box(0.45, 0.46, -7.2, 0.18, 0.24, 0.18, L.paint(0x2e6f8e));
  for (const x of [-3.05, 3.05]) {
    B.box(x, 0.2, -6.9, 0.95, 0.5, 0.95, L.leather);
    B.box(x, 0.2, -6.35, 0.95, 0.85, 0.2, L.leather);
    foot(x, -6.85, 1.05, 1.1);
  }
  // Dining corner north-east, plant south-west.
  B.box(2.75, 0.72, -9.9, 1.7, 0.08, 1.1, L.maple);
  for (const [x, z] of [[2.05, -10.3], [3.45, -10.3], [2.05, -9.5], [3.45, -9.5]]) B.box(x, 0, z, 0.09, 0.72, 0.09, L.black);
  foot(2.75, -9.9, 1.85, 1.25);
  for (const z of [-10.95, -8.85]) {
    B.box(2.75, 0.45, z, 0.55, 0.08, 0.5, L.maple);
    foot(2.75, z, 0.65, 0.6);
  }
  plant(-3.35, -3.6, 1.15);
  plant(-3.2, -11.1, 1.25);
  floorLamp(3.35, -4.6, 'living-lamp');
  pendant(0, -6, 'living-pendant');
  bake('living', 0, 3.2, -7, 2.4, 12, [0, -1, 0]);
  hot('about', 0, 0, -6.5, 5, 2, 5);

  // ---------- Pets' corner (living room, by the south glass) ----------
  // Cat tree, the three pet beds and food bowls moved here when the
  // east room became the gym.
  B.box(-2.9, 0, 0.9, 0.85, 0.14, 0.85, L.paint(0xcbb59a));
  B.box(-2.9, 0.14, 0.9, 0.2, 1.25, 0.2, L.paint(0xb39b78));
  B.box(-2.9, 1.39, 0.9, 0.8, 0.14, 0.8, L.paint(0xcbb59a));
  B.box(-3.15, 0.75, 1.15, 0.55, 0.12, 0.55, L.paint(0xcbb59a));
  foot(-2.9, 0.9, 0.95, 0.95);
  const petBed = (x, z, tint) => {
    B.box(x, 0, z, 0.95, 0.2, 0.8, L.paint(tint));
    B.box(x, 0.2, z, 0.72, 0.12, 0.58, L.linen);
    foot(x, z, 1.0, 0.85);
  };
  // Beds flank the front-door axis so the entrance stays clear.
  petBed(-1.7, 1.25, 0x8a9a5b);  // 十一
  petBed(1.7, 1.25, 0x7d8aa0);   // 和和
  petBed(3.0, 1.25, 0xc08a5a);   // 蛋卷
  for (const x of [2.0, 2.5, 3.0]) {
    B.box(x, 0, 0.55, 0.42, 0.16, 0.42, L.steel);
    foot(x, 0.55, 0.5, 0.5);
  }

  // ---------- Gym (east, downstairs) ----------
  // Dark rubber mat floor over most of the room.
  rug(7.6, -5.8, 5.8, 10.6, 0x4a5058);
  // Mirror wall on the north side, black-framed chrome panels.
  for (const x of [6.1, 7.6, 9.1]) {
    B.box(x, 0.35, -11.86, 1.42, 2.9, 0.08, L.black);
    B.box(x, 0.42, -11.8, 1.3, 2.76, 0.04, L.chrome);
  }
  // Treadmill facing the mirror: belt, side rails, console + screen.
  B.box(6.0, 0.12, -8.6, 0.95, 0.22, 2.5, L.black);
  B.box(6.0, 0.34, -8.45, 0.68, 0.05, 2.1, L.paint(0x2b2e33));
  for (const dx of [-0.52, 0.52]) {
    B.box(6.0 + dx, 0.3, -9.75, 0.09, 1.05, 0.09, L.black);
    B.box(6.0 + dx, 1.28, -9.35, 0.07, 0.07, 0.85, L.black);
  }
  B.box(6.0, 1.32, -9.82, 1.05, 0.34, 0.12, L.black);
  B.box(6.0, 1.38, -9.74, 0.82, 0.22, 0.04, L.screen);
  foot(6.0, -8.6, 1.25, 2.7);
  // Weight bench + barbell rack facing the mirror.
  B.box(8.7, 0.42, -6.2, 0.42, 0.14, 1.9, L.leather);
  for (const z of [-6.95, -5.45]) B.box(8.7, 0, z, 0.7, 0.42, 0.12, L.black);
  for (const dx of [-0.55, 0.55]) B.box(8.7 + dx, 0, -7.35, 0.1, 1.45, 0.1, L.black);
  B.box(8.7, 1.42, -7.35, 2.3, 0.09, 0.09, L.chrome); // bar
  for (const dx of [-0.92, -0.78, 0.78, 0.92]) {
    B.box(8.7 + dx, 1.02, -7.35, 0.11, 0.88, 0.88, L.paint(0x23262a)); // plates
  }
  foot(8.7, -6.5, 2.4, 2.6);
  // Dumbbell rack along the glass partition, two tiers.
  for (const y of [0.32, 0.78]) B.box(5.05, y, -3.4, 0.5, 0.08, 3.4, L.black);
  for (const z of [-5.0, -1.8]) B.box(5.05, 0, z, 0.5, 0.86, 0.1, L.black);
  for (let i = 0; i < 5; i++) {
    const z = -4.75 + i * 0.68;
    for (const y of [0.52, 0.98]) {
      B.box(5.05, y, z, 0.34, 0.09, 0.09, L.chrome);
      for (const dx of [-0.2, 0.2]) B.box(5.05 + dx, y - 0.11, z, 0.12, 0.3, 0.3, L.paint(0x23262a));
    }
  }
  foot(5.05, -3.4, 0.7, 3.6);
  // Exercise mat + kettlebell + foam roller.
  B.box(8.9, 0.03, -2.6, 1.5, 0.05, 2.6, L.paint(0x3e7d8c));
  B.box(9.75, 0, -1.55, 0.34, 0.4, 0.34, L.paint(0xc0392b));
  B.box(9.75, 0.4, -1.55, 0.3, 0.1, 0.08, L.black);
  B.box(8.05, 0.02, -1.45, 0.24, 0.24, 0.9, L.paint(0xe08a3c));
  foot(8.9, -2.6, 1.7, 2.8);
  // Exercise bike by the south glass, facing the pool.
  B.box(9.9, 0.08, 0.55, 0.55, 0.12, 1.35, L.black);
  B.box(9.9, 0.2, 0.95, 0.16, 0.75, 0.16, L.black);
  B.box(9.9, 0.95, 0.9, 0.5, 0.12, 0.55, L.leather); // saddle
  B.box(9.9, 0.2, 0.05, 0.14, 0.95, 0.14, L.black);
  B.box(9.9, 1.12, 0.02, 0.62, 0.08, 0.1, L.black); // handlebar
  B.box(9.9, 1.22, 0.1, 0.5, 0.32, 0.06, L.screen);
  B.box(9.9, 0.28, 0.5, 0.42, 0.42, 0.42, L.steel); // flywheel
  foot(9.9, 0.55, 0.75, 1.55);
  // Towel + water corner by the door.
  B.box(5.35, 0.45, 1.15, 1.15, 0.09, 0.5, L.wood);
  for (const dx of [-0.48, 0.48]) B.box(5.35 + dx, 0, 1.15, 0.09, 0.45, 0.42, L.black);
  B.box(5.05, 0.54, 1.15, 0.55, 0.16, 0.4, L.linen); // folded towels
  B.box(5.05, 0.7, 1.15, 0.48, 0.13, 0.36, L.paint(0xa8bfd0));
  for (const dx of [0.32, 0.52]) {
    B.box(5.35 + dx, 0.54, 1.15, 0.13, 0.34, 0.13, L.paint(0x7fd4de)); // bottles
    B.box(5.35 + dx, 0.88, 1.15, 0.07, 0.08, 0.07, L.black);
  }
  foot(5.35, 1.15, 1.3, 0.65);
  plant(10.35, -11.1, 1.0);
  pendant(7.6, -6.2, 'gym-pendant');
  bake('gym', 7.6, 3.2, -7, 2.2, 11, [0, -1, 0]);
  hot('gym', 7.6, 0, -6.5, 5, 2, 6);

  // ---------- Terrace, pool and lawn ----------
  // Tiled pool interior at the true bed level, lane lines, lamps.
  B.box(0, POOL.bed - 0.15, (POOL.z0 + POOL.z1) / 2, POOL.x1 - POOL.x0, 0.15, POOL.z1 - POOL.z0, L.poolDeep);
  for (const x of [-4, 0, 4]) B.box(x, POOL.bed, (POOL.z0 + POOL.z1) / 2, 0.28, 0.02, POOL.z1 - POOL.z0 - 0.6, L.poolTile);
  const wallH = -0.12 - (POOL.bed - 0.15);
  B.box(0, POOL.bed - 0.15, POOL.z0 + 0.07, POOL.x1 - POOL.x0, wallH, 0.14, L.poolTile);
  B.box(0, POOL.bed - 0.15, POOL.z1 - 0.07, POOL.x1 - POOL.x0, wallH, 0.14, L.poolTile);
  B.box(POOL.x0 + 0.07, POOL.bed - 0.15, (POOL.z0 + POOL.z1) / 2, 0.14, wallH, POOL.z1 - POOL.z0, L.poolTile);
  B.box(POOL.x1 - 0.07, POOL.bed - 0.15, (POOL.z0 + POOL.z1) / 2, 0.14, wallH, POOL.z1 - POOL.z0, L.poolTile);
  for (const x of POOL_LAMPS.xs) B.box(x, POOL_LAMPS.y - 0.14, POOL.z0 + 0.16, 0.42, 0.28, 0.05, L.light(0xbfeaff, 1.5));
  // Chrome ladder on the north wall, on the entrance axis.
  for (const x of [-0.55, 0.55]) {
    B.box(x, POOL.bed, POOL.z0 + 0.32, 0.07, 0.55 - POOL.bed, 0.07, L.chrome);
    B.box(x, 0.48, POOL.z0 - 0.18, 0.07, 0.07, 0.55, L.chrome);
  }
  for (let i = 0; i < 4; i++) B.box(0, POOL.bed + 0.35 + i * 0.42, POOL.z0 + 0.32, 1.1, 0.06, 0.18, L.chrome);
  bake('pool', 0, 1.6, 11.5, 2.0, 13, [0, -1, 0]);
  hot('pool', 0, -1, 11.5, 16, 2, 7);

  // Loungers and umbrellas on the side decks, clear of the dog's
  // patrol anchors at (±10, 11.5).
  const lounger = (x, z) => {
    B.box(x, 0.18, z, 0.85, 0.14, 2.1, L.linen);
    B.box(x, 0.32, z - 0.95, 0.85, 0.55, 0.35, L.linen);
    for (const dz of [-0.9, 0.9]) B.box(x, 0, z + dz, 0.75, 0.18, 0.12, L.wood);
    foot(x, z, 0.95, 2.3);
  };
  const umbrella = (x, z) => {
    B.box(x, 0, z, 0.09, 2.5, 0.09, L.black);
    B.box(x, 2.5, z, 2.5, 0.14, 2.5, L.paint(0xf2ead8));
    B.box(x, 2.64, z, 1.7, 0.12, 1.7, L.paint(0xe8dcc2));
    foot(x, z, 0.35, 0.35);
  };
  lounger(-10.5, 5.6); lounger(-10.5, 16.6);
  lounger(10.5, 5.6); lounger(10.5, 16.6);
  umbrella(-10.5, 8.2); umbrella(10.5, 14.6);
  // Outdoor sofa west of the door, dining set east.
  B.box(-8.2, 0.2, 4.4, 3.2, 0.5, 1.05, L.paint(0xd9d2c2));
  B.box(-8.2, 0.2, 3.82, 3.2, 0.85, 0.22, L.paint(0xd9d2c2));
  foot(-8.2, 4.4, 3.35, 1.25);
  B.box(-8.2, 0.34, 5.9, 1.7, 0.08, 0.85, L.wood); foot(-8.2, 5.9, 1.8, 0.95);
  B.box(8.2, 0.72, 4.6, 2.2, 0.08, 1.15, L.wood);
  for (const [x, z] of [[7.3, 4.15], [9.1, 4.15], [7.3, 5.05], [9.1, 5.05]]) B.box(x, 0, z, 0.09, 0.72, 0.09, L.black);
  foot(8.2, 4.6, 2.35, 1.3);
  for (const x of [7.6, 8.8]) {
    B.box(x, 0.45, 3.55, 0.55, 0.08, 0.5, L.wood); foot(x, 3.55, 0.65, 0.6);
    B.box(x, 0.45, 5.65, 0.55, 0.08, 0.5, L.wood); foot(x, 5.65, 0.65, 0.6);
  }
  // Planters and lamps, symmetric about the entrance axis.
  for (const [x, z] of [[-11.4, 3.2], [11.4, 3.2], [-11.4, 17.2], [11.4, 17.2]]) plant(x, z, 1.15);
  const yardLamp = (x, z) => {
    B.box(x, 0, z, 0.14, 2.3, 0.14, L.black);
    B.box(x, 2.3, z, 0.42, 0.36, 0.42, L.light(0xffe4ba, 1.25));
    foot(x, z, 0.3, 0.3);
    bake(`yard-lamp-${x}-${z}`, x, 2.55, z, 1.25, 8, [0, -1, 0]);
  };
  yardLamp(-3.2, 18.4); yardLamp(3.2, 18.4);
  yardLamp(-3.2, 23.6); yardLamp(3.2, 23.6);
  yardLamp(-11.4, 11.5); yardLamp(11.4, 11.5);
  bake('terrace', 0, 3.4, 5, 2.2, 13, [0, -1, 0]);
  hot('contact', 0, 0, 2.6, 3, 2.5, 1.2);
  hot('mailbox', MAILBOX.x, 0, MAILBOX.z, 2, 2, 1.2);
  hot('portal', PORTAL.x, 0, PORTAL.z, 2.4, 2.8, 1.2);

  // ---------- Second layer: loft, stair, slim roof ----------
  // Designed gabled roof: two slim charcoal standing-seam planes
  // (15 deg) over a warm wood soffit, deep overhangs, exposed rafter
  // tails, flush skylights and solar panels on the south slope,
  // glass gable triangles with slim black mullions, a black ridge
  // cap, gutters with corner downspouts, and a warm light strip
  // under the south eave. Ridge y = 10.35 at z = -5, eaves y = 8.05.
  {
    const ridgeY = 10.35, eaveY = 8.05, ridgeZ = -5, run = 8.6;
    const rise = ridgeY - eaveY, ang = Math.atan2(rise, run);
    const slopeLen = Math.hypot(run, rise), roofW = 24.8;
    const slopeY = z => ridgeY - Math.abs(z - ridgeZ) * (rise / run);
    // A box lying in a roof plane: centre (x, z) on the slope line,
    // lifted `lift` along the plane normal, rotated to the pitch.
    const inPlane = (sign, x, z, w, h, d, look, lift = 0) => {
      const ny = Math.cos(ang) * lift, nz = sign * Math.sin(ang) * lift;
      roof.box(x, slopeY(z) + ny - h / 2, z + nz, w, h, d, look, { rx: sign * ang });
    };
    for (const sign of [1, -1]) {
      const cz = ridgeZ + sign * run / 2, cy = (ridgeY + eaveY) / 2;
      // Main plane: standing-seam charcoal top, wood soffit below,
      // black metal edge — slim, not a slab.
      roof.box(0, cy - 0.09, cz, roofW, 0.18, slopeLen + 0.3,
        { top: 'roof', bottom: 'wood_panel', side: 'black_metal' }, { rx: sign * ang });
      // Standing-seam ribs catching the light.
      for (let x = -11.4; x <= 11.5; x += 1.9)
        inPlane(sign, x, cz, 0.07, 0.05, slopeLen - 0.2, L.steel, 0.11);
      // Exposed wood rafter tails under the overhang.
      for (let x = -11.4; x <= 11.5; x += 1.9)
        inPlane(sign, x, ridgeZ + sign * (run - 0.85), 0.15, 0.17, 2.1, L.walnut, -0.17);
      // Slim black fascia + gutter at the eave.
      inPlane(sign, 0, ridgeZ + sign * (run + 0.12), roofW, 0.3, 0.1, L.black, -0.04);
      roof.box(0, eaveY - 0.34, ridgeZ + sign * (run + 0.34), roofW, 0.15, 0.24, L.steel);
      // Corner downspouts.
      for (const x of [-11.9, 11.9])
        roof.box(x, 0, ridgeZ + sign * (run + 0.34), 0.13, eaveY - 0.3, 0.13, L.black);
    }
    // Warm wood bargeboards along both gable edges.
    for (const sign of [1, -1])
      for (const x of [-roofW / 2 - 0.03, roofW / 2 + 0.03])
        inPlane(sign, x, ridgeZ + sign * run / 2, 0.12, 0.34, slopeLen + 0.35, L.walnut, -0.05);
    // Ridge cap with a warm wood shadow line under it.
    roof.box(0, ridgeY + 0.03, ridgeZ, roofW + 0.1, 0.15, 0.55, L.black);
    roof.box(0, ridgeY - 0.13, ridgeZ, roofW - 0.4, 0.12, 0.3, L.walnut);
    // Flush skylights high on both slopes, black-framed.
    for (const [sign, z] of [[1, -3.3], [-1, -6.7]])
      for (const x of [-6.2, 0, 6.2]) {
        inPlane(sign, x, z, 3.7, 0.07, 1.7, L.black, 0.12);
        inPlane(sign, x, z, 3.45, 0.09, 1.45, { tex: 'glass', glass: true }, 0.13);
      }
    // Solar panels flush on the lower south slope.
    for (const x of [-6.5, -3.5, 3.5, 6.5]) {
      inPlane(1, x, 1.15, 2.85, 0.07, 3.3, L.black, 0.12);
      inPlane(1, x, 1.15, 2.7, 0.1, 3.15, { tex: 'solar' }, 0.13);
    }
    // Slim black flue near the east end of the ridge, with a cap.
    roof.box(9.6, 9.4, -6.4, 0.55, 1.9, 0.55, L.black);
    roof.box(9.6, 11.3, -6.4, 0.85, 0.12, 0.85, L.steel);
    // Glass gable triangles east and west, slim black mullions.
    for (const gx of [-11.55, 11.55]) {
      for (let z = -12.4; z <= 2.5; z += 0.95) {
        const top = slopeY(z) - 0.12, h = top - 8.0;
        if (h < 0.12) continue;
        roof.box(gx, 8.0, z, 0.08, h, 0.9, { tex: 'glass', glass: true });
      }
      for (let z = -11.9; z <= 2.5; z += 1.9) {
        const h = slopeY(z) - 8.05;
        if (h < 0.2) continue;
        roof.box(gx, 8.0, z, 0.13, h, 0.13, L.black);
      }
    }
    // Warm light strip under the south eave + baked glow.
    roof.box(0, 7.78, 3.05, 22.5, 0.07, 0.12, L.light(0xffdfae, 1.35));
    bake('eave-south', 0, 7.5, 4.2, 2.4, 13, [0, -1, 0.35]);
    bake('eave-north', 0, 7.5, -14.2, 1.6, 11, [0, -1, -0.35]);
  }
  // Mid-height beam line across the south glass, marking the layer.
  batches.wallS.box(0, 3.92, 2.28, 22.4, 0.16, 0.14, L.black);
  // Stair along the study partition, rising north to the loft.
  const stairW = STAIRS.x1 - STAIRS.x0, stairCx = (STAIRS.x0 + STAIRS.x1) / 2;
  for (let i = 0; i < 12; i++) {
    const z = STAIRS.z1 - (i + 0.5) * 0.5, y = (i + 1) * (LOFT.y / 12);
    B.box(stairCx, y - 0.18, z, stairW, 0.18, 0.52, L.wood);
    B.box(stairCx - stairW / 2 + 0.06, y, z, 0.08, 0.85, 0.08, L.black);
  }
  B.box(stairCx - stairW / 2 + 0.06, 2.85, -2, 0.07, 0.07, 6.4, L.black);
  foot(stairCx - stairW / 2, -2, 0.25, 6.2);
  // Loft railing along its south and east edges.
  for (let x = -10.6; x <= -4.4; x += 1.55) B.box(x, LOFT.y, -5.15, 0.07, 0.95, 0.07, L.black);
  B.box(-7.5, LOFT.y + 0.92, -5.15, 7.0, 0.07, 0.09, L.wood);
  B.box(-7.5, LOFT.y, -5.15, 7.0, 0.5, 0.04, { tex: 'glass', glass: true });
  for (let z = -11.6; z <= -5.4; z += 1.55) B.box(-4.25, LOFT.y, z, 0.07, 0.95, 0.07, L.black);
  B.box(-4.25, LOFT.y + 0.92, -8.5, 0.09, 0.07, 7.0, L.wood);
  // Loft furniture (level-1 obstacles): bed, desk, sofa, shelf.
  const foot1 = (x, z, w, d) => foot(x, z, w, d, 1);
  B.box(-7.5, LOFT.y, -8.6, 4.8, 0.03, 4.6, L.paint(0xc9d4c5));
  const loftBox = (x, y, z, w, h, d, look) => B.box(x, LOFT.y + y, z, w, h, d, look);
  // A proper bed, not a camp cot: walnut headboard with velvet
  // pads, two pillows, a warm-white duvet with the sage throw
  // folded at the foot, and walnut side tables with lamps.
  loftBox(-9.3, 0, -11.68, 2.3, 1.25, 0.12, L.walnut);
  for (const x of [-9.78, -8.82]) loftBox(x, 0.55, -11.6, 0.82, 0.62, 0.07, L.velvet);
  loftBox(-9.3, 0, -10.2, 2.0, 0.42, 2.9, L.wood);
  loftBox(-9.3, 0.42, -10.2, 1.85, 0.26, 2.75, L.linen);
  for (const x of [-9.76, -8.84]) loftBox(x, 0.68, -11.25, 0.8, 0.17, 0.52, L.paint(0xf4efe4));
  loftBox(-9.3, 0.66, -9.55, 1.9, 0.15, 1.75, L.paint(0xe9e1cf));
  loftBox(-9.3, 0.79, -9.0, 1.9, 0.06, 0.45, L.paint(0x9db3a8));
  foot1(-9.3, -10.2, 2.1, 3.0);
  for (const x of [-10.55, -8.05]) {
    loftBox(x, 0, -11.3, 0.55, 0.46, 0.42, L.walnut);
    loftBox(x, 0.46, -11.3, 0.07, 0.3, 0.07, L.black);
    loftBox(x, 0.76, -11.3, 0.34, 0.16, 0.34, L.light(0xffdfae, 1.2));
    foot1(x, -11.3, 0.6, 0.5);
  }
  loftBox(-10.55, 0.46, -11.05, 0.3, 0.06, 0.22, L.paint(0x2e6f8e));
  loftBox(-6.2, 0.74, -11.35, 2.6, 0.09, 0.95, L.walnut);
  for (const x of [-7.35, -5.05]) loftBox(x, 0, -11.35, 0.1, 0.74, 0.85, L.black);
  loftBox(-6.2, 1.0, -11.6, 1.3, 0.8, 0.06, L.black);
  loftBox(-6.2, 1.05, -11.56, 1.18, 0.7, 0.03, L.screen);
  foot1(-6.2, -11.35, 2.7, 1.05);
  loftBox(-6.2, 0.45, -10.35, 0.6, 0.1, 0.55, L.leather); foot1(-6.2, -10.35, 0.7, 0.65);
  loftBox(-10.55, 0, -7.2, 0.55, 2.2, 3.4, L.books); foot1(-10.55, -7.2, 0.65, 3.5);
  loftBox(-7.4, 0.2, -6.6, 2.6, 0.5, 1.0, L.velvet);
  loftBox(-7.4, 0.2, -6.05, 2.6, 0.8, 0.22, L.velvet);
  foot1(-7.4, -6.6, 2.75, 1.2);
  loftBox(-7.4, 0.36, -7.75, 1.5, 0.08, 0.8, L.walnut); foot1(-7.4, -7.75, 1.6, 0.9);
  // Loft pendant + baked light so the upper glass glows at night.
  B.box(-7.5, 6.6, -8.6, 0.05, 1.4, 0.05, L.black);
  B.box(-7.5, 6.3, -8.6, 0.55, 0.3, 0.55, L.black);
  B.box(-7.5, 6.17, -8.6, 0.42, 0.13, 0.42, L.light(0xffdfae, 1.3));
  bake('loft', -7.5, 6.0, -8.6, 2.6, 11, [0, -1, 0]);
  bake('upper-living', 2, 6.2, -6, 2.0, 12, [0, -1, 0]);
  bake('upper-gym', 7.6, 6.2, -6, 1.8, 11, [0, -1, 0]);
  hot('loft', -7.5, LOFT.y, -8.6, 6, 2.5, 6);

  // ---------- Surroundings: mountain, garage, court, coffee ----------
  // Mountain trailhead: signpost, bench and lamps at the foot of the
  // switchback stairs (the mountain itself is world/mountain.js).
  B.box(4.6, 0, -19.4, 0.14, 1.9, 0.14, L.wood);
  B.box(4.6, 1.55, -19.4, 1.15, 0.42, 0.08, L.wood);
  B.box(4.6, 1.62, -19.34, 0.95, 0.1, 0.03, L.light(0xffe4ba, 0.9));
  foot(4.6, -19.4, 0.35, 0.35);
  for (const [x, z] of [[-3.4, -14.6], [3.4, -14.6], [-6, -16.5], [6, -16.5]]) {
    B.box(x, 0, z, 0.14, 1.6, 0.14, L.black);
    B.box(x, 1.6, z, 0.36, 0.3, 0.36, L.light(0xffe4ba, 1.2));
    foot(x, z, 0.3, 0.3);
    bake(`trail-lamp-${x}`, x, 1.9, z, 1.1, 7, [0, -1, 0]);
  }
  B.box(-5.2, 0.42, -14.4, 1.9, 0.09, 0.55, L.wood);
  for (const x of [-5.95, -4.45]) B.box(x, 0, -14.4, 0.1, 0.42, 0.5, L.black);
  foot(-5.2, -14.4, 2.0, 0.65);
  plant(5.4, -14.4, 1.2); plant(-8.5, -14.6, 1.0); plant(8.5, -14.6, 1.0);
  hot('mountain', 2, 0, -20, 6, 5, 5);

  // Garage: thin roof, car, shelves, workbench.
  B.box(-22, 4.0, -5, 9.4, 0.2, 11.4, { top: 'roof', bottom: 'wood_panel', side: 'black_metal' });
  B.box(-22, 3.92, -5, 9.6, 0.09, 11.6, L.wood);
  const car = (x, z, tint) => {
    B.box(x, 0.35, z, 4.4, 0.62, 1.9, L.paint(tint));
    B.box(x - 0.25, 0.97, z, 2.3, 0.58, 1.7, { tex: 'glass', glass: true });
    B.box(x - 0.25, 1.55, z, 2.45, 0.09, 1.8, L.paint(tint));
    for (const [dx, dz] of [[-1.55, -0.95], [1.55, -0.95], [-1.55, 0.95], [1.55, 0.95]])
      B.box(x + dx, 0, z + dz, 0.72, 0.72, 0.28, L.paint(0x1d1d1f));
    for (const dz of [-0.62, 0.62]) B.box(x + 2.22, 0.62, z + dz, 0.06, 0.24, 0.42, L.light(0xfff2c4, 1.1));
    foot(x, z, 4.6, 2.2);
  };
  car(-22.2, -5, 0x3d6f9e);
  for (const z of [-8.6, -1.6]) { B.box(-25.4, 0, z, 0.7, 2.2, 2.4, L.steel); foot(-25.4, z, 0.8, 2.5); }
  B.box(-22, 0.85, -9.4, 3.6, 0.09, 0.9, L.walnut); foot(-22, -9.4, 3.7, 1.0);
  for (const x of [-23.2, -22, -20.8]) B.box(x, 0.94, -9.4, 0.55, 0.4, 0.55, L.paint(0xc0392b));
  bake('garage', -22, 3.2, -5, 2.2, 10, [0, -1, 0]);
  hot('garage', -22, 0, -5, 8, 3, 9);

  // Court east: lines, hoop, ball, bench.
  const line = (x, z, w, d) => B.box(x, 0.01, z, w, 0.03, d, L.plaster);
  line(24, COURT.z0 + 0.4, 11.2, 0.18); line(24, COURT.z1 - 0.4, 11.2, 0.18);
  line(COURT.x0 + 0.4, -1.5, 0.18, 12.2); line(COURT.x1 - 0.4, -1.5, 0.18, 12.2);
  line(24, -1.5, 0.18, 12.2);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    line(24 + Math.cos(a) * 1.8, -1.5 + Math.sin(a) * 1.8, 0.34, 0.34);
  }
  B.box(29.2, 0, -1.5, 0.18, 3.9, 0.18, L.black); foot(29.2, -1.5, 0.35, 0.35);
  B.box(28.75, 3.15, -1.5, 0.08, 1.15, 1.7, L.plaster);
  B.box(28.35, 3.02, -1.5, 0.75, 0.07, 0.75, L.paint(0xe07a2e));
  B.box(25.8, 0, 1.8, 0.48, 0.48, 0.48, L.paint(0xe07a2e)); foot(25.8, 1.8, 0.55, 0.55);
  B.box(24, 0.42, 6.2, 2.4, 0.09, 0.55, L.wood); foot(24, 6.2, 2.5, 0.65);
  for (const x of [23, 25]) B.box(x, 0, 6.2, 0.1, 0.42, 0.5, L.black);
  bake('court', 24, 3.4, -1.5, 1.8, 12, [0, -1, 0]);
  hot('court', 24, 0, -1.5, 11, 3.5, 12);

  // Coffee bar south-west: pergola, counter, stools, umbrella.
  for (const [x, z] of [[-26.4, 8.8], [-18.8, 8.8], [-26.4, 16.2], [-18.8, 16.2]]) {
    B.box(x, 0, z, 0.16, 3.1, 0.16, L.black); foot(x, z, 0.3, 0.3);
  }
  for (let x = -26.6; x <= -18.6; x += 0.8) B.box(x, 3.1, 12.5, 0.42, 0.1, 8.2, L.wood);
  B.box(-24.8, 0, 12.5, 1.1, 1.08, 5.6, L.wood); foot(-24.8, 12.5, 1.25, 5.75);
  B.box(-24.8, 1.08, 12.5, 1.35, 0.09, 5.9, L.stone);
  B.box(-25.5, 1.17, 11.2, 0.75, 0.55, 0.9, L.steel); // espresso machine
  for (const z of [10.6, 12.5, 14.4]) {
    B.box(-23.55, 0.68, z, 0.52, 0.09, 0.52, L.leather);
    B.box(-23.55, 0, z, 0.09, 0.68, 0.09, L.black);
    foot(-23.55, z, 0.6, 0.6);
    B.box(-24.55, 1.17, z, 0.2, 0.16, 0.2, L.plaster); // cup
  }
  for (const [x, z] of [[-20.6, 10.2], [-20.6, 14.8]]) {
    B.box(x, 0.72, z, 1.15, 0.08, 1.15, L.wood); foot(x, z, 1.25, 1.25);
    B.box(x, 0, z, 0.1, 0.72, 0.1, L.black);
    umbrella(x, z);
  }
  B.box(-26.7, 1.5, 12.5, 0.08, 1.5, 2.6, L.paint(0x2f3438)); // menu board
  plant(-18.9, 9.2, 1.1); plant(-18.9, 15.8, 1.1);
  bake('coffee', -22.5, 2.7, 12.5, 2.2, 10, [0, -1, 0]);
  hot('coffee', -22.5, 0, 12.5, 8, 3, 8);

  // ---------- Covered walks: west door ↔ garage ↔ coffee bar ----------
  // A slim black-post colonnade with glass canopies in black
  // frames over travertine decks, so the west door, the garage
  // and the coffee bar stay dry in the default thunderstorm
  // (glass shelters like any roof here); warm strips glow
  // under each arm.
  const post = (x, z) => { B.box(x, 0, z, 0.12, 2.71, 0.12, L.black); foot(x, z, 0.3, 0.3); };
  const canopy = (x, z, w, d) => {
    B.box(x, 0, z, w, 0.05, d, L.stone);
    B.box(x, 2.71, z, w, 0.14, d, { top: 'glass', bottom: 'glass', side: 'black_metal', glass: true });
  };
  const strip = (x, z) => B.box(x, 2.64, z, 0.5, 0.06, 0.2, L.light(0xffdfae, 1.2));
  // Arm 1: west door west to the garage's open front, over the
  // existing paver path (z -6..-4).
  canopy(-14.65, -5, 7.3, 2.6);
  for (const x of [-11.5, -14.65, -17.9]) for (const z of [-6.1, -3.9]) post(x, z);
  strip(-14.65, -5);
  bake('corridor-garage', -14.65, 2.4, -5, 1.6, 8, [0, -1, 0]);
  // Arm 2: the junction south down the lawn, west of the terrace,
  // through the hedge-return gap to the coffee path.
  canopy(-14.4, 3.5, 2.6, 17.4);
  for (const z of [0.5, 4.5, 8.5, 11.9]) for (const x of [-15.5, -13.3]) post(x, z);
  strip(-14.4, 0.5); strip(-14.4, 6.5);
  bake('corridor-west', -14.4, 2.4, 3.5, 1.8, 10, [0, -1, 0]);
  // Arm 3: west along the coffee path (z 11..13), through the
  // hedge gap, into the pergola's east edge.
  canopy(-16.6, 12, 4.6, 2.6);
  for (const x of [-18.5, -16.6]) for (const z of [10.9, 13.1]) post(x, z);
  strip(-16.6, 12);
  bake('corridor-coffee', -16.6, 2.4, 12, 1.4, 8, [0, -1, 0]);
  // ---------- Christmas dressing (whole site) ----------
  {
    const bulbCols = [0xff4a4a, 0xffc46b, 0x5ad06a, 0x5ab8ff, 0xff7ac2, 0xfff2c4];
    const bulb = (x, y, z, i, s = 0.15) => B.box(x, y, z, s, s * 1.2, s, L.light(bulbCols[i % 6], 1.7));
    const snow = (x, y, z, w, d, h = 0.09) => B.box(x, y, z, w, h, d, L.paint(0xf4f7fa));
    const gift = (x, y, z, s, tint, footIt = true) => {
      B.box(x, y, z, s, s * 0.75, s, L.paint(tint));
      B.box(x, y + s * 0.75, z, s + 0.05, 0.07, s * 0.3, L.paint(0xf2ead8));
      B.box(x, y + s * 0.75, z, s * 0.3, 0.07, s + 0.05, L.paint(0xf2ead8));
      B.box(x, y + s * 0.82, z, 0.18, 0.12, 0.18, L.paint(0xd9a83c));
      if (footIt && y < 0.2) foot(x, z, s + 0.15, s + 0.15);
    };
    const xmasTree = (x, z, h, y0 = 0, footIt = true) => {
      B.box(x, y0, z, 0.55 * h / 3, 0.4 * h / 3, 0.55 * h / 3, L.paint(0xa8323a));
      B.box(x, y0 + 0.35 * h / 3, z, 0.2, 0.55 * h / 3, 0.2, L.walnut);
      const tiers = 5;
      for (let i = 0; i < tiers; i++) {
        const w = (2.5 - i * 0.42) * h / 3, ty = y0 + h * (0.2 + i * 0.145);
        B.box(x, ty, z, w, h * 0.19, w, { tex: 'hedge', tint: i % 2 ? 0x9fd8a8 : 0xb8e6bc });
        snow(x, ty + h * 0.19, z, w * 0.94, w * 0.94, 0.06);
        const n = 10 - i;
        for (let j = 0; j < n; j++) {
          const a = j / n * Math.PI * 2 + i * 0.65;
          bulb(x + Math.cos(a) * w * 0.53, ty + h * 0.07, z + Math.sin(a) * w * 0.53, i * 7 + j, 0.16);
          if (j % 3 === 0) B.box(x + Math.cos(a + 0.3) * w * 0.54, ty + h * 0.13, z + Math.sin(a + 0.3) * w * 0.54,
            0.17, 0.17, 0.17, L.paint([0xc23b4e, 0xd9a83c, 0xe8e2f2][j % 3]));
        }
      }
      B.box(x, y0 + h * 0.97, z, 0.42, 0.42, 0.42, L.light(0xffd76b, 2.0), { ry: Math.PI / 4 });
      B.box(x, y0 + h * 0.97 + 0.1, z, 0.16, 0.55, 0.16, L.light(0xffe9a0, 2.0));
      if (footIt && y0 < 0.2) foot(x, z, Math.min(3.4, h * 0.62), Math.min(3.4, h * 0.62));
    };
    const garland = (x0, y0, z0, x1, y1, z1, n, sag = 0.32) => {
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
        const y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag;
        B.box(x, y, z, 0.26, 0.22, 0.26, { tex: 'hedge', tint: 0xa8dcb0 });
        bulb(x, y - 0.18, z, i);
        if (i % 4 === 2) B.box(x, y + 0.2, z, 0.16, 0.16, 0.16, L.paint(0xc23b4e));
      }
    };
    const wreath = (x, y, z, r = 0.42, axis = 'z') => {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        const dx = axis === 'z' ? Math.cos(a) * r : 0, dz = axis === 'x' ? Math.cos(a) * r : 0;
        B.box(x + dx, y + Math.sin(a) * r, z + dz, 0.24, 0.24, 0.24, { tex: 'hedge', tint: 0xa8dcb0 });
        if (i % 2 === 0) bulb(x + dx, y + Math.sin(a) * r, z + dz + (axis === 'z' ? 0.14 : 0), i, 0.13);
      }
      B.box(x, y - r - 0.16, z + (axis === 'z' ? 0.1 : 0), 0.36, 0.2, 0.14, L.paint(0xc23b4e));
    };
    const snowman = (x, z, s = 1, hat = 0xc23b4e) => {
      B.box(x, 0, z, 1.05 * s, 0.85 * s, 1.05 * s, L.paint(0xf4f7fa));
      B.box(x, 0.85 * s, z, 0.75 * s, 0.68 * s, 0.75 * s, L.paint(0xf8fbfd));
      B.box(x, 1.53 * s, z, 0.52 * s, 0.5 * s, 0.52 * s, L.paint(0xffffff));
      B.box(x, 1.72 * s, z + 0.36 * s, 0.13, 0.13, 0.38, L.paint(0xe07a2e));
      for (const dx of [-0.13, 0.13]) B.box(x + dx * s, 1.88 * s, z + 0.27 * s, 0.08, 0.08, 0.05, L.black);
      B.box(x, 2.03 * s, z, 0.68 * s, 0.1, 0.68 * s, L.paint(hat));
      B.box(x, 2.13 * s, z, 0.46 * s, 0.44 * s, 0.46 * s, L.paint(hat));
      B.box(x, 1.42 * s, z, 0.62 * s, 0.18, 0.62 * s, L.paint(0x357a3c));
      for (const dx of [-0.58, 0.58]) B.box(x + dx * s, 1.18 * s, z, 0.62, 0.09, 0.09, L.walnut, { rz: dx > 0 ? -0.5 : 0.5 });
      for (let i = 0; i < 3; i++) B.box(x, (0.55 + i * 0.32) * s, z + 0.42 * s, 0.11, 0.11, 0.06, L.black);
      foot(x, z, 1.2 * s, 1.2 * s);
    };
    const candyCane = (x, z, flip = 1) => {
      for (let i = 0; i < 6; i++)
        B.box(x, i * 0.26, z, 0.17, 0.26, 0.17, L.paint(i % 2 ? 0xf4f7fa : 0xc23b4e));
      B.box(x + flip * 0.18, 1.56, z, 0.5, 0.17, 0.17, L.paint(0xc23b4e));
      B.box(x + flip * 0.38, 1.3, z, 0.17, 0.42, 0.17, L.paint(0xf4f7fa));
      foot(x, z, 0.35, 0.35);
    };

    // Big tree on the east lawn by the pool + gifts, second tree west.
    xmasTree(15.4, 17.4, 6.8);
    gift(13.55, 0, 16.0, 0.75, 0xc23b4e); gift(17.25, 0, 18.15, 0.62, 0x2e6f8e);
    gift(14.6, 0, 15.9, 0.55, 0x357a3c); gift(16.5, 0, 16.1, 0.48, 0xd9a83c);
    gift(13.55, 0.56, 16.0, 0.45, 0x5a8a44);
    bake('xmas-big-tree', 15.4, 3.4, 17.4, 3.0, 13, [0, -1, 0]);
    xmasTree(-14.6, 20.2, 4.6);
    gift(-13.4, 0, 21.3, 0.6, 0xc23b4e); gift(-15.7, 0, 21.2, 0.5, 0xd9a83c);
    bake('xmas-west-tree', -14.6, 2.6, 20.2, 2.2, 10, [0, -1, 0]);
    // Snowman family + candy-cane path + snow patches.
    snowman(-6.6, 22.6, 1.05); snowman(7.2, 24.6, 0.78, 0x357a3c); snowman(-17.5, 5.5, 0.9);
    for (let z = 19.2; z <= 27.2; z += 2.0) { candyCane(-2.65, z, -1); candyCane(2.65, z, 1); }
    for (const [x, z, w, d] of [[-8, 19, 4.5, 2.6], [9, 21.5, 5, 3], [-15, 14, 4, 3.4], [17, 8, 4.6, 3.2],
      [-8, -16.5, 5, 2.6], [12.5, -9, 3.6, 4.4], [24, 9.5, 6, 3], [-22, 20, 5.5, 3.4], [5, 27.5, 6, 2.4],
      [-11.8, 10, 1.6, 6], [11.8, 10, 1.6, 6]])
      snow(x, 0.015, z, w, d, 0.07);
    // String lights + garlands: villa eaves, facade beam, pillars.
    garland(-11, 7.72, 3.25, -5.5, 7.72, 3.25, 14); garland(-5.5, 7.72, 3.25, 0, 7.72, 3.25, 14);
    garland(0, 7.72, 3.25, 5.5, 7.72, 3.25, 14); garland(5.5, 7.72, 3.25, 11, 7.72, 3.25, 14);
    garland(-11, 3.82, 2.52, -5.5, 3.82, 2.52, 14, 0.26); garland(-5.5, 3.82, 2.52, 0, 3.82, 2.52, 14, 0.26);
    garland(0, 3.82, 2.52, 5.5, 3.82, 2.52, 14, 0.26); garland(5.5, 3.82, 2.52, 11, 3.82, 2.52, 14, 0.26);
    for (const x of [-10.9, 10.9]) for (let i = 0; i < 12; i++) bulb(x, 0.5 + i * 0.58, 2.62, i);
    wreath(0, 1.95, 2.58, 0.46);
    // Nutcrackers flanking the front door.
    for (const x of [-2.05, 2.05]) {
      B.box(x, 0, 3.15, 0.52, 0.85, 0.44, L.paint(0xc23b4e));
      B.box(x, 0.85, 3.15, 0.46, 0.5, 0.42, L.paint(0xf0c8a0));
      B.box(x, 1.35, 3.15, 0.52, 0.55, 0.48, L.black);
      B.box(x, 1.9, 3.15, 0.58, 0.1, 0.54, L.paint(0xd9a83c));
      B.box(x, 0.45, 3.4, 0.4, 0.14, 0.06, L.paint(0xd9a83c));
      foot(x, 3.15, 0.65, 0.6);
    }
    gift(-3.1, 0, 3.3, 0.62, 0x357a3c); gift(3.15, 0, 3.35, 0.55, 0xc23b4e);
    // Pool-edge bulbs (ladder gap kept clear) + snow on loungers/umbrellas.
    for (let x = -7.6; x <= 7.7; x += 0.95) {
      if (Math.abs(x) > 1.2) bulb(x, 0.16, 7.72, Math.round(x * 2));
      bulb(x, 0.16, 15.28, Math.round(x * 2) + 3);
    }
    for (let z = 8.6; z <= 14.6; z += 0.95) { bulb(-8.28, 0.16, z, Math.round(z * 2)); bulb(8.28, 0.16, z, Math.round(z * 2) + 2); }
    for (const [x, z] of [[-10.5, 5.6], [-10.5, 16.6], [10.5, 5.6], [10.5, 16.6]]) snow(x, 0.36, z, 0.8, 1.9, 0.08);
    snow(-10.5, 2.78, 8.2, 1.6, 1.6, 0.09); snow(10.5, 2.78, 14.6, 1.6, 1.6, 0.09);
    // Indoor living-room tree, stockings, garland, cushions, gifts.
    xmasTree(-3.05, -10.85, 2.9, 0, true);
    gift(-2.25, 0, -10.5, 0.45, 0xc23b4e); gift(-3.7, 0, -10.15, 0.38, 0xd9a83c);
    garland(-2.6, 3.35, -11.55, 0, 3.35, -11.55, 10, 0.22); garland(0, 3.35, -11.55, 2.6, 3.35, -11.55, 10, 0.22);
    for (let i = 0; i < 3; i++) {
      const x = -0.85 + i * 0.85;
      B.box(x, 0.52, -10.92, 0.34, 0.66, 0.1, L.paint([0xc23b4e, 0x357a3c, 0xd9a83c][i]));
      B.box(x, 1.14, -10.92, 0.38, 0.15, 0.12, L.paint(0xf4f7fa));
      B.box(x + 0.16, 0.52, -10.92, 0.28, 0.22, 0.1, L.paint([0xc23b4e, 0x357a3c, 0xd9a83c][i]));
    }
    for (const [x, tint] of [[-1.25, 0xc23b4e], [0, 0x357a3c], [1.25, 0xd9a83c]])
      B.box(x, 0.82, -5.15, 0.62, 0.5, 0.24, L.paint(tint), { rx: -0.25 });
    gift(0.75, 0.46, -7.45, 0.34, 0xc23b4e, false);
    for (let i = 0; i < 4; i++) {
      B.box(2.35 + i * 0.28, 0.8, -9.9, 0.13, 0.3 + (i % 2) * 0.14, 0.13, L.paint(0xf2ead8));
      bulb(2.35 + i * 0.28, 1.18 + (i % 2) * 0.14, -9.9, i, 0.1);
    }
    bake('xmas-living-tree', -3.05, 2.0, -10.6, 2.4, 9, [0, -1, 0]);
    // Santa hats on the pet beds + tiny gifts by the bowls.
    for (const x of [-1.7, 1.7, 3.0]) {
      B.box(x, 0.34, 1.25, 0.52, 0.12, 0.52, L.paint(0xf4f7fa));
      B.box(x, 0.46, 1.25, 0.42, 0.34, 0.42, L.paint(0xc23b4e));
      B.box(x + 0.24, 0.78, 1.25, 0.2, 0.2, 0.2, L.paint(0xffffff));
    }
    gift(3.65, 0, 0.55, 0.36, 0xc23b4e);
    // Study mini tree on desk, gym wreath + garland, loft tree/stockings.
    xmasTree(-9.15, -11.15, 1.15, 0.83, false);
    wreath(7.6, 2.15, -11.68, 0.5);
    garland(5.2, 3.35, -11.7, 7.6, 3.35, -11.7, 9, 0.2); garland(7.6, 3.35, -11.7, 10.0, 3.35, -11.7, 9, 0.2);
    xmasTree(-9.85, -5.9, 2.0, LOFT.y, false);
    gift(-8.95, LOFT.y, -5.7, 0.42, 0xc23b4e, false);
    garland(-10.6, LOFT.y + 0.98, -5.08, -7.5, LOFT.y + 0.98, -5.08, 10, 0.18);
    garland(-7.5, LOFT.y + 0.98, -5.08, -4.4, LOFT.y + 0.98, -5.08, 10, 0.18);
    for (let i = 0; i < 3; i++) {
      const x = -8.6 + i * 0.8;
      B.box(x, LOFT.y + 0.28, -5.02, 0.32, 0.6, 0.1, L.paint([0xc23b4e, 0x357a3c, 0xd9a83c][i]));
      B.box(x, LOFT.y + 0.86, -5.02, 0.36, 0.14, 0.12, L.paint(0xf4f7fa));
    }
    bake('xmas-loft-tree', -9.85, LOFT.y + 1.6, -6.0, 2.0, 8, [0, -1, 0]);
    // Sleigh + reindeer + Santa on the villa ridge.
    {
      const y = 10.55, z = -5;
      for (const rx of [-2.2, 0.6]) {
        B.box(rx, y + 0.55, z, 1.5, 0.62, 0.55, L.paint(0x8a5a3a)); // body
        B.box(rx + 0.85, y + 1.05, z, 0.5, 0.55, 0.42, L.paint(0x9a6a44)); // head
        B.box(rx + 1.14, y + 1.12, z, 0.14, 0.16, 0.18, L.light(0xff3b30, 1.8)); // red nose
        for (const dz of [-0.2, 0.2]) {
          B.box(rx + 0.72, y + 1.6, z + dz, 0.09, 0.65, 0.09, L.walnut, { rz: -0.35 });
          B.box(rx + 0.55, y + 1.95, z + dz, 0.09, 0.45, 0.09, L.walnut, { rz: 0.5 });
          for (const dx of [-0.55, 0.55]) B.box(rx + dx, y, z + dz, 0.13, 0.58, 0.13, L.paint(0x7a4e30));
        }
        B.box(rx - 0.1, y + 1.17, z, 0.55, 0.16, 0.6, L.paint(0xc23b4e)); // saddle blanket
        for (let i = 0; i < 5; i++) bulb(rx - 0.6 + i * 0.3, y + 1.28, z + 0.32, i);
      }
      B.box(-4.6, y + 0.32, z, 1.9, 0.55, 1.05, L.paint(0xa8323a)); // sleigh body
      B.box(-5.55, y + 0.75, z, 0.22, 0.85, 1.05, L.paint(0xc23b4e)); // back
      for (const dz of [-0.48, 0.48]) {
        B.box(-4.6, y + 0.02, z + dz, 2.5, 0.1, 0.12, L.paint(0xd9a83c)); // runners
        B.box(-3.32, y + 0.16, z + dz, 0.5, 0.1, 0.12, L.paint(0xd9a83c), { rz: 0.55 });
      }
      gift(-5.15, y + 0.6, z - 0.25, 0.5, 0x357a3c, false); gift(-5.1, y + 0.6, z + 0.3, 0.42, 0xd9a83c, false);
      B.box(-4.25, y + 0.62, z, 0.55, 0.72, 0.55, L.paint(0xc23b4e)); // Santa body
      B.box(-4.25, y + 1.34, z, 0.46, 0.46, 0.46, L.paint(0xf0c8a0)); // head
      B.box(-4.05, y + 1.18, z, 0.24, 0.42, 0.4, L.paint(0xffffff)); // beard
      B.box(-4.25, y + 1.8, z, 0.56, 0.14, 0.56, L.paint(0xf4f7fa));
      B.box(-4.32, y + 1.94, z, 0.44, 0.42, 0.44, L.paint(0xc23b4e));
      B.box(-4.62, y + 2.3, z, 0.22, 0.22, 0.22, L.paint(0xffffff));
      bake('xmas-sleigh', -3.2, y + 1.6, z + 1.2, 2.2, 11, [0, -1, 0.4]);
    }
    // Garage / court / coffee / mailbox / portal / trailhead.
    garland(-26.2, 3.95, 0.75, -22, 3.95, 0.75, 12, 0.3); garland(-22, 3.95, 0.75, -17.8, 3.95, 0.75, 12, 0.3);
    wreath(-22, 2.35, 0.85, 0.55);
    snow(-22, 4.12, -5, 7.5, 9.5, 0.1);
    xmasTree(-16.9, 2.8, 3.4);
    garland(29.2, 3.85, -3.4, 29.2, 3.85, 0.4, 10, 0.24);
    wreath(28.68, 2.55, -1.5, 0.42, 'x');
    for (let i = 0; i < 10; i++) bulb(29.2, 0.4 + i * 0.36, -1.28, i);
    snow(24, 0.04, -1.5, 9, 2.2, 0.06); snow(24, 0.04, 3.8, 7, 1.6, 0.06);
    garland(-26.4, 3.28, 8.65, -22.6, 3.28, 8.65, 12, 0.3); garland(-22.6, 3.28, 8.65, -18.8, 3.28, 8.65, 12, 0.3);
    garland(-26.4, 3.28, 16.35, -22.6, 3.28, 16.35, 12, 0.3); garland(-22.6, 3.28, 16.35, -18.8, 3.28, 16.35, 12, 0.3);
    wreath(-24.8, 1.75, 9.55, 0.45);
    xmasTree(-17.6, 17.6, 3.2);
    snow(-22.6, 3.22, 12.5, 7.6, 7.6, 0.08);
    for (const [x, z] of [[MAILBOX.x, MAILBOX.z], [PORTAL.x, PORTAL.z]]) {
      wreath(x, 1.55, z + 0.62, 0.4);
      for (let i = 0; i < 8; i++) bulb(x - 0.8 + i * 0.23, 2.28 - Math.sin(i / 7 * Math.PI) * 0.22, z + 0.55, i);
      gift(x + 1.05, 0, z + 0.75, 0.5, 0xc23b4e); gift(x - 1.05, 0, z + 0.7, 0.42, 0x357a3c);
    }
    wreath(4.6, 1.15, -19.28, 0.36);
    xmasTree(6.8, -17.8, 3.6); xmasTree(-6.9, -17.6, 3.0);
    for (const [x, z] of [[-3.4, -14.6], [3.4, -14.6], [-6, -16.5], [6, -16.5]])
      for (let i = 0; i < 5; i++) bulb(x + 0.24, 0.35 + i * 0.32, z, i + Math.round(x));
    bake('xmas-trail', 2, 2.2, -17.5, 2.0, 10, [0, -1, 0]);
    // Shore path to the seaside tower: candy canes and bulbs along
    // the back-garden path east, then up the coast to its door.
    for (let x = 17; x <= 33; x += 4) { candyCane(x, -12.55, x % 8 ? 1 : -1); bulb(x + 2, 0.55, -12.55, x); }
    for (let z = -12; z >= -23; z -= 3.5) bulb(36.65, 0.55, z, Math.round(z));
    xmasTree(23.5, -11.3, 3.6);
    gift(22.5, 0, -10.6, 0.5, 0xc23b4e); gift(24.4, 0, -10.7, 0.42, 0xd9a83c);
    snowman(22.6, -16.8, 0.9);
    snow(29, 0.015, -11.8, 7, 2.2, 0.07); snow(35.8, 0.015, -19.5, 2.2, 7, 0.07);
    bake('xmas-shore', 33, 2.4, -16, 2.2, 11, [0, -1, 0]);
    bake('xmas-coffee', -22.5, 3.0, 12.5, 2.2, 10, [0, -1, 0]);
    bake('xmas-garage', -22, 3.6, 1.2, 2.0, 10, [0, -1, 0.3]);
  }

  return { batches, obstacles, lights, lighting, hotspots, planes, surfaces };
}
