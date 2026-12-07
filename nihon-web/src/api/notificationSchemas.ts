import { z } from "zod";
import { maybe, numeric } from "./responses.ts";

// What the notification endpoints send, checked before the bell and the Notifications page use it. Kept apart from the
// requests so the checks can be tested without the HTTP client.

const NOTIFICATION_KINDS = ["friend_request", "friend_accepted", "support_reply", "achievement", "nudge", "cheer", "challenge", "level_up"] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

const notificationDataSchema = z.object({
  conversationId: maybe(numeric), subject: maybe(z.string()), achievementId: maybe(z.string()), title: maybe(z.string()),
  /** Cheers: what the cheer was for, e.g. "completing 3 lessons". */
  reason: maybe(z.string()),
  /** Challenges. */
  event: maybe(z.enum(["invited", "accepted", "declined", "finished"])), metric: maybe(z.enum(["xp", "lessons"])), days: maybe(numeric),
  outcome: maybe(z.enum(["won", "lost", "tied"])), myScore: maybe(numeric), theirScore: maybe(numeric),
  /** level_up: the level reached. */
  level: maybe(numeric),
});

const notificationSchema = z.object({
  id: numeric, kind: z.enum(NOTIFICATION_KINDS), createdAt: z.string(), read: z.boolean(),
  actor: z.object({ username: z.string(), displayName: z.string() }).nullable(),
  // A notification with nothing more to say may come with no data at all.
  data: notificationDataSchema.nullish().transform(data => data ?? {}),
});
export const notificationPageSchema = z.object({ notifications: z.array(notificationSchema), hasMore: z.boolean(), unread: numeric });
export const unreadCountSchema = z.object({ unread: numeric });

export type AppNotification = z.infer<typeof notificationSchema>;
export type NotificationPage = z.infer<typeof notificationPageSchema>;
