// The questions of a Japanese lesson's reading passage, as the admin editor sends them: multiple choice (written
// without a type, as before the other kinds existed), true / false / not given, a gap to fill, steps to order, or the
// sentence that shows something. The kinds and the sentence splitting are the course's (shared/course/readingQuestions.ts,
// nihon-web/src/lib/japaneseReadingText.ts), kept here because the API builds only its own sources;
// scripts/test-lesson-content.cjs keeps them equal.

/** Kept equal to shared/course/readingQuestions.ts's READING_QUESTION_TYPES and TRUE_FALSE_ANSWERS. */
export const READING_QUESTION_TYPES = ["choice", "true-false", "gap", "order", "evidence"] as const;
export const TRUE_FALSE_ANSWERS = ["true", "false", "not given"] as const;
export const ORDER_STEPS = { min: 3, max: 5 } as const;
export const GAP = "___";

export type TrueFalseAnswer = typeof TRUE_FALSE_ANSWERS[number];
export type ChoiceQuestion = { type?: "choice"; prompt: string; options: string[]; correct: string; explanation: string };
export type ReadingQuestion =
  | ChoiceQuestion
  | { type: "true-false"; statement: string; answer: TrueFalseAnswer; explanation: string }
  | { type: "gap"; sentence: string; answers: string[]; explanation: string }
  | { type: "order"; prompt: string; steps: string[]; explanation: string }
  | { type: "evidence"; prompt: string; paragraph: number; sentence: number; explanation: string };

const OPENING = "「『（(";
const CLOSING = "」』）)";
const SENTENCE_END = "。！？!?";

export const japaneseParagraphs = (text: string) => text.split("\n").map(line => line.trim()).filter(Boolean);

/** A paragraph's sentences: each ends at 。！？ outside quotation brackets. */
export function japaneseSentences(paragraph: string): string[] {
  const sentences: string[] = [];
  let current = "", depth = 0;
  for (const character of paragraph) {
    current += character;
    if (OPENING.includes(character)) depth += 1;
    else if (CLOSING.includes(character)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && SENTENCE_END.includes(character)) { sentences.push(current.trim()); current = ""; }
  }
  return current.trim() ? [...sentences, current.trim()] : sentences;
}

const RUBY = /<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g;

/** A typed answer as it is compared: width, case, spaces and closing punctuation ignored. */
export const normalizeJapaneseAnswer = (text: string) =>
  text.normalize("NFKC").toLowerCase().replace(/[\s\u2060]+/g, "").replace(/[。、.,!?！？]+$/, "");

/** The passage as a learner might type from it: with each furigana word as written and as read. */
export const passageForms = (text: string) =>
  [text.replace(RUBY, "$1"), text.replace(RUBY, "$2")].map(normalizeJapaneseAnswer);
