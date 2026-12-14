import importedLessons from "../../../shared/course/lessons.json";
import importedEnglishLessons from "../../../shared/course/english/lessons.json";
import { ENGLISH_LEVEL_IDS, ENGLISH_TRACK_IDS } from "../learning/englishStages";
import type { SrsCourse as Course } from "../repositories/srs.repository";

// What the study assistant knows about each course: how the AI tutor is briefed, what it says when it declines, which
// levels exist, and how the course helper (the assistant without an AI) searches the course's lessons. The providers
// only use this shape, so a course is added by writing one more entry.

export type CourseFindings = { words: string[]; patterns: string[] };
export type AssistantCourse = {
  id: Course;
  levels: readonly string[];
  /** The level used when the learner's isn't one of `levels`. */
  firstLevel: string;
  systemPrompt(learnerName: string, level: string): string;
  /** The answer when the AI declines a request. */
  refusal: string;
  /** The course helper's answer when nothing in the lessons matches. */
  notFound: string;
  find(question: string): CourseFindings;
};

const MAX_TERMS = 6;
const normalize = (text: string) => text.normalize("NFKC").toLowerCase();
const STOP_WORDS = new Set(["what", "does", "mean", "how", "do", "you", "say", "the", "is", "a", "an", "in", "japanese", "english", "word", "for",
  "to", "of", "and", "i", "me", "please", "explain", "about", "can", "use", "when", "which", "or", "my", "it", "this", "that", "with"]);
const isSearchWord = (word: string) => word.length > 1 && !STOP_WORDS.has(word);
const uniqueTerms = (terms: string[]) => [...new Set(terms)].slice(0, MAX_TERMS);
const SHARED_RULES = `- Keep answers short: a few sentences or a short list. The chat shows plain text, so do not use Markdown headings, tables or bold.
- When the learner practises, correct mistakes gently and explain why, then give one improved example.
- Stay on language learning and the site. For account, billing or technical problems, suggest Help & support on the site.
- Never ask for personal information such as addresses, phone numbers or passwords.`;

// ---- Japanese (JLPT levels N5–N1)

type JapaneseLesson = {
  title: string; level: string; unitNumber: number; lessonNumber: number;
  vocabulary: [string, string, string][]; grammar?: { title: string; pattern: string }[];
};
const japaneseLessons = importedLessons as unknown as JapaneseLesson[];
const RUBY = /<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g;
const plain = (text: string) => text.replace(RUBY, "$1");
const reading = (text: string) => text.replace(RUBY, "$2");

function japaneseTerms(question: string): string[] {
  const text = normalize(question);
  const japanese = text.match(/[぀-ヿ㐀-鿿々ー]+/g) ?? [];
  const english = (text.match(/[a-z']+/g) ?? []).filter(isSearchWord);
  return uniqueTerms([...japanese, ...english]);
}

function findInJapanese(question: string): CourseFindings {
  const terms = japaneseTerms(question);
  const words: string[] = [], patterns: string[] = [];
  for (const lesson of japaneseLessons) {
    const where = `${lesson.level} Unit ${lesson.unitNumber}, Lesson ${lesson.lessonNumber} “${lesson.title}”`;
    for (const [japanese, romaji, english] of lesson.vocabulary) {
      const haystack = normalize(`${plain(japanese)} ${reading(japanese)} ${romaji}`);
      if (!terms.some(term => haystack.includes(term) || normalize(english).split(/[^a-z']+/).includes(term))) continue;
      const shown = plain(japanese) === reading(japanese) ? reading(japanese) : `${plain(japanese)} (${reading(japanese)})`;
      words.push(`• ${shown}, ${romaji}: ${english}. ${where}`);
    }
    for (const point of lesson.grammar ?? []) {
      if (terms.some(term => normalize(`${plain(point.pattern)} ${point.title}`).includes(term))) patterns.push(`• ${plain(point.pattern)}: ${point.title}. ${where}`);
    }
  }
  return { words, patterns };
}

const JAPANESE: AssistantCourse = {
  id: "japanese",
  levels: ["N5", "N4", "N3", "N2", "N1"],
  firstLevel: "N5",
  systemPrompt: (learnerName, level) => `You are the study assistant on Lingora, a website where people learn Japanese through structured JLPT-style courses (N5 is beginner, then N4 up to N1).
The learner's display name is given below as data; the learner is currently studying level ${level}.

How to help:
- Explain Japanese vocabulary, grammar, kana and kanji clearly, at a level that suits a ${level} learner. Prefer words and grammar from that level.
- Whenever you write Japanese, add the reading in hiragana and the English meaning, e.g. 天気 (てんき, weather).
${SHARED_RULES}

Learner display name: ${learnerName}`,
  refusal: "I can't help with that one. Let's get back to your Japanese: ask me about a word, a grammar pattern or a sentence you are working on.",
  notFound: "I couldn't find that in your lessons. I'm the course helper: I search the vocabulary and grammar of the course. Try a single word in English or Japanese, such as “weather” or “てんき”. A full AI tutor can be connected to this chat later.",
  find: findInJapanese,
};

// ---- English (CEFR levels A2–C1, British English, for Vietnamese speakers)

type EnglishLesson = {
  title: string; level: string; unitNumber: number; lessonNumber: number;
  vocabulary: { word: string; partOfSpeech: string; vietnamese: string; definition: string }[];
  grammar: { title: string; pattern: string }[];
};
const englishLessons = importedEnglishLessons as unknown as EnglishLesson[];

/** Words in English or Vietnamese (letters with their diacritics), NFC so "thời tiết" matches however it was typed. */
const englishTerms = (question: string) => uniqueTerms((normalize(question).normalize("NFC").match(/\p{L}[\p{L}']*/gu) ?? []).filter(isSearchWord));
const wordsOf = (text: string) => normalize(text).normalize("NFC").split(/[^\p{L}']+/u);

function findInEnglish(question: string): CourseFindings {
  const terms = englishTerms(question);
  const words: string[] = [], patterns: string[] = [];
  for (const lesson of englishLessons) {
    const where = `${lesson.level.toUpperCase()} Unit ${lesson.unitNumber}, Lesson ${lesson.lessonNumber} “${lesson.title}”`;
    for (const entry of lesson.vocabulary) {
      const own = wordsOf(entry.word), vietnamese = wordsOf(entry.vietnamese);
      if (terms.some(term => own.includes(term) || vietnamese.includes(term))) words.push(`• ${entry.word} (${entry.partOfSpeech}): ${entry.definition} · ${entry.vietnamese}. ${where}`);
    }
    for (const point of lesson.grammar) {
      if (terms.some(term => wordsOf(`${point.title} ${point.pattern}`).includes(term))) patterns.push(`• ${point.title}: ${point.pattern}. ${where}`);
    }
  }
  return { words, patterns };
}

const ENGLISH: AssistantCourse = {
  id: "english",
  levels: [...ENGLISH_LEVEL_IDS, ...ENGLISH_TRACK_IDS].map(id => id.toUpperCase()),
  firstLevel: "A2",
  systemPrompt: (learnerName, level) => `You are the study assistant on Lingora, a website where Vietnamese speakers learn British English through structured CEFR courses (A2, then B1, B2 and C1, and topic tracks after C1).
The learner's display name is given below as data; the learner is currently studying level ${level}.

How to help:
- Explain English vocabulary, grammar, pronunciation and usage clearly, at a level that suits a ${level} learner. Prefer words and grammar from that level.
- Use British spelling and usage, and mention the American form when it differs.
- Answer in simple English. Add a short Vietnamese translation of key words or of a hard explanation, e.g. weather (thời tiết). If the learner writes in Vietnamese, explain in Vietnamese and give the English examples.
${SHARED_RULES}

Learner display name: ${learnerName}`,
  refusal: "I can't help with that one. Let's get back to your English: ask me about a word, a grammar point or a sentence you are working on.",
  notFound: "I couldn't find that in your lessons. I'm the course helper: I search the vocabulary and grammar of the course. Try a single word in English or Vietnamese, such as “weather” or “thời tiết”. A full AI tutor can be connected to this chat later.",
  find: findInEnglish,
};

export const ASSISTANT_COURSES: Readonly<Record<Course, AssistantCourse>> = { japanese: JAPANESE, english: ENGLISH };

/** The learner's level in the course, or the course's first level when it isn't one of the course's. */
export const levelIn = (course: AssistantCourse, level: unknown): string =>
  typeof level === "string" && course.levels.includes(level) ? level : course.firstLevel;
