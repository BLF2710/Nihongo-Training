import { useEffect, useState } from "react";

const TICK_MS = 1000;

/** A game's countdown in whole seconds: it ticks while the game is being played and stops at zero. */
export function useGameClock(isPlaying: boolean) {
  const [timeLeft, setTimeLeft] = useState(0);
  const isTicking = isPlaying && timeLeft > 0;
  useEffect(() => {
    if (!isTicking) return;
    const timer = setInterval(() => setTimeLeft(seconds => Math.max(0, seconds - 1)), TICK_MS);
    return () => clearInterval(timer);
  }, [isTicking]);
  return { timeLeft, setTimeLeft };
}
