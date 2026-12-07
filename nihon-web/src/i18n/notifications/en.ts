import type { AppNotification } from "../../api/notificationSchemas.ts";
import type { Elapsed } from "../../lib/notifications.ts";
import { selectPlural } from "../plural.ts";

// Notifications in English: what each one says, how long ago, the Notifications page and the live friend toasts.
// This catalog defines the shape every other locale's must match.

type ChallengeData = AppNotification["data"];
const DEFAULT_CHALLENGE_DAYS = 7;
const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

const whoOf = (item: AppNotification) => item.actor ? `${item.actor.displayName} (@${item.actor.username})` : "A learner";

function describeChallenge(who: string, data: ChallengeData): string {
  const goal = data.metric === "lessons" ? "most lessons" : "most XP";
  const unit = data.metric === "lessons" ? "lessons" : "XP";
  switch (data.event) {
    case "invited": return `${who} challenged you: ${goal} in ${data.days ?? DEFAULT_CHALLENGE_DAYS} days.`;
    case "accepted": return `${who} accepted your challenge. It has started!`;
    case "declined": return `${who} declined your challenge.`;
    case "finished": {
      const score = `${data.myScore ?? 0} to ${data.theirScore ?? 0} ${unit}`;
      if (data.outcome === "won") return `You won your challenge with ${who}, ${score}!`;
      if (data.outcome === "lost") return `${who} won your challenge, ${score}.`;
      return `Your challenge with ${who} ended in a tie, ${score}.`;
    }
    default: return `${who} sent you a challenge.`;
  }
}

export const en = {
  /** What a notification says. */
  describe(item: AppNotification): string {
    const who = whoOf(item);
    switch (item.kind) {
      case "friend_request": return `${who} sent you a friend request.`;
      case "friend_accepted": return `${who} accepted your friend request.`;
      case "support_reply": return `Support replied to “${item.data.subject || "your request"}”.`;
      case "achievement": return `You earned an achievement: ${item.data.title || "a new achievement"}.`;
      case "level_up": return `You reached level ${item.data.level ?? "up"}!`;
      case "nudge": return `${who} nudged you: time to study today!`;
      case "cheer": return `${who} cheered you on${item.data.reason ? ` for ${item.data.reason}` : ""}.`;
      case "challenge": return describeChallenge(who, item.data);
    }
  },
  timeAgo(elapsed: Elapsed): string {
    switch (elapsed.unit) {
      case "now": return "just now";
      case "minutes": return `${elapsed.amount} min ago`;
      case "hours": return `${elapsed.amount} h ago`;
      case "days": return `${elapsed.amount} ${selectPlural("en", elapsed.amount, { one: "day", other: "days" })} ago`;
      // The browser's own way of writing dates, as before the interface could be translated.
      case "date": return elapsed.date.toLocaleDateString(undefined, DATE_FORMAT);
    }
  },
  /** The full date and time, shown on hover. */
  fullTime: (date: Date) => date.toLocaleString(),

  page: {
    title: "Notifications",
    intro: "Friend requests, replies from support and achievements from the last 6 months.",
    loadFailed: "Could not load your notifications.",
    olderFailed: "Could not load older notifications.",
    tryAgain: "Try again",
    loading: "Loading notifications…",
    emptyTitle: "No notifications yet",
    emptyDetail: "You'll see friend requests, replies from support and new achievements here.",
    isNew: "New",
    loadingMore: "Loading…",
    loadOlder: "Load older notifications",
    /** Split around the link to the Friends page. */
    friendsHint: { before: "Friend requests can be answered on the ", link: "Friends", after: " page." },
  },

  toasts: {
    requested: (person: string) => `${person} sent you a friend request.`,
    accepted: (person: string) => `${person} accepted your friend request.`,
    viewRequests: "View requests",
    viewProfile: "View profile",
    dismiss: "Dismiss",
    dismissWhat: " notification",
  },
};

export type NotificationMessages = typeof en;
