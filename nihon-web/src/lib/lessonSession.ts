/**
 * State pattern for a lesson session: not started → in progress (studying) → reviewing (practice and the final
 * challenge) → completed. Each status has its own behaviour object deciding where Continue and Back lead, so the
 * page asks the current state instead of comparing step numbers.
 */
export const LESSON_STEPS = ["Welcome", "Vocabulary", "Concept", "Examples", "Conversation", "Practice", "Challenge"] as const;

const WELCOME_STEP = 0;
const PRACTICE_STEP = 5;
const CHALLENGE_STEP = LESSON_STEPS.length - 1;

export type LessonSession =
  | { status: "notStarted"; step: typeof WELCOME_STEP }
  | { status: "inProgress"; step: number }
  | { status: "reviewing"; step: number }
  /** Finished: the learner may page back through the lesson; the score stays. */
  | { status: "completed"; step: number; score: number };

/** What the page knows that a transition depends on. */
export type LessonSessionFacts = { practiceComplete: boolean };

type LessonSessionStatus = LessonSession["status"];

type StateBehaviour = {
  canAdvance(session: LessonSession, facts: LessonSessionFacts): boolean;
  advance(session: LessonSession): LessonSession;
  back(session: LessonSession): LessonSession;
};

const isChallenge = (session: LessonSession) => session.step === CHALLENGE_STEP;
const blocksOnPractice = (session: LessonSession, facts: LessonSessionFacts) => session.step === PRACTICE_STEP && !facts.practiceComplete;

const BEHAVIOUR: Record<LessonSessionStatus, StateBehaviour> = {
  notStarted: {
    canAdvance: () => true,
    advance: () => sessionAtStep(WELCOME_STEP + 1),
    back: (session) => session,
  },
  inProgress: {
    canAdvance: () => true,
    advance: (session) => sessionAtStep(session.step + 1),
    back: (session) => sessionAtStep(session.step - 1),
  },
  reviewing: {
    // The challenge is left by scoring it (completeLessonSession), not by Continue.
    canAdvance: (session, facts) => !isChallenge(session) && !blocksOnPractice(session, facts),
    advance: (session) => sessionAtStep(session.step + 1),
    back: (session) => sessionAtStep(session.step - 1),
  },
  completed: {
    canAdvance: (session, facts) => !isChallenge(session) && !blocksOnPractice(session, facts),
    advance: (session) => withScore(session, session.step + 1),
    back: (session) => withScore(session, session.step - 1),
  },
};

function sessionAtStep(step: number): LessonSession {
  if (step <= WELCOME_STEP) return { status: "notStarted", step: WELCOME_STEP };
  if (step < PRACTICE_STEP) return { status: "inProgress", step };
  return { status: "reviewing", step: Math.min(step, CHALLENGE_STEP) };
}

function withScore(session: LessonSession, step: number): LessonSession {
  if (session.status !== "completed") return session;
  return { status: "completed", score: session.score, step: Math.max(WELCOME_STEP, Math.min(step, CHALLENGE_STEP)) };
}

/** Rebuilds the session from saved progress: the step shown and the score, once the challenge was scored. */
export function restoreLessonSession(saved: { step: number; score: number | null }): LessonSession {
  if (saved.score !== null) return { status: "completed", score: saved.score, step: Math.max(WELCOME_STEP, Math.min(saved.step, CHALLENGE_STEP)) };
  return sessionAtStep(saved.step);
}

export const canAdvanceLessonSession = (session: LessonSession, facts: LessonSessionFacts) => BEHAVIOUR[session.status].canAdvance(session, facts);
export const canGoBackInLessonSession = (session: LessonSession) => session.step > WELCOME_STEP;

/** Continue: the next step, or the same session when the current state doesn't allow moving on yet. */
export function advanceLessonSession(session: LessonSession, facts: LessonSessionFacts): LessonSession {
  return canAdvanceLessonSession(session, facts) ? BEHAVIOUR[session.status].advance(session) : session;
}

export const lessonSessionBack = (session: LessonSession) => BEHAVIOUR[session.status].back(session);

/** Scoring the final challenge completes the session; from any other step nothing changes. */
export function completeLessonSession(session: LessonSession, score: number): LessonSession {
  return session.status === "reviewing" && isChallenge(session) ? { status: "completed", score, step: CHALLENGE_STEP } : session;
}

/** Whether Continue is waiting for the practice questions to be answered. */
export const awaitsPractice = (session: LessonSession, facts: LessonSessionFacts) => blocksOnPractice(session, facts);
