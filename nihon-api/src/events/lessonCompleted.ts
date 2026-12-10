import { XP_RULES } from "../gamification/xpRules";
import type { XPSource } from "../gamification/xpRules";
import type { XpAward } from "../services/xp.service";
import { EventChannel } from "./eventChannel";
import type { EventHandler } from "./eventChannel";

const PERFECT_SCORE = 100;

/** A learner finished a lesson; its score is already saved. */
export type LessonCompleted = { userId: number; lessonId: string; score: number };

/** What one subscriber did in reaction to a finished lesson. */
export type LessonCompletedOutcome =
  | { kind: "lessonXp"; completion: XpAward; challenge: XpAward | null }
  | { kind: "achievements"; ids: string[] };

export type AwardXp = (userId: number, amount: number, source: XPSource, referenceId: string) => Promise<XpAward>;
export type EvaluateAchievements = (userId: number) => Promise<string[]>;

/** Pays the lesson's XP, plus the challenge bonus for a perfect score. Paying XP also records the day's Streak. */
export function payLessonXp(awardXp: AwardXp): EventHandler<LessonCompleted, LessonCompletedOutcome> {
  return async ({ userId, lessonId, score }) => {
    const completion = await awardXp(userId, XP_RULES.lesson_completion.amount, "lesson_completion", lessonId);
    const challenge = score === PERFECT_SCORE
      ? await awardXp(userId, XP_RULES.lesson_challenge.amount, "lesson_challenge", `${lessonId}:perfect`)
      : null;
    return { kind: "lessonXp", completion, challenge };
  };
}

/** Grants the achievements the learner now qualifies for. */
export function grantAchievements(evaluate: EvaluateAchievements): EventHandler<LessonCompleted, LessonCompletedOutcome> {
  return async ({ userId }) => ({ kind: "achievements", ids: await evaluate(userId) });
}

/** The channel a finished lesson is announced on. XP is paid before achievements are checked, since some achievements count XP. */
export function lessonCompletedChannel(deps: { awardXp: AwardXp; evaluateAchievements: EvaluateAchievements }) {
  const channel = new EventChannel<LessonCompleted, LessonCompletedOutcome>();
  channel.subscribe(payLessonXp(deps.awardXp));
  channel.subscribe(grantAchievements(deps.evaluateAchievements));
  return channel;
}

/** Gathers the subscribers' results into one record. */
export function collectOutcomes(outcomes: LessonCompletedOutcome[]) {
  const lessonXp = outcomes.find(outcome => outcome.kind === "lessonXp");
  if (lessonXp?.kind !== "lessonXp") throw new LessonXpMissingError();
  const achievements = outcomes.flatMap(outcome => (outcome.kind === "achievements" ? outcome.ids : []));
  return { completion: lessonXp.completion, challenge: lessonXp.challenge, achievements };
}

/** The LessonCompleted channel has no subscriber paying lesson XP. */
export class LessonXpMissingError extends Error {
  constructor() {
    super("No LessonCompleted subscriber paid the lesson's XP");
    this.name = "LessonXpMissingError";
  }
}
