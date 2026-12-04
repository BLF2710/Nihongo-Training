import scripts from "../../../shared/course/japanese-listening.json";
import type { JapanesePracticeListening } from "../../../shared/course/listening.ts";
import type { ReadingQuestion } from "../../../shared/course/readingQuestions.ts";
import { toReadingQuestions } from "../lib/japaneseReadingQuestions";

/** A script as the Listen & answer page asks it: its questions ready (types filled in, order steps shuffled). */
export type JapaneseListening = Omit<JapanesePracticeListening, "questions"> & { questions: readonly ReadingQuestion[] };

// The Japanese listening scripts, written by scripts/import-japanese-listening.mjs, which validates each before writing
// them (and a web test checks the file again). Read only by the Listen & answer page.
const STORED = scripts as unknown as readonly JapanesePracticeListening[];

export const JAPANESE_PRACTICE_LISTENING: readonly JapaneseListening[] = STORED.map(script =>
  ({ ...script, questions: toReadingQuestions(script.questions, script.id) }));
