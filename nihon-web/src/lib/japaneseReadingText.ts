import type { PassageSentence } from "./readingQuestions";

// How a Japanese reading passage splits into paragraphs (its lines) and sentences, and how a typed answer is compared.
// A sentence ends at 。！？ outside quotation brackets, so 「かぜでしょう。休んでください」と言いました。 stays whole.
// Furigana markup (<ruby>…<rt>…</rt></ruby>) is kept in the text. Pure; the course importer splits the same way
// (scripts/course-import/japaneseSentences.cjs, kept equal by a test).

const OPENING = "「『（(";
const CLOSING = "」』）)";
const SENTENCE_END = "。！？!?";

export const japaneseParagraphs = (text: string) => text.split("\n").map(line => line.trim()).filter(Boolean);

export function japaneseSentences(paragraph: string): string[] {
  const sentences: string[] = [];
  let current = "", depth = 0;
  for (const character of paragraph) {
    current += character;
    if (OPENING.includes(character)) depth += 1;
    else if (CLOSING.includes(character)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && SENTENCE_END.includes(character)) { sentences.push(current.trim()); current = ""; }
  }
  return current.trim() ? [...sentences, current.trim()] : sentences;
}

/** A passage's sentences, numbered from 1 within each paragraph (also from 1). */
export const japanesePassageSentences = (paragraphs: readonly string[]): PassageSentence[] => paragraphs.flatMap((paragraph, paragraphIndex) =>
  japaneseSentences(paragraph).map((text, sentenceIndex) => ({ paragraph: paragraphIndex + 1, sentence: sentenceIndex + 1, text })));

/** A typed answer as it is compared: full-width letters and digits made narrow, spaces, the invisible "bare kanji" joiner and closing punctuation gone. */
export const normalizeJapaneseAnswer = (text: string) =>
  text.normalize("NFKC").toLowerCase().replace(/[\s\u2060]+/g, "").replace(/[。、.,!?！？]+$/, "");
