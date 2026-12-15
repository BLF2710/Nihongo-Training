// The farmstead (/english/farmstead), in the English map's south-west (data/world/englishMap.ts): a working farm built
// from KayKit models (CC0, Kay Lousberg; scripts/world-models) at a village's scale (data/world/englishPlaceArt.ts)
// with the places' own pieces. Content only. A lane comes in from the west, past the farm stand, to the farmyard,
// where the barn, the farmhouse (the day's reviews wait at its kitchen table) and the stable stand in a row, a little
// apart, with the woodpile between; behind them the orchard, south of the lane the sheep's pasture walled in dry stone
// and the duck pond. A brook runs down the farm; over its bridge the windmill, where new words are sown as flashcards,
// stands above its wheat fields and the hay meadow. Its people go about their day (lib/world/townLife), and those who
// stay put have a word for the traveller.
import { parseTownMap } from "../../lib/errands/townMap.ts";
import { countrysideAround } from "../../lib/world/countryside.ts";
import type { Direction } from "../../lib/errands/movement.ts";
import type { Door } from "../../lib/village/villageDoors.ts";
import type { CreatureSpot } from "../../lib/world/creatures.ts";
import { groundTakenBy } from "../../lib/world/islandModels.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import { groundOfStandingResidents } from "../../lib/world/townLife.ts";
import type { Activity, Resident, RoutineStop } from "../../lib/world/townLife.ts";
import { countrysideScenery } from "./countrysideScenery.ts";
import { fronting, paintedGround, pathFromDoor, piece, rowOf } from "./englishPlaceArt.ts";
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

const FIELD_SCALE = 0.6;
const WIDTH = 42;
const HEIGHT = 30;
/** The row the farm buildings' fronts stand on, over the yard. */
const FRONT = 9;
/** The lane's rows, from the west edge to the bridge and on to the mill's track. */
const LANE = { top: 14, rows: 2 };
/** The brook's columns. */
const BROOK = { west: 25, columns: 3 };
/** The column of the mill's track, up to the windmill and down between its fields. */
const MILL_TRACK = 33;
/** The pasture's dry-stone wall: its top and bottom rows, and its west and east columns. */
const PASTURE = { top: 17, bottom: 27, west: 0, east: 13 } as const;

const barn = fronting("home_B_red", { x: 4, front: FRONT });
const farmhouse = fronting("home_A_red", { x: 12, front: FRONT });
const stable = fronting("home_B", { x: 18, front: FRONT }, { isMirrored: true });
const windmill = fronting("windmill", { x: MILL_TRACK - 2, front: FRONT - 1 });

/** The pasture's wall, three tiles a length: along the top (with a gap to walk in by), the bottom and either side. */
const PASTURE_WALL = [
  ...[1, 4, 10].map(x => place("fence_stone", { x, y: PASTURE.top }, { facing: "right" })),
  ...[1, 4, 7, 10].map(x => place("fence_stone", { x, y: PASTURE.bottom }, { facing: "right" })),
  ...[PASTURE.west, PASTURE.east].flatMap(x => [1, 4, 7].map(offset => place("fence_stone", { x, y: PASTURE.top + offset }))),
];

const ORCHARD = [2, 6, 10, 14, 18, 22].map((x, index) => place(index % 2 === 0 ? "tree_single_A" : "tree_single_B", { x, y: 1 }, { isMirrored: index % 3 === 0 }));

/** The farm buildings, the farmhouse's flowers, the woodpile between barn and house, and about the yard. */
const FARMYARD: readonly ModelPlacement[] = [
  barn, farmhouse, stable, rowOf("flower-bed", { x: 12, y: FRONT }, 1), rowOf("flower-bed", { x: 15, y: FRONT }, 1),
  place("resource_lumber", { x: 9, y: 8 }), place("tree_single_A_cut", { x: 10, y: 6 }),
  piece("lamp-post", 16, FRONT), piece("bench", 16, 10), place("barrel", { x: 11, y: 10 }), place("crate_open", { x: 22, y: 10 }),
  place("wheelbarrow", { x: 3, y: 11 }),
];

/** By the lane: the farm stand where it comes in, a hedge along it east of the pasture. */
const LANESIDE: readonly ModelPlacement[] = [
  piece("stall-apples", 0, 11), piece("lamp-post", 1, LANE.top - 1), rowOf("hedge", { x: 15, y: LANE.top + LANE.rows }, 8),
  place("bucket_water", { x: 16, y: 18 }),
];

/** Over the brook: the windmill, its sacks and cart, its wheat fields either side of the track, trees beyond. */
const MILL: readonly ModelPlacement[] = [
  windmill, place("sack", { x: 30, y: 8 }, { isWalkable: true }), place("sack", { x: 36, y: 8 }, { isWalkable: true }), place("wheelbarrow", { x: 37, y: 6 }),
  ...[29, 35].flatMap(x => [17, 22].map(y => place("grain", { x, y }, { scale: FIELD_SCALE }))),
  place("tree_single_B", { x: 39, y: 10 }), place("trees_A_small", { x: 37, y: 1 }),
];

const MODELS: readonly ModelPlacement[] = [...ORCHARD, ...FARMYARD, ...LANESIDE, ...PASTURE_WALL, ...MILL];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The farm's people at their work. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "farmstead-miller", model: "barbarian", round: [stop(MILL_TRACK + 1, FRONT, "down", "stand", 0)],
    talk: { name: "The miller", words: "Sow a few new words every day, and they will grow.", meaning: "Mỗi ngày gieo vài từ mới, rồi chúng sẽ lớn lên." } },
  { id: "farmstead-cook", model: "mage", round: [stop(13, 10, "down", "wave", 0)],
    talk: { name: "The cook", words: "Supper's on the table: today's reviews are waiting inside.", meaning: "Bữa tối đã dọn: bài ôn hôm nay đang chờ trong nhà." } },
  { id: "farmstead-shepherd", model: "rogue_hooded", round: [stop(11, LANE.top + LANE.rows, "down", "stand", 0)],
    talk: { name: "The shepherd", words: "I count my sheep every evening, to find the ones that wandered off.", meaning: "Tối nào tôi cũng đếm cừu, để tìm những con đi lạc." } },
  { id: "farmstead-farmer", model: "ranger", round: [stop(32, 19, "left", "tend", 0)],
    talk: { name: "The farmer", words: "You reap what you sow, so come back at harvest time.", meaning: "Gieo gì gặt nấy, nên nhớ quay lại vào mùa gặt nhé." } },
  { id: "farmstead-woodcutter", model: "knight", round: [stop(9, FRONT, "up", "chop", 0)] },
  // Across the yard and back.
  { id: "farmstead-farmhand", model: "ranger", round: [stop(5, 12, "down", "sweep", 5), stop(20, 12, "down", "sweep", 5)] },
];

const CREATURES: readonly CreatureSpot[] = [
  // The pasture's flock and two cows, the pigs by the barn, and the farm horse out in the hay meadow.
  { kind: "sheep", at: { x: 5.5, y: 21.5 }, count: 5, range: 2.2 },
  { kind: "cow", at: { x: 9.5, y: 24 }, count: 2, range: 1.8 },
  { kind: "pig", at: { x: 1.5, y: 7 }, count: 2, range: 0.8 },
  { kind: "horse", at: { x: 36, y: 28 }, count: 1, range: 1.2 },
  { kind: "chicken", at: { x: 17.5, y: 12.5 }, count: 4, range: 1.5 },
  { kind: "dragonfly", at: { x: 19.5, y: 20 }, count: 3 },
  { kind: "butterfly", at: { x: 12.5, y: 3.5 }, count: 3 },
  { kind: "crow", at: { x: 37, y: 25 }, count: 3, range: 2 },
  { kind: "cat", at: { x: 15.5, y: 11.5 }, count: 1 },
];

const DOORS: readonly Door[] = [
  { id: "farmhouse", label: "The farmhouse: review", href: "/english/review", tile: doorTile(farmhouse) },
  { id: "windmill", label: "The windmill: flashcards", href: "/english/flashcards", tile: doorTile(windmill) },
  { id: "lane", label: "The lane: back to the map", href: "/", tile: { x: 0, y: LANE.top }, action: "Leave" },
];

// The brook (~) down the farm and its bridge (b); the lane (=) in from the west and the mill's track; the farmyard's
// gravel (,) and the buildings' steps onto it; the duck pond, and the hay meadow's tall grass (w).
const MAP = parseTownMap(paintedGround({ width: WIDTH, height: HEIGHT }, [
  { x: BROOK.west, y: 0, width: BROOK.columns, height: HEIGHT, tile: "~" },
  { x: 0, y: LANE.top, width: WIDTH - 8, height: LANE.rows, tile: "=" },
  { x: BROOK.west, y: LANE.top, width: BROOK.columns, height: LANE.rows, tile: "b" },
  { x: MILL_TRACK, y: FRONT - 1, width: 1, height: HEIGHT - FRONT - 3, tile: "=" },
  { x: 3, y: FRONT + 1, width: 20, height: LANE.top - FRONT - 1, tile: "," },
  ...[barn, farmhouse, stable].map(building => pathFromDoor(building, FRONT + 1, ",")),
  { x: 17, y: 19, width: 5, height: 3, tile: "~" },
  { x: 28, y: 26, width: WIDTH - 28, height: HEIGHT - 26, tile: "w" },
]));
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_FARMSTEAD: ModelIsland = {
  name: "The Farmstead", localName: "Nông trại", doors: DOORS, townsfolk: [],
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS,
    residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber", weather: "leaves" },
  layout: {
    // A few steps up the lane from where it comes in.
    map: MAP, start: { x: 2.5, y: LANE.top + 0.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
