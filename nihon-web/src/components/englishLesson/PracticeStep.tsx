import { useState } from "react";
import type { Question, Reading } from "../../../../shared/course/english/schema.ts";
import { QuestionDeck } from "./QuestionDeck";
import { ReadAgainPanel } from "./ReadAgainPanel";
import { HeadingPair } from "./HeadingPair";
import { useLessonMessages } from "../../i18n/lesson/catalogs";

type PracticeStepProps = {
  questions: readonly Question[]; answers: Record<number, string>; onAnswer: (index: number, option: string) => void; reading?: Reading;
};

/** A lesson's practice questions. With a `reading` (a track lesson) its text is beside the questions on wide
 *  screens; a phone has no room for both, so a button swaps the question for the text and back. */
export function PracticeStep({ questions, answers, onAnswer, reading }: PracticeStepProps) {
  const [isReadingOnPhone, setIsReadingOnPhone] = useState(false);
  const { practice: text } = useLessonMessages().text;
  return <div>
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-xl font-black sm:text-2xl"><HeadingPair id="practice" /></h2>
        <p className="mt-1 hidden text-sm text-gray-600 sm:block">{text.intro}</p>
      </div>
      {reading && <button type="button" aria-pressed={isReadingOnPhone} onClick={() => setIsReadingOnPhone(!isReadingOnPhone)}
        className="shrink-0 rounded-full border bg-white px-3 py-1 text-sm font-bold lg:hidden">{isReadingOnPhone ? text.backToQuestions : text.readAgain}</button>}
    </div>
    <div className={`mt-3 grid gap-3 ${reading ? "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start" : ""}`}>
      <div className={isReadingOnPhone ? "hidden lg:block" : ""}><QuestionDeck questions={questions} answers={answers} onAnswer={onAnswer} showsFeedback /></div>
      {reading && <div className={isReadingOnPhone ? "" : "hidden lg:block"}><ReadAgainPanel reading={reading} /></div>}
    </div>
  </div>;
}
