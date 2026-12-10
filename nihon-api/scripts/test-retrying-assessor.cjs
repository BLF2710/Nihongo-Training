// The retry decorator around pronunciation assessment (services/speaking/retrying-assessor.ts). No network.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const { RetryingPronunciationAssessor, ASSESSMENT_ATTEMPTS } = require("../src/services/speaking/retrying-assessor");
const { pronunciationAssessorFromEnv } = require("../src/services/speaking/pronunciation-assessor");
const { HttpError } = require("../src/utils/http-error");

const NO_WAIT = { attempts: ASSESSMENT_ATTEMPTS, wait: async () => {} };
const ASSESSED = { status: "no_speech" };

/** An assessor that fails with the given errors first, then answers. */
function flaky(...failures) {
  const calls = [];
  const next = async (call) => { calls.push(call); const failure = failures.shift(); if (failure) throw failure; return ASSESSED; };
  return { calls, assessFreeAnswer: () => next("free"), assessReading: (wav, passage) => next(`reading ${passage}`) };
}

test("a briefly unavailable service is tried once more", async () => {
  const inner = flaky(new HttpError(503, "down"));
  assert.deepEqual(await new RetryingPronunciationAssessor(inner, NO_WAIT).assessReading(Buffer.alloc(0), "こんにちは"), ASSESSED);
  assert.deepEqual(inner.calls, ["reading こんにちは", "reading こんにちは"]);
});

test("it gives up after the allowed attempts and reports the last error", async () => {
  const inner = flaky(new HttpError(503, "down"), new HttpError(503, "still down"));
  await assert.rejects(new RetryingPronunciationAssessor(inner, NO_WAIT).assessFreeAnswer(Buffer.alloc(0)), { message: "still down" });
  assert.equal(inner.calls.length, ASSESSMENT_ATTEMPTS);
});

test("an unreadable recording is not retried", async () => {
  const inner = flaky(new HttpError(400, "unreadable"));
  await assert.rejects(new RetryingPronunciationAssessor(inner, NO_WAIT).assessFreeAnswer(Buffer.alloc(0)), { status: 400 });
  assert.equal(inner.calls.length, 1);
});

test("the Azure assessor from the environment comes wrapped in retries", () => {
  const assessor = pronunciationAssessorFromEnv({ AZURE_SPEECH_KEY: "test-key", AZURE_SPEECH_ENDPOINT: "https://example.test/stt" });
  assert.ok(assessor instanceof RetryingPronunciationAssessor);
});
