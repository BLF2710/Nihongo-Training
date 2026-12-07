import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { assessEnglishSentence } from "../../api/englishPronunciation";
import type { EnglishPronunciationResult } from "../../api/englishPronunciation";
import { apiErrorMessage } from "../../api/errors";
import { MicrophoneError, startRecording } from "../../lib/wavRecorder";
import type { RecorderSession } from "../../lib/wavRecorder";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { focusRing } from "./EnglishStudyFrame";

const button = `rounded-xl border border-emerald-300 bg-white px-4 py-2 font-semibold text-emerald-800 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
/** A sentence takes a few seconds to read; recording stops on its own after this, well inside the server's limit. */
const MAX_RECORDING_MS = 15_000;

type Step = "idle" | "recording" | "scoring";
/** `hearButton` (the model reading) leads the row of buttons. */
type CheckProps = { target: string; hearButton: ReactNode; onAttempt: (isPassed: boolean) => void };

/** Records the learner reading `target` and has the server score it (Azure pronunciation assessment): accuracy,
 *  fluency, completeness, and the words to work on. */
export function AzureSpeechCheck({ target, hearButton, onAttempt }: CheckProps) {
  const { text: { speakingCard: text } } = useStudyMessages();
  const [step, setStep] = useState<Step>("idle");
  const [result, setResult] = useState<EnglishPronunciationResult | null>(null);
  const [error, setError] = useState("");
  const session = useRef<RecorderSession | null>(null);
  const autoStop = useRef<number | null>(null);
  useEffect(() => () => { session.current?.cancel(); if (autoStop.current) window.clearTimeout(autoStop.current); }, []);

  const finish = async () => {
    if (autoStop.current) window.clearTimeout(autoStop.current);
    const recording = session.current;
    session.current = null;
    if (!recording) return;
    setStep("scoring");
    try {
      const { base64 } = await recording.stop();
      const scored = await assessEnglishSentence(target, base64);
      setResult(scored);
      onAttempt(scored.status === "assessed" && scored.passed);
    } catch (failure) {
      setError(failure instanceof MicrophoneError ? failure.message : apiErrorMessage(failure, text.scoreFailed));
    } finally {
      setStep("idle");
    }
  };
  const start = async () => {
    window.speechSynthesis?.cancel();
    setError(""); setResult(null);
    try {
      session.current = await startRecording();
      setStep("recording");
      autoStop.current = window.setTimeout(() => void finish(), MAX_RECORDING_MS);
    } catch (failure) {
      setError(failure instanceof MicrophoneError ? failure.message : text.microphoneFailed);
    }
  };

  return <>
    <div className="mt-4 flex flex-wrap gap-3">
      {hearButton}
      {step === "recording"
        ? <button type="button" className={button} onClick={() => void finish()}>{text.stopAndScore}</button>
        : <button type="button" className={button} disabled={step === "scoring"} onClick={() => void start()}>{step === "scoring" ? text.scoring : result ? text.tryAgain : text.startReading}</button>}
    </div>
    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {result && <AzureScore result={result} />}
  </>;
}

function AzureScore({ result }: { result: EnglishPronunciationResult }) {
  const { text: { speakingCard: text } } = useStudyMessages();
  if (result.status === "no_speech") return <p role="status" className="mt-3 rounded-xl bg-gray-50 p-3 text-sm text-gray-700">{result.message}</p>;
  const scores = [[text.scores.accuracy, result.accuracy], [text.scores.fluency, result.fluency], [text.scores.completeness, result.completeness]] as const;
  return <div role="status" className="mt-3 rounded-xl bg-gray-50 p-3">
    <p className={`font-bold ${result.passed ? "text-emerald-700" : "text-red-700"}`}>{result.passed ? text.wellSaid : text.notQuite}</p>
    <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">{scores.map(([name, score]) =>
      <div key={name} className="flex gap-1"><dt className="text-gray-600">{name}</dt><dd className="font-bold text-gray-900">{Math.round(score)}/100</dd></div>)}
    </dl>
    {result.weakWords.length > 0 && <p className="mt-1 text-sm text-gray-700">{text.workOn} <span lang="en-GB" className="font-semibold">{result.weakWords.map(word => word.word).join(", ")}</span></p>}
  </div>;
}
