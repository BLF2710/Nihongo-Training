import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { recordPractice } from "../../api/activity";
import { ChosenWordPanel, ReadingArticle, SummaryDetails } from "../../components/englishLesson/ReadingArticle";
import { ReadingQuestionDeck } from "../../components/englishReading/ReadingQuestionDeck";
import { ALL_UNITS, EmptyNotice, EnglishStudyFrame, focusRing, UnitChooser } from "../../components/englishStudy/EnglishStudyFrame";
import { useActivityTitle } from "../../context/ActivityContext";
import { ENGLISH_PRACTICE_READINGS } from "../../data/englishReadings";
import { creditLineOf, glossaryWordOf, originOf, passageWordCount, readingPassagesOf } from "../../lib/englishReading";
import type { PassageOrigin, ReadingPassage } from "../../lib/englishReading";
import type { ReadingResult } from "../../lib/englishReadingQuestions";
import { useEnglishStudyScope } from "./useEnglishStudyScope";

// English reading practice (/english/reading): real texts adapted to the level (with their credit), texts written for
// the course, and the articles of topic-track lessons, all open from the start. A passage is read with its words explained, then its
// questions are answered; a finished passage counts toward the daily streak.

const PASSAGE_PARAM = "passage";
const ORIGIN_LABEL: Readonly<Record<PassageOrigin, { text: string; look: string }>> = {
  real: { text: "Real text", look: "bg-amber-100 text-amber-900" },
  written: { text: "Written for the course", look: "bg-gray-100 text-gray-700" },
  lesson: { text: "From a lesson", look: "bg-emerald-50 text-emerald-800" },
};
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 ${focusRing}`;

export default function EnglishReadingPage() {
  useActivityTitle("English reading");
  const { level, units, unitId, lessons, chooseUnit } = useEnglishStudyScope();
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
    intro="Real texts from GOV.UK and Wikipedia adapted to your level, texts written for the course, and the articles from lessons."
    controls={<UnitChooser units={units} value={unitId} onChange={chooseUnit} />}>
    {!passages.length && <EmptyNotice>There are no reading passages {unitId === ALL_UNITS ? "at this level" : "in this unit"} yet.</EmptyNotice>}
    {passages.length > 0 && (shown
      ? <PassageReader key={shown.id} passage={shown} onBack={() => open(null)} />
      : <PassageList passages={passages} onOpen={open} />)}
  </EnglishStudyFrame>;
}

function PassageList({ passages, onOpen }: { passages: readonly ReadingPassage[]; onOpen: (id: string) => void }) {
  return <ul aria-label="Reading passages" className="grid max-h-[calc(100dvh-17rem)] gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{passages.map(passage => {
    const origin = ORIGIN_LABEL[originOf(passage)];
    return <li key={passage.id}><button type="button" onClick={() => onOpen(passage.id)}
      className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-left hover:border-emerald-400 ${focusRing}`}>
      <span className="flex flex-wrap items-center gap-1.5 text-xs font-bold"><span className={`rounded-full px-2 py-0.5 ${origin.look}`}>{origin.text}</span><span className="uppercase text-gray-500">{passage.kind}</span></span>
      <span lang="en-GB" className="font-black">{passage.title}</span>
      <span className="text-xs text-gray-500">{passage.credit ? `${passage.credit.publisher} · ` : passage.lesson ? `${passage.lesson.title} · ` : ""}{passageWordCount(passage)} words · {passage.questions.length} questions</span>
    </button></li>;
  })}</ul>;
}

type ReaderView = "read" | "questions";

/** One passage: the text (with its credit) beside the word panel and the questions; on a phone, one at a time. */
function PassageReader({ passage, onBack }: { passage: ReadingPassage; onBack: () => void }) {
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
      <button type="button" onClick={onBack} className={`rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-bold hover:border-emerald-400 ${focusRing}`}>← All passages</button>
      <div role="tablist" aria-label="Read or answer" className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">
        <button type="button" role="tab" aria-selected={view === "read"} onClick={() => setView("read")} className={tab("read")}>Read</button>
        <button type="button" role="tab" aria-selected={view === "questions"} onClick={() => setView("questions")} className={tab("questions")}>Questions {answered}/{total}</button>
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
        <section aria-label="Questions" className="min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3">
          <ReadingQuestionDeck questions={passage.questions} paragraphs={passage.paragraphs} results={results} onAnswer={answer} />
          {isFinished && <p role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm">
            <span>You got <strong className="text-emerald-800">{correct} / {total}</strong>. A finished passage counts toward your streak.</span>
            <button type="button" onClick={onBack} className={primary}>Read another →</button>
          </p>}
        </section>
        <SummaryDetails summaryVi={passage.summaryVi} />
      </aside>
    </div>
  </div>;
}

/** Where the passage comes from: a real text's source and licence, the lesson it belongs to, or the course. */
function PassageCredit({ passage }: { passage: ReadingPassage }) {
  const link = `font-semibold text-emerald-700 underline ${focusRing}`;
  const footer = "mt-4 border-t border-gray-200 pt-2 text-xs text-gray-500";
  if (passage.lesson) return <p className={footer}>From the lesson <Link to={`/lessons/english/${passage.lesson.slug}`} className={link}>{passage.lesson.title}</Link>.</p>;
  if (!passage.credit) return <p className={footer}>Written for this course.</p>;
  const { lead, licenceName, licenceUrl, notice } = creditLineOf(passage.credit);
  return <footer className={footer}>
    <p>{lead} <a href={passage.credit.url} target="_blank" rel="noreferrer" className={link}>“{passage.credit.title}”</a>{passage.credit.author ? ` by ${passage.credit.author}` : ""}, {passage.credit.publisher}{licenceUrl
      ? <> (<a href={licenceUrl} target="_blank" rel="noreferrer" className={link}>{licenceName}</a>)</> : ` (${licenceName})`}.</p>
    {notice && <p className="mt-0.5">{notice}</p>}
  </footer>;
}
