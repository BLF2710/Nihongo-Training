import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { PracticeListening } from "../../../../shared/course/english/schema.ts";
import { plainReadingText, readingSegments } from "../../../../shared/course/english/readingText.ts";
import { recordPractice } from "../../api/activity";
import { ChosenWordPanel, SummaryDetails } from "../../components/englishLesson/ReadingArticle";
import { CompactPlayer, ScriptPlayer } from "../../components/listening/ScriptPlayer";
import { useBrowserVoices } from "../../components/listening/useBrowserVoices";
import { useScriptPlayer } from "../../components/listening/useScriptPlayer";
import type { ScriptSpeech } from "../../components/listening/useScriptPlayer";
import { ReadingQuestionDeck } from "../../components/readingQuestions/ReadingQuestionDeck";
import { ALL_UNITS, EmptyNotice, EnglishStudyFrame, focusRing, UnitChooser } from "../../components/englishStudy/EnglishStudyFrame";
import { SkillSwitch } from "../../components/englishStudy/SkillSwitch";
import { useActivityTitle } from "../../context/ActivityContext";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { ENGLISH_PRACTICE_LISTENING } from "../../data/englishListening";
import { glossaryWordOf } from "../../lib/englishReading";
import type { ReadingResult } from "../../lib/readingQuestions";
import { castSpeakers } from "../../lib/englishVoices";
import { lineWeightsOf } from "../../lib/listeningTimeline";
import { LEARNER_RATE, SLOWER_RATE, speakEnglishAs, stopEnglishSpeech, supportsEnglishSpeech } from "../../services/englishSpeech";
import { useEnglishStudyScope } from "./useEnglishStudyScope";

// English listening comprehension (/english/listen-and-answer): conversations and messages written for the course, read
// aloud line by line in a browser voice per speaker, with exam-style questions. The words stay hidden until every
// question is answered; then the transcript and its words are shown. All open from the start, like reading; a finished
// script counts toward the daily streak.

const SCRIPT_PARAM = "script";
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50 ${focusRing}`;
/** Lines are read without the glossary marks. */
const ENGLISH_SPEECH: ScriptSpeech = { speakLine: (text, voice, onEnd, onError) => speakEnglishAs(plainReadingText(text), voice, onEnd, onError), stop: stopEnglishSpeech };

export default function EnglishListenAnswerPage() {
  useActivityTitle("English listening");
  const { level, units, unitId, chooseUnit } = useEnglishStudyScope();
  const { text: { listenAnswer: text } } = useStudyMessages();
  const [params, setParams] = useSearchParams();
  const scripts = useMemo(() => ENGLISH_PRACTICE_LISTENING.filter(script => unitId === ALL_UNITS ? units.some(unit => unit.id === script.unitId) : script.unitId === unitId), [units, unitId]);
  const shown = scripts.find(script => script.id === params.get(SCRIPT_PARAM));
  const open = (id: string | null) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (id) next.set(SCRIPT_PARAM, id); else next.delete(SCRIPT_PARAM);
    return next;
  });

  return <EnglishStudyFrame title="Listen & answer" titleVi="Nghe hiểu" level={level}
    intro={text.intro}
    controls={<div className="flex flex-wrap items-end gap-3"><SkillSwitch current="/english/listen-and-answer" /><UnitChooser units={units} value={unitId} onChange={chooseUnit} /></div>}>
    {!supportsEnglishSpeech() && <p role="alert" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{text.cannotSpeak}</p>}
    {!scripts.length && <EmptyNotice>{text.empty({ isWholeLevel: unitId === ALL_UNITS, level })}</EmptyNotice>}
    {scripts.length > 0 && (shown
      ? <ScriptPractice key={shown.id} script={shown} onBack={() => open(null)} />
      : <ScriptList scripts={scripts} onOpen={open} />)}
  </EnglishStudyFrame>;
}

function ScriptList({ scripts, onOpen }: { scripts: readonly PracticeListening[]; onOpen: (id: string) => void }) {
  const { text: { listenAnswer: text, player } } = useStudyMessages();
  return <ul aria-label={text.list} className="grid max-h-[calc(100dvh-17rem)] gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{scripts.map(script =>
    <li key={script.id}><button type="button" onClick={() => onOpen(script.id)}
      className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-left hover:border-emerald-400 ${focusRing}`}>
      <span className="text-xs font-bold uppercase text-emerald-700">🎧 {player.kinds[script.kind]}</span>
      <span lang="en-GB" className="font-black">{script.title}</span>
      <span className="text-xs text-gray-500">{text.size(script.speakers.length, script.lines.length, script.questions.length)}</span>
    </button></li>)}
  </ul>;
}

type PracticeView = "listen" | "questions";

/** One script: the player (then the transcript) beside the questions; on a phone, one at a time. */
function ScriptPractice({ script, onBack }: { script: PracticeListening; onBack: () => void }) {
  const { text: { listenAnswer: text } } = useStudyMessages();
  const [results, setResults] = useState<Record<number, ReadingResult>>({});
  const [view, setView] = useState<PracticeView>("listen");
  const [chosenTerm, setChosenTerm] = useState<string | null>(null);
  const chosenWord = glossaryWordOf(script.glossary, chosenTerm);
  const answered = Object.keys(results).length, total = script.questions.length;
  const correct = Object.values(results).filter(result => result.isCorrect).length;
  const isFinished = answered === total;
  const isReported = useRef(false);
  useEffect(() => {
    if (!isFinished || isReported.current) return;
    isReported.current = true;
    recordPractice("listening", script.unitId, total, correct);
  }, [isFinished, script.unitId, total, correct]);
  const answer = (index: number, result: ReadingResult) => setResults(previous => index in previous ? previous : { ...previous, [index]: result });
  const lineTexts = useMemo(() => script.lines.map(line => line.text), [script.lines]);
  const voices = useBrowserVoices();
  const casting = useMemo(() => castSpeakers(script.speakers, voices), [script.speakers, voices]);
  const [isSlower, setIsSlower] = useState(false);
  const player = useScriptPlayer({ lines: script.lines, casting, rate: isSlower ? SLOWER_RATE : LEARNER_RATE, speech: ENGLISH_SPEECH });
  const weights = useMemo(() => lineWeightsOf(script.lines), [script.lines]);
  const playerProps = { script, weights, player, speed: { isSlower, onSlower: setIsSlower }, canSpeak: supportsEnglishSpeech(), textLang: "en-GB" };
  const tab = (key: PracticeView) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${focusRing} ${view === key ? "bg-white shadow-sm" : "text-gray-600"}`;

  return <div>
    <div className="mb-2 flex items-center justify-between gap-2">
      <button type="button" onClick={onBack} className={`rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-bold hover:border-emerald-400 ${focusRing}`}>{text.allScripts}</button>
      <div role="tablist" aria-label={text.views} className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">
        <button type="button" role="tab" aria-selected={view === "listen"} onClick={() => setView("listen")} className={tab("listen")}>{text.listen}</button>
        <button type="button" role="tab" aria-selected={view === "questions"} onClick={() => setView("questions")} className={tab("questions")}>{text.questionsTab(answered, total)}</button>
      </div>
    </div>
    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
      {/* Once answered, the player shrinks and the transcript takes the rest of the column. */}
      <div className={`flex-col gap-3 lg:max-h-[calc(100dvh-23.5rem)] ${view === "listen" ? "flex" : "hidden lg:flex"}`}>
        {isFinished
          ? <CompactPlayer {...playerProps} />
          : <ScriptPlayer {...playerProps} />}
        {isFinished && <>
          <Transcript script={script} readingLine={player.isPlaying ? player.lineIndex : null} chosenTerm={chosenTerm} onChoose={setChosenTerm} />
          <div className="lg:hidden"><ChosenWordPanel word={chosenWord} /></div>
        </>}
      </div>
      <aside className={`flex-col gap-3 max-h-[calc(100dvh-26rem)] sm:max-h-[calc(100dvh-20rem)] lg:max-h-[calc(100dvh-23.5rem)] ${view === "questions" ? "flex" : "hidden lg:flex"}`}>
        {isFinished && <div className="hidden lg:block"><ChosenWordPanel word={chosenWord} /></div>}
        <section aria-label={text.questions} className="min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3">
          <ReadingQuestionDeck questions={script.questions} paragraphs={lineTexts} results={results} onAnswer={answer} />
          {isFinished && <p role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm">
            <span>{text.youGot} <strong className="text-emerald-800">{correct} / {total}</strong>. {text.finishedNote}</span>
            <button type="button" onClick={onBack} className={primary}>{text.another}</button>
          </p>}
        </section>
        {isFinished && <SummaryDetails summaryVi={script.summaryVi} />}
      </aside>
    </div>
  </div>;
}

type TranscriptProps = { script: PracticeListening; readingLine: number | null; chosenTerm: string | null; onChoose: (term: string) => void };

/** The words of the script, shown after the questions, with the line being read aloud highlighted; a marked word is a
 *  button that chooses it. */
function Transcript({ script, readingLine, chosenTerm, onChoose }: TranscriptProps) {
  const { text: { listenAnswer: text } } = useStudyMessages();
  return <section aria-label={text.transcript} className="max-h-[calc(100dvh-44rem)] min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 lg:max-h-none lg:flex-1">
      <h3 className="text-xs font-bold uppercase text-emerald-700">{text.transcript}</h3>
      <dl className="mt-1 space-y-1.5">{script.lines.map((line, index) => <div key={index} aria-current={readingLine === index ? "true" : undefined} className={`grid grid-cols-[4.5rem_1fr] gap-2 rounded-lg px-1 sm:grid-cols-[5.5rem_1fr] ${readingLine === index ? "bg-emerald-50" : ""}`}>
        <dt className="font-bold text-gray-700">{line.speaker}</dt>
        <dd lang="en-GB" className="leading-relaxed text-gray-800">{readingSegments(line.text).map((segment, at) => segment.term
          ? <button key={at} type="button" aria-pressed={chosenTerm === segment.term} onClick={() => onChoose(segment.term ?? "")}
            className={`rounded px-0.5 font-semibold underline decoration-emerald-500 decoration-2 underline-offset-2 ${focusRing} ${chosenTerm === segment.term ? "bg-emerald-100" : "hover:bg-emerald-50"}`}>{segment.text}</button>
          : <span key={at}>{segment.text}</span>)}</dd>
      </div>)}</dl>
  </section>;
}
