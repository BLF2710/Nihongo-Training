import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import type { EnglishPlace } from "../../lib/englishMap";

export const ENGLISH_PLACE_PANEL_ID = "english-place-panel";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vermilion)]";

/** A place chosen on the English map: walk into it (once it's built) or go straight to one of its pages. Styled as the
 *  Japanese map's island panel: beside the map on wide screens, a sheet at the bottom on phones. */
export function EnglishPlacePanel({ place, onClose }: { place: EnglishPlace; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, [place.id]);
  return <section id={ENGLISH_PLACE_PANEL_ID} aria-labelledby="english-place-title" className="island-panel absolute z-20 flex flex-col overflow-hidden border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-xl max-sm:inset-x-2 max-sm:bottom-2 max-sm:max-h-[55%] max-sm:rounded-2xl sm:bottom-4 sm:right-4 sm:top-16 sm:w-[22rem] sm:rounded-2xl">
    <header className="flex items-start gap-3 border-b border-[var(--ink)]/20 px-5 py-4">
      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-lg bg-[var(--vermilion)] text-2xl">{place.mark}</span>
      <div className="min-w-0 flex-1">
        <h2 id="english-place-title" className="text-xl font-black">{place.name}</h2>
        <p className="text-sm opacity-75">{place.tagline}</p>
      </div>
      <button ref={closeRef} type="button" onClick={onClose} aria-label={`Close ${place.name}`} className={`grid size-9 shrink-0 place-items-center rounded-lg text-xl hover:bg-[var(--ink)]/10 ${focus}`}>×</button>
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
      {place.walkIn
        ? <Link to={place.walkIn} className={`mb-4 flex items-center gap-3 rounded-xl bg-[var(--ink)] px-4 py-3 text-[var(--paper)] hover:opacity-90 ${focus}`}>
          <span className="min-w-0 flex-1"><span className="block font-bold">Walk in</span><span className="block text-xs opacity-80">Walk about, meet the people who live here and go through the doors.</span></span>
          <span aria-hidden="true">→</span>
        </Link>
        : <p className="mb-4 rounded-xl border border-dashed border-[var(--ink)]/40 px-4 py-3 text-sm"><span aria-hidden="true">🔨 </span>Still being built. Its pages are open already:</p>}
      <ul className="space-y-2" aria-label={`${place.name}: pages`}>
        {place.destinations.map(destination => <li key={destination.href}>
          <Link to={destination.href} className={`flex items-center gap-3 rounded-xl border border-[var(--ink)]/15 bg-white/60 px-4 py-3 hover:border-[var(--vermilion)] dark:bg-black/10 ${focus}`}>
            <span className="min-w-0 flex-1"><span className="block font-bold">{destination.label}</span><span className="block text-sm opacity-75">{destination.description}</span></span>
            <span aria-hidden="true">→</span>
          </Link>
        </li>)}
      </ul>
    </div>
  </section>;
}
