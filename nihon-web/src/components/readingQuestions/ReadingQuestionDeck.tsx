import { useState } from "react";
import type { ReadingQuestion } from "../../../../shared/course/readingQuestions.ts";
import { useReadingLanguage } from "../../lib/readingLanguage";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { correctAnswerOf } from "../../lib/readingQuestions";
import type { ReadingResult } from "../../lib/readingQuestions";
import { ReadingQuestionView } from "./ReadingQuestionView";

type DeckProps = {
  questions: readonly ReadingQuestion[]; paragraphs: readonly string[];
  results: Readonly<Record<number, ReadingResult>>; onAnswer: (index: number, result: ReadingResult) => void;
};

/** A passage's questions one at a time, with a numbered button for each (marked right or wrong once answered), so
 *  the set fits on one screen. Each question is answered once; then its feedback and the right answer show. */
export function ReadingQuestionDeck({ questions, paragraphs, results, onAnswer }: DeckProps) {
  const { lang, Text, sentencesOf } = useReadingLanguage();
  const { text: { readingQuestions: text } } = useStudyMessages();
  const [shownIndex, setShownIndex] = useState(0);
  const shown = questions[shownIndex], result = results[shownIndex];
  const isLast = shownIndex === questions.length - 1;
  return <div>
    <ol aria-label={text.questions} className="flex flex-wrap gap-2">{questions.map((question, index) => {
      const answered = results[index];
      const look = index === shownIndex ? "border-indigo-600 bg-indigo-600 text-white" : !answered ? "border-gray-200 bg-white text-gray-700"
        : answered.isCorrect ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-red-400 bg-red-50 text-red-800";
      return <li key={index}><button type="button" aria-current={index === shownIndex ? "step" : undefined} onClick={() => setShownIndex(index)}
        aria-label={text.questionLabel(index + 1, text.types[question.type], answered?.isCorrect)}
        className={`h-9 w-9 rounded-full border text-sm font-bold focus-visible:outline-2 focus-visible:outline-emerald-600 ${look}`}>
        {answered && index !== shownIndex ? answered.isCorrect ? "✓" : "✗" : index + 1}
      </button></li>;
    })}</ol>
    {shown && <article className="mt-3 rounded-2xl border border-gray-200 p-3">
      <p className="mb-1 text-xs font-bold uppercase tracking-wide text-emerald-700">{shownIndex + 1}. {text.types[shown.type]}</p>
      <ReadingQuestionView key={shownIndex} question={shown} paragraphs={paragraphs} result={result} onAnswer={answer => onAnswer(shownIndex, answer)} />
      {result && <p role="status" className={`mt-2 rounded-xl p-2.5 text-sm ${result.isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"}`}>
        {result.isCorrect ? text.correct : <>{text.notQuite} {shown.type === "true-false"
          ? <strong>{text.trueFalse[shown.answer]}</strong>
          : <strong lang={lang}><Text text={correctAnswerOf(shown, sentencesOf(paragraphs))} /></strong>}. </>}<Text text={shown.explanation} />
      </p>}
    </article>}
    {!isLast && result && <button type="button" onClick={() => setShownIndex(shownIndex + 1)}
      className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-800 hover:bg-indigo-100">{text.next}</button>}
  </div>;
}
