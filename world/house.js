// The villa shell: light wood panels, off-white plaster, black metal
// frames and floor-to-ceiling glass under a flat roof with a deep
// overhang. The pool basin is excavated in front of the terrace and
// lined with pale aqua tile; low hedges edge the lawn. One palette
// throughout — light wood, black, off-white, grass green, pool blue.
import { HOUSE, LOFT, POOL, TERRACE, PATH, MAILBOX, PORTAL, GARAGE, COURT, COFFEE } from './layout.js';
import { inRect } from '@engine/world/terrain.js';

const inFootprint = (x, z) => inRect(HOUSE, x, z);
const inPool = (x, z) => inRect(POOL, x, z);

export function defineHouseBlocks(grid) {
  // Pale oak floor inside; the same wood as vertical wall panels.
  grid.define('wood_floor', { tex: { all: 'wood_floor' }, merge: true, map: '#d9bd93' });
  grid.define('woodPanel', { tex: { all: 'wood_panel' }, merge: true, map: '#c8a878' });
  grid.define('plasterWall', { tex: { all: 'plaster' }, merge: true, map: '#efe9dc' });
  grid.define('blackFrame', { tex: { all: 'black_metal' }, merge: true, map: '#23262a' });
  grid.define('roofSlab', { tex: { all: 'roof' }, merge: true, map: '#3a3f45' });
  grid.define('poolTile', { tex: { all: 'pool_tile' }, merge: true, map: '#7fd4de' });
  grid.define('poolDeep', { tex: { all: 'pool_deep' }, merge: true, map: '#2e9db8' });
  grid.define('deckWood', { tex: { all: 'deck' }, merge: true, map: '#b08954' });
  grid.define('loftDeck', { tex: { top: 'greige_floor', side: 'wood_panel', bottom: 'wood_panel' }, merge: true, map: '#d9bd93' });
  grid.define('courtFloor', { tex: { all: 'concrete' }, tint: 0x5f8f7a, merge: true, map: '#5f8f7a' });
  grid.define('garageFloor', { tex: { all: 'concrete' }, tint: 0xb9bcbe, merge: true, map: '#b9bcbe' });
}

// What tops each column of the island: wood floor inside, travertine
// terrace around the pool, wood deck strips flanking it, pavers on
// the entrance path and the mailbox/portal pads, else lawn.
export function surfaceAt(x, z) {
  if (inFootprint(x, z)) return 'wood_floor';
  if (inPool(x, z)) return 'poolDeep';
  if (inRect(TERRACE, x, z)) {
    // Warm wood deck strips down both sides of the pool.
    if ((x >= -12 && x < -9) || (x >= 9 && x < 12)) return 'deckWood';
    return 'travertine';
  }
  if (inRect(COURT, x, z)) return 'courtFloor';
  if (inRect(GARAGE, x, z)) return 'garageFloor';
  if (inRect(COFFEE, x, z)) return 'deckWood';
  // Garden paths to garage, court, coffee bar and the back hill.
  if (inRect({ x0: -18, x1: -12, z0: -6, z1: -4 }, x, z)) return 'pavers';
  if (inRect({ x0: 12, x1: 18, z0: -2, z1: 0 }, x, z)) return 'pavers';
  if (inRect({ x0: -18, x1: -12, z0: 11, z1: 13 }, x, z)) return 'pavers';
  // Back-garden path east past the court to the seaside tower,
  // then the shore path north along the coast to its east door.
  if (inRect({ x0: -14, x1: 37, z0: -15, z1: -13 }, x, z)) return 'pavers';
  if (inRect({ x0: 34, x1: 37, z0: -24, z1: -13 }, x, z)) return 'pavers';
  if (inRect({ x0: 24, x1: 34, z0: -24, z1: -15 }, x, z)) return 'wood_floor'; // tower footprint
  // Trailhead path north from the back garden to the mountain stairs.
  if (inRect({ x0: 0, x1: 4, z0: -22, z1: -13 }, x, z)) return 'pavers';
  if (inRect(PATH, x, z)) return 'pavers';
  if (inRect({ x0: MAILBOX.x - 2, x1: MAILBOX.x + 2, z0: MAILBOX.z - 2, z1: MAILBOX.z + 2 }, x, z)) return 'pavers';
  if (inRect({ x0: PORTAL.x - 2, x1: PORTAL.x + 2, z0: PORTAL.z - 2, z1: PORTAL.z + 2 }, x, z)) return 'pavers';
  return 'grass';
}

// South facade (z = 2): floor-to-ceiling glass, light-wood panel
// ends, open double door on the entrance axis. The only black
// pillars are slim furniture boxes (furnish.js) at the partition
// lines and door jambs — no 1 m voxel piers.
function southWall(x, y) {
  if (y === 7) return 'woodPanel'; // slim top band under the thin roof
  if (x >= -1 && x < 1 && y < 3) return null; // open front door
  if (x < -10 || x > 8) return 'woodPanel';
  return 'glass'; // two glass layers, ground + upper band
}

// North wall (z = -13): off-white plaster below, light wood above,
// a band of glass over each room; slim black pillars are
// furniture boxes (furnish.js), not voxel columns.
function northWall(x, y) {
  if (y === 7) return 'woodPanel';
  const windowBand = (x >= -9 && x < -6) || (x >= -2 && x < 2) || (x >= 6 && x < 9);
  // Ground windows plus a clerestory band lighting the upper layer.
  if (((y >= 1 && y < 4) || (y >= 5 && y < 7)) && windowBand) return 'glass';
  return y < 2 ? 'plasterWall' : 'woodPanel';
}

// Side walls: light wood with a tall glass slot over the study
// (west) and gym (east), black beam under the roof.
function sideWall(z, y) {
  if (y === 7) return 'woodPanel';
  if (y < 7 && z >= -8 && z < -3) return 'glass';
  return 'woodPanel';
}

// West wall: the same, but a 2 m doorway at z -6..-4 (glass above,
// like the interior partitions) opens from the study onto the
// covered walk to the garage and the coffee bar.
function westWall(z, y) {
  if (y < 3 && z >= -6 && z < -4) return null; // open west door
  return sideWall(z, y);
}

export function buildShell(grid) {
  const H = HOUSE;
  // Walls on the ring just outside the footprint, 6 m high.
  for (let y = 0; y < H.height; y++) {
    for (let x = H.x0 - 1; x <= H.x1; x++) {
      grid.set(x, y, H.z0 - 1, northWall(x, y), 'wallN');
      grid.set(x, y, H.z1, southWall(x, y), 'wallS');
    }
    for (let z = H.z0; z < H.z1; z++) {
      grid.set(H.x0 - 1, y, z, westWall(z, y), 'wallW');
      grid.set(H.x1, y, z, sideWall(z, y), 'wallE');
    }
  }
  // Interior partitions at x = -4 and x = 4, SinMu-style: glass
  // everywhere, no solid walls and no voxel pillars — the only
  // black pillars are two slim door-jamb boxes per partition
  // (furnish.js), so study, living room and gym read as one
  // space. Wide doorways stay open at z -1..0 (glass above).
  for (const px of [-4, 4]) {
    for (let z = H.z0; z < H.z1; z++) {
      for (let y = 0; y < H.height; y++) {
        if (z >= -1 && z < 1 && y < 3) continue; // doorway
        grid.set(px, y, z, 'glass');
      }
    }
  }
  // Loft deck over the study's north half (top at y = 4). The thin
  // roof plate itself is furniture (furnish.js) so it stays slim.
  grid.fill(LOFT.x0, LOFT.y - 1, LOFT.z0, LOFT.x1, LOFT.y, LOFT.z1, 'loftDeck');

  // The back mountain is its own site (world/mountain.js), rising
  // north of the island; the lawn and paver path lead to its trailhead.

  // Garage west: wood-panel back and side walls, open east front
  // facing the house, thin roof plate in furnish.js.
  for (let y = 0; y < 4; y++) {
    for (let z = GARAGE.z0; z < GARAGE.z1; z++) grid.set(GARAGE.x0 - 1, y, z, y === 3 ? 'blackFrame' : 'woodPanel');
    for (let x = GARAGE.x0; x < GARAGE.x1; x++) {
      grid.set(x, y, GARAGE.z0 - 1, y === 3 ? 'blackFrame' : 'plasterWall');
      grid.set(x, y, GARAGE.z1, y === 3 ? 'blackFrame' : 'plasterWall');
    }
    grid.set(GARAGE.x1, y, GARAGE.z0, 'blackFrame');
    grid.set(GARAGE.x1, y, GARAGE.z1 - 1, 'blackFrame');
  }

  // Pool basin: excavate the island fill inside the pool rectangle,
  // line the bed with deep tile one block down (the fine tiled floor
  // and walls are furniture boxes at the true bed level), and tile
  // the inner faces of the surrounding ring.
  for (let x = POOL.x0; x < POOL.x1; x++) {
    for (let z = POOL.z0; z < POOL.z1; z++) {
      grid.set(x, -1, z, null);
      grid.set(x, -2, z, 'poolDeep');
    }
  }
  for (let x = POOL.x0 - 1; x <= POOL.x1; x++) {
    grid.set(x, -1, POOL.z0 - 1, 'poolTile');
    grid.set(x, -1, POOL.z1, 'poolTile');
  }
  for (let z = POOL.z0; z < POOL.z1; z++) {
    grid.set(POOL.x0 - 1, -1, z, 'poolTile');
    grid.set(POOL.x1, -1, z, 'poolTile');
  }

  // Low trimmed hedges edging the lawn east and west, and along the
  // south boundary with a gap where the path leaves. The portal and
  // mailbox stay inside, on the lawn.
  for (let z = 2; z <= 25; z++) {
    if (!(z >= 11 && z <= 12)) grid.set(-16, 0, z, 'hedge'); // coffee path gap
    grid.set(16, 0, z, 'hedge');
  }
  // Short hedge returns guiding the garage and court paths.
  for (let z = -9; z <= -7; z++) grid.set(-16, 0, z, 'hedge');
  for (let z = -3; z <= -1; z++) grid.set(-16, 0, z, 'hedge');
  for (let z = -6; z <= -3; z++) grid.set(16, 0, z, 'hedge');
  for (let z = 1; z <= 4; z++) grid.set(16, 0, z, 'hedge');
  for (let x = -16; x <= 16; x++) {
    if (x >= -2 && x < 2) continue;
    grid.set(x, 0, 26, 'hedge');
  }
  // Hedge returns behind the villa corners, closing the garden.
  // The west return leaves a gap at x -15..-13 for the covered walk.
  for (let x = -16; x < -13; x++) { if (x >= -15) continue; grid.set(x, 0, 1, 'hedge'); }
  for (let x = 13; x <= 16; x++) grid.set(x, 0, 1, 'hedge');
}
