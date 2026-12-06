// What an island resident says, over the scene's top-left corner: their name, their words in the island's language
// and what those mean in the learner's own.
import type { Talker } from "../../lib/world/townLife";

type ResidentSayingProps = {
  talker: Talker;
  /** The languages of the words and of their meaning (BCP 47), so screen readers and fonts get them right. */
  wordsLang: string;
  meaningLang: string;
};

export function ResidentSaying({ talker, wordsLang, meaningLang }: ResidentSayingProps) {
  const { name, words, meaning } = talker.talk;
  return <div role="status" className="pointer-events-none absolute left-2 top-2 z-[850] max-w-[48%] rounded-xl border border-gray-200 bg-white/95 px-3 py-2 shadow-sm sm:left-4 sm:top-4 sm:max-w-[min(24rem,58%)]">
    <p className="text-xs font-bold uppercase tracking-wide text-gray-600">{name}</p>
    <p lang={wordsLang} className="mt-0.5 text-base font-bold text-gray-900 sm:text-lg">{words}</p>
    <p lang={meaningLang} className="text-sm text-gray-700">{meaning}</p>
  </div>;
}
