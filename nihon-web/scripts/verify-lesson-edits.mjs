// Checks that lesson edits published from the admin area are received at start-up without the course data and
// applied when the course loads (src/data/lessonEdits.ts). Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPublishedLessonEdits, originalLessonSummary, publishedOutlineEdit, publishedLessonBody, receivePublishedLessonEdits } from "../src/data/lessonEdits.ts";

const lesson = (id, title) => ({ id, unitId: "u1", title, vocabulary: [{ word: "本" }] });
const editedBody = { objectives: ["Read a sign"], concept: { title: "Signs", text: "", examples: [] }, practice: [], challenge: [] };

const editedVocabulary = [["みず", "mizu", "water"]];
receivePublishedLessonEdits({ lessons: { "u1-1": { title: "Edited title", ...editedBody }, "u1-3": { vocabulary: editedVocabulary } }, englishLessons: {} });
const lessons = [lesson("u1-1", "Built-in title"), lesson("u1-2", "Untouched")];
applyPublishedLessonEdits(lessons);

test("an edit received before the course loads changes the lesson in place", () => {
  assert.equal(lessons[0].title, "Edited title");
  assert.deepEqual(lessons[0].vocabulary, [{ word: "本" }]);
});

test("lessons without an edit are left alone", () => {
  assert.equal(lessons[1].title, "Untouched");
  assert.equal(publishedLessonBody("u1-2"), undefined);
});

test("the edited lesson-page content is kept apart from the summary", () => {
  assert.deepEqual(publishedLessonBody("u1-1"), editedBody);
  assert.equal("objectives" in lessons[0], false);
});

test("the original summary is still available after the edit", () => {
  assert.equal(originalLessonSummary(lessons[0]).title, "Built-in title");
  assert.equal(originalLessonSummary(lessons[1]).title, "Untouched");
});

test("a published title or vocabulary edit can be read without loading the course", () => {
  assert.deepEqual(publishedOutlineEdit("u1-3"), { vocabulary: editedVocabulary });
  assert.deepEqual(publishedOutlineEdit("u1-1"), { title: "Edited title" });
  assert.deepEqual(publishedOutlineEdit("u1-2"), {});
});
