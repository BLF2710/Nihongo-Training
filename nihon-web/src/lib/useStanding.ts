import { useEffect, useState } from "react";
import { fetchProfile } from "../api/profile";
import { hasSession } from "./authStorage";
import { STARTING_STANDING, standingOf } from "./rewardUnlocks";
import type { Standing } from "./rewardUnlocks";

/** The learner's level, rank and started courses, for what learning unlocks. For a guest, and until the profile loads
 *  (or if it can't), only what is open from the start counts, so nothing locked is ever shown as open. */
export function useStanding(): Standing {
  const [standing, setStanding] = useState<Standing>(STARTING_STANDING);
  useEffect(() => {
    if (!hasSession()) return;
    const controller = new AbortController();
    const load = async () => {
      try {
        const profile = await fetchProfile(controller.signal);
        setStanding(standingOf(profile.level, profile.rank, profile.started_courses ?? []));
      } catch (error) {
        if (!controller.signal.aborted) console.error("The learner's level could not be loaded", error);
      }
    };
    void load();
    return () => controller.abort();
  }, []);
  return standing;
}
