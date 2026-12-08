import { useArcadeMessages } from "../../i18n/arcade/catalogs";
import { focusRing } from "../englishStudy/EnglishStudyFrame";

/** Under this many seconds the clock turns red. */
const HURRY_SECONDS = 10;
const FULL_PERCENT = 100;

type StatusBarProps = {
  score: number; timeLeft: number; duration: number;
  /** The run in a row: the combo in Word Match, the streak in Word Scramble. */
  run: { label: string; value: number };
  onQuit: () => void;
};

/** Score, a draining clock and the current run, above the board while a game is played. */
export function ArcadeStatusBar({ score, timeLeft, duration, run, onQuit }: StatusBarProps) {
  const { text } = useArcadeMessages();
  const isHurrying = timeLeft <= HURRY_SECONDS;
  const timeShare = Math.min(FULL_PERCENT, (timeLeft / duration) * FULL_PERCENT);
  return <div className="rounded-2xl border border-gray-200 bg-white px-4 py-2 shadow-sm">
    <div className="flex items-center gap-4">
      <dl className="flex flex-1 flex-wrap items-baseline gap-x-6 gap-y-1">
        <Stat label={text.status.score} value={String(score)} className="text-emerald-800" />
        <Stat label={text.status.time} value={`${timeLeft}s`} className={isHurrying ? "text-rose-700" : "text-gray-900"} />
        <Stat label={run.label} value={`🔥 ${run.value}`} className="text-amber-700" />
      </dl>
      <button type="button" onClick={onQuit} className={`rounded-xl border border-gray-200 bg-gray-100 px-3 py-1.5 text-sm font-bold text-gray-700 hover:bg-gray-200 ${focusRing}`}>✕ {text.status.quit}</button>
    </div>
    <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
      <div className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${isHurrying ? "bg-rose-500" : "bg-emerald-600"}`} style={{ width: `${timeShare}%` }} />
    </div>
  </div>;
}

function Stat({ label, value, className }: { label: string; value: string; className: string }) {
  return <div className="flex items-baseline gap-2">
    <dt className="text-xs font-bold uppercase text-gray-500">{label}</dt>
    <dd className={`text-2xl font-black tabular-nums ${className}`}>{value}</dd>
  </div>;
}
