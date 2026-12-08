// The English Arcade's words (Word Match and Word Scramble): the course's own vocabulary, from one level or topic
// track, or from all of them. Pure: the service passes in the lessons and the randomness.
import { ENGLISH_LEVEL_IDS, ENGLISH_TRACK_IDS } from "./englishStages";

/** What the Arcade needs of an English lesson (shared/course/english/lessons.json, with any published edit applied). */
export type ArcadeLesson = {
  id: string; title: string;
  vocabulary: readonly { word: string; vietnamese: string; definition: string }[];
};
/** A word as a round of the Arcade uses it; `id` numbers it within the round. */
export type ArcadeWord = { id: number; word: string; definition: string; vietnamese: string; category: string; level: string };

/** Every level and track at once. */
export const ALL_LEVELS = "all";
const STAGES: readonly string[] = [...ENGLISH_LEVEL_IDS, ...ENGLISH_TRACK_IDS];
export const MAX_ROUND_WORDS = 20;

/** `all`, or a level or track as ids carry it (`a2`, `it`). */
export const isArcadeLevel = (value: unknown): value is string => value === ALL_LEVELS || (typeof value === "string" && STAGES.includes(value));

const levelOfLesson = (lessonId: string): string | null => /^english-([a-z0-9]+)-unit-/.exec(lessonId)?.[1] ?? null;

/** Every word the level teaches (or the whole course), each once: the first lesson to teach it names its category. */
export function arcadeWords(lessons: readonly ArcadeLesson[], level: string): Omit<ArcadeWord, "id">[] {
  const seen = new Set<string>();
  const words: Omit<ArcadeWord, "id">[] = [];
  for (const lesson of lessons) {
    const lessonLevel = levelOfLesson(lesson.id);
    if (!lessonLevel || (level !== ALL_LEVELS && lessonLevel !== level)) continue;
    for (const { word, definition, vietnamese } of lesson.vocabulary) {
      const key = word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      words.push({ word, definition, vietnamese, category: lesson.title, level: lessonLevel });
    }
  }
  return words;
}

/** Plain letters only, long enough to be a puzzle and short enough for the letter tiles to fit a phone. */
const SCRAMBLE_WORD = /^[a-z]{4,12}$/i;

/** A word Word Scramble can ask: a single word whose definition, the clue, doesn't give it away. */
export const isScrambleWord = ({ word, definition }: { word: string; definition: string }): boolean =>
  SCRAMBLE_WORD.test(word) && !definition.toLowerCase().includes(word.toLowerCase());

/** A copy of `items` in a random order (Fisher–Yates). */
function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/** Up to `count` of `words` in a random order, numbered from 1 for the round. */
export function drawWords(words: readonly Omit<ArcadeWord, "id">[], count: number, random: () => number): ArcadeWord[] {
  const size = Math.min(Math.max(count, 1), MAX_ROUND_WORDS);
  return shuffled(words, random).slice(0, size).map((word, index) => ({ ...word, id: index + 1 }));
}

/** The word's letters in an order that isn't the word itself, when the letters allow one. */
export function scrambleLetters(word: string, random: () => number): string[] {
  const letters = word.toUpperCase().split("");
  if (new Set(letters).size < 2) return letters;
  let order = shuffled(letters, random);
  while (order.join("") === letters.join("")) order = shuffled(letters, random);
  return order;
}
