import type { ReadingQuestion, ReadingQuestionType, TrueFalseAnswer } from "../../../shared/course/english/schema.ts";
import { normalizeTypedAnswer, passageSentences } from "../../../shared/course/english/readingText.ts";

// Checking a learner's answer to each kind of reading question. Pure: the question views call these and keep the
// result, which says whether the answer was right and what was given, for the feedback and the round's score.

export type ReadingResult = { isCorrect: boolean; given: string };
type QuestionOf<T extends ReadingQuestionType> = Extract<ReadingQuestion, { type: T }>;
/** A sentence of the passage, as an evidence question points to it. */
export type SentencePlace = { paragraph: number; sentence: number };

export const QUESTION_TYPE_LABELS: Readonly<Record<ReadingQuestionType, string>> = {
  choice: "Choose the answer", "true-false": "True, false or not given?", gap: "Complete the sentence", order: "Put in order", evidence: "Find the sentence",
};
export const TRUE_FALSE_LABELS: Readonly<Record<TrueFalseAnswer, string>> = { true: "True", false: "False", "not given": "Not given" };

export const checkChoice = (question: QuestionOf<"choice">, option: string): ReadingResult => ({ isCorrect: option === question.correct, given: option });

export const checkTrueFalse = (question: QuestionOf<"true-false">, answer: TrueFalseAnswer): ReadingResult =>
  ({ isCorrect: answer === question.answer, given: TRUE_FALSE_LABELS[answer] });

/** Right when it matches one of the answers, ignoring case, spacing and closing punctuation. */
export function checkGap(question: QuestionOf<"gap">, typed: string): ReadingResult {
  const given = normalizeTypedAnswer(typed);
  return { isCorrect: question.answers.some(answer => normalizeTypedAnswer(answer) === given), given: typed.trim() };
}

export const checkOrder = (question: QuestionOf<"order">, order: readonly string[]): ReadingResult =>
  ({ isCorrect: order.length === question.steps.length && order.every((step, index) => step === question.steps[index]), given: order.join(" → ") });

export function checkEvidence(question: QuestionOf<"evidence">, paragraphs: readonly string[], place: SentencePlace): ReadingResult {
  const chosen = passageSentences(paragraphs).find(at => at.paragraph === place.paragraph && at.sentence === place.sentence);
  return { isCorrect: place.paragraph === question.paragraph && place.sentence === question.sentence, given: chosen?.text ?? "" };
}

/** The right answer, as the feedback shows it after a wrong one. */
export function correctAnswerOf(question: ReadingQuestion, paragraphs: readonly string[]): string {
  switch (question.type) {
    case "choice": return question.correct;
    case "true-false": return TRUE_FALSE_LABELS[question.answer];
    case "gap": return question.answers[0] ?? "";
    case "order": return question.steps.join(" → ");
    case "evidence": return passageSentences(paragraphs).find(at => at.paragraph === question.paragraph && at.sentence === question.sentence)?.text ?? "";
  }
}
