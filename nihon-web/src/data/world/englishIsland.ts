// The village (/english/island), in the middle of the English map (data/world/englishMap.ts): an English village
// where people live, built from KayKit models (CC0, Kay Lousberg; scripts/world-models) with the village's own pieces
// (lamp posts, signs, fences, stalls: lib/world/englishProps), drawn in real 3D. Content only.
// Its buildings stand at a village's scale (a cottage about three people tall) and in rows that face the viewer, as
// the Japanese village's do, each row on its own street:
// - North, the church school (lessons) and its bell tower (today's plan, the dashboard) with flower beds at their
//   doors, and the village green: the maypole, a duck pond, the well and benches, a cottage beyond.
// - Church Lane, then the High Street: shops side by side, a little apart, each with its hanging sign (the Red Lion, the
//   bakery, the post office, the smithy…), lamp posts and market stalls along its far side, an alley between.
// - South, a row of cottages behind picket-fenced front gardens, on the lane that runs east out of the village,
//   back to the map.
// Each page has one home on the map, so only the village's own pages have doors here; the castle, the abbey, the
// farm and the market have their own places. Its people go about their day (lib/world/townLife), its creatures
// with them (lib/world/creatures), and leaves drift down from the trees.
import { parseTownMap } from "../../lib/errands/townMap.ts";
import { countrysideAround } from "../../lib/world/countryside.ts";
import type { Direction } from "../../lib/errands/movement.ts";
import type { Door } from "../../lib/village/villageDoors.ts";
import type { CreatureSpot } from "../../lib/world/creatures.ts";
import { groundTakenBy } from "../../lib/world/islandModels.ts";
import { groundOfStandingResidents } from "../../lib/world/townLife.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import type { Activity, Resident, RoutineStop } from "../../lib/world/townLife.ts";
import { countrysideScenery } from "./countrysideScenery.ts";
import { BUILDING_GAP, ENGLISH_BUILDING_SCALE, frontGarden, fronting, paintedGround, pathFromDoor, piece, rowOf, shopPieces, shopsAlong } from "./englishPlaceArt.ts";
import type { GroundPatch, Shop } from "./englishPlaceArt.ts";
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** Slimmer than a castle's tower, so it reads as the village's bell tower. */
const BELL_TOWER_SCALE = ENGLISH_BUILDING_SCALE * 0.75;
const WELL_SCALE = 1.2;
/** The forest pack's trees are modelled bigger than the medieval pack's buildings. */
const FOREST_SCALE = 0.4;

const WIDTH = 56;
const HEIGHT = 41;
/** The streets, by their rows: Church Lane, the High Street (cobbled), and the cottages' lane. */
const CHURCH_LANE = { top: 9, rows: 2 };
const HIGH_STREET = { top: 19, rows: 3 };
/** Far enough south that the cottages' roofs, nearer the viewer, don't cover the High Street's stalls. */
const COTTAGE_LANE = { top: 37, rows: 2 };
/** The alley from Church Lane down across the High Street to the cottages' lane. */
const ALLEY = { left: 26, columns: 2 };
/** Where the shops' and the cottages' fronts are: the row each street starts on, and the cottages' gardens' depth. */
const SHOP_FRONT = HIGH_STREET.top;
const GARDEN_DEPTH = 2;
const COTTAGE_FRONT = COTTAGE_LANE.top - GARDEN_DEPTH - 1;

const church = place("church", { x: 3, y: 2 }, { scale: ENGLISH_BUILDING_SCALE });
// The pack has no bell tower; its slim tower stands in for one.
const bellTower = place("tower_B", { x: 10, y: 3 }, { scale: BELL_TOWER_SCALE });

/** The High Street's shops, west to east: four either side of the alley. */
const SHOPS: readonly Shop[] = [
  ...shopsAlong({ x: 1, front: SHOP_FRONT }, [{ model: "tavern", sign: "The Red Lion" }, { model: "home_B_yellow", sign: "Bakery" },
    { model: "home_B", sign: "General Store", isMirrored: true }, { model: "home_B_red", sign: "Post Office" }]),
  ...shopsAlong({ x: ALLEY.left + ALLEY.columns + BUILDING_GAP, front: SHOP_FRONT }, [{ model: "blacksmith", sign: "The Smithy" }, { model: "home_A_green", sign: "Tea Room" },
    { model: "home_A_red", sign: "Apothecary", isMirrored: true }, { model: "home_B", sign: "Bookshop" }]),
];
const tavern = SHOPS[0].building;
const smithy = SHOPS[4].building;

/** The cottages along the lane, west to east, each with its front garden. */
const cottage = (model: string, x: number, isMirrored = false) => fronting(model, { x, front: COTTAGE_FRONT }, { isMirrored });
const COTTAGES: readonly ModelPlacement[] = [
  cottage("home_A_red", 2), cottage("home_B", 8, true), cottage("home_A_green", 14), cottage("home_B_yellow", 20),
  cottage("home_A", 30, true), cottage("home_B_red", 36), cottage("home_A_green", 42, true), cottage("home_B", 48),
];

/** The church school and the bell tower, flowers at their doors and a hedge round the churchyard. */
const CHURCH: readonly ModelPlacement[] = [
  church, bellTower, rowOf("flower-bed", { x: 3, y: 8 }, 2), rowOf("flower-bed", { x: 6, y: 8 }, 2),
  rowOf("hedge", { x: 1, y: 1 }, 14), place("tree_single_B", { x: 1, y: 3 }), place("tree_single_A", { x: 15, y: 4 }),
];

/** The green: the maypole in the middle, the duck pond, the well, benches to sit on, a cottage at its east end. */
const GREEN: readonly ModelPlacement[] = [
  piece("maypole", 25, 4), place("well", { x: 30, y: 3 }, { scale: WELL_SCALE }), place("bucket_water", { x: 33, y: 5 }),
  piece("bench", 22, 7), piece("bench", 27, 7), piece("lamp-post", 17, 8), piece("lamp-post", 34, 8),
  fronting("home_B", { x: 46, front: CHURCH_LANE.top - 1 }), rowOf("picket-fence", { x: 45, y: 1 }, 7), piece("lamp-post", 42, 8),
  place("forest_tree_3_a", { x: 21, y: 1 }, { scale: FOREST_SCALE }),
];

/** The High Street: the shops and their signs, a barrel at the inn, lamp posts along the far side
 *  and market stalls between them. */
const HIGH_STREET_PIECES: readonly ModelPlacement[] = [
  ...SHOPS.flatMap(shopPieces),
  place("barrel", { x: 0, y: 18 }),
  ...[3, 10, 17, 24, 31, 38, 45, 52].map(x => piece("lamp-post", x, HIGH_STREET.top + HIGH_STREET.rows)),
  piece("stall-apples", 6, 22), piece("stall-bread", 13, 22), piece("stall-cloth", 33, 22), piece("bench", 41, 22), piece("stall-apples", 47, 22),
];

/** The cottages and their gardens, hedges between them and a tree at each end of the row. */
const COTTAGE_ROW: readonly ModelPlacement[] = [
  ...COTTAGES.flatMap(home => [home, ...frontGarden(home, GARDEN_DEPTH)]),
  rowOf("hedge", { x: 1, y: 27 }, ALLEY.left - 2), rowOf("hedge", { x: ALLEY.left + ALLEY.columns + 1, y: 27 }, WIDTH - ALLEY.left - ALLEY.columns - 2),
  place("forest_tree_1_a", { x: 52, y: 29 }, { scale: FOREST_SCALE }),
  // The banners either side of the lane's east end, where it leaves the village.
  place("flag_yellow", { x: WIDTH - 1, y: COTTAGE_LANE.top - 1 }, { isWalkable: true }), place("flag_yellow", { x: WIDTH - 1, y: COTTAGE_LANE.top + COTTAGE_LANE.rows }, { isWalkable: true }),
];

const MODELS: readonly ModelPlacement[] = [...CHURCH, ...GREEN, ...HIGH_STREET_PIECES, ...COTTAGE_ROW];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The villagers at their work. The pack has six people (the rogue is the traveller), so one body may live in two
 *  corners of the village, each at a different job. Those who stay put say something in English, with its
 *  Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "watchman", model: "knight", round: [stop(8, 20, "right", "stand", 4), stop(WIDTH - 4, 20, "left", "stand", 4)] },
  { id: "smith", model: "barbarian", round: [stop(doorTile(smithy).x - 2, SHOP_FRONT, "left", "hammer", 0)],
    talk: { name: "The smith", words: "Mind the sparks! Practice makes perfect.", meaning: "Cẩn thận tia lửa! Có công mài sắt, có ngày nên kim." } },
  { id: "reveller", model: "knight", round: [stop(doorTile(tavern).x - 2, SHOP_FRONT, "down", "cheer", 0)],
    talk: { name: "The knight off duty", words: "Cheers! Come in, the stew is still hot.", meaning: "Cạn ly! Vào đi, món hầm vẫn còn nóng." } },
  { id: "stallholder", model: "mage", round: [stop(9, 22, "left", "wave", 0)],
    talk: { name: "The stallholder", words: "Fresh apples! Two for a penny!", meaning: "Táo tươi đây! Một xu hai quả!" } },
  { id: "sweeper", model: "ranger", round: [stop(8, 21, "down", "sweep", 5), stop(17, 21, "down", "sweep", 5)] },
  { id: "shopper", model: "rogue_hooded", round: [stop(14, 10, "up", "stand", 3), stop(32, 10, "up", "stand", 3)] },
  { id: "vicar", model: "mage", round: [stop(8, 8, "down", "read", 0)],
    talk: { name: "The vicar", words: "Lessons begin when the bell rings. Don't be late!", meaning: "Giờ học bắt đầu khi chuông reo. Đừng đến muộn nhé!" } },
  { id: "fisher", model: "rogue_hooded", round: [stop(18, 6, "up", "fish", 0)],
    talk: { name: "The fisher", words: "Shh, you'll frighten the ducks.", meaning: "Suỵt, bạn sẽ làm lũ vịt sợ mất." } },
  { id: "gardener", model: "barbarian", round: [stop(12, COTTAGE_FRONT + 1, "down", "tend", 0)],
    talk: { name: "The gardener", words: "Roses need patience, just like grammar.", meaning: "Hoa hồng cần kiên nhẫn, cũng như ngữ pháp vậy." } },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "sparrow", at: { x: 24, y: 7.5 }, count: 3 },
  { kind: "dragonfly", at: { x: 18.5, y: 4 }, count: 2 },
  { kind: "butterfly", at: { x: 5, y: COTTAGE_FRONT + 1 }, count: 2 },
  { kind: "butterfly", at: { x: 33, y: COTTAGE_FRONT + 1 }, count: 1 },
  { kind: "chicken", at: { x: 33, y: 24.5 }, count: 3, range: 1.2 },
  { kind: "cat", at: { x: 2.5, y: 21.5 }, count: 1 },
  { kind: "crow", at: { x: ALLEY.left + 1, y: 14 }, count: 2 },
];

const DOORS: readonly Door[] = [
  { id: "church", label: "The church school: lessons", href: "/lessons", tile: doorTile(church) },
  { id: "bell-tower", label: "The bell tower: today's plan", href: "/dashboard", tile: doorTile(bellTower) },
  { id: "lane", label: "The lane: back to the map", href: "/", tile: { x: WIDTH - 1, y: COTTAGE_LANE.top }, action: "Leave" },
];

/** The ground: grass, the lanes, the cobbled High Street and the alley, the duck pond and the green's flowers. */
const GROUND: readonly GroundPatch[] = [
  { x: 0, y: CHURCH_LANE.top, width: WIDTH, height: CHURCH_LANE.rows, tile: "=" },
  { x: 0, y: HIGH_STREET.top, width: WIDTH - 1, height: HIGH_STREET.rows, tile: "," },
  { x: 0, y: COTTAGE_LANE.top, width: WIDTH, height: COTTAGE_LANE.rows, tile: "=" },
  { x: ALLEY.left, y: CHURCH_LANE.top + CHURCH_LANE.rows, width: ALLEY.columns, height: HIGH_STREET.top - CHURCH_LANE.top - CHURCH_LANE.rows, tile: "," },
  { x: ALLEY.left, y: HIGH_STREET.top + HIGH_STREET.rows, width: ALLEY.columns, height: COTTAGE_LANE.top - HIGH_STREET.top - HIGH_STREET.rows, tile: "=" },
  { x: 17, y: 3, width: 4, height: 3, tile: "~" },
  { x: 22, y: 2, width: 1, height: 1, tile: "*" }, { x: 28, y: 6, width: 1, height: 1, tile: "*" }, { x: 34, y: 3, width: 1, height: 1, tile: "*" },
  { x: 24, y: 8, width: 1, height: 1, tile: "*" },
];

/** The ground, the church school's and the bell tower's paths to Church Lane, and each cottage's garden path from its
 *  door to its lane. */
const MAP = parseTownMap(paintedGround({ width: WIDTH, height: HEIGHT }, [
  ...GROUND, ...[church, bellTower].map(building => pathFromDoor(building, CHURCH_LANE.top)), ...COTTAGES.map(home => pathFromDoor(home, COTTAGE_LANE.top)),
]));
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_ISLAND: ModelIsland = {
  name: "The Village", localName: "Ngôi làng", doors: DOORS, townsfolk: [],
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS,
    residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber", weather: "leaves" },
  layout: {
    map: MAP, start: { x: ALLEY.left + 0.5, y: HIGH_STREET.top + 1.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
