import { exactMatcher, normaliseText } from "./answerMatching.ts";
import type { AnswerMatcher } from "./answerMatching.ts";

// Romaji spellings of the same kana in Hepburn, Kunrei-shiki and Nihon-shiki.
const ROMAJI_ALIASES: Record<string, string[]> = {
  shi: ["si", "shi"],
  si: ["si", "shi"],
  chi: ["ti", "chi"],
  ti: ["ti", "chi"],
  tsu: ["tu", "tsu"],
  tu: ["tu", "tsu"],
  fu: ["hu", "fu"],
  hu: ["hu", "fu"],
  ji: ["zi", "ji"],
  zi: ["zi", "ji"],
  sha: ["sya", "sha"],
  shu: ["syu", "shu"],
  sho: ["syo", "sho"],
  cha: ["tya", "cha"],
  chu: ["tyu", "chu"],
  cho: ["tyo", "cho"],
  ja: ["zya", "ja", "jya"],
  ju: ["zyu", "ju", "jyu"],
  jo: ["zyo", "jo", "jyo"]
};

/** A kana's reading typed in any of the romanisation systems counts as right. */
export const romajiMatcher: AnswerMatcher = {
  matches: (expected, given) =>
    exactMatcher.matches(expected, given) || (ROMAJI_ALIASES[normaliseText(expected)]?.includes(normaliseText(given)) ?? false),
};
