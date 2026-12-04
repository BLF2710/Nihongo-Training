import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { PracticeListening } from "../../../../shared/course/english/schema.ts";
import { readingSegments } from "../../../../shared/course/english/readingText.ts";
import { recordPractice } from "../../api/activity";
import { ChosenWordPanel, SummaryDetails } from "../../components/englishLesson/ReadingArticle";
import { BackLineIcon, ForwardLineIcon, PauseIcon, PlayIcon } from "../../components/englishListening/PlayerIcons";
import { ScriptTimeline } from "../../components/englishListening/ScriptTimeline";
import { ReadingQuestionDeck } from "../../components/englishReading/ReadingQuestionDeck";
import { ALL_UNITS, EmptyNotice, EnglishStudyFrame, focusRing, UnitChooser } from "../../components/englishStudy/EnglishStudyFrame";
import { SkillSwitch } from "../../components/englishStudy/SkillSwitch";
import { useActivityTitle } from "../../context/ActivityContext";
import { ENGLISH_PRACTICE_LISTENING } from "../../data/englishListening";
import { glossaryWordOf } from "../../lib/englishReading";
import type { ReadingResult } from "../../lib/englishReadingQuestions";
import { castSpeakers } from "../../lib/englishVoices";
import type { VoiceOption } from "../../lib/englishVoices";
import { LEARNER_RATE, SLOWER_RATE, supportsEnglishSpeech, watchEnglishVoices } from "../../services/englishSpeech";
import { useEnglishStudyScope } from "./useEnglishStudyScope";
import { useScriptPlayer } from "./useScriptPlayer";

// English listening comprehension (/english/listen-and-answer): conversations and messages written for the course, read
// aloud line by line in a browser voice per speaker, with exam-style questions. The words stay hidden until every
// question is answered; then the transcript and its words are shown. All open from the start, like reading; a finished
// script counts toward the daily streak.

const SCRIPT_PARAM = "script";
const primary = `rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50 ${focusRing}`;
const skipButton = `flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-emerald-800 hover:border-emerald-400 disabled:opacity-40 ${focusRing}`;
const playButton = "flex min-w-32 items-center justify-center gap-2";

export default function EnglishListenAnswerPage() {
  useActivityTitle("English listening");
  const { level, units, unitId, chooseUnit } = useEnglishStudyScope();
  const [params, setParams] = useSearchParams();
  const scripts = useMemo(() => ENGLISH_PRACTICE_LISTENING.filter(script => unitId === ALL_UNITS ? units.some(unit => unit.id === script.unitId) : script.unitId === unitId), [units, unitId]);
  const shown = scripts.find(script => script.id === params.get(SCRIPT_PARAM));
  const open = (id: string | null) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (id) next.set(SCRIPT_PARAM, id); else next.delete(SCRIPT_PARAM);
    return next;
  });

  return <EnglishStudyFrame title="Listen & answer" titleVi="Nghe hiểu" level={level}
    intro="Hear a conversation or a message, then answer questions on it, as in an exam. The words show once you've answered."
    controls={<div className="flex flex-wrap items-end gap-3"><SkillSwitch current="/english/listen-and-answer" /><UnitChooser units={units} value={unitId} onChange={chooseUnit} /></div>}>
    {!supportsEnglishSpeech() && <p role="alert" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">This browser can't read English aloud, so listening practice won't work here. Try Chrome or Edge.</p>}
    {!scripts.length && <EmptyNotice>There are no listening scripts {unitId === ALL_UNITS ? "at this level" : "in this unit"} yet.</EmptyNotice>}
    {scripts.length > 0 && (shown
      ? <ScriptPractice key={shown.id} script={shown} onBack={() => open(null)} />
      : <ScriptList scripts={scripts} onOpen={open} />)}
  </EnglishStudyFrame>;
}

function ScriptList({ scripts, onOpen }: { scripts: readonly PracticeListening[]; onOpen: (id: string) => void }) {
  return <ul aria-label="Listening scripts" className="grid max-h-[calc(100dvh-17rem)] gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{scripts.map(script =>
    <li key={script.id}><button type="button" onClick={() => onOpen(script.id)}
      className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border border-gray-200 bg-white p-3 text-left hover:border-emerald-400 ${focusRing}`}>
      <span className="text-xs font-bold uppercase text-emerald-700">🎧 {script.kind}</span>
      <span lang="en-GB" className="font-black">{script.title}</span>
      <span className="text-xs text-gray-500">{script.speakers.length === 1 ? "1 speaker" : `${script.speakers.length} speakers`} · {script.lines.length} lines · {script.questions.length} questions</span>
    </button></li>)}
  </ul>;
}

type PracticeView = "listen" | "questions";

/** One script: the player (then the transcript) beside the questions; on a phone, one at a time. */
function ScriptPractice({ script, onBack }: { script: PracticeListening; onBack: () => void }) {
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
  const player = useScriptPlayer({ lines: script.lines, casting, rate: isSlower ? SLOWER_RATE : LEARNER_RATE });
  const speed = { isSlower, onSlower: setIsSlower };
  const tab = (key: PracticeView) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold ${focusRing} ${view === key ? "bg-white shadow-sm" : "text-gray-600"}`;

  return <div>
    <div className="mb-2 flex items-center justify-between gap-2">
      <button type="button" onClick={onBack} className={`rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm font-bold hover:border-emerald-400 ${focusRing}`}>← All scripts</button>
      <div role="tablist" aria-label="Listen or answer" className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">
        <button type="button" role="tab" aria-selected={view === "listen"} onClick={() => setView("listen")} className={tab("listen")}>Listen</button>
        <button type="button" role="tab" aria-selected={view === "questions"} onClick={() => setView("questions")} className={tab("questions")}>Questions {answered}/{total}</button>
      </div>
    </div>
    <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-5">
      {/* Once answered, the player shrinks and the transcript takes the rest of the column. */}
      <div className={`flex-col gap-3 lg:max-h-[calc(100dvh-23.5rem)] ${view === "listen" ? "flex" : "hidden lg:flex"}`}>
        {isFinished
          ? <CompactPlayer script={script} player={player} speed={speed} />
          : <ScriptPlayer script={script} player={player} speed={speed} />}
        {isFinished && <>
          <Transcript script={script} readingLine={player.isPlaying ? player.lineIndex : null} chosenTerm={chosenTerm} onChoose={setChosenTerm} />
          <div className="lg:hidden"><ChosenWordPanel word={chosenWord} /></div>
        </>}
      </div>
      <aside className={`flex-col gap-3 max-h-[calc(100dvh-26rem)] sm:max-h-[calc(100dvh-20rem)] lg:max-h-[calc(100dvh-23.5rem)] ${view === "questions" ? "flex" : "hidden lg:flex"}`}>
        {isFinished && <div className="hidden lg:block"><ChosenWordPanel word={chosenWord} /></div>}
        <section aria-label="Questions" className="min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3">
          <ReadingQuestionDeck questions={script.questions} paragraphs={lineTexts} results={results} onAnswer={answer} />
          {isFinished && <p role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm">
            <span>You got <strong className="text-emerald-800">{correct} / {total}</strong>. Read the words to check what you heard.</span>
            <button type="button" onClick={onBack} className={primary}>Listen to another →</button>
          </p>}
        </section>
        {isFinished && <SummaryDetails summaryVi={script.summaryVi} />}
      </aside>
    </div>
  </div>;
}

/** The browser's voices, kept up to date: Chrome lists them only after the page has loaded. */
function useBrowserVoices(): readonly VoiceOption[] {
  const [voices, setVoices] = useState<readonly VoiceOption[]>([]);
  useEffect(() => watchEnglishVoices(setVoices), []);
  return voices;
}

type Player = ReturnType<typeof useScriptPlayer>;
type Speed = { isSlower: boolean; onSlower: (isSlower: boolean) => void };
type PlayerProps = { script: PracticeListening; player: Player; speed: Speed };

/** Back a line, play or pause, forward a line, and the slower speed. */
function PlayerControls({ player, speed }: Omit<PlayerProps, "script">) {
  const { lineIndex, isPlaying, isAtEnd, play, pause, skip } = player;
  const canSpeak = supportsEnglishSpeech();
  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" onClick={() => skip(-1)} disabled={!canSpeak || lineIndex === 0} aria-label="Back a line" title="Back a line" className={skipButton}><BackLineIcon /></button>
    {isPlaying
      ? <button type="button" onClick={pause} className={`${primary} ${playButton}`}><PauseIcon /> Pause</button>
      : <button type="button" onClick={play} disabled={!canSpeak} className={`${primary} ${playButton}`}><PlayIcon /> {isAtEnd ? "Play again" : "Play"}</button>}
    <button type="button" onClick={() => skip(1)} disabled={!canSpeak || isAtEnd} aria-label="Forward a line" title="Forward a line" className={skipButton}><ForwardLineIcon /></button>
    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
      <input type="checkbox" checked={speed.isSlower} onChange={event => speed.onSlower(event.target.checked)} className="h-4 w-4 accent-emerald-600" /> Slower
    </label>
  </div>;
}

/** Plays the script with the words hidden: who is speaking, how far through it is, and a slower speed. */
function ScriptPlayer({ script, player, speed }: PlayerProps) {
  const { lineIndex, isPlaying } = player;
  const speaking = isPlaying ? script.lines[lineIndex]?.speaker : undefined;

  return <section aria-labelledby="script-title" className="rounded-2xl border border-gray-200 bg-white p-3 sm:p-4">
    <p className="text-xs font-bold uppercase text-emerald-700">🎧 {script.kind}</p>
    <h2 id="script-title" lang="en-GB" className="text-lg font-black">{script.title}</h2>
    <p lang="en-GB" className="mt-1 text-gray-700">{script.setting}</p>
    <ul aria-label="Speakers" className="mt-2 flex flex-wrap gap-2">{script.speakers.map(speaker =>
      <li key={speaker.name} className={`rounded-full border px-3 py-1 text-sm font-bold transition-colors ${speaking === speaker.name ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-gray-50 text-gray-700"}`}>
        {speaker.voice === "female" ? "👩" : "👨"} {speaker.name}{speaking === speaker.name && <span className="sr-only"> (speaking)</span>}
      </li>)}
    </ul>
    <div className="mt-2"><ScriptTimeline lines={script.lines} lineIndex={lineIndex} isPlaying={isPlaying} onSeek={player.seek} /></div>
    <div className="mt-1"><PlayerControls player={player} speed={speed} /></div>
    <p className="mt-2 text-xs text-gray-500">Listen as many times as you like. The words appear once every question is answered.</p>
  </section>;
}

/** The player once the questions are answered: the bar and one row of controls, so the transcript (which shows who
 *  speaks) has the room. */
function CompactPlayer({ script, player, speed }: PlayerProps) {
  return <section aria-labelledby="script-title" className="rounded-2xl border border-gray-200 bg-white px-3 py-2">
    <ScriptTimeline lines={script.lines} lineIndex={player.lineIndex} isPlaying={player.isPlaying} onSeek={player.seek} />
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="script-title" lang="en-GB" className="font-black">{script.title}</h2>
      <PlayerControls player={player} speed={speed} />
    </div>
  </section>;
}

type TranscriptProps = { script: PracticeListening; readingLine: number | null; chosenTerm: string | null; onChoose: (term: string) => void };

/** The words of the script, shown after the questions, with the line being read aloud highlighted; a marked word is a
 *  button that chooses it. */
function Transcript({ script, readingLine, chosenTerm, onChoose }: TranscriptProps) {
  return <section aria-label="Transcript" className="max-h-[calc(100dvh-44rem)] min-h-0 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 lg:max-h-none lg:flex-1">
      <h3 className="text-xs font-bold uppercase text-emerald-700">Transcript</h3>
      <dl className="mt-1 space-y-1.5">{script.lines.map((line, index) => <div key={index} aria-current={readingLine === index ? "true" : undefined} className={`grid grid-cols-[4.5rem_1fr] gap-2 rounded-lg px-1 sm:grid-cols-[5.5rem_1fr] ${readingLine === index ? "bg-emerald-50" : ""}`}>
        <dt className="font-bold text-gray-700">{line.speaker}</dt>
        <dd lang="en-GB" className="leading-relaxed text-gray-800">{readingSegments(line.text).map((segment, at) => segment.term
          ? <button key={at} type="button" aria-pressed={chosenTerm === segment.term} onClick={() => onChoose(segment.term ?? "")}
            className={`rounded px-0.5 font-semibold underline decoration-emerald-500 decoration-2 underline-offset-2 ${focusRing} ${chosenTerm === segment.term ? "bg-emerald-100" : "hover:bg-emerald-50"}`}>{segment.text}</button>
          : <span key={at}>{segment.text}</span>)}</dd>
      </div>)}</dl>
  </section>;
}
