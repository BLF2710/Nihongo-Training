// FSRS-4.5 (Free Spaced Repetition Scheduler), with its published default parameters. Pure functions: no database,
// clock or framework. Formulas and parameters: https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm
import { DAY_MS, MAX_INTERVAL_DAYS, MINUTE_MS, RELEARN_MINUTES } from "./srsScheduler";
import type { CardState, MemoryState, ScheduledCard, SpacedRepetitionAlgorithm, SrsGrade } from "./srsScheduler";

/** FSRS-4.5 default parameters w0..w16. */
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755] as const;
const DECAY = -0.5;
const FACTOR = 19 / 81;
/** The chance of still remembering a card when it comes due. */
export const REQUESTED_RETENTION = 0.9;
const MIN_DIFFICULTY = 1;
const MAX_DIFFICULTY = 10;
const MIN_INTERVAL_DAYS = 1;
const GRADE_VALUE: Record<SrsGrade, number> = { again: 1, hard: 2, good: 3, easy: 4 };
const GOOD = GRADE_VALUE.good;
const HARD = GRADE_VALUE.hard;
const EASY = GRADE_VALUE.easy;

const clampDifficulty = (difficulty: number) => Math.min(MAX_DIFFICULTY, Math.max(MIN_DIFFICULTY, difficulty));

/** R(t, S): the chance of recalling a card `elapsedDays` after its last review. */
export const retrievability = (elapsedDays: number, stability: number) => (1 + FACTOR * elapsedDays / stability) ** DECAY;

/** I(r, S): days until recall drops to the requested retention (equal to S at 90%). */
export function intervalDays(stability: number): number {
  const days = stability / FACTOR * (REQUESTED_RETENTION ** (1 / DECAY) - 1);
  return Math.min(MAX_INTERVAL_DAYS, Math.max(MIN_INTERVAL_DAYS, Math.round(days)));
}

const initialStability = (grade: number) => W[grade - 1];
const initialDifficulty = (grade: number) => clampDifficulty(W[4] - (grade - GOOD) * W[5]);

/** D'(D, G): harder answers raise difficulty; mean reversion towards D0(3) avoids "ease hell". */
const nextDifficulty = (difficulty: number, grade: number) =>
  clampDifficulty(W[7] * initialDifficulty(GOOD) + (1 - W[7]) * (difficulty - W[6] * (grade - GOOD)));

/** S'r: stability after a successful review, with the hard penalty (w15) and easy bonus (w16). */
function successStability(memory: MemoryState, recall: number, grade: number): number {
  const hardPenalty = grade === HARD ? W[15] : 1;
  const easyBonus = grade === EASY ? W[16] : 1;
  const growth = Math.exp(W[8]) * (11 - memory.difficulty) * memory.stability ** -W[9] * (Math.exp(W[10] * (1 - recall)) - 1);
  return memory.stability * (growth * hardPenalty * easyBonus + 1);
}

/** S'f: stability after a lapse. Kept no higher than before, since forgetting can't make a card stronger. */
function lapseStability(memory: MemoryState, recall: number): number {
  const stability = W[11] * memory.difficulty ** -W[12] * ((memory.stability + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - recall));
  return Math.min(stability, memory.stability);
}

/**
 * The memory a card had before this review. A card SM-2 scheduled has none yet: its interval is taken as the
 * stability (both mean "due when recall is about 90%") and its difficulty starts at the average, D0(good).
 */
function memoryBefore(card: CardState): MemoryState | null {
  if (card.memory) return card.memory;
  if (card.repetitions === 0 && card.lapses === 0) return null;
  return { stability: Math.max(card.intervalDays, W[0]), difficulty: initialDifficulty(GOOD) };
}

function nextMemory(card: CardState, grade: number, now: Date): MemoryState {
  const before = memoryBefore(card);
  if (!before) return { stability: initialStability(grade), difficulty: initialDifficulty(grade) };
  const elapsedDays = card.lastReviewedAt ? Math.max(0, (now.getTime() - card.lastReviewedAt.getTime()) / DAY_MS) : 0;
  const recall = retrievability(elapsedDays, before.stability);
  const stability = grade === GRADE_VALUE.again ? lapseStability(before, recall) : successStability(before, recall, grade);
  return { stability, difficulty: nextDifficulty(before.difficulty, grade) };
}

/**
 * The next state of a card after a review (FSRS). As with SM-2, a forgotten card comes back in the same session and
 * counts as a lapse once it had been remembered; SM-2's ease is left as it was.
 */
export function scheduleFsrsReview(card: CardState, grade: SrsGrade, now: Date): ScheduledCard {
  const memory = nextMemory(card, GRADE_VALUE[grade], now);
  if (grade === "again") {
    const lapses = card.lapses + (card.repetitions > 0 ? 1 : 0);
    return { ease: card.ease, intervalDays: 0, repetitions: 0, lapses, memory, dueAt: new Date(now.getTime() + RELEARN_MINUTES * MINUTE_MS) };
  }
  const days = intervalDays(memory.stability);
  return { ease: card.ease, intervalDays: days, repetitions: card.repetitions + 1, lapses: card.lapses, memory, dueAt: new Date(now.getTime() + days * DAY_MS) };
}

export const FSRS_ALGORITHM: SpacedRepetitionAlgorithm = { schedule: scheduleFsrsReview };
