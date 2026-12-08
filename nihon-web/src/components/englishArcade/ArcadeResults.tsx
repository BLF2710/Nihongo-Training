import { useEffect, useRef } from "react";
import { useArcadeMessages } from "../../i18n/arcade/catalogs";
import { focusRing } from "../englishStudy/EnglishStudyFrame";
import type { MatchResult } from "./useWordMatch";
import type { ScrambleResult } from "./useWordScramble";

export type ArcadeOutcome =
  | { game: "match"; result: MatchResult }
  | { game: "scramble"; result: ScrambleResult; isOutOfWords: boolean };

/** After a game: the score and how it went, with a way to play again or pick another game. */
export function ArcadeResults({ outcome, onPlayAgain, onChooseGame }: { outcome: ArcadeOutcome; onPlayAgain: () => void; onChooseGame: () => void }) {
  const { text } = useArcadeMessages();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const isAllDone = outcome.game === "scramble" && outcome.isOutOfWords;
  const details = outcome.game === "match"
    ? [text.results.matchStats(outcome.result.matches, outcome.result.tries, outcome.result.accuracy), text.results.bestCombo(outcome.result.bestCombo)]
    : [text.results.scrambleStats(outcome.result.solved, outcome.result.seen), text.results.bestStreak(outcome.result.bestStreak)];
  return <div className="mx-auto mt-3 w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
    <p aria-hidden="true" className="text-5xl">🏆</p>
    <h2 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-black text-gray-900 focus:outline-none">{isAllDone ? text.results.allDone : text.results.timeUp}</h2>
    <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
      <p className="text-xs font-bold uppercase text-emerald-700">{text.results.score}</p>
      <p className="text-4xl font-black text-emerald-800">{text.results.points(outcome.result.score)}</p>
      <ul className="mt-2 space-y-0.5 text-sm text-emerald-800">{details.map(detail => <li key={detail}>{detail}</li>)}</ul>
    </div>
    <div className="mt-5 flex flex-wrap gap-3">
      <button type="button" onClick={onPlayAgain} className={`flex-1 rounded-xl bg-emerald-700 py-3 font-bold text-white shadow-sm hover:bg-emerald-800 ${focusRing}`}>{text.results.playAgain} ↻</button>
      <button type="button" onClick={onChooseGame} className={`flex-1 rounded-xl border border-gray-200 bg-gray-100 py-3 font-bold text-gray-700 hover:bg-gray-200 ${focusRing}`}>{text.results.chooseGame}</button>
    </div>
  </div>;
}

/** The three seconds before a game starts. */
export function ArcadeCountdown({ value }: { value: number }) {
  const { text } = useArcadeMessages();
  return <div className="flex flex-1 flex-col items-center justify-center py-16 text-center" aria-live="assertive">
    <p className="text-[120px] font-black leading-none text-emerald-700 motion-safe:animate-pulse">{value}</p>
    <p className="mt-2 text-xl font-bold text-gray-600">{text.countdown}</p>
  </div>;
}
