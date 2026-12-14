// What learning unlocks: legends on the maps and traveller items, by XP (level, rank) or by a first lesson finished
// on a side (the Japanese or the English course). Unlocks reward learning and never block it: no lesson,
// unit or test waits on them. Pure (no React, no browser).
//
// Level and rank come from total XP with the API's own rules (nihon-api/src/services/progression.service.ts), so a
// level-up toast can tell what the XP before and after it unlocked; scripts/verify-reward-unlocks.mjs checks they agree.

/** Each level costs this much more than the one before, times two: 0, 100, 250, 450, 700, 1000, 1350, ... */
const LEVEL_STEP_XP = 25;
const FIRST_LEVEL = 1;

/** The ranks in order, with the total XP each starts at. */
export const RANKS = [
  { name: "Beginner", xp: 0 }, { name: "Bronze", xp: 250 }, { name: "Silver", xp: 1000 },
  { name: "Gold", xp: 2500 }, { name: "Platinum", xp: 5000 }, { name: "Diamond", xp: 10000 }, { name: "Master", xp: 20000 },
] as const;
export type RankName = (typeof RANKS)[number]["name"];

/** The two sides of the site, as lesson ids start ("japanese-n5-…", "english-a2-…"). */
export const COURSES = ["japanese", "english"] as const;
export type CourseName = (typeof COURSES)[number];
const COURSE_NAMES: Record<CourseName, string> = { japanese: "Japanese", english: "English" };

/** Where a learner stands: their level and rank, and the courses they've finished a first lesson in. */
export type Standing = { level: number; rank: RankName; startedCourses: readonly CourseName[] };
/** A guest, or a learner whose progress hasn't loaded: only what is open from the start. */
export const STARTING_STANDING: Standing = { level: FIRST_LEVEL, rank: "Beginner", startedCourses: [] };

/** What opens an item: reaching a level or a rank, finishing a first lesson in a course, or all of several. */
export type UnlockRule =
  | { kind: "level"; level: number }
  | { kind: "rank"; rank: RankName }
  | { kind: "course"; course: CourseName }
  | { kind: "all"; rules: readonly UnlockRule[] };

/** Total XP needed to reach a level. */
export function xpForLevel(level: number): number {
  const n = Math.max(FIRST_LEVEL, Math.floor(level));
  return LEVEL_STEP_XP * (n - 1) * (n + 2);
}

export function levelFromXp(xp: number): number {
  let level = FIRST_LEVEL;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
}

export function rankFromXp(xp: number): RankName {
  return RANKS.reduce<RankName>((rank, item) => (xp >= item.xp ? item.name : rank), RANKS[0].name);
}

export const standingFromXp = (xp: number, startedCourses: readonly CourseName[] = []): Standing =>
  ({ level: levelFromXp(xp), rank: rankFromXp(xp), startedCourses });

const rankIndex = (rank: RankName) => RANKS.findIndex(item => item.name === rank);

/** A rank name from the API, or null when it isn't one of ours. */
export const asRankName = (value: string): RankName | null => RANKS.find(item => item.name === value)?.name ?? null;

const isCourse = (value: string): value is CourseName => (COURSES as readonly string[]).includes(value);

/** A standing as the API sends it: an unknown rank counts as the first, unknown courses are left out. */
export const standingOf = (level: number, rank: string, startedCourses: readonly string[] = []): Standing =>
  ({ level, rank: asRankName(rank) ?? RANKS[0].name, startedCourses: startedCourses.filter(isCourse) });

/** Whether a rule is met; an item without a rule is open from the start. */
export function isUnlocked(rule: UnlockRule | undefined, standing: Standing): boolean {
  if (!rule) return true;
  switch (rule.kind) {
    case "level": return standing.level >= rule.level;
    case "rank": return rankIndex(standing.rank) >= rankIndex(rule.rank);
    case "course": return standing.startedCourses.includes(rule.course);
    case "all": return rule.rules.every(part => isUnlocked(part, standing));
  }
}

function requirement(rule: UnlockRule): string {
  switch (rule.kind) {
    case "level": return `Reach Level ${rule.level}`;
    case "rank": return `Reach ${rule.rank} rank`;
    case "course": return `Finish your first ${COURSE_NAMES[rule.course]} lesson`;
    case "all": return rule.rules.map(requirement).map((text, index) => (index ? text.charAt(0).toLowerCase() + text.slice(1) : text)).join(" and ");
  }
}

function short(rule: UnlockRule): string {
  switch (rule.kind) {
    case "level": return `Lv ${rule.level}`;
    case "rank": return rule.rank;
    case "course": return rule.course === "japanese" ? "JP" : "EN";
    case "all": return rule.rules.map(short).join(" · ");
  }
}

export const UNLOCK_LABELS = { requirement, short } as const;

/** The parts of a rule this learner hasn't met yet (a badge names only what is still to do). */
export function stillToDo(rule: UnlockRule, standing: Standing): UnlockRule {
  if (rule.kind !== "all") return rule;
  const left = rule.rules.filter(part => !isUnlocked(part, standing));
  return left.length === 1 ? left[0] : { kind: "all", rules: left };
}

/** Something XP can unlock, as the level-up toast names it. */
export type Unlockable = { id: string; title: string; icon: string; rule: UnlockRule };

/** XP before and after a reward, and the courses the learner has started (they don't change with XP). */
export type XpChange = { fromXp: number; toXp: number; startedCourses?: readonly CourseName[] };

/** The items that earning XP from `fromXp` to `toXp` unlocked, in the order given. */
export function newlyUnlocked(items: readonly Unlockable[], { fromXp, toXp, startedCourses = [] }: XpChange): Unlockable[] {
  const before = standingFromXp(fromXp, startedCourses), after = standingFromXp(toXp, startedCourses);
  return items.filter(item => isUnlocked(item.rule, after) && !isUnlocked(item.rule, before));
}
