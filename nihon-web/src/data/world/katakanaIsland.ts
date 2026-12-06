// The Katakana island (/katakana), in the strait between the English Isle and the Japanese islands, where the two
// languages meet: katakana is how Japanese writes words borrowed from abroad (コーヒー is coffee). Content only. A port
// half English, half Japanese: KayKit cottages, barrels and a market (CC0, Kay Lousberg; scripts/world-models) in the
// west, the Japanese islands' own buildings, stalls, banners and blossom (components/world3d/japanese) in the east,
// so the place is drawn by both makers (components/world3d/mixedModelMaker).
// One street runs across the island from pier to pier: the boat to England waits at the west pier, the boat to Japan
// at the east one, under a torii. North of the street stand the loanword market between two yatai stalls, the
// katakana school and its review hall; south of it a garden on either side. Its people, from both sides of the sea,
// say a line in Japanese full of loanwords, with its English.
import { parseTownMap } from "../../lib/errands/townMap.ts";
import type { Rect } from "../../lib/errands/townMap.ts";
import type { Direction } from "../../lib/errands/movement.ts";
import type { RoofColour } from "../../lib/errands/village.ts";
import type { Door } from "../../lib/village/villageDoors.ts";
import type { CreatureSpot } from "../../lib/world/creatures.ts";
import { groundTakenBy } from "../../lib/world/islandModels.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import { propModel } from "../../lib/world/islandProps.ts";
import type { ShrinePropKind } from "../../lib/world/islandProps.ts";
import { buildingModel, treeModel } from "../../lib/world/japaneseIsland3D.ts";
import { villagerModel } from "../../lib/world/japaneseVillagers.ts";
import { boatRoute } from "../../lib/world/languageCrossing.ts";
import { groundOfStandingResidents } from "../../lib/world/townLife.ts";
import type { Activity, Resident, RoutineStop } from "../../lib/world/townLife.ts";
import { place } from "./islandModelArt.ts";
import { doorTile } from "./modelIsland.ts";
import type { ModelIsland } from "./modelIsland.ts";

/** Kenney's boats are modelled far bigger than the KayKit buildings (as in the harbour). */
const BOAT_SCALE = 0.25;
/** The rows the street runs along, from pier to pier. */
const STREET_ROWS = [11, 12] as const;
/** The island's own models are drawn in tiles already, so they stand at one tile to a unit. */
const BUILT_SCALE = 1;

const rect = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
const japaneseHall = (look: "kana-school" | "calligraphy", at: Rect, roof: RoofColour, sign: string): ModelPlacement =>
  ({ model: buildingModel(look), at, scale: BUILT_SCALE, roof, sign });
const piece = (kind: ShrinePropKind, at: Rect, facing?: Direction): ModelPlacement =>
  ({ model: propModel(kind), at, scale: BUILT_SCALE, ...(facing && { facing }) });
const tree = (kind: "sakura" | "pine", at: Rect): ModelPlacement => ({ model: treeModel(kind), at, scale: BUILT_SCALE });

const market = place("market", { x: 11, y: 6 });
const school = japaneseHall("kana-school", rect(18, 7, 4, 3), "vermilion", "カタカナ");
const reviewHall = japaneseHall("calligraphy", rect(22, 7, 4, 3), "indigo", "ふくしゅう");
/** The torii over the street where it reaches the east pier, walked under between its two pillars. */
const torii = { ...piece("torii", rect(25, 10, 1, 4), "right"), isWalkable: true };
const TORII_PILLARS: readonly Rect[] = [rect(25, 10, 1, 1), rect(25, 13, 1, 1)];

/** The English side of the street, in the west: cottages, a well, barrels and trees, and flags at the pier's end. */
const ENGLISH_QUARTER: readonly ModelPlacement[] = [
  place("home_B", { x: 4, y: 7 }), place("home_A_red", { x: 7, y: 7 }), place("well", { x: 4, y: 4 }),
  place("barrel", { x: 6, y: 5 }), place("barrel", { x: 7, y: 5 }), place("tree_single_A", { x: 4, y: 1 }), place("tree_single_B", { x: 7, y: 2 }, { isMirrored: true }),
  place("flag_red", { x: 4, y: 10 }), place("flag_red", { x: 4, y: 13 }),
  // South of the street, a cottage garden.
  place("home_A_green", { x: 5, y: 14 }), place("barrel", { x: 7, y: 13 }), place("tree_single_B", { x: 8, y: 14 }),
];

/** The market in the middle, between two yatai stalls with their banners, and the tent and crates south of the street. */
const MARKET_PLACE: readonly ModelPlacement[] = [
  market, piece("yatai", rect(9, 8, 2, 2)), piece("yatai", rect(16, 8, 2, 2)), piece("nobori", rect(10, 7, 1, 1)), piece("nobori-dango", rect(16, 7, 1, 1)),
  place("tent", { x: 13, y: 14 }), place("crate_A_big", { x: 15, y: 13 }),
];

/** The Japanese side, in the east: the school and its review hall under blossom, stone lanterns, and a tea garden. */
const JAPANESE_QUARTER: readonly ModelPlacement[] = [
  school, reviewHall, tree("sakura", rect(19, 3, 2, 2)), tree("sakura", rect(23, 2, 2, 2)), tree("pine", rect(25, 5, 1, 1)),
  piece("stone-lantern", rect(18, 5, 1, 1)), piece("stone-lantern", rect(21, 5, 1, 1)), torii,
  // South of the street, the tea garden.
  piece("paper-lantern", rect(17, 13, 1, 1)), piece("paper-lantern", rect(21, 13, 1, 1)), piece("tea-bench", rect(18, 14, 2, 1)),
  tree("sakura", rect(22, 14, 2, 2)), tree("pine", rect(24, 15, 1, 1)),
];

/** The two boats across the sea, one at the end of either pier. */
const BOATS: readonly ModelPlacement[] = [
  place("boat_row_large", { x: 0, y: 9 }, { scale: BOAT_SCALE, isAfloat: true }),
  place("boat_row_large", { x: 28, y: 9 }, { scale: BOAT_SCALE, facing: "left", isAfloat: true }),
];

const MODELS: readonly ModelPlacement[] = [...ENGLISH_QUARTER, ...MARKET_PLACE, ...JAPANESE_QUARTER, ...BOATS];

const stop = (x: number, y: number, facing: Direction, activity: Activity, seconds: number): RoutineStop => ({ tile: { x, y }, facing, activity, seconds });

/** The island's people, from both sides of the sea. Those who stay put say something in Japanese, with its English. */
const RESIDENTS: readonly Resident[] = [
  { id: "katakana-ferryman", model: "ranger", round: [stop(2, STREET_ROWS[1], "right", "stand", 0)],
    talk: { name: "The ferryman", words: "イギリスへ いきますか？ ボートに のって！", meaning: "Going to England? Hop in the boat!" } },
  { id: "katakana-boatwoman", model: villagerModel("fisher"), round: [stop(27, STREET_ROWS[1], "left", "stand", 0)],
    talk: { name: "The boatwoman", words: "にほんへの ボートは こちらです。", meaning: "The boat to Japan is this way." } },
  { id: "katakana-stallholder", model: villagerModel("shopper"), round: [stop(9, 10, "up", "wave", 0)],
    talk: { name: "The stallholder", words: "コーヒー、ジュース、パン！ いらっしゃいませ！", meaning: "Coffee, juice, bread! Come and buy!" } },
  { id: "katakana-student", model: villagerModel("student"), round: [stop(22, 10, "up", "read", 0)],
    talk: { name: "The student", words: "カタカナは がいらいごの もじです。", meaning: "Katakana is the script for borrowed words." } },
  // Along the street, from one pier to the other and back.
  { id: "katakana-pilgrim", model: villagerModel("pilgrim"), round: [stop(5, STREET_ROWS[1], "right", "stand", 3), stop(23, STREET_ROWS[1], "left", "stand", 3)] },
  { id: "katakana-sailor", model: "mage", round: [stop(22, STREET_ROWS[0], "left", "stand", 4), stop(6, STREET_ROWS[0], "right", "stand", 4)] },
];

const CREATURES: readonly CreatureSpot[] = [
  { kind: "sparrow", at: { x: 9, y: 4.5 }, count: 3 },
  { kind: "butterfly", at: { x: 20, y: 5.5 }, count: 2 },
  { kind: "cat", at: { x: 16.5, y: 15.5 }, count: 1 },
  { kind: "crow", at: { x: 11.5, y: 15.5 }, count: 2, range: 1.2 },
];

const DOORS: readonly Door[] = [
  { id: "school", label: "The katakana school: flashcards, stroke order and writing", href: "/learn/katakana", tile: doorTile(school) },
  { id: "review", label: "The review hall: katakana you still find hard", href: "/review/katakana", tile: doorTile(reviewHall) },
  { id: "market", label: "The loanword market: words Japanese borrowed", href: "/katakana/loanwords", tile: doorTile(market) },
  { id: "boat-west", label: "The boat to England: sail to the English Isle", href: boatRoute("katakana", "english"), tile: { x: 0, y: STREET_ROWS[0] }, action: "Sail" },
  { id: "boat-east", label: "The boat to Japan: sail to the Japanese islands", href: boatRoute("katakana", "japanese"), tile: { x: 29, y: STREET_ROWS[0] }, action: "Sail" },
];

// The sea all round (~); the piers (b) out to either boat, joined by the street (=); the market's gravel forecourt (,)
// and the steps up to the school and the review hall; a few flowers (*).
const MAP = parseTownMap([
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~......................~~~~",
  "~~~~......................~~~~",
  "~~~~....*.................~~~~",
  "~~~~......................~~~~",
  "~~~~*.....................~~~~",
  "~~~~......................~~~~",
  "~~~~......................~~~~",
  "~~~~......................~~~~",
  "~~~~......................~~~~",
  "~~~~.....,,,,,,,,,..=...=.~~~~",
  "bbbb======================bbbb",
  "bbbb======================bbbb",
  "~~~~......................~~~~",
  "~~~~.......*..............~~~~",
  "~~~~..................*...~~~~",
  "~~~~......................~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
]);

export const KATAKANA_ISLAND: ModelIsland = {
  name: "The Katakana Island", localName: "カタカナじま", doors: DOORS, townsfolk: [],
  scene: { map: MAP, models: MODELS, people: [], backdrop: [], traveller: "rogue", doors: DOORS, residents: RESIDENTS, creatures: CREATURES, bridgeLook: "timber" },
  layout: {
    // On the street before the market, as if just come up from a boat.
    map: MAP, start: { x: 14.5, y: 12.5 }, buildings: [], gates: [], lanterns: [], villagers: [],
    obstacles: [...groundTakenBy(MODELS), ...TORII_PILLARS, ...groundOfStandingResidents(RESIDENTS)],
  },
};
