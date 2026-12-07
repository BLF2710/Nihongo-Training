import { useState } from "react";
import type { FormEvent } from "react";
import { TRUE_FALSE_ANSWERS } from "../../../../shared/course/readingQuestions.ts";
import type { ReadingQuestion, ReadingQuestionType } from "../../../../shared/course/readingQuestions.ts";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { useReadingLanguage } from "../../lib/readingLanguage";
import { checkChoice, checkEvidence, checkGap, checkOrder, checkTrueFalse, TRUE_FALSE_LABELS } from "../../lib/readingQuestions";
import type { ReadingResult } from "../../lib/readingQuestions";

// One reading question, answered once: each kind has its own view, chosen by the question's type. A view shows the
// learner's answer once given; the deck around it shows whether it was right. The passage's language (English by
// default, or Japanese with furigana) comes from the reading-language context.

type ViewProps<T extends ReadingQuestionType> = {
  question: Extract<ReadingQuestion, { type: T }>; paragraphs: readonly string[]; result: ReadingResult | undefined; onAnswer: (result: ReadingResult) => void;
};
const focus = "focus-visible:outline-2 focus-visible:outline-emerald-600";
const option = (isChosen: boolean, isAnswered: boolean) =>
  `rounded-xl border px-3 py-2 text-left text-sm font-semibold ${focus} ${isChosen ? "border-indigo-500 bg-indigo-50" : "border-gray-200 bg-white"} ${isAnswered ? "cursor-default" : "hover:border-indigo-300"}`;
const action = `rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 ${focus}`;
const GAP = "___";

export function ReadingQuestionView({ question, ...props }: Omit<ViewProps<ReadingQuestionType>, "question"> & { question: ReadingQuestion }) {
  switch (question.type) {
    case "choice": return <ChoiceView question={question} {...props} />;
    case "true-false": return <TrueFalseView question={question} {...props} />;
    case "gap": return <GapView question={question} {...props} />;
    case "order": return <OrderView question={question} {...props} />;
    case "evidence": return <EvidenceView question={question} {...props} />;
  }
}

function ChoiceView({ question, result, onAnswer }: ViewProps<"choice">) {
  const { lang, Text } = useReadingLanguage();
  const { text: { readingQuestions: text } } = useStudyMessages();
  return <>
    <p lang={lang} className="font-bold"><Text text={question.prompt} /></p>
    <div role="group" aria-label={text.answers} className="mt-2 grid gap-2 sm:grid-cols-2">{question.options.map(choice =>
      <button key={choice} type="button" aria-pressed={result?.given === choice} disabled={result !== undefined} onClick={() => onAnswer(checkChoice(question, choice))}
        className={option(result?.given === choice, result !== undefined)}><span lang={lang}><Text text={choice} /></span></button>)}
    </div>
  </>;
}

function TrueFalseView({ question, result, onAnswer }: ViewProps<"true-false">) {
  const { lang, Text } = useReadingLanguage();
  const { text: { readingQuestions: text } } = useStudyMessages();
  return <>
    <blockquote lang={lang} className="rounded-xl border-l-4 border-emerald-500 bg-gray-50 px-3 py-2 font-bold"><Text text={question.statement} /></blockquote>
    <div role="group" aria-label={text.trueFalseGroup} className="mt-2 grid grid-cols-3 gap-2">{TRUE_FALSE_ANSWERS.map(answer =>
      <button key={answer} type="button" aria-pressed={result?.given === TRUE_FALSE_LABELS[answer]} disabled={result !== undefined}
        onClick={() => onAnswer(checkTrueFalse(question, answer))} className={`${option(result?.given === TRUE_FALSE_LABELS[answer], result !== undefined)} text-center`}>{text.trueFalse[answer]}</button>)}
    </div>
    <p className="mt-1.5 text-xs text-gray-500">{text.notGivenHint}</p>
  </>;
}

function GapView({ question, result, onAnswer }: ViewProps<"gap">) {
  const { lang, Text, normalizeAnswer } = useReadingLanguage();
  const { text: { readingQuestions: text } } = useStudyMessages();
  const [typed, setTyped] = useState("");
  const [before = "", after = ""] = question.sentence.split(GAP);
  const submit = (event: FormEvent) => { event.preventDefault(); if (typed.trim()) onAnswer(checkGap(question, typed, normalizeAnswer)); };
  return <form onSubmit={submit}>
    <p lang={lang} className="font-bold leading-loose"><Text text={before} />
      <input aria-label={text.missingWords} lang={lang} value={result ? result.given : typed} onChange={event => setTyped(event.target.value)} disabled={result !== undefined}
        autoComplete="off" spellCheck={false} className={`mx-1 w-36 rounded-lg border border-gray-300 bg-white px-2 py-1 font-semibold ${focus}`} />
      <Text text={after} /></p>
    <p className="mt-1 text-xs text-gray-500">{text.useTextWords}</p>
    {!result && <button type="submit" disabled={!typed.trim()} className={`mt-2 ${action}`}>{text.check}</button>}
  </form>;
}

function OrderView({ question, result, onAnswer }: ViewProps<"order">) {
  const { lang, Text } = useReadingLanguage();
  const { text: { readingQuestions: text } } = useStudyMessages();
  const [picked, setPicked] = useState<string[]>([]);
  const order = result ? result.given.split(" → ") : picked;
  const left = question.shownOrder.filter(step => !order.includes(step));
  return <>
    <p lang={lang} className="font-bold"><Text text={question.prompt} /></p>
    <p className="text-xs text-gray-500">{text.orderHint}</p>
    <ol aria-label={text.yourOrder} className="mt-2 space-y-1">{order.map((step, index) =>
      <li key={step} className="flex gap-2 rounded-lg bg-indigo-50 px-2 py-1 text-sm"><b>{index + 1}.</b><span lang={lang}><Text text={step} /></span></li>)}</ol>
    {left.length > 0 && <div role="group" aria-label={text.stepsLeft} className="mt-2 grid gap-1.5">{left.map(step =>
      <button key={step} type="button" onClick={() => setPicked(previous => [...previous, step])} className={option(false, false)}><span lang={lang}><Text text={step} /></span></button>)}</div>}
    {!result && <div className="mt-2 flex gap-2">
      <button type="button" disabled={!picked.length} onClick={() => setPicked(previous => previous.slice(0, -1))} className={`rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold disabled:opacity-40 ${focus}`}>{text.undo}</button>
      <button type="button" disabled={left.length > 0} onClick={() => onAnswer(checkOrder(question, picked))} className={action}>{text.checkOrder}</button>
    </div>}
  </>;
}

function EvidenceView({ question, paragraphs, result, onAnswer }: ViewProps<"evidence">) {
  const { lang, Text, sentencesOf } = useReadingLanguage();
  const { text: { readingQuestions: text } } = useStudyMessages();
  const sentences = sentencesOf(paragraphs);
  return <>
    <p lang={lang} className="font-bold"><Text text={question.prompt} /></p>
    <ul aria-label={text.sentences} className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">{sentences.map(at => {
      const isChosen = result?.given === at.text;
      return <li key={`${at.paragraph}.${at.sentence}`}><button type="button" disabled={result !== undefined} aria-pressed={isChosen}
        onClick={() => onAnswer(checkEvidence(question, sentences, at))} className={`${option(isChosen, result !== undefined)} w-full font-normal`}>
        <span className="mr-1.5 text-xs font-bold text-gray-500">¶{at.paragraph}</span><span lang={lang}><Text text={at.text} /></span>
      </button></li>;
    })}</ul>
  </>;
}
