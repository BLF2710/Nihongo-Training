// The loanword market's quiz: a word shown one way round (its katakana, to be read as English, or its English, to be
// found in katakana) among other words of the market to choose from, as many questions as the round has. Pure (no
// React, no browser); the randomness is handed in, so a round can be replayed in tests.
import { shuffle } from "../random.ts";

export type LoanwordTheme = "food" | "home" | "town" | "study" | "hobbies" | "tech" | "made-in-japan";

/** A word Japanese borrowed: written in `katakana`, read as `romaji`, meaning `english` (and `vietnamese`), and
 *  borrowed from `origin`. */
export type Loanword = { theme: LoanwordTheme; katakana: string; romaji: string; english: string; vietnamese: string; origin: string };

export const QUIZ_DIRECTIONS = ["katakana-to-english", "english-to-katakana"] as const;
export type QuizDirection = typeof QUIZ_DIRECTIONS[number];

/** A question: `word` is the answer, shown as its `direction` says, among `choices` (the answer one of them). */
export type LoanwordQuestion = { word: Loanword; direction: QuizDirection; choices: readonly Loanword[] };

/** How many words each question offers to choose from. */
export const CHOICE_COUNT = 4;
/** How many questions a round of the quiz asks. */
export const ROUND_LENGTH = 10;

export class NotEnoughLoanwordsError extends Error {
  constructor(count: number) { super(`A question needs ${CHOICE_COUNT} different words to choose from, but only ${count} were given.`); this.name = "NotEnoughLoanwordsError"; }
}

/** Two words are told apart by their katakana and by their meaning, so no question offers two right answers. */
const isSameWord = (one: Loanword, other: Loanword): boolean => one.katakana === other.katakana || one.english === other.english;

/** The question asking for `word` one way round, with the other choices drawn from `pool`: words of its own theme
 *  first (so they're harder to tell apart), then any others. */
export function loanwordQuestion(word: Loanword, pool: readonly Loanword[], direction: QuizDirection, random: () => number): LoanwordQuestion {
  const others = pool.filter(candidate => !isSameWord(candidate, word));
  const distinct = others.filter((candidate, index) => others.findIndex(earlier => isSameWord(earlier, candidate)) === index);
  if (distinct.length < CHOICE_COUNT - 1) throw new NotEnoughLoanwordsError(distinct.length + 1);
  const sameTheme = shuffle(distinct.filter(({ theme }) => theme === word.theme), random);
  const otherThemes = shuffle(distinct.filter(({ theme }) => theme !== word.theme), random);
  const wrong = [...sameTheme, ...otherThemes].slice(0, CHOICE_COUNT - 1);
  return { word, direction, choices: shuffle([word, ...wrong], random) };
}

/** A round of the quiz over `words`: up to ROUND_LENGTH of them in random order, the questions taking turns at
 *  each direction, the choices drawn from all of `pool`. */
export function loanwordRound(words: readonly Loanword[], pool: readonly Loanword[], random: () => number): LoanwordQuestion[] {
  return shuffle(words, random).slice(0, ROUND_LENGTH)
    .map((word, index) => loanwordQuestion(word, pool, QUIZ_DIRECTIONS[index % QUIZ_DIRECTIONS.length], random));
}

export const isRightChoice = ({ word }: LoanwordQuestion, choice: Loanword): boolean => choice.katakana === word.katakana;

/** The words of `theme`, or every word when no theme is chosen. */
export const wordsOfTheme = (words: readonly Loanword[], theme: LoanwordTheme | null): readonly Loanword[] =>
  theme === null ? words : words.filter(word => word.theme === theme);
