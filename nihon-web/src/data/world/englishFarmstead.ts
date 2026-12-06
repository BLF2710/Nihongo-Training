// The farmstead (/english/farmstead), in the English map's south-west (data/world/englishMap.ts): a working farm built
// from KayKit models (CC0, Kay Lousberg; scripts/world-models). Content only. A lane comes in from the west to the
// farmyard, where the farmhouse (the day's reviews wait at its kitchen table) and the barn stand round the gravel with
// the woodpile behind; north of the yard the orchard, south of the lane the sheep's pasture walled in dry stone and the
// duck pond. A brook runs down the farm; over its bridge the windmill, where new words are sown as flashcards, stands
// above its wheat fields and the hay meadow. Its people go about their day (lib/world/townLife), and those who stay
// put have a word for the traveller.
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
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** The farm's buildings, grown a little, as the pack's are modelled for a whole village on one hexagon. */
const BUILDING_SCALE = 1.3;
const FIELD_SCALE = 0.6;
/** The pasture's dry-stone wall: its top and bottom rows, and its west and east columns. */
const PASTURE = { top: 13, bottom: 20, west: 0, east: 13 } as const;

const farmhouse = place("home_A_red", { x: 8, y: 2 }, { scale: BUILDING_SCALE });
// The barn on the yard's west side, turned to face into it.
const barn = place("home_B_red", { x: 1, y: 6 }, { scale: BUILDING_SCALE, facing: "right" });
const windmill = place("windmill", { x: 24, y: 1 }, { scale: BUILDING_SCALE });

/** The pasture's wall, three tiles a length: along the top (with a gap to walk in by), the bottom and either side. */
const PASTURE_WALL = [
  ...[1, 4, 10].map(x => place("fence_stone", { x, y: PASTURE.top }, { facing: "right" })),
  ...[1, 4, 7, 10].map(x => place("fence_stone", { x, y: PASTURE.bottom }, { facing: "right" })),
  ...[PASTURE.west, PASTURE.east].flatMap(x => [PASTURE.top + 1, PASTURE.top + 4].map(y => place("fence_stone", { x, y }))),
];

const ORCHARD = [13, 16].flatMap(x => [1, 4].map((y, row) => place(row === 0 ? "tree_single_A" : "tree_single_B", { x, y }, { isMirrored: x === 16 })));

const MODELS: readonly ModelPlacement[] = [
  farmhouse, barn, windmill,
  ...ORCHARD, place("tree_single_B", { x: 28, y: 7 }), place("trees_A_small", { x: 2, y: 0 }),
  // Behind the barn the woodpile and the chopping block.
  place("resource_lumber", { x: 1, y: 4 }), place("tree_single_A_cut", { x: 4, y: 4 }),
  // About the yard.
  place("barrel", { x: 14, y: 6 }), place("crate_open", { x: 13, y: 7 }), place("wheelbarrow", { x: 7, y: 9 }),
  // Flour sacks at the mill, and its cart.
  place("sack", { x: 23, y: 4 }, { isWalkable: true }), place("sack", { x: 28, y: 4 }, { isWalkable: true }), place("wheelbarrow", { x: 28, y: 5 }),
  place("grain", { x: 22, y: 11 }, { scale: FIELD_SCALE }), place("grain", { x: 26, y: 11 }, { scale: FIELD_SCALE }),
  ...PASTURE_WALL,
  place("bucket_water", { x: 18, y: 15 }),
];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The farm's people at their work. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "farmstead-miller", model: "barbarian", round: [stop(25, 5, "down", "stand", 0)],
    talk: { name: "The miller", words: "Sow a few new words every day, and they will grow.", meaning: "Mỗi ngày gieo vài từ mới, rồi chúng sẽ lớn lên." } },
  { id: "farmstead-cook", model: "mage", round: [stop(10, 6, "down", "wave", 0)],
    talk: { name: "The cook", words: "Supper's on the table: today's reviews are waiting inside.", meaning: "Bữa tối đã dọn: bài ôn hôm nay đang chờ trong nhà." } },
  { id: "farmstead-shepherd", model: "rogue_hooded", round: [stop(11, 12, "down", "stand", 0)],
    talk: { name: "The shepherd", words: "I count my sheep every evening, to find the ones that wandered off.", meaning: "Tối nào tôi cũng đếm cừu, để tìm những con đi lạc." } },
  { id: "farmstead-farmer", model: "ranger", round: [stop(24, 15, "up", "tend", 0)],
    talk: { name: "The farmer", words: "You reap what you sow, so come back at harvest time.", meaning: "Gieo gì gặt nấy, nên nhớ quay lại vào mùa gặt nhé." } },
  { id: "farmstead-woodcutter", model: "knight", round: [stop(3, 4, "right", "chop", 0)] },
  // Across the yard and back.
  { id: "farmstead-farmhand", model: "ranger", round: [stop(8, 10, "down", "sweep", 5), stop(14, 10, "down", "sweep", 5)] },
];

const CREATURES: readonly CreatureSpot[] = [
  // The pasture's flock and two cows, the pigs by the barn, and the farm horse out in the hay meadow.
  { kind: "sheep", at: { x: 4.5, y: 16.5 }, count: 5, range: 2.2 },
  { kind: "cow", at: { x: 9.5, y: 17 }, count: 2, range: 1.8 },
  { kind: "pig", at: { x: 4.5, y: 10.2 }, count: 2, range: 0.8 },
  { kind: "horse", at: { x: 25, y: 19 }, count: 1, range: 1.2 },
  { kind: "chicken", at: { x: 11.5, y: 8.5 }, count: 4, range: 1.5 },
  { kind: "dragonfly", at: { x: 16.5, y: 15 }, count: 3 },
  { kind: "butterfly", at: { x: 15.5, y: 3.5 }, count: 3 },
  { kind: "crow", at: { x: 25.5, y: 18.5 }, count: 3, range: 2 },
  { kind: "cat", at: { x: 11.5, y: 4.5 }, count: 1 },
];

/** Where the lane leaves the farm, at its west edge. */
const LANE_END = { x: 0, y: 11 };

const DOORS: readonly Door[] = [
  { id: "farmhouse", label: "The farmhouse: review", href: "/english/review", tile: doorTile(farmhouse) },
  { id: "windmill", label: "The windmill: flashcards", href: "/english/flashcards", tile: doorTile(windmill) },
  { id: "lane", label: "The lane: back to the map", href: "/", tile: LANE_END, action: "Leave" },
];

// The farmyard's gravel (,) with the farmhouse's and the barn's steps; the lane (=) in from the west; the brook (~)
// down the farm, its bridge (b), the track up to the mill and the one down between its fields; the duck pond, and the hay meadow's tall grass (w).
const MAP = parseTownMap([
  "...................~~~........",
  "...................~~~........",
  "...................~~~........",
  "...................~~~........",
  "...................~~~....=...",
  ".........,.........~~~....=...",
  "......,,,,,,,,,....~~~....=...",
  ".....,,,,,,,,,,....~~~....=...",
  "......,,,,,,,,,....~~~....=...",
  "......,,,,,,,,,====bbb=====...",
  "......,,,,,,,,,....bbb...=....",
  "===============....~~~...=....",
  "...................~~~...=....",
  "...................~~~...=....",
  "...............~~~.~~~...=....",
  "...............~~~.~~~...=....",
  "...............~~~.~~~...=....",
  "...................~~~wwwwwwww",
  "...................~~~wwwwwwww",
  "...................~~~wwwwwwww",
  "...................~~~wwwwwwww",
  "...................~~~........",
]);
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_FARMSTEAD: ModelIsland = {
  name: "The Farmstead", localName: "Nông trại", doors: DOORS, townsfolk: [],
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS, residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber" },
  layout: {
    // A few steps up the lane from where it comes in.
    map: MAP, start: { x: 2.5, y: 11.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
