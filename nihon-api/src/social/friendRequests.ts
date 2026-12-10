// Time rules for friend requests and the friends' leaderboard. Pure: the caller passes the current time.
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** After a request is declined, its sender waits this long before asking the same person again. */
export const DECLINE_COOL_DOWN_MS = MS_PER_DAY;
/** The leaderboard ranks the last week. */
export const LEADERBOARD_DAYS = 7;

/** Whether a request declined at `respondedAt` is still too recent to send another. */
export function isInDeclineCoolDown(respondedAt: Date | null, now: Date): boolean {
  return respondedAt !== null && now.getTime() - respondedAt.getTime() < DECLINE_COOL_DOWN_MS;
}

/** The week the leaderboard covers, ending now. */
export function leaderboardPeriod(now: Date): { from: Date; to: Date } {
  return { from: new Date(now.getTime() - LEADERBOARD_DAYS * MS_PER_DAY), to: new Date(now.getTime()) };
}
