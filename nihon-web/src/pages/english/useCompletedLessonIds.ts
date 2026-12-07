import { useEffect, useState } from "react";
import { apiErrorMessage } from "../../api/errors";
import { fetchUnits } from "../../api/units";

/** The ids of the lessons the learner has completed (null while loading), for the tools that practise them.
 *  `loadFailed` is the message when the server gives none. */
export function useCompletedLessonIds(loadFailed: string) {
  const [completed, setCompleted] = useState<ReadonlySet<string> | null>(null);
  // The failure is kept, not its message, so the message follows the interface language when it changes.
  const [failure, setFailure] = useState<{ cause: unknown } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchUnits(controller.signal).then(units => setCompleted(new Set(units.flatMap(unit => unit.lessons.filter(lesson => lesson.completed).map(lesson => lesson.id)))))
      .catch(cause => { if (!controller.signal.aborted) setFailure({ cause }); });
    return () => controller.abort();
  }, []);
  return { completed, error: failure ? apiErrorMessage(failure.cause, loadFailed) : "" };
}
