import { arcadeWords, drawWords, isArcadeLevel, isScrambleWord, scrambleLetters } from "../learning/arcadeWords";
import { insertGameScore } from "../repositories/game-score.repository";
import { HttpError } from "../utils/http-error";
import { currentLessons } from "./english-review.service";
import { rewardActivity } from "./gamification.service";
import type { Reward } from "./gamification.service";

// The English Arcade: Word Match and Word Scramble use the course's own words, from the level or topic track the
// learner picks (or all of them), as the lessons show them (published edits included).

export type GameResult = {
  gameType?: string;
  score?: number;
  accuracy?: number;
  timeTakenSeconds?: number;
  difficulty?: string;
  sessionId?: unknown;
};

const LEVEL_HINT = "Choose a level (a2, b1, b2, c1), a topic track (it, business, academic, life, earth, society) or all.";

async function wordsOf(level: unknown) {
  if (!isArcadeLevel(level)) throw new HttpError(400, LEVEL_HINT);
  return arcadeWords(await currentLessons(), level);
}

/** Word Match: `count` words of the level with their definitions. */
export async function buildWordMatchGame(level: unknown, count: number) {
  const words = drawWords(await wordsOf(level), count, Math.random);
  return { pairs: words.map(({ id, word, definition, category, level: wordLevel }) => ({ id, word, definition, category, level: wordLevel })) };
}

/** Word Scramble: `count` single words of the level, their letters shuffled; the hint is the Vietnamese meaning. */
export async function buildWordScrambleGame(level: unknown, count: number) {
  const words = drawWords((await wordsOf(level)).filter(isScrambleWord), count, Math.random);
  return {
    questions: words.map(({ id, word, definition, vietnamese, category, level: wordLevel }) => ({
      id, wordLength: word.length, scrambledLetters: scrambleLetters(word, Math.random), originalWord: word,
      definition, hint: vietnamese, category, level: wordLevel,
    })),
  };
}

/** Saves a signed-in player's result once per session and rewards it; guests are never recorded. */
export async function recordGameResult(userId: number | undefined, result: GameResult): Promise<{ recorded: boolean; reward: Reward | null }> {
  if (!userId) return { recorded: false, reward: null };
  const scoreId = await insertGameScore(userId, {
    gameType: result.gameType || "unknown",
    score: result.score || 0,
    accuracy: result.accuracy || 0,
    difficulty: result.difficulty || "all",
    timeTakenSeconds: result.timeTakenSeconds || 0,
    sessionId: typeof result.sessionId === "string" && result.sessionId.length > 0 ? result.sessionId : null
  });
  if (scoreId === null) return { recorded: false, reward: null };
  return { recorded: true, reward: await rewardActivity(Number(userId), "game", `game-score:${scoreId}`) };
}
