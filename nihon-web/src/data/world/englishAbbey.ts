// The abbey (/english/abbey), on the English map's river (data/world/englishMap.ts): a walled monastic precinct built
// from KayKit models (CC0, Kay Lousberg; scripts/world-models). Content only. At its heart the cloister: a square walk
// closed on the north by the abbey church (whose chapter house holds the grammar lessons), with the library (the
// grammar summary) and the scriptorium (reading) facing each other across it, and the garth in the middle, crossed by
// gravel paths that meet at the well. Round it, the monks' graveyard and the orchard to the north, the herb garden and
// the fishpond to the south, and the precinct's low dry-stone wall, with the gap in it back to the map. Its monks go about their day
// (lib/world/townLife), and those who stay put have a word for the traveller.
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

/** The abbey church is the pack's church; grown, so it stands over the cloister as an abbey does. */
const CHURCH_SCALE = 1.5;
const SCRIPTORIUM_SCALE = 1.2;
const BUSH_SCALE = 0.4;
/** The row the precinct wall runs along: a low dry-stone wall, as round a country abbey's grounds (not a castle's
 *  curtain wall), so it doesn't hide the traveller or the gardens. */
const PRECINCT_WALL_ROW = 17;
/** Where each three-tile length of the wall starts, either side of the gap the path goes out through. */
const PRECINCT_WALL_XS = [2, 5, 8, 11, 16, 19, 22, 25];

const abbeyChurch = place("abbey", { x: 12, y: 1 }, { scale: CHURCH_SCALE });
// The library on the cloister's west side and the scriptorium on its east, turned to face each other.
const library = place("tower_B", { x: 3, y: 7 }, { facing: "right" });
const scriptorium = place("home_B_yellow", { x: 23, y: 8 }, { scale: SCRIPTORIUM_SCALE, facing: "left" });

/** The monks' graveyard: rows of plain stones in the grass. */
const GRAVEYARD = [2, 4, 6].flatMap(x => [2, 4].map(y => place("rock_single_C", { x, y })));
/** The orchard north-east of the cloister. */
const ORCHARD = [19, 22, 25].flatMap(x => [1, 4].map((y, row) => place(row === 0 ? "tree_single_A" : "tree_single_B", { x, y }, { isMirrored: x === 22 })));

const MODELS: readonly ModelPlacement[] = [
  abbeyChurch, library, scriptorium,
  place("trees_A_small", { x: 7, y: 0 }), place("tree_single_B", { x: 0, y: 0 }),
  ...GRAVEYARD, ...ORCHARD,
  // The garth: the well where its paths cross, a tree and a rose bush in the corners.
  place("well", { x: 14, y: 9 }), place("tree_single_A", { x: 10, y: 7 }), place("tree_single_B", { x: 18, y: 11 }, { isMirrored: true }),
  place("forest_bush_3_a", { x: 18, y: 7 }, { scale: BUSH_SCALE }), place("forest_bush_3_a", { x: 10, y: 12 }, { scale: BUSH_SCALE, isMirrored: true }),
  // The herb garden and its water, and the fishpond's catch.
  place("bucket_water", { x: 7, y: 15 }), place("sack", { x: 0, y: 15 }, { isWalkable: true }),
  place("barrel", { x: 28, y: 14 }), place("crate_A_small", { x: 28, y: 15 }),
  // The precinct wall, the path out through the gap in the middle, and a tree at either end.
  ...PRECINCT_WALL_XS.map(x => place("fence_stone", { x, y: PRECINCT_WALL_ROW }, { facing: "right" })),
  place("tree_single_A", { x: 0, y: PRECINCT_WALL_ROW }), place("tree_single_B", { x: 28, y: PRECINCT_WALL_ROW }, { isMirrored: true }),
];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });
const corner = (x: number, y: number): RoutineStop => stop(x, y, "down", "stand", 0);

/** The abbey's monks and its lay brothers. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "abbey-librarian", model: "mage", round: [stop(7, 8, "down", "read", 0)],
    talk: { name: "The librarian", words: "Every rule we know is in one book: the summary.", meaning: "Mọi quy tắc chúng tôi biết đều nằm trong một cuốn sách: bản tóm tắt." } },
  { id: "abbey-scribe", model: "rogue_hooded", round: [stop(22, 8, "down", "read", 0)],
    talk: { name: "The scribe", words: "Read it slowly first, then read it again.", meaning: "Hãy đọc chậm trước, rồi đọc lại lần nữa." } },
  { id: "abbey-abbot", model: "knight", round: [stop(13, 7, "down", "wave", 0)],
    talk: { name: "The abbot", words: "Welcome to the abbey. Take your time: nobody hurries here.", meaning: "Chào mừng đến tu viện. Cứ thong thả: ở đây không ai vội cả." } },
  { id: "abbey-gardener", model: "barbarian", round: [stop(4, 15, "up", "tend", 0)],
    talk: { name: "The gardener", words: "Words are like seeds: plant a few every day.", meaning: "Từ vựng giống như hạt giống: mỗi ngày hãy gieo một ít." } },
  { id: "abbey-fisher", model: "ranger", round: [stop(24, 16, "up", "fish", 0)] },
  // Round the cloister walk, sweeping at two corners.
  { id: "abbey-sweeper", model: "ranger", round: [stop(8, 7, "down", "sweep", 5), corner(8, 13), stop(21, 13, "up", "sweep", 5), corner(21, 6), corner(8, 6)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "butterfly", at: { x: 11.5, y: 11 }, count: 3 },
  { kind: "sparrow", at: { x: 22.5, y: 6.5 }, count: 3 },
  { kind: "crow", at: { x: 4, y: 3.5 }, count: 2 },
  { kind: "dragonfly", at: { x: 25, y: 14.8 }, count: 2 },
  { kind: "cat", at: { x: 2.5, y: 15.5 }, count: 1 },
];

/** Where the path out of the precinct leaves the abbey's grounds, at their south edge. */
const GATE = { x: 14, y: 20 };

const DOORS: readonly Door[] = [
  { id: "chapter-house", label: "The chapter house: grammar", href: "/english/grammar", tile: doorTile(abbeyChurch) },
  { id: "library", label: "The library: grammar summary", href: "/english/grammar/summary", tile: doorTile(library) },
  { id: "scriptorium", label: "The scriptorium: reading", href: "/english/reading", tile: doorTile(scriptorium) },
  { id: "gate", label: "The gate: back to the map", href: "/", tile: GATE, action: "Leave" },
];

// The cloister walk (=) round the garth, whose gravel paths (,) cross at the well, with flower beds (*) in its corners;
// the library's and the scriptorium's steps off the walk; the herb beds and the fishpond (~) south of the cloister; the
// path down through the wall and out.
const MAP = parseTownMap([
  "..............................",
  "..............................",
  "..............................",
  "..............................",
  "..............................",
  "..............................",
  "........==============........",
  "........=*....,,....*=........",
  "........=.....,,.....=........",
  ".......==,,,,,,,,,,,,==.......",
  "........=,,,,,,,,,,,,=........",
  "........=.....,,.....=........",
  "........=*....,,....*=........",
  "........==============........",
  ".******.......==......~~~~~~..",
  "..............==......~~~~~~..",
  ".******.......==..............",
  "..............==..............",
  "..............==..............",
  "..............==..............",
  "..............==..............",
]);
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_ABBEY: ModelIsland = {
  name: "The Abbey", localName: "Tu viện", doors: DOORS, townsfolk: [],
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS, residents: RESIDENTS, creatures: CREATURES },
  layout: {
    // Just inside the wall, on the path up to the cloister.
    map: MAP, start: { x: 15.5, y: 14.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
