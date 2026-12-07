// Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_INTERFACE_LOCALE, parseInterfaceLocale } from "../src/i18n/locale.ts";
import { selectPlural } from "../src/i18n/plural.ts";
import { en } from "../src/i18n/dashboard/en.ts";
import { vi } from "../src/i18n/dashboard/vi.ts";
import { en as menuEn } from "../src/i18n/menu/en.ts";
import { vi as menuVi } from "../src/i18n/menu/vi.ts";

// The interface language: the saved choice, plural forms, and the English dashboard's catalogs.

test("reads a saved interface language, and anything unknown as English", () => {
  assert.deepEqual(["vi", "en", "fr", null, 3].map(parseInterfaceLocale), ["vi", "en", DEFAULT_INTERFACE_LOCALE, DEFAULT_INTERFACE_LOCALE, DEFAULT_INTERFACE_LOCALE]);
});

test("chooses the English singular for one and the plural otherwise", () => {
  const forms = { one: "day", other: "days" };
  assert.deepEqual([0, 1, 2].map(count => selectPlural("en", count, forms)), ["days", "day", "days"]);
});

test("uses Vietnamese's single form for every count", () => {
  assert.deepEqual([1, 2].map(count => selectPlural("vi", count, { other: "ngày" })), ["ngày", "ngày"]);
});

/** Every entry's path in a catalog, with what kind of value it holds. */
const entriesOf = (catalog, prefix = "") => Object.entries(catalog).flatMap(([key, value]) =>
  value !== null && typeof value === "object" ? entriesOf(value, `${prefix}${key}.`) : [`${prefix}${key}:${typeof value}`]);

test("the Vietnamese dashboard catalog has every entry the English one has", () => {
  assert.deepEqual(entriesOf(vi).sort(), entriesOf(en).sort());
});

test("the Vietnamese menu catalog has every entry the English one has", () => {
  assert.deepEqual(entriesOf(menuVi).sort(), entriesOf(menuEn).sort());
});

test("names every course in the menu in both languages", () => {
  assert.deepEqual(Object.keys(menuVi.courses.names).sort(), Object.keys(menuEn.courses.names).sort());
});

test("counts the menu's friend requests with the right English form", () => {
  assert.deepEqual([1, 2].map(menuEn.notifications.requestsWaiting), ["1 friend request waiting", "2 friend requests waiting"]);
});

/** Every text in a catalog, by its path. */
const textsOf = (catalog, prefix = "") => Object.entries(catalog).flatMap(([key, value]) =>
  typeof value === "string" ? [[`${prefix}${key}`, value]] : value !== null && typeof value === "object" ? textsOf(value, `${prefix}${key}.`) : []);

test("no dashboard or menu text is left empty, except the loading card's detail line", () => {
  const empty = [en, vi, menuEn, menuVi].flatMap(catalog => textsOf(catalog).filter(([path, text]) => text === "" && path !== "nextStep.loading.detail"));
  assert.deepEqual(empty, []);
});

const unit = { id: "english-a2-unit-2", number: 2, title: "At home", allowed: true, completed: false, completedLessons: 1, totalLessons: 3, assessmentUnlocked: false, assessmentPassed: false, lessons: [] };
const PLAN = [
  { kind: "lesson", icon: "", href: "/a", lessonTitle: "Rooms", unitNumber: 2 },
  { kind: "unit-test", icon: "", href: "/b", unitNumber: 2 },
  { kind: "flashcards", icon: "", href: "/c", cardsDue: 1 },
  { kind: "flashcards", icon: "", href: "/c", cardsDue: null },
  { kind: "review", icon: "", href: "/d", unitNumber: 2 },
  { kind: "listening", icon: "", href: "/e", unitNumber: 2 },
  { kind: "speaking", icon: "", href: "/f", unitNumber: 2 },
];

test("words every kind of suggestion for today in both languages", () => {
  for (const catalog of [en, vi]) for (const item of PLAN) {
    const { title, detail } = catalog.today.describe(item);
    assert.ok(title && detail, `${item.kind} has a title and detail`);
  }
});

test("keeps a lesson's English title as it is in Vietnamese", () => {
  assert.equal(vi.today.describe(PLAN[0]).title, "Rooms");
  assert.equal(vi.nextStep.heading({ kind: "lesson", unit, lesson: { slug: "rooms", title: "Rooms", allowed: true, completed: false }, href: "/a" }, false).title, "Rooms");
});

test("counts flashcards with the right English form", () => {
  assert.equal(en.today.describe({ ...PLAN[2], cardsDue: 1 }).detail, "1 card ready");
  assert.equal(en.today.describe({ ...PLAN[2], cardsDue: 3 }).detail, "3 cards ready");
});
