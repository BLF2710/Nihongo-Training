// Where an English unit belongs, as its id says (`english-b1-unit-2`, `english-it-unit-1`): a CEFR level, or a topic
// track that opens once C1's units are done (docs/ENGLISH.md).
/** Kept equal to shared/course/english/schema.ts's ENGLISH_LEVELS and ENGLISH_TRACKS, in lower case as ids carry them
 *  (scripts/test-english-course.cjs checks it). */
export const ENGLISH_LEVEL_IDS = ["a2", "b1", "b2", "c1"] as const;
export const ENGLISH_TRACK_IDS = ["it", "business", "academic", "life", "earth", "society"] as const;

/** The stage of an English id, for regular expressions (JavaScript and Postgres): `(a2|b1|…|society)`. */
export const ENGLISH_STAGE_PATTERN = `(${[...ENGLISH_LEVEL_IDS, ...ENGLISH_TRACK_IDS].join("|")})`;

const TRACK_IN_ID = new RegExp(`^english-(${ENGLISH_TRACK_IDS.join("|")})-unit-`);

/** The topic track a unit or lesson id belongs to ("it"), or null for a level's (and any other) id. */
export const englishTrackOf = (id: string): string | null => TRACK_IN_ID.exec(id)?.[1] ?? null;
