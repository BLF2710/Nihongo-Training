import { useCallback, useEffect, useRef, useState } from "react";
import type { ArcadeLevel, ScrambleQuestion } from "../../api/english";
import { accuracyPercent, isSpelledRight, SCRAMBLE_BONUS_SECONDS, SCRAMBLE_WORD_COUNT, scramblePoints, tileForKey, withBonusTime } from "../../lib/englishArcade";
import { useGameClock } from "./useGameClock";

const RIGHT_PAUSE_MS = 600;
const WRONG_PAUSE_MS = 700;
const TAKE_BACK_KEY = "Backspace";

export type LoadScrambleWords = (level: ArcadeLevel, count: number) => Promise<ScrambleQuestion[]>;
export type ScrambleFeedback = "right" | "wrong";
export type ScrambleResult = { score: number; solved: number; seen: number; accuracy: number; bestStreak: number };

/** Word Scramble: one word at a time, spelled by picking its jumbled letter tiles (by tap or by key). */
export function useWordScramble(loadWords: LoadScrambleWords, isPlaying: boolean) {
  const { timeLeft, setTimeLeft } = useGameClock(isPlaying);
  const [words, setWords] = useState<ScrambleQuestion[]>([]);
  const [index, setIndex] = useState(0);
  /** The tiles picked so far, by their place among the jumbled letters, in the order they were picked. */
  const [picked, setPicked] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<ScrambleFeedback | null>(null);
  const [isHintShown, setIsHintShown] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [solved, setSolved] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const seconds = useRef(0);

  const current: ScrambleQuestion | undefined = words[index];
  const isOutOfWords = words.length > 0 && index >= words.length;

  /** Loads the words and resets the score; false when the course gave no words. */
  const start = async (level: ArcadeLevel, duration: number): Promise<boolean> => {
    const loaded = await loadWords(level, SCRAMBLE_WORD_COUNT);
    if (!loaded.length) return false;
    seconds.current = duration;
    setWords(loaded); setIndex(0); setPicked([]); setFeedback(null); setIsHintShown(false);
    setScore(0); setStreak(0); setBestStreak(0); setSolved(0); setSkipped(0);
    setTimeLeft(duration);
    return true;
  };

  const canAnswer = isPlaying && timeLeft > 0 && feedback === null && current !== undefined;

  const judge = (word: ScrambleQuestion, tiles: readonly number[]) => {
    if (!isSpelledRight(word.scrambledLetters, tiles, word.originalWord)) {
      setFeedback("wrong");
      setStreak(0);
      return;
    }
    setFeedback("right");
    setScore(points => points + scramblePoints(streak));
    setStreak(streak + 1);
    setBestStreak(best => Math.max(best, streak + 1));
    setSolved(count => count + 1);
    setTimeLeft(left => withBonusTime(left, SCRAMBLE_BONUS_SECONDS, seconds.current));
  };

  const pick = (tile: number) => {
    if (!canAnswer || picked.includes(tile)) return;
    const next = [...picked, tile];
    setPicked(next);
    if (next.length === current.originalWord.length) judge(current, next);
  };

  /** Puts the letter in the given answer slot back among the tiles. */
  const takeBack = (slot: number) => {
    if (!canAnswer) return;
    setPicked(previous => previous.filter((_, position) => position !== slot));
  };

  /** A key pressed while playing: a letter picks a tile showing it, Backspace takes the last letter back. */
  const typeKey = (key: string) => {
    if (!current) return;
    if (key === TAKE_BACK_KEY) { takeBack(picked.length - 1); return; }
    const tile = tileForKey(key, current.scrambledLetters, picked);
    if (tile !== null) pick(tile);
  };

  const showNext = useCallback(() => {
    setIndex(position => position + 1);
    setPicked([]);
    setIsHintShown(false);
    setFeedback(null);
  }, []);

  const skip = () => {
    if (!canAnswer) return;
    setSkipped(count => count + 1);
    setStreak(0);
    showNext();
  };

  // A right answer stays on show for a moment before the next word; a wrong one is cleared to try again.
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => {
      if (feedback === "right") { showNext(); return; }
      setPicked([]);
      setFeedback(null);
    }, feedback === "right" ? RIGHT_PAUSE_MS : WRONG_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [feedback, showNext]);

  const seen = solved + skipped;
  const result: ScrambleResult = { score, solved, seen, accuracy: accuracyPercent(solved, seen), bestStreak };
  return {
    start, pick, takeBack, typeKey, skip, showHint: () => setIsHintShown(true),
    current, index, total: words.length, picked, feedback, isHintShown,
    score, streak, timeLeft, result,
    isOutOfWords, isOver: timeLeft === 0 || isOutOfWords,
  };
}
