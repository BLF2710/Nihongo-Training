import { useEffect, useState } from "react";
import { apiErrorMessage } from "../../api/errors";
import { fetchEnglishReviewRound } from "../../api/review";
import type { EnglishReviewQuestion } from "../../api/review";

// The failure is kept, not its message, so the message follows the interface language when it changes.
type RoundState = { key: string; questions: EnglishReviewQuestion[] | null; failure: { cause: unknown } | null };

/** A round of the English review for `scope`, drawn by the server (null while loading). A new `roundNumber` draws
 *  again. `loadFailed` is the message when the server gives none. */
export function useEnglishReviewRound(scope: string, roundNumber: number, loadFailed: string) {
  const key = `${scope}:${roundNumber}`;
  const [state, setState] = useState<RoundState>({ key, questions: null, failure: null });
  useEffect(() => {
    const controller = new AbortController();
    fetchEnglishReviewRound(scope, controller.signal).then(questions => setState({ key, questions, failure: null }))
      .catch(cause => { if (!controller.signal.aborted) setState({ key, questions: null, failure: { cause } }); });
    return () => controller.abort();
  }, [key, scope]);
  // What was loaded for another scope or round is not this round's.
  if (state.key !== key) return { questions: null, error: "" };
  return { questions: state.questions, error: state.failure ? apiErrorMessage(state.failure.cause, loadFailed) : "" };
}
