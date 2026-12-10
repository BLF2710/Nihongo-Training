import type { StepStatus } from "../../lib/courseTrail.ts";
import type { JapaneseNextStep, JapanesePlanItem } from "../../lib/japaneseDashboard.ts";
import type { ActivityKind } from "../../lib/activitySession.ts";
import { selectPlural } from "../plural.ts";

// The Japanese dashboard's words. The Japanese course keeps an English interface, so this is its only catalog for now;
// a translation would be typed against `JapaneseDashboardMessages`, as the English dashboard's are.

export type DayPeriod = "morning" | "afternoon" | "evening";
export type Heading = { label: string; title: string; detail: string };
export type PlanText = { title: string; detail: string };

const plural = (count: number, one: string, other: string) => `${count} ${selectPlural("en", count, { one, other })}`;

export const japaneseDashboardEn = {
  greeting: {
    ja: { morning: "おはようございます", afternoon: "こんにちは", evening: "こんばんは" },
    en: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening" },
  } satisfies Record<"ja" | "en", Record<DayPeriod, string>>,
  welcome: "Welcome to your Japanese learning hub.",
  courseNav: "Course",
  levelChip: (level: string) => `🇯🇵 Japanese · ${level} · Change`,
  profile: "Profile & settings",
  courseFailed: "Course progress could not be refreshed. ",
  profileFailed: "Account progress could not be refreshed. ",
  toolsStillWork: "Your study tools are still available.",
  retry: "Retry",
  phonePanels: { label: "Show", today: "Today", plan: "Suggested", tools: "Study tools" },

  nextStep: {
    loading: { label: "Your next step", title: "Let’s keep learning", detail: "Loading your saved course progress…" } satisfies Heading,
    failed: { label: "Your next step", title: "Explore your course", detail: "Open Lessons to check your available units." } satisfies Heading,
    heading(step: JapaneseNextStep, level: string): Heading {
      switch (step.kind) {
        case "lesson": return { label: `${level} Unit ${step.unit.number} · ${step.unit.title}`, title: step.lesson.title, detail: "Pick up where you left off." };
        case "assessment": return { label: `${level} Unit ${step.unit.number} · ${step.unit.title}`, title: `Ready for Unit ${step.unit.number} assessment`, detail: "All lessons are complete. Put them together in the unit assessment." };
        case "level-complete": return { label: `${level} complete`, title: "Your current course is complete!", detail: `You finished ${level}. Try the wrap-up tools, or move on to the next level.` };
        case "nothing-open": return { label: "Your next step", title: "Choose your learning path", detail: "Browse your units to see what is open and what comes next." };
        case "no-units": return { label: "Your next step", title: `${level} lessons are coming soon`, detail: "Choose another level to keep studying." };
      }
    },
    resumeLabel: "Pick up where you left off",
    inProgress: { lesson: "Lesson in progress", speed: "Speed Quiz in progress", assessment: "Assessment in progress", review: "Practice in progress", kanji: "Practice in progress" } satisfies Record<ActivityKind, string>,
    placeSaved: " · your place is saved in this browser.",
    actions: {
      resume: "Resume session", lesson: "Continue learning", assessment: "Start assessment",
      "level-complete": "Choose a level", "nothing-open": "Browse lessons", "no-units": "Choose a level", failed: "Browse lessons",
    } satisfies Record<JapaneseNextStep["kind"] | "resume" | "failed", string>,
    allUnits: "All units",
    lessonsInUnit: (unitNumber: number) => `Lessons in Unit ${unitNumber}`,
    lessonPosition: (position: number, total: number) => `Lesson ${position} of ${total}`,
    allLessonsDone: "All lessons done",
    ringLabel: (done: number, total: number, level: string) => `${done} of ${total} ${level} lessons completed`,
    ringCaption: "of level",
    lessonsDone: (done: number, total: number) => `${done} / ${total} lessons`,
    stampLessons: (done: number, total: number) => `${done}/${total}`,
    path: "Your path",
    pathOf: (level: string, title: string) => `${level} · ${title}`,
    viewAssessments: "Assessments →",
    status: { done: "Complete", current: "In progress", open: "Open", locked: "Locked" } satisfies Record<StepStatus, string>,
    unitStatus: (unitNumber: number, status: string) => `Unit ${unitNumber} · ${status}`,
  },

  today: {
    heading: "Today",
    statistics: "Statistics →",
    streak: "Streak",
    streakDays: (days: number) => plural(days, "day", "days"),
    doneToday: "Done for today ✓",
    keepStreak: "Learn today to keep it",
    startStreak: "Learn today to start one",
    best: (days: number) => ` · best ${days}`,
    level: (level: number) => `Level ${level}`,
    xp: (xp: number, next: number | null) => next === null ? "Highest level reached" : `${xp} / ${next} XP`,
    xpLabel: "XP progress to next level",
    achievements: (count: number) => `${plural(count, "achievement", "achievements")} · `,
    seeAchievements: "see them",
    profileLoading: "Loading your XP and streak…",
    profileFailed: "Account progress unavailable.",
    review: {
      title: "Daily review",
      due: (count: number) => `${count} due today`,
      split: (now: number, fresh: number) => `${now} to review · ${fresh} new`,
      empty: "Finish a lesson to start your deck.",
      caughtUp: "All caught up ✓",
      fallback: "Words and kanji from your lessons.",
    },
    goal: {
      title: "Daily goal",
      minutes: (done: number, goal: number) => `${done} / ${goal} min`,
      progressLabel: "Study time toward today's goal",
      reached: "Goal reached today ✓",
      left: (minutes: number) => `About ${plural(minutes, "more minute", "more minutes")} of lessons or practice.`,
      unavailable: "Today's study time is unavailable.",
      change: "Change goal",
    },
    mistakes: {
      title: "Mistake notebook",
      open: (count: number) => `${count} to practise`,
      none: "No mistakes waiting ✓",
      detail: "Wrong answers from lessons, reviews and tests.",
    },
    kanji: {
      title: (level: string) => `${level} kanji mastered`,
      count: (mastered: number, total: number) => `${mastered} / ${total}`,
      progressLabel: (level: string) => `${level} kanji mastered`,
      detail: "3 correct answers and 80% accuracy each.",
    },
  },

  plan: {
    heading: "Suggested for today",
    blurb: "A balanced session: something new, something to review, and a skill.",
    describe(item: JapanesePlanItem, level: string): PlanText {
      switch (item.kind) {
        case "lesson": return { title: item.lessonTitle, detail: `${level} Unit ${item.unitNumber} · next lesson` };
        case "assessment": return { title: `Take the Unit ${item.unitNumber} assessment`, detail: "Score 80% to complete the unit." };
        case "review-unit": return { title: `Review Unit ${item.unitNumber}`, detail: "A mixed set of 12 questions." };
        case "review-kana": return { title: "Review kana", detail: "Practise the characters you find hardest." };
        case "listening": return { title: "Listening practice", detail: `Unit ${item.unitNumber}: hear and choose.` };
        case "speaking": return { title: "Speaking practice", detail: `Unit ${item.unitNumber}: say it aloud.` };
        case "kanji": return {
          title: item.mastered ? "Kanji practice" : "Meet your kanji",
          detail: item.mastered !== null && item.total ? `${item.mastered} of ${item.total} ${level} kanji mastered.` : "Meanings and readings from your lessons.",
        };
      }
    },
  },

  ask: {
    heading: "Ask & connect",
    assistant: "Ask the study assistant",
    placeholder: "e.g. What does 思う mean?",
    submit: "Ask",
    messages: { title: "Messages", detail: "Practise with other learners." },
    support: { title: "Help & support", detail: "Questions about your account or lessons." },
    newCount: (count: number) => `${count} new`,
  },

  shelf: {
    heading: "Study tools",
    groups: {
      learn: { title: "Learn", mark: "学", blurb: "Words, grammar and script" },
      practise: { title: "Practise", mark: "練", blurb: "Make it stick" },
      play: { title: "Test & play", mark: "試", blurb: "Check yourself, then have fun" },
    },
    tools: {
      vocabulary: { title: "Vocabulary", detail: "With audio" },
      grammar: { title: "Grammar", detail: "Every pattern" },
      kana: { title: "Kana", detail: "Stroke order" },
      kanji: { title: "Kanji", detail: "Readings" },
      reading: { title: "Reading", detail: "Short passages" },
      summary: { title: "Summary", detail: "One page" },
      unitReview: { title: "Review", detail: "Per unit" },
      cumulative: { title: "Cumulative", detail: "Whole level" },
      listening: { title: "Listening", detail: "Hear, choose" },
      speaking: { title: "Speaking", detail: "Say it aloud" },
      kanjiPractice: { title: "Kanji drill", detail: "Quiz yourself" },
      kanaReview: { title: "Kana review", detail: "Hard ones" },
      assessments: { title: "Unit tests", detail: "80% to pass" },
      mockExam: { title: "Mock exam", detail: "Timed" },
      speedQuiz: { title: "Speed quiz", detail: "Kana vs clock" },
      particles: { title: "Particles", detail: "は, を, に…" },
      errands: { title: "Errands", detail: "Island game" },
      village: { title: "Village", detail: "Daily news" },
    },
    mockExamLocked: (unitNumber: number) => `At Unit ${unitNumber}`,
  },
};

export type JapaneseDashboardMessages = typeof japaneseDashboardEn;
export type ShelfGroupId = keyof JapaneseDashboardMessages["shelf"]["groups"];
export type ShelfToolId = keyof JapaneseDashboardMessages["shelf"]["tools"];
