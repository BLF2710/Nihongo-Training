// How a Japanese reading passage splits into paragraphs (its lines) and sentences, for the author script and the
// importer: a sentence ends at 。！？ outside quotation brackets. The site splits the same way
// (nihon-web/src/lib/japaneseReadingText.ts); nihon-web/scripts/verify-japanese-reading.mjs keeps them equal.

const OPENING = "「『（(";
const CLOSING = "」』）)";
const SENTENCE_END = "。！？!?";

const japaneseParagraphs = text => text.split("\n").map(line => line.trim()).filter(Boolean);

function japaneseSentences(paragraph) {
  const sentences = [];
  let current = "", depth = 0;
  for (const character of paragraph) {
    current += character;
    if (OPENING.includes(character)) depth += 1;
    else if (CLOSING.includes(character)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && SENTENCE_END.includes(character)) { sentences.push(current.trim()); current = ""; }
  }
  return current.trim() ? [...sentences, current.trim()] : sentences;
}

/** A typed answer as it is compared: width, case, spaces, the invisible "bare kanji" joiner and closing punctuation ignored. */
const normalizeJapaneseAnswer = text => text.normalize("NFKC").toLowerCase().replace(/[\s\u2060]+/g, "").replace(/[。、.,!?！？]+$/, "");

module.exports = { japaneseParagraphs, japaneseSentences, normalizeJapaneseAnswer };
