import { getXp } from "../repositories/gamification.repository";
import { listStartedCourses } from "../repositories/lesson-progress.repository";
import * as travellerLookRepository from "../repositories/traveller-look.repository";
import type { StoredTravellerLook } from "../repositories/traveller-look.repository";
import { HttpError } from "../utils/http-error";
import { getLevelFromXP, getRankFromXP, RANK_THRESHOLDS } from "./progression.service";

// The choices for each part of the traveller's look. They must match the web app's (nihon-web/src/lib/travellerLook.ts),
// which draws them.
export const TRAVELLER_CHOICES = {
  clothes: ["plain", "rogue", "kimono"],
  outfit: ["indigo", "vermilion", "moss", "plum", "ochre", "charcoal", "sakura"],
  sash: ["red", "gold", "white", "teal", "bronze", "silver"],
  skin: ["porcelain", "light", "warm", "tan", "brown", "deep"],
  hair: ["black", "brown", "chestnut", "silver"],
  hat: ["kasa", "hachimaki", "kitsune", "none"],
  accessory: ["bundle", "fan", "lantern", "dango", "tanzaku", "none"],
  cheeks: ["plain", "rosy"],
} as const satisfies Record<keyof StoredTravellerLook, readonly string[]>;

type TravellerPart = keyof StoredTravellerLook;
/** What opens a choice: a level, a rank (RANK_THRESHOLDS), a first lesson finished in a course, or all of several. */
type UnlockRule =
  | { kind: "level"; level: number }
  | { kind: "rank"; rank: string }
  | { kind: "course"; course: string }
  | { kind: "all"; rules: readonly UnlockRule[] };

const JAPANESE_LESSON: UnlockRule = { kind: "course", course: "japanese" };
const ENGLISH_LESSON: UnlockRule = { kind: "course", course: "english" };
const afterJapaneseLesson = (rule: UnlockRule): UnlockRule => ({ kind: "all", rules: [JAPANESE_LESSON, rule] });

/** The choices learning unlocks; every other choice is open from the start. The rogue's outfit comes with the first
 *  English lesson; the kimono, the straw hat and the other Japanese things with the first Japanese lesson. Kept equal to
 *  the web app's (nihon-web/src/lib/travellerLook.ts `unlock`), which scripts/test-traveller-unlocks.cjs checks. */
export const TRAVELLER_UNLOCKS: Partial<Record<TravellerPart, Record<string, UnlockRule>>> = {
  clothes: { rogue: ENGLISH_LESSON, kimono: JAPANESE_LESSON },
  outfit: { sakura: { kind: "level", level: 2 } },
  sash: { bronze: { kind: "rank", rank: "Bronze" }, silver: { kind: "rank", rank: "Silver" } },
  hat: { kasa: JAPANESE_LESSON, hachimaki: JAPANESE_LESSON, kitsune: afterJapaneseLesson({ kind: "level", level: 5 }) },
  accessory: {
    fan: JAPANESE_LESSON, lantern: JAPANESE_LESSON,
    dango: afterJapaneseLesson({ kind: "level", level: 4 }), tanzaku: afterJapaneseLesson({ kind: "level", level: 7 }),
  },
};

/** What a learner has earned: their total XP and the courses they've finished a lesson in. */
export type TravellerStanding = { xp: number; startedCourses: readonly string[] };

const TRAVELLER_PARTS: readonly TravellerPart[] = ["clothes", "outfit", "sash", "skin", "hair", "hat", "accessory", "cheeks"];
const rankIndex = (rank: string) => RANK_THRESHOLDS.findIndex(item => item.name === rank);

function isUnlockedAt(rule: UnlockRule | undefined, standing: TravellerStanding): boolean {
  if (!rule) return true;
  switch (rule.kind) {
    case "level": return getLevelFromXP(standing.xp) >= rule.level;
    case "rank": return rankIndex(getRankFromXP(standing.xp)) >= rankIndex(rule.rank);
    case "course": return standing.startedCourses.includes(rule.course);
    case "all": return rule.rules.every(part => isUnlockedAt(part, standing));
  }
}

/** The parts of a look whose choice this learner hasn't unlocked yet. */
export function lockedParts(look: StoredTravellerLook, standing: TravellerStanding): TravellerPart[] {
  return TRAVELLER_PARTS.filter(part => !isUnlockedAt(TRAVELLER_UNLOCKS[part]?.[look[part]], standing));
}

/** A new learner's look: the rogue in plain clothes, bare-headed, carrying nothing. */
export const DEFAULT_TRAVELLER_LOOK: StoredTravellerLook = {
  clothes: "plain", outfit: "indigo", sash: "red", skin: "light", hair: "black", hat: "none", accessory: "none", cheeks: "plain",
};

const isChoice = (part: keyof StoredTravellerLook, value: unknown): value is string =>
  typeof value === "string" && (TRAVELLER_CHOICES[part] as readonly string[]).includes(value);

/** A whole look from a request body, every part one of its choices; anything else is refused. */
function parseLook(body: unknown): StoredTravellerLook {
  if (typeof body !== "object" || body === null) throw new HttpError(400, "Send the traveller's look.");
  const choiceOf = (part: keyof StoredTravellerLook) => {
    const value: unknown = Reflect.get(body, part);
    if (!isChoice(part, value)) throw new HttpError(400, `Choose one of the ${part} options.`);
    return value;
  };
  // Object.fromEntries loses the keys' types; TRAVELLER_PARTS is every part of a look, each checked above.
  return Object.fromEntries(TRAVELLER_PARTS.map(part => [part, choiceOf(part)])) as StoredTravellerLook;
}

async function readStanding(userId: number): Promise<TravellerStanding> {
  const [xp, startedCourses] = await Promise.all([getXp(userId), listStartedCourses(userId)]);
  return { xp, startedCourses };
}

/** The learner's look; a choice they no longer have unlocked (saved before it was locked) is shown as the default. */
export async function getTravellerLook(userId: number, standingOf: (userId: number) => Promise<TravellerStanding> = readStanding): Promise<StoredTravellerLook> {
  const saved = await travellerLookRepository.findTravellerLook(userId);
  if (!saved) return DEFAULT_TRAVELLER_LOOK;
  const locked = lockedParts(saved, await standingOf(userId));
  return { ...saved, ...Object.fromEntries(locked.map(part => [part, DEFAULT_TRAVELLER_LOOK[part]])) };
}

/** Saves a look; a choice the learner hasn't unlocked yet is refused. */
export async function saveTravellerLook(userId: number, body: unknown, standingOf: (userId: number) => Promise<TravellerStanding> = readStanding): Promise<StoredTravellerLook> {
  const look = parseLook(body);
  const locked = lockedParts(look, await standingOf(userId));
  if (locked.length > 0) throw new HttpError(403, `Not unlocked yet: ${locked.join(", ")}. Keep learning to wear it.`);
  await travellerLookRepository.saveTravellerLook(userId, look);
  return look;
}
