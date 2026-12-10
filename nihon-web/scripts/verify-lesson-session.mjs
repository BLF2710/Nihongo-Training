// Checks the lesson session states (src/lib/lessonSession.ts): not started → in progress → reviewing → completed.
// Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceLessonSession, awaitsPractice, canAdvanceLessonSession, canGoBackInLessonSession, completeLessonSession, LESSON_STEPS, lessonSessionBack, restoreLessonSession } from "../src/lib/lessonSession.ts";

const answered = { practiceComplete: true };
const unanswered = { practiceComplete: false };
const CHALLENGE = LESSON_STEPS.length - 1;
const PRACTICE = LESSON_STEPS.indexOf("Practice");

function walkTo(step) {
  let session = restoreLessonSession({ step: 0, score: null });
  while (session.step < step) session = advanceLessonSession(session, answered);
  return session;
}

test("a new lesson starts on the welcome step and cannot go back", () => {
  const session = restoreLessonSession({ step: 0, score: null });
  assert.deepEqual(session, { status: "notStarted", step: 0 });
  assert.equal(canGoBackInLessonSession(session), false);
  assert.deepEqual(lessonSessionBack(session), session);
});

test("Continue moves through studying into reviewing", () => {
  assert.equal(walkTo(1).status, "inProgress");
  assert.equal(walkTo(PRACTICE - 1).status, "inProgress");
  assert.equal(walkTo(PRACTICE).status, "reviewing");
  assert.equal(walkTo(CHALLENGE).status, "reviewing");
});

test("practice must be answered before moving on to the challenge", () => {
  const practice = walkTo(PRACTICE);
  assert.equal(canAdvanceLessonSession(practice, unanswered), false);
  assert.equal(awaitsPractice(practice, unanswered), true);
  assert.deepEqual(advanceLessonSession(practice, unanswered), practice);
  assert.equal(advanceLessonSession(practice, answered).step, CHALLENGE);
});

test("the challenge is left by scoring it, not by Continue", () => {
  const challenge = walkTo(CHALLENGE);
  assert.equal(canAdvanceLessonSession(challenge, answered), false);
  assert.deepEqual(completeLessonSession(challenge, 80), { status: "completed", score: 80, step: CHALLENGE });
});

test("scoring anywhere but the challenge changes nothing", () => {
  const practice = walkTo(PRACTICE);
  assert.deepEqual(completeLessonSession(practice, 80), practice);
});

test("Back from reviewing returns to studying", () => {
  assert.deepEqual(lessonSessionBack(walkTo(PRACTICE)), { status: "inProgress", step: PRACTICE - 1 });
  assert.deepEqual(lessonSessionBack(walkTo(1)), { status: "notStarted", step: 0 });
});

test("a completed lesson can be paged through and keeps its score", () => {
  const done = completeLessonSession(walkTo(CHALLENGE), 100);
  const earlier = lessonSessionBack(lessonSessionBack(done));
  assert.deepEqual(earlier, { status: "completed", score: 100, step: CHALLENGE - 2 });
  assert.deepEqual(advanceLessonSession(advanceLessonSession(earlier, answered), answered), done);
});

test("saved progress restores the same state", () => {
  assert.deepEqual(restoreLessonSession({ step: 3, score: null }), { status: "inProgress", step: 3 });
  assert.deepEqual(restoreLessonSession({ step: 2, score: 90 }), { status: "completed", score: 90, step: 2 });
  assert.deepEqual(restoreLessonSession({ step: 99, score: null }), { status: "reviewing", step: CHALLENGE });
});
