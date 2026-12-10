/**
 * Strategy: how a typed answer is compared with the expected one. Each exercise picks the matcher that suits its
 * language: plain text, a language's own normalisation (Japanese width and punctuation, English spacing), or romaji
 * spelling systems.
 */
export interface AnswerMatcher {
  matches(expected: string, given: string): boolean;
}

/** Compares both sides after the same normalisation. */
export const normalisedMatcher = (normalize: (text: string) => string): AnswerMatcher => ({
  matches: (expected, given) => normalize(expected) === normalize(given),
});

/** Unicode-normalised (NFC), trimmed and case-insensitive; otherwise exact. */
export const normaliseText = (text: string) => text.normalize("NFC").trim().toLowerCase();
export const exactMatcher = normalisedMatcher(normaliseText);

/** Whether the answer matches any of the accepted answers. */
export const matchesAny = (matcher: AnswerMatcher, accepted: readonly string[], given: string) =>
  accepted.some(expected => matcher.matches(expected, given));
