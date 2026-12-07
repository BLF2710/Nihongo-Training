import type { EnglishNextStep, PlanItem, StepStatus } from "../../lib/englishDashboard.ts";
import { selectPlural } from "../plural.ts";

// The English dashboard's words in English. This catalog defines the shape every other locale's must match, so a
// missing or misnamed entry in another locale fails the type check.

export type DayPeriod = "morning" | "afternoon" | "evening";
/** The main card's small label, title and one-line detail. */
export type Heading = { label: string; title: string; detail: string };
export type PlanText = { title: string; detail: string };

const unitTest = (unitNumber: number) => `Unit ${unitNumber} test`;

export const en = {
  greeting: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening" } satisfies Record<DayPeriod, string>,
  readyPrompt: "Ready for some English today?",
  courseNav: "Course",
  changeLevel: "· Change",
  mapShort: "Map",
  mapLong: "Open the map",
  progressFailed: "Your progress could not be loaded. The study tools below still work.",
  phonePanels: { label: "Show", today: "Today", tools: "Study tools" },
  localeSwitch: "Interface language",

  nextStep: {
    actions: {
      lesson: "Continue learning", assessment: "Take the unit test", "level-complete": "Choose what's next", "nothing-open": "Browse lessons",
    } satisfies Record<EnglishNextStep["kind"], string>,
    loading: { label: "Your next step", title: "Loading your progress…", detail: "" } satisfies Heading,
    heading(step: EnglishNextStep, isTrack: boolean): Heading {
      if (step.kind === "lesson") return { label: `Unit ${step.unit.number} · ${step.unit.title}`, title: step.lesson.title, detail: "Pick up where you left off." };
      if (step.kind === "assessment") return { label: `Unit ${step.unit.number} · ${step.unit.title}`, title: "Time for the unit test", detail: "Every lesson is done. Score 80% to complete the unit." };
      if (step.kind === "level-complete") return { label: "Complete", title: "You finished this course!", detail: isTrack ? "Choose another topic track to keep building your vocabulary." : "Try the mock exam, or move on to the next level." };
      return { label: "Your next step", title: "Choose a lesson", detail: "Browse the units to see what is open." };
    },
    status: { done: "finished", current: "you are here", open: "open", locked: "not open yet" } satisfies Record<StepStatus, string>,
    lessonsInUnit: (unitNumber: number) => `Lessons in Unit ${unitNumber}`,
    lessonPosition: (position: number, total: number) => `Lesson ${position} of ${total}`,
    allLessonsDone: "All lessons done",
    seeUnit: (unitNumber: number) => `See all of Unit ${unitNumber}`,
    path: (stageName: string) => `Your path · ${stageName}`,
    lessonsDone: (done: number, total: number) => `${done} of ${total} ${selectPlural("en", total, { one: "lesson", other: "lessons" })}`,
    unitsOf: (stageName: string) => `Units of ${stageName}`,
    unitStatus: (unitNumber: number, status: string) => `Unit ${unitNumber}: ${status}`,
  },

  today: {
    title: "Today",
    statistics: "Statistics →",
    streak: "Streak",
    streakDays: (days: number) => `${days} ${selectPlural("en", days, { one: "day", other: "days" })}`,
    doneToday: "Done for today ✓",
    keepStreak: "Study today to keep it",
    levelFallback: "Level",
    level: (level: number) => `Level ${level}`,
    levelProgress: (percent: number, nextLevel: number) => `${percent}% of the way to level ${nextLevel}`,
    practiceTitle: "Practice for today",
    practiceEmpty: "Finish your first lesson and practice for it shows up here.",
    describe(item: PlanItem): PlanText {
      switch (item.kind) {
        case "lesson": return { title: item.lessonTitle, detail: `Unit ${item.unitNumber} · your next lesson` };
        case "unit-test": return { title: unitTest(item.unitNumber), detail: "Every lesson is done: score 80% to complete the unit." };
        case "flashcards": return { title: "Flashcards", detail: item.cardsDue ? `${item.cardsDue} ${selectPlural("en", item.cardsDue, { one: "card", other: "cards" })} ready` : "Words from your lessons" };
        case "review": return { title: `Review Unit ${item.unitNumber}`, detail: "Questions and words, ten at a time." };
        case "listening": return { title: "Listening", detail: `Unit ${item.unitNumber}: hear it and choose.` };
        case "speaking": return { title: "Speaking", detail: `Unit ${item.unitNumber}: say it aloud.` };
      }
    },
  },

  tools: {
    heading: "Study tools",
    cardsDue: " cards due",
    groups: {
      learn: { title: "Learn", blurb: "New words and grammar" },
      practise: { title: "Practise", blurb: "Make it stick" },
      test: { title: "Test and play", blurb: "Check yourself, then have fun" },
    },
    tools: {
      lessons: { title: "Lessons", detail: "Unit by unit" },
      vocabulary: { title: "Vocabulary", detail: "Words you've met" },
      grammar: { title: "Grammar", detail: "Every rule" },
      summary: { title: "Summary", detail: "All on one page" },
      flashcards: { title: "Flashcards", detail: "Spaced repetition" },
      review: { title: "Review", detail: "Mixed questions" },
      listening: { title: "Listen & speak", detail: "Hear it, say it" },
      reading: { title: "Reading", detail: "Real texts too" },
      unitTests: { title: "Unit tests", detail: "80% to pass" },
      mockExam: { title: "Mock exam", detail: "Timed level test" },
      mistakes: { title: "Mistakes", detail: "Fix your errors" },
      arcade: { title: "Arcade", detail: "Word games" },
    },
  },
};

export type DashboardMessages = typeof en;
export type StudyToolGroupId = keyof DashboardMessages["tools"]["groups"];
export type StudyToolId = keyof DashboardMessages["tools"]["tools"];
