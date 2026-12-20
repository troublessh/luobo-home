// The stone lookout tower （石塔瞭望台） on the east coast, right of
// the back mountain: an original medieval-flavoured build
// (stone-brick ground floor, timber-framed upper floor, deepslate
// pitched roof, open lookout terrace facing east over the sea).
// It is built in local coordinates (terrace to local south) and
// then rotated 90 degrees onto TOWER_SITE, so local south becomes
// world east; solids, nav obstacles, lighting and the site
// interface are all transformed with it. Inside: a storage room
// with crates, barrels, furnace and
// workbench below, and a bedroom with red bed, bookshelf, map desk
// and tool display above, reached by a two-flight stone stair:
// the entrance is on the right (east) side of the storage room,
// flight one climbs the east wall to a landing in the north-east
// corner, flight two turns west along the north wall (as in the
// concept image) and arrives at the north-west of the bedroom.
//
// Unlike the villa loft (one floorAt height per point), the tower is
// a "site" like the mountain: levels() offers both floors and the
// stair treads, so the player can walk in at ground level, climb,
// and step onto the balcony. Walls and furniture are site solids;
// the same wall footprints are also handed to the island nav grid
// (level 0) so click-to-walk routes do not cut through the tower.
import * as THREE from 'three';
import { BoxBatch } from '@engine/world/blocks.js';
import { TOWER, TOWER_SITE } from './layout.js';

const T = TOWER;
const CX = (T.x0 + T.x1) / 2, CZ = (T.z0 + T.z1) / 2;
const GY = T.groundY, UY = T.upperY, WALL_TOP = 6.55;
const IN = { x0: T.x0 + 0.35, x1: T.x1 - 0.35, z0: T.z0 + 0.35, z1: T.z1 - 0.35 };
// Two-flight stair, entrance on the right (east): flight one up
// the east wall (south -> north), a stone landing in the NE
// corner, flight two west along the north wall to the bedroom.
const FLIGHT1 = { x0: 17.3, x1: IN.x1, zBot: -16.4, zTop: -22.35, steps: 6 };
const LANDING = { x0: 16.0, x1: IN.x1, z0: IN.z0, z1: -22.35 };
const FLIGHT2 = { z0: IN.z0, z1: -22.35, xEast: 16.0, xWest: 12.4, steps: 6 };
const LAND_Y = GY + (UY - GY) / 2;
const BALCONY = { x0: 11.8, x1: 18.2, z0: T.z1, z1: T.z1 + 2.3 };
// Local -> world: rotate 90 degrees (local south/terrace -> world
// east/sea) about the tower centre, then set down on the coast.
const toWorld = (x, z) => ({ x: TOWER_SITE.x + (z - CZ), z: TOWER_SITE.z - (x - CX) });
const toLocal = (x, z) => ({ x: CX - (z - TOWER_SITE.z), z: CZ + (x - TOWER_SITE.x) });
const rectToWorld = (r) => {
  const a = toWorld(r.x0, r.z0), b = toWorld(r.x1, r.z1);
  return { ...r, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x),
           z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) };
};

const M = {
  stoneBrick: { tex: 'white_brick', tint: 0x8d959d },
  stone: { tex: 'stone', tint: 0xa9aeb4 },
  stoneDark: { tex: 'stone', tint: 0x7c8288 },
  deepslate: { tex: 'deepslate', tint: 0x9aa0a8 },
  plaster: { tex: 'plaster', tint: 0xe9dcc0 },
  walnut: { tex: 'walnut' },
  oak: { tex: 'oak' },
  deck: { tex: 'deck' },
  log: { tex: 'log', top: 'log_top' },
  books: { tex: 'bookshelf' },
  glass: { tex: 'glass', glass: true },
  leaf: (tint) => ({ tex: 'foliage', tint }),
  paint: (tint) => ({ tex: 'paint', tint }),
  glow: (tint = 0xffd9a0, e = 1.35) => ({ tex: 'paint', tint, emissive: e }),
  black: { tex: 'black_metal' },
  steel: { tex: 'steel' },
};

export function buildTower(layer, materials) {
  const B = new BoxBatch(layer);
  const solids = [], navObstacles = [], lighting = [];
  const bake = (id, x, y, z, power, radius) =>
    lighting.push({ id, position: [x, y, z], power, radius, direction: [0, -1, 0] });

  // A site solid (blocks the body between y0..y1); `nav` also blocks
  // the island walk grid at ground level.
  function solid(cx, cz, w, d, y0, y1, nav = false) {
    solids.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y0, y1 });
    if (nav) navObstacles.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, level: 0 });
  }
  const box = (cx, y, cz, w, h, d, look, opts) => B.box(cx, y, cz, w, h, d, look, opts);
  // A furnished piece: visual box + matching solid.
  function piece(cx, y, cz, w, h, d, look, nav = false) {
    box(cx, y, cz, w, h, d, look);
    solid(cx, cz, w, d, y, y + h, nav);
  }

  // ---------- Walls with openings ----------
  // Each wall is built from segments [from, to, yBottom, yTop] along
  // its axis; gaps between segments are doors and windows (glass and
  // frames are added separately, and window gaps get a solid so the
  // player cannot climb through).
  function wall(axis, fixed, segments, look, nav = true) {
    for (const [a, b, y0, y1] of segments) {
      const c = (a + b) / 2, len = b - a;
      if (axis === 'x') { box(c, y0, fixed, len, y1 - y0, 0.35, look); solid(c, fixed, len, 0.35, y0, y1, nav); }
      else { box(fixed, y0, c, 0.35, y1 - y0, len, look); solid(fixed, c, 0.35, len, y0, y1, nav); }
    }
  }
  function window_(axis, fixed, c, w, y0, y1) {
    // Glass pane, timber frame and cross mullions; solid to the body.
    if (axis === 'x') {
      box(c, y0, fixed, w, y1 - y0, 0.06, M.glass);
      box(c, y1 - 0.06, fixed, w + 0.14, 0.12, 0.44, M.walnut);
      box(c, y0 - 0.06, fixed, w + 0.14, 0.12, 0.44, M.walnut);
      box(c, y0, fixed, 0.07, y1 - y0, 0.1, M.walnut);
      box(c, (y0 + y1) / 2 - 0.035, fixed, w, 0.07, 0.1, M.walnut);
      solid(c, fixed, w, 0.35, y0, y1, true);
    } else {
      box(fixed, y0, c, 0.06, y1 - y0, w, M.glass);
      box(fixed, y1 - 0.06, c, 0.44, 0.12, w + 0.14, M.walnut);
      box(fixed, y0 - 0.06, c, 0.44, 0.12, w + 0.14, M.walnut);
      box(fixed, y0, c, 0.1, y1 - y0, 0.07, M.walnut);
      box(fixed, (y0 + y1) / 2 - 0.035, c, 0.1, 0.07, w, M.walnut);
      solid(fixed, c, 0.35, w, y0, y1, true);
    }
  }

  // Ground floor: stone brick. South wall has the door (x 14.4..15.6)
  // and two narrow windows; the other walls one window each.
  const S = T.z1 - 0.175, N = T.z0 + 0.175, W = T.x0 + 0.175, E = T.x1 - 0.175;
  wall('x', S, [
    [T.x0, 11.9, 0, UY], [12.7, 14.4, 0, UY], [15.6, 17.3, 0, UY], [18.1, T.x1, 0, UY],
    [11.9, 12.7, 0, 1.35], [11.9, 12.7, 2.55, UY],
    [17.3, 18.1, 0, 1.35], [17.3, 18.1, 2.55, UY],
    [14.4, 15.6, 2.35, UY],
  ], M.stoneBrick);
  window_('x', S, 12.3, 0.8, 1.35, 2.55);
  window_('x', S, 17.7, 0.8, 1.35, 2.55);
  wall('x', N, [
    [T.x0, 14.6, 0, UY], [15.4, T.x1, 0, UY],
    [14.6, 15.4, 0, 1.5], [14.6, 15.4, 2.6, UY],
  ], M.stoneBrick);
  window_('x', N, 15, 0.8, 1.5, 2.6);
  wall('z', W, [
    [T.z0, -20.4, 0, UY], [-19.6, T.z1, 0, UY],
    [-20.4, -19.6, 0, 1.6], [-20.4, -19.6, 2.7, UY],
  ], M.stoneBrick);
  window_('z', W, -20, 0.8, 1.6, 2.7);
  wall('z', E, [
    [T.z0, -20.9, 0, UY], [-19.1, T.z1, 0, UY],
    [-20.9, -19.1, 0, 1.3], [-20.9, -19.1, 2.6, UY],
  ], M.stoneBrick);
  window_('z', E, -20, 1.8, 1.3, 2.6);

  // Upper floor: cream plaster with walnut timber framing. The
  // south side is an open terrace: only corner piers and a header
  // beam remain, so the bedroom flows straight onto the deck.
  wall('x', S, [
    [T.x0, 12.4, UY, WALL_TOP], [17.6, T.x1, UY, WALL_TOP],
    [12.4, 17.6, UY + 2.55, WALL_TOP],
  ], M.plaster, false);
  // Walnut header beam + slim posts framing the open terrace front.
  box(CX, UY + 2.42, S, 5.6, 0.26, 0.48, M.walnut);
  for (const x of [12.4, 17.6]) box(x, UY, S, 0.22, 2.55, 0.44, M.walnut);
  // Low sill planters under the opening edges (centre stays walkable).
  for (const x of [13.15, 16.85]) {
    piece(x, UY, S, 1.3, 0.42, 0.4, M.walnut);
    box(x, UY + 0.42, S, 1.2, 0.3, 0.32, M.leaf(0x4e7d3a));
    for (let i = 0; i < 4; i++)
      box(x - 0.45 + i * 0.3, UY + 0.72, S, 0.14, 0.14, 0.14, M.paint([0xc23b4e, 0xe8b13c, 0xe8e2f2, 0xd96a8a][i]));
  }
  wall('x', N, [
    [T.x0, 14.2, UY, WALL_TOP], [15.8, T.x1, UY, WALL_TOP],
    [14.2, 15.8, UY, UY + 0.9], [14.2, 15.8, UY + 2.4, WALL_TOP],
  ], M.plaster, false);
  window_('x', N, 15, 1.6, UY + 0.9, UY + 2.4);
  wall('z', W, [
    [T.z0, -20.6, UY, WALL_TOP], [-19.4, T.z1, UY, WALL_TOP],
    [-20.6, -19.4, UY, UY + 0.9], [-20.6, -19.4, UY + 2.4, WALL_TOP],
  ], M.plaster, false);
  window_('z', W, -20, 1.2, UY + 0.9, UY + 2.4);
  wall('z', E, [
    [T.z0, -20.8, UY, WALL_TOP], [-19.2, T.z1, UY, WALL_TOP],
    [-20.8, -19.2, UY, UY + 0.8], [-20.8, -19.2, UY + 2.45, WALL_TOP],
  ], M.plaster, false);
  window_('z', E, -20, 1.6, UY + 0.8, UY + 2.45);

  // Timber framing: corner posts, floor band, top plate, studs and
  // diagonal braces on the south and east faces.
  for (const [x, z] of [[T.x0 + 0.1, T.z0 + 0.1], [T.x1 - 0.1, T.z0 + 0.1], [T.x0 + 0.1, T.z1 - 0.1], [T.x1 - 0.1, T.z1 - 0.1]])
    box(x, UY, z, 0.26, WALL_TOP - UY, 0.26, M.walnut);
  for (const z of [S, N]) {
    box(CX, UY - 0.02, z, T.x1 - T.x0 + 0.16, 0.3, 0.46, M.walnut);
    box(CX, WALL_TOP - 0.14, z, T.x1 - T.x0 + 0.16, 0.28, 0.46, M.walnut);
    for (const x of [12.2, 13.4, 16.6, 17.8]) box(x, UY, z, 0.18, WALL_TOP - UY, 0.42, M.walnut);
  }
  for (const x of [W, E]) {
    box(x, UY - 0.02, CZ, 0.46, 0.3, T.z1 - T.z0 + 0.16, M.walnut);
    box(x, WALL_TOP - 0.14, CZ, 0.46, 0.28, T.z1 - T.z0 + 0.16, M.walnut);
    for (const z of [-21.8, -18.2]) box(x, UY, z, 0.42, WALL_TOP - UY, 0.18, M.walnut);
  }
  for (const [x, rz] of [[11.65, 0.7], [18.35, -0.7]])
    box(x, UY + 0.15, S, 0.16, 1.5, 0.44, M.walnut, { rz });
  // Stone corner quoins on the ground floor.
  for (const [x, z] of [[T.x0 + 0.12, T.z0 + 0.12], [T.x1 - 0.12, T.z0 + 0.12], [T.x0 + 0.12, T.z1 - 0.12], [T.x1 - 0.12, T.z1 - 0.12]])
    for (let i = 0; i < 6; i++) box(x, i * 0.56, z, 0.34, 0.5, 0.34, i % 2 ? M.stone : M.stoneDark);

  // ---------- Floors, plinth, entrance steps ----------
  box(CX, -0.32, CZ, T.x1 - T.x0 + 0.5, 0.4, T.z1 - T.z0 + 0.5, M.stoneDark); // plinth
  box(CX, 0, CZ, IN.x1 - IN.x0, GY, IN.z1 - IN.z0, { tex: 'oak', tint: 0xc9a06a }); // ground boards
  // Upper slab: main room west of flight one and south of flight
  // two, plus the arrival strip at the top of flight two (NW).
  // Both flights and the landing stay open as the stairwell.
  box((IN.x0 + FLIGHT1.x0) / 2, UY - 0.25, (FLIGHT2.z1 + IN.z1) / 2,
    FLIGHT1.x0 - IN.x0, 0.25, IN.z1 - FLIGHT2.z1, { tex: 'deck' });
  box((IN.x0 + FLIGHT2.xWest) / 2, UY - 0.25, (IN.z0 + FLIGHT2.z1) / 2,
    FLIGHT2.xWest - IN.x0, 0.25, FLIGHT2.z1 - IN.z0, { tex: 'deck' });
  // Ceiling beams under the upper slab, over the storage room.
  for (let x = 13.4; x <= 18.4; x += 1.25) box(x, UY - 0.48, CZ, 0.18, 0.23, IN.z1 - IN.z0, M.walnut);
  // Entrance stone steps up to the door sill.
  const stepTops = [];
  for (let i = 0; i < 3; i++) {
    const top = GY * (i + 1) / 3 + 0.02, z = T.z1 + 0.28 + (2 - i) * 0.34;
    box(15, 0, z, 1.9, top, 0.36, M.stone);
    stepTops.push({ z0: z - 0.18, z1: z + 0.18, y: top });
  }
  // Open plank door, swung in against the south wall.
  box(14.05, GY, T.z1 - 0.55, 1.1, 2.25, 0.09, M.walnut, { ry: 0.5 });
  box(14.32, GY + 1.05, T.z1 - 0.32, 0.16, 0.07, 0.07, M.black, { ry: 0.5 });
  // No balcony door: the upper floor opens straight onto the terrace.

  // ---------- Two-flight stair (entrance on the right) ----------
  // Pure stone blocks, no handrail: stepped stone parapets on the
  // open sides only, as in the concept image.
  const rise = (UY - GY) / 12;
  // Flight one: east wall, south (entrance) -> north, six treads.
  {
    const run = (FLIGHT1.zBot - FLIGHT1.zTop) / FLIGHT1.steps;
    for (let i = 0; i < FLIGHT1.steps; i++) {
      const z = FLIGHT1.zBot - (i + 0.5) * run, top = GY + (i + 1) * rise;
      box((FLIGHT1.x0 + FLIGHT1.x1) / 2, 0, z, FLIGHT1.x1 - FLIGHT1.x0, top, run + 0.04,
        i % 2 ? M.stone : M.stoneDark);
      // Stepped stone parapet block on the open (west) side.
      box(FLIGHT1.x0 - 0.14, top - 0.1, z, 0.28, 0.52, run + 0.05,
        i % 2 ? M.stoneDark : M.stone);
    }
    solid(FLIGHT1.x0 - 0.14, (FLIGHT1.zBot + FLIGHT1.zTop) / 2, 0.28,
      FLIGHT1.zBot - FLIGHT1.zTop, GY, LAND_Y + 0.45);
    navObstacles.push({ x0: FLIGHT1.x0 - 0.3, x1: FLIGHT1.x1, z0: FLIGHT1.zTop, z1: FLIGHT1.zBot, level: 0 });
  }
  // Landing: solid stone platform in the NE corner, with a low
  // stone parapet along its open south edge and crates beneath
  // the turn are avoided — the block reads like the concept image.
  box((LANDING.x0 + LANDING.x1) / 2, 0, (LANDING.z0 + LANDING.z1) / 2,
    LANDING.x1 - LANDING.x0, LAND_Y, LANDING.z1 - LANDING.z0, M.stoneBrick);
  box((LANDING.x0 + LANDING.x1) / 2, LAND_Y, (LANDING.z0 + LANDING.z1) / 2,
    LANDING.x1 - LANDING.x0 + 0.06, 0.09, LANDING.z1 - LANDING.z0 + 0.06, M.stone);
  solid((LANDING.x0 + LANDING.x1) / 2, (LANDING.z0 + LANDING.z1) / 2,
    LANDING.x1 - LANDING.x0, LANDING.z1 - LANDING.z0, 0, LAND_Y, true);
  box((LANDING.x0 + FLIGHT1.x0) / 2, LAND_Y, LANDING.z1 + 0.14,
    FLIGHT1.x0 - LANDING.x0, 0.52, 0.28, M.stone);
  solid((LANDING.x0 + FLIGHT1.x0) / 2, LANDING.z1 + 0.14,
    FLIGHT1.x0 - LANDING.x0, 0.28, LAND_Y, LAND_Y + 0.52);
  // Flight two: north wall, east (landing) -> west, six treads,
  // arriving at the NW strip of the upper floor.
  {
    const run = (FLIGHT2.xEast - FLIGHT2.xWest) / FLIGHT2.steps;
    for (let i = 0; i < FLIGHT2.steps; i++) {
      const x = FLIGHT2.xEast - (i + 0.5) * run, top = LAND_Y + (i + 1) * rise;
      box(x, 0, (FLIGHT2.z0 + FLIGHT2.z1) / 2, run + 0.04, top, FLIGHT2.z1 - FLIGHT2.z0,
        i % 2 ? M.stoneDark : M.stone);
      // Stepped stone parapet block on the open (south) side.
      box(x, top - 0.1, FLIGHT2.z1 + 0.14, run + 0.05, 0.52, 0.28,
        i % 2 ? M.stone : M.stoneDark);
    }
    solid((FLIGHT2.xEast + FLIGHT2.xWest) / 2, FLIGHT2.z1 + 0.14,
      FLIGHT2.xEast - FLIGHT2.xWest, 0.28, LAND_Y, UY + 0.45);
    navObstacles.push({ x0: FLIGHT2.xWest, x1: LANDING.x1, z0: FLIGHT2.z0, z1: FLIGHT2.z1 + 0.3, level: 0 });
  }
  // Guard rails round the stairwell openings upstairs (safety
  // rails at the floor edge, not stair handrails): along the east
  // edge over flight one and the north edge over flight two, with
  // the arrival gap at the NW strip left open.
  const guard = (cx, cz, w, d) => {
    box(cx, UY + 0.88, cz, w, 0.09, d, M.walnut);
    box(cx, UY + 0.45, cz, w === 0.09 ? 0.06 : w, 0.06, d === 0.09 ? 0.06 : d, M.walnut);
    solid(cx, cz, Math.max(w, 0.14), Math.max(d, 0.14), UY, UY + 0.95);
  };
  guard(FLIGHT1.x0 + 0.05, (FLIGHT1.zTop + -16.6) / 2, 0.09, -16.6 - FLIGHT1.zTop);
  for (let z = FLIGHT1.zTop + 0.3; z <= -16.8; z += 1.1)
    box(FLIGHT1.x0 + 0.05, UY, z, 0.08, 0.92, 0.08, M.walnut);
  guard((FLIGHT2.xWest + FLIGHT1.x0) / 2, FLIGHT2.z1 - 0.05, FLIGHT1.x0 - FLIGHT2.xWest, 0.09);
  for (let x = FLIGHT2.xWest + 0.3; x <= FLIGHT1.x0 - 0.2; x += 1.1)
    box(x, UY, FLIGHT2.z1 - 0.05, 0.08, 0.92, 0.08, M.walnut);

  // ---------- Balcony ----------
  box((BALCONY.x0 + BALCONY.x1) / 2, UY - 0.22, (BALCONY.z0 + BALCONY.z1) / 2,
    BALCONY.x1 - BALCONY.x0, 0.22, BALCONY.z1 - BALCONY.z0, { tex: 'deck' });
  for (const x of [BALCONY.x0 + 0.15, BALCONY.x1 - 0.15]) {
    piece(x, 0, BALCONY.z1 - 0.15, 0.24, UY - 0.22, 0.24, M.log, true);
    box(x, UY - 0.55, BALCONY.z1 - 0.55, 0.14, 0.14, 1.1, M.walnut, { rx: 0.7 }); // brace
  }
  const rail = (cx, cz, w, d) => {
    box(cx, UY + 0.92, cz, w, 0.09, d, M.walnut);
    box(cx, UY + 0.48, cz, w === 0.09 ? 0.06 : w, 0.06, d === 0.09 ? 0.06 : d, M.walnut);
    solid(cx, cz, Math.max(w, 0.14), Math.max(d, 0.14), UY, UY + 1.0);
  };
  rail((BALCONY.x0 + BALCONY.x1) / 2, BALCONY.z1 - 0.06, BALCONY.x1 - BALCONY.x0, 0.09);
  rail(BALCONY.x0 + 0.06, (BALCONY.z0 + BALCONY.z1) / 2, 0.09, BALCONY.z1 - BALCONY.z0);
  rail(BALCONY.x1 - 0.06, (BALCONY.z0 + BALCONY.z1) / 2, 0.09, BALCONY.z1 - BALCONY.z0);
  for (let x = BALCONY.x0 + 0.1; x <= BALCONY.x1; x += 0.85)
    box(x, UY, BALCONY.z1 - 0.06, 0.08, 0.92, 0.08, M.walnut);
  // Open terrace furnishing: rug, writing desk + chair facing the
  // view (east), tea table + chairs (west), planters along the rail,
  // bench chest, flower pots and hanging lanterns.
  box(15.2, UY + 0.01, BALCONY.z1 - 1.05, 4.6, 0.03, 1.7, M.paint(0x7a4a3a));
  box(15.2, UY + 0.04, BALCONY.z1 - 1.05, 4.2, 0.012, 1.35, M.paint(0x9a6a4a));
  // Writing desk by the rail, chair behind it.
  piece(17.15, UY + 0.76, BALCONY.z1 - 0.62, 1.7, 0.09, 0.8, M.walnut);
  for (const [x, z] of [[16.45, BALCONY.z1 - 0.92], [17.85, BALCONY.z1 - 0.92], [16.45, BALCONY.z1 - 0.32], [17.85, BALCONY.z1 - 0.32]])
    box(x, UY, z, 0.1, 0.76, 0.1, M.walnut);
  box(17.0, UY + 0.85, BALCONY.z1 - 0.62, 0.8, 0.025, 0.55, M.paint(0xe8dcbc), { ry: -0.1 });
  box(17.62, UY + 0.85, BALCONY.z1 - 0.5, 0.34, 0.07, 0.26, M.paint(0x2e6f8e));
  box(16.55, UY + 0.85, BALCONY.z1 - 0.85, 0.09, 0.2, 0.09, M.paint(0xf2ead8));
  box(16.55, UY + 1.05, BALCONY.z1 - 0.85, 0.05, 0.09, 0.05, M.glow(0xffc46b, 1.7));
  piece(17.15, UY + 0.46, BALCONY.z1 - 1.35, 0.56, 0.09, 0.52, M.paint(0x3a6a7a));
  box(17.15, UY + 0.55, BALCONY.z1 - 1.58, 0.56, 0.72, 0.09, M.walnut);
  for (const [x, z] of [[16.95, BALCONY.z1 - 1.52], [17.35, BALCONY.z1 - 1.52], [16.95, BALCONY.z1 - 1.18], [17.35, BALCONY.z1 - 1.18]])
    box(x, UY, z, 0.08, 0.46, 0.08, M.walnut);
  // Tea table and two chairs (west end).
  piece(12.95, UY + 0.62, BALCONY.z1 - 1.0, 0.95, 0.08, 0.95, M.oak);
  box(12.95, UY, BALCONY.z1 - 1.0, 0.16, 0.62, 0.16, M.walnut);
  box(12.8, UY + 0.7, BALCONY.z1 - 1.1, 0.16, 0.14, 0.16, M.paint(0xe8e2d2)); // teapot
  box(13.18, UY + 0.7, BALCONY.z1 - 0.85, 0.13, 0.1, 0.13, M.paint(0xc23b4e)); // cup
  for (const [x, z, ry] of [[12.15, BALCONY.z1 - 1.0, Math.PI / 2], [13.75, BALCONY.z1 - 1.0, -Math.PI / 2]]) {
    piece(x, UY + 0.44, z, 0.52, 0.08, 0.5, M.paint(0x8a5a3a));
    box(x + Math.sin(ry) * -0.24, UY + 0.52, z, 0.08, 0.66, 0.5, M.walnut);
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18])
      box(x + dx, UY, z + dz, 0.07, 0.44, 0.07, M.walnut);
  }
  // Planters + flowers along the front rail, bench chest, pots.
  for (const x of [13.7, 16.3]) {
    piece(x, UY, BALCONY.z1 - 0.38, 1.1, 0.42, 0.42, M.walnut);
    box(x, UY + 0.42, BALCONY.z1 - 0.38, 1.0, 0.34, 0.34, M.leaf(0x4e7d3a));
    for (let i = 0; i < 5; i++)
      box(x - 0.48 + i * 0.24, UY + 0.76, BALCONY.z1 - 0.38, 0.13, 0.13, 0.13,
        M.paint([0xc23b4e, 0xe8b13c, 0xe8e2f2, 0xd96a8a, 0xe87a3c][i]));
  }
  piece(18.0, UY, BALCONY.z0 + 0.55, 0.62, 0.5, 1.15, M.oak);
  box(18.0, UY + 0.5, BALCONY.z0 + 0.55, 0.68, 0.09, 1.2, M.walnut);
  for (const [x, z] of [[12.15, BALCONY.z0 + 0.45], [12.15, BALCONY.z1 - 0.45]]) {
    piece(x, UY, z, 0.42, 0.4, 0.42, M.paint(0xa85f3d));
    box(x, UY + 0.4, z, 0.56, 0.58, 0.56, M.leaf(0x548544));
  }
  // Telescope on a tripod at the rail, aimed over the pool.
  box(12.35, UY + 0.95, BALCONY.z1 - 0.85, 0.16, 0.16, 0.85, M.paint(0xb08a3c), { rx: -0.35 });
  for (const dx of [-0.22, 0.22]) box(12.35 + dx, UY, BALCONY.z1 - 0.95, 0.07, 0.95, 0.07, M.walnut, { rz: dx > 0 ? 0.25 : -0.25 });
  box(12.35, UY, BALCONY.z1 - 0.62, 0.07, 0.95, 0.07, M.walnut, { rx: 0.25 });

  // ---------- Roof ----------
  const ridgeY = 8.75, eaveY = WALL_TOP - 0.08, eaveX = 4.65;
  const ang = Math.atan2(ridgeY - eaveY, eaveX), slopeLen = Math.hypot(eaveX, ridgeY - eaveY) + 0.35;
  for (const sign of [-1, 1]) {
    box(CX + sign * eaveX / 2, (ridgeY + eaveY) / 2 - 0.09, CZ, slopeLen, 0.18, T.z1 - T.z0 + 1.1,
      { top: 'deepslate', bottom: 'walnut', side: 'black_metal', tint: 0xb4bac2 }, { rz: -sign * ang });
    // Rafter tails under the eaves.
    for (let z = T.z0 - 0.2; z <= T.z1 + 0.3; z += 1.15)
      box(CX + sign * (eaveX - 0.25), eaveY - 0.28, z, 0.85, 0.13, 0.14, M.walnut, { rz: -sign * ang });
    // Bargeboards on both gables.
    for (const z of [T.z0 - 0.52, T.z1 + 0.52])
      box(CX + sign * eaveX / 2, (ridgeY + eaveY) / 2 - 0.22, z, slopeLen, 0.3, 0.1, M.walnut, { rz: -sign * ang });
  }
  box(CX, ridgeY - 0.02, CZ, 0.5, 0.16, T.z1 - T.z0 + 1.15, M.black); // ridge cap
  // Gable infill, stepped to the pitch, with a small south window.
  for (const z of [S, N]) {
    for (let i = 0; i < 7; i++) {
      const w = (T.x1 - T.x0) * (1 - i / 7.5);
      box(CX, WALL_TOP + i * 0.3, z, w, 0.32, 0.32, M.plaster);
    }
    box(CX, WALL_TOP, z, 0.2, ridgeY - WALL_TOP - 0.15, 0.4, M.walnut);
  }
  window_('x', S, CX, 0.85, WALL_TOP + 0.55, WALL_TOP + 1.45);
  // Stone chimney through the east slope.
  piece(17.6, 5.4, -21.5, 0.85, 3.6, 0.85, M.stoneBrick);
  box(17.6, 9.0, -21.5, 1.05, 0.16, 1.05, M.stoneDark);
  box(17.6, 9.16, -21.5, 0.55, 0.22, 0.55, M.black);

  // ---------- Vines, lanterns, exterior dressing ----------
  const vine = (x, y, z, w, h, d, tint = 0x47753c) => box(x, y, z, w, h, d, M.leaf(tint));
  vine(11.45, 0.1, T.z1 + 0.06, 0.85, 2.9, 0.14);
  vine(12.15, 0.1, T.z1 + 0.06, 0.55, 1.9, 0.14, 0x548544);
  vine(18.55, 0.1, T.z1 + 0.06, 0.7, 2.4, 0.14);
  vine(T.x1 + 0.06, 0.1, -17.2, 0.14, 3.1, 0.95);
  vine(T.x1 + 0.06, 0.1, -22.6, 0.14, 2.2, 0.7, 0x548544);
  vine(T.x0 - 0.06, 0.1, -16.4, 0.14, 2.6, 0.8);
  function lantern(x, y, z, hang = 0) {
    if (hang) box(x, y + 0.32, z, 0.05, hang, 0.05, M.black);
    box(x, y + 0.26, z, 0.3, 0.07, 0.3, M.black);
    box(x, y, z, 0.24, 0.28, 0.24, M.glow());
    box(x, y - 0.05, z, 0.3, 0.06, 0.3, M.black);
  }
  lantern(13.95, 2.15, T.z1 + 0.32);
  lantern(16.05, 2.15, T.z1 + 0.32);
  lantern(BALCONY.x0 + 0.35, UY + 1.55, BALCONY.z1 - 0.35, 0.5);
  lantern(BALCONY.x1 - 0.35, UY + 1.55, BALCONY.z1 - 0.35, 0.5);
  bake('tower-door', 15, 2.4, T.z1 + 0.8, 1.5, 8);
  bake('tower-balcony', 15.5, UY + 1.9, BALCONY.z1, 1.4, 8);
  // Signpost, shrubs and rocks at the foot.
  piece(13.2, 0, -13.6, 0.14, 1.7, 0.14, M.walnut, true);
  box(13.2, 1.28, -13.6, 1.05, 0.4, 0.08, M.oak, { ry: 0.35 });
  box(13.2, 1.36, -13.53, 0.85, 0.1, 0.03, M.glow(0xffe4ba, 0.7), { ry: 0.35 });
  for (const [x, z, s] of [[10.6, -15.6, 1.1], [19.5, -16.2, 1.25], [19.6, -22.8, 1.0], [10.5, -22.4, 0.9]]) {
    piece(x, 0, z, s, s * 0.72, s * 0.85, M.leaf(0x416f38), true);
    box(x + 0.18, s * 0.62, z - 0.1, s * 0.62, s * 0.45, s * 0.55, M.leaf(0x4f8142));
  }
  for (const [x, z, s] of [[10.7, -18.6, 0.85], [19.5, -19.6, 0.7], [12.1, -13.9, 0.55]])
    piece(x, -0.12, z, s, s * 0.55, s * 0.8, M.stone, true);

  // ---------- Ground floor: storage room ----------
  box(14.7, GY + 0.01, -19.3, 4.4, 0.035, 5.6, M.paint(0x9c3d34)); // red rug
  box(14.7, GY + 0.045, -19.3, 3.9, 0.012, 5.1, M.paint(0xb8563f));
  const crate = (x, y, z, s = 0.78, nav = true) => {
    piece(x, y, z, s, s, s, M.oak, nav && y < 0.5);
    box(x, y + s * 0.42, z + s / 2 + 0.012, s * 0.92, 0.09, 0.025, M.walnut);
    box(x, y + s * 0.42, z - s / 2 - 0.012, s * 0.92, 0.09, 0.025, M.walnut);
  };
  const barrel = (x, z) => {
    piece(x, GY, z, 0.66, 0.92, 0.66, M.log, true);
    for (const y of [0.18, 0.72]) box(x, GY + y, z, 0.72, 0.08, 0.72, M.black);
    box(x, GY + 0.92, z, 0.58, 0.05, 0.58, { tex: 'log_top' });
  };
  // Crates and barrels along the west wall (the east side is now
  // the stair entrance and flight one) and under flight two.
  crate(11.95, GY, -16.6); crate(11.95, GY + 0.78, -16.6, 0.7); crate(11.95, GY, -17.55);
  crate(11.95, GY, -18.5); crate(12.85, GY, -16.6, 0.66);
  barrel(11.9, -19.7); barrel(11.9, -20.55); barrel(12.75, -20.15);
  crate(15.2, GY, -23.05, 0.72); crate(14.35, GY, -23.05, 0.66);
  barrel(13.45, -23.1);
  // Apple crate and sacks by the door.
  crate(16.15, GY, -17.1, 0.72);
  for (let i = 0; i < 6; i++)
    box(15.92 + (i % 3) * 0.23, GY + 0.72, -17.23 + Math.floor(i / 3) * 0.24, 0.17, 0.17, 0.17, M.paint(0xc23b2e));
  piece(13.35, GY, -15.95, 0.62, 0.72, 0.55, M.paint(0xb49a6b), true);
  piece(13.3, GY + 0.62, -16.0, 0.5, 0.45, 0.45, M.paint(0xa68a5c));
  // Furnace against the west wall, mouth glowing east.
  piece(11.95, GY, -22.15, 0.95, 1.25, 1.15, M.stoneDark, true);
  box(12.45, GY + 0.22, -22.15, 0.06, 0.55, 0.62, M.black);
  box(12.49, GY + 0.3, -22.15, 0.04, 0.34, 0.44, M.glow(0xff9a3c, 1.6));
  box(11.8, GY + 1.25, -22.15, 0.5, 1.9, 0.5, M.stoneBrick);
  bake('tower-furnace', 12.9, 1.0, -22.15, 1.6, 7);
  // Workbench with tools along the south wall, west of the door.
  piece(13.5, GY + 0.82, -15.95, 1.5, 0.1, 0.85, M.oak, true);
  for (const [x, z] of [[12.85, -16.25], [14.15, -16.25], [12.85, -15.65], [14.15, -15.65]])
    box(x, GY, z, 0.11, 0.82, 0.11, M.walnut);
  box(13.15, GY + 0.92, -16.0, 0.55, 0.07, 0.3, M.steel); // tool blank
  box(13.85, GY + 0.92, -15.9, 0.34, 0.16, 0.24, M.paint(0x7a4a2a)); // mallet head
  box(13.85, GY + 0.92, -16.18, 0.07, 0.06, 0.34, M.walnut);
  box(13.45, GY + 0.92, -16.22, 0.4, 0.05, 0.28, M.paint(0x2e6f8e)); // book
  // Chest, shelf with jars, potted plants, hanging lanterns.
  piece(15.55, GY, -21.75, 1.25, 0.68, 0.8, M.walnut, true);
  box(15.55, GY + 0.68, -21.75, 1.32, 0.12, 0.87, M.oak);
  box(15.55, GY + 0.42, -21.32, 0.18, 0.24, 0.05, M.steel);
  box(11.58, GY + 1.55, -18.6, 0.34, 0.08, 2.4, M.walnut);
  for (let i = 0; i < 5; i++)
    box(11.58, GY + 1.63, -19.55 + i * 0.48, 0.24, 0.36, 0.24, M.paint([0xb8563f, 0x7a9a52, 0xd9b45c, 0x8a5a8e, 0x4a7a9e][i]));
  for (const [x, z] of [[14.15, -20.85]]) {
    piece(x, GY, z, 0.42, 0.4, 0.42, M.paint(0xa85f3d), true);
    box(x, GY + 0.4, z, 0.55, 0.55, 0.55, M.leaf(0x4e7d3a));
  }
  lantern(15.6, 2.45, -19.3, 0.55);
  lantern(13.2, 2.3, -20.6, 0.6);
  lantern(17.6, 2.3, -17.4, 0.6);
  lantern(15.6, 2.45, -16.6, 0.55);
  lantern(15.6, 2.45, -22.0, 0.55);
  bake('tower-ground', 15.4, 2.6, -19.4, 3.4, 12);
  bake('tower-ground-2', 16.5, 2.4, -16.8, 2.2, 9);
  // --- Extra ground-floor detail (concept image 1) ---
  // Item frames on the west wall: sword and map, like the concept.
  for (const [y, tint] of [[2.05, 0x63d8d2], [1.3, 0x7fa8c9]]) {
    box(IN.x0 + 0.06, GY + y, -21.15, 0.07, 0.68, 0.68, M.oak);
    box(IN.x0 + 0.11, GY + y + 0.08, -21.15, 0.04, 0.52, 0.52, M.paint(tint));
  }
  box(IN.x0 + 0.14, GY + 2.22, -21.15, 0.04, 0.09, 0.5, M.paint(0xb9bec4), { rx: 0.6 });
  // North-wall shelf with books, jars and a candle; hanging herbs.
  box(15.9, GY + 1.95, IN.z0 + 0.2, 2.6, 0.08, 0.36, M.walnut);
  for (let i = 0; i < 7; i++)
    box(14.85 + i * 0.19, GY + 2.03, IN.z0 + 0.2, 0.15, 0.42, 0.26,
      M.paint([0xa8323a, 0x2e6f8e, 0x4a7a3a, 0xd9b45c, 0x6a3a5a, 0xb8563f, 0x3a6a7a][i]));
  for (let i = 0; i < 3; i++)
    box(16.45 + i * 0.34, GY + 2.03, IN.z0 + 0.2, 0.24, 0.34, 0.24, M.paint([0xb8563f, 0x7a9a52, 0xd9b45c][i]));
  for (const x of [14.2, 14.65, 17.35]) {
    box(x, GY + 2.35, IN.z0 + 0.22, 0.05, 0.35, 0.05, M.black);
    box(x, GY + 1.95, IN.z0 + 0.22, 0.3, 0.42, 0.3, M.leaf(0x5a8a44));
  }
  // Anvil, grindstone and cauldron near the furnace.
  piece(13.15, GY + 0.42, -22.15, 0.85, 0.34, 0.42, M.steel, true);
  box(13.15, GY, -22.15, 0.5, 0.42, 0.4, M.stoneDark);
  box(13.68, GY + 0.5, -22.15, 0.34, 0.2, 0.3, M.steel);
  piece(13.05, GY + 0.55, -21.05, 0.18, 0.75, 0.75, M.stone, true);
  box(13.05, GY, -21.05, 0.55, 0.55, 0.2, M.walnut);
  piece(16.35, GY, -20.6, 0.78, 0.72, 0.78, M.black, true);
  box(16.35, GY + 0.72, -20.6, 0.66, 0.06, 0.66, M.paint(0x3a7ab8));
  // Small table with bread, apples and candle + two stools (east side).
  piece(15.1, GY + 0.74, -18.9, 1.25, 0.09, 0.95, M.oak, true);
  for (const [x, z] of [[14.6, -19.25], [15.6, -19.25], [14.6, -18.55], [15.6, -18.55]])
    box(x, GY, z, 0.1, 0.74, 0.1, M.walnut);
  box(14.85, GY + 0.83, -19.0, 0.52, 0.2, 0.3, M.paint(0xd9a860)); // bread
  for (let i = 0; i < 3; i++) box(15.35 + i * 0.2, GY + 0.83, -18.72, 0.15, 0.15, 0.15, M.paint(0xc23b2e));
  box(15.45, GY + 0.83, -19.2, 0.09, 0.24, 0.09, M.paint(0xf2ead8));
  box(15.45, GY + 1.07, -19.2, 0.05, 0.09, 0.05, M.glow(0xffc46b, 1.7));
  for (const z of [-19.85, -17.95]) {
    piece(15.1, GY + 0.44, z, 0.52, 0.09, 0.5, M.walnut, true);
    for (const dx of [-0.19, 0.19]) for (const dz of [-0.17, 0.17])
      box(15.1 + dx, GY, z + dz, 0.08, 0.44, 0.08, M.walnut);
  }
  // More crates/barrels, firewood stack, weapon rack on east wall.
  crate(16.35, GY, -19.55, 0.72); barrel(12.8, -22.9);
  for (let i = 0; i < 6; i++)
    box(12.0 + (i % 2) * 0.34, GY + Math.floor(i / 2) * 0.3, -23.15, 0.3, 0.28, 0.8, M.log);
  box(IN.x0 + 0.07, GY + 1.25, -17.05, 0.08, 1.25, 1.15, M.walnut);
  for (let i = 0; i < 3; i++) {
    box(IN.x0 + 0.16, GY + 1.35, -17.38 + i * 0.34, 0.06, 0.95, 0.09,
      M.paint([0x63d8d2, 0xb9bec4, 0xd9a83c][i]), { rx: i === 1 ? -0.18 : 0.18 });
  }
  // Windowsill flower pots + rug cushions.
  for (const x of [12.3, 17.7]) {
    box(x, 1.42, S, 0.34, 0.26, 0.3, M.paint(0xa85f3d));
    box(x, 1.68, S, 0.4, 0.34, 0.36, M.leaf(0x548544));
    box(x, 2.02, S, 0.15, 0.15, 0.15, M.paint(0xc23b4e));
  }
  piece(14.35, GY + 0.06, -20.9, 0.72, 0.22, 0.72, M.paint(0x3a6a7a), true);
  piece(14.4, GY + 0.06, -17.7, 0.72, 0.22, 0.72, M.paint(0xd9b45c), true);
  // Interior vines in the corners.
  vine(IN.x0 + 0.09, GY, -23.2, 0.16, 2.7, 0.8);
  vine(IN.x1 - 0.09, GY, -15.75, 0.16, 2.3, 0.55, 0x548544);
  vine(13.1, GY, IN.z0 + 0.09, 0.75, 2.5, 0.16);
  // The cat, asleep on the rug (a voxel stand-in for 十一）.
  {
    const x = 14.2, z = -17.9, y = GY + 0.06, fur = M.paint(0x8a8d91), dark = M.paint(0x5d6066);
    box(x, y, z, 0.62, 0.26, 0.4, fur);
    box(x + 0.38, y + 0.05, z, 0.34, 0.3, 0.34, fur);
    box(x + 0.3, y + 0.35, z - 0.1, 0.1, 0.14, 0.08, dark);
    box(x + 0.3, y + 0.35, z + 0.1, 0.1, 0.14, 0.08, dark);
    box(x + 0.56, y + 0.12, z, 0.05, 0.09, 0.14, M.paint(0xe8a0a8)); // pink nose
    box(x - 0.48, y + 0.04, z + 0.16, 0.42, 0.09, 0.11, dark, { ry: 0.5 }); // tail
    for (const dz of [-0.13, 0.13]) box(x + 0.22, y, z + dz, 0.3, 0.1, 0.11, M.paint(0xf2f0ea)); // white paws
  }

  // ---------- Upper floor: bedroom ----------
  box(14.6, UY + 0.01, -19.6, 4.2, 0.035, 5.2, M.paint(0x8e3a44)); // rug
  box(14.6, UY + 0.045, -19.6, 3.7, 0.012, 4.7, M.paint(0xa84a52));
  // Red bed on the east side of the main slab (north of it is the
  // flight-two stairwell), headboard against the guard rail.
  piece(15.85, UY, -20.55, 1.7, 0.42, 2.9, M.walnut);
  box(15.85, UY + 0.42, -20.55, 1.58, 0.26, 2.78, M.paint(0xf0e9dc));
  box(15.85, UY + 0.68, -19.95, 1.58, 0.14, 1.75, M.paint(0xb03036));
  box(15.85, UY + 0.68, -21.65, 1.25, 0.18, 0.55, M.paint(0xf7f3e8));
  box(15.85, UY, -22.05, 1.7, 1.15, 0.14, M.walnut); // headboard
  piece(17.15, UY, -21.65, 0.5, 0.55, 0.5, M.oak); // nightstand (east side)
  lantern(17.15, UY + 0.62, -21.65);
  // Bookshelf along the north guard rail, west of the bed.
  piece(13.55, UY, -21.95, 2.2, 2.35, 0.55, M.books);
  box(13.55, UY + 2.35, -21.95, 2.3, 0.09, 0.62, M.walnut);
  // Map desk by the balcony door, with map, book and candle.
  piece(16.7, UY + 0.76, -16.15, 1.9, 0.09, 0.95, M.walnut);
  for (const [x, z] of [[15.9, -16.5], [17.5, -16.5], [15.9, -15.8], [17.5, -15.8]])
    box(x, UY, z, 0.1, 0.76, 0.1, M.walnut);
  box(16.55, UY + 0.85, -16.15, 1.05, 0.025, 0.7, M.paint(0xe8dcbc), { ry: 0.12 }); // map
  box(16.55, UY + 0.875, -16.15, 0.7, 0.012, 0.08, M.paint(0x9a7a4a), { ry: 0.5 });
  box(17.2, UY + 0.85, -15.95, 0.36, 0.07, 0.28, M.paint(0x6a3a5a)); // book
  box(16.05, UY + 0.85, -16.45, 0.09, 0.22, 0.09, M.paint(0xf2ead8)); // candle
  box(16.05, UY + 1.07, -16.45, 0.05, 0.09, 0.05, M.glow(0xffc46b, 1.7));
  piece(17.3, UY, -17.15, 0.58, 0.09, 0.55, M.paint(0xa8323a)); // chair seat
  box(17.3, UY + 0.09, -17.42, 0.58, 0.75, 0.09, M.walnut);
  for (const [x, z] of [[17.08, -17.32], [17.52, -17.32], [17.08, -16.98], [17.52, -16.98]])
    box(x, UY, z, 0.08, 0.5, 0.08, M.walnut);
  // Tool display on the north wall: sword, pickaxes, shield.
  box(13.9, UY + 1.05, IN.z0 + 0.06, 1.7, 1.7, 0.08, M.stoneDark);
  const tool = (x, y, tint, rz) => {
    box(x, y, IN.z0 + 0.16, 0.09, 0.85, 0.06, M.paint(tint), { rz });
    box(x, y + 0.72, IN.z0 + 0.16, 0.42, 0.09, 0.06, M.paint(0x8a6a42), { rz });
  };
  tool(13.45, UY + 1.35, 0x63d8d2, 0.5); // diamond sword
  tool(14.05, UY + 1.35, 0xb9bec4, -0.5); // iron pick
  tool(13.45, UY + 0.55, 0xd9a83c, -0.45); // gold pick
  box(14.35, UY + 0.62, IN.z0 + 0.16, 0.52, 0.68, 0.07, M.paint(0xa8323a)); // shield
  box(14.35, UY + 0.62, IN.z0 + 0.21, 0.14, 0.68, 0.03, M.paint(0xf0e9dc));
  box(14.35, UY + 0.92, IN.z0 + 0.21, 0.52, 0.14, 0.03, M.paint(0xf0e9dc));
  // Chest, plant, lanterns, picture.
  piece(13.6, UY, -16.1, 1.2, 0.62, 0.75, M.walnut);
  box(13.6, UY + 0.62, -16.1, 1.27, 0.11, 0.82, M.oak);
  piece(16.85, UY, -18.55, 0.42, 0.4, 0.42, M.paint(0xa85f3d));
  box(16.85, UY + 0.4, -18.55, 0.58, 0.6, 0.58, M.leaf(0x4e7d3a));
  box(IN.x0 + 0.07, UY + 1.5, -17.6, 0.07, 0.85, 1.15, M.walnut);
  box(IN.x0 + 0.12, UY + 1.58, -17.6, 0.04, 0.7, 1.0, M.paint(0x7fa8c9));
  lantern(14.6, UY + 2.35, -19.6, 0.6);
  lantern(13.6, UY + 2.2, -21.8, 0.65);
  lantern(16.1, UY + 2.3, -17.2, 0.6);
  lantern(15.0, UY + 2.45, -16.2, 0.5);
  bake('tower-upper', 14.6, UY + 2.5, -19.6, 3.4, 12);
  bake('tower-upper-2', 15.8, UY + 2.3, -16.6, 2.2, 9);
  // --- Extra upper-floor detail (concept image 2) ---
  // Second bookshelf + wardrobe on the west/north walls.
  piece(13.35, UY, -20.9, 0.55, 2.2, 1.9, M.books);
  box(13.35, UY + 2.2, -20.9, 0.62, 0.09, 2.0, M.walnut);
  piece(11.75, UY, -18.55, 0.62, 2.25, 1.35, M.walnut);
  box(11.75, UY + 2.25, -18.55, 0.7, 0.1, 1.45, M.oak);
  for (const dz of [-0.16, 0.16]) box(12.1, UY + 1.05, -18.55 + dz, 0.06, 0.34, 0.07, M.steel);
  box(12.08, UY + 0.12, -18.55, 0.04, 0.05, 1.2, M.oak);
  // Armchair + side table + floor lantern by the east window.
  piece(13.6, UY + 0.42, -18.35, 0.95, 0.24, 0.9, M.paint(0x7a3a44));
  box(13.6, UY, -18.35, 0.9, 0.42, 0.85, M.walnut);
  box(13.6, UY + 0.42, -18.82, 0.95, 0.85, 0.18, M.paint(0x8e4450));
  for (const dx of [-0.52, 0.52]) box(13.6 + dx, UY + 0.55, -18.35, 0.18, 0.32, 0.85, M.paint(0x8e4450));
  piece(12.7, UY + 0.58, -18.35, 0.5, 0.08, 0.5, M.oak);
  box(12.7, UY, -18.35, 0.13, 0.58, 0.13, M.walnut);
  box(12.7, UY + 0.66, -18.35, 0.34, 0.06, 0.26, M.paint(0x4a7a3a));
  lantern(12.55, UY + 0.95, -17.55);
  box(12.55, UY, -17.55, 0.09, 0.95, 0.09, M.black);
  // Desk + chair by the south opening (window desk, west side),
  // facing out over the terrace.
  piece(13.15, UY + 0.76, -16.05, 1.75, 0.09, 0.9, M.oak);
  for (const [x, z] of [[12.4, -16.38], [13.9, -16.38], [12.4, -15.72], [13.9, -15.72]])
    box(x, UY, z, 0.1, 0.76, 0.1, M.walnut);
  box(13.05, UY + 0.85, -16.05, 0.85, 0.025, 0.6, M.paint(0xf2ead8), { ry: 0.08 });
  box(13.65, UY + 0.85, -15.85, 0.36, 0.07, 0.28, M.paint(0xa8323a));
  box(12.55, UY + 0.85, -16.3, 0.3, 0.3, 0.3, M.paint(0xa85f3d));
  box(12.55, UY + 1.15, -16.3, 0.4, 0.36, 0.4, M.leaf(0x548544));
  box(13.55, UY + 0.85, -16.32, 0.09, 0.22, 0.09, M.paint(0xf2ead8));
  box(13.55, UY + 1.07, -16.32, 0.05, 0.09, 0.05, M.glow(0xffc46b, 1.7));
  piece(12.35, UY + 0.46, -17.05, 0.58, 0.09, 0.55, M.paint(0xa8323a));
  box(12.35, UY + 0.55, -17.32, 0.58, 0.75, 0.09, M.walnut);
  for (const [x, z] of [[12.13, -17.22], [12.57, -17.22], [12.13, -16.88], [12.57, -16.88]])
    box(x, UY, z, 0.08, 0.46, 0.08, M.walnut);
  // Chest at the bed foot, slippers, books on nightstand, banner,
  // paintings, plant stands, candles along the opening.
  piece(16.45, UY, -18.55, 1.45, 0.55, 0.7, M.walnut);
  box(16.45, UY + 0.55, -18.55, 1.52, 0.1, 0.77, M.oak);
  for (const dx of [-0.22, 0.22]) box(15.35 + dx, UY + 0.02, -19.6, 0.2, 0.09, 0.42, M.paint(0xb03036));
  box(17.15, UY + 0.55, -21.65, 0.4, 0.09, 0.3, M.paint(0x2e6f8e));
  box(17.15, UY + 0.64, -21.65, 0.34, 0.08, 0.26, M.paint(0xd9b45c));
  box(18.55, UY + 1.15, -22.2, 0.07, 1.5, 0.85, M.paint(0xa8323a));
  box(18.5, UY + 1.72, -22.2, 0.04, 0.36, 0.36, M.paint(0xe8dcbc));
  box(IN.x1 - 0.07, UY + 1.6, -16.9, 0.07, 0.8, 1.05, M.walnut);
  box(IN.x1 - 0.12, UY + 1.68, -16.9, 0.04, 0.64, 0.9, M.paint(0x9ab87a));
  for (const [x, z] of [[12.05, -15.85]]) {
    piece(x, UY + 0.55, z, 0.5, 0.08, 0.5, M.walnut);
    box(x, UY, z, 0.12, 0.55, 0.12, M.walnut);
    box(x, UY + 0.63, z, 0.36, 0.32, 0.36, M.paint(0xa85f3d));
    box(x, UY + 0.95, z, 0.52, 0.55, 0.52, M.leaf(0x4e7d3a));
  }
  // String of small lanterns across the terrace opening.
  for (let i = 0; i < 7; i++) {
    const x = 12.85 + i * 0.75, sag = Math.sin(i / 6 * Math.PI) * 0.28;
    box(x, UY + 2.32 - sag, S + 0.3, 0.16, 0.2, 0.16, M.glow(0xffd9a0, 1.2));
  }
  bake('tower-terrace', 15, UY + 2.2, BALCONY.z1 - 0.6, 2.6, 10);

  // ---------- Christmas dressing (tower) ----------
  {
    const bulbCols = [0xff4a4a, 0xffc46b, 0x5ad06a, 0x5ab8ff, 0xff7ac2];
    const bulb = (x, y, z, i) => box(x, y, z, 0.13, 0.16, 0.13, M.glow(bulbCols[i % 5], 1.6));
    const gift = (x, y, z, s2, tint) => {
      piece(x, y, z, s2, s2 * 0.75, s2, M.paint(tint));
      box(x, y + s2 * 0.75, z, s2 + 0.04, 0.06, s2 * 0.3, M.paint(0xf2ead8));
      box(x, y + s2 * 0.75, z, s2 * 0.3, 0.06, s2 + 0.04, M.paint(0xf2ead8));
    };
    const miniTree = (x, y, z, h) => {
      piece(x, y, z, 0.42, 0.34, 0.42, M.paint(0xa8323a));
      box(x, y + 0.34, z, 0.16, 0.4, 0.16, M.walnut);
      const tiers = 4;
      for (let i = 0; i < tiers; i++) {
        const w = (1.25 - i * 0.26) * h, ty = y + 0.62 + i * 0.42 * h;
        box(x, ty, z, w, 0.5 * h, w, M.leaf(i % 2 ? 0x2e6b34 : 0x357a3c));
        box(x, ty + 0.5 * h, z, w * 0.92, 0.07, w * 0.92, M.paint(0xf4f7fa)); // snow
        for (let j = 0; j < 6; j++) {
          const a = j / 6 * Math.PI * 2 + i * 0.7;
          bulb(x + Math.cos(a) * w * 0.52, ty + 0.16, z + Math.sin(a) * w * 0.52, i * 6 + j);
        }
      }
      box(x, y + 0.62 + tiers * 0.42 * h, z, 0.3, 0.3, 0.3, M.glow(0xffd76b, 1.9), { ry: Math.PI / 4 }); // star
    };
    // Wreath on the front door + garland swag over it.
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2;
      box(15 + Math.cos(a) * 0.34, 1.62 + Math.sin(a) * 0.34, T.z1 + 0.1, 0.2, 0.2, 0.14, M.leaf(0x2e6b34));
      if (i % 2 === 0) bulb(15 + Math.cos(a) * 0.34, 1.62 + Math.sin(a) * 0.34, T.z1 + 0.2, i);
    }
    box(15, 1.18, T.z1 + 0.12, 0.3, 0.18, 0.1, M.paint(0xc23b4e)); // bow
    for (let i = 0; i <= 10; i++) {
      const x = 13.9 + i * 0.22, sag = Math.sin(i / 10 * Math.PI) * 0.3;
      box(x, 2.62 - sag, T.z1 + 0.14, 0.24, 0.2, 0.16, M.leaf(0x357a3c));
      bulb(x, 2.48 - sag, T.z1 + 0.2, i);
    }
    // String lights along the terrace rail and eave, snow on rail.
    for (let i = 0; i <= 16; i++) {
      const x = BALCONY.x0 + 0.2 + i * ((BALCONY.x1 - BALCONY.x0 - 0.4) / 16);
      bulb(x, UY + 0.78, BALCONY.z1 + 0.04, i);
    }
    box((BALCONY.x0 + BALCONY.x1) / 2, UY + 1.01, BALCONY.z1 - 0.06,
      BALCONY.x1 - BALCONY.x0, 0.07, 0.16, M.paint(0xf4f7fa));
    for (let i = 0; i <= 14; i++) {
      const x = 11.6 + i * 0.55;
      bulb(x, WALL_TOP - 0.32, T.z1 + 0.42, i + 2);
    }
    // Mini tree + gifts on the terrace west corner, tree in the
    // storage room by the west crates, gifts by the bed.
    miniTree(12.3, UY, -13.95, 0.8);
    gift(12.95, UY, -13.35, 0.38, 0xc23b4e);
    miniTree(12.05, GY, -15.9, 0.8);
    gift(12.7, GY, -16.45, 0.36, 0x357a3c);
    gift(12.05, UY, -20.1, 0.44, 0xc23b4e); gift(12.05, UY, -19.45, 0.34, 0x5a8a44);
    // Stockings on the north guard rail / tool-display wall.
    for (let i = 0; i < 3; i++) {
      const x = 13.2 + i * 0.55;
      box(x, UY + 1.55, IN.z0 + 0.22, 0.3, 0.62, 0.1, M.paint([0xc23b4e, 0x357a3c, 0xd9a83c][i]));
      box(x, UY + 2.12, IN.z0 + 0.22, 0.34, 0.14, 0.12, M.paint(0xf4f7fa));
      box(x + 0.14, UY + 1.55, IN.z0 + 0.22, 0.26, 0.2, 0.1, M.paint([0xc23b4e, 0x357a3c, 0xd9a83c][i]));
    }
    // Candy canes flanking the tower door path, snowman by the sign.
    for (const x of [13.85, 16.15]) {
      for (let i = 0; i < 5; i++)
        box(x, i * 0.24, -13.55, 0.15, 0.24, 0.15, M.paint(i % 2 ? 0xf4f7fa : 0xc23b4e));
      box(x + (x < 15 ? -0.14 : 0.14), 1.2, -13.55, 0.32, 0.15, 0.15, M.paint(0xc23b4e));
      solid(x, -13.55, 0.3, 0.3, 0, 1.35, true);
    }
    {
      const x = 12.15, z = -13.7;
      piece(x, 0, z, 0.95, 0.8, 0.95, M.paint(0xf4f7fa), true);
      box(x, 0.8, z, 0.68, 0.62, 0.68, M.paint(0xf8fbfd));
      box(x, 1.42, z, 0.48, 0.46, 0.48, M.paint(0xffffff));
      box(x, 1.62, z + 0.32, 0.12, 0.12, 0.34, M.paint(0xe07a2e)); // carrot
      for (const dx of [-0.12, 0.12]) box(x + dx, 1.78, z + 0.25, 0.07, 0.07, 0.05, M.black);
      box(x, 1.88, z, 0.62, 0.09, 0.62, M.paint(0xc23b4e)); // hat brim
      box(x, 1.97, z, 0.42, 0.4, 0.42, M.paint(0xc23b4e));
      box(x, 1.32, z, 0.56, 0.16, 0.56, M.paint(0x357a3c)); // scarf
      for (const dx of [-0.5, 0.5]) box(x + dx, 1.05, z, 0.55, 0.08, 0.08, M.walnut, { rz: dx > 0 ? -0.5 : 0.5 });
    }
    // Snow caps on signpost, shrubs and chimney.
    box(13.2, 1.72, -13.6, 1.1, 0.09, 0.14, M.paint(0xf4f7fa), { ry: 0.35 });
    box(17.6, 9.38, -21.5, 0.62, 0.1, 0.62, M.paint(0xf4f7fa));
    bake('tower-xmas', 15, UY + 1.8, BALCONY.z1 - 0.4, 2.0, 9);
    bake('tower-xmas-ground', 14.5, 2.2, -16.5, 1.6, 8);
  }

  const group = new THREE.Group(); group.name = 'tower';
  for (const mesh of B.build(materials)) group.add(mesh);
  // Rotate local south to world east and move to the coast:
  // world = R(local - centre) + TOWER_SITE, R = rotation.y of 90deg.
  group.rotation.y = Math.PI / 2;
  group.position.set(TOWER_SITE.x - CZ, 0, TOWER_SITE.z + CX);

  // ---------- Site interface (levels / collision / picking) ----------
  const inRect = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  const flight1Y = (z) => GY + (FLIGHT1.zBot - z) / (FLIGHT1.zBot - FLIGHT1.zTop) * (LAND_Y - GY);
  const flight2Y = (x) => LAND_Y + (FLIGHT2.xEast - x) / (FLIGHT2.xEast - FLIGHT2.xWest) * (UY - LAND_Y);
  function levels(wx, wz, out) {
    const { x, z } = toLocal(wx, wz);
    if (inRect({ ...IN, z1: T.z1 }, x, z)) out.push({ y: GY, site: 'tower' });
    if (x >= 14.3 && x <= 15.7) for (const st of stepTops)
      if (z >= st.z0 && z <= st.z1) out.push({ y: st.y, site: 'tower', tread: true });
    if (x >= FLIGHT1.x0 && x <= FLIGHT1.x1 && z >= FLIGHT1.zTop && z <= FLIGHT1.zBot)
      out.push({ y: flight1Y(z), site: 'tower', tread: true });
    if (inRect(LANDING, x, z)) out.push({ y: LAND_Y + 0.09, site: 'tower', tread: true });
    if (x >= FLIGHT2.xWest && x <= FLIGHT2.xEast && z >= FLIGHT2.z0 && z <= FLIGHT2.z1)
      out.push({ y: flight2Y(x), site: 'tower', tread: true });
    const upperMain = x >= IN.x0 && x <= FLIGHT1.x0 && z >= FLIGHT2.z1 && z <= T.z1;
    const arrival = x >= IN.x0 && x <= FLIGHT2.xWest && z >= IN.z0 && z <= FLIGHT2.z1;
    if (upperMain || arrival || inRect(BALCONY, x, z)) out.push({ y: UY, site: 'tower' });
  }
  const BODY = 1.8, RADIUS = 0.3;
  const obstructed = (wx, wz, feet) => { const { x, z } = toLocal(wx, wz); return solids.some(b =>
    x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.y0 < feet + BODY && b.y1 > feet + 0.05); };
  const collides = (wx, feet, wz) => { const { x, z } = toLocal(wx, wz); return solids.some(b =>
    x + RADIUS > b.x0 && x - RADIUS < b.x1 && z + RADIUS > b.z0 && z - RADIUS < b.z1 &&
    feet + BODY > b.y0 && feet < b.y1); };
  const insideSolid = (x, y, z, pad = 0) => solids.some(b =>
    x >= b.x0 - pad && x <= b.x1 + pad && z >= b.z0 - pad && z <= b.z1 + pad && y >= b.y0 - pad && y <= b.y1 + pad);
  function march(ray, from, to, step, pad) {
    const p = new THREE.Vector3();
    for (let t = from; t < to; t += step) {
      ray.at(t, p);
      if (insideSolid(p.x, p.y, p.z, pad)) return t;
    }
    return null;
  }
  const bounds = new THREE.Box3(
    new THREE.Vector3(T.x0 - 1, -1, T.z0 - 1),
    new THREE.Vector3(T.x1 + 1, ridgeY + 1, BALCONY.z1 + 1));
  const rayToLocal = (ray) => {
    const o = toLocal(ray.origin.x, ray.origin.z);
    return new THREE.Ray(
      new THREE.Vector3(o.x, ray.origin.y, o.z),
      new THREE.Vector3(-ray.direction.z, ray.direction.y, ray.direction.x).normalize());
  };
  function pick(worldRay) {
    const ray = rayToLocal(worldRay);
    const entry = new THREE.Vector3();
    const start = bounds.containsPoint(ray.origin) ? 0
      : ray.intersectBox(bounds, entry) ? ray.origin.distanceTo(entry) : -1;
    if (start < 0) return null;
    const t = march(ray, start, start + 60, 0.2, 0.02);
    if (t === null) return null;
    const lp = ray.at(t, new THREE.Vector3()), wp = toWorld(lp.x, lp.z);
    return { t, point: new THREE.Vector3(wp.x, lp.y, wp.z), site: 'tower' };
  }
  function viewBlock(origin, dir, length) {
    const ray = rayToLocal(new THREE.Ray(origin, dir));
    const t = march(ray, 1.1, length, 0.25, -0.08);
    return t === null ? Infinity : t;
  }

  const hotA = toWorld(T.x0, T.z0), hotB = toWorld(T.x1, BALCONY.z1);
  return {
    group,
    obstacles: navObstacles.map(rectToWorld),
    lighting: lighting.map(l => {
      const w = toWorld(l.position[0], l.position[2]);
      return { ...l, position: [w.x, l.position[1], w.z] };
    }),
    hotspot: { id: 'tower', box: new THREE.Box3(
      new THREE.Vector3(Math.min(hotA.x, hotB.x), 0, Math.min(hotA.z, hotB.z)),
      new THREE.Vector3(Math.max(hotA.x, hotB.x), ridgeY, Math.max(hotA.z, hotB.z))) },
    site: {
      levels, obstructed, collides, pick, viewBlock,
      spots: () => [toWorld(15, -13.6), toWorld(15.5, BALCONY.z1 - 0.7)],
    },
  };
}
