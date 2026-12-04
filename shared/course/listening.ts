// What a listening script is made of, shared by both courses: the English and Japanese Listen & answer pages read
// scripts aloud line by line, a browser voice per speaker. Type-only on the site; the importers also use the constants.
import type { ReadingQuestion, StoredReadingQuestion } from "./readingQuestions.ts";

/** What a listening script is: a conversation, or one voice speaking (an announcement, a message, a talk). */
export const LISTENING_KINDS = ["conversation", "announcement", "phone message", "talk", "interview"] as const;
export type ListeningKind = typeof LISTENING_KINDS[number];
/** Which kind of voice reads a speaker's lines, so two speakers of a conversation sound different. */
export const SPEAKER_VOICES = ["female", "male"] as const;
export type SpeakerVoice = typeof SPEAKER_VOICES[number];
export type ListeningSpeaker = { name: string; voice: SpeakerVoice };
/** One line of a script, said by one of the script's speakers. */
export type ListeningLine = { speaker: string; text: string };
/** Listening questions are reading's, except "find the sentence": the learner hears the script, not reads it. */
export type ListeningQuestion = Exclude<ReadingQuestion, { type: "evidence" }>;

/** The Japanese course's levels that have listening scripts. */
export type JapaneseListeningLevel = "N5" | "N4" | "N3";
/** A Japanese line: its text carries furigana (<ruby>…<rt>…</rt></ruby>), and its English is shown after the questions. */
export type JapaneseListeningLine = ListeningLine & { en: string };
/** A Japanese Listen & answer script (shared/course/japanese-listening.json, built by
 *  scripts/import-japanese-listening.mjs). Its questions are stored as a review lesson's reading questions are (a
 *  multiple-choice question may leave out its type; an order question has no shuffled order yet). `title`, `setting`
 *  and `summary` are in English, the language of the course's instructions. */
export type JapanesePracticeListening = {
  id: string; unitId: string; level: JapaneseListeningLevel; title: string; kind: ListeningKind; setting: string;
  speakers: readonly ListeningSpeaker[]; lines: readonly JapaneseListeningLine[];
  questions: readonly Exclude<StoredReadingQuestion, { type: "evidence" }>[]; summary: string;
};
