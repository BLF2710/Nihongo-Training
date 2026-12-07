// Notifications: how long ago, where each one leads, and what it says in English (unchanged) and Vietnamese.
// Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { elapsedSince, notificationLink, timeAgo } from "../src/lib/notifications.ts";
import { en } from "../src/i18n/notifications/en.ts";
import { vi } from "../src/i18n/notifications/vi.ts";

const NOW = Date.parse("2026-12-07T12:00:00Z");
const ago = (minutes) => new Date(NOW - minutes * 60_000).toISOString();
const actor = { username: "minh", displayName: "Minh" };
const note = (kind, data = {}, withActor = true) => ({ id: 1, kind, createdAt: ago(5), read: false, actor: withActor ? actor : null, data });

test("says how long ago in the largest unit that fits", () => {
  assert.deepEqual([0, 5, 180, 2 * 24 * 60].map(minutes => elapsedSince(ago(minutes), NOW)),
    [{ unit: "now" }, { unit: "minutes", amount: 5 }, { unit: "hours", amount: 3 }, { unit: "days", amount: 2 }]);
});

test("shows a week or more as the date", () => {
  assert.equal(elapsedSince(ago(8 * 24 * 60), NOW).unit, "date");
});

test("keeps the English times as they were", () => {
  assert.deepEqual([0, 5, 180, 24 * 60, 2 * 24 * 60].map(minutes => timeAgo(ago(minutes), NOW)),
    ["just now", "5 min ago", "3 h ago", "1 day ago", "2 days ago"]);
});

test("says the times in Vietnamese", () => {
  assert.deepEqual([0, 5, 180, 2 * 24 * 60].map(minutes => vi.timeAgo(elapsedSince(ago(minutes), NOW))),
    ["vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước"]);
});

test("keeps the English wording of every kind as it was (a nudge names no course)", () => {
  assert.deepEqual([
    note("friend_request"), note("friend_accepted"), note("support_reply", { subject: "Login" }), note("achievement", { title: "First steps" }),
    note("level_up", { level: 4 }), note("nudge"), note("cheer", { reason: "completing 3 lessons" }),
    note("challenge", { event: "invited", metric: "lessons", days: 5 }), note("challenge", { event: "finished", outcome: "won", myScore: 9, theirScore: 4 }),
  ].map(en.describe), [
    "Minh (@minh) sent you a friend request.", "Minh (@minh) accepted your friend request.", "Support replied to “Login”.",
    "You earned an achievement: First steps.", "You reached level 4!", "Minh (@minh) nudged you: time to study today!",
    "Minh (@minh) cheered you on for completing 3 lessons.", "Minh (@minh) challenged you: most lessons in 5 days.",
    "You won your challenge with Minh (@minh), 9 to 4 XP!",
  ]);
});

const EVERY_KIND = [
  note("friend_request"), note("friend_accepted", {}, false), note("support_reply"), note("achievement"), note("level_up"), note("level_up", { level: 2 }),
  note("nudge"), note("cheer"), ...["invited", "accepted", "declined", undefined].map(event => note("challenge", { event })),
  ...["won", "lost", "tied"].map(outcome => note("challenge", { event: "finished", outcome, metric: "lessons" })),
];

test("words every kind of notification in Vietnamese", () => {
  for (const item of EVERY_KIND) assert.ok(vi.describe(item) && vi.describe(item) !== en.describe(item), `${item.kind} ${JSON.stringify(item.data)}`);
});

test("keeps names as they are in Vietnamese", () => {
  assert.equal(vi.describe(note("friend_request")), "Minh (@minh) đã gửi cho bạn lời mời kết bạn.");
  assert.equal(vi.describe(note("nudge", {}, false)), "Một học viên nhắc bạn: hôm nay học bài thôi!");
});

test("opens the page each notification is about", () => {
  assert.deepEqual([note("friend_accepted"), note("friend_accepted", {}, false), note("support_reply", { conversationId: 12 }), note("challenge")].map(item => notificationLink(item).href),
    ["/u/minh", "/friends", "/support/12", "/friends#challenges"]);
});

/** Every entry's path in a catalog, with what kind of value it holds. */
const entriesOf = (catalog, prefix = "") => Object.entries(catalog).flatMap(([key, value]) =>
  value !== null && typeof value === "object" ? entriesOf(value, `${prefix}${key}.`) : [`${prefix}${key}:${typeof value}`]);

test("the Vietnamese notifications catalog has every entry the English one has", () => {
  assert.deepEqual(entriesOf(vi).sort(), entriesOf(en).sort());
});
