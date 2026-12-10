import { createElement } from "react";
import RubyText from "../RubyText";
import { japanesePassageSentences, normalizeJapaneseAnswer } from "../../lib/japaneseReadingText";
import { normalisedMatcher } from "../../lib/answerMatching";
import type { ReadingLanguage } from "../../lib/readingLanguage";

/** The reading question cards for a Japanese passage: furigana shown or hidden as the page's switch says, sentences
 *  ending at 。, and typed answers compared ignoring width and spaces. */
export function japaneseReadingLanguage(showReadings: boolean): ReadingLanguage {
  return {
    lang: "ja",
    Text: ({ text }) => createElement(RubyText, { text, showReadings }),
    sentencesOf: japanesePassageSentences,
    answerMatcher: normalisedMatcher(normalizeJapaneseAnswer),
  };
}
