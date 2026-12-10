// What the Japanese dashboard (/dashboard for Japanese learners) suggests: the next lesson or unit assessment of the
// chosen level, and a balanced plan for today. Pure: the page passes in the units, the kanji counts and the day.

type DashboardLesson = { slug: string; title: string; isPlaceholder?: boolean; allowed: boolean; completed: boolean };
export type JapaneseDashboardUnit = {
  id: string; number: number; title: string; allowed: boolean; completed: boolean;
  assessmentUnlocked: boolean; assessmentPassed: boolean; lessons: readonly DashboardLesson[];
};

export type JapaneseNextStep =
  | { kind: "lesson"; unit: JapaneseDashboardUnit; lesson: DashboardLesson; href: string }
  | { kind: "assessment"; unit: JapaneseDashboardUnit; href: string }
  | { kind: "level-complete"; href: string }
  | { kind: "nothing-open"; href: string }
  | { kind: "no-units"; href: string };

/** One suggestion for today, as data: the catalog words it. */
export type JapanesePlanItem = { icon: string; href: string } & (
  | { kind: "lesson"; lessonTitle: string; unitNumber: number }
  | { kind: "assessment"; unitNumber: number }
  | { kind: "review-unit" | "listening" | "speaking"; unitNumber: number }
  | { kind: "review-kana" }
  | { kind: "kanji"; mastered: number | null; total: number }
);

export type KanjiCount = { mastered: number | null; total: number };

export const LEVELS_PAGE = "/levels?next=/";
const LESSONS_PAGE = "/lessons";
export const MAX_PLAN_ITEMS = 4;
const SKILLS = ["listening", "speaking"] as const;

/** The first open unit not yet complete: its assessment when every lesson is done, otherwise its next lesson. */
export function japaneseNextStep(units: readonly JapaneseDashboardUnit[]): JapaneseNextStep {
  if (!units.length) return { kind: "no-units", href: LEVELS_PAGE };
  const unit = units.find(item => item.allowed && !item.completed);
  if (!unit) return units.every(item => item.completed) ? { kind: "level-complete", href: LEVELS_PAGE } : { kind: "nothing-open", href: LESSONS_PAGE };
  if (unit.assessmentUnlocked && !unit.assessmentPassed) return { kind: "assessment", unit, href: `/quizzes/${unit.id}` };
  const lesson = unit.lessons.find(item => !item.isPlaceholder && item.allowed && !item.completed);
  return lesson ? { kind: "lesson", unit, lesson, href: `/lessons/japanese/${lesson.slug}` } : { kind: "nothing-open", href: LESSONS_PAGE };
}

/** The unit to review and practise: the one being worked on, or else the last one opened. */
export const japaneseFocusUnit = <U extends JapaneseDashboardUnit>(units: readonly U[]): U | undefined =>
  units.find(unit => unit.allowed && !unit.completed) ?? units.findLast(unit => unit.allowed);

/** Something new, something to review, a skill (listening and speaking take turns by day) and kanji. */
export function japaneseTodayPlan(options: { step: JapaneseNextStep; focus: JapaneseDashboardUnit | undefined; kanji: KanjiCount; day: number; level: string }): JapanesePlanItem[] {
  const { step, focus, kanji, day, level } = options;
  const skill = SKILLS[day % SKILLS.length];
  const items: (JapanesePlanItem | null)[] = [
    step.kind === "lesson" ? { kind: "lesson", icon: "📖", lessonTitle: step.lesson.title, unitNumber: step.unit.number, href: step.href }
      : step.kind === "assessment" ? { kind: "assessment", icon: "📝", unitNumber: step.unit.number, href: step.href } : null,
    focus ? { kind: "review-unit", icon: "🔄", unitNumber: focus.number, href: `/review?unit=${focus.id}` } : { kind: "review-kana", icon: "あ", href: "/review/hiragana" },
    focus ? { kind: skill, icon: skill === "listening" ? "🎧" : "🎤", unitNumber: focus.number, href: `/${skill}?unit=${focus.id}` } : null,
    { kind: "kanji", icon: "漢", ...kanji, href: kanji.mastered ? "/learn/kanji/practice" : `/learn/kanji?level=${level}` },
  ];
  return items.filter(item => item !== null).slice(0, MAX_PLAN_ITEMS);
}
