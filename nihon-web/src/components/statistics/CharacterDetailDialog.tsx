import { useEffect } from "react";
import type { CharacterStat, KanaScript } from "../../lib/kanaReview";

type Status = CharacterStat["status"];
type Step = "previous" | "next";

const STATUS_TEXT: Record<Status, string> = { mastered: "text-emerald-600", learning: "text-amber-600", untested: "text-gray-800" };
const STATUS_BADGE: Record<Status, { label: string; className: string }> = {
  mastered: { label: "🟢 Mastered", className: "bg-emerald-100 text-emerald-800" },
  learning: { label: "🟡 Needs Practice", className: "bg-amber-100 text-amber-800" },
  untested: { label: "⚪ Not Practiced Yet", className: "bg-gray-100 text-gray-600" },
};
const SCRIPT_LOOK: Record<KanaScript, { title: string; badge: string; button: string }> = {
  hiragana: { title: "Hiragana", badge: "bg-emerald-100 text-emerald-800", button: "bg-emerald-600 hover:bg-emerald-700" },
  katakana: { title: "Katakana", badge: "bg-indigo-100 text-indigo-800", button: "bg-indigo-600 hover:bg-indigo-700" },
};
/** Accuracy at or above this reads as good, at or above HALF as getting there. */
const GOOD_ACCURACY = 80;
const HALF_ACCURACY = 50;

const accuracyColour = ({ total, accuracy }: CharacterStat) => total === 0 ? "text-gray-400"
  : accuracy >= GOOD_ACCURACY ? "text-emerald-600" : accuracy >= HALF_ACCURACY ? "text-amber-600" : "text-red-500";

type CharacterDetailDialogProps = {
  character: CharacterStat; script: KanaScript;
  onClose: () => void; onStep: (step: Step) => void; onPractice: () => void;
};

/** One kana's record in a dialog over the page: its accuracy, answers and status, with the previous and next kana a
 *  click or an arrow key away, and Escape to close. */
export function CharacterDetailDialog({ character, script, onClose, onStep, onPractice }: CharacterDetailDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") onStep("previous");
      else if (event.key === "ArrowRight") onStep("next");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onStep]);
  const look = SCRIPT_LOOK[script];
  const badge = STATUS_BADGE[character.status];

  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={`${character.kana} (${character.romaji})`} onClick={event => event.stopPropagation()}
      className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-md w-full p-8 relative overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <span className={`text-xs uppercase font-bold tracking-wider px-3 py-1 rounded-full ${look.badge}`}>{look.title} Detail</span>
        <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition cursor-pointer font-bold text-lg">✕</button>
      </div>

      <div className="flex flex-col items-center justify-center py-6">
        <div lang="ja" className={`text-8xl sm:text-9xl font-bold select-none mb-2 ${STATUS_TEXT[character.status]}`}>{character.kana}</div>
        <div className="text-2xl font-bold text-gray-700 tracking-wide font-mono bg-gray-100 px-4 py-1 rounded-xl">{character.romaji}</div>
        <div className="mt-6 flex flex-col items-center">
          <div className={`text-4xl font-extrabold ${accuracyColour(character)}`}>{character.total === 0 ? "—" : `${character.accuracy}%`}</div>
          <div className="text-xs uppercase font-bold tracking-wider text-gray-400 mt-1">Accuracy Rate</div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center mb-6">
        <div><dt className="text-xs text-gray-500 font-medium">Correct</dt><dd className="text-xl font-bold text-emerald-600 mt-0.5">✅ {character.correctCount}</dd></div>
        <div><dt className="text-xs text-gray-500 font-medium">Wrong</dt><dd className="text-xl font-bold text-red-500 mt-0.5">❌ {character.wrongCount}</dd></div>
        <div><dt className="text-xs text-gray-500 font-medium">Attempts</dt><dd className="text-xl font-bold text-gray-800 mt-0.5">📝 {character.total}</dd></div>
      </dl>

      <div className="flex items-center justify-center mb-6">
        <span className={`text-sm font-bold px-4 py-1.5 rounded-full flex items-center gap-1.5 ${badge.className}`}>{badge.label}</span>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <button onClick={() => onStep("previous")} title="Previous character (Left Arrow ←)" className="p-3 border border-gray-200 rounded-xl hover:bg-gray-100 text-gray-700 transition font-bold cursor-pointer">← Prev</button>
        <button onClick={onPractice} className={`flex-1 py-3 text-white font-bold rounded-xl transition shadow-sm cursor-pointer text-center ${look.button}`}>Practice {look.title}</button>
        <button onClick={() => onStep("next")} title="Next character (Right Arrow →)" className="p-3 border border-gray-200 rounded-xl hover:bg-gray-100 text-gray-700 transition font-bold cursor-pointer">Next →</button>
      </div>
    </div>
  </div>;
}
