import { useCallback, useEffect, useState } from "react";
import { apiErrorMessage, isUnauthorized } from "../api/errors";
import { fetchStatistics } from "../api/statistics";
import type { StatisticsResponse } from "../api/statistics";

export type StatisticsState = {
  stats: StatisticsResponse | null; isLoading: boolean;
  /** What went wrong, for the learner; `needsSignIn` when their session has run out. */
  error: { message: string; needsSignIn: boolean } | null;
  retry: () => void;
};

/** The learner's kana quiz and English arcade statistics, loaded once, with a way to try again after a failure. */
export function useStatistics(): StatisticsState {
  const [stats, setStats] = useState<StatisticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<StatisticsState["error"]>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    fetchStatistics()
      .then(data => { if (isCurrent) setStats(data); })
      .catch((failure: unknown) => {
        if (!isCurrent) return;
        setError(isUnauthorized(failure)
          ? { message: "Your session has expired. Please sign in to view statistics.", needsSignIn: true }
          : { message: apiErrorMessage(failure, "Failed to load statistics. Please ensure the backend is running."), needsSignIn: false });
      })
      .finally(() => { if (isCurrent) setIsLoading(false); });
    return () => { isCurrent = false; };
  }, [attempt]);

  const retry = useCallback(() => { setIsLoading(true); setError(null); setAttempt(value => value + 1); }, []);
  return { stats, isLoading, error, retry };
}
