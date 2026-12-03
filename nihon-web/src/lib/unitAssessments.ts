import type { CharacterId } from "./cast";
import type { CourseLanguage } from "./courseLevel";

// How each course presents its unit tests: the Japanese course's are trials in Kurama's dojo; the English course's are
// plain unit tests with Hakase, who guides its lessons. A new course adds an entry here rather than a branch in the pages.
export type AssessmentCourse = {
  badge: string;
  intro: string;
  guide: CharacterId;
  /** Whether the tests are framed as the dojo's trials (its hall and the 合格 seal). */
  isDojo: boolean;
  /** The page that reviews one unit, which a failed test points to. */
  reviewPage: string;
  listNote: string;
  emptyNote: (level: string) => string;
  welcome: (questionCount: number, passPercent: number) => string;
  passed: (unitNumber: number) => string;
  /** Before and after the link to the unit review. */
  notYet: readonly [string, string];
};

export const ASSESSMENT_COURSES: Readonly<Record<CourseLanguage, AssessmentCourse>> = {
  japanese: {
    badge: "🇯🇵 Japanese", intro: "Check what you have learned across each Japanese unit.", guide: "kurama", isDojo: true, reviewPage: "/review",
    listNote: "Each unit ends with a trial in my dojo. Finish its lessons, then show me what you have learned.",
    emptyNote: level => `${level} has no unit assessments yet.`,
    welcome: (questionCount, passPercent) => `Welcome to the dojo. Answer all ${questionCount} questions, then I judge them together: ${passPercent}% passes the trial.`,
    passed: unitNumber => `Well fought. You have passed the trial of Unit ${unitNumber}.`,
    notYet: ["Not yet. Train with the", "then come back to the dojo."],
  },
  english: {
    badge: "🇬🇧 English", intro: "Each English unit ends with a test. Pass it to complete the unit.", guide: "hakase", isDojo: false, reviewPage: "/english/review",
    listNote: "Finish a unit's lessons and its test opens. Take your time: you can retake it whenever you like.",
    emptyNote: level => `${level} has no unit tests yet.`,
    welcome: (questionCount, passPercent) => `Answer all ${questionCount} questions, then I mark them together: ${passPercent}% passes the unit.`,
    passed: unitNumber => `Well done. You have passed the Unit ${unitNumber} test.`,
    notYet: ["Not yet. Practise with the", "then try again."],
  },
};

/** The course a unit belongs to, from its id (`english-a2-unit-1`, `japanese-n5-unit-4`). */
export const courseOfUnit = (unitId: string): CourseLanguage => unitId.startsWith("english-") ? "english" : "japanese";

/** The review of one unit, in its own course. */
export const unitReviewHref = (unitId: string) => `${ASSESSMENT_COURSES[courseOfUnit(unitId)].reviewPage}?unit=${encodeURIComponent(unitId)}`;
