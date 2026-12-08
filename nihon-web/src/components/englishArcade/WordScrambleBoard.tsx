import { useEffect, useRef } from "react";
import type { ScrambleQuestion } from "../../api/english";
import { useArcadeMessages } from "../../i18n/arcade/catalogs";
import { focusRing } from "../englishStudy/EnglishStudyFrame";
import type { ScrambleFeedback } from "./useWordScramble";

const TYPING_FIELDS = new Set(["INPUT", "SELECT", "TEXTAREA"]);

type BoardProps = {
  word: ScrambleQuestion; number: number; total: number; picked: readonly number[];
  feedback: ScrambleFeedback | null; isHintShown: boolean;
  onPick: (tile: number) => void; onTakeBack: (slot: number) => void; onKey: (key: string) => void;
  onShowHint: () => void; onSkip: () => void;
};

/** Word Scramble's card: the meaning, the answer slots, the jumbled letters, and the hint and skip buttons.
 *  Letters can be typed as well as tapped, while no form field has the focus. */
export function WordScrambleBoard(props: BoardProps) {
  const { text } = useArcadeMessages();
  // The latest handler, so the key listener is added once rather than on every render.
  const onKey = useRef(props.onKey);
  useEffect(() => { onKey.current = props.onKey; });
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (target instanceof HTMLElement && (TYPING_FIELDS.has(target.tagName) || target.isContentEditable)) return;
      onKey.current(event.key);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);

  const { word, picked, feedback } = props;
  const slotStyle = feedback === "right" ? "border-emerald-700 bg-emerald-600 text-white"
    : feedback === "wrong" ? "border-rose-500 bg-rose-500 text-white"
    : "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800";
  const announcement = feedback === "right" ? text.scramble.right(word.originalWord) : feedback === "wrong" ? text.scramble.wrong : "";
  return <div className="mx-auto mt-3 flex w-full max-w-2xl flex-col items-center rounded-3xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
    <p role="status" className="sr-only">{announcement}</p>
    <p className="flex items-center gap-2 text-xs">
      <span lang="en" className="rounded-full bg-emerald-100 px-3 py-1 font-bold uppercase text-emerald-800">{word.category}</span>
      <span className="font-semibold text-gray-500">{text.scramble.progress(props.number, props.total)}</span>
    </p>
    <h2 className="sr-only">{text.scramble.meaning}</h2>
    <p lang="en" className="mt-3 max-w-lg text-center text-lg font-medium text-gray-800">{word.definition}</p>

    <div role="group" aria-label={text.scramble.answer} className="mt-6 flex min-h-14 flex-wrap justify-center gap-2">
      {Array.from({ length: word.originalWord.length }, (_, slot) => {
        const tile = picked[slot];
        if (tile === undefined) return <span key={slot} aria-label={text.scramble.emptySlot} className="h-14 w-11 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 sm:w-12" />;
        const letter = word.scrambledLetters[tile];
        return <button key={slot} type="button" onClick={() => props.onTakeBack(slot)} aria-label={text.scramble.takeBack(letter)}
          className={`h-14 w-11 rounded-xl border-2 text-2xl font-black shadow-sm transition sm:w-12 ${slotStyle} ${focusRing}`}>{letter}</button>;
      })}
    </div>

    <div role="group" aria-label={text.scramble.letters} className="mt-5 flex flex-wrap justify-center gap-2">
      {word.scrambledLetters.map((letter, tile) => {
        const isUsed = picked.includes(tile);
        return <button key={tile} type="button" disabled={isUsed} onClick={() => props.onPick(tile)}
          className={`h-12 w-11 rounded-xl border-2 text-xl font-bold transition sm:w-12 ${isUsed ? "border-gray-200 bg-gray-50 text-gray-300" : "border-amber-300 bg-amber-50 text-gray-900 shadow-sm hover:-translate-y-0.5 hover:border-amber-500"} ${focusRing}`}>{letter}</button>;
      })}
    </div>
    <p className="mt-3 text-center text-xs text-gray-500">{text.scramble.howTo}</p>

    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
      {word.hint && (props.isHintShown
        ? <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-bold text-amber-800">💡 {text.scramble.inVietnamese} <span lang="vi">{word.hint}</span></p>
        : <button type="button" onClick={props.onShowHint} className={`rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-bold text-amber-800 hover:bg-amber-100 ${focusRing}`}>💡 {text.scramble.showVietnamese}</button>)}
      <button type="button" onClick={props.onSkip} className={`rounded-xl bg-gray-100 px-3.5 py-2 text-sm font-bold text-gray-700 hover:bg-gray-200 ${focusRing}`}>{text.scramble.skip} →</button>
    </div>
  </div>;
}
