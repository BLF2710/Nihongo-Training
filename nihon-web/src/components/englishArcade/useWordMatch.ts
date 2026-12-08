import { useCallback, useEffect, useRef, useState } from "react";
import type { ArcadeLevel, MatchPair } from "../../api/english";
import { accuracyPercent, MATCH_PAIR_COUNT, matchPoints, ROUND_BONUS_POINTS, ROUND_BONUS_SECONDS, shuffled, withBonusTime } from "../../lib/englishArcade";
import { useGameClock } from "./useGameClock";

const RIGHT_PAUSE_MS = 400;
const WRONG_PAUSE_MS = 600;

export type LoadMatchPairs = (level: ArcadeLevel, count: number) => Promise<MatchPair[]>;
/** The pair just tried, shown for a moment before the board moves on. */
export type MatchFeedback = { isRight: boolean; wordId: number; meaningId: number };
export type MatchResult = { score: number; matches: number; tries: number; accuracy: number; bestCombo: number };

/** Word Match: six words and their meanings in two shuffled columns; a cleared board brings a bonus and new words. */
export function useWordMatch(loadPairs: LoadMatchPairs, isPlaying: boolean) {
  const { timeLeft, setTimeLeft } = useGameClock(isPlaying);
  const [words, setWords] = useState<MatchPair[]>([]);
  const [meanings, setMeanings] = useState<MatchPair[]>([]);
  const [matched, setMatched] = useState<ReadonlySet<number>>(new Set());
  const [chosenWord, setChosenWord] = useState<number | null>(null);
  const [chosenMeaning, setChosenMeaning] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<MatchFeedback | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [tries, setTries] = useState(0);
  const [matches, setMatches] = useState(0);
  const [roundsCleared, setRoundsCleared] = useState(0);
  const settings = useRef<{ level: ArcadeLevel; seconds: number }>({ level: "all", seconds: 0 });

  const showPairs = useCallback((pairs: readonly MatchPair[]) => {
    setWords(shuffled(pairs));
    setMeanings(shuffled(pairs));
    setMatched(new Set());
    setChosenWord(null);
    setChosenMeaning(null);
    setFeedback(null);
  }, []);

  /** Loads the first words and resets the score; false when the course gave no words. */
  const start = async (level: ArcadeLevel, seconds: number): Promise<boolean> => {
    const pairs = await loadPairs(level, MATCH_PAIR_COUNT);
    if (!pairs.length) return false;
    settings.current = { level, seconds };
    showPairs(pairs);
    setScore(0); setCombo(0); setBestCombo(0); setTries(0); setMatches(0); setRoundsCleared(0);
    setTimeLeft(seconds);
    return true;
  };

  const tryPair = (wordId: number, meaningId: number) => {
    const isRight = wordId === meaningId;
    setTries(count => count + 1);
    setFeedback({ isRight, wordId, meaningId });
    if (!isRight) { setCombo(0); return; }
    setScore(points => points + matchPoints(combo));
    setMatches(count => count + 1);
    setCombo(combo + 1);
    setBestCombo(best => Math.max(best, combo + 1));
  };

  const canChoose = (pairId: number) => isPlaying && timeLeft > 0 && feedback === null && !matched.has(pairId);

  const chooseWord = (pairId: number) => {
    if (!canChoose(pairId)) return;
    setChosenWord(pairId);
    if (chosenMeaning !== null) tryPair(pairId, chosenMeaning);
  };

  const chooseMeaning = (pairId: number) => {
    if (!canChoose(pairId)) return;
    setChosenMeaning(pairId);
    if (chosenWord !== null) tryPair(chosenWord, pairId);
  };

  // A cleared board: the bonus, extra time and a fresh set of words. If they can't be loaded, the game ends there.
  const clearRound = useCallback(async () => {
    setScore(points => points + ROUND_BONUS_POINTS);
    setTimeLeft(seconds => withBonusTime(seconds, ROUND_BONUS_SECONDS, settings.current.seconds));
    setRoundsCleared(count => count + 1);
    try {
      showPairs(await loadPairs(settings.current.level, MATCH_PAIR_COUNT));
    } catch (error) {
      console.error("Word Match could not load new words:", error);
      setTimeLeft(0);
    }
  }, [loadPairs, setTimeLeft, showPairs]);

  // A tried pair stays on show for a moment: a right one then joins the matched pairs, a wrong one is let go.
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => {
      setFeedback(null);
      setChosenWord(null);
      setChosenMeaning(null);
      if (!feedback.isRight) return;
      const nowMatched = new Set([...matched, feedback.wordId]);
      setMatched(nowMatched);
      if (nowMatched.size === words.length) void clearRound();
    }, feedback.isRight ? RIGHT_PAUSE_MS : WRONG_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [feedback, matched, words.length, clearRound]);

  const result: MatchResult = { score, matches, tries, accuracy: accuracyPercent(matches, tries), bestCombo };
  return {
    start, chooseWord, chooseMeaning,
    words, meanings, matched, chosenWord, chosenMeaning, feedback,
    score, combo, timeLeft, roundsCleared, result,
    isOver: timeLeft === 0,
  };
}
