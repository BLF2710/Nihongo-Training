// Spaced repetition scheduling, study-time crediting and mock exam grading. No network or database.
//   npm run test:learning
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const { NEW_CARD, scheduleReview, previewIntervals, isSrsGrade } = require("../src/learning/srsScheduler");
const { creditableSeconds, MAX_SECONDS_PER_REPORT } = require("../src/learning/studyTimeCredit");
const { gradeMockExam, parseMockAnswers } = require("../src/learning/mockExamGrading");

const NOW = new Date("2026-10-26T09:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;
const after = (card, ...grades) => grades.reduce((state, grade) => scheduleReview(state, grade, NOW), card);

// ---- Spaced repetition
test("a new card answered Good comes back in 1 day, Easy in 3 days", () => {
  assert.equal(scheduleReview(NEW_CARD, "good", NOW).dueAt.getTime() - NOW.getTime(), DAY);
  assert.equal(scheduleReview(NEW_CARD, "easy", NOW).intervalDays, 3);
});

test("Again brings the card back in 10 minutes and starts its repetitions over", () => {
  const card = scheduleReview(NEW_CARD, "again", NOW);
  assert.equal(card.dueAt.getTime() - NOW.getTime(), 10 * MINUTE);
  assert.equal(card.repetitions, 0);
  assert.equal(card.intervalDays, 0);
});

test("forgetting a card that was already remembered counts as a lapse; failing a new card does not", () => {
  assert.equal(scheduleReview(NEW_CARD, "again", NOW).lapses, 0);
  assert.equal(after(NEW_CARD, "good", "again").lapses, 1);
});

test("the second success waits 3 days, then intervals grow by the ease factor", () => {
  const second = after(NEW_CARD, "good", "good");
  assert.equal(second.intervalDays, 3);
  assert.equal(scheduleReview(second, "good", NOW).intervalDays, 7.5);
});

test("Hard shortens the next interval and lowers the ease; Easy lengthens it and raises the ease", () => {
  const second = after(NEW_CARD, "good", "good");
  const hard = scheduleReview(second, "hard", NOW), good = scheduleReview(second, "good", NOW), easy = scheduleReview(second, "easy", NOW);
  assert.ok(hard.intervalDays < good.intervalDays && good.intervalDays < easy.intervalDays);
  assert.deepEqual([hard.ease, good.ease, easy.ease], [2.35, 2.5, 2.65]);
});

test("Hard always moves the card at least one day further out", () => {
  const card = { ease: 1.3, intervalDays: 2, repetitions: 3, lapses: 0 };
  assert.equal(scheduleReview(card, "hard", NOW).intervalDays, 3);
});

test("the ease never drops below 1.3 or rises above 3.5", () => {
  assert.equal(after(NEW_CARD, ...Array(20).fill("again")).ease, 1.3);
  assert.equal(after(NEW_CARD, ...Array(20).fill("easy")).ease, 3.5);
});

test("no interval is longer than a year", () => {
  assert.equal(after(NEW_CARD, ...Array(15).fill("easy")).intervalDays, 365);
});

test("the button previews give the wait for each grade, shortest for Again", () => {
  const preview = previewIntervals(NEW_CARD, NOW);
  assert.deepEqual(preview, { again: 10 * MINUTE, hard: DAY, good: DAY, easy: 3 * DAY });
});

test("only the four grades are accepted", () => {
  assert.ok(["again", "hard", "good", "easy"].every(isSrsGrade));
  assert.ok(![undefined, "Good", "perfect", 3].some(isSrsGrade));
});

// ---- Study time
test("the first report of a learner is credited up to the per-report cap", () => {
  assert.equal(creditableSeconds(60, undefined, NOW), 60);
  assert.equal(creditableSeconds(600, undefined, NOW), MAX_SECONDS_PER_REPORT);
});

test("a report can't credit more time than has passed since the last one (plus a few seconds' grace)", () => {
  const tenSecondsAgo = new Date(NOW.getTime() - 10_000);
  assert.equal(creditableSeconds(60, tenSecondsAgo, NOW), 15);
});

test("a report a minute after the last one gets its full minute", () => {
  assert.equal(creditableSeconds(60, new Date(NOW.getTime() - 61_000), NOW), 60);
});

test("zero, negative or invalid reports credit nothing", () => {
  assert.deepEqual([0, -5, Number.NaN, Infinity].map(value => creditableSeconds(value, undefined, NOW)), [0, 0, 0, 0]);
});

// ---- Mock exams
const question = (id, correctIndex) => ({ id, prompt: id, options: ["a", "b", "c", "d"], correctIndex, explanation: "" });
const EXAM = {
  id: "test-exam", level: "N5", minutes: 40, passPercent: 60, sectionMinPercent: 40,
  sections: [
    { id: "vocabulary", title: "Vocabulary", groups: [{ questions: [question("v1", 0), question("v2", 1), question("v3", 2), question("v4", 3), question("v5", 0)] }] },
    { id: "reading", title: "Reading", groups: [{ questions: [question("r1", 0), question("r2", 1), question("r3", 2), question("r4", 3), question("r5", 0)] }] },
  ],
};

test("a mock exam passes with the overall target and the minimum in every section", () => {
  const result = gradeMockExam(EXAM, { v1: 0, v2: 1, v3: 2, r1: 0, r2: 1, r3: 2 });
  assert.equal(result.percent, 60);
  assert.equal(result.passed, true);
});

test("a mock exam fails when one section is below its minimum, even with a passing total", () => {
  const result = gradeMockExam(EXAM, { v1: 0, v2: 1, v3: 2, v4: 3, v5: 0, r1: 0 });
  assert.equal(result.percent, 60);
  assert.deepEqual(result.sections.map(section => section.reached), [true, false]);
  assert.equal(result.passed, false);
});

test("blank questions count as wrong", () => {
  assert.equal(gradeMockExam(EXAM, {}).correct, 0);
});

test("answer sheets naming unknown questions or options are refused", () => {
  assert.deepEqual(parseMockAnswers(EXAM, { v1: 2 }), { v1: 2 });
  assert.equal(parseMockAnswers(EXAM, { x9: 0 }), null);
  assert.equal(parseMockAnswers(EXAM, { v1: 4 }), null);
  assert.equal(parseMockAnswers(EXAM, { v1: 1.5 }), null);
  assert.equal(parseMockAnswers(EXAM, [0, 1]), null);
});

// ---- Weak characters (kana and kanji in the mistake notebook)
const { isWeakCharacter, WEAK_ACCURACY } = require("../src/services/character-progress");

test("a character never missed is not weak, however few answers it has", () => {
  assert.equal(isWeakCharacter(1, 0), false);
});

test("a missed character below the threshold is weak", () => {
  assert.equal(isWeakCharacter(1, 1), true);
});

test("a mastered character under the threshold is still weak", () => {
  // 41 of 50 = 82%: mastered (80%+, 3+ right) but below 85%.
  assert.deepEqual([require("../src/services/character-progress").characterProgress(41, 9).status, isWeakCharacter(41, 9)], ["mastered", true]);
});

test("a character at the threshold is no longer weak", () => {
  assert.equal(WEAK_ACCURACY, 85);
  assert.equal(isWeakCharacter(17, 3), false);
});

// ---- Spaced-repetition algorithm (Strategy) and the injected clock
const { SM2_ALGORITHM } = require("../src/learning/srsScheduler");
const { fixedClock } = require("../src/time/clock");

test("the SM-2 algorithm schedules exactly like scheduleReview", () => {
  for (const grade of ["again", "hard", "good", "easy"]) assert.deepEqual(SM2_ALGORITHM.schedule(NEW_CARD, grade, NOW), scheduleReview(NEW_CARD, grade, NOW));
});

test("the interval preview follows whichever algorithm it is given", () => {
  const inAnHour = { schedule: (card, grade, now) => ({ ...card, dueAt: new Date(now.getTime() + 60 * 60 * 1000) }) };
  assert.deepEqual(Object.values(previewIntervals(NEW_CARD, NOW, inAnHour)), [3600000, 3600000, 3600000, 3600000]);
});

test("a fixed clock always tells the same moment, and its dates can't be changed from outside", () => {
  const clock = fixedClock(NOW);
  clock.now().setFullYear(1999);
  assert.equal(clock.now().getTime(), NOW.getTime());
});

// ---- FSRS-4.5 (learning/fsrs.ts), the second spaced-repetition algorithm
const { FSRS_ALGORITHM, intervalDays, retrievability, REQUESTED_RETENTION } = require("../src/learning/fsrs");
const { srsAlgorithmFromEnv, UnknownSrsAlgorithmError } = require("../src/learning/srsAlgorithms");
const GRADES = ["again", "hard", "good", "easy"];
const fsrsAfter = (card, steps) => steps.reduce((state, [grade, daysLater]) => {
  const at = new Date((state.lastReviewedAt ?? NOW).getTime() + daysLater * DAY);
  return { ...FSRS_ALGORITHM.schedule(state, grade, at), lastReviewedAt: at };
}, card);

test("FSRS: recall is 90% when the elapsed time equals the stability, and that is the interval", () => {
  assert.ok(Math.abs(retrievability(10, 10) - REQUESTED_RETENTION) < 1e-9);
  assert.equal(intervalDays(10), 10);
  assert.equal(intervalDays(0.2), 1, "at least a day");
  assert.equal(intervalDays(10_000), 365, "at most a year");
});

test("FSRS: a new card starts from the default stability for its grade", () => {
  const good = FSRS_ALGORITHM.schedule(NEW_CARD, "good", NOW);
  assert.equal(good.memory.stability, 3.7145);
  assert.equal(good.intervalDays, 4);
  assert.equal(good.repetitions, 1);
  const easy = FSRS_ALGORITHM.schedule(NEW_CARD, "easy", NOW);
  assert.ok(easy.intervalDays > good.intervalDays);
});

test("FSRS: a better grade never gives a shorter wait", () => {
  const reviewed = fsrsAfter(NEW_CARD, [["good", 0], ["good", 4]]);
  const later = new Date(reviewed.lastReviewedAt.getTime() + 10 * DAY);
  const waits = GRADES.map(grade => FSRS_ALGORITHM.schedule(reviewed, grade, later).dueAt.getTime());
  for (let i = 1; i < waits.length; i++) assert.ok(waits[i] >= waits[i - 1], GRADES[i]);
});

test("FSRS: remembering a card on time makes its next interval longer", () => {
  const first = fsrsAfter(NEW_CARD, [["good", 0]]);
  const second = fsrsAfter(first, [["good", first.intervalDays]]);
  assert.ok(second.intervalDays > first.intervalDays);
});

test("FSRS: forgetting comes back in the session, counts a lapse and lowers stability", () => {
  const known = fsrsAfter(NEW_CARD, [["good", 0], ["good", 4]]);
  const forgot = FSRS_ALGORITHM.schedule(known, "again", new Date(known.lastReviewedAt.getTime() + 10 * DAY));
  assert.equal(forgot.dueAt.getTime() - known.lastReviewedAt.getTime() - 10 * DAY, 10 * 60 * 1000);
  assert.equal(forgot.lapses, 1);
  assert.equal(forgot.repetitions, 0);
  assert.ok(forgot.memory.stability < known.memory.stability);
  assert.ok(forgot.memory.difficulty > known.memory.difficulty);
});

test("FSRS: difficulty stays between 1 and 10", () => {
  const hardest = fsrsAfter(NEW_CARD, Array.from({ length: 30 }, () => ["again", 1]));
  const easiest = fsrsAfter(NEW_CARD, Array.from({ length: 10 }, () => ["easy", 1]));
  assert.ok(hardest.memory.difficulty <= 10 && easiest.memory.difficulty >= 1);
});

test("FSRS takes over a card SM-2 scheduled, using its interval as the stability", () => {
  const sm2Card = { ...after(NEW_CARD, "good", "good"), lastReviewedAt: NOW };
  assert.equal(sm2Card.memory, null);
  const next = FSRS_ALGORITHM.schedule(sm2Card, "good", new Date(NOW.getTime() + sm2Card.intervalDays * DAY));
  assert.ok(next.intervalDays > sm2Card.intervalDays);
  assert.equal(next.ease, sm2Card.ease, "SM-2's ease is left as it was");
});

test("SM-2 clears FSRS memory, which no longer describes the card", () => {
  const fsrsCard = fsrsAfter(NEW_CARD, [["good", 0]]);
  assert.equal(scheduleReview(fsrsCard, "good", NOW).memory, null);
});

test("SRS_ALGORITHM picks the algorithm; SM-2 when unset; anything else stops the server", () => {
  assert.equal(srsAlgorithmFromEnv({}), SM2_ALGORITHM);
  assert.equal(srsAlgorithmFromEnv({ SRS_ALGORITHM: " FSRS " }), FSRS_ALGORITHM);
  assert.throws(() => srsAlgorithmFromEnv({ SRS_ALGORITHM: "leitner" }), UnknownSrsAlgorithmError);
});
