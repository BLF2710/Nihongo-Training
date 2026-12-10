/**
 * State pattern for a lesson session: not started → in progress (studying) → reviewing (practice and the final
 * challenge) → completed. Each status has its own behaviour object deciding where Continue and Back lead, so the
 * pages ask the current state instead of comparing step numbers. Both courses use it: a lesson opens with a welcome
 * step and ends with practice and the final challenge; the study steps between them vary (Japanese has 4, an English
 * lesson 4 or 5).
 */
export const LESSON_STEPS = ["Welcome", "Vocabulary", "Concept", "Examples", "Conversation", "Practice", "Challenge"] as const;

const WELCOME_STEP = 0;
/** Welcome, at least one study step, practice and the challenge. */
export const MIN_LESSON_STEPS = 4;

type SessionShape = { stepCount: number };

export type LessonSession =
  | ({ status: "notStarted"; step: typeof WELCOME_STEP } & SessionShape)
  | ({ status: "inProgress"; step: number } & SessionShape)
  | ({ status: "reviewing"; step: number } & SessionShape)
  /** Finished: the learner may page back through the lesson; the score stays. */
  | ({ status: "completed"; step: number; score: number } & SessionShape);

/** What the page knows that a transition depends on. */
export type LessonSessionFacts = { practiceComplete: boolean };

type LessonSessionStatus = LessonSession["status"];

type StateBehaviour = {
  canAdvance(session: LessonSession, facts: LessonSessionFacts): boolean;
  advance(session: LessonSession): LessonSession;
  back(session: LessonSession): LessonSession;
};

const challengeStep = ({ stepCount }: SessionShape) => stepCount - 1;
const practiceStep = ({ stepCount }: SessionShape) => stepCount - 2;
const isChallenge = (session: LessonSession) => session.step === challengeStep(session);
const blocksOnPractice = (session: LessonSession, facts: LessonSessionFacts) => session.step === practiceStep(session) && !facts.practiceComplete;
const clampStep = (step: number, shape: SessionShape) => Math.max(WELCOME_STEP, Math.min(step, challengeStep(shape)));

const BEHAVIOUR: Record<LessonSessionStatus, StateBehaviour> = {
  notStarted: {
    canAdvance: () => true,
    advance: (session) => sessionAtStep(WELCOME_STEP + 1, session),
    back: (session) => session,
  },
  inProgress: {
    canAdvance: () => true,
    advance: (session) => sessionAtStep(session.step + 1, session),
    back: (session) => sessionAtStep(session.step - 1, session),
  },
  reviewing: {
    // The challenge is left by scoring it (completeLessonSession), not by Continue.
    canAdvance: (session, facts) => !isChallenge(session) && !blocksOnPractice(session, facts),
    advance: (session) => sessionAtStep(session.step + 1, session),
    back: (session) => sessionAtStep(session.step - 1, session),
  },
  completed: {
    canAdvance: (session, facts) => !isChallenge(session) && !blocksOnPractice(session, facts),
    advance: (session) => withScore(session, session.step + 1),
    back: (session) => withScore(session, session.step - 1),
  },
};

function sessionAtStep(step: number, shape: SessionShape): LessonSession {
  const { stepCount } = shape;
  if (step <= WELCOME_STEP) return { status: "notStarted", step: WELCOME_STEP, stepCount };
  if (step < practiceStep(shape)) return { status: "inProgress", step, stepCount };
  return { status: "reviewing", step: clampStep(step, shape), stepCount };
}

function withScore(session: LessonSession, step: number): LessonSession {
  if (session.status !== "completed") return session;
  return { status: "completed", score: session.score, step: clampStep(step, session), stepCount: session.stepCount };
}

/** Thrown when a lesson has too few steps to have a welcome, study, practice and challenge. */
export class LessonShapeError extends RangeError {
  constructor(stepCount: number) {
    super(`A lesson needs at least ${MIN_LESSON_STEPS} steps, not ${stepCount}`);
    this.name = "LessonShapeError";
  }
}

/**
 * Rebuilds the session from saved progress: the step shown and the score, once the challenge was scored.
 * `stepCount` is how many steps this lesson has (LESSON_STEPS.length for a Japanese lesson).
 */
export function restoreLessonSession(saved: { step: number; score: number | null }, stepCount: number = LESSON_STEPS.length): LessonSession {
  if (!Number.isInteger(stepCount) || stepCount < MIN_LESSON_STEPS) throw new LessonShapeError(stepCount);
  const shape = { stepCount };
  if (saved.score !== null) return { status: "completed", score: saved.score, step: clampStep(saved.step, shape), stepCount };
  return sessionAtStep(saved.step, shape);
}

export const canAdvanceLessonSession = (session: LessonSession, facts: LessonSessionFacts) => BEHAVIOUR[session.status].canAdvance(session, facts);
export const canGoBackInLessonSession = (session: LessonSession) => session.step > WELCOME_STEP;
/** Whether the session is on its last step, where Continue is not offered. */
export const isOnLastStep = (session: LessonSession) => isChallenge(session);

/** Continue: the next step, or the same session when the current state doesn't allow moving on yet. */
export function advanceLessonSession(session: LessonSession, facts: LessonSessionFacts): LessonSession {
  return canAdvanceLessonSession(session, facts) ? BEHAVIOUR[session.status].advance(session) : session;
}

export const lessonSessionBack = (session: LessonSession) => BEHAVIOUR[session.status].back(session);

/** Scoring the final challenge completes the session; from any other step nothing changes. */
export function completeLessonSession(session: LessonSession, score: number): LessonSession {
  if (session.status !== "reviewing" || !isChallenge(session)) return session;
  return { status: "completed", score, step: challengeStep(session), stepCount: session.stepCount };
}

/** Whether Continue is waiting for the practice questions to be answered. */
export const awaitsPractice = (session: LessonSession, facts: LessonSessionFacts) => blocksOnPractice(session, facts);
