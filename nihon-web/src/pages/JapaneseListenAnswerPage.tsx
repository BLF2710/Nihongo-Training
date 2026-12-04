import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { recordPractice } from "../api/activity";
import { GuideNote } from "../components/cast/GuideNote";
import LevelSwitch from "../components/LevelSwitch";
import { CompactPlayer, ScriptPlayer } from "../components/listening/ScriptPlayer";
import { useBrowserVoices } from "../components/listening/useBrowserVoices";
import { useScriptPlayer } from "../components/listening/useScriptPlayer";
import type { ScriptSpeech } from "../components/listening/useScriptPlayer";
import Navbar from "../components/Navbar";
import { japaneseReadingLanguage } from "../components/readingQuestions/japaneseReadingLanguage";
import { ReadingQuestionDeck } from "../components/readingQuestions/ReadingQuestionDeck";
import RubyText from "../components/RubyText";
import { IslandBoard } from "../components/theme/IslandBoard";
import { JAPANESE_PRACTICE_LISTENING } from "../data/japaneseListening";
import type { JapaneseListening } from "../data/japaneseListening";
import { inLevel, useShownLevel } from "../lib/courseLevel";
import { japaneseLineWeightsOf } from "../lib/japaneseListening";
import { castJapaneseSpeakers, japaneseVoicesOf } from "../lib/japaneseVoices";
import { ReadingLanguageContext } from "../lib/readingLanguage";
import type { ReadingResult } from "../lib/readingQuestions";
import { JAPANESE_LISTENING_RATE, JAPANESE_SLOWER_RATE, speakJapaneseAs, stopJapaneseSpeech, supportsJapaneseSpeech } from "../services/japaneseSpeech";

// Japanese listening comprehension (/listen-and-answer): conversations, announcements and talks written for each unit,
// read aloud line by line in a Japanese browser voice per speaker, with exam-style questions. The words stay hidden
// until every question is answered; then the transcript (with furigana and English) is shown. Every script of the
// level is open, like reading; a finished script counts toward the daily streak.

const SCRIPT_PARAM = "script";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const toggle = (isOn: boolean) => `rounded-xl border px-3 py-1.5 text-sm font-bold ${focus} ${isOn ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-white"}`;
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 ${focus}`;
const JAPANESE_SPEECH: ScriptSpeech = { speakLine: speakJapaneseAs, stop: stopJapaneseSpeech };

export default function JapaneseListenAnswerPage() {
  const [params, setParams] = useSearchParams();
  const shown = JAPANESE_PRACTICE_LISTENING.find(script => script.id === params.get(SCRIPT_PARAM));
  const level = useShownLevel(shown?.unitId);
  const scripts = useMemo(() => JAPANESE_PRACTICE_LISTENING.filter(script => inLevel(level)({ id: script.unitId })), [level]);
  const open = (id: string | null) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (id) next.set(SCRIPT_PARAM, id); else next.delete(SCRIPT_PARAM);
    return next;
  });

  return <div className="min-h-screen bg-gray-50 text-gray-900"><Navbar island={shown ? undefined : "practice"} /><main className="mx-auto w-full max-w-6xl px-4 py-3 sm:px-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-2xl font-black">Listen & answer <span lang="ja" className="text-base font-semibold text-gray-500">ちょうかい</span></h1>
        {!shown && <p className="text-sm text-gray-600">Hear a conversation or an announcement from a unit of {level}, then answer questions on it. The words show once you've answered.</p>}</div>
      {!shown && <div className="flex flex-wrap items-center gap-2"><Link to="/listening" className={`text-sm font-bold text-emerald-700 underline ${focus}`}>Short listening drills</Link><LevelSwitch level={level} /></div>}
    </div>
    {!supportsJapaneseSpeech() && <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">This browser can't read Japanese aloud, so listening practice won't work here. Try Chrome or Edge.</p>}
    {!scripts.length && <GuideNote character="tama" className="mt-4"><p className="text-gray-600">{level} has no listening scripts yet. They arrive with its units.</p></GuideNote>}
    {scripts.length > 0 && (shown
      ? <ScriptPractice key={shown.id} script={shown} onBack={() => open(null)} />
      : <ScriptList scripts={scripts} onOpen={open} />)}
  </main></div>;
}

function ScriptList({ scripts, onOpen }: { scripts: readonly JapaneseListening[]; onOpen: (id: string) => void }) {
  return <IslandBoard island="practice" className="mt-3"><ul aria-label="Listening scripts" className="grid max-h-[calc(100dvh-30rem)] gap-2 overflow-y-auto p-1 sm:grid-cols-2 lg:max-h-[calc(100dvh-15rem)] lg:grid-cols-3">{scripts.map(script =>
    <li key={script.id}><button type="button" onClick={() => onOpen(script.id)}
      className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-left hover:border-emerald-400 ${focus}`}>
      <span className="text-xs font-bold uppercase text-emerald-700">🎧 Unit {script.unitId.split("-").pop()} · {script.kind}</span>
      <span className="font-black">{script.title}</span>
      <span className="text-xs text-gray-500">{script.speakers.length === 1 ? "1 speaker" : `${script.speakers.length} speakers`} · {script.lines.length} lines · {script.questions.length} questions</span>
    </button></li>)}
  </ul></IslandBoard>;
}

type PracticeView = "listen" | "questions";

/** One script: the player (then the transcript) beside the questions; on a phone, one at a time. */
function ScriptPractice({ script, onBack }: { script: JapaneseListening; onBack: () => void }) {
  const [results, setResults] = useState<Record<number, ReadingResult>>({});
  const [view, setView] = useState<PracticeView>("listen");
  const [showReadings, setShowReadings] = useState(true);
  const language = useMemo(() => japaneseReadingLanguage(showReadings), [showReadings]);
  const answered = Object.keys(results).length, total = script.questions.length;
  const correct = Object.values(results).filter(result => result.isCorrect).length;
  const isFinished = answered === total;
  const isReported = useRef(false);
  useEffect(() => {
    if (!isFinished || isReported.current) return;
    isReported.current = true;
    recordPractice("listening", script.unitId, total, correct);
  }, [isFinished, script.unitId, total, correct]);
  // Each question is answered once: its first answer counts.
  const answer = (index: number, result: ReadingResult) => setResults(previous => index in previous ? previous : { ...previous, [index]: result });
  const lineTexts = useMemo(() => script.lines.map(line => line.text), [script.lines]);
  const voices = useBrowserVoices();
  const casting = useMemo(() => castJapaneseSpeakers(script.speakers, voices), [script.speakers, voices]);
  const hasNoJapaneseVoice = voices.length > 0 && !japaneseVoicesOf(voices).length;
  const [isSlower, setIsSlower] = useState(false);
  const player = useScriptPlayer({ lines: script.lines, casting, rate: isSlower ? JAPANESE_SLOWER_RATE : JAPANESE_LISTENING_RATE, speech: JAPANESE_SPEECH });
  const weights = useMemo(() => japaneseLineWeightsOf(script.lines), [script.lines]);
  const noVoiceHint = <p role="alert" className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">No Japanese voice is installed in this browser, so the lines may be read wrongly. Edge and Chrome have one built in.</p>;
  const playerProps = { script, weights, player, speed: { isSlower, onSlower: setIsSlower }, canSpeak: supportsJapaneseSpeech(), textLang: "en", hint: hasNoJapaneseVoice ? noVoiceHint : undefined };
  const tab = (key: PracticeView) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${focus} ${view === key ? "bg-white shadow-sm" : "text-gray-600"}`;

  return <ReadingLanguageContext value={language}><div className="mt-3">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} className={`rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-bold hover:border-emerald-400 ${focus}`}>← All scripts</button>
        <button type="button" aria-pressed={showReadings} onClick={() => setShowReadings(value => !value)} className={toggle(showReadings)}>Furigana</button>
      </div>
      <div role="tablist" aria-label="Listen or answer" className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">
        <button type="button" role="tab" aria-selected={view === "listen"} onClick={() => setView("listen")} className={tab("listen")}>Listen</button>
        <button type="button" role="tab" aria-selected={view === "questions"} onClick={() => setView("questions")} className={tab("questions")}>Questions {answered}/{total}</button>
      </div>
    </div>
    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
      {/* Once answered, the player shrinks and the transcript takes the rest of the column. */}
      <div className={`flex-col gap-3 lg:max-h-[calc(100dvh-15.5rem)] ${view === "listen" ? "flex" : "hidden lg:flex"}`}>
        {isFinished ? <CompactPlayer {...playerProps} /> : <ScriptPlayer {...playerProps} />}
        {isFinished && <Transcript script={script} readingLine={player.isPlaying ? player.lineIndex : null} showReadings={showReadings} />}
      </div>
      <section aria-label="Questions" className={`min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 max-h-[calc(100dvh-17rem)] lg:max-h-[calc(100dvh-15.5rem)] ${view === "questions" ? "" : "hidden lg:block"}`}>
        <ReadingQuestionDeck questions={script.questions} paragraphs={lineTexts} results={results} onAnswer={answer} />
        {isFinished && <div role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm">
          <p className="flex flex-wrap items-center justify-between gap-2"><span>You got <strong className="text-emerald-800">{correct} / {total}</strong>. Read the words to check what you heard.</span>
            <button type="button" onClick={onBack} className={primary}>Listen to another →</button></p>
          <p className="mt-2 text-gray-700"><strong>In short:</strong> {script.summary}</p>
        </div>}
      </section>
    </div>
  </div></ReadingLanguageContext>;
}

type TranscriptProps = { script: JapaneseListening; readingLine: number | null; showReadings: boolean };

/** The words of the script, shown after the questions, with the line being read aloud highlighted and each line's
 *  English a switch away. */
function Transcript({ script, readingLine, showReadings }: TranscriptProps) {
  const [showEnglish, setShowEnglish] = useState(false);
  return <section aria-label="Transcript" className="max-h-[calc(100dvh-31rem)] min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 lg:max-h-none lg:flex-1">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-xs font-bold uppercase text-emerald-700">Transcript</h3>
      <button type="button" aria-pressed={showEnglish} onClick={() => setShowEnglish(value => !value)} className={toggle(showEnglish)}>English</button>
    </div>
    <dl className="mt-1 space-y-1.5">{script.lines.map((line, index) => <div key={index} aria-current={readingLine === index ? "true" : undefined} className={`grid grid-cols-[4.5rem_1fr] gap-2 rounded-lg px-1 sm:grid-cols-[5.5rem_1fr] ${readingLine === index ? "bg-emerald-50" : ""}`}>
      <dt className="pt-1 font-bold text-gray-700">{line.speaker}</dt>
      <dd><span lang="ja" className="text-lg leading-loose text-gray-900"><RubyText text={line.text} showReadings={showReadings} /></span>
        {showEnglish && <span lang="en" className="block text-sm text-gray-600">{line.en}</span>}</dd>
    </div>)}</dl>
  </section>;
}
