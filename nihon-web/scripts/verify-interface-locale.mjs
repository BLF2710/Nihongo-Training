// Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_INTERFACE_LOCALE, parseInterfaceLocale } from "../src/i18n/locale.ts";
import { selectPlural } from "../src/i18n/plural.ts";
import { en } from "../src/i18n/dashboard/en.ts";
import { vi } from "../src/i18n/dashboard/vi.ts";
import { en as menuEn } from "../src/i18n/menu/en.ts";
import { vi as menuVi } from "../src/i18n/menu/vi.ts";
import { en as lessonEn } from "../src/i18n/lesson/en.ts";
import { vi as lessonVi } from "../src/i18n/lesson/vi.ts";
import { dialoguePagesOf } from "../src/lib/dialoguePages.ts";
import { en as studyEn } from "../src/i18n/study/en.ts";
import { vi as studyVi } from "../src/i18n/study/vi.ts";
import { en as arcadeEn } from "../src/i18n/arcade/en.ts";
import { vi as arcadeVi } from "../src/i18n/arcade/vi.ts";
import { en as statisticsEn } from "../src/i18n/statistics/en.ts";
import { vi as statisticsVi } from "../src/i18n/statistics/vi.ts";
import { en as assistantEn } from "../src/i18n/assistant/en.ts";
import { vi as assistantVi } from "../src/i18n/assistant/vi.ts";
import { en as socialEn } from "../src/i18n/social/en.ts";
import { vi as socialVi } from "../src/i18n/social/vi.ts";
import { formatInterval, intervalOf } from "../src/lib/srsIntervals.ts";
import { recognitionErrorMessage } from "../src/services/japaneseSpeechRecognition.ts";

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

test("the Vietnamese lesson catalog has every entry the English one has", () => {
  assert.deepEqual(entriesOf(lessonVi).sort(), entriesOf(lessonEn).sort());
});

test("keeps the English lesson-complete messages as they were", () => {
  assert.deepEqual([{ kind: "level", from: 2, to: 3 }, { kind: "rank", from: "Novice", to: "Explorer" }, { kind: "achievement" }].map(lessonEn.celebration),
    ["LEVEL UP! Level 2 → Level 3", "RANK UP! Novice → Explorer", "Achievement unlocked!"]);
});

test("labels a conversation's phone pages in either language", () => {
  const pages = dialoguePagesOf(5);
  assert.deepEqual(pages.map(lessonEn.conversation.page), ["Lines 1–4", "Line 5"]);
  assert.deepEqual(pages.map(lessonVi.conversation.page), ["Câu 1–4", "Câu 5"]);
});

test("names every lesson heading differently in the two languages, so the pair beside it says something new", () => {
  const same = Object.keys(lessonEn.headings).filter(id => lessonEn.headings[id] === lessonVi.headings[id]);
  assert.deepEqual(same, []);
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

test("no dashboard, menu or lesson text is left empty, except the loading card's detail line", () => {
  const empty = [en, vi, menuEn, menuVi, lessonEn, lessonVi].flatMap(catalog => textsOf(catalog).filter(([path, text]) => text === "" && path !== "nextStep.loading.detail"));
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

// The English study tools: vocabulary, grammar, flashcards, review, reading, listening, speaking and the mock exam.

test("the Vietnamese study catalog has every entry the English one has", () => {
  assert.deepEqual(entriesOf(studyVi).sort(), entriesOf(studyEn).sort());
});

test("no study text is left empty", () => {
  const empty = [studyEn, studyVi].flatMap(catalog => textsOf(catalog).filter(([, text]) => !text.trim()));
  assert.deepEqual(empty, []);
});

test("keeps the English wording of what the Japanese pages share: the review wait, speech errors and the reading questions", () => {
  assert.deepEqual([9 * 60_000, 5 * 3_600_000, 3 * 86_400_000, 60 * 86_400_000, 547 * 86_400_000].map(formatInterval), ["9 min", "5 h", "3 d", "2 mo", "1.5 y"]);
  assert.equal(recognitionErrorMessage("no-speech"), "We did not hear anything. Try again and speak a little louder.");
  assert.equal(recognitionErrorMessage("something-new"), "Speech recognition stopped unexpectedly. Please try again.");
  assert.equal(studyEn.readingQuestions.questionLabel(2, studyEn.readingQuestions.types.gap, false), "Question 2: Complete the sentence, wrong");
});

test("words a review wait in the largest unit that fits it", () => {
  assert.deepEqual([30_000, 90 * 60_000, 2 * 86_400_000].map(intervalOf), [
    { unit: "minutes", amount: 1 }, { unit: "hours", amount: 2 }, { unit: "days", amount: 2 },
  ]);
  assert.equal(studyVi.flashcards.interval({ unit: "days", amount: 3 }), "3 ngày");
});

test("asks every kind of listening question in both languages, naming who answers", () => {
  const questions = [{ kind: "word-meaning" }, { kind: "sentence-meaning" }, { kind: "reply", speaker: "Maya" }, { kind: "gap" }];
  for (const catalog of [studyEn, studyVi]) assert.equal(new Set(questions.map(catalog.listeningCard.question)).size, questions.length);
  assert.equal(studyEn.listeningCard.question({ kind: "reply", speaker: "Maya" }), "What does Maya answer?");
  assert.match(studyVi.listeningCard.question({ kind: "reply", speaker: "Maya" }), /^Maya /);
});

test("words a speech error in Vietnamese, with a fallback for codes it doesn't know", () => {
  assert.notEqual(studyVi.speakingCard.recognitionError("no-speech"), studyEn.speakingCard.recognitionError("no-speech"));
  assert.notEqual(studyVi.speakingCard.recognitionError("something-new"), studyEn.speakingCard.recognitionError("something-new"));
});

test("counts study items with the right English form", () => {
  assert.equal(studyEn.listenAnswer.size(1, 2, 1), "1 speaker · 2 lines · 1 question");
  assert.equal(studyEn.flashcards.reviewed(1, 0), "You reviewed 1 card. Come back tomorrow for the next ones.");
  assert.equal(studyEn.mockExam.best(80, true, 2), "Your best: 80% · target reached ✓ · 2 attempts");
});

test("says where an empty list would come from: the whole level or the unit", () => {
  const level = { isWholeLevel: true, level: "B1" }, unit = { isWholeLevel: false, level: "B1" };
  assert.match(studyEn.review.empty(level), /of B1/);
  assert.match(studyVi.review.empty(unit), /Unit này/);
});

test("the Vietnamese Arcade catalog has every entry the English one has", () => {
  assert.deepEqual(entriesOf(arcadeVi).sort(), entriesOf(arcadeEn).sort());
  assert.equal(arcadeVi.games.match.rules.length, arcadeEn.games.match.rules.length);
  assert.equal(arcadeVi.games.scramble.rules.length, arcadeEn.games.scramble.rules.length);
});

test("the Vietnamese statistics catalog has every entry the English one has, with Vietnamese counts and dates", () => {
  assert.deepEqual(entriesOf(statisticsVi).sort(), entriesOf(statisticsEn).sort());
  assert.equal(statisticsEn.panels.lessonsSoFar(1), "1 lesson so far this week."); assert.equal(statisticsEn.panels.lessonsSoFar(2), "2 lessons so far this week.");
  assert.equal(statisticsVi.panels.sessions(2), "2 buổi");
  assert.deepEqual(Object.keys(statisticsVi.panels.practiceKinds).sort(), Object.keys(statisticsEn.panels.practiceKinds).sort());
});

test("the Vietnamese study assistant catalog has every entry the English one has, and each course its own questions", () => {
  assert.deepEqual(entriesOf(assistantVi).sort(), entriesOf(assistantEn).sort());
  for (const course of ["japanese", "english"]) assert.equal(assistantVi.courses[course].suggestions.length, assistantEn.courses[course].suggestions.length);
  assert.ok(assistantEn.courses.english.suggestions.every(question => !/[ぁ-ヿ]/.test(question)), "no Japanese in the English course's questions");
});

test("the Vietnamese Friends and Messages catalog has every entry the English one has, with counts in its words", () => {
  assert.deepEqual(entriesOf(socialVi).sort(), entriesOf(socialEn).sort());
  assert.equal(socialEn.leaderboard.units.currentStreak(1), "1 day");
  assert.equal(socialEn.leaderboard.someHidden(2), "2 friends keep their progress private and aren't shown.");
  assert.equal(socialEn.activity.lessons(1), "completed 1 lesson");
  assert.equal(socialVi.friends.together(3), "3 ngày cùng học");
  assert.equal(socialVi.challenges.goal(socialVi.challenges.metrics.xp, 7), "Nhiều XP nhất trong 7 ngày");
});
