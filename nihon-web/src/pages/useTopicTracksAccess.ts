import { useEffect, useState } from "react";
import { fetchUnits } from "../api/units";
import { areTopicTracksOpen } from "../lib/englishStudy";

export type TopicTracksAccess = "checking" | "open" | "locked";

/** Whether the learner may choose a topic track: once C1's units are done (the server locks the tracks' lessons the
 *  same way). Checked only when `isWanted` (a course with tracks); a failed check leaves them locked. */
export function useTopicTracksAccess(isWanted: boolean): TopicTracksAccess {
  const [access, setAccess] = useState<TopicTracksAccess>("checking");
  useEffect(() => {
    if (!isWanted) return;
    const controller = new AbortController();
    fetchUnits(controller.signal).then(units => setAccess(areTopicTracksOpen(units) ? "open" : "locked"))
      .catch(() => { if (!controller.signal.aborted) setAccess("locked"); });
    return () => controller.abort();
  }, [isWanted]);
  return access;
}
