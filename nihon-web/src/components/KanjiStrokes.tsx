import strokeData from "../data/kanjiStrokes.json";
import KanaStrokeOrder from "./KanaStrokeOrder";

/** How to draw a kanji. A chunk of its own: the stroke data of every kanji is large and only the Draw tab needs it. */
export function KanjiStrokes({ character }: { character: string }) {
  return <KanaStrokeOrder character={character} paths={strokeData.paths} />;
}
