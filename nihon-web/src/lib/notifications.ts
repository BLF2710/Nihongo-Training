import type { AppNotification } from "../api/notificationSchemas.ts";
import { en } from "../i18n/notifications/en.ts";

// Where a notification leads and how long ago something happened, as data; the words are in the notification
// catalogs (i18n/notifications), so each interface language says them its own way.

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
/** Older than this, a time is shown as its date. */
const DAYS_SHOWN_AS_AGO = 7;
const MS_PER_MINUTE = 60_000;

/** How long ago something happened, in the largest unit that fits; a week or more reads as the date. */
export type Elapsed =
  | { unit: "now" }
  | { unit: "minutes" | "hours" | "days"; amount: number }
  | { unit: "date"; date: Date };

export function elapsedSince(iso: string, now = Date.now()): Elapsed {
  const minutes = Math.round((now - new Date(iso).getTime()) / MS_PER_MINUTE);
  if (minutes < 1) return { unit: "now" };
  if (minutes < MINUTES_PER_HOUR) return { unit: "minutes", amount: minutes };
  const hours = Math.round(minutes / MINUTES_PER_HOUR);
  if (hours < HOURS_PER_DAY) return { unit: "hours", amount: hours };
  const days = Math.round(hours / HOURS_PER_DAY);
  return days < DAYS_SHOWN_AS_AGO ? { unit: "days", amount: days } : { unit: "date", date: new Date(iso) };
}

/** "just now", "5 min ago", "3 h ago", "2 days ago", then the date: in English, for pages not yet translated. */
export const timeAgo = (iso: string, now = Date.now()) => en.timeAgo(elapsedSince(iso, now));

/** A notification's icon and the page it opens. */
export function notificationLink(item: AppNotification): { icon: string; href: string } {
  switch (item.kind) {
    case "friend_request": return { icon: "👋", href: "/friends" };
    case "friend_accepted": return { icon: "🤝", href: item.actor ? `/u/${encodeURIComponent(item.actor.username)}` : "/friends" };
    case "support_reply": return { icon: "🛟", href: item.data.conversationId ? `/support/${item.data.conversationId}` : "/support" };
    case "achievement": return { icon: "🏆", href: "/achievements" };
    case "level_up": return { icon: "⭐", href: "/achievements" };
    case "nudge": return { icon: "👉", href: "/" };
    case "cheer": return { icon: "🎉", href: "/friends" };
    case "challenge": return { icon: "⚔️", href: "/friends#challenges" };
  }
}
