// What the English study dashboard (/dashboard for English learners) suggests: the next lesson or unit test of the
// chosen level, and a short plan for today. Pure: the page passes in the units and the day.

type DashboardLesson = { slug: string; title: string; isPlaceholder?: boolean; allowed: boolean; completed: boolean };
export type DashboardUnit = {
  id: string; number: number; title: string; isPlaceholder?: boolean; allowed: boolean; completed: boolean;
  completedLessons: number; totalLessons: number; assessmentUnlocked: boolean; assessmentPassed: boolean; lessons: readonly DashboardLesson[];
};

export type EnglishNextStep =
  | { kind: "lesson"; unit: DashboardUnit; lesson: DashboardLesson; href: string }
  | { kind: "assessment"; unit: DashboardUnit; href: string }
  | { kind: "level-complete"; href: string }
  | { kind: "nothing-open"; href: string };

/** One suggestion for today, as data: the page words it in the learner's interface language. */
export type PlanItem = { icon: string; href: string } & (
  | { kind: "lesson"; lessonTitle: string; unitNumber: number }
  | { kind: "unit-test"; unitNumber: number }
  | { kind: "flashcards"; cardsDue: number | null }
  | { kind: "review" | "listening" | "speaking"; unitNumber: number }
);
export type PlanItemOf<Kind extends PlanItem["kind"]> = Extract<PlanItem, { kind: Kind }>;

const LEVELS_PAGE = "/levels?next=/dashboard";

/** The units of a level (`english-a2-unit-…`), without placeholders, in course order. */
export const englishUnitsOfLevel = <U extends DashboardUnit>(units: readonly U[], level: string): U[] =>
  units.filter(unit => unit.id.startsWith(`english-${level.toLowerCase()}-unit-`) && !unit.isPlaceholder);

/** The first open unit not yet complete: its unit test when every lesson is done, otherwise its next lesson. */
export function englishNextStep(units: readonly DashboardUnit[]): EnglishNextStep {
  const unit = units.find(item => item.allowed && !item.completed);
  if (!unit) return units.length && units.every(item => item.completed) ? { kind: "level-complete", href: LEVELS_PAGE } : { kind: "nothing-open", href: "/lessons" };
  if (unit.assessmentUnlocked && !unit.assessmentPassed) return { kind: "assessment", unit, href: `/quizzes/${unit.id}` };
  const lesson = unit.lessons.find(item => !item.isPlaceholder && item.allowed && !item.completed);
  return lesson ? { kind: "lesson", unit, lesson, href: `/lessons/english/${lesson.slug}` } : { kind: "nothing-open", href: `/lessons?unit=${unit.id}` };
}

/** The unit to review and practise: the one in progress, or else the last one opened. */
export const englishFocusUnit = <U extends DashboardUnit>(units: readonly U[]): U | undefined =>
  units.find(unit => unit.allowed && !unit.completed && unit.completedLessons > 0) ?? units.findLast(unit => unit.allowed && unit.completedLessons > 0);

/** A short, balanced plan: the next step, flashcards, a review and a skill (listening and speaking take turns by day). */
export function englishTodayPlan(step: EnglishNextStep, focus: DashboardUnit | undefined, cardsDue: number | null, day: number): PlanItem[] {
  const isListeningDay = day % 2 === 0;
  const next: PlanItem | null = step.kind === "lesson" ? { kind: "lesson", icon: "📖", lessonTitle: step.lesson.title, unitNumber: step.unit.number, href: step.href }
    : step.kind === "assessment" ? { kind: "unit-test", icon: "📝", unitNumber: step.unit.number, href: step.href }
    : null;
  const unitQuery = focus ? `?unit=${focus.id}` : "";
  const items: (PlanItem | null)[] = [
    next,
    cardsDue === null || cardsDue > 0 ? { kind: "flashcards", icon: "🗂️", cardsDue, href: "/english/flashcards" } : null,
    focus ? { kind: "review", icon: "🔄", unitNumber: focus.number, href: `/english/review${unitQuery}` } : null,
    focus ? (isListeningDay
      ? { kind: "listening", icon: "🎧", unitNumber: focus.number, href: `/english/listening${unitQuery}` }
      : { kind: "speaking", icon: "🎤", unitNumber: focus.number, href: `/english/speaking${unitQuery}` }) : null,
  ];
  return items.filter(item => item !== null);
}

/** Where a unit or lesson stands for the learner: finished, the one to do next, open to visit, or not open yet. */
export type StepStatus = "done" | "current" | "open" | "locked";

/** The level's units as a path, with the unit of the next step marked as current. */
export const englishUnitPath = <U extends DashboardUnit>(units: readonly U[], step: EnglishNextStep): { unit: U; status: StepStatus }[] =>
  units.map(unit => ({ unit, status: unit.completed ? "done" : "unit" in step && step.unit.id === unit.id ? "current" : unit.allowed ? "open" : "locked" }));

/** A unit's lessons (placeholders left out), with the first open, unfinished one marked as current. */
export function englishLessonTrail(unit: DashboardUnit): { lesson: DashboardLesson; status: StepStatus }[] {
  const lessons = unit.lessons.filter(lesson => !lesson.isPlaceholder);
  const current = lessons.find(lesson => lesson.allowed && !lesson.completed);
  return lessons.map(lesson => ({ lesson, status: lesson.completed ? "done" : lesson === current ? "current" : lesson.allowed ? "open" : "locked" }));
}
