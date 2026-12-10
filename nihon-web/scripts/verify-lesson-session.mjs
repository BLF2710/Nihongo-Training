// Checks the lesson session states (src/lib/lessonSession.ts): not started → in progress → reviewing → completed.
// Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceLessonSession, awaitsPractice, canAdvanceLessonSession, canGoBackInLessonSession, completeLessonSession, isOnLastStep, LESSON_STEPS, LessonShapeError, lessonSessionBack, restoreLessonSession } from "../src/lib/lessonSession.ts";

const answered = { practiceComplete: true };
const unanswered = { practiceComplete: false };
const CHALLENGE = LESSON_STEPS.length - 1;
const PRACTICE = LESSON_STEPS.indexOf("Practice");
const N = LESSON_STEPS.length;

function walkTo(step) {
  let session = restoreLessonSession({ step: 0, score: null });
  while (session.step < step) session = advanceLessonSession(session, answered);
  return session;
}

test("a new lesson starts on the welcome step and cannot go back", () => {
  const session = restoreLessonSession({ step: 0, score: null });
  assert.deepEqual(session, { status: "notStarted", step: 0 , stepCount: N });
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
  assert.deepEqual(completeLessonSession(challenge, 80), { status: "completed", score: 80, step: CHALLENGE , stepCount: N });
});

test("scoring anywhere but the challenge changes nothing", () => {
  const practice = walkTo(PRACTICE);
  assert.deepEqual(completeLessonSession(practice, 80), practice);
});

test("Back from reviewing returns to studying", () => {
  assert.deepEqual(lessonSessionBack(walkTo(PRACTICE)), { status: "inProgress", step: PRACTICE - 1 , stepCount: N });
  assert.deepEqual(lessonSessionBack(walkTo(1)), { status: "notStarted", step: 0 , stepCount: N });
});

test("a completed lesson can be paged through and keeps its score", () => {
  const done = completeLessonSession(walkTo(CHALLENGE), 100);
  const earlier = lessonSessionBack(lessonSessionBack(done));
  assert.deepEqual(earlier, { status: "completed", score: 100, step: CHALLENGE - 2 , stepCount: N });
  assert.deepEqual(advanceLessonSession(advanceLessonSession(earlier, answered), answered), done);
});

test("saved progress restores the same state", () => {
  assert.deepEqual(restoreLessonSession({ step: 3, score: null }), { status: "inProgress", step: 3 , stepCount: N });
  assert.deepEqual(restoreLessonSession({ step: 2, score: 90 }), { status: "completed", score: 90, step: 2 , stepCount: N });
  assert.deepEqual(restoreLessonSession({ step: 99, score: null }), { status: "reviewing", step: CHALLENGE , stepCount: N });
});

test("an English topic-track lesson has eight steps: practice and the challenge are still the last two", () => {
  const EIGHT = 8;
  let session = restoreLessonSession({ step: 0, score: null }, EIGHT);
  while (session.step < 5) session = advanceLessonSession(session, answered);
  assert.equal(session.status, "inProgress");
  session = advanceLessonSession(session, answered);
  assert.deepEqual(session, { status: "reviewing", step: 6, stepCount: EIGHT });
  assert.equal(canAdvanceLessonSession(session, unanswered), false);
  session = advanceLessonSession(session, answered);
  assert.equal(isOnLastStep(session), true);
  assert.deepEqual(completeLessonSession(session, 75), { status: "completed", score: 75, step: 7, stepCount: EIGHT });
});

test("a lesson too short for welcome, study, practice and challenge is a wiring error", () => {
  assert.throws(() => restoreLessonSession({ step: 0, score: null }, 3), LessonShapeError);
});
