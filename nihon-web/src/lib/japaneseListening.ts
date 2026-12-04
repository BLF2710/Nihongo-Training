import type { ListeningLine } from "../../../shared/course/listening.ts";
import { toReading } from "./furigana.ts";

// The Japanese Listen & answer progress bar: a line's share of it is how long it takes to say, counted in kana, since
// Japanese has no spaces to count words by. Pure.

const NOT_SPOKEN = /[\s\u2060、。！？!?「」『』（）()…・]/gu;

/** How long each line is, in kana as read aloud (furigana by its reading). */
export const japaneseLineWeightsOf = (lines: readonly ListeningLine[]) =>
  lines.map(line => Math.max(1, [...toReading(line.text).replace(NOT_SPOKEN, "")].length));
