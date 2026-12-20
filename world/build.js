// Build Perrin's villa. The engine calls build() once at boot.
import { buildIsland } from '@engine/world/terrain.js';
import { buildForest, buildTufts } from '@engine/world/landscape.js';
import { defineHouseBlocks, surfaceAt, buildShell } from './house.js';
import { furnish } from './furnish.js';
import { buildMountain } from './mountain.js';
import { buildTower } from './tower.js';
import { ISLAND, FOREST } from './layout.js';

export function build({ grid, layer, materials, stage }) {
  defineHouseBlocks(grid);
  buildIsland(grid, ISLAND, { surfaceAt });
  buildShell(grid);
  const forest = buildForest(grid, layer, FOREST);
  const furn = furnish({ layer });
  // The back mountain: ground of its own, outside the block grid,
  // with its own stairs, route and summit (world/mountain.js).
  const mountain = buildMountain(layer, materials);
  stage.scene.add(mountain.group);
  // The stone lookout tower at the mountain foot (world/tower.js):
  // its own two walkable floors, offered as a site like the mountain.
  const tower = buildTower(layer, materials);
  stage.scene.add(tower.group);
  // Flowers and tall grass along the lawn edges and path, kept off
  // the terrace, pool deck and spawn axis.
  if (materials) {
    const tufts = [];
    const spots = [
      [-14.5, 6.5], [14.5, 6.5], [-14.5, 11.5], [14.5, 11.5],
      [-14.5, 16.5], [14.5, 16.5], [-7.5, 20.5], [7.5, 20.5],
      [-8.5, 24.5], [8.5, 24.5], [-3.5, 21.5], [3.5, 21.5],
      [-13.5, -4.5], [13.5, -4.5], [-13.5, -10.5], [13.5, -10.5],
    ];
    const tiles = ['flower_white', 'flower_violet', 'tall_grass', 'flower_red'];
    spots.forEach(([x, z], i) => tufts.push({ x, z, tile: tiles[i % tiles.length] }));
    furn.planes.push(buildTufts(layer, materials, tufts));
  }
  return {
    batches: furn.batches, planes: furn.planes,
    obstacles: [...furn.obstacles, ...tower.obstacles],
    lights: furn.lights,
    bakes: [...furn.lighting, ...tower.lighting],
    hotspots: [...furn.hotspots, tower.hotspot],
    surfaces: furn.surfaces, forest,
    sites: [mountain, tower.site],
    named: { mountain, tower: tower.site },
  };
}
