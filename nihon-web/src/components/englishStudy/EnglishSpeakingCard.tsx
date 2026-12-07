import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { matchEnglishSpeech } from "../../lib/englishSpeechMatch";
import type { EnglishSpeechAttempt } from "../../lib/englishSpeechMatch";
import type { EnglishSpeakingExercise } from "../../lib/englishSkillRounds";
import type { EnglishSpeechChecker } from "./useEnglishSpeechChecker";
import { recognizeEnglish, speakEnglish } from "../../services/englishSpeech";
import { AzureSpeechCheck } from "./AzureSpeechCheck";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { focusRing } from "./EnglishStudyFrame";

const button = `rounded-xl border border-gray-200 bg-white px-4 py-2 font-semibold hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

type CardProps = { exercise: EnglishSpeakingExercise; isLast: boolean; checker: EnglishSpeechChecker; onDone: (isCorrect: boolean) => void };

/** Shows English to say aloud and checks the learner's speech against it: scored by the server (Azure) where it can,
 *  otherwise recognised by the browser. With no checker the learner can still hear it and practise, then move on. */
export function EnglishSpeakingCard({ exercise, isLast, checker, onDone }: CardProps) {
  const { text: { speakingCard: text } } = useStudyMessages();
  const [isPassed, setIsPassed] = useState(false);
  const { lead } = exercise;
  const hear = <button className={button} onClick={() => speakEnglish(exercise.target)}>{text.hearIt}</button>;

  return <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
    {lead && <div className="mb-4 rounded-xl bg-gray-50 p-3">
      <p className="text-sm font-semibold text-gray-500">{text.says(lead.speaker)}</p>
      <p lang="en-GB" className="mt-1 text-lg font-semibold">{lead.english}</p>
      <button className={`${button} mt-2 text-sm`} onClick={() => speakEnglish(lead.english)}>{text.hearSpeaker(lead.speaker)}</button>
    </div>}
    <p className="text-sm font-semibold text-emerald-700">{lead && exercise.speaker ? text.answerAs(exercise.speaker) : text.sayAloud}</p>
    <p lang="en-GB" className="mt-1 text-2xl font-black sm:text-3xl">{exercise.target}</p>
    {exercise.vietnamese && <p lang="vi" className="mt-1 text-gray-600">{exercise.vietnamese}</p>}
    {exercise.source && <p className="mt-1 text-sm text-gray-500">{text.from} “<span lang="en-GB">{exercise.source}</span>”</p>}
    {checker === "azure" && <AzureSpeechCheck target={exercise.target} hearButton={hear} onAttempt={setIsPassed} />}
    {checker === "browser" && <BrowserSpeechCheck target={exercise.target} hearButton={hear} onAttempt={setIsPassed} />}
    {checker === "none" && <div className="mt-4">{hear}</div>}
    <div className="mt-4">{isPassed
      ? <button className={button} onClick={() => onDone(true)}>{isLast ? text.seeResults : text.next}</button>
      : <button className={`${button} text-gray-600`} onClick={() => onDone(false)}>{isLast ? text.skipToResults : text.skip}</button>}</div>
  </section>;
}

/** Listens with the browser's speech recognition and compares what it heard with `target`. */
function BrowserSpeechCheck({ target, hearButton, onAttempt }: { target: string; hearButton: ReactNode; onAttempt: (isPassed: boolean) => void }) {
  const { text: { speakingCard: text } } = useStudyMessages();
  const [isListening, setIsListening] = useState(false);
  const [attempt, setAttempt] = useState<EnglishSpeechAttempt | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => { stop.current?.(); window.speechSynthesis?.cancel(); }, []);

  const listen = () => {
    window.speechSynthesis?.cancel();
    setErrorCode(null); setAttempt(null); setIsListening(true);
    stop.current = recognizeEnglish({
      onResult: alternatives => {
        const heard = matchEnglishSpeech(target, alternatives);
        setAttempt(heard);
        onAttempt(heard.matched);
      },
      // The code is kept, not its message, so the message follows the interface language.
      onError: setErrorCode,
      onEnd: () => { stop.current = null; setIsListening(false); },
    });
  };

  return <>
    <div className="mt-4 flex flex-wrap gap-3">{hearButton}<button className={`${button} border-emerald-300 text-emerald-800`} disabled={isListening} onClick={listen}>{isListening ? text.listening : attempt ? text.tryAgain : text.startSpeaking}</button></div>
    {errorCode !== null && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{text.recognitionError(errorCode)}</p>}
    {attempt && <div role="status" className="mt-3 rounded-xl bg-gray-50 p-3">
      <p className={`font-bold ${attempt.matched ? "text-emerald-700" : "text-red-700"}`}>{attempt.matched ? text.wellSaid : text.notQuite}</p>
      <p className="mt-1 text-sm text-gray-700">{text.weHeard} {attempt.heard ? <span lang="en-GB" className="font-semibold">{attempt.heard}</span> : <span className="font-semibold">{text.nothing}</span>}</p>
    </div>}
  </>;
}
