import type { Bilingual, DialogueLine, EnglishWord, Reading } from "../../../shared/course/english/schema.ts";
import { plainReadingText, readingSegments, readingSentences } from "../../../shared/course/english/readingText.ts";
import { sample, shuffle } from "./random.ts";

// English listening and speaking practice, made from the lessons' own words, example sentences, conversations and
// (in a topic track) readings.
// Listening: hear the English, choose its Vietnamese meaning (or, in a conversation, the reply you heard; in a reading,
// the lesson's word that fills the gap in the sentence you heard).
// Speaking: say the English; a conversation gives the other speaker's line first, and a reading's sentences are read aloud.

export type EnglishSkill = "listening" | "speaking";
export type EnglishSkillSection = "vocabulary" | "sentences" | "dialogue" | "reading";
export const ENGLISH_SKILL_SECTIONS: readonly EnglishSkillSection[] = ["vocabulary", "sentences", "dialogue", "reading"];
export const ENGLISH_ROUND_SIZE = 10;
const CHOICES = 4;
/** A reading's sentence short enough to say in one go, and long enough to be worth saying. */
const READ_ALOUD_WORDS = { min: 5, max: 20 } as const;
/** The longest reading sentence asked as a gap, so the question and its choices fit a phone's screen. */
const MAX_GAP_SENTENCE_WORDS = 25;
const GAP = "_____";

/** What one lesson gives the practice; `id` keeps each item's exercise id stable. */
type SkillLesson = { id: string; vocabulary: readonly EnglishWord[]; examples: readonly Bilingual[]; dialogue: readonly DialogueLine[]; reading?: Reading };
type Item = Bilingual & { id: string };
/** One exchange of a conversation: a line and the reply to it. */
type Exchange = { id: string; lead: DialogueLine; reply: DialogueLine };
/** A sentence of a reading, and the first lesson word it marks (`shown` as the sentence has it), cut out as a gap. */
type ReadingGap = { before: string; shown: string; after: string; word: Bilingual };
type ReadingLine = { id: string; text: string; source: string; gap?: ReadingGap };
export type EnglishSkillMaterial = { words: readonly Item[]; sentences: readonly Item[]; exchanges: readonly Exchange[]; readingLines: readonly ReadingLine[] };

/** Hear `audio` (one line after another), then pick `answer` from `choices`. `reveal` is shown once answered; a
 *  `gapSentence` (a reading's sentence with a gap) is shown under the question. */
/** What a listening exercise asks; the page words it in the interface language. */
export type EnglishListeningQuestion = { kind: "word-meaning" } | { kind: "sentence-meaning" } | { kind: "reply"; speaker: string } | { kind: "gap" };
export type EnglishListeningExercise = { id: string; audio: readonly string[]; question: EnglishListeningQuestion; gapSentence?: string; choices: readonly string[]; answer: string; areChoicesEnglish: boolean; reveal: readonly Bilingual[] };
/** Say `target`; in a conversation `lead` is the other speaker's line, and `speaker` is who answers. A reading's
 *  sentence has no translation, only its `source`. */
export type EnglishSpeakingExercise = { id: string; target: string; vietnamese?: string; source?: string; lead?: DialogueLine; speaker?: string };

/** The words, sentences, exchanges and reading sentences of the given lessons. Every pair of consecutive lines is an
 *  exchange. */
export function skillMaterialOf(lessons: readonly SkillLesson[]): EnglishSkillMaterial {
  return {
    words: lessons.flatMap(lesson => lesson.vocabulary.map(word => ({ id: `${lesson.id}:word:${word.word}`, english: word.word, vietnamese: word.vietnamese }))),
    sentences: lessons.flatMap(lesson => lesson.examples.map((example, index) => ({ ...example, id: `${lesson.id}:example-${index + 1}` }))),
    exchanges: lessons.flatMap(lesson => lesson.dialogue.slice(1).map((reply, index) => ({ id: `${lesson.id}:exchange-${index + 1}`, lead: lesson.dialogue[index], reply }))),
    readingLines: lessons.flatMap(readingLinesOf),
  };
}

function readingLinesOf({ id, reading, vocabulary }: SkillLesson): ReadingLine[] {
  if (!reading) return [];
  const meaningOf = (term: string) => vocabulary.find(word => word.word.toLowerCase() === term.toLowerCase())?.vietnamese;
  return reading.paragraphs.flatMap((paragraph, at) => readingSentences(paragraph).map((sentence, index) => {
    const line = { id: `${id}:reading-${at + 1}-${index + 1}`, text: plainReadingText(sentence).trim(), source: reading.title };
    const segments = readingSegments(sentence);
    const marked = segments.findIndex(segment => segment.term && meaningOf(segment.term));
    const segment = segments[marked], vietnamese = segment?.term && meaningOf(segment.term);
    if (!segment?.term || !vietnamese) return line;
    const textOf = (part: typeof segments) => part.map(piece => piece.text).join("");
    const gap = { before: textOf(segments.slice(0, marked)).trimStart(), shown: segment.text, after: textOf(segments.slice(marked + 1)).trimEnd() };
    return { ...line, gap: { ...gap, word: { english: segment.term, vietnamese } } };
  }));
}

const wordsIn = (text: string) => text.split(/\s+/).filter(Boolean).length;
const isReadAloud = (line: ReadingLine) => wordsIn(line.text) >= READ_ALOUD_WORDS.min && wordsIn(line.text) <= READ_ALOUD_WORDS.max;
const gapsOf = (material: EnglishSkillMaterial) =>
  material.readingLines.flatMap(line => line.gap && wordsIn(line.text) <= MAX_GAP_SENTENCE_WORDS ? [{ ...line, gap: line.gap }] : []);

const SECTION_MATERIAL: Record<EnglishSkillSection, (material: EnglishSkillMaterial) => readonly unknown[]> = {
  vocabulary: material => material.words, sentences: material => material.sentences, dialogue: material => material.exchanges,
  reading: material => material.readingLines,
};
export const hasSkillMaterial = (material: EnglishSkillMaterial, section: EnglishSkillSection) => SECTION_MATERIAL[section](material).length > 0;

/** The answer and other options that can't be mistaken for it, in random order. */
function choicesFor(answer: string, pool: readonly string[], random: () => number): string[] {
  return shuffle([answer, ...sample([...new Set(pool)].filter(option => option !== answer), CHOICES - 1, random)], random);
}

function meaningExercises(items: readonly Item[], question: EnglishListeningQuestion, random: () => number): EnglishListeningExercise[] {
  const meanings = items.map(item => item.vietnamese);
  return sample(items, ENGLISH_ROUND_SIZE, random).map(item => ({
    id: item.id, audio: [item.english], question, areChoicesEnglish: false,
    choices: choicesFor(item.vietnamese, meanings, random), answer: item.vietnamese, reveal: [item],
  }));
}

export function buildEnglishListeningRound(material: EnglishSkillMaterial, section: EnglishSkillSection, random: () => number = Math.random): EnglishListeningExercise[] {
  if (section === "vocabulary") return meaningExercises(material.words, { kind: "word-meaning" }, random);
  if (section === "sentences") return meaningExercises(material.sentences, { kind: "sentence-meaning" }, random);
  if (section === "reading") return readingGapExercises(material, random);
  const replies = material.exchanges.map(exchange => exchange.reply.english);
  return sample(material.exchanges, ENGLISH_ROUND_SIZE, random).map(({ id, lead, reply }) => ({
    id, audio: [lead.english, reply.english], question: { kind: "reply", speaker: reply.speaker }, areChoicesEnglish: true,
    choices: choicesFor(reply.english, replies, random), answer: reply.english,
    reveal: [lead, reply].map(line => ({ english: `${line.speaker}: ${line.english}`, vietnamese: line.vietnamese })),
  }));
}

function readingGapExercises(material: EnglishSkillMaterial, random: () => number): EnglishListeningExercise[] {
  const lines = gapsOf(material);
  const shownWords = lines.map(line => line.gap.shown);
  return sample(lines, ENGLISH_ROUND_SIZE, random).map(({ id, text, gap }) => ({
    id, audio: [text], question: { kind: "gap" }, gapSentence: `${gap.before}${GAP}${gap.after}`, areChoicesEnglish: true,
    choices: choicesFor(gap.shown, shownWords, random), answer: gap.shown, reveal: [gap.word],
  }));
}

export function buildEnglishSpeakingRound(material: EnglishSkillMaterial, section: EnglishSkillSection, random: () => number = Math.random): EnglishSpeakingExercise[] {
  if (section === "reading") {
    return sample(material.readingLines.filter(isReadAloud), ENGLISH_ROUND_SIZE, random).map(({ id, text, source }) => ({ id, target: text, source }));
  }
  if (section !== "dialogue") {
    const items = section === "vocabulary" ? material.words : material.sentences;
    return sample(items, ENGLISH_ROUND_SIZE, random).map(item => ({ id: item.id, target: item.english, vietnamese: item.vietnamese }));
  }
  return sample(material.exchanges, ENGLISH_ROUND_SIZE, random).map(({ id, lead, reply }) => ({ id, target: reply.english, vietnamese: reply.vietnamese, lead, speaker: reply.speaker }));
}
