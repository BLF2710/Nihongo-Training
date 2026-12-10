import { HttpError } from "../../utils/http-error";
import type { AssessmentOutcome, PronunciationAssessor } from "./pronunciation-assessor";

/** Azure's short-audio API sometimes fails once and then works; one more try hides most of those blips. */
export const ASSESSMENT_ATTEMPTS = 2;
const RETRY_DELAY_MS = 400;
const SERVICE_UNAVAILABLE = 503;

export type RetryPolicy = { attempts: number; wait: () => Promise<void> };

const pause = () => new Promise<void>(resolve => setTimeout(resolve, RETRY_DELAY_MS));
export const DEFAULT_RETRY_POLICY: RetryPolicy = { attempts: ASSESSMENT_ATTEMPTS, wait: pause };

/** Only the service being unreachable or failing is worth another try; an unreadable recording is not. */
const isRetryable = (error: unknown) => error instanceof HttpError && error.status === SERVICE_UNAVAILABLE;

async function withRetries<T>(run: () => Promise<T>, policy: RetryPolicy): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (attempt >= policy.attempts || !isRetryable(error)) throw error;
      await policy.wait();
    }
  }
}

/** Decorator: the same assessor, tried again when the service is briefly unavailable. */
export class RetryingPronunciationAssessor implements PronunciationAssessor {
  constructor(private readonly inner: PronunciationAssessor, private readonly policy: RetryPolicy = DEFAULT_RETRY_POLICY) {}

  assessFreeAnswer(wav: Buffer): Promise<AssessmentOutcome> {
    return withRetries(() => this.inner.assessFreeAnswer(wav), this.policy);
  }

  assessReading(wav: Buffer, passage: string): Promise<AssessmentOutcome> {
    return withRetries(() => this.inner.assessReading(wav, passage), this.policy);
  }
}
