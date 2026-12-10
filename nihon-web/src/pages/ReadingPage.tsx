import { use, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { recordPractice } from "../api/activity";
import { GuideNote } from "../components/cast/GuideNote";
import LevelSwitch from "../components/LevelSwitch";
import Navbar from "../components/Navbar";
import { japaneseReadingLanguage } from "../components/readingQuestions/japaneseReadingLanguage";
import { ReadingQuestionDeck } from "../components/readingQuestions/ReadingQuestionDeck";
import RubyText from "../components/RubyText";
import { IslandBoard } from "../components/theme/IslandBoard";
import { loadJapaneseReadings } from "../data/japaneseReading";
import type { UnitReading } from "../data/japaneseReading";
import { unitIdOf, useShownLevel } from "../lib/courseLevel";
import { ReadingLanguageContext } from "../lib/readingLanguage";
import type { ReadingResult } from "../lib/readingQuestions";

// Japanese reading practice (/reading): every passage of the chosen level, open from the start (reading is practice,
// not a course step). A passage is read with furigana and an English translation to hand, then its questions are
// answered one at a time, in any of the reading kinds the English course uses; a finished passage counts toward the
// daily streak.

const PASSAGE_PARAM = "passage";
const focus = "focus-visible:outline-2 focus-visible:outline-emerald-600";
const toggle = (isOn: boolean) => `rounded-xl border px-3 py-1.5 text-sm font-bold ${focus} ${isOn ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-white"}`;
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 ${focus}`;

export default function ReadingPage() {
  const [params, setParams] = useSearchParams();
  // A passage's id starts with its lesson's id, which names the unit and so the level. Only that level is loaded; after
  // a change of level the page keeps showing the previous one until the new level has loaded.
  const passageId = params.get(PASSAGE_PARAM);
  const level = useDeferredValue(useShownLevel(passageId && unitIdOf(passageId)));
  const passages = use(loadJapaneseReadings(level));
  const passage = passages.find(item => item.id === passageId);
  const open = (id: string | null) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (id) next.set(PASSAGE_PARAM, id); else next.delete(PASSAGE_PARAM);
    return next;
  });

  return <div className="min-h-screen bg-gray-50 text-gray-900"><Navbar island={passage ? undefined : "practice"} /><main className="mx-auto w-full max-w-6xl px-4 py-3 sm:px-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-2xl font-black">Reading <span lang="ja" className="text-base font-semibold text-gray-500">どっかい</span></h1>
        <p className="text-sm text-gray-600">Read passages from every unit of {level}, then check your understanding.</p></div>
      {!passage && <LevelSwitch level={level} />}
    </div>
    {!passages.length && <GuideNote character="tama" className="mt-4"><p className="text-gray-600">{level} has no reading passages yet. They arrive with its units.</p></GuideNote>}
    {passages.length > 0 && (passage
      ? <PassageReader key={passage.id} passage={passage} onBack={() => open(null)} />
      : <PassageList passages={passages} onOpen={open} />)}
  </main></div>;
}

function PassageList({ passages, onOpen }: { passages: readonly UnitReading[]; onOpen: (id: string) => void }) {
  return <IslandBoard island="practice" className="mt-3"><ul aria-label="Reading passages" className="grid max-h-[calc(100dvh-27.5rem)] gap-2 lg:max-h-[calc(100dvh-14rem)] overflow-y-auto p-1 sm:grid-cols-2 lg:grid-cols-3">{passages.map(passage =>
    <li key={passage.id}><button type="button" onClick={() => onOpen(passage.id)}
      className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-left hover:border-emerald-400 ${focus}`}>
      <span className="text-xs font-bold uppercase text-emerald-700">Unit {passage.unitNumber} · {passage.genre}</span>
      <span className="font-black"><RubyText text={passage.lessonTitle} /></span>
      <span className="text-xs text-gray-500">{passage.questions.length} questions</span>
    </button></li>)}
  </ul></IslandBoard>;
}

type ReaderView = "read" | "questions";

/** One passage beside its questions; on a phone, one at a time. */
function PassageReader({ passage, onBack }: { passage: UnitReading; onBack: () => void }) {
  const [showReadings, setShowReadings] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [results, setResults] = useState<Record<number, ReadingResult>>({});
  const [view, setView] = useState<ReaderView>("read");
  const language = useMemo(() => japaneseReadingLanguage(showReadings), [showReadings]);
  const answered = Object.keys(results).length, total = passage.questions.length;
  const correct = Object.values(results).filter(result => result.isCorrect).length;
  const isFinished = answered === total;
  const isReported = useRef(false);
  useEffect(() => {
    if (!isFinished || isReported.current) return;
    isReported.current = true;
    recordPractice("reading", passage.unitId, total, correct);
  }, [isFinished, passage.unitId, total, correct]);
  // Each question is answered once: its first answer counts.
  const answer = (index: number, result: ReadingResult) => setResults(previous => index in previous ? previous : { ...previous, [index]: result });
  const tab = (key: ReaderView) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${focus} ${view === key ? "bg-white shadow-sm" : "text-gray-600"}`;
  const hasFurigana = passage.text.includes("<ruby>");

  return <ReadingLanguageContext value={language}><div className="mt-3">
    <div className="mb-2 flex items-center justify-between gap-2">
      <button type="button" onClick={onBack} className={`rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-bold hover:border-emerald-400 ${focus}`}>← All passages</button>
      <div role="tablist" aria-label="Read or answer" className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">
        <button type="button" role="tab" aria-selected={view === "read"} onClick={() => setView("read")} className={tab("read")}>Read</button>
        <button type="button" role="tab" aria-selected={view === "questions"} onClick={() => setView("questions")} className={tab("questions")}>Questions {answered}/{total}</button>
      </div>
    </div>
    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
      <article aria-labelledby="passage-title" className={`overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 sm:p-5 max-h-[calc(100dvh-18.5rem)] lg:max-h-[calc(100dvh-12rem)] ${view === "read" ? "" : "hidden lg:block"}`}>
        <p className="text-xs font-bold uppercase text-emerald-700">Unit {passage.unitNumber} · {passage.genre}</p>
        <h2 id="passage-title" className="text-lg font-black"><RubyText text={passage.lessonTitle} /></h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {hasFurigana && <button type="button" aria-pressed={showReadings} onClick={() => setShowReadings(value => !value)} className={toggle(showReadings)}>Furigana</button>}
          <button type="button" aria-pressed={showTranslation} onClick={() => setShowTranslation(value => !value)} className={toggle(showTranslation)}>English translation</button>
        </div>
        {passage.paragraphs.map((paragraph, index) => <p key={index} lang="ja" className="mt-3 text-lg leading-loose text-gray-900"><RubyText text={paragraph} showReadings={showReadings} /></p>)}
        {showTranslation && <p className="mt-4 whitespace-pre-line rounded-xl bg-gray-50 p-3 leading-relaxed text-gray-700">{passage.translation}</p>}
        <p className="mt-4 border-t border-gray-200 pt-2 text-xs text-gray-500">From the lesson <Link to={passage.lessonHref} className={`font-semibold text-emerald-700 underline ${focus}`}><RubyText text={passage.lessonTitle} /></Link>.</p>
      </article>
      <section aria-label="Questions" className={`min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 max-h-[calc(100dvh-18.5rem)] lg:max-h-[calc(100dvh-12rem)] ${view === "questions" ? "" : "hidden lg:block"}`}>
        <ReadingQuestionDeck questions={passage.questions} paragraphs={passage.paragraphs} results={results} onAnswer={answer} />
        {isFinished && <p role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm">
          <span>You got <strong className="text-emerald-800">{correct} / {total}</strong>. A finished passage counts toward your streak.</span>
          <button type="button" onClick={onBack} className={primary}>Read another →</button>
        </p>}
      </section>
    </div>
  </div></ReadingLanguageContext>;
}
