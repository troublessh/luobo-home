// Build Perrin's Mineshaft Starter Base. The engine calls build()
// once at boot.
import { buildIsland } from '@engine/world/terrain.js';
import { buildForest, buildTufts } from '@engine/world/landscape.js';
import { defineHouseBlocks, surfaceAt, buildShell } from './house.js';
import { furnish } from './furnish.js';
import { ISLAND, FOREST } from './layout.js';

export function build({ grid, layer, materials, stage }) {
  defineHouseBlocks(grid);
  buildIsland(grid, ISLAND, { surfaceAt });
  buildShell(grid);
  const forest = buildForest(grid, layer, FOREST);
  const furn = furnish({ layer });
  // Flowers and tall grass along the dirt path and around the yard.
  if (materials) {
    furn.planes.push(buildTufts(layer, materials, [
      { x: -3.5, z: 8.5, tile: 'flower_white' },
      { x: 3.5, z: 9.5, tile: 'flower_red' },
      { x: -4.5, z: 14.5, tile: 'flower_violet' },
      { x: 4.5, z: 15.5, tile: 'flower_white' },
      { x: -6.5, z: 5.5, tile: 'tall_grass' },
      { x: 9.5, z: 5.5, tile: 'tall_grass' },
      { x: -12.5, z: 8.5, tile: 'flower_white' },
      { x: 10.5, z: 12.5, tile: 'tall_grass' },
    ]));
  }
  return {
    batches: furn.batches, planes: furn.planes,
    obstacles: furn.obstacles,
    lights: furn.lights,
    bakes: furn.lighting,
    hotspots: furn.hotspots,
    surfaces: furn.surfaces, forest,
  };
}
