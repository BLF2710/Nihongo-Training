// The Japanese importer's blueprint rules (scripts/course-import/rules.mjs). No network or database.
const test = require("node:test");
const assert = require("node:assert/strict");
const { readBlueprint } = require("../../scripts/course-import/rules.mjs");

const unitWith = ({ hasReviewLesson, reviewAt }) => ({
  unit_id: "japanese-n5-unit-1", level: "N5", unit_number: 1, sequence: 1, title: "Unit", description: "About it.",
  ...(hasReviewLesson === undefined ? {} : { has_review_lesson: hasReviewLesson }),
  lessons: Array.from({ length: 6 }, (_, index) => ({ lesson_id: `japanese-n5-unit-1-lesson-${index + 1}`, lesson_number: index + 1, is_review: index === reviewAt })),
});

test("a unit ends with a review lesson unless its blueprint says otherwise", () => {
  const { units, errors } = readBlueprint({ units: [unitWith({ reviewAt: 5 })] });
  assert.deepEqual([errors, "hasReviewLesson" in units[0]], [[], false]);
});

test("a unit marked has_review_lesson: false is six content lessons", () => {
  const { units, errors } = readBlueprint({ units: [unitWith({ hasReviewLesson: false, reviewAt: -1 })] });
  assert.deepEqual([errors, units[0].hasReviewLesson], [[], false]);
});

test("a unit without a review lesson can't mark its sixth lesson as one", () => {
  const { errors } = readBlueprint({ units: [unitWith({ hasReviewLesson: false, reviewAt: 5 })] });
  assert.deepEqual(errors, ["japanese-n5-unit-1: this unit has no review lesson"]);
});
