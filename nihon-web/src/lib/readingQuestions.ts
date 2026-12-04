import type { ReadingQuestion, ReadingQuestionType, TrueFalseAnswer } from "../../../shared/course/readingQuestions.ts";

// Checking a learner's answer to each kind of reading question, in either course. Pure: the question views call these
// and keep the result, which says whether the answer was right and what was given, for the feedback and the score.
// What differs between languages (how a passage splits into sentences, how a typed answer is compared) is passed in.

export type ReadingResult = { isCorrect: boolean; given: string };
type QuestionOf<T extends ReadingQuestionType> = Extract<ReadingQuestion, { type: T }>;
/** A sentence of the passage, as an evidence question points to it. */
export type SentencePlace = { paragraph: number; sentence: number };
/** A sentence of the passage with its text, as the learner chooses among them. */
export type PassageSentence = SentencePlace & { text: string };

export const QUESTION_TYPE_LABELS: Readonly<Record<ReadingQuestionType, string>> = {
  choice: "Choose the answer", "true-false": "True, false or not given?", gap: "Complete the sentence", order: "Put in order", evidence: "Find the sentence",
};
export const TRUE_FALSE_LABELS: Readonly<Record<TrueFalseAnswer, string>> = { true: "True", false: "False", "not given": "Not given" };

export const checkChoice = (question: QuestionOf<"choice">, option: string): ReadingResult => ({ isCorrect: option === question.correct, given: option });

export const checkTrueFalse = (question: QuestionOf<"true-false">, answer: TrueFalseAnswer): ReadingResult =>
  ({ isCorrect: answer === question.answer, given: TRUE_FALSE_LABELS[answer] });

/** Right when it matches one of the answers once both are normalised the language's way (case, spacing, width…). */
export function checkGap(question: QuestionOf<"gap">, typed: string, normalize: (text: string) => string): ReadingResult {
  const given = normalize(typed);
  return { isCorrect: question.answers.some(answer => normalize(answer) === given), given: typed.trim() };
}

export const checkOrder = (question: QuestionOf<"order">, order: readonly string[]): ReadingResult =>
  ({ isCorrect: order.length === question.steps.length && order.every((step, index) => step === question.steps[index]), given: order.join(" → ") });

const sentenceAt = (sentences: readonly PassageSentence[], place: SentencePlace) =>
  sentences.find(at => at.paragraph === place.paragraph && at.sentence === place.sentence);

export function checkEvidence(question: QuestionOf<"evidence">, sentences: readonly PassageSentence[], place: SentencePlace): ReadingResult {
  return { isCorrect: place.paragraph === question.paragraph && place.sentence === question.sentence, given: sentenceAt(sentences, place)?.text ?? "" };
}

/** The right answer, as the feedback shows it after a wrong one. */
export function correctAnswerOf(question: ReadingQuestion, sentences: readonly PassageSentence[]): string {
  switch (question.type) {
    case "choice": return question.correct;
    case "true-false": return TRUE_FALSE_LABELS[question.answer];
    case "gap": return question.answers[0] ?? "";
    case "order": return question.steps.join(" → ");
    case "evidence": return sentenceAt(sentences, question)?.text ?? "";
  }
}
