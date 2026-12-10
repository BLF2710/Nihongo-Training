// The English map's land and places (lib/englishMap.ts): a broad island shaped a little like Britain, lying across a
// landscape map. The castle stands below the northern highlands, the abbey by the river that runs west from the loch,
// the village in the middle, the market town to the east, the farmstead in the south-western fields and the harbour on
// the south coast, whose ferry crosses to the Katakana island. Roads join neighbouring places; the scenery (mountains,
// woods, fields, hamlets, a stone circle, sheep and a few islets offshore) fills the rest.
// Content only: every English page has exactly one home here.
import type { EnglishPlace, EnglishPlaceId, MapView } from "../../lib/englishMap.ts";
import type { Point } from "../../lib/islandMap.ts";

export const ENGLAND_VIEW: MapView = { width: 1100, height: 790 };

/** A place's `at` is the foot of its landmark: on land, except the harbour's, which is the end of its pier, out on the water. */

/** How far up the harbour's pier reaches from its foot on the water to the quay, in map units. */
export const HARBOUR_PIER_LENGTH = 40;

/** The coast, clockwise from the northern tip, smoothed when drawn. */
export const ENGLAND_COAST: readonly Point[] = [
  { x: 470, y: 40 }, { x: 545, y: 28 }, { x: 612, y: 52 }, { x: 666, y: 96 }, { x: 694, y: 138 }, { x: 716, y: 178 },
  { x: 738, y: 214 }, { x: 764, y: 238 }, { x: 826, y: 286 }, { x: 872, y: 328 }, { x: 912, y: 384 }, { x: 932, y: 440 },
  { x: 906, y: 490 }, { x: 930, y: 542 }, { x: 902, y: 600 }, { x: 852, y: 644 }, { x: 792, y: 672 }, { x: 722, y: 690 },
  { x: 652, y: 700 }, { x: 582, y: 712 }, { x: 512, y: 704 }, { x: 442, y: 714 }, { x: 372, y: 700 }, { x: 302, y: 688 },
  { x: 242, y: 664 }, { x: 202, y: 626 }, { x: 226, y: 590 }, { x: 180, y: 560 }, { x: 204, y: 516 }, { x: 240, y: 488 },
  { x: 214, y: 448 }, { x: 250, y: 408 }, { x: 298, y: 384 }, { x: 284, y: 344 }, { x: 318, y: 300 }, { x: 300, y: 256 },
  { x: 344, y: 216 }, { x: 330, y: 170 }, { x: 378, y: 130 }, { x: 394, y: 86 }, { x: 430, y: 60 },
];

/** The loch in the highlands, where the river rises. */
export const ENGLAND_LOCH = { x: 642, y: 262, rx: 36, ry: 15 } as const;

/** The river, from the loch past the abbey to the west coast. */
export const ENGLAND_RIVER: readonly Point[] = [
  { x: 610, y: 266 }, { x: 562, y: 284 }, { x: 506, y: 296 }, { x: 450, y: 292 }, { x: 396, y: 282 }, { x: 346, y: 292 }, { x: 306, y: 300 },
];

/** The roads, each between two neighbouring places. */
export const ENGLAND_ROADS: readonly (readonly [EnglishPlaceId, EnglishPlaceId])[] = [
  ["castle", "village"], ["abbey", "village"], ["village", "market"],
  ["village", "farmstead"], ["village", "harbour"], ["market", "harbour"],
];

/** The abbey's door, under its tower, from the abbey's foot (EnglandArt.tsx draws it there). */
const ABBEY_DOOR = { x: 25, y: 6 } as const;

/** Where a road meets a place: its foot, or for the harbour, the quay at the top of its pier, or for the abbey, its door. */
export function roadEndOf(place: EnglishPlace): Point {
  if (place.id === "harbour") return { x: place.at.x, y: place.at.y - HARBOUR_PIER_LENGTH };
  if (place.id === "abbey") return { x: place.at.x + ABBEY_DOOR.x, y: place.at.y + ABBEY_DOOR.y };
  return place.at;
}

/** The merchant ship calling at the harbour: it sails in from the west, moors on the lane `foot` west of the pier, at
 *  `dockX` (clear of the harbour's name), and sails on east. `width` is its size, all in map units. */
export const PORT_CALL = { dockX: 588, foot: 774, width: 96 } as const;

// The scenery, in map units. Each list is back to front (by y), so nearer things overlap further ones.
export const ENGLAND_MOUNTAINS = [
  { x: 500, y: 92, size: 1.15 }, { x: 576, y: 100, size: 1.05 }, { x: 452, y: 118, size: 0.95 }, { x: 612, y: 140, size: 0.75 }, { x: 420, y: 160, size: 0.65 },
] as const;
export const ENGLAND_HILLS = [
  { x: 700, y: 336, size: 0.75 }, { x: 266, y: 548, size: 0.9 },
] as const;
export const ENGLAND_WOODS = [
  { x: 400, y: 170, isPine: true }, { x: 450, y: 240, isPine: true },
  { x: 692, y: 300, isPine: true }, { x: 668, y: 306, isPine: true }, { x: 708, y: 318, isPine: false }, { x: 684, y: 324, isPine: false }, { x: 660, y: 334, isPine: true },
  { x: 620, y: 380, isPine: false },
  { x: 296, y: 404, isPine: true }, { x: 318, y: 412, isPine: false }, { x: 284, y: 428, isPine: false }, { x: 330, y: 434, isPine: true }, { x: 306, y: 446, isPine: false },
  { x: 880, y: 420, isPine: true },
  { x: 846, y: 556, isPine: true }, { x: 868, y: 566, isPine: false }, { x: 832, y: 580, isPine: false }, { x: 856, y: 590, isPine: true }, { x: 840, y: 610, isPine: false },
  { x: 720, y: 600, isPine: true },
  { x: 300, y: 640, isPine: false },
  { x: 505, y: 640, isPine: false }, { x: 530, y: 650, isPine: true }, { x: 492, y: 662, isPine: true }, { x: 546, y: 668, isPine: false },
] as const;
export const ENGLAND_FIELDS = [
  { x: 690, y: 535, turn: 4, crop: "straw" }, { x: 680, y: 585, turn: -3, crop: "grass" },
  { x: 470, y: 600, turn: 6, crop: "grass" }, { x: 290, y: 620, turn: -6, crop: "straw" }, { x: 566, y: 606, turn: -4, crop: "straw" },
  { x: 440, y: 652, turn: 3, crop: "grass" }, { x: 330, y: 668, turn: 4, crop: "grass" },
] as const;
/** Cottages standing on their own: a farm by the castle road, a crofter by the loch, fishermen above the harbour. */
export const ENGLAND_HAMLETS = [
  { x: 700, y: 232, roof: "slate" }, { x: 366, y: 240, roof: "straw" }, { x: 582, y: 688, roof: "vermilion" }, { x: 606, y: 696, roof: "straw" },
] as const;
export const ENGLAND_SHEEP: readonly Point[] = [
  { x: 594, y: 228 }, { x: 606, y: 222 }, { x: 616, y: 232 },
  { x: 758, y: 322 }, { x: 772, y: 328 }, { x: 750, y: 336 }, { x: 764, y: 342 },
  { x: 520, y: 556 }, { x: 500, y: 562 }, { x: 512, y: 568 },
];
/** The white cliffs: the coast round this middle (map units) drops to the sea as a tall chalk face, fading back into
 *  the ordinary shore `reach` away. */
export const ENGLAND_CLIFFS = { x: 858, y: 642, reach: 92 } as const;
/** Small islands offshore: wooded or bare rock. */
export const ENGLAND_ISLETS = [
  { x: 190, y: 150, size: 1, kind: "wooded" }, { x: 960, y: 170, size: 0.6, kind: "rocky" },
  { x: 112, y: 470, size: 0.7, kind: "rocky" }, { x: 1004, y: 604, size: 0.9, kind: "wooded" },
] as const;

/** Life on the sea round the island, in map units (each at the waterline of its drawing, `width` across). */
export const ENGLAND_SEA_LIFE = {
  rowingBoat: { x: 274, y: 206, width: 52 },
  fishingBoat: { x: 124, y: 376, width: 72 },
  horizonShip: { x: 300, y: 64, width: 72 },
  seals: [{ x: 944, y: 182, width: 30 }, { x: 976, y: 186, width: 26 }, { x: 100, y: 482, width: 28 }],
  dolphin: { x: 300, y: 762, width: 58 },
} as const;
/** Where the sea serpent may surface, now and then: open water well away from the shore. */
export const SERPENT_SPOTS: readonly Point[] = [{ x: 1040, y: 300 }, { x: 1044, y: 450 }, { x: 64, y: 262 }, { x: 150, y: 772 }, { x: 900, y: 770 }];
export const SERPENT_WIDTH = 112;

export const ENGLISH_PLACES: readonly EnglishPlace[] = [
  {
    id: "castle", name: "The castle", mark: "🏰", tagline: "Your level, unit tests, the mock exam and your progress.",
    at: { x: 520, y: 200 }, walkIn: "/english/castle",
    destinations: [
      { label: "Choose your level", href: "/levels?next=/dashboard", description: "A2 to C1, in the great hall." },
      { label: "Unit tests", href: "/quizzes", description: "Check a unit in the barracks." },
      { label: "Mock exam", href: "/english/mock-exam", description: "A full practice exam on the training yard." },
      { label: "Your progress", href: "/statistics/english", description: "Everything you've done, from the tower." },
    ],
  },
  {
    id: "abbey", name: "The abbey", mark: "⛪", tagline: "Quiet reading and the rules of English, in the cloister.",
    at: { x: 400, y: 330 }, walkIn: "/english/abbey",
    destinations: [
      { label: "Reading", href: "/english/reading", description: "Passages with questions, in the scriptorium." },
      { label: "Grammar", href: "/english/grammar", description: "Each unit's grammar, in the chapter house." },
      { label: "Grammar summary", href: "/english/grammar/summary", description: "All the grammar on one page, in the library." },
    ],
  },
  {
    id: "village", name: "The village", mark: "🏘️", tagline: "Where your lessons are, and life goes on around them.",
    at: { x: 560, y: 440 }, walkIn: "/english/island",
    destinations: [
      { label: "Lessons", href: "/lessons", description: "Your course, unit by unit, at the church school." },
      { label: "Dashboard", href: "/dashboard", description: "Today's plan at a glance, from the bell tower." },
    ],
  },
  {
    id: "market", name: "The market town", mark: "🛒", tagline: "Words, games and talking out loud.",
    at: { x: 780, y: 400 }, walkIn: "/english/market-square",
    destinations: [
      { label: "Vocabulary", href: "/english/vocabulary", description: "Each unit's words, at the market stalls." },
      { label: "Word games", href: "/arcade", description: "Games in the tavern." },
      { label: "Speaking", href: "/english/speaking", description: "Say it out loud on the stage." },
    ],
  },
  {
    id: "farmstead", name: "The farmstead", mark: "🌾", tagline: "Plant words and come back to harvest them.",
    at: { x: 380, y: 585 }, walkIn: "/english/farmstead",
    destinations: [
      { label: "Flashcards", href: "/english/flashcards", description: "Learn new cards at the windmill." },
      { label: "Review", href: "/english/review", description: "The cards that are due, in the farmhouse." },
    ],
  },
  {
    id: "harbour", name: "The harbour", mark: "⚓", tagline: "Listen to the news the ships bring in.",
    at: { x: 690, y: 730 }, walkIn: "/english/harbour",
    destinations: [
      { label: "Listening", href: "/english/listening", description: "Sailors' tales read aloud, at the Ship Inn." },
      { label: "Listen & answer", href: "/english/listen-and-answer", description: "Listen, then answer questions, at the harbourmaster's lookout." },
    ],
  },
];
