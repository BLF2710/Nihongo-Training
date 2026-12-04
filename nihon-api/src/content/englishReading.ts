// The reading of a topic track lesson, as the admin editor sends it: the importer's rules
// (scripts/english-course/validate.ts `readingErrors`) and markup (shared/course/english/readingText.ts), kept here
// because the API builds only its own sources. scripts/test-lesson-content.cjs keeps both equal.

/** Kept equal to shared/course/english/schema.ts's READING_KINDS. */
export const ENGLISH_READING_KINDS = [
  "article", "email", "report", "documentation", "blog post", "interview", "guide", "case study",
  "notice", "message", "encyclopedia entry", "health advice", "story",
] as const;
export type EnglishReadingKind = typeof ENGLISH_READING_KINDS[number];
export type EnglishReading = { title: string; kind: EnglishReadingKind; paragraphs: string[]; summaryVi: string };

export const READING_WORDS = { min: 220, max: 520 } as const;
export const READING_PARAGRAPHS = { min: 3, max: 8 } as const;
export const MIN_MARKED_TERMS = 5;

export const isEnglishReadingKind = (value: string): value is EnglishReadingKind => ENGLISH_READING_KINDS.some(kind => kind === value);

/** A piece of a paragraph: plain text, or a marked vocabulary word as the sentence shows it. */
export type ReadingSegment = { text: string; term?: string };

const MARK = /\[\[([^[\]|]+)(?:\|([^[\]|]+))?\]\]/g;

/** A paragraph cut into plain text and marked terms: `[[term]]` or `[[shown text|term]]`. */
export function readingSegments(paragraph: string): ReadingSegment[] {
  const segments: ReadingSegment[] = [];
  let end = 0;
  for (const match of paragraph.matchAll(MARK)) {
    const [whole, shown = "", term] = match;
    const at = match.index ?? end;
    if (at > end) segments.push({ text: paragraph.slice(end, at) });
    segments.push({ text: shown, term: (term ?? shown).trim() });
    end = at + whole.length;
  }
  if (end < paragraph.length) segments.push({ text: paragraph.slice(end) });
  return segments;
}

const plainText = (paragraph: string) => readingSegments(paragraph).map(segment => segment.text).join("");
const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** What is wrong with a reading's length and marks, given the lesson's vocabulary words. */
export function readingProblems(paragraphs: readonly string[], vocabularyWords: readonly string[]): string[] {
  const words = wordCount(paragraphs.map(plainText).join(" "));
  const known = new Set(vocabularyWords.map(word => word.toLowerCase()));
  const marked = paragraphs.flatMap(paragraph => readingSegments(paragraph).flatMap(segment => segment.term ? [segment.term] : []));
  const unknown = [...new Set(marked.filter(term => !known.has(term.toLowerCase())))];
  const distinct = new Set(marked.map(term => term.toLowerCase())).size;
  return [
    ...(paragraphs.length < READING_PARAGRAPHS.min || paragraphs.length > READING_PARAGRAPHS.max ? [`needs ${READING_PARAGRAPHS.min}–${READING_PARAGRAPHS.max} paragraphs (it has ${paragraphs.length})`] : []),
    ...(words < READING_WORDS.min || words > READING_WORDS.max ? [`needs ${READING_WORDS.min}–${READING_WORDS.max} words (it has ${words})`] : []),
    ...paragraphs.flatMap((paragraph, index) => /\[|\]/.test(plainText(paragraph)) ? [`paragraph ${index + 1} has a broken [[mark]]`] : []),
    ...unknown.map(term => `marks "${term}", which is not one of the lesson's words`),
    ...(distinct < MIN_MARKED_TERMS ? [`marks ${distinct} of the lesson's words (at least ${MIN_MARKED_TERMS})`] : []),
  ];
}
