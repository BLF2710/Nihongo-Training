// The English map's land and places (lib/englishMap.ts): a tall island shaped a little like Britain, with the castle on
// the northern hills, the abbey by the river, the village in the middle, the market town to the east, the farmstead in
// the south-western fields and the harbour on the south coast, whose ferry crosses to the Katakana island.
// Content only: every English page has exactly one home here.
import type { EnglishPlace, MapView } from "../../lib/englishMap.ts";
import type { Point } from "../../lib/islandMap.ts";

export const ENGLAND_VIEW: MapView = { width: 600, height: 840 };

/** A place's `at` is the foot of its landmark: on land, except the harbour's, which is the end of its pier, out on the water. */

/** The coast, clockwise from the northern tip, smoothed when drawn. */
export const ENGLAND_COAST: readonly Point[] = [
  { x: 286, y: 19 }, { x: 340, y: 34 }, { x: 359, y: 80 }, { x: 342, y: 124 }, { x: 383, y: 158 }, { x: 376, y: 212 },
  { x: 415, y: 254 }, { x: 442, y: 313 }, { x: 481, y: 357 }, { x: 513, y: 410 }, { x: 540, y: 464 }, { x: 559, y: 525 },
  { x: 537, y: 573 }, { x: 569, y: 626 }, { x: 547, y: 676 }, { x: 493, y: 714 }, { x: 418, y: 727 }, { x: 347, y: 739 },
  { x: 276, y: 731 }, { x: 205, y: 739 }, { x: 139, y: 718 }, { x: 91, y: 689 }, { x: 108, y: 647 }, { x: 74, y: 609 },
  { x: 115, y: 573 }, { x: 100, y: 527 }, { x: 144, y: 485 }, { x: 137, y: 441 }, { x: 178, y: 401 }, { x: 157, y: 359 },
  { x: 191, y: 313 }, { x: 174, y: 265 }, { x: 208, y: 223 }, { x: 193, y: 174 }, { x: 227, y: 132 }, { x: 218, y: 84 },
  { x: 244, y: 44 },
];

/** The river, from the northern hills past the abbey to the west coast. */
export const ENGLAND_RIVER: readonly Point[] = [{ x: 347, y: 227 }, { x: 318, y: 254 }, { x: 279, y: 269 }, { x: 232, y: 284 }, { x: 181, y: 294 }];


export const ENGLISH_PLACES: readonly EnglishPlace[] = [
  {
    id: "castle", name: "The castle", mark: "🏰", tagline: "Your level, unit tests, the mock exam and your progress.",
    at: { x: 298, y: 196 }, walkIn: "/english/castle",
    destinations: [
      { label: "Choose your level", href: "/levels?next=/dashboard", description: "A2 to C1, in the great hall." },
      { label: "Unit tests", href: "/quizzes", description: "Check a unit in the barracks." },
      { label: "Mock exam", href: "/english/mock-exam", description: "A full practice exam on the training yard." },
      { label: "Your progress", href: "/statistics/english", description: "Everything you've done, from the tower." },
    ],
  },
  {
    id: "abbey", name: "The abbey", mark: "⛪", tagline: "Quiet reading and the rules of English, in the cloister.",
    at: { x: 272, y: 346 }, walkIn: "/english/abbey",
    destinations: [
      { label: "Reading", href: "/english/reading", description: "Passages with questions, in the scriptorium." },
      { label: "Grammar", href: "/english/grammar", description: "Each unit's grammar, in the chapter house." },
      { label: "Grammar summary", href: "/english/grammar/summary", description: "All the grammar on one page, in the library." },
    ],
  },
  {
    id: "village", name: "The village", mark: "🏘️", tagline: "Where your lessons are, and life goes on around them.",
    at: { x: 304, y: 500 }, walkIn: "/english/island",
    destinations: [
      { label: "Lessons", href: "/lessons", description: "Your course, unit by unit, at the church school." },
      { label: "Dashboard", href: "/dashboard", description: "Today's plan at a glance, from the bell tower." },
    ],
  },
  {
    id: "market", name: "The market town", mark: "🛒", tagline: "Words, games and talking out loud.",
    at: { x: 420, y: 432 }, walkIn: "/english/market-square",
    destinations: [
      { label: "Vocabulary", href: "/english/vocabulary", description: "Each unit's words, at the market stalls." },
      { label: "Word games", href: "/arcade", description: "Games in the tavern." },
      { label: "Speaking", href: "/english/speaking", description: "Say it out loud on the stage." },
    ],
  },
  {
    id: "farmstead", name: "The farmstead", mark: "🌾", tagline: "Plant words and come back to harvest them.",
    at: { x: 222, y: 628 }, walkIn: "/english/farmstead",
    destinations: [
      { label: "Flashcards", href: "/english/flashcards", description: "Learn new cards at the windmill." },
      { label: "Review", href: "/english/review", description: "The cards that are due, in the farmhouse." },
    ],
  },
  {
    id: "harbour", name: "The harbour", mark: "⚓", tagline: "Listen to the news the ships bring in.",
    at: { x: 430, y: 754 }, walkIn: "/english/harbour",
    destinations: [
      { label: "Listening", href: "/english/listening", description: "Sailors' tales read aloud, at the Ship Inn." },
      { label: "Listen & answer", href: "/english/listen-and-answer", description: "Listen, then answer questions, at the harbourmaster's lookout." },
    ],
  },
];
