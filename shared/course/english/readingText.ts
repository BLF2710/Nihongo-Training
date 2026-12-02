// The markup of a track lesson's reading (schema.ts `Reading`): `[[term]]` or `[[shown text|term]]` marks a word of
// the lesson's vocabulary. Pure, shared by the importer (which checks the marks) and the lesson page (which
// highlights them).

/** A piece of a paragraph: plain text, or a marked vocabulary word as the sentence shows it. */
export type ReadingSegment = { text: string; term?: string };

const MARK = /\[\[([^[\]|]+)(?:\|([^[\]|]+))?\]\]/g;

/** A paragraph cut into plain text and marked terms, in order. */
export function readingSegments(paragraph: string): ReadingSegment[] {
  const segments: ReadingSegment[] = [];
  let end = 0;
  for (const match of paragraph.matchAll(MARK)) {
    const [whole, shown = "", term] = match;
    if (match.index > end) segments.push({ text: paragraph.slice(end, match.index) });
    segments.push({ text: shown, term: (term ?? shown).trim() });
    end = match.index + whole.length;
  }
  if (end < paragraph.length) segments.push({ text: paragraph.slice(end) });
  return segments;
}

/** The paragraph as it reads, without the marks. */
export const plainReadingText = (paragraph: string) => readingSegments(paragraph).map(segment => segment.text).join("");

/** Whether a paragraph has a mark that isn't closed or written as the markup asks (a bracket left over). */
export const hasBrokenMark = (paragraph: string) => /\[|\]/.test(plainReadingText(paragraph));

// A sentence ends at . ! or ? (and any closing quote), before a capital, an opening quote or a mark.
const SENTENCE_BREAK = /(?<=[.!?][”"’)]?)\s+(?=[A-Z“"‘[])/;

/** A paragraph's sentences, each with its marks kept. */
export const readingSentences = (paragraph: string) => paragraph.split(SENTENCE_BREAK).filter(sentence => sentence.trim());
