// The village (/english/island), in the middle of the English map (data/world/englishMap.ts): a shire village under
// the castle, built from KayKit models (CC0, Kay Lousberg; scripts/world-models) and drawn in real 3D. Content only.
// Only the village's own pages have doors here (each page has one home on the map; the castle, the abbey, the farm and
// the market have their own places). Laid out as a village that makes sense:
// - North, the castle on its hill behind a curtain wall, the gatehouse in the middle with banners either side, a
//   watchtower at the wall's west end, an old chapel in its flower garden beyond it, and the archery range to the east.
// - Along the castle road and down to the river, the farms and crafts: the windmill and its grain field, a walled
//   pasture of sheep, the blacksmith at his forge, and the lumber mill with its logs.
// - Over the bridge, the village round its green and well: the church school (lessons) and its bell tower (today's
//   plan, the dashboard) to the west, the market and the tavern to the east, cottages along the shore lane, which
//   runs east between two banners and out of the village, back to the map.
// Its people go about their day (lib/world/townLife) and its creatures with them (lib/world/creatures).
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
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** Small enough that the whole castle shows on a laptop from the gatehouse. */
const CASTLE_SCALE = 0.85;
/** Lower than the walls, as in the courtyard, so the keep shows over it. */
const GATEHOUSE_SCALE = 0.6;
const FIELD_SCALE = 0.7;
const MARKET_SCALE = 0.8;
const RANGE_SCALE = 0.8;
/** Slimmer than the castle's towers, so the bell tower reads as the village's own. */
const BELL_TOWER_SCALE = 0.75;
/** The forest pack's trees are modelled bigger than the medieval pack's buildings. */
const FOREST_SCALE = 0.3;
const BUSH_SCALE = 0.4;

const castle = place("castle", { x: 17, y: 1 }, { scale: CASTLE_SCALE });
const gatehouse = place("wall_straight_gate", { x: 17, y: 7 }, { scale: GATEHOUSE_SCALE });
const watchtower = place("tower_A", { x: 8, y: 6 });
const abbey = place("abbey", { x: 3, y: 2 });
const archeryRange = place("archeryrange", { x: 31, y: 2 }, { scale: RANGE_SCALE });
const windmill = place("windmill", { x: 4, y: 12 });
const blacksmith = place("blacksmith", { x: 22, y: 11 });
const church = place("church", { x: 9, y: 19 });
// The pack has no bell tower; its slim tower stands in for one.
const bellTower = place("tower_B", { x: 5, y: 19 }, { scale: BELL_TOWER_SCALE });
const market = place("market", { x: 28, y: 20 }, { scale: MARKET_SCALE });
const tavern = place("tavern", { x: 28, y: 25 });

/** The castle on its hill: the keep behind the curtain wall, a tower at each end, woods either side behind. */
const CASTLE_HILL: readonly ModelPlacement[] = [
  castle, gatehouse, place("wall_straight", { x: 11, y: 7 }), place("wall_straight", { x: 21, y: 7 }),
  watchtower, place("tower_A", { x: 27, y: 6 }, { isMirrored: true }),
  place("flag_red", { x: 16, y: 9 }, { isWalkable: true }), place("flag_red", { x: 21, y: 9 }, { isWalkable: true }),
  place("trees_A_medium", { x: 11, y: 1 }), place("trees_B_medium", { x: 23, y: 1 }),
  abbey, place("tree_single_B", { x: 8, y: 2 }),
  archeryRange, place("target", { x: 35, y: 4 }), place("weaponrack", { x: 30, y: 6 }), place("bucket_arrows", { x: 31, y: 7 }),
];

/** The farms and crafts north of the river: the windmill and its field, the sheep's pasture, the forge, the mill. */
const FIELDS_AND_CRAFTS: readonly ModelPlacement[] = [
  windmill, place("grain", { x: 7, y: 11 }, { scale: FIELD_SCALE }), place("wheelbarrow", { x: 2, y: 12 }), place("sack", { x: 3, y: 14 }, { isWalkable: true }),
  // The pasture, walled in dry stone along the top and the river bank and down either side.
  place("fence_stone", { x: 12, y: 11 }, { facing: "right" }), place("fence_stone", { x: 15, y: 11 }, { facing: "right" }),
  place("fence_stone", { x: 12, y: 15 }, { facing: "right" }), place("fence_stone", { x: 15, y: 15 }, { facing: "right" }),
  place("fence_stone", { x: 11, y: 12 }), place("fence_stone", { x: 18, y: 12 }),
  blacksmith, place("crate_A_big", { x: 21, y: 11 }), place("bucket_water", { x: 21, y: 12 }), place("resource_stone", { x: 26, y: 11 }), place("barrel", { x: 26, y: 12 }),
  place("lumbermill", { x: 29, y: 11 }), place("resource_lumber", { x: 33, y: 12 }), place("resource_lumber", { x: 33, y: 13 }),
  place("tree_single_A_cut", { x: 35, y: 11 }), place("tree_single_A_cut", { x: 36, y: 13 }),
];

/** The village south of the river, round its green. */
const VILLAGE: readonly ModelPlacement[] = [
  church, bellTower, place("well", { x: 18, y: 22 }), place("bucket_water", { x: 20, y: 23 }),
  market, place("sack", { x: 27, y: 21 }, { isWalkable: true }), place("crate_open", { x: 33, y: 21 }), place("crate_A_small", { x: 33, y: 22 }),
  tavern, place("barrel", { x: 32, y: 27 }), place("barrel", { x: 32, y: 28 }),
  place("home_A_red", { x: 2, y: 27 }), place("home_B", { x: 5, y: 27 }), place("home_A_green", { x: 9, y: 27 }), place("home_B_yellow", { x: 13, y: 27 }),
  place("home_A", { x: 21, y: 27 }, { isMirrored: true }), place("home_B_red", { x: 23, y: 27 }, { isMirrored: true }),
  place("tree_single_A", { x: 14, y: 18 }), place("tree_single_B", { x: 24, y: 18 }),
  place("forest_tree_3_a", { x: 1, y: 23 }, { scale: FOREST_SCALE }), place("forest_tree_1_a", { x: 33, y: 24 }, { scale: FOREST_SCALE }),
  place("forest_bush_3_a", { x: 8, y: 29 }, { scale: BUSH_SCALE }), place("forest_bush_3_a", { x: 20, y: 29 }, { scale: BUSH_SCALE, isMirrored: true }),
  place("forest_bush_3_a", { x: 26, y: 29 }, { scale: BUSH_SCALE }),
  // The banners either side of the lane's east end, where it leads on to the market square.
  place("flag_yellow", { x: 36, y: 29 }, { isWalkable: true }), place("flag_yellow", { x: 36, y: 31 }, { isWalkable: true }),
];

const MODELS: readonly ModelPlacement[] = [...CASTLE_HILL, ...FIELDS_AND_CRAFTS, ...VILLAGE];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The islanders at their work. The pack has six people (the rogue is the traveller), so one body may live in two far
 *  corners of the island, each at a different job. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "guard", model: "knight", round: [stop(12, 10, "up", "stand", 4), stop(26, 10, "up", "stand", 4)] },
  { id: "smith", model: "barbarian", round: [stop(26, 14, "left", "hammer", 0)],
    talk: { name: "The smith", words: "Mind the sparks! Practice makes perfect.", meaning: "Cẩn thận tia lửa! Có công mài sắt, có ngày nên kim." } },
  { id: "woodcutter", model: "ranger", round: [stop(34, 14, "up", "chop", 0)],
    talk: { name: "The woodcutter", words: "Stand back! This log is heavier than it looks.", meaning: "Lùi lại nào! Khúc gỗ này nặng hơn bạn tưởng đấy." } },
  { id: "fisher", model: "rogue_hooded", round: [stop(9, 15, "down", "fish", 0)],
    talk: { name: "The fisher", words: "Shh, you'll frighten the fish.", meaning: "Suỵt, bạn sẽ làm cá sợ mất." } },
  { id: "monk", model: "mage", round: [stop(2, 6, "up", "read", 8), stop(6, 6, "up", "read", 8)] },
  { id: "farmer", model: "barbarian", round: [stop(6, 11, "right", "tend", 0)],
    talk: { name: "The farmer", words: "Rain or shine, the wheat needs looking after.", meaning: "Dù mưa hay nắng, lúa mì vẫn cần được chăm sóc." } },
  { id: "shopper", model: "rogue_hooded", round: [stop(13, 20, "up", "stand", 3), stop(25, 20, "right", "stand", 3), stop(25, 26, "down", "stand", 3), stop(13, 26, "left", "stand", 3)] },
  { id: "stallholder", model: "mage", round: [stop(32, 22, "left", "wave", 0)],
    talk: { name: "The stallholder", words: "Fresh apples! Two for a penny!", meaning: "Táo tươi đây! Một xu hai quả!" } },
  { id: "reveller", model: "knight", round: [stop(27, 28, "right", "cheer", 0)],
    talk: { name: "The knight off duty", words: "Cheers! Come in, the stew is still hot.", meaning: "Cạn ly! Vào đi, món hầm vẫn còn nóng." } },
  { id: "sweeper", model: "ranger", round: [stop(3, 30, "down", "sweep", 5), stop(10, 30, "down", "sweep", 5)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "sheep", at: { x: 15, y: 13.5 }, count: 4, range: 1.2 },
  { kind: "chicken", at: { x: 8.5, y: 24.5 }, count: 4, range: 1.4 },
  { kind: "sparrow", at: { x: 16, y: 24 }, count: 3 },
  { kind: "crow", at: { x: 28, y: 13.5 }, count: 2 },
  { kind: "butterfly", at: { x: 6.5, y: 5 }, count: 2 },
  { kind: "cat", at: { x: 27.5, y: 24.5 }, count: 1 },
];

const DOORS: readonly Door[] = [
  { id: "church", label: "The church school: lessons", href: "/lessons", tile: doorTile(church) },
  { id: "bell-tower", label: "The bell tower: today's plan", href: "/dashboard", tile: doorTile(bellTower) },
  { id: "lane", label: "The lane: back to the map", href: "/", tile: { x: 36, y: 30 }, action: "Leave" },
];

const MAP = parseTownMap([
  "......................................",
  ".**...*...............................",
  ".......*..............................",
  "......................................",
  ".*....*...............................",
  ".*..=..*..............................",
  "....=............................=....",
  "..*.=.*..........................=....",
  "....=............................=....",
  "....=....,.....,,,,=,,,,.........=....",
  "..==================================..",
  "...................=..................",
  "...................=..................",
  "...................=..................",
  "...................=..................",
  "..==========.......=.=============....",
  "~~~~~~~~~~~~~~~~~~bbb~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~bbb~~~~~~~~~~~~~~~~~",
  "...................=..................",
  "...................=..................",
  "............===============...........",
  "............=*...........*=...........",
  ".....========.............=...........",
  "............=.............=====.......",
  "............=.............=...........",
  "............=*...........*=...........",
  "....*...*...===============...........",
  "...................=..................",
  ".................*.=..................",
  ".*.........*.......=.*........=.......",
  "======================================",
  "......................................",
  "......................................",
  "......................................",
]);
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_ISLAND: ModelIsland = {
  name: "The Village", localName: "Ngôi làng", doors: DOORS, townsfolk: [],
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS, residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber" },
  layout: {
    map: MAP, start: { x: 20.5, y: 24.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
