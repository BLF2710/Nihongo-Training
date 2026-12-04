// Scored English speaking practice (services/speaking/english-pronunciation.service.ts), with a fake assessor:
// no database, network or browser.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createEnglishPronunciationService, DAILY_ENGLISH_ASSESSMENTS, PASS_ACCURACY, PASS_COMPLETENESS,
} = require("../src/services/speaking/english-pronunciation.service");
const { AzurePronunciationAssessor, pronunciationAssessorFromEnv } = require("../src/services/speaking/pronunciation-assessor");

const SENTENCE = "Could you tell me the way to the station?";
const wavBase64 = (seconds = 1) => {
  const data = Math.round(seconds * 16000) * 2;
  const wav = Buffer.alloc(44 + data);
  wav.write("RIFF", 0, "ascii"); wav.writeUInt32LE(36 + data, 4); wav.write("WAVE", 8, "ascii"); wav.write("fmt ", 12, "ascii");
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(16000, 24);
  wav.writeUInt32LE(32000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36, "ascii"); wav.writeUInt32LE(data, 40);
  return wav.toString("base64");
};
const assessed = (scores, words = []) => ({ status: "assessed", assessment: { transcript: SENTENCE, completeness: 100, durationSeconds: 2, words, ...scores } });
const fakeAssessor = outcome => {
  const calls = [];
  return { calls, assessFreeAnswer: async () => { throw new Error("not used"); }, assessReading: async (wav, passage) => { calls.push(passage); return outcome; } };
};
const rejects = (promise, status) => assert.rejects(promise, error => error.status === status);

test("without a pronunciation service, scoring is unavailable and the site keeps checking in the browser", async () => {
  const service = createEnglishPronunciationService({ assessor: null });
  assert.equal(service.status().available, false);
  await rejects(service.assessSentence(1, { audio: wavBase64(), text: SENTENCE }), 503);
});

test("no Azure key means no service", () => {
  assert.equal(pronunciationAssessorFromEnv({}, "en-GB"), null);
});

test("a sentence is scored against the sentence the learner was shown", async () => {
  const assessor = fakeAssessor(assessed({ accuracy: 90, fluency: 80 }));
  const result = await createEnglishPronunciationService({ assessor }).assessSentence(1, { audio: wavBase64(), text: `  ${SENTENCE} ` });
  assert.deepEqual(assessor.calls, [SENTENCE]);
  assert.deepEqual([result.status, result.accuracy, result.fluency, result.completeness, result.passed], ["assessed", 90, 80, 100, true]);
});

test("a reading passes only when it is clear enough and complete", async () => {
  const score = scores => createEnglishPronunciationService({ assessor: fakeAssessor(assessed(scores)) }).assessSentence(1, { audio: wavBase64(), text: SENTENCE });
  assert.equal((await score({ accuracy: PASS_ACCURACY - 1, fluency: 90 })).passed, false);
  assert.equal((await score({ accuracy: 95, fluency: 90, completeness: PASS_COMPLETENESS - 1 })).passed, false);
  assert.equal((await score({ accuracy: PASS_ACCURACY, fluency: 90, completeness: PASS_COMPLETENESS })).passed, true);
});

test("weak or mispronounced words are pointed out, and good ones are not", async () => {
  const words = [{ word: "could", accuracy: 95, errorType: "None" }, { word: "way", accuracy: 40, errorType: "Mispronunciation" }, { word: "the", accuracy: 90, errorType: "Omission" }];
  const result = await createEnglishPronunciationService({ assessor: fakeAssessor(assessed({ accuracy: 80, fluency: 80 }, words)) }).assessSentence(1, { audio: wavBase64(), text: SENTENCE });
  assert.deepEqual(result.weakWords.map(word => word.word), ["way", "the"]);
});

test("silence is reported as nothing heard, not as a score", async () => {
  const result = await createEnglishPronunciationService({ assessor: fakeAssessor({ status: "no_speech" }) }).assessSentence(1, { audio: wavBase64(), text: SENTENCE });
  assert.equal(result.status, "no_speech");
});

test("the sentence and the recording are checked before anything is sent", async () => {
  const assessor = fakeAssessor(assessed({ accuracy: 90, fluency: 90 }));
  const service = createEnglishPronunciationService({ assessor });
  await rejects(service.assessSentence(1, { audio: wavBase64(), text: " " }), 400);
  await rejects(service.assessSentence(1, { audio: wavBase64(), text: "a".repeat(301) }), 400);
  await rejects(service.assessSentence(1, { audio: "not audio", text: SENTENCE }), 400);
  assert.equal(assessor.calls.length, 0);
});

test("each learner has a daily limit, which frees up a day later", async () => {
  let now = 0;
  const service = createEnglishPronunciationService({ assessor: fakeAssessor(assessed({ accuracy: 90, fluency: 90 })), now: () => now });
  for (let sent = 0; sent < DAILY_ENGLISH_ASSESSMENTS; sent += 1) await service.assessSentence(1, { audio: wavBase64(), text: SENTENCE });
  await rejects(service.assessSentence(1, { audio: wavBase64(), text: SENTENCE }), 429);
  assert.equal((await service.assessSentence(2, { audio: wavBase64(), text: SENTENCE })).status, "assessed");
  now = 24 * 60 * 60 * 1000;
  assert.equal((await service.assessSentence(1, { audio: wavBase64(), text: SENTENCE })).status, "assessed");
});

test("Azure is asked in British English for the English course", async () => {
  const urls = [];
  const fetcher = async url => { urls.push(url); return { ok: true, json: async () => ({ RecognitionStatus: "Success", Duration: 10_000_000, NBest: [{ Display: SENTENCE, AccuracyScore: 88, FluencyScore: 77, CompletenessScore: 100, Words: [] }] }) }; };
  const outcome = await new AzurePronunciationAssessor("https://speech.example/v1", "k", fetcher, "en-GB").assessReading(Buffer.from(wavBase64(), "base64"), SENTENCE);
  assert.match(urls[0], /\?language=en-GB&format=detailed$/);
  assert.deepEqual([outcome.assessment.accuracy, outcome.assessment.completeness], [88, 100]);
});
