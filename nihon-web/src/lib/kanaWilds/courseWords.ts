import { COURSE_VOCABULARY } from "../../data/courseVocabulary";
import { isTileKana } from "./gojuon";
import { collectBattleWords } from "./words";

/** Every word of the course (all levels) that basic hiragana can spell: what wild kana attack with, and their pool. */
export const COURSE_BATTLE_WORDS = collectBattleWords(COURSE_VOCABULARY);

/** Every word of the course that tiles can spell once kana evolve: basic and voiced hiragana. */
export const EVERY_TILE_WORD = collectBattleWords(COURSE_VOCABULARY, isTileKana);
