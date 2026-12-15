// The market square (/english/market-square), the heart of the English map's market town (data/world/englishMap.ts;
// docs/ENGLISH.md, phase 4): the English learner's town square, as the village square is the Japanese learner's. Built
// from KayKit models (CC0, Kay Lousberg; scripts/world-models) at a village's scale (data/world/englishPlaceArt.ts)
// with the places' own pieces. Content only. Along the north side, a little apart, the town's shops with their signs:
// the King's Head (word games), the market hall (vocabulary), the baker's, the butcher's, the grocer's and the
// haberdasher's, lamps between them. On the cobbles, market stalls round the well, the stage (speaking) on the east
// side and a pedlar's tent in the south-west, benches and trees along the south. Four townsfolk give the day's news and
// errands (lib/englishTown), and the banners round the square turn from blue to gold as the errands get done; the
// stallholders and a busker go about their day. The lane back to the map leaves to the west.
import { parseTownMap } from "../../lib/errands/townMap.ts";
import { countrysideAround } from "../../lib/world/countryside.ts";
import type { Direction, Vector } from "../../lib/errands/movement.ts";
import type { Door } from "../../lib/village/villageDoors.ts";
import type { CreatureSpot } from "../../lib/world/creatures.ts";
import { groundTakenBy, tilesOfPeople } from "../../lib/world/islandModels.ts";
import type { IslandPerson, ModelPlacement, SwitchedLantern } from "../../lib/world/islandModels.ts";
import { groundOfStandingResidents } from "../../lib/world/townLife.ts";
import type { Activity, Resident, RoutineStop } from "../../lib/world/townLife.ts";
import { countrysideScenery } from "./countrysideScenery.ts";
import { ENGLISH_BUILDING_SCALE, paintedGround, piece, rowOf, shopPieces, shopsAlong } from "./englishPlaceArt.ts";
import { place } from "./islandModelArt.ts";
import { doorTile, townspersonStanding } from "./modelIsland.ts";
import type { ModelIsland, TownsfolkPlace } from "./modelIsland.ts";

const WELL_SCALE = 1.2;
const TENT_SCALE = 1.6;
const WIDTH = 44;
const HEIGHT = 27;
/** The cobbled square, by its rows; the shops' fronts stand on its first. */
const SQUARE = { top: 9, bottom: 22 };
/** The rows of the lane west, back to the map. */
const LANE = { top: 15, rows: 2 };

/** The shops along the north side, west to east. */
const SHOPS = shopsAlong({ x: 2, front: SQUARE.top }, [
  { model: "tavern", sign: "The King's Head" }, { model: "home_B_yellow", sign: "Baker" }, { model: "market", sign: "Market Hall" },
  { model: "home_B_red", sign: "Butcher", isMirrored: true }, { model: "home_A_green", sign: "Grocer" }, { model: "home_B", sign: "Haberdasher" },
]);
const tavern = SHOPS[0].building;
const market = SHOPS[2].building;
const stage = place("stage", { x: 37, y: 13 }, { scale: ENGLISH_BUILDING_SCALE, facing: "left" });

/** The shops and their signs, lamps in the gaps between them. */
const SHOP_ROW: readonly ModelPlacement[] = [...SHOPS.flatMap(shopPieces), ...[8, 14, 25, 31, 37].map(x => piece("lamp-post", x, SQUARE.top))];

/** On the cobbles: the well in the middle, the stalls round it, the stage and the pedlar's tent with his wares. */
const SQUARE_PIECES: readonly ModelPlacement[] = [
  stage, place("well", { x: 21, y: 14 }, { scale: WELL_SCALE }), place("bucket_water", { x: 23, y: 16 }),
  piece("stall-apples", 8, 12), piece("stall-bread", 13, 12), piece("stall-cloth", 26, 12), piece("stall-apples", 30, 12),
  piece("stall-cloth", 10, 18), piece("stall-bread", 28, 18),
  place("tent", { x: 3, y: 18 }, { scale: TENT_SCALE }), place("crate_open", { x: 6, y: 18 }), place("sack", { x: 6, y: 19 }, { isWalkable: true }),
  place("barrel", { x: 35, y: 18 }), place("barrel", { x: 36, y: 18 }), place("wheelbarrow", { x: 18, y: 20 }),
];

/** Along the south side: lamps and benches on the cobbles, then a hedge and trees on the grass. */
const SOUTH_SIDE: readonly ModelPlacement[] = [
  ...[12, 20, 31].map(x => piece("lamp-post", x, SQUARE.bottom)), piece("bench", 5, SQUARE.bottom), piece("bench", 35, SQUARE.bottom),
  rowOf("hedge", { x: 1, y: SQUARE.bottom + 1 }, 14), rowOf("hedge", { x: 28, y: SQUARE.bottom + 1 }, 15),
  rowOf("flower-bed", { x: 17, y: SQUARE.bottom + 1 }, 9),
  place("tree_single_A", { x: 3, y: 24 }), place("tree_single_B", { x: 9, y: 24 }, { isMirrored: true }),
  place("tree_single_B", { x: 31, y: 24 }), place("tree_single_A", { x: 38, y: 24 }, { isMirrored: true }),
];

const MODELS: readonly ModelPlacement[] = [...SHOP_ROW, ...SQUARE_PIECES, ...SOUTH_SIDE];

/** Round the square: the errand banners, blue until the day's errands are done, gold as they get done. */
const BANNER_TILES: readonly Vector[] = [
  { x: 1, y: 11 }, { x: 1, y: 21 }, { x: 42, y: 11 }, { x: 42, y: 21 }, { x: 16, y: 11 }, { x: 26, y: 11 }, { x: 16, y: 21 }, { x: 26, y: 21 },
];
const BANNERS: readonly SwitchedLantern[] = BANNER_TILES.map(tile => ({ lit: place("flag_yellow", tile), unlit: place("flag_blue", tile) }));

const TOWNSFOLK: readonly TownsfolkPlace[] = [
  { id: "barbarian", tile: { x: 18, y: 11 }, facing: "down" },
  { id: "rogue_hooded", tile: { x: 6, y: 11 }, facing: "down" },
  { id: "mage", tile: { x: 24, y: 18 }, facing: "left" },
  { id: "ranger", tile: { x: 34, y: 14 }, facing: "right" },
];
const PEOPLE: readonly IslandPerson[] = TOWNSFOLK.map(townspersonStanding);

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The square's stallholders, a busker and a sweeper. The townsfolk above give the news; these just go about their day. */
const RESIDENTS: readonly Resident[] = [
  { id: "market-apple-seller", model: "mage", round: [stop(9, 14, "up", "wave", 0)] },
  { id: "market-baker", model: "barbarian", round: [stop(14, 14, "up", "stand", 0)] },
  { id: "market-busker", model: "knight", round: [stop(33, 20, "left", "cheer", 0)] },
  { id: "market-sweeper", model: "ranger", round: [stop(8, 21, "down", "sweep", 5), stop(15, 21, "down", "sweep", 5)] },
  { id: "market-shopper", model: "rogue_hooded", round: [stop(4, 10, "up", "stand", 3), stop(40, 10, "up", "stand", 3)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "sparrow", at: { x: 19, y: 18 }, count: 4 },
  { kind: "crow", at: { x: 29, y: 16.5 }, count: 2 },
  { kind: "cat", at: { x: 40.5, y: 20.5 }, count: 1 },
  { kind: "butterfly", at: { x: 21, y: 23.5 }, count: 2 },
];

const DOORS: readonly Door[] = [
  { id: "tavern", label: "The King's Head: word games", href: "/arcade", tile: doorTile(tavern) },
  { id: "market", label: "The market hall: vocabulary", href: "/english/vocabulary", tile: doorTile(market) },
  { id: "stage", label: "The stage: speaking", href: "/english/speaking", tile: doorTile(stage), action: "Perform" },
  { id: "lane", label: "The lane: back to the map", href: "/", tile: { x: 0, y: LANE.top }, action: "Leave" },
];

/** The cobbled square, and the lane west from its middle back to the island. */
const MAP = parseTownMap(paintedGround({ width: WIDTH, height: HEIGHT }, [
  { x: 1, y: SQUARE.top, width: WIDTH - 2, height: SQUARE.bottom - SQUARE.top + 1, tile: "," },
  { x: 0, y: LANE.top, width: 1, height: LANE.rows, tile: "=" },
]));
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_MARKET_SQUARE: ModelIsland = {
  name: "The Market Square", localName: "Quảng trường chợ", doors: DOORS, townsfolk: TOWNSFOLK,
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: PEOPLE, backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS,
    lanterns: BANNERS, residents: RESIDENTS, creatures: CREATURES, weather: "leaves" },
  layout: {
    map: MAP, start: { x: 2.5, y: LANE.top + 0.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...BANNER_TILES.map(tile => ({ ...tile, width: 1, height: 1 })), ...tilesOfPeople(PEOPLE), ...groundOfStandingResidents(RESIDENTS)],
  },
};
