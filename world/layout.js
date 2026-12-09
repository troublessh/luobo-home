// Perrin's Home — Mineshaft Starter Base, after DioRods' Mineshaft
// Starter Base (free build). This version is rebuilt from the REAL
// Java world save (DataVersion 5023 = Minecraft 26.3, spawn
// -973/70/-431, Survival, seed -127325567839992220), parsed block by
// block with a custom .mca parser (see
// ~/workspace/mineshaft-test/real-layout.md for the full layout with
// coordinates). Real house: 10x15 m, x -996..-987, z -429..-415,
// four levels (basement enchanting/storage y 69, main floor y 72,
// bedroom y 77 with 2 red beds + raw gold blocks + TNT, attic y 80),
// walls stone-brick/cobble below and white plaster + dark timber
// above, and a STEEP stepped gable red roof (eaves y 79-80, ridge
// y 82, ridge along x at z -424). The house is set into a terraced
// stone mountain to the west/north, rising to y 85-98. The original
// .mcworld/.zip files are not redistributed. Credit: Dio Rods
// (@dio.rods).
//
// Homecraft keeps one walkable ground floor (the engine's nav is
// 2D), so the four real levels are rendered as one tall shell:
// stone lower walls, white+timber upper walls, and the true stepped
// roof. The mine is a readable tunnel through the hill's east flank
// (the real world has no ground-level tunnel — its "mine" is the
// basement + rail loop + ores — but the reference render shows a dark
// mine mouth at the cliff base, so the tunnel stays as an intentional
// approximation). The crane keeps the render's hanging glowstone lamp;
// the real world has no glowstone block, its analogues are hanging
// chains + lanterns and tall yard posts.
//
// One block = one metre; x runs east, z runs south (towards the yard
// and the default camera), y is up. The ground is y = 0. The house
// faces south, set into a stone/dirt hill on its north side; the mine
// tunnel cuts through that hill east of the house. Everything is
// ground floor (y = 0) — no loft, balcony or stairs over walkable
// ground, so floorAt is 0 everywhere and the v2 door bug (a balcony
// over the entrance making floorAt return 4 m) cannot recur. The
// player spawns on the dirt path south of the house, facing it.

export const ISLAND = { x0: -36, x1: 38, z0: -26, z1: 31 };

// Stone-and-wood starter house, 16x14 m, front (south) wall at z = 2,
// back (north) wall against the hill at z = -13. Walls 9 m high:
// stone lower (y 0..4), white plaster + dark timber upper (y 5..8).
// Steep stepped gable red roof: eaves y = 9, ridge y = 12 along x.
export const HOUSE = { x0: -9, x1: 7, z0: -12, z1: 2, height: 9 };
// Roof steps (real: eaves y 79-80, ridge y 82 over a ground at y 70,
// i.e. rel +9..+12; each step in 2 m in z). Ridge along x at z -6..-4.
export const ROOF = {
  eaves: { y: 9, x0: -10, x1: 8, z0: -13, z1: 3 },
  step1: { y: 10, z0: -11, z1: 1 },
  step2: { y: 11, z0: -9, z1: -1 },
  ridge: { y: 12, z0: -6, z1: -4 },
};
// West room: bedroom (beds, bookshelves, gold blocks). East room:
// storage (chests, item frames, anvil, furnace).
export const BEDROOM = { x0: -9, x1: -1, z0: -12, z1: 2 };
export const STORAGE = { x0: -1, x1: 7, z0: -12, z1: 2 };

// Hill the house is built into: a tall terraced stone cliff north
// and west of the house (real: solid stone west and north, rising to
// y 85-98, i.e. rel +15..+28). Terraces step down toward the house:
// back rows top y = 10, then 7, 4, 2. Front edge stops at z = -14 so
// it never overwrites the house's north wall (z = -13).
export const HILL = { x0: -20, x1: 10, z0: -25, z1: -14 };

// Mine tunnel through the hill, east of the house: mouth facing south
// at z = -12, tunnel x 11..13 running north to a chamber at z -20..-16.
// The tunnel void is y 0..2, with a stone cap at y = 3..4 above it.
export const MINE = { x0: 11, x1: 14, z0: -20, z1: -12 };
export const MINE_CHAMBER = { x0: 10, x1: 15, z0: -20, z1: -16 };

// Wooden crane east of the house: two posts, a jib arm at y = 8 over
// the track, and a glowstone hanging from it. (Real world: no
// glowstone block exists; its analogues are hanging chains + lanterns
// and tall yard posts. The render shows the hanging yellow lamp, so
// the lamp stays.)
export const CRANE = { x0: 13, x1: 17, z0: -6, z1: 2 };
export const CRANE_JIB = { x0: 9, x1: 17, y: 8, z: -4 };
export const CRANE_LAMP = { x: 10, y: 6, z: -4 };

// Amethyst geode beside the track in the yard (real: cluster at
// x -976..-974, z -421..-418, east of the house by the track).
export const AMETHYST = [
  { x: 9, z: 8 }, { x: 10, z: 8 }, { x: 9, z: 9 },
];
// Tall dark posts in the yard (real: nether-brick-wall posts 5-9 m
// tall scattered around the yard, e.g. (-992, 72-80, -414)).
export const POSTS = [
  { x: -13, z: 8, h: 6 },
  { x: 9, z: 16, h: 5 },
];

// Decorative TNT stacked by the mine mouth, and copper golem figures.
export const TNT_STACK = { x0: 8, x1: 10, z0: -11, z1: -9 };
export const GOLEMS = [
  { x: 3, z: 4 },   // by the front door
  { x: 9, z: -9 },  // by the mine mouth
];

// Minecart track: from the yard south of the house, east, then north
// into the mine mouth. Rails lie flat on the ground and do not block
// walking.
export const TRACK = [
  { x0: 2, x1: 12, z: 6 },    // yard run, west to east
  { x: 12, z0: -11, z1: 6 },  // north run into the mine mouth
];

// Dirt path from the spawn to the front door, and the yard in front
// of the house. The fence encloses the south yard; its east stretch
// stops at z = 20 so the portal (x 12, z 24) stays reachable.
export const PATH = { x0: -2, x1: 2, z0: 2, z1: 27 };
export const YARD = { x0: -15, x1: 12, z0: 2, z1: 27 };
export const ENTRANCE = { x0: -1, x1: 1 };
// Mailbox west of the path, portal east of the yard, both facing
// the house (yaw π; 0 would face south, away from it).
export const MAILBOX = { x: -3, z: 25.5, yaw: Math.PI };
export const PORTAL = { x: 12, z: 24, yaw: Math.PI };

export const SPAWN = { x: -1, z: 20, heading: Math.PI };

// Each station is something you can walk up to. `at` is where the player
// stands, `look` the point they turn to face; `name` is Chinese, `en`
// English. `page: false` means there is no card of its own in index.html.
export const STATIONS = [
  // Inside the house, looking north across the bedroom to the bookshelves.
  { id: 'about', name: '小屋', en: 'Starter house', at: [-4, -4], look: [-4, -11] },
  // In front of the mine mouth, looking north into the tunnel.
  { id: 'blog', name: '矿洞', en: 'Mine entrance', at: [12, -9], look: [12, -14] },
  // On the dirt path, 3 m in front of the open front door, facing into the house.
  { id: 'contact', name: '正门', en: 'Front door', at: [0, 5], look: [0, 2] },
  // In the bedroom, by the beds, looking at the bookshelves.
  { id: 'bedroom', name: '卧室', en: 'Bedroom', at: [-6, -6], look: [-6, -11], page: false },
  // In the storage room, by the chests, looking at the item frames.
  { id: 'storage', name: '储藏', en: 'Storage', at: [3, -6], look: [3, -11], page: false },
  // South of the crane, looking north at the jib and hanging glowstone.
  { id: 'crane', name: '起重机', en: 'Crane', at: [13, 2], look: [13, -4], page: false },
  // On the path; the phone's mail card opens it too.
  { id: 'mailbox', name: '留言', en: 'Mailbox', icon: 'mail', at: [MAILBOX.x, MAILBOX.z - 1.2], look: [MAILBOX.x, MAILBOX.z] },
  // East of the yard: walk in, click it, or press F here, to visit other worlds.
  { id: 'portal', name: '传送门', en: 'Portal', icon: 'portal', at: [PORTAL.x + Math.sin(PORTAL.yaw) * 2.4, PORTAL.z + Math.cos(PORTAL.yaw) * 2.4], look: [PORTAL.x, PORTAL.z] },
];

const inside = (r, x, z) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1;

export const inHouse = (x, z) => inside(HOUSE, x, z);
export const inMine = (x, z) => inside(MINE, x, z);
export const inMineChamber = (x, z) => inside(MINE_CHAMBER, x, z);

// Floor height under (x, z): everything is ground floor, so this is
// always 0. Kept as a function because the engine calls it.
export function floorAt(x, z) {
  return 0;
}

// Forest filling the island outside the house, hill, mine, crane,
// track, path, yard and mailbox/portal area — 5 m grid with jitter,
// seed 20261109, 88 trees. Three trees were removed where the taller
// hill now stands (x -20..-14, z -23..-12); two were added elsewhere.
export const FOREST = [
  [-35, -24], [-24, -24], [16, -24], [22, -24],
  [-29, -23], [26, -23], [31, -23],
  [-33, -20], [28, -21],
  [-23, -19], [20, -19],
  [-34, -18], [26, -18],
  [-30, -17], [15, -17], [31, -17],
  [-33, -14], [25, -14], [32, -14],
  [-28, -13], [15, -13], [20, -13],
  [-24, -12],
  [-28, -9], [-25, -9], [20, -9],
  [-34, -8], [-18, -8], [17, -8],
  [-14, -7], [26, -7], [30, -7],
  [-35, -4], [-30, -4],
  [-20, -3], [-14, -3], [20, -3], [31, -3],
  [-25, -2], [25, -2],
  [-34, 1], [-23, 1], [-18, 1], [20, 1], [32, 1],
  [-28, 2], [25, 2],
  [-20, 6],
  [-35, 7], [-25, 7], [27, 7],
  [-30, 8], [16, 8], [20, 8], [31, 8],
  [-29, 11], [-24, 11], [-20, 11],
  [-35, 12], [22, 12],
  [16, 13], [25, 13], [31, 13],
  [-20, 16],
  [-35, 17], [-29, 17],
  [-24, 18], [15, 18], [20, 18], [25, 18], [32, 18],
  [-23, 21], [-20, 21],
  [-33, 22], [20, 22], [25, 22], [32, 22],
  [-29, 23], [16, 23],
  [-29, 26], [-19, 26], [15, 26], [27, 26], [30, 26],
  [-35, 27],
  [-23, 28], [-15, 28], [22, 28],
];

// The baked lamp light covers the house, hill and mine (min corner,
// size in metres, texels). Height 14 covers the roof ridge (y = 12).
export const LIGHT_VOLUME = { min: [-22, -1, -26], extent: [42, 14, 40], size: [36, 16, 36] };
// The weather's shelter map covers the island.
export const SHELTER = { x0: -64, z0: -80, w: 128, d: 128 };
// Flying out of the house goes through the front doors.
export const DOORWAY = [{ x: 0, y: 1, z: 0 }, { x: 0, y: 1.2, z: 5 }];
export const EXIT = { x: 0, z: 5 };
// The opening shot starts high over the island and looks at the house.
export const INTRO = { pos: [28, 24, 44], portrait: [44, 38, 72], look: [0, 2, -4] };
