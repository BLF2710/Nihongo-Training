import type { ReactNode } from "react";
import type { MatchPair } from "../../api/english";
import { useArcadeMessages } from "../../i18n/arcade/catalogs";
import { focusRing } from "../englishStudy/EnglishStudyFrame";
import type { MatchFeedback } from "./useWordMatch";

type TileState = "matched" | "right" | "wrong" | "chosen" | "open";

const TILE_STYLES: Readonly<Record<TileState, string>> = {
  matched: "border-dashed border-emerald-300 bg-emerald-50 text-emerald-800 opacity-60",
  right: "border-emerald-700 bg-emerald-600 text-white",
  wrong: "border-rose-500 bg-rose-50 text-rose-900",
  chosen: "border-emerald-600 bg-emerald-50 text-gray-900 ring-2 ring-emerald-200",
  open: "border-gray-200 bg-white text-gray-900 hover:border-emerald-400 hover:bg-emerald-50",
};

type BoardProps = {
  words: readonly MatchPair[]; meanings: readonly MatchPair[]; matched: ReadonlySet<number>;
  chosenWord: number | null; chosenMeaning: number | null; feedback: MatchFeedback | null; roundsCleared: number;
  onChooseWord: (pairId: number) => void; onChooseMeaning: (pairId: number) => void;
};

/** Word Match's two columns: the words, and their meanings in another order. */
export function WordMatchBoard(props: BoardProps) {
  const { text } = useArcadeMessages();
  const stateOf = (pairId: number, chosen: number | null, feedbackId: number | undefined): TileState =>
    props.matched.has(pairId) ? "matched"
      : props.feedback && feedbackId === pairId ? (props.feedback.isRight ? "right" : "wrong")
      : chosen === pairId ? "chosen" : "open";
  const wordOf = (pairId: number) => props.words.find(pair => pair.id === pairId)?.word ?? "";
  const announcement = props.feedback ? (props.feedback.isRight ? text.match.right(wordOf(props.feedback.wordId)) : text.match.wrong)
    : props.roundsCleared > 0 && props.matched.size === 0 ? text.match.roundCleared : "";
  return <div className="mt-3">
    <p role="status" className="sr-only">{announcement}</p>
    <div className="grid grid-cols-2 gap-3 sm:gap-6">
      <Column heading={text.match.words}>
        {props.words.map(pair => <Tile key={pair.id} state={stateOf(pair.id, props.chosenWord, props.feedback?.wordId)} label={pair.word}
          matchedLabel={text.match.matched(pair.word)} onChoose={() => props.onChooseWord(pair.id)} className="text-lg font-bold" />)}
      </Column>
      <Column heading={text.match.meanings}>
        {props.meanings.map(pair => <Tile key={pair.id} state={stateOf(pair.id, props.chosenMeaning, props.feedback?.meaningId)} label={pair.definition}
          matchedLabel={text.match.matched(pair.definition)} onChoose={() => props.onChooseMeaning(pair.id)} className="text-sm" />)}
      </Column>
    </div>
  </div>;
}

function Column({ heading, children }: { heading: string; children: ReactNode }) {
  return <section aria-label={heading} className="flex flex-col gap-2">
    <h2 className="text-center text-xs font-bold uppercase text-gray-600">{heading}</h2>
    {children}
  </section>;
}

type TileProps = { state: TileState; label: string; matchedLabel: string; className: string; onChoose: () => void };

function Tile({ state, label, matchedLabel, className, onChoose }: TileProps) {
  const isMatched = state === "matched";
  return <button type="button" lang="en" onClick={onChoose} disabled={isMatched} aria-pressed={state === "chosen"}
    aria-label={isMatched ? matchedLabel : undefined}
    className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-center shadow-sm transition ${TILE_STYLES[state]} ${className} ${focusRing}`}>
    {isMatched && <span aria-hidden="true">✓</span>}{label}
  </button>;
}
