// Crossing the world's one sea: the English Isle in the west, the Japanese islands in the east, and the Katakana island
// in the strait between them, where the two languages meet (loanwords: コーヒー is coffee). Sailing to either side
// switches the learning language; sailing to the Katakana island doesn't, as both kinds of learner study there. Set
// out from a map's slider, a voyage lands at the map reached; set out in a boat, it comes in at that side's dock (the
// English harbour, the Kana island's pier).
// Pure (no React, no browser): the page keeps the remembered arrival in session storage, handed in as a
// `CrossingMemory`.

/** The stops on the sea, west to east. */
export const WORLD_STOPS = ["english", "katakana", "japanese"] as const;
export type WorldStop = typeof WORLD_STOPS[number];
/** The stops that are a side of the world, each with its learning language. */
export type LanguageSide = Exclude<WorldStop, "katakana">;
export type Heading = "east" | "west";

/** Where a voyage comes in: at the map of the stop reached, or (by boat) at its dock. */
export type Landing = "map" | "dock";

/** A voyage from one stop to another, which way it sails, and where it comes in. */
export type Crossing = { from: WorldStop; to: WorldStop; heading: Heading; landing: Landing };

export class SameStopError extends Error {
  constructor(stop: WorldStop) { super(`A crossing must go somewhere else than where it sets out (${stop}).`); this.name = "SameStopError"; }
}

export const isWorldStop = (value: unknown): value is WorldStop => WORLD_STOPS.some(stop => stop === value);
export const isLanguageSide = (stop: WorldStop): stop is LanguageSide => stop !== "katakana";

/** The voyage from `from` to `to`, coming in at `landing`. */
export function crossing(from: WorldStop, to: WorldStop, landing: Landing = "map"): Crossing {
  if (from === to) throw new SameStopError(from);
  return { from, to, heading: WORLD_STOPS.indexOf(to) > WORLD_STOPS.indexOf(from) ? "east" : "west", landing };
}

export const KATAKANA_ISLAND_ROUTE = "/katakana";
/** What a place's address says (`?from=boat`) when the traveller has come in by boat, so they appear at its dock. */
export const ARRIVED_BY_BOAT = "boat";
/** Each stop's dock, where boats from across the sea come in (the Katakana island is all port). */
const DOCK_ROUTES: Readonly<Record<WorldStop, string>> = {
  english: `/english/harbour?from=${ARRIVED_BY_BOAT}`, katakana: KATAKANA_ISLAND_ROUTE, japanese: `/islands/kana?from=${ARRIVED_BY_BOAT}`,
};

/** Where a voyage comes in: a side's map is the learner's home ("/"), the Katakana island has its own place, and a
 *  boat comes in at the dock. */
export function arrivalRoute({ to, landing }: Crossing): string {
  if (landing === "dock") return DOCK_ROUTES[to];
  return isLanguageSide(to) ? "/" : KATAKANA_ISLAND_ROUTE;
}

/** Whether the place a voyage reaches slides in from the sea (the maps and the Katakana island; a dock is walked onto). */
export const slidesIn = ({ to, landing }: Crossing): boolean => landing === "map" || !isLanguageSide(to);

/** What the voyage page's address says when the voyage is by boat (`&by=boat`). */
export const BY_BOAT = "boat";
/** The voyage page's address for sailing from `from` to `to` from the slider, landing at the map. */
export const sailRoute = (from: WorldStop, to: WorldStop): string => `/sail/${to}?from=${from}`;
/** The same voyage in a boat, coming in at the dock. */
export const boatRoute = (from: WorldStop, to: WorldStop): string => `${sailRoute(from, to)}&by=${BY_BOAT}`;

/** Where a crossing is remembered between leaving one place and arriving at the next (session storage, in the page). */
export interface CrossingMemory {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const ARRIVAL_KEY = "world:crossing";

export function rememberCrossing(memory: CrossingMemory, { to, heading }: Crossing): void {
  memory.setItem(ARRIVAL_KEY, JSON.stringify({ to, heading }));
}

/** The heading of a crossing that has just arrived at `stop`, if one has (forget it once seen: `forgetArrival`). */
export function arrivalAt(memory: CrossingMemory, stop: WorldStop): Heading | null {
  const saved = memory.getItem(ARRIVAL_KEY);
  if (saved === null) return null;
  const parsed = parsedOrNull(saved);
  if (typeof parsed !== "object" || parsed === null || !("to" in parsed) || !("heading" in parsed)) return null;
  const heading = parsed.heading;
  if (parsed.to !== stop || (heading !== "east" && heading !== "west")) return null;
  return heading;
}

/** Forgets the crossing that arrived, so the place reached only slides in once. */
export function forgetArrival(memory: CrossingMemory): void {
  memory.removeItem(ARRIVAL_KEY);
}

/** `text` parsed as JSON, or null if it isn't: a garbled memory only costs the arrival's slide, never the map. */
function parsedOrNull(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}
