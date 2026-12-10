import { useEffect, useRef, useState } from "react";
import { LEGEND_LABELS } from "../../data/world/englishLegends";
import type { EnglishLegend } from "../../data/world/englishLegends";

export const LEGEND_CARD_ID = "english-legend-card";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vermilion)]";
const LANGUAGES = ["en", "vi"] as const;
type StoryLanguage = (typeof LANGUAGES)[number];

/** A legend or landmark chosen on the English map: its story in simple English or in Vietnamese, and a few words from
 *  it. Placed like the place panel: beside the map on wide screens, a sheet at the bottom on phones. */
export function LegendCard({ legend, onClose }: { legend: EnglishLegend; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [language, setLanguage] = useState<StoryLanguage>("en");
  useEffect(() => { closeRef.current?.focus(); }, []);
  return <section id={LEGEND_CARD_ID} aria-labelledby="english-legend-title" className="island-panel absolute z-20 flex flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-xl max-sm:inset-x-2 max-sm:bottom-2 max-sm:max-h-[60%] max-sm:rounded-2xl sm:bottom-4 sm:right-4 sm:top-16 sm:w-[24rem] sm:rounded-2xl">
    <header className="flex items-start gap-3 border-b border-[var(--ink)]/20 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-wide text-[var(--vermilion)]">{LEGEND_LABELS.kind[legend.kind]}</p>
        <h2 id="english-legend-title" className="text-xl font-black" lang="en">{legend.name}</h2>
        <p className="text-sm opacity-75" lang="vi">{legend.viName}</p>
      </div>
      <button ref={closeRef} type="button" onClick={onClose} aria-label={LEGEND_LABELS.close(legend.name)} className={`grid size-9 shrink-0 place-items-center rounded-lg text-xl hover:bg-[var(--ink)]/10 ${focus}`}>×</button>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
      <div role="group" aria-label={LEGEND_LABELS.storyLanguage} className="mb-3 inline-flex rounded-lg border-2 border-[var(--ink)] p-0.5 text-sm font-bold">
        {LANGUAGES.map(option => <button key={option} type="button" aria-pressed={language === option} onClick={() => setLanguage(option)}
          className={`rounded-md px-3 py-1 ${language === option ? "bg-[var(--ink)] text-[var(--paper)]" : "hover:bg-[var(--ink)]/10"} ${focus}`}>
          {LEGEND_LABELS.storyIn[option]}
        </button>)}
      </div>
      <div lang={language} className="space-y-2 leading-relaxed">
        {legend.story[language].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <h3 className="mt-4 mb-2 text-sm font-black">{LEGEND_LABELS.words}</h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl border border-[var(--ink)]/15 bg-white/60 px-4 py-3 text-sm dark:bg-black/10">
        {legend.words.map(word => <div key={word.en} className="contents">
          <dt lang="en" className="font-bold">{word.en}</dt>
          <dd lang="vi" className="opacity-80">{word.vi}</dd>
        </div>)}
      </dl>
    </div>
  </section>;
}
