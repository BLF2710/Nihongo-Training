// The castle courtyard (/english/castle), inside the English isle's castle (docs/ENGLISH.md, phase 4), built from KayKit
// models (CC0, Kay Lousberg; scripts/world-models) at a village's scale (data/world/englishPlaceArt.ts) with the
// places' own pieces. Content only. A curtain wall round three sides, and on the south low stone fences and the
// gatehouse, so the camera sees in. Across the back of the yard, a little apart, stand the barracks (unit tests), the
// keep's great hall (choose your level, then the study dashboard), the armoury and the catapult tower (your progress),
// with lamps between them; the training yard's targets (the mock exam) are in the south-east, the well in the
// south-west. Sir Edmund, the castle knight, keeps the yard; a guard walks it, the armourer works at his anvil.
import { parseTownMap } from "../../lib/errands/townMap.ts";
import { countrysideAround } from "../../lib/world/countryside.ts";
import type { Direction } from "../../lib/errands/movement.ts";
import type { Door } from "../../lib/village/villageDoors.ts";
import type { CreatureSpot } from "../../lib/world/creatures.ts";
import { groundTakenBy, tilesOfPeople } from "../../lib/world/islandModels.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import { groundOfStandingResidents } from "../../lib/world/townLife.ts";
import type { Activity, Resident, RoutineStop } from "../../lib/world/townLife.ts";
import { countrysideScenery } from "./countrysideScenery.ts";
import { fronting, paintedGround, piece, shopPieces } from "./englishPlaceArt.ts";
import { place } from "./islandModelArt.ts";
import { doorTile, townspersonStanding } from "./modelIsland.ts";
import type { ModelIsland, TownsfolkPlace } from "./modelIsland.ts";

/** The curtain wall, taller than the yard's buildings' eaves; its straight lengths are then eight tiles long. */
const WALL_SCALE = 1.3;
const WALL_LENGTH = 8;
/** Lower than the walls, so the camera, looking in from the south, sees the traveller over it. */
const GATEHOUSE_SCALE = 0.8;
const WELL_SCALE = 1.2;
const WIDTH = 40;
const HEIGHT = 28;
/** The row the buildings' fronts stand on, across the back of the yard. */
const FRONT = 15;
/** The row of the low south wall and the gatehouse: nothing south of it can be walked to. */
export const COURTYARD_WALL_ROW = 25;
/** Where the side walls' inner faces are: the yard lies between them. */
const YARD = { west: 3, east: WIDTH - 4 };

const barracks = fronting("barracks", { x: 4, front: FRONT });
const keep = fronting("castle", { x: 14, front: FRONT });
const armoury = fronting("blacksmith", { x: 25, front: FRONT });
const tower = fronting("tower_catapult", { x: 33, front: FRONT });
const gatehouse = place("wall_straight_gate", { x: 16, y: COURTYARD_WALL_ROW }, { scale: GATEHOUSE_SCALE });

const northWall = [0, 1, 2, 3, 4].map(index => place("wall_straight", { x: index * WALL_LENGTH, y: 0 }, { scale: WALL_SCALE }));
const sideWalls = [3, 3 + WALL_LENGTH, 3 + 2 * WALL_LENGTH].flatMap(y => [
  place("wall_straight", { x: 0, y }, { scale: WALL_SCALE, facing: "right" }),
  place("wall_straight", { x: YARD.east + 1, y }, { scale: WALL_SCALE, facing: "left" }),
]);
/** Low fences either side of the gatehouse, three tiles each, and stores in the corners they leave. */
const southFences = [4, 7, 10, 13, 21, 24, 27, 30, 33].map(x => place("fence_stone", { x, y: COURTYARD_WALL_ROW }, { facing: "right" }));
const cornerStores = [place("crate_A_big", { x: YARD.west, y: COURTYARD_WALL_ROW }), place("barrel", { x: YARD.east, y: COURTYARD_WALL_ROW })];

/** The yard's buildings, the signs over the barracks', the armoury's and the tower's doors, and lamps between them. */
const BUILDINGS: readonly ModelPlacement[] = [
  keep, ...shopPieces({ building: barracks, sign: "Barracks" }), ...shopPieces({ building: armoury, sign: "Armoury" }),
  ...shopPieces({ building: tower, sign: "The Tower" }),
  place("flag_red", { x: doorTile(keep).x - 2, y: FRONT }, { isWalkable: true }), place("flag_red", { x: doorTile(keep).x + 2, y: FRONT }, { isWalkable: true }),
  ...[12, 24, 32].map(x => piece("lamp-post", x, FRONT)),
];

/** About the yard: the well and its bucket, stores by the barracks, a bench, the training yard. */
const YARD_PIECES: readonly ModelPlacement[] = [
  place("well", { x: 6, y: 19 }, { scale: WELL_SCALE }), place("bucket_water", { x: 8, y: 21 }),
  place("barrel", { x: 12, y: 17 }), place("crate_A_big", { x: 13, y: 17 }), place("resource_stone", { x: 23, y: 17 }),
  piece("bench", 9, 23), piece("lamp-post", 5, 23), piece("lamp-post", 34, 23),
  place("weaponrack", { x: 26, y: 20 }), ...[28, 30, 32].map(x => place("target", { x, y: 20 })),
];

const MODELS: readonly ModelPlacement[] = [...northWall, ...sideWalls, ...southFences, ...cornerStores, gatehouse, ...BUILDINGS, ...YARD_PIECES];

const TOWNSFOLK: readonly TownsfolkPlace[] = [{ id: "knight", tile: { x: 15, y: 19 }, facing: "right" }];
const PEOPLE = TOWNSFOLK.map(townspersonStanding);

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The castle's people at their work. */
const RESIDENTS: readonly Resident[] = [
  { id: "castle-guard", model: "knight", round: [stop(5, 18, "right", "stand", 4), stop(YARD.east - 1, 18, "left", "stand", 4)] },
  { id: "castle-armourer", model: "barbarian", round: [stop(doorTile(armoury).x - 2, FRONT + 1, "up", "hammer", 0)] },
  { id: "castle-archer", model: "ranger", round: [stop(31, 23, "up", "stand", 0)] },
  { id: "castle-groom", model: "rogue_hooded", round: [stop(22, 22, "down", "sweep", 5), stop(22, 18, "up", "sweep", 5)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "horse", at: { x: 35, y: 18.5 }, count: 1, range: 0.8 },
  { kind: "chicken", at: { x: 11.5, y: 20.5 }, count: 3, range: 1.2 },
  { kind: "crow", at: { x: 20, y: 3.5 }, count: 2 },
  { kind: "cat", at: { x: 4.5, y: 16.5 }, count: 1 },
];

const DOORS: readonly Door[] = [
  { id: "great-hall", label: "The great hall: choose your level", href: "/levels?next=/dashboard", tile: doorTile(keep) },
  { id: "barracks", label: "The barracks: unit tests", href: "/quizzes", tile: doorTile(barracks) },
  { id: "tower", label: "The tower: your progress", href: "/statistics/english", tile: doorTile(tower) },
  { id: "training-yard", label: "The training yard: mock exam", href: "/english/mock-exam", tile: { x: 30, y: 21 }, action: "Train" },
  { id: "gate", label: "The gate: back to the map", href: "/", tile: { x: doorTile(gatehouse).x, y: COURTYARD_WALL_ROW - 1 }, action: "Leave" },
];

/** The yard's gravel, and the path from the gate up to the keep, three tiles wide under its door and the gate's. */
const MAP = parseTownMap(paintedGround({ width: WIDTH, height: HEIGHT }, [
  { x: 0, y: 0, width: WIDTH, height: COURTYARD_WALL_ROW, tile: "," },
  { x: doorTile(keep).x - 1, y: FRONT, width: 3, height: COURTYARD_WALL_ROW - FRONT, tile: "=" },
]));
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_COURTYARD: ModelIsland = {
  name: "The Castle Courtyard", localName: "Sân lâu đài", doors: DOORS, townsfolk: TOWNSFOLK,
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: PEOPLE, backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS,
    residents: RESIDENTS, creatures: CREATURES, weather: "leaves" },
  layout: {
    // In the middle of a tile (positions are at the traveller's feet), just inside the gate, clear of it.
    map: MAP, start: { x: 21.5, y: 22.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...tilesOfPeople(PEOPLE), ...groundOfStandingResidents(RESIDENTS)],
  },
};
