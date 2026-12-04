import type { ListeningLine } from "../../../shared/course/english/schema.ts";
import { plainReadingText } from "../../../shared/course/english/readingText.ts";

// The Listen & answer progress bar as a timeline: one segment per line, as wide as the line is long, since a longer
// line takes longer to say. Browser speech can't start mid-sentence, so seeking lands on the start of a line. Pure.

/** How long each line is, in words: its share of the bar. */
export const lineWeightsOf = (lines: readonly ListeningLine[]) =>
  lines.map(line => Math.max(1, plainReadingText(line.text).split(/\s+/).filter(Boolean).length));

/** How far along the bar (0 to 1) a line starts; `lines.length` is the end of the bar. */
export function fractionBefore(weights: readonly number[], lineIndex: number): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (!total) return 0;
  return weights.slice(0, Math.max(0, lineIndex)).reduce((sum, weight) => sum + weight, 0) / total;
}

/** The line under a point of the bar (0 to 1, clamped): the line whose segment contains it. */
export function lineAtFraction(weights: readonly number[], fraction: number): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const target = Math.min(1, Math.max(0, fraction)) * total;
  let start = 0;
  for (const [index, weight] of weights.entries()) {
    if (target < start + weight) return index;
    start += weight;
  }
  return Math.max(0, weights.length - 1);
}
