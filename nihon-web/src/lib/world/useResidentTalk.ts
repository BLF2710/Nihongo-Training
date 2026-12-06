// Talking to an island's residents: E next to one shows what they say, E again (or walking off) puts it away.
import { useCallback, useMemo, useState } from "react";
import type { Talker } from "./townLife.ts";

/** `nearby` is the talker the traveller stands by, if any. What's said shows only while they're still by its speaker. */
export function useResidentTalk(nearby: Talker | null) {
  const [openId, setOpenId] = useState<string | null>(null);
  const saying = nearby && nearby.id === openId ? nearby : null;
  const toggle = useCallback(() => {
    if (!nearby) return;
    setOpenId(current => current === nearby.id ? null : nearby.id);
  }, [nearby]);
  return useMemo(() => ({ saying, toggle }), [saying, toggle]);
}
