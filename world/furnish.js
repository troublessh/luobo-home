// Furniture for the Mineshaft Starter Base: a few readable pieces
// per station. The house is one ground floor: bedroom west (beds,
// bookshelves, gold blocks), storage east (chests, item frames,
// anvil, furnace), a hearth table in the middle. Outside: the crane
// with its hanging glowstone, the minecart track, copper golem
// figures, TNT by the mine mouth, crates and lamps in the yard.
// After DioRods' Mineshaft Starter Base. Credit: Dio Rods (@dio.rods).
import * as THREE from 'three';
import { BoxBatch } from '@engine/world/blocks.js';
import { HOUSE, BEDROOM, STORAGE, MINE, MINE_CHAMBER, CRANE_LAMP, GOLEMS, TRACK } from './layout.js';

const L = {
  wood: { tex: 'wood_panel' },
  floor: { tex: 'greige_floor' },
  panel: { tex: 'wood_panel' },
  stone: { tex: 'stone' },
  steel: { tex: 'steel' },
  silver: { tex: 'stainless', metal: true },
  plaster: { tex: 'plaster' },
  velvet: { tex: 'velvet' },
  linen: { tex: 'linen' },
  books: { tex: 'bookshelf' },
  log: { tex: 'log', top: 'log_top' },
  copper: { tex: 'paint', tint: 0xb87333 },
  copperDark: { tex: 'paint', tint: 0x8a5a28 },
  gold: { tex: 'paint', tint: 0xd4af37 },
  iron: { tex: 'paint', tint: 0xb8bcc0 },
  coal: { tex: 'paint', tint: 0x2c2c30 },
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
  const plane = (w, h, tex, x, y, z, ry = 0, glow = false, rx = 0) => {
    const mat = glow ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshLambertMaterial({ map: tex });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, 0, 'YXZ');
    mesh.receiveShadow = !glow; planes.push(mesh); return mesh;
  };

  // Two subdued realtime lights support moving characters. All
  // localized architectural light is baked.
  for (const [x, z, power] of [[-4, -5, 55], [3, -5, 45]]) {
    const light = new THREE.PointLight(0xffe6c4, 0, 24, 2);
    light.position.set(x, 4.5, z); light.userData = { base: power, day: 0.15, priority: 1 }; lights.push(light);
  }

  // Open front doors, swung back against the pillars.
  for (const x of [-1, 1]) batches.wallS.box(x, 0, 2.15, 0.12, 3, 0.2, L.steel);
  batches.wallS.box(0, 2.9, 2.15, 2.2, 0.1, 0.2, L.steel);

  // Bedroom, west room: two beds along the west wall, a rug between
  // them, bookshelves along the north wall with gold blocks on top.
  for (const z of [-8, -5]) {
    B.box(-8, 0, z, 1.6, 0.5, 2.6, L.wood);
    B.box(-8, 0.5, z, 1.5, 0.25, 2.5, L.linen);
    B.box(-8, 0.5, z - 1.1, 1.4, 0.18, 0.5, L.plaster);
    foot(-8, z, 1.7, 2.7);
  }
  B.box(-5, 0, -6.5, 3, 0.025, 2, L.velvet);
  for (const x of [-7, -5, -3]) {
    B.box(x, 0, -11.5, 1.4, 2.2, 0.5, L.books);
    B.box(x, 2.2, -11.5, 0.5, 0.4, 0.5, L.gold);
    foot(x, -11.5, 1.5, 0.6);
  }
  B.box(-2.5, 0, -10.5, 0.9, 0.9, 0.9, L.stone); foot(-2.5, -10.5, 1, 1);
  B.box(-2.5, 0.9, -10.5, 0.7, 0.15, 0.7, L.light(0x7a5cff, 1.2)); // enchanting table (real: y 69)
  // A decorative TNT block in the bedroom corner, as in the real
  // build (TNT at (-987, 77, -421), beside the gold blocks).
  B.box(-8.6, 0, -11.3, 0.7, 0.7, 0.7, L.paint(0xc0392b));
  B.box(-8.6, 0.25, -11.3, 0.72, 0.2, 0.72, L.plaster);
  foot(-8.6, -11.3, 0.8, 0.8);
  hot('bedroom', -6, 0, -6, 4, 1.5, 4);
  bake('bedroom', -5, 3, -7, 2.5, 10, [0, -1, 0]);

  // Storage, east room: chests along the north and east walls, item
  // frames above them (coloured panels), an anvil and a furnace.
  for (const x of [0, 2, 4]) {
    B.box(x, 0, -11.5, 1.2, 0.9, 0.7, L.wood);
    B.box(x, 0.9, -11.5, 1.2, 0.15, 0.7, L.steel);
    foot(x, -11.5, 1.3, 0.8);
  }
  for (const [x, tint] of [[0, 0xc0392b], [2, 0x16a085], [4, 0xf1c40f]]) {
    B.box(x, 1.4, -11.4, 0.9, 0.9, 0.08, L.paint(tint));
    B.box(x, 1.4, -11.35, 0.5, 0.5, 0.05, L.plaster);
  }
  B.box(6, 0, -9, 0.9, 0.9, 0.9, L.wood); foot(6, -9, 1, 1);
  B.box(6, 0, -7, 0.9, 0.9, 0.9, L.wood); foot(6, -7, 1, 1);
  B.box(5, 0, -4, 1, 0.9, 0.7, L.steel); foot(5, -4, 1.1, 0.8); // anvil
  B.box(5, 0.9, -4, 0.5, 0.3, 0.5, L.steel);
  B.box(3, 0, -4, 0.6, 1.1, 0.6, L.stone); foot(3, -4, 0.7, 0.7); // brewing stand (real: y 70)
  B.box(3, 1.1, -4, 0.5, 0.25, 0.5, L.light(0xff9a3c, 1));
  B.box(1, 0, -4, 1, 1.4, 0.8, L.stone); foot(1, -4, 1.1, 0.9); // furnace
  B.box(1, 1.4, -4, 1, 0.3, 0.8, L.coal);
  hot('storage', 3, 0, -6, 4, 1.5, 4);
  bake('storage', 3, 3, -7, 2.5, 10, [0, -1, 0]);

  // Middle of the house: a work table with a lantern, and a hearth
  // against the partition.
  B.box(-4, 0.76, -2, 2.4, 0.1, 1.2, L.wood);
  for (const x of [-5, -3]) B.box(x, 0, -2, 0.12, 0.76, 1, L.steel);
  foot(-4, -2, 2.5, 1.3);
  B.box(-4, 0.86, -2, 0.4, 0.35, 0.4, L.light(0xffe4ba));
  bake('table', -4, 1.6, -2, 1.2, 6, [0, -1, 0]);
  B.box(-1.5, 0, -7, 0.9, 1.2, 0.6, L.stone); foot(-1.5, -7, 1, 0.7);
  B.box(-1.5, 1.2, -7, 0.6, 0.4, 0.5, L.light(0xff9a3c, 1.4));
  bake('hearth', -1.5, 1.6, -7, 2, 8, [0, -1, 0.3]);
  hot('about', -4, 0, -4, 6, 2, 6);

  // Mine tunnel: torches along the walls, ore blocks in the chamber,
  // and a chest at the back. The tunnel floor is dirt (surfaceAt).
  for (const [x, z] of [[11, -14], [13, -17], [11, -19]]) {
    B.box(x, 1.6, z, 0.15, 0.4, 0.15, L.wood);
    B.box(x, 2, z, 0.3, 0.3, 0.3, L.light(0xffc46b, 1.2));
    bake(`mine-torch-${x}-${z}`, x, 2.1, z, 1, 5, [0, -1, 0]);
  }
  for (const [x, z, mat] of [[10.5, -19, L.gold], [13.5, -19, L.iron], [12, -19.5, L.coal]]) {
    B.box(x, 0.5, z, 0.6, 0.6, 0.6, mat);
    foot(x, z, 0.7, 0.7);
  }
  B.box(11, 0, -19, 1.2, 0.9, 0.7, L.wood); foot(11, -19, 1.3, 0.8);
  hot('blog', 12, 0, -14, 3, 2, 5);
  bake('mine', 12, 2.5, -17, 2, 9, [0, -1, 0]);

  // Crane: the jib's hanging rope and glowstone lamp, plus a minecart
  // hanging from the hook. The posts and jib are voxel (house.js).
  B.box(CRANE_LAMP.x, CRANE_LAMP.y + 1, CRANE_LAMP.z, 0.06, 1.9, 0.06, L.steel);
  B.box(CRANE_LAMP.x, CRANE_LAMP.y, CRANE_LAMP.z, 0.5, 0.5, 0.5, L.light(0xffe9a8, 1.6));
  bake('crane-lamp', CRANE_LAMP.x, CRANE_LAMP.y, CRANE_LAMP.z, 2.5, 11, [0, -1, 0]);
  B.box(15, 7.2, -4, 1.2, 0.5, 0.8, L.steel);
  B.box(15, 7.7, -4, 0.8, 0.3, 0.6, L.steel);
  hot('crane', 13, 0, -2, 4, 2, 4);

  // Minecart track: steel rails on wood sleepers, flat on the ground
  // so they never block walking. Yard run east, then north into the mine.
  const rail = (x, z, alongX) => {
    for (const d of [-0.35, 0.35]) {
      if (alongX) B.box(x, 0.06, z + d, 1, 0.05, 0.08, L.steel);
      else B.box(x + d, 0.06, z, 0.08, 0.05, 1, L.steel);
    }
  };
  for (let x = 2; x <= 12; x++) {
    rail(x, 6, true);
    if (x % 2 === 0) B.box(x, 0.03, 6, 0.9, 0.06, 1, L.wood);
  }
  for (let z = -11; z <= 6; z++) {
    rail(12, z, false);
    if ((z + 20) % 2 === 0) B.box(12, 0.03, z, 1, 0.06, 0.9, L.wood);
  }
  // A minecart parked on the yard run.
  B.box(6, 0.15, 6, 1.1, 0.45, 0.8, L.steel);
  B.box(6, 0.6, 6, 0.7, 0.25, 0.5, L.coal);

  // Copper golem figures: a copper body, head and arms, standing by
  // the front door and by the mine mouth.
  for (const g of GOLEMS) {
    B.box(g.x, 0, g.z, 0.7, 1.1, 0.5, L.copper);
    B.box(g.x, 1.1, g.z, 0.55, 0.5, 0.5, L.copper);
    B.box(g.x, 1.35, g.z, 0.4, 0.15, 0.4, L.copperDark);
    for (const dx of [-0.45, 0.45]) B.box(g.x + dx, 0.6, g.z, 0.15, 0.7, 0.15, L.copperDark);
    B.box(g.x, 1.15, g.z + 0.28, 0.3, 0.08, 0.05, L.light(0x9fd3ff, 0.8));
    foot(g.x, g.z, 0.9, 0.7);
  }

  // Yard: crates and barrels by the house, lamps along the path.
  for (const [x, z] of [[-11, 4], [-10, 4], [-10.5, 4]]) {
    B.box(x, 0, z, 0.8, 0.8, 0.8, L.wood);
    foot(x, z, 0.9, 0.9);
  }
  B.box(-10.5, 0.8, 4, 0.8, 0.7, 0.8, L.wood);
  for (const [x, z] of [[8, 4], [9, 4]]) {
    B.box(x, 0, z, 0.8, 0.9, 0.8, L.wood);
    foot(x, z, 0.9, 0.9);
  }
  for (const [x, z] of [[-3, 10], [3, 10], [-3, 18], [3, 18]]) {
    B.box(x, 0, z, 0.15, 2.2, 0.15, L.wood);
    B.box(x, 2.2, z, 0.45, 0.4, 0.45, L.light(0xffe4ba));
    foot(x, z, 0.3, 0.3);
    bake(`yard-lamp-${x}-${z}`, x, 2.4, z, 1.1, 7, [0, -1, 0]);
  }
  // Front-door and mine-mouth hotspots.
  hot('contact', 0, 0, 2, 3, 2.5, 1);
  hot('mailbox', -3, 0, 25.5, 2, 2, 1);
  hot('portal', 12, 0, 24, 2, 2.5, 1);

  return { batches, obstacles, lights, lighting, hotspots, planes, surfaces };
}
