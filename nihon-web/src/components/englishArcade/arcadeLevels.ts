import type { ArcadeLevel } from "../../api/english";
import { ENGLISH_COURSE_LEVELS, ENGLISH_TRACK_INFO } from "../../lib/courseLevel";

// toLowerCase() is typed as returning any string, though it is exactly the id in lower case.
const ARCADE_LEVELS: readonly ArcadeLevel[] = ["all", ...[...ENGLISH_COURSE_LEVELS, ...ENGLISH_TRACK_INFO].map(({ id }) => id.toLowerCase() as Lowercase<typeof id>)];
/** A level or track id (either case) as the Arcade asks for it, or the whole course for anything else. */
export const toArcadeLevel = (value: string): ArcadeLevel => ARCADE_LEVELS.find(level => level === value.toLowerCase()) ?? "all";
