import { HttpError } from "../../utils/http-error";
import type { PronunciationAssessor, WordScore } from "./pronunciation-assessor";
import { readWav } from "./wav";

// English speaking practice scored by a pronunciation service (Azure, in British English): the learner reads one
// sentence of the practice round aloud and gets accuracy, fluency and completeness against it. Without a service
// (no AZURE_SPEECH_KEY) `status` says so and the site keeps checking speech in the browser, as before. Nothing is
// stored: practice is counted toward the streak by the page, as the browser-checked rounds are.

/** Scored sentences a learner may send a day: each one is a paid call to the service. */
export const DAILY_ENGLISH_ASSESSMENTS = 100;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_SENTENCE_LENGTH = 300;
/** A sentence counts as well said at these scores (0–100): clear enough to understand, and nothing left out. */
export const PASS_ACCURACY = 60;
export const PASS_COMPLETENESS = 80;
/** Words scored below this are pointed out to the learner. */
export const WEAK_WORD_ACCURACY = 60;

export type EnglishPronunciationResult =
  | { status: "assessed"; transcript: string; accuracy: number; fluency: number; completeness: number; passed: boolean; weakWords: WordScore[] }
  | { status: "no_speech"; message: string };

type Dependencies = { assessor: PronunciationAssessor | null; now?: () => number };

const NO_SPEECH = { status: "no_speech" as const, message: "Nothing was heard. Check your microphone and read the sentence in English." };

/** The sentence to read, as the learner was shown it: required, NFC, and short. */
function sentenceOf(value: unknown): string {
  const text = typeof value === "string" ? value.normalize("NFC").trim() : "";
  if (!text) throw new HttpError(400, "Send the sentence that was read.");
  if (text.length > MAX_SENTENCE_LENGTH) throw new HttpError(400, `Sentences can be up to ${MAX_SENTENCE_LENGTH} characters.`);
  return text;
}

export function createEnglishPronunciationService({ assessor, now = Date.now }: Dependencies) {
  // When each learner's scored sentences were sent, for the daily limit; kept only for the last day.
  const sentAt = new Map<number, number[]>();

  function takeQuota(userId: number): void {
    const recent = (sentAt.get(userId) ?? []).filter(time => now() - time < DAY_MS);
    if (recent.length >= DAILY_ENGLISH_ASSESSMENTS) throw new HttpError(429, `You can have ${DAILY_ENGLISH_ASSESSMENTS} sentences scored a day. Your browser checks your speaking until tomorrow.`);
    sentAt.set(userId, [...recent, now()]);
  }

  /** Whether this server scores pronunciation, and the daily limit. */
  const status = () => ({ available: assessor !== null, dailyLimit: DAILY_ENGLISH_ASSESSMENTS });

  /** Scores one recording of a sentence read aloud against that sentence. */
  async function assessSentence(userId: number, input: { audio?: unknown; text?: unknown }): Promise<EnglishPronunciationResult> {
    if (!assessor) throw new HttpError(503, "Pronunciation scoring isn't set up on this server. Your browser checks your speaking instead.");
    const text = sentenceOf(input.text);
    const { wav } = readWav(input.audio);
    takeQuota(userId);
    const outcome = await assessor.assessReading(wav, text);
    if (outcome.status === "no_speech") return NO_SPEECH;
    const { transcript, accuracy, fluency, words } = outcome.assessment;
    const completeness = outcome.assessment.completeness ?? 0;
    return {
      status: "assessed", transcript, accuracy, fluency, completeness,
      passed: accuracy >= PASS_ACCURACY && completeness >= PASS_COMPLETENESS,
      weakWords: words.filter(word => word.accuracy < WEAK_WORD_ACCURACY || word.errorType !== "None"),
    };
  }

  return { status, assessSentence };
}

export type EnglishPronunciationService = ReturnType<typeof createEnglishPronunciationService>;
