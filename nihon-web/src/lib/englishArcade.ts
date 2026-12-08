// The English Arcade's rules, kept free of React so they can be tested: points, bonus time, accuracy, shuffling,
// and how Word Scramble turns taps and typed keys into an answer.

export const MATCH_PAIR_COUNT = 6;
export const SCRAMBLE_WORD_COUNT = 10;
export const ARCADE_DURATIONS = [30, 60, 90, 120] as const;
export type ArcadeDuration = (typeof ARCADE_DURATIONS)[number];
export const DEFAULT_DURATION: ArcadeDuration = 60;

const MATCH_POINTS = 100;
/** Each match in a row adds half the base points again. */
const COMBO_STEP = 0.5;
export const ROUND_BONUS_POINTS = 500;
export const ROUND_BONUS_SECONDS = 15;
const SCRAMBLE_POINTS = 150;
const STREAK_POINTS = 50;
export const SCRAMBLE_BONUS_SECONDS = 8;
/** Bonus time can carry the clock at most this far past the chosen duration. */
const MAX_EXTRA_SECONDS = 30;

/** Points for a correct match made with `combo` correct matches just before it. */
export const matchPoints = (combo: number): number => Math.round(MATCH_POINTS * (1 + combo * COMBO_STEP));

/** Points for a word spelled with `streak` words spelled just before it. */
export const scramblePoints = (streak: number): number => SCRAMBLE_POINTS + streak * STREAK_POINTS;

/** The clock after a bonus, never more than the chosen duration plus the allowed extra. */
export const withBonusTime = (timeLeft: number, bonus: number, duration: number): number =>
  Math.min(timeLeft + bonus, duration + MAX_EXTRA_SECONDS);

/** Whole-number percentage of attempts that succeeded; none attempted is 0. */
export const accuracyPercent = (successes: number, attempts: number): number =>
  attempts > 0 ? Math.round((successes / attempts) * 100) : 0;

/** A new array in random order (Fisher–Yates), leaving the original as it is. */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** The word spelled so far: the picked letters, in the order they were picked. */
export const spelledWord = (letters: readonly string[], picked: readonly number[]): string =>
  picked.map(index => letters[index]).join("");

/** The letter tile a typed key takes: the first unused tile showing that letter, or null when there is none. */
export function tileForKey(key: string, letters: readonly string[], picked: readonly number[]): number | null {
  if (key.length !== 1) return null;
  const wanted = key.toUpperCase();
  const index = letters.findIndex((letter, position) => letter.toUpperCase() === wanted && !picked.includes(position));
  return index === -1 ? null : index;
}

/** Whether the spelled word is the answer, ignoring case. */
export const isSpelledRight = (letters: readonly string[], picked: readonly number[], answer: string): boolean =>
  spelledWord(letters, picked).toUpperCase() === answer.toUpperCase();

export const ARCADE_GAMES = ["match", "scramble"] as const;
export type ArcadeGame = (typeof ARCADE_GAMES)[number];
/** How the server's game records name each game. */
export const SCORE_GAME_TYPE: Readonly<Record<ArcadeGame, string>> = { match: "word_match", scramble: "word_scramble" };
