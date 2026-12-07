import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { recordPractice } from "../../api/activity";
import { ChosenWordPanel, ReadingArticle, SummaryDetails } from "../../components/englishLesson/ReadingArticle";
import { ReadingQuestionDeck } from "../../components/readingQuestions/ReadingQuestionDeck";
import { ALL_UNITS, EmptyNotice, EnglishStudyFrame, focusRing, UnitChooser } from "../../components/englishStudy/EnglishStudyFrame";
import { useActivityTitle } from "../../context/ActivityContext";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { ENGLISH_PRACTICE_READINGS } from "../../data/englishReadings";
import { creditLineOf, glossaryWordOf, originOf, passageWordCount, readingPassagesOf } from "../../lib/englishReading";
import type { PassageOrigin, ReadingPassage } from "../../lib/englishReading";
import type { ReadingResult } from "../../lib/readingQuestions";
import { useEnglishStudyScope } from "./useEnglishStudyScope";

// English reading practice (/english/reading): real texts adapted to the level (with their credit), texts written for
// the course, and the articles of topic-track lessons, all open from the start. A passage is read with its words explained, then its
// questions are answered; a finished passage counts toward the daily streak.

const PASSAGE_PARAM = "passage";
const ORIGIN_LOOK: Readonly<Record<PassageOrigin, string>> = {
  real: "bg-amber-100 text-amber-900", written: "bg-gray-100 text-gray-700", lesson: "bg-emerald-50 text-emerald-800",
};
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 ${focusRing}`;

export default function EnglishReadingPage() {
  useActivityTitle("English reading");
  const { level, units, unitId, lessons, chooseUnit } = useEnglishStudyScope();
  const { text: { reading: text } } = useStudyMessages();
  const [params, setParams] = useSearchParams();
  const passages = useMemo(() => {
    const isInScope = (id: string) => unitId === ALL_UNITS ? units.some(unit => unit.id === id) : id === unitId;
    return readingPassagesOf({ practiceReadings: ENGLISH_PRACTICE_READINGS.filter(reading => isInScope(reading.unitId)), lessons });
  }, [lessons, units, unitId]);
  const shown = passages.find(passage => passage.id === params.get(PASSAGE_PARAM));
  const open = (id: string | null) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (id) next.set(PASSAGE_PARAM, id); else next.delete(PASSAGE_PARAM);
    return next;
  });

  return <EnglishStudyFrame title="Reading" titleVi="Đọc hiểu" level={level}
    intro={text.intro}
    controls={<UnitChooser units={units} value={unitId} onChange={chooseUnit} />}>
    {!passages.length && <EmptyNotice>{text.empty({ isWholeLevel: unitId === ALL_UNITS, level })}</EmptyNotice>}
    {passages.length > 0 && (shown
      ? <PassageReader key={shown.id} passage={shown} onBack={() => open(null)} />
      : <PassageList passages={passages} onOpen={open} />)}
  </EnglishStudyFrame>;
}

function PassageList({ passages, onOpen }: { passages: readonly ReadingPassage[]; onOpen: (id: string) => void }) {
  const { text: { reading: text } } = useStudyMessages();
  return <ul aria-label={text.list} className="grid max-h-[calc(100dvh-17rem)] gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{passages.map(passage => {
    const origin = originOf(passage);
    return <li key={passage.id}><button type="button" onClick={() => onOpen(passage.id)}
      className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-left hover:border-emerald-400 ${focusRing}`}>
      <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold"><span className={`rounded-full px-2 py-0.5 ${ORIGIN_LOOK[origin]}`}>{text.origins[origin]}</span><span className="uppercase text-gray-500">{text.kinds[passage.kind]}</span></span>
      <span lang="en-GB" className="font-black">{passage.title}</span>
      <span className="text-xs text-gray-500">{passage.credit ? `${passage.credit.publisher} · ` : passage.lesson ? <><span lang="en-GB">{passage.lesson.title}</span> · </> : ""}{text.size(passageWordCount(passage), passage.questions.length)}</span>
    </button></li>;
  })}</ul>;
}

type ReaderView = "read" | "questions";

/** One passage: the text (with its credit) beside the word panel and the questions; on a phone, one at a time. */
function PassageReader({ passage, onBack }: { passage: ReadingPassage; onBack: () => void }) {
  const { text: { reading: text } } = useStudyMessages();
  const [chosenTerm, setChosenTerm] = useState<string | null>(null);
  const [results, setResults] = useState<Record<number, ReadingResult>>({});
  const [view, setView] = useState<ReaderView>("read");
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
  const tab = (key: ReaderView) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${focusRing} ${view === key ? "bg-white shadow-sm" : "text-gray-600"}`;

  return <div>
    <div className="mb-2 flex items-center justify-between gap-2">
      <button type="button" onClick={onBack} className={`rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-bold hover:border-emerald-400 ${focusRing}`}>{text.allPassages}</button>
      <div role="tablist" aria-label={text.views} className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">
        <button type="button" role="tab" aria-selected={view === "read"} onClick={() => setView("read")} className={tab("read")}>{text.read}</button>
        <button type="button" role="tab" aria-selected={view === "questions"} onClick={() => setView("questions")} className={tab("questions")}>{text.questionsTab(answered, total)}</button>
      </div>
    </div>
    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
      <div className={view === "read" ? "" : "hidden lg:block"}>
        <ReadingArticle reading={passage} chosenTerm={chosenTerm} onChoose={setChosenTerm} footer={<PassageCredit passage={passage} />}
          className="max-h-[calc(100dvh-31rem)] sm:max-h-[calc(100dvh-24rem)] lg:max-h-[calc(100dvh-19.5rem)]" />
        <div className="mt-2 lg:hidden"><ChosenWordPanel word={glossaryWordOf(passage.glossary, chosenTerm)} /></div>
      </div>
      {/* Capped at the article's height so a tall question (a long order or evidence list) scrolls inside the card. */}
      <aside className={`flex-col gap-3 max-h-[calc(100dvh-26rem)] sm:max-h-[calc(100dvh-20rem)] lg:max-h-[calc(100dvh-19.5rem)] ${view === "questions" ? "flex" : "hidden lg:flex"}`}>
        <div className="hidden lg:block"><ChosenWordPanel word={glossaryWordOf(passage.glossary, chosenTerm)} /></div>
        <section aria-label={text.questions} className="min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3">
          <ReadingQuestionDeck questions={passage.questions} paragraphs={passage.paragraphs} results={results} onAnswer={answer} />
          {isFinished && <p role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm">
            <span>{text.youGot} <strong className="text-emerald-800">{correct} / {total}</strong>. {text.finishedNote}</span>
            <button type="button" onClick={onBack} className={primary}>{text.another}</button>
          </p>}
        </section>
        <SummaryDetails summaryVi={passage.summaryVi} />
      </aside>
    </div>
  </div>;
}

/** Where the passage comes from: a real text's source and licence, the lesson it belongs to, or the course. */
function PassageCredit({ passage }: { passage: ReadingPassage }) {
  const { text: { reading: text } } = useStudyMessages();
  const link = `font-semibold text-emerald-700 underline ${focusRing}`;
  const footer = "mt-4 border-t border-gray-200 pt-2 text-xs text-gray-500";
  if (passage.lesson) return <p className={footer}>{text.fromLesson} <Link to={`/lessons/english/${passage.lesson.slug}`} lang="en-GB" className={link}>{passage.lesson.title}</Link>.</p>;
  if (!passage.credit) return <p className={footer}>{text.writtenForCourse}</p>;
  const { isAdapted, licenceName, licenceUrl, notice } = creditLineOf(passage.credit);
  return <footer className={footer}>
    <p>{isAdapted ? text.credit.adapted : text.credit.original} <a href={passage.credit.url} target="_blank" rel="noreferrer" lang="en-GB" className={link}>“{passage.credit.title}”</a>{passage.credit.author ? text.credit.by(passage.credit.author) : ""}, {passage.credit.publisher}{licenceUrl
      ? <> (<a href={licenceUrl} target="_blank" rel="noreferrer" className={link}>{licenceName}</a>)</> : ` (${licenceName})`}.</p>
    {notice && <p lang="en-GB" className="mt-0.5">{notice}</p>}
  </footer>;
}
