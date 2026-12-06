// The English side's map: one landmass, like Britain, with a place for each part of the course. Each place gives every
// English page one home; some can be walked into (a 3D place, like the castle courtyard), the rest are still being
// built and open their pages straight from the map. Types only; the places themselves are in data/world/englishMap.ts.
import type { Destination, Point } from "./islandMap.ts";

export const ENGLISH_PLACE_IDS = ["castle", "abbey", "village", "market", "farmstead", "harbour"] as const;
export type EnglishPlaceId = typeof ENGLISH_PLACE_IDS[number];

/** A place on the English map: where it stands (`at`, the foot of its landmark, in map units), the walkable place it
 *  opens (`walkIn`, null while it's still being built) and the pages that live there. */
export type EnglishPlace = {
  id: EnglishPlaceId;
  name: string;
  /** A picture for the place's panel header. */
  mark: string;
  tagline: string;
  at: Point;
  walkIn: string | null;
  destinations: readonly Destination[];
};

/** The map's drawing space: map units across and down. */
export type MapView = { width: number; height: number };
