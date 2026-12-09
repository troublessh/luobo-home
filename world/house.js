// The mineshaft starter base shell: a stone-and-wood house built
// into a hillside, a mine tunnel through that hill, a wooden crane,
// decorative TNT and the yard fence. After DioRods' Mineshaft Starter
// Base (free build), rebuilt from the REAL Java world save — see
// layout.js and ~/workspace/mineshaft-test/real-layout.md. The real
// house is 10x15 m with four levels; Homecraft keeps one walkable
// ground floor, so the four levels are rendered as one tall shell:
// stone lower walls (y 0..4), white plaster + dark timber upper walls
// (y 5..8), and the true steep stepped gable red roof (eaves y 9,
// ridge y 12). The real roof has no chimney, so there is none here;
// the thin pole on the ridge is a lightning rod, as in the reference
// render. Credit: Dio Rods (@dio.rods). The original .mcworld/.zip
// files are not redistributed.
//
// The house is single story at ground level. The hill is stepped
// stone with grass tops; the tunnel is a ground-level passage through
// it (void y 0..2, stone mass above), so the player walks through on
// the flat ground — no second floor, no stairs over walkable ground,
// and nothing over the front door.
import { HOUSE, ROOF, BEDROOM, STORAGE, HILL, MINE, MINE_CHAMBER, CRANE, CRANE_JIB, TNT_STACK, AMETHYST, POSTS } from './layout.js';
import { inRect } from '@engine/world/terrain.js';

const inFootprint = (x, z) => inRect(HOUSE, x, z);

export function defineHouseBlocks(grid) {
  grid.define('wood_floor', { tex: { all: 'greige_floor' }, merge: true });
  // Stone walls with a warm grey tint, timber framing in oak.
  grid.define('stoneWall', { tex: { all: 'stone' }, merge: true });
  // Stone accents the real build mixes into its walls (andesite,
  // granite, diorite), as subtle grey/brown tints of plain stone.
  grid.define('andesite', { tex: { all: 'stone' }, tint: 0x8f8f8f, merge: true });
  grid.define('granite', { tex: { all: 'stone' }, tint: 0x9a7b6b, merge: true });
  grid.define('diorite', { tex: { all: 'stone' }, tint: 0xc9c9c9, merge: true });
  grid.define('woodWall', { tex: { all: 'wood_panel' }, merge: true });
  grid.define('timber', { tex: { all: 'oak' }, merge: true });
  // White plaster upper walls (real build: white wool + timber frame).
  grid.define('plaster', { tex: { all: 'plaster' }, merge: true });
  // Red gabled roof: terracotta tile, stepped in four slabs.
  grid.define('roofRed', { tex: { all: 'terracotta' }, tint: 0xa83c2a, merge: true });
  grid.define('roofRedLight', { tex: { all: 'terracotta' }, tint: 0xc0503a, merge: true });
  grid.define('tnt', { tex: { all: 'paint' }, tint: 0xc0392b });
  grid.define('tntWhite', { tex: { all: 'paint' }, tint: 0xf5f5f0 });
  grid.define('copper', { tex: { all: 'paint' }, tint: 0xb87333 });
  // Amethyst geode (real: cluster east of the house by the track).
  grid.define('amethyst', { tex: { all: 'paint' }, tint: 0x9b7ed9 });
  grid.define('amethystBud', { tex: { all: 'paint' }, tint: 0xc9a0ff });
  // Tall dark yard posts (real: nether-brick-wall posts 5-9 m tall).
  grid.define('darkPost', { tex: { all: 'paint' }, tint: 0x5a2a26, merge: true });
}

// What tops each column of the island: wood floor inside, stone yard
// in front of the house, dirt path and mine floor, else grass.
export function surfaceAt(x, z) {
  if (inFootprint(x, z)) return 'wood_floor';
  if (inRect({ x0: -10, x1: 8, z0: 2, z1: 6 }, x, z)) return 'pavers';
  if (inRect({ x0: -2, x1: 2, z0: 2, z1: 27 }, x, z)) return 'dirt';
  if (inRect(MINE, x, z) || inRect(MINE_CHAMBER, x, z)) return 'dirt';
  if (inRect({ x0: 10, x1: 14, z0: -11, z1: 7 }, x, z)) return 'dirt';
  return 'grass';
}

// Lower wall (y 0..4): stone, with an accent block every fourth
// column, like the real build's andesite/granite/diorite mix.
function stoneCourse(x, y) {
  const a = ((x + y) % 4 + 4) % 4;
  if (a === 0) return 'andesite';
  if (a === 2) return 'granite';
  return 'stoneWall';
}

// Upper wall (y 5..8): white plaster with a dark timber frame —
// horizontal beams at y = 5 and y = 8, vertical posts every 4 m.
function upperWall(x, y) {
  if (y === 5 || y === 8) return 'timber';
  if (((x % 4) + 4) % 4 === 0) return 'timber';
  return 'plaster';
}

// South wall (z = 2): stone below, plaster + timber above, glass
// windows either side of the open front door, plus small upper windows.
function southWall(x, y) {
  if (x >= -1 && x < 1 && y < 3) return null; // open front door
  if (y >= 1 && y < 3 && ((x >= -7 && x < -3) || (x >= 3 && x < 6))) return 'glass';
  if (y === 6 && ((x >= -5 && x < -4) || (x >= 4 && x < 5))) return 'glass';
  if (y < 5) return stoneCourse(x, y);
  return upperWall(x, y);
}

// North wall (z = -13): stone below, plaster + timber above, small
// windows over the bedroom and the storage room.
function northWall(x, y) {
  if (y === 2 && ((x >= -7 && x < -5) || (x >= 2 && x < 4))) return 'glass';
  if (y === 6 && ((x >= -7 && x < -5) || (x >= 2 && x < 4))) return 'glass';
  if (y < 5) return stoneCourse(x, y);
  return upperWall(x, y);
}

// West wall (x = -10): stone below, plaster + timber above, windows
// over the bedroom.
function westWall(z, y) {
  if (y === 2 && z >= -8 && z < -6) return 'glass';
  if (y === 6 && z >= -8 && z < -6) return 'glass';
  if (y < 5) return stoneCourse(z, y);
  return upperWall(z, y);
}

// East wall (x = 7): stone below, plaster + timber above, windows
// over the storage room.
function eastWall(z, y) {
  if (y === 2 && z >= -8 && z < -6) return 'glass';
  if (y === 6 && z >= -8 && z < -6) return 'glass';
  if (y < 5) return stoneCourse(z, y);
  return upperWall(z, y);
}

export function buildShell(grid) {
  const H = HOUSE;
  // House walls, height 9 (y 0..8). The walls sit on the ring just
  // outside the footprint, like the villa did.
  for (let y = 0; y < H.height; y++) {
    for (let x = H.x0 - 1; x <= H.x1; x++) {
      grid.set(x, y, H.z0 - 1, northWall(x, y), 'wallN');
      grid.set(x, y, H.z1, southWall(x, y), 'wallS');
    }
    for (let z = H.z0; z < H.z1; z++) {
      grid.set(H.x0 - 1, y, z, westWall(z, y), 'wallW');
      grid.set(H.x1, y, z, eastWall(z, y), 'wallE');
    }
  }
  // Interior partition between bedroom and storage, with a doorway
  // at z -3..-1. No wall tag: it is a real interior wall that stays
  // visible from inside, like furniture.
  for (let y = 0; y < 4; y++) {
    for (let z = H.z0; z < H.z1; z++) {
      if (z >= -3 && z < -1 && y < 3) continue;
      grid.set(-1, y, z, 'woodWall');
    }
  }
  // Steep stepped gable red roof, ridge along x: eaves y = 9 over the
  // whole house plus a 1 m overhang, stepping in 2 m in z per level,
  // ridge y = 12, 3 m deep. Timber frame along the eaves edge, like
  // the real build's log roof frame at y 79.
  const R = ROOF;
  grid.fill(R.eaves.x0, R.eaves.y, R.eaves.z0, R.eaves.x1, R.eaves.y + 1, R.eaves.z1, 'roofRed', 'roof');
  for (let x = R.eaves.x0; x <= R.eaves.x1; x++) {
    grid.set(x, R.eaves.y, R.eaves.z0, 'timber', 'roof');
    grid.set(x, R.eaves.y, R.eaves.z1, 'timber', 'roof');
  }
  for (let z = R.eaves.z0; z <= R.eaves.z1; z++) {
    grid.set(R.eaves.x0, R.eaves.y, z, 'timber', 'roof');
    grid.set(R.eaves.x1, R.eaves.y, z, 'timber', 'roof');
  }
  grid.fill(R.eaves.x0, R.step1.y, R.step1.z0, R.eaves.x1, R.step1.y + 1, R.step1.z1, 'roofRed', 'roof');
  grid.fill(R.eaves.x0, R.step2.y, R.step2.z0, R.eaves.x1, R.step2.y + 1, R.step2.z1, 'roofRedLight', 'roof');
  grid.fill(R.eaves.x0, R.ridge.y, R.ridge.z0, R.eaves.x1, R.ridge.y + 1, R.ridge.z1, 'roofRedLight', 'roof');
  // Thin lightning-rod pole on the ridge, as in the reference render.
  grid.set(6, 13, -5, 'timber', 'roof');
  grid.set(6, 14, -5, 'copper', 'roof');

  // Hill behind the house: tall terraced stone cliff, grass on each
  // terrace top, stepping down toward the house (back top y = 10).
  // The hill stops at x = 10, leaving the mine tunnel (x 11..13) clear.
  grid.fill(HILL.x0, 0, -25, HILL.x1, 9, -23, 'stone');
  grid.fill(HILL.x0, 9, -25, HILL.x1, 10, -23, 'grass');
  grid.fill(HILL.x0, 0, -22, HILL.x1, 6, -20, 'stone');
  grid.fill(HILL.x0, 6, -22, HILL.x1, 7, -20, 'grass');
  grid.fill(HILL.x0, 0, -19, HILL.x1, 3, -17, 'stone');
  grid.fill(HILL.x0, 3, -19, HILL.x1, 4, -17, 'grass');
  grid.fill(HILL.x0, 0, -16, HILL.x1, 1, -14, 'stone');
  grid.fill(HILL.x0, 1, -16, HILL.x1, 2, -14, 'grass');
  // Mine tunnel: east wall, north end wall, and the stone mass above
  // the void, rising with the hill (y 3..7) with a grass top at y 8,
  // so the mine reads as cut into the cliff. The mouth is framed with
  // log posts and a timber lintel at y = 3.
  for (let y = 0; y < 3; y++) {
    for (let z = MINE.z0; z < MINE.z1; z++) grid.set(MINE.x1, y, z, 'stone');
    for (let x = MINE_CHAMBER.x0; x < MINE_CHAMBER.x1; x++) grid.set(x, y, MINE.z0, 'stone');
  }
  grid.fill(MINE_CHAMBER.x0, 3, MINE.z0, MINE_CHAMBER.x1, 4, MINE.z1, 'stone');
  grid.fill(10, 3, -20, 15, 7, -12, 'stone');
  grid.fill(10, 7, -20, 15, 8, -12, 'grass');
  for (let y = 0; y < 3; y++) {
    grid.set(MINE.x0 - 1, y, MINE.z1, 'log');
    grid.set(MINE.x1, y, MINE.z1, 'log');
  }
  grid.fill(MINE.x0 - 1, 3, MINE.z1, MINE.x1 + 1, 4, MINE.z1 + 1, 'timber');

  // Crane: two tall log posts with a crossbeam, and the jib arm at
  // y = 8 reaching west over the track. The hanging rope and glowstone
  // are furniture (furnish.js).
  for (let y = 0; y < 8; y++) {
    grid.set(14, y, -5, 'log');
    grid.set(16, y, -5, 'log');
  }
  grid.fill(14, 7, -5, 17, 8, -4, 'timber');
  for (let x = CRANE.x0 - 4; x <= CRANE.x1; x++) grid.set(x, CRANE_JIB.y, -4, 'log');

  // Decorative TNT stacked by the mine mouth.
  grid.set(8, 0, -10, 'tnt');
  grid.set(9, 0, -10, 'tnt');
  grid.set(8, 0, -11, 'tnt');
  grid.set(9, 1, -10, 'tntWhite');
  grid.set(8, 1, -10, 'tnt');

  // Amethyst geode beside the track in the yard.
  for (const a of AMETHYST) grid.set(a.x, 0, a.z, 'amethyst');
  grid.set(9, 1, 8, 'amethystBud');
  grid.set(10, 1, 8, 'amethystBud');

  // Tall dark posts in the yard, with timber caps.
  for (const p of POSTS) {
    for (let y = 0; y < p.h; y++) grid.set(p.x, y, p.z, 'darkPost');
    grid.set(p.x, p.h, p.z, 'timber');
  }

  // Low wooden fence around the south yard, with a gate on the path.
  // The east fence stops at z = 20 so the portal (x 12, z 24) is
  // reachable from the yard.
  for (let x = -15; x <= 11; x++) {
    if (x >= -2 && x < 2) continue;
    grid.set(x, 0, 26, 'planks');
  }
  for (let z = 4; z < 26; z++) {
    grid.set(-15, 0, z, 'planks');
    if (z < 20) grid.set(11, 0, z, 'planks');
  }
  for (const x of [-2, 2]) grid.set(x, 0, 26, 'concrete');
}
