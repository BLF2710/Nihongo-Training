import { Link } from "react-router-dom";
import { Portrait } from "../cast/GuideNote";
import { Sea } from "./Sea";
import { useMapTimeOfDay } from "./useMapTimeOfDay";
import "../cast/cast.css";
import "./IslandMap.css";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vermilion)]";

/** The strip under the top bar of the Katakana island's pages, for learners of either language: the island's name over
 *  the sea at the map's time of day, Chun from the Japanese side and Wren (the ferryman) from the English one greeting
 *  the learner together, and the way back to the island's street. */
export function KatakanaStrip() {
  const { timeOfDay } = useMapTimeOfDay();
  return <div data-time={timeOfDay} className="island-map island-sea relative h-20 overflow-hidden border-b border-gray-200">
    <Sea />
    <div className="relative mx-auto flex h-full max-w-6xl items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
      <div className="min-w-0 shrink-0 whitespace-nowrap rounded-xl border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1 text-[var(--ink)] shadow-sm">
        <p className="font-black"><span lang="ja" aria-hidden="true" className="text-[var(--vermilion)]">カ </span>Katakana island</p>
        <p className="truncate text-xs opacity-75 max-sm:hidden">Where the two languages meet.</p>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <span className="cast-host"><span className="flex -space-x-3"><Portrait character="chun" mood="happy" size="strip" /><Portrait character="ranger" mood="happy" size="strip" /></span></span>
        <p className="cast-bubble cast-bubble-tight relative min-w-0 rounded-xl px-3 py-1 text-xs leading-snug text-gray-800 max-md:hidden">
          <span className="block font-bold text-gray-500">Chun and Wren, at the market</span>
          <span className="line-clamp-2"><span lang="ja">コーヒー</span> is coffee: words from abroad are written in katakana, and some were made in Japan.</span>
        </p>
      </div>
      <Link to="/katakana" aria-label="Back to the Katakana island" className={`ml-auto shrink-0 rounded-xl border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm hover:bg-white ${focus}`}><span aria-hidden="true">⛵ </span><span className="max-sm:hidden">The </span>island</Link>
    </div>
  </div>;
}
