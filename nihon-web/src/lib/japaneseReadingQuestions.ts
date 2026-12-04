import type { ReadingQuestion, StoredReadingQuestion } from "../../../shared/course/readingQuestions.ts";

// A Japanese lesson's reading questions as the Reading page asks them. Stored questions (course files and admin edits)
// may leave out the multiple-choice type and carry no shuffled order for an order question, so both are filled in
// here. Pure: the same passage always offers its steps in the same order.

/** A small, stable number from a text, to seed the shuffle. */
function hashOf(text: string): number {
  let hash = 2166136261;
  for (const character of text) hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 16777619);
  return hash >>> 0;
}

/** The steps in a fixed, seeded mixed-up order, never the right order (for two or more different steps). */
export function shuffledSteps(steps: readonly string[], seed: string): string[] {
  const shuffled = [...steps];
  let state = hashOf(seed) || 1;
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    state = Math.imul(state, 1103515245) + 12345 >>> 0;
    const swap = state % (index + 1);
    [shuffled[index], shuffled[swap]] = [shuffled[swap] ?? "", shuffled[index] ?? ""];
  }
  const isUnchanged = shuffled.every((step, index) => step === steps[index]);
  return isUnchanged ? [...steps.slice(1), ...steps.slice(0, 1)] : shuffled;
}

export function toReadingQuestion(question: StoredReadingQuestion, seed: string): ReadingQuestion {
  switch (question.type) {
    case "order": return { ...question, shownOrder: shuffledSteps(question.steps, seed) };
    case "true-false": case "gap": case "evidence": return question;
    default: return { ...question, type: "choice" };
  }
}

/** A passage's questions, each shuffled by its passage and place. */
export const toReadingQuestions = (questions: readonly StoredReadingQuestion[], passageId: string) =>
  questions.map((question, index) => toReadingQuestion(question, `${passageId}/${index}`));
