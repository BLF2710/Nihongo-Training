import { useEffect, useRef } from "react";
import { JAPANESE_LEGEND_LABELS } from "../../data/world/japaneseLegends";
import type { JapaneseLegend } from "../../data/world/japaneseLegends";

export const JAPANESE_LEGEND_CARD_ID = "japanese-legend-card";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vermilion)]";

/** A legend chosen on the island map: its story, and Japanese words from it with their kana.
 *  Placed like the island panel: beside the map on wide screens, a sheet at the bottom on phones. */
export function JapaneseLegendCard({ legend, onClose }: { legend: JapaneseLegend; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  return <section id={JAPANESE_LEGEND_CARD_ID} aria-labelledby="japanese-legend-title" className="island-panel absolute z-20 flex flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-xl max-sm:inset-x-2 max-sm:bottom-2 max-sm:max-h-[60%] max-sm:rounded-2xl sm:bottom-4 sm:right-4 sm:top-16 sm:w-[24rem] sm:rounded-2xl">
    <header className="flex items-start gap-3 border-b border-[var(--ink)]/20 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--vermilion)]">{JAPANESE_LEGEND_LABELS.kind[legend.kind]}</p>
        <h2 id="japanese-legend-title" className="text-xl font-black">{legend.name}</h2>
        <p className="mt-1"><ruby lang="ja" className="text-base font-bold">{legend.jaName}<rt className="font-normal opacity-70">{legend.kana}</rt></ruby></p>
      </div>
      <button ref={closeRef} type="button" onClick={onClose} aria-label={JAPANESE_LEGEND_LABELS.close(legend.name)} className={`grid size-9 shrink-0 place-items-center rounded-lg text-xl hover:bg-[var(--ink)]/10 ${focus}`}>×</button>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
      <div className="space-y-2 leading-relaxed">
        {legend.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <h3 className="mt-4 mb-2 text-sm font-black">{JAPANESE_LEGEND_LABELS.words}</h3>
      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5 rounded-xl border border-[var(--ink)]/15 bg-white/60 px-4 py-3 text-sm dark:bg-black/10">
        {legend.words.map(word => <div key={word.ja} className="contents">
          <dt lang="ja" className="font-bold"><ruby>{word.ja}<rt className="font-normal opacity-70">{word.kana}</rt></ruby></dt>
          <dd className="opacity-80">{word.en}</dd>
        </div>)}
      </dl>
    </div>
  </section>;
}
