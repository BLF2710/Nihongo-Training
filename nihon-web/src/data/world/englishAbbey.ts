// The abbey (/english/abbey), on the English map's river (data/world/englishMap.ts): a walled monastic precinct built
// from KayKit models (CC0, Kay Lousberg; scripts/world-models) at a village's scale (data/world/englishPlaceArt.ts)
// with the places' own pieces. Content only. At its heart the cloister: a square walk closed on the north by the abbey
// church (whose chapter house holds the grammar lessons), with the library (the grammar summary) and the scriptorium
// (reading) facing each other across it, and the garth in the middle, flower beds in its corners and benches, crossed by
// gravel paths that meet at the well. Beside the church the monks' dormitory and the infirmary, behind them the
// graveyard and the orchard; south of the cloister the herb garden and the fishpond, then the precinct's low dry-stone
// wall, with the gap in it back to the map. Its monks go about their day (lib/world/townLife), and those who stay put
// have a word for the traveller.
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
import { ENGLISH_BUILDING_SCALE, doorPathColumns, fronting, paintedGround, piece, rowOf } from "./englishPlaceArt.ts";
import type { GroundPatch } from "./englishPlaceArt.ts";
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** The abbey church is the pack's church, grown well past the other buildings, so it stands over the cloister as an
 *  abbey does. */
const CHURCH_SCALE = 2.2;
/** Three tiles each way, so the well's middle tile is where the garth's paths cross. */
const WELL_SCALE = 1.4;
const WIDTH = 40;
const HEIGHT = 31;
/** The cloister walk's outer edge; the garth lies inside it. */
const CLOISTER = { west: 12, east: 26, top: 11, bottom: 21 };
/** Where the garth's gravel paths cross, at the well. */
const CROSSING = { x: 19, y: 16 };
/** The row the precinct wall runs along: a low dry-stone wall, as round a country abbey's grounds (not a castle's
 *  curtain wall), so it doesn't hide the traveller or the gardens. */
const PRECINCT_WALL_ROW = 29;
/** Where each three-tile length of the wall starts, either side of the gap the path goes out through. */
const PRECINCT_WALL_XS = [3, 6, 9, 12, 15, 20, 23, 26, 29, 32, 35];

const abbeyChurch = fronting("abbey", { x: 16, front: CLOISTER.top }, { scale: CHURCH_SCALE });
// The library on the cloister's west side and the scriptorium on its east, turned to face each other.
const library = place("tower_B", { x: 3, y: 13 }, { scale: ENGLISH_BUILDING_SCALE, facing: "right" });
const scriptorium = place("home_A_green", { x: 29, y: 14 }, { scale: ENGLISH_BUILDING_SCALE, facing: "left" });
const dormitory = fronting("home_B", { x: 4, front: CLOISTER.top - 1 });
const infirmary = fronting("home_A", { x: 30, front: CLOISTER.top - 1 }, { isMirrored: true });

/** The monks' graveyard: rows of plain stones in the grass. */
const GRAVEYARD = [2, 4, 6, 8, 10].flatMap(x => [1, 3].map(y => place("rock_single_C", { x, y })));
/** The orchard behind the infirmary. */
const ORCHARD = [27, 30, 33, 36].map((x, index) => place(index % 2 === 0 ? "tree_single_A" : "tree_single_B", { x, y: 1 }, { isMirrored: index > 1 }));

/** The garth: the well where its paths cross, flower beds in its corners, benches and two trees. */
const GARTH: readonly ModelPlacement[] = [
  place("well", { x: CROSSING.x - 1, y: CROSSING.y - 1 }, { scale: WELL_SCALE }),
  ...[{ x: 13, y: 12 }, { x: 23, y: 12 }, { x: 13, y: 20 }, { x: 23, y: 20 }].map(corner => rowOf("flower-bed", corner, 3)),
  piece("bench", 14, 18), piece("bench", 23, 14), place("tree_single_A", { x: 14, y: 13 }), place("tree_single_B", { x: 23, y: 17 }, { isMirrored: true }),
  ...[{ x: CLOISTER.west - 1, y: CLOISTER.top - 2 }, { x: CLOISTER.east + 1, y: CLOISTER.top - 2 }, { x: CLOISTER.west - 1, y: CLOISTER.bottom + 1 },
    { x: CLOISTER.east + 1, y: CLOISTER.bottom + 1 }].map(({ x, y }) => piece("lamp-post", x, y)),
];

/** South of the cloister: the herb garden's beds and its water, the fishpond's catch, and the precinct wall with a
 *  tree at either end. */
const SOUTH: readonly ModelPlacement[] = [
  ...[23, 25, 27].map(y => rowOf("flower-bed", { x: 2, y }, 8)), place("bucket_water", { x: 10, y: 24 }), place("sack", { x: 1, y: 24 }, { isWalkable: true }),
  place("barrel", { x: 36, y: 24 }), place("crate_A_small", { x: 36, y: 25 }),
  ...PRECINCT_WALL_XS.map(x => place("fence_stone", { x, y: PRECINCT_WALL_ROW }, { facing: "right" })),
  place("tree_single_A", { x: 0, y: PRECINCT_WALL_ROW - 1 }), place("tree_single_B", { x: WIDTH - 2, y: PRECINCT_WALL_ROW - 1 }, { isMirrored: true }),
];

const MODELS: readonly ModelPlacement[] = [
  abbeyChurch, library, scriptorium, dormitory, infirmary, ...GRAVEYARD, ...ORCHARD, ...GARTH, ...SOUTH,
  place("trees_A_small", { x: 12, y: 1 }), rowOf("hedge", { x: 1, y: 11 }, 9), rowOf("hedge", { x: 29, y: 11 }, 10),
];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });
const corner = (x: number, y: number): RoutineStop => stop(x, y, "down", "stand", 0);

/** The abbey's monks and its lay brothers. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "abbey-librarian", model: "mage", round: [stop(10, 19, "down", "read", 0)],
    talk: { name: "The librarian", words: "Every rule we know is in one book: the summary.", meaning: "Mọi quy tắc chúng tôi biết đều nằm trong một cuốn sách: bản tóm tắt." } },
  { id: "abbey-scribe", model: "rogue_hooded", round: [stop(28, 19, "down", "read", 0)],
    talk: { name: "The scribe", words: "Read it slowly first, then read it again.", meaning: "Hãy đọc chậm trước, rồi đọc lại lần nữa." } },
  { id: "abbey-abbot", model: "knight", round: [stop(21, 12, "down", "wave", 0)],
    talk: { name: "The abbot", words: "Welcome to the abbey. Take your time: nobody hurries here.", meaning: "Chào mừng đến tu viện. Cứ thong thả: ở đây không ai vội cả." } },
  { id: "abbey-gardener", model: "barbarian", round: [stop(5, 24, "up", "tend", 0)],
    talk: { name: "The gardener", words: "Words are like seeds: plant a few every day.", meaning: "Từ vựng giống như hạt giống: mỗi ngày hãy gieo một ít." } },
  { id: "abbey-fisher", model: "ranger", round: [stop(31, 27, "up", "fish", 0)] },
  // Round the cloister walk, sweeping at two corners.
  { id: "abbey-sweeper", model: "ranger", round: [stop(CLOISTER.west, CLOISTER.top, "down", "sweep", 5), corner(CLOISTER.west, CLOISTER.bottom),
    stop(CLOISTER.east, CLOISTER.bottom, "up", "sweep", 5), corner(CLOISTER.east, CLOISTER.top)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "butterfly", at: { x: 16.5, y: 14 }, count: 3 },
  { kind: "sparrow", at: { x: 32, y: 4.5 }, count: 3 },
  { kind: "crow", at: { x: 6, y: 2.5 }, count: 2 },
  { kind: "dragonfly", at: { x: 31, y: 24.5 }, count: 2 },
  { kind: "cat", at: { x: 37.5, y: 20.5 }, count: 1 },
];

/** Where the path out of the precinct leaves the abbey's grounds, at their south edge. */
const GATE = { x: CROSSING.x, y: HEIGHT - 1 };

const DOORS: readonly Door[] = [
  { id: "chapter-house", label: "The chapter house: grammar", href: "/english/grammar", tile: doorTile(abbeyChurch) },
  { id: "library", label: "The library: grammar summary", href: "/english/grammar/summary", tile: doorTile(library) },
  { id: "scriptorium", label: "The scriptorium: reading", href: "/english/reading", tile: doorTile(scriptorium) },
  { id: "gate", label: "The gate: back to the map", href: "/", tile: GATE, action: "Leave" },
];

// The cloister walk (=) round the garth, whose gravel paths (,) cross at the well; the library's and the
// scriptorium's paths off the walk, two rows wide under their doors, which fall between two; the dormitory's and the
// infirmary's along to the walk's corners; the fishpond (~); the path down through the wall and out, three tiles wide
// under the church's door and the cross's middle.
const sidePath = (fromX: number, toX: number): GroundPatch => ({ x: Math.min(fromX, toX), y: CROSSING.y - 1, width: Math.abs(toX - fromX) + 1, height: 2, tile: "=" });
const lanePath = (door: { x: number; width: number }, toX: number): GroundPatch =>
  ({ x: Math.min(door.x, toX), y: CLOISTER.top - 1, width: Math.max(door.x + door.width, toX + 1) - Math.min(door.x, toX), height: 1, tile: "=" });
const MAP = parseTownMap(paintedGround({ width: WIDTH, height: HEIGHT }, [
  { x: CLOISTER.west, y: CLOISTER.top, width: CLOISTER.east - CLOISTER.west + 1, height: CLOISTER.bottom - CLOISTER.top + 1, tile: "=" },
  { x: CLOISTER.west + 1, y: CLOISTER.top + 1, width: CLOISTER.east - CLOISTER.west - 1, height: CLOISTER.bottom - CLOISTER.top - 1, tile: "." },
  { x: CLOISTER.west + 1, y: CROSSING.y, width: CLOISTER.east - CLOISTER.west - 1, height: 1, tile: "," },
  { x: CROSSING.x, y: CLOISTER.top + 1, width: 1, height: CLOISTER.bottom - CLOISTER.top - 1, tile: "," },
  sidePath(doorTile(library).x, CLOISTER.west), sidePath(CLOISTER.east, doorTile(scriptorium).x),
  lanePath(doorPathColumns(dormitory), CLOISTER.west), lanePath(doorPathColumns(infirmary), CLOISTER.east),
  { x: 28, y: 23, width: 7, height: 4, tile: "~" },
  { x: CROSSING.x - 1, y: CLOISTER.bottom + 1, width: 3, height: HEIGHT - CLOISTER.bottom - 1, tile: "=" },
]));
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_ABBEY: ModelIsland = {
  name: "The Abbey", localName: "Tu viện", doors: DOORS, townsfolk: [],
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS,
    residents: RESIDENTS, creatures: CREATURES, weather: "leaves" },
  layout: {
    // Inside the wall, on the path up to the cloister.
    map: MAP, start: { x: CROSSING.x + 0.5, y: 26.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
