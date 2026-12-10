// Where a learner stands in a course, for any language's dashboard: a unit's lessons as a trail and a level's units as
// a path. Pure: the page passes in the units.

export type TrailLesson = { slug: string; title: string; isPlaceholder?: boolean; allowed: boolean; completed: boolean };
export type TrailUnit = { id: string; completed: boolean; allowed: boolean; lessons: readonly TrailLesson[] };

/** Where a unit or lesson stands for the learner: finished, the one to do next, open to visit, or not open yet. */
export type StepStatus = "done" | "current" | "open" | "locked";

/** A unit's lessons (placeholders left out), with the first open, unfinished one marked as current. */
export function lessonTrail<L extends TrailLesson>(unit: { lessons: readonly L[] }): { lesson: L; status: StepStatus }[] {
  const lessons = unit.lessons.filter(lesson => !lesson.isPlaceholder);
  const current = lessons.find(lesson => lesson.allowed && !lesson.completed);
  return lessons.map(lesson => ({ lesson, status: lesson.completed ? "done" : lesson === current ? "current" : lesson.allowed ? "open" : "locked" }));
}

/** A level's units as a path, with the unit being worked on (if any) marked as current. */
export const unitPath = <U extends Omit<TrailUnit, "lessons">>(units: readonly U[], currentUnitId: string | null): { unit: U; status: StepStatus }[] =>
  units.map(unit => ({ unit, status: unit.completed ? "done" : unit.id === currentUnitId ? "current" : unit.allowed ? "open" : "locked" }));

/** The 1-based place of the current lesson in a trail, or 0 when none is current. */
export const trailPosition = (trail: readonly { status: StepStatus }[]) => trail.findIndex(item => item.status === "current") + 1;
