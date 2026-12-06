// The harbour (/english/harbour), on the English map's south coast (data/world/englishMap.ts): a little port built from
// KayKit models (CC0, Kay Lousberg) with ships and boats from Kenney's Pirate Kit (CC0, kenney.nl; scripts/world-models).
// Content only. Seen from inland, as the traveller comes down the road: the harbour street, the houses with their backs
// to the quay (among them the Ship Inn, where sailors' tales are heard: listening), the harbourmaster's lookout at the
// quay's end (Listen & answer), and beyond the quay three timber piers out into the sea, a ship moored at the outer two
// and the ferry's rowing boat at the end of the long one in the middle, which rows over to the Katakana island.
// Its people go about their day (lib/world/townLife), and those who stay put have a word for the traveller.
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
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** Kenney's ships and boats are modelled far bigger than the KayKit buildings. */
const SHIP_SCALE = 0.17;
const BOAT_SCALE = 0.25;
const CRATE_SCALE = 0.3;
/** The rows the quay runs along, between the piers and the houses. */
const QUAY_ROWS = [9, 10] as const;

const inn = place("tavern", { x: 5, y: 11 });
const lookout = place("tower_A", { x: 24, y: 11 });

/** The shipping in the harbour, broadside to the town, and the boats. */
const SHIPPING: readonly ModelPlacement[] = [
  place("ship_large", { x: 2, y: 3 }, { scale: SHIP_SCALE, facing: "right", isAfloat: true }),
  place("ship_medium", { x: 22, y: 4 }, { scale: SHIP_SCALE, facing: "left", isAfloat: true }),
  // The ferry, at the end of the long pier.
  place("boat_row_large", { x: 16, y: 1 }, { scale: BOAT_SCALE, isAfloat: true }),
  place("boat_row_small", { x: 17, y: 5 }, { scale: BOAT_SCALE, facing: "right", isAfloat: true }),
];

/** The quay's cargo, kept off the piers' ends. */
const CARGO: readonly ModelPlacement[] = [
  place("crate_bottles", { x: 3, y: QUAY_ROWS[0] }, { scale: CRATE_SCALE }), place("barrel", { x: 4, y: QUAY_ROWS[0] }), place("barrel", { x: 5, y: QUAY_ROWS[0] }),
  place("crate_A_big", { x: 17, y: QUAY_ROWS[0] }), place("crate_open", { x: 18, y: QUAY_ROWS[0] }), place("sack", { x: 12, y: QUAY_ROWS[0] }, { isWalkable: true }),
  place("crate_bottles", { x: 27, y: QUAY_ROWS[0] }, { scale: CRATE_SCALE }), place("resource_lumber", { x: 23, y: QUAY_ROWS[0] }),
];

/** The houses along the harbour street, backs to the quay. */
const HOUSES: readonly ModelPlacement[] = [
  place("home_B", { x: 1, y: 11 }), inn, place("barrel", { x: 9, y: 14 }), place("barrel", { x: 10, y: 14 }),
  place("home_A_green", { x: 14, y: 12 }), place("home_B_yellow", { x: 17, y: 11 }, { isMirrored: true }),
  lookout, place("flag_blue", { x: 27, y: 14 }, { isWalkable: true }),
  // South of the street, on the way inland.
  place("home_A_red", { x: 3, y: 19 }), place("tree_single_B", { x: 8, y: 19 }), place("well", { x: 10, y: 18 }),
  place("tree_single_A", { x: 19, y: 19 }, { isMirrored: true }), place("home_B_red", { x: 23, y: 19 }), place("wheelbarrow", { x: 27, y: 19 }),
];

const MODELS: readonly ModelPlacement[] = [...SHIPPING, ...CARGO, ...HOUSES];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The harbour's people. Those who stay put say something in English, with its Vietnamese. */
const RESIDENTS: readonly Resident[] = [
  { id: "harbour-innkeeper", model: "barbarian", round: [stop(5, 15, "down", "wave", 0)],
    talk: { name: "The innkeeper", words: "Sit by the fire and listen: every sailor here has a story.", meaning: "Ngồi bên lò sưởi mà nghe: thủy thủ nào ở đây cũng có một câu chuyện." } },
  { id: "harbour-harbourmaster", model: "knight", round: [stop(27, 15, "down", "stand", 0)],
    talk: { name: "The harbourmaster", words: "Listen for the ship's bell, then answer its call.", meaning: "Hãy lắng nghe tiếng chuông tàu, rồi đáp lại lời gọi." } },
  { id: "harbour-ferryman", model: "ranger", round: [stop(15, 1, "up", "stand", 0)],
    talk: { name: "The ferryman", words: "Hop in! This boat rows you over to the Katakana island.", meaning: "Lên thuyền nào! Con thuyền này sẽ chở bạn sang đảo Katakana." } },
  { id: "harbour-fisher", model: "rogue_hooded", round: [stop(20, 3, "up", "fish", 0)] },
  // Along the quay, from one end to the other and back.
  { id: "harbour-docker", model: "barbarian", round: [stop(1, QUAY_ROWS[1], "up", "sweep", 5), stop(28, QUAY_ROWS[1], "up", "sweep", 5)] },
  { id: "harbour-sailor", model: "mage", round: [stop(2, 17, "down", "stand", 3), stop(27, 17, "down", "stand", 3)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "crow", at: { x: 8, y: 9.5 }, count: 3, range: 1.5 },
  { kind: "cat", at: { x: 19.5, y: 10.5 }, count: 1 },
  { kind: "sparrow", at: { x: 12.5, y: 19.5 }, count: 3 },
  { kind: "butterfly", at: { x: 6.5, y: 20 }, count: 2 },
];

/** Where the ferry is boarded, at the end of the long pier beside the ferryman. */
const FERRY_STEP = { x: 14, y: 1 };
/** Where the road inland leaves the town, at its south edge. */
const ROAD_END = { x: 14, y: 21 };

const DOORS: readonly Door[] = [
  { id: "inn", label: "The Ship Inn: listening", href: "/english/listening", tile: doorTile(inn) },
  { id: "lookout", label: "The harbourmaster's lookout: Listen & answer", href: "/english/listen-and-answer", tile: doorTile(lookout) },
  { id: "road", label: "The road inland: back to the map", href: "/", tile: ROAD_END, action: "Leave" },
  // Beside the ferryman, at the end of the long pier.
  { id: "ferry", label: "The ferry: sail to the Katakana island", href: boatRoute("english", "katakana"), tile: FERRY_STEP, action: "Sail" },
];

// The sea (~) with the three piers (b) out into it; the quay (=); the houses' ground, with the alleys up to the quay
// and the steps to the inn and the lookout; the harbour street; and the road inland.
const MAP = parseTownMap([
  "~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~~~~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~bb~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~bb~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~bb~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~bb~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~bb~~~~~~~~",
  "~~~~~~~~~bb~~~bb~~~~bb~~~~~~~~",
  "==============================",
  "==============================",
  "...........==........==.......",
  "...........==........==.......",
  "...........==........==.......",
  "...........==........==..=....",
  ".......=...==........==..=....",
  "==============================",
  "==============================",
  "..............==..............",
  "..............==..............",
  "..............==..............",
  "..............==..............",
]);
/** The countryside round the place, and its fields, trees and shrubs. */
const COUNTRYSIDE = countrysideAround(MAP);

export const ENGLISH_HARBOUR: ModelIsland = {
  name: "The Harbour", localName: "Bến cảng", doors: DOORS, townsfolk: [], dock: { x: FERRY_STEP.x + 0.5, y: FERRY_STEP.y + 0.5 },
  scene: { map: MAP, shore: COUNTRYSIDE, models: MODELS, people: [], backdrop: countrysideScenery(MAP, COUNTRYSIDE), traveller: "rogue", doors: DOORS, residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber" },
  layout: {
    // Coming down the road inland, the harbour ahead.
    map: MAP, start: { x: 14.5, y: 19.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...groundOfStandingResidents(RESIDENTS)],
  },
};
