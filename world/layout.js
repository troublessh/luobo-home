// Perrin's Home — a modern glass villa: light wood panels, black
// metal window frames, floor-to-ceiling glass, off-white plaster and
// a flat roof with a deep overhang. A blue pool, travertine terrace
// and trimmed lawn fill the foreground; the player spawns south of
// the pool looking north across the water at the lit facade.
//
// One block = one metre; x runs east, z runs south (towards the yard
// and the default camera), y is up. The ground is y = 0; the loft
// over the study is a second walkable layer at y = 4 (floorAt).
// Three rooms run west to east: study (works + notes),
// living room (about, with the pets' corner), gym. The mailbox and
// portal sit on the south lawn, either side of the entrance path.

export const ISLAND = { x0: -36, x1: 38, z0: -26, z1: 31 };

// Villa footprint 22x14 m, front (south) wall at z = 2, back (north)
// wall at z = -13. Two layers under a slim flat roof: walls 8 m high
// (y 0..7), ground floor 4 m, upper glass band above it, and a thin
// gabled standing-seam roof above (furniture planes in furnish.js,
// ridge y = 10.35) so the roof reads as a designed feature, not a lid. Proportions follow the loft
// pattern in SinMu-L/homecraft (MIT): a walkable mezzanine at y = 4
// reached by a straight stair, here over the study's north half.
export const HOUSE = { x0: -11, x1: 11, z0: -12, z1: 2, height: 8 };
export const LOFT = { x0: -11, x1: -4, z0: -12, z1: -5, y: 4 };
export const STAIRS = { x0: -6.5, x1: -4.2, z0: -5, z1: 1 };
// Surroundings, after the reference site's map: back mountain north
// (world/mountain.js: peak 23 m at (2, -48), trailhead behind the
// villa), garage west, court east, coffee bar south-west, pool south.
export const MOUNTAIN = { x: 2, z: -48, r: 26, h: 23, trailhead: { x: 2, z: -20.6 } };
// Stone lookout tower (world/tower.js; a site with its own two
// floors, like the mountain). TOWER is the local build footprint;
// the finished tower is rotated 90 degrees and set down on the
// east coast at TOWER_SITE, so its open terrace faces the sea.
export const TOWER = { x0: 11, x1: 19, z0: -24, z1: -15, groundY: 0.08, upperY: 3.35 };
export const TOWER_SITE = { x: 29, z: -19.5 }; // world centre; terrace/door face east
export const GARAGE = { x0: -26, x1: -18, z0: -10, z1: 0 };
export const COURT = { x0: 18, x1: 30, z0: -8, z1: 5 };
export const COFFEE = { x0: -27, x1: -18, z0: 8, z1: 17 };
export const STUDY = { x0: -11, x1: -4, z0: -12, z1: 2 };
export const LIVING = { x0: -4, x1: 4, z0: -12, z1: 2 };
export const GYM = { x0: 4, x1: 11, z0: -12, z1: 2 };

// Pool in front of the terrace: 16x7 m of water, surface just below
// deck level, tiled bed 1.55 m down. The ladder is on the north
// (house) side, centred on the entrance axis; climbing out lands on
// the terrace at z = 7.1. Lamps glow along the north pool wall.
export const POOL = { x0: -8, x1: 8, z0: 8, z1: 15, water: -0.18, bed: -1.55 };
export const POOL_LADDER = { x0: -0.8, x1: 0.8, z: 8.15 };
export const POOL_LAMPS = { xs: [-6, -3, 0, 3, 6], y: -0.75 };

// Travertine terrace wraps the pool; a paver path runs from the
// south lawn to the pool deck, on axis with the front door.
export const TERRACE = { x0: -12, x1: 12, z0: 2, z1: 18 };
export const PATH = { x0: -2, x1: 2, z0: 18, z1: 28 };
export const ENTRANCE = { x0: -1, x1: 1 };
// Mailbox west of the path, portal east on the lawn, both facing the
// house (yaw π; 0 would face south, away from it).
export const MAILBOX = { x: -4.5, z: 24, yaw: Math.PI };
export const PORTAL = { x: 14, z: 22, yaw: Math.PI };

// Spawn on the path south of the pool, facing the villa across the
// water — the clean establishing view.
export const SPAWN = { x: 0, z: 21, heading: Math.PI };

// Each station is something you can walk up to. `at` is where the player
// stands, `look` the point they turn to face; `name` is Chinese, `en`
// English. `page: false` means there is no card of its own in index.html.
export const STATIONS = [
  // Study desk, looking north at the monitors.
  { id: 'works', name: '项目', en: 'Projects', icon: 'works', at: [-7.5, -3.5], look: [-7.5, -11] },
  // Study reading corner, looking west at the bookshelves.
  { id: 'blog', name: '折腾记录', en: 'Notes & repos', icon: 'blog', at: [-8, 0], look: [-11, -1] },
  // Living room, behind the sofa, looking north at the TV wall.
  { id: 'about', name: '关于我', en: 'About me', icon: 'about', at: [0, -2], look: [0, -11] },
  // Bedroom, looking north across the bed and the pets' corner.
  { id: 'gym', name: '健身房', en: 'Gym', icon: 'heart', at: [7.5, -1.2], look: [7.5, -11] },
  // Upper loft over the study, reached by the stair. No card.
  { id: 'loft', name: '二层阁楼', en: 'Loft', icon: 'cap', at: [-5.6, -8.5], look: [-8, -11], floor: LOFT.y, page: false },
  // Trailhead of the back mountain; camera rises to show the peak.
  // Click the mountain (or its stairs) to climb to the summit. No card.
  { id: 'mountain', name: '后山', en: 'Mountain', icon: 'mountain', at: [2, -19.2], look: [2, -48], page: false,
    show: [[2, 36, 14], [2, 12, -48]], showPortrait: [[2, 56, 36], [2, 13, -50]] },
  // Stone lookout tower on the east coast; stand on the shore path
  // east of it, looking west at the sea-facing terrace.
  { id: 'tower', name: '石塔瞭望台', en: 'Lookout tower', icon: 'eye', at: [36.4, -19.5], look: [29, -19.5], page: false },
  { id: 'garage', name: '车库', en: 'Garage', icon: 'gear', at: [-16.2, -5], look: [-23, -5], page: false },
  { id: 'court', name: '球场', en: 'Court', icon: 'court', at: [16.2, -1.5], look: [25, -1.5], page: false },
  { id: 'coffee', name: '咖啡吧', en: 'Coffee bar', icon: 'coffee', at: [-16.2, 12.5], look: [-23, 12.5], page: false },
  // North pool deck, looking south across the water. No card.
  { id: 'pool', name: '泳池', en: 'Pool', icon: 'pool', at: [2.5, 6.2], look: [2.5, 12], page: false },
  // On the terrace in front of the open front door.
  { id: 'contact', name: '正门', en: 'Front door', at: [0, 4.5], look: [0, 2] },
  // On the south lawn; the phone's mail card opens it too.
  { id: 'mailbox', name: '留言', en: 'Mailbox', icon: 'mail', at: [MAILBOX.x, MAILBOX.z - 1.2], look: [MAILBOX.x, MAILBOX.z] },
  // East lawn: walk in, click it, or press F here, to visit other worlds.
  { id: 'portal', name: '传送门', en: 'Portal', icon: 'portal', at: [PORTAL.x + Math.sin(PORTAL.yaw) * 2.4, PORTAL.z + Math.cos(PORTAL.yaw) * 2.4], look: [PORTAL.x, PORTAL.z] },
];

const inside = (r, x, z) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1;

export const inHouse = (x, z) => inside(HOUSE, x, z);

// Floor height under (x, z): ground, the loft, or the stair between.
export const onLoft = (x, z) => inside(LOFT, x, z);
export const onStairs = (x, z) => inside(STAIRS, x, z);
export function floorAt(x, z) {
  if (onLoft(x, z)) return LOFT.y;
  if (onStairs(x, z)) return Math.max(0, Math.min(LOFT.y, (STAIRS.z1 - z) * (LOFT.y / (STAIRS.z1 - STAIRS.z0))));
  return 0;
}

// The pets. The cat (十一 / 和和) wanders the three rooms through the
// wide partition doorways; the dog (蛋卷) patrols the terrace and
// lawn, routing around the pool on the side decks. Anchors sit in
// open floor, clear of furniture, so the prevalidated routes hold.
export const PETS = {
  cat: {
    anchors: [[0, 0.5], [-8.5, 0.5], [-2.2, -1.2], [-8, -4.5], [2.6, -2.8]],
    within: (x, z) => x > -10.6 && x < 3.9 && z > -11.6 && z < 1.6, // study + living, not the gym
    home: [0, 0.5],
  },
  dog: {
    anchors: [[0, 19.5], [-10, 20], [10, 20], [-10, 11.5], [10, 11.5], [0, 5]],
    within: (x, z) => z > 2.6 && z < 25 && x > -15 && x < 15,
    home: [-10, 20],
    // The dog needs more clearance than the string-pulled A* route
    // leaves around the pool corners and lamps, so route it down
    // the middle of the side decks and across the south lawn.
    detour: (points, hub, x, z, validRoute) => {
      const sign = Math.sign(x) || 1;
      const via = z < 15 && Math.abs(x) > 9
        ? [hub, { x: sign * 9.2, z: 19.5 }, { x: sign * 9.2, z: 11.5 }, { x, z }]
        : z < 15
          ? [hub, { x: 9.2, z: 19.5 }, { x: 9.2, z: 6.9 }, { x: 0, z: 6.9 }, { x, z }]
          : [hub, { x: sign * 5, z: 21.4 }, { x, z }];
      return validRoute(via) ? via : points;
    },
  },
};

// Symmetric ornamental trees framing the villa and pool, with a
// looser woodland behind and to the sides. Nothing stands on the
// spawn axis, the terrace, the pool deck or the path.
export const FOREST = [
  // Mountain foot shoulders and far corners (the mountain itself is
  // its own site in mountain.js; keep the trailhead path clear).
  [-27, -18], [-29, -23], // east side cleared for the seaside tower
  // Flanks, clear of garage (west), court (east) and coffee deck.
  [-29, -5], [-30, 3],
  // Foreground framing pair and south lawn corners.
  [16, 14], [-20, 20], [20, 20], [-15, 25], [18, 26],
  [-26, 12], [26, 12], [-28, 22], [28, 22], [-24, 27], [24, 27],
  // Far corners.
  [-32, -12], [32, -12], [-33, 4], [33, 4], [-31, 18], [31, 18],
];

// The baked lamp light covers the villa, terrace and pool.
export const LIGHT_VOLUME = { min: [-28, -2, -26], extent: [67, 14, 54], size: [48, 16, 44] };
// The weather's shelter map covers the island.
export const SHELTER = { x0: -64, z0: -80, w: 128, d: 128 };
// Flying out of the house goes through the front doors.
export const DOORWAY = [{ x: 0, y: 1, z: 0 }, { x: 0, y: 1.2, z: 5 }];
export const EXIT = { x: 0, z: 5 };
// The opening shot starts south-east over the lawn, looking across
// the pool at the villa.
export const INTRO = { pos: [36, 27, 54], portrait: [50, 42, 76], look: [0, 3, -8] };
