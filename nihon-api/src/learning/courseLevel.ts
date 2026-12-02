import { ENGLISH_STAGE_PATTERN } from "./englishStages";

// Unit and lesson ids carry their course and level: `japanese-n5-unit-4-…`, `english-a2-unit-1-…`, or for an
// English topic track its track: `english-it-unit-1-…`.
const COURSE_LEVEL_IN_ID = new RegExp(`^(?:japanese-(n[1-5])|english-${ENGLISH_STAGE_PATTERN})-`);

/** The level an id belongs to ("N5", "A2", or a track such as "IT"), or "" when it names none. */
export function courseLevelOf(id: string): string {
  const match = COURSE_LEVEL_IN_ID.exec(id);
  return (match?.[1] ?? match?.[2] ?? "").toUpperCase();
}
