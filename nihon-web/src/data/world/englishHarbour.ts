// The harbour (/english/harbour), on the English map's south coast (data/world/englishMap.ts): a little port built from
// KayKit models (CC0, Kay Lousberg) at a village's scale (data/world/englishPlaceArt.ts), with the places' own pieces and
// ships and boats from Kenney's Pirate Kit (CC0, kenney.nl; scripts/world-models). Content only. Seen from inland, as
// the traveller comes up the road: the harbour street with its stalls and lamps, then the harbourside's shops with
// their signs and their backs to the quay, a little apart, alleys between them up to it (among them the Ship Inn,
// where sailors' tales are heard: listening, and the harbourmaster's lookout: Listen & answer); beyond the quay three
// timber piers out into the sea, a ship moored by the outer two and the ferry's rowing boat at the end of the long one
// in the middle, which rows over to the Katakana island. Its people go about their day (lib/world/townLife), and those
// who stay put have a word for the traveller.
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
import { boatRoute } from "../../lib/world/languageCrossing.ts";
import { BUILDING_GAP, paintedGround, piece, rowOf, shopPieces, shopsAlong } from "./englishPlaceArt.ts";
import type { GroundPatch } from "./englishPlaceArt.ts";
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** Kenney's ships and boats are modelled far bigger than the KayKit buildings. */
const SHIP_SCALE = 0.17;
const BOAT_SCALE = 0.25;
const CRATE_SCALE = 0.3;
const WELL_SCALE = 1.2;
const WIDTH = 46;
const HEIGHT = 30;
/** The sea's rows, then the quay's, along the top of the place: wide enough that the shops' roofs, nearer the
 *  viewer, leave its north side in sight. */
const SEA_ROWS = 9;
const QUAY = { top: SEA_ROWS, rows: 4 };
/** The harbour street, the shops' fronts on its first row. */
const STREET = { top: 19, rows: 2 };
/** The three piers, each out from the top of an alley: their west column and the row each reaches out to. */
const PIERS = [{ x: 13, end: 2 }, { x: 25, end: 0 }, { x: 31, end: 3 }] as const;
/** The road inland: its west column, from the street down to the place's south edge. */
const ROAD = 22;
/** The row the stalls along the street's south side start on. */
const STALL_ROW = STREET.top + STREET.rows + 1;

/** The harbourside's shops, west to east, backs to the quay. */
const SHOPS = shopsAlong({ x: 1, front: STREET.top }, [
  { model: "home_B", sign: "Chandler" }, { model: "tavern", sign: "The Ship Inn" }, { model: "home_A_green", sign: "Fishmonger" },
  { model: "home_B_yellow", sign: "Sailmaker", isMirrored: true }, { model: "home_B_red", sign: "Customs House" },
  { model: "tower_A", sign: "Harbourmaster" }, { model: "home_A", sign: "Smokehouse", isMirrored: true },
]);
const inn = SHOPS[1].building;
const lookout = SHOPS[5].building;
/** The alleys between the shops, up from the street to the quay. */
const ALLEYS: readonly GroundPatch[] = SHOPS.slice(0, -1).map(({ building: { at } }) => ({
  x: at.x + at.width, y: QUAY.top + QUAY.rows, width: BUILDING_GAP, height: STREET.top - QUAY.top - QUAY.rows, tile: "=",
}));

/** The shipping in the harbour, broadside to the town, and the boats. */
const SHIPPING: readonly ModelPlacement[] = [
  place("ship_large", { x: 1, y: 4 }, { scale: SHIP_SCALE, facing: "right", isAfloat: true }),
  place("ship_medium", { x: 39, y: 5 }, { scale: SHIP_SCALE, facing: "left", isAfloat: true }),
  // The ferry, at the end of the long pier.
  place("boat_row_large", { x: PIERS[1].x + 2, y: 1 }, { scale: BOAT_SCALE, isAfloat: true }),
  place("boat_row_small", { x: 18, y: 5 }, { scale: BOAT_SCALE, facing: "right", isAfloat: true }),
];

/** The quay's cargo, kept off the piers' ends and the alleys' tops. */
const CARGO: readonly ModelPlacement[] = [
  place("crate_bottles", { x: 3, y: QUAY.top }, { scale: CRATE_SCALE }), place("barrel", { x: 4, y: QUAY.top }), place("barrel", { x: 5, y: QUAY.top }),
  place("sack", { x: 9, y: QUAY.top }, { isWalkable: true }), place("crate_A_big", { x: 17, y: QUAY.top }), place("crate_open", { x: 18, y: QUAY.top }),
  place("crate_bottles", { x: 28, y: QUAY.top }, { scale: CRATE_SCALE }), place("resource_lumber", { x: 40, y: QUAY.top }),
  ...[7, 20, 35].map(x => piece("lamp-post", x, QUAY.top + 1)), piece("bench", 42, QUAY.top + 1),
];

/** Along the harbour street's south side: lamps, stalls, a bench and the well; then a hedge, flowers and trees. */
const STREET_SIDE: readonly ModelPlacement[] = [
  ...[5, 13, 19, 31, 38].map(x => piece("lamp-post", x, STREET.top + STREET.rows)),
  piece("stall-bread", 7, STALL_ROW), piece("stall-cloth", 14, STALL_ROW), piece("stall-apples", 26, STALL_ROW), piece("bench", 33, STALL_ROW),
  place("well", { x: 41, y: STALL_ROW }, { scale: WELL_SCALE }), place("wheelbarrow", { x: 2, y: STALL_ROW }),
  rowOf("hedge", { x: 1, y: STALL_ROW + 3 }, ROAD - 2), rowOf("hedge", { x: ROAD + 3, y: STALL_ROW + 3 }, WIDTH - ROAD - 4),
  rowOf("flower-bed", { x: 15, y: STALL_ROW + 4 }, 5), rowOf("flower-bed", { x: ROAD + 3, y: STALL_ROW + 4 }, 5),
  ...[3, 9, 35, 41].map((x, index) => place(index % 2 === 0 ? "tree_single_A" : "tree_single_B", { x, y: STALL_ROW + 5 }, { isMirrored: index > 1 })),
];

const MODELS: readonly ModelPlacement[] = [...SHIPPING, ...CARGO, ...SHOPS.flatMap(shopPieces), ...STREET_SIDE];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** Where the ferry is boarded, at the end of the long pier beside the ferryman. */
const FERRY_STEP = { x: PIERS[1].x + 1, y: 1 };

/** The harbour's people. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "harbour-innkeeper", model: "barbarian", round: [stop(doorTile(inn).x - 1, STREET.top + STREET.rows, "up", "wave", 0)],
    talk: { name: "The innkeeper", words: "Sit by the fire and listen: every sailor here has a story.", meaning: "Ngồi bên lò sưởi mà nghe: thủy thủ nào ở đây cũng có một câu chuyện." } },
  { id: "harbour-harbourmaster", model: "knight", round: [stop(doorTile(lookout).x + 2, STREET.top + STREET.rows, "up", "stand", 0)],
    talk: { name: "The harbourmaster", words: "Listen for the ship's bell, then answer its call.", meaning: "Hãy lắng nghe tiếng chuông tàu, rồi đáp lại lời gọi." } },
  { id: "harbour-ferryman", model: "ranger", round: [stop(PIERS[1].x, 1, "up", "stand", 0)],
    talk: { name: "The ferryman", words: "Hop in! This boat rows you over to the Katakana island.", meaning: "Lên thuyền nào! Con thuyền này sẽ chở bạn sang đảo Katakana." } },
  { id: "harbour-fisher", model: "rogue_hooded", round: [stop(PIERS[0].x + 1, PIERS[0].end, "up", "fish", 0)] },
  // Along the quay, from one end to the other and back, and a sailor along the street.
  { id: "harbour-docker", model: "barbarian", round: [stop(1, QUAY.top + 2, "up", "sweep", 5), stop(WIDTH - 2, QUAY.top + 2, "up", "sweep", 5)] },
  { id: "harbour-sailor", model: "mage", round: [stop(2, STREET.top + 1, "down", "stand", 3), stop(WIDTH - 3, STREET.top + 1, "down", "stand", 3)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "crow", at: { x: 10, y: QUAY.top + 2.5 }, count: 3, range: 1.5 },
  { kind: "cat", at: { x: 23.5, y: QUAY.top + 3.5 }, count: 1 },
  { kind: "sparrow", at: { x: 17.5, y: STALL_ROW + 1.5 }, count: 3 },
  { kind: "butterfly", at: { x: 17, y: STALL_ROW + 5.5 }, count: 2 },
];

/** Where the road inland leaves the town, at its south edge. */
const ROAD_END = { x: ROAD, y: HEIGHT - 1 };

const DOORS: readonly Door[] = [
  { id: "inn", label: "The Ship Inn: listening", href: "/english/listening", tile: doorTile(inn) },
  { id: "lookout", label: "The harbourmaster's lookout: Listen & answer", href: "/english/listen-and-answer", tile: doorTile(lookout) },
  { id: "road", label: "The road inland: back to the map", href: "/", tile: ROAD_END, action: "Leave" },
  // Beside the ferryman, at the end of the long pier.
  { id: "ferry", label: "The ferry: sail to the Katakana island", href: boatRoute("english", "katakana"), tile: FERRY_STEP, action: "Sail" },
];

// The sea (~) with the three piers (b) out into it; the quay (=); the alleys between the shops up to it; the harbour
// street; and the road inland.
const MAP = parseTownMap(paintedGround({ width: WIDTH, height: HEIGHT }, [
  { x: 0, y: 0, width: WIDTH, height: SEA_ROWS, tile: "~" },
  ...PIERS.map(({ x, end }) => ({ x, y: end, width: 2, height: SEA_ROWS - end, tile: "b" })),
  { x: 0, y: QUAY.top, width: WIDTH, height: QUAY.rows, tile: "=" },
  ...ALLEYS,
  { x: 0, y: STREET.top, width: WIDTH, height: STREET.rows, tile: "=" },
  { x: ROAD, y: STREET.top + STREET.rows, width: 2, height: HEIGHT - STREET.top - STREET.rows, tile: "=" },
]));
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_HARBOUR: ModelIsland = {
  name: "The Harbour", localName: "Bến cảng", doors: DOORS, townsfolk: [], dock: { x: FERRY_STEP.x + 0.5, y: FERRY_STEP.y + 0.5 },
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS,
    residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber", weather: "leaves" },
  layout: {
    // Coming up the road inland, the harbour ahead.
    map: MAP, start: { x: ROAD + 0.5, y: HEIGHT - 3.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
