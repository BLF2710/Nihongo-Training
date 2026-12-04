import { createContext, useContext } from "react";
import type { ComponentType } from "react";
import { normalizeTypedAnswer, passageSentences } from "../../../shared/course/english/readingText.ts";
import type { PassageSentence } from "./readingQuestions";

// What the reading question cards need to know about the passage's language: how to show its text (Japanese carries
// furigana markup), how it splits into sentences, and how a typed answer is compared. English unless a page says otherwise.

export type ReadingLanguage = {
  lang: string; Text: ComponentType<{ text: string }>;
  sentencesOf: (paragraphs: readonly string[]) => PassageSentence[]; normalizeAnswer: (text: string) => string;
};

const PlainText = ({ text }: { text: string }) => text;
export const ENGLISH_READING: ReadingLanguage = { lang: "en-GB", Text: PlainText, sentencesOf: passageSentences, normalizeAnswer: normalizeTypedAnswer };

export const ReadingLanguageContext = createContext<ReadingLanguage>(ENGLISH_READING);
export const useReadingLanguage = () => useContext(ReadingLanguageContext);
