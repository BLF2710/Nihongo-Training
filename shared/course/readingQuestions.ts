// The kinds of reading comprehension question, shared by both courses: the English Reading and Listen & answer pages
// and the Japanese Reading page ask them through one set of components. Type-only on the site; the importers and the
// API also use the constants.

export const TRUE_FALSE_ANSWERS = ["true", "false", "not given"] as const;
export type TrueFalseAnswer = typeof TRUE_FALSE_ANSWERS[number];

/** Multiple choice: `correct` is one of `options`. */
export type ChoiceQuestion = { prompt: string; options: readonly string[]; correct: string; explanation: string };

/** The kinds of reading question, as in Cambridge, IELTS and JLPT reading papers. Paragraphs and sentences count from 1. */
export const READING_QUESTION_TYPES = ["choice", "true-false", "gap", "order", "evidence"] as const;
export type ReadingQuestion =
  /** Multiple choice. */
  | ({ type: "choice" } & ChoiceQuestion)
  /** Whether a statement agrees with the text, contradicts it, or is not in it. */
  | { type: "true-false"; statement: string; answer: TrueFalseAnswer; explanation: string }
  /** A sentence with one gap (`___`) to fill with words from the text; any of `answers` is right. */
  | { type: "gap"; sentence: string; answers: readonly string[]; explanation: string }
  /** Events or steps to put in the text's order: `steps` is that order, `shownOrder` how they are offered. */
  | { type: "order"; prompt: string; steps: readonly string[]; shownOrder: readonly string[]; explanation: string }
  /** The sentence of the text that shows something: its paragraph and its place in that paragraph. */
  | { type: "evidence"; prompt: string; paragraph: number; sentence: number; explanation: string };
export type ReadingQuestionType = ReadingQuestion["type"];

/** A reading question as a Japanese lesson stores it (course files and admin edits): a multiple-choice question may
 *  leave out its type, as all of them did before the other kinds existed, and an order question has no `shownOrder`
 *  (the site shuffles its steps). */
export type StoredReadingQuestion =
  | (ChoiceQuestion & { type?: "choice" })
  | Exclude<ReadingQuestion, { type: "choice" | "order" }>
  | { type: "order"; prompt: string; steps: readonly string[]; explanation: string };
