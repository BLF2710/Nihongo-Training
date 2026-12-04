// The English course's content, as the importer writes it (shared/course/english/*.json) and the site reads it.
// The course is for Vietnamese speakers improving their English: every word and grammar point carries both an English
// and a Vietnamese explanation, and the grammar is shown in English first (docs/ENGLISH.md). British English
// throughout. Type-only on the site; the importer (scripts/english-course) also uses the constants.

/** CEFR levels, in course order: an A2 refresher, then B1 to C1. Ids carry them: `english-a2-unit-1-…`. */
export const ENGLISH_LEVELS = ["A2", "B1", "B2", "C1"] as const;
export type EnglishLevel = typeof ENGLISH_LEVELS[number];
/** Topic tracks, which open once C1's units are done: C1 covers the grammar, so a track teaches the vocabulary and
 *  reading of one field. They are studied in any order; ids carry them like levels: `english-it-unit-1-…`. */
export const ENGLISH_TRACKS = ["IT", "BUSINESS", "ACADEMIC", "LIFE", "EARTH", "SOCIETY"] as const;
export type EnglishTrack = typeof ENGLISH_TRACKS[number];
/** Where a unit belongs: a level or a track. A unit's or lesson's `level` field holds it. */
export const ENGLISH_STAGES = [...ENGLISH_LEVELS, ...ENGLISH_TRACKS] as const;
export type EnglishStage = typeof ENGLISH_STAGES[number];
export const isEnglishTrack = (stage: string): stage is EnglishTrack => ENGLISH_TRACKS.some(track => track === stage);
export const isEnglishLevel = (stage: string): stage is EnglishLevel => ENGLISH_LEVELS.some(level => level === stage);

export const PARTS_OF_SPEECH = [
  "noun", "verb", "adjective", "adverb", "preposition", "conjunction", "pronoun", "determiner",
  "phrasal verb", "phrase", "collocation", "idiom",
] as const;
export type PartOfSpeech = typeof PARTS_OF_SPEECH[number];

/** One piece of text in both languages. */
export type Bilingual = { english: string; vietnamese: string };

/** A word or phrase: how it sounds (British IPA between slashes), what it means in Vietnamese, a short English
 *  definition, and a sentence using it. */
export type EnglishWord = {
  word: string; ipa: string; partOfSpeech: PartOfSpeech; vietnamese: string; definition: string; example: Bilingual;
};

/** A typical error and its fix, with the reason in both languages. */
export type CommonMistake = { wrong: string; right: string; why: Bilingual };

export type GrammarPoint = {
  title: string; pattern: string; explanation: Bilingual; examples: readonly Bilingual[]; mistake?: CommonMistake;
};

export type DialogueLine = { speaker: string } & Bilingual;

export type Question = { prompt: string; options: readonly string[]; correct: string; explanation: string };

export const READING_KINDS = [
  "article", "email", "report", "documentation", "blog post", "interview", "guide", "case study",
  "notice", "message", "encyclopedia entry", "health advice", "story",
] as const;
export type ReadingKind = typeof READING_KINDS[number];
/** A track lesson's text. In its paragraphs, `[[term]]` or `[[shown text|term]]` marks a word of the lesson's
 *  vocabulary (`term` is the vocabulary entry; `shown text` is how the sentence uses it, such as a plural). */
export type Reading = { title: string; kind: ReadingKind; paragraphs: readonly string[]; summaryVi: string };

/** The licences a real text may come under: each lets the course reuse it, adapted, with a credit. `notice` is the
 *  statement the licence asks the credit to carry: the OGL's own wording, and for CC BY-SA that the adapted text is
 *  shared under the same licence. */
export const READING_LICENCES = {
  "OGL-3.0": { name: "Open Government Licence v3.0", url: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/",
    notice: "Contains public sector information licensed under the Open Government Licence v3.0." },
  "CC-BY-SA-4.0": { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/",
    notice: "This adapted text is shared under CC BY-SA 4.0." },
  "public-domain": { name: "Public domain", url: null, notice: null },
} as const;
export type ReadingLicence = keyof typeof READING_LICENCES;
/** Where a real text comes from: the page it was taken from (publisher, title, address) and its licence. An adapted
 *  text was shortened or simplified for the level, keeping the source's meaning. */
export type ReadingCredit = { publisher: string; title: string; url: string; licence: ReadingLicence; author?: string; isAdapted: boolean };

/** A word a reading explains: what the reading page shows when it is chosen. */
export type GlossaryWord = Pick<EnglishWord, "word" | "ipa" | "partOfSpeech" | "vietnamese" | "definition">;

export const TRUE_FALSE_ANSWERS = ["true", "false", "not given"] as const;
export type TrueFalseAnswer = typeof TRUE_FALSE_ANSWERS[number];
/** The kinds of reading question, as in Cambridge and IELTS reading papers. Paragraphs and sentences count from 1. */
export const READING_QUESTION_TYPES = ["choice", "true-false", "gap", "order", "evidence"] as const;
export type ReadingQuestion =
  /** Multiple choice. */
  | ({ type: "choice" } & Question)
  /** Whether a statement agrees with the text, contradicts it, or is not in it. */
  | { type: "true-false"; statement: string; answer: TrueFalseAnswer; explanation: string }
  /** A sentence with one gap (`___`) to fill with words from the text; any of `answers` is right. */
  | { type: "gap"; sentence: string; answers: readonly string[]; explanation: string }
  /** Events or steps to put in the text's order: `steps` is that order, `shownOrder` how they are offered. */
  | { type: "order"; prompt: string; steps: readonly string[]; shownOrder: readonly string[]; explanation: string }
  /** The sentence of the text that shows something: its paragraph and its place in that paragraph. */
  | { type: "evidence"; prompt: string; paragraph: number; sentence: number; explanation: string };
export type ReadingQuestionType = ReadingQuestion["type"];

/** A passage for reading practice (shared/course/english/readings.json), alongside the track lessons' readings: a real
 *  text with its `credit`, or, without one, a text written for the course. Its marks name words of its glossary. */
export type PracticeReading = Reading & {
  id: string; unitId: string; level: EnglishStage; glossary: readonly GlossaryWord[]; questions: readonly ReadingQuestion[]; credit?: ReadingCredit;
};

/** What a listening script is: a conversation, or one voice speaking (an announcement, a message, a talk). */
export const LISTENING_KINDS = ["conversation", "announcement", "phone message", "talk", "interview"] as const;
export type ListeningKind = typeof LISTENING_KINDS[number];
/** Which kind of voice reads a speaker's lines, so two speakers of a conversation sound different. */
export const SPEAKER_VOICES = ["female", "male"] as const;
export type SpeakerVoice = typeof SPEAKER_VOICES[number];
export type ListeningSpeaker = { name: string; voice: SpeakerVoice };
/** One line of a script; its text may mark words of the glossary, which the transcript explains afterwards. */
export type ListeningLine = { speaker: string; text: string };
/** Listening questions are reading's, except "find the sentence": the learner hears the script, not reads it. */
export type ListeningQuestion = Exclude<ReadingQuestion, { type: "evidence" }>;
/** A script for listening practice (shared/course/english/listening.json), read aloud line by line in a voice per
 *  speaker. `setting` is what the learner is told before listening, as in an exam ("You will hear two friends…"). */
export type PracticeListening = {
  id: string; unitId: string; level: EnglishStage; title: string; kind: ListeningKind; setting: string;
  speakers: readonly ListeningSpeaker[]; lines: readonly ListeningLine[]; glossary: readonly GlossaryWord[];
  questions: readonly ListeningQuestion[]; summaryVi: string;
};

/** What every page listing lessons needs; the lesson page also loads the body. */
export type EnglishLessonSummary = {
  id: string; slug: string; unitId: string; level: EnglishStage; unitNumber: number; lessonNumber: number; isReview: boolean;
  title: string; titleVi: string;
  vocabulary: readonly EnglishWord[]; grammar: readonly GrammarPoint[]; examples: readonly Bilingual[]; dialogue: readonly DialogueLine[];
};
/** `reading` is a track lesson's text (a level's lessons have none). */
export type EnglishLessonBody = { objectives: readonly string[]; reading?: Reading; practice: readonly Question[]; challenge: readonly Question[] };
export type EnglishLesson = EnglishLessonSummary & EnglishLessonBody;

export type EnglishUnit = {
  id: string; level: EnglishStage; number: number; sequence: number; title: string; titleVi: string; description: string;
  lessonIds: readonly string[]; assessmentId: string; published: boolean;
};

/** Assessment questions keep their answer on the server (nihon-api/src/data/imported-english-assessments.json). */
export type EnglishAssessmentQuestion = { id: string; prompt: string; options: readonly string[]; correctIndex: number; explanation: string };
export type EnglishAssessment = { id: string; passPercent: number; questions: readonly EnglishAssessmentQuestion[] };

/** An end-of-level practice exam (shared/course/english/mock-exams.json). Its answers are public, like the lessons':
 *  the server grades it only so the result and its mistakes are saved. */
export type EnglishMockQuestion = { id: string; prompt: string; options: readonly string[]; correctIndex: number; explanation: string };
export type EnglishMockGroup = { instruction: string; passage?: string; questions: readonly EnglishMockQuestion[] };
export type EnglishMockSection = { id: string; title: string; titleVi: string; groups: readonly EnglishMockGroup[] };
export type EnglishMockExam = {
  id: string; level: EnglishLevel; title: string; minutes: number; passPercent: number; sectionMinPercent: number; sections: readonly EnglishMockSection[];
};
