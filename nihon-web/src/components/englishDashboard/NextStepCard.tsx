import { Link } from "react-router-dom";
import { isEnglishTrack } from "../../../../shared/course/english/schema.ts";
import { englishLessonTrail, englishUnitPath } from "../../lib/englishDashboard";
import type { DashboardUnit, EnglishNextStep, StepStatus } from "../../lib/englishDashboard";

// The English dashboard's main card: the one thing to do next, where it sits in its unit (a trail of lessons), and
// where the unit sits in the level (a path of units).

const whiteFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const ACTION: Record<EnglishNextStep["kind"], string> = {
  lesson: "Continue learning", assessment: "Take the unit test", "level-complete": "Choose what's next", "nothing-open": "Browse lessons",
};
const STATUS_TEXT: Record<StepStatus, string> = { done: "finished", current: "you are here", open: "open", locked: "not open yet" };
const TRAIL_LOOK: Record<StepStatus, string> = { done: "bg-white", current: "bg-amber-300", open: "bg-white/30", locked: "bg-white/15" };
// A finished unit carries a wax seal; the others are shields, gold for the one in hand.
const PATH_LOOK: Record<StepStatus, string> = {
  done: "medieval-seal", current: "medieval-shield bg-amber-300 text-gray-900",
  open: "medieval-shield bg-white/25 text-white", locked: "medieval-shield bg-white/10 text-white/50",
};

type Props = { step: EnglishNextStep; units: readonly DashboardUnit[]; level: string; stageName: string; isLoading: boolean };

function headingOf(step: EnglishNextStep, level: string): { label: string; title: string; detail: string } {
  if (step.kind === "lesson") return { label: `Unit ${step.unit.number} · ${step.unit.title}`, title: step.lesson.title, detail: "Pick up where you left off." };
  if (step.kind === "assessment") return { label: `Unit ${step.unit.number} · ${step.unit.title}`, title: "Time for the unit test", detail: "Every lesson is done. Score 80% to complete the unit." };
  if (step.kind === "level-complete") return { label: "Complete", title: "You finished this course!", detail: isEnglishTrack(level) ? "Choose another topic track to keep building your vocabulary." : "Try the mock exam, or move on to the next level." };
  return { label: "Your next step", title: "Choose a lesson", detail: "Browse the units to see what is open." };
}

export function NextStepCard({ step, units, level, stageName, isLoading }: Props) {
  const heading = isLoading ? { label: "Your next step", title: "Loading your progress…", detail: "" } : headingOf(step, level);
  const trail = "unit" in step ? englishLessonTrail(step.unit) : [];
  const position = trail.findIndex(item => item.status === "current") + 1;
  const done = units.reduce((sum, unit) => sum + unit.completedLessons, 0), total = units.reduce((sum, unit) => sum + unit.totalLessons, 0);

  return <section aria-labelledby="next-heading" className="medieval-banner flex min-w-0 flex-col rounded-2xl p-4 text-white shadow-md sm:p-5">
    <p className="truncate text-xs font-bold uppercase tracking-wider text-emerald-100">{heading.label}</p>
    <h2 id="next-heading" className="mt-1 text-2xl font-black sm:text-3xl">{heading.title}</h2>
    {heading.detail && <p className="mt-1 hidden text-sm text-emerald-50 sm:block">{heading.detail}</p>}

    {trail.length > 0 && "unit" in step && <div className="mt-3 flex items-center gap-3">
      <ol aria-label={`Lessons in Unit ${step.unit.number}`} className="flex flex-1 gap-1">{trail.map(({ lesson, status }) =>
        <li key={lesson.slug} title={lesson.title} className={`h-2 flex-1 rounded-full ${TRAIL_LOOK[status]}`}><span className="sr-only">{lesson.title}: {STATUS_TEXT[status]}</span></li>)}
      </ol>
      <p className="shrink-0 text-xs font-semibold text-emerald-100">{position > 0 ? `Lesson ${position} of ${trail.length}` : "All lessons done"}</p>
    </div>}

    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Link to={step.href} className={`rounded-xl bg-white px-5 py-2.5 font-bold text-emerald-800 shadow-sm hover:bg-emerald-50 ${whiteFocus}`}>{ACTION[step.kind]} →</Link>
      {"unit" in step && <Link to={`/lessons?unit=${step.unit.id}`} className={`text-sm font-semibold text-emerald-50 underline-offset-4 hover:underline ${whiteFocus}`}>See all of Unit {step.unit.number}</Link>}
    </div>

    {units.length > 0 && <div className="mt-auto hidden pt-4 sm:block"><div className="border-t border-white/15 pt-3">
      <div className="flex items-baseline justify-between gap-2 text-xs text-emerald-100">
        <p className="font-bold uppercase tracking-wider">Your path · {stageName}</p>
        <p>{done} of {total} lessons</p>
      </div>
      <ol aria-label={`Units of ${stageName}`} className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${units.length}, minmax(0, 1fr))` }}>
        {englishUnitPath(units, step).map(({ unit, status }) => <li key={unit.id}><UnitStop unit={unit} status={status} /></li>)}
      </ol>
    </div></div>}
  </section>;
}

function UnitStop({ unit, status }: { unit: DashboardUnit; status: StepStatus }) {
  const body = <>
    <span aria-hidden="true" className={`mx-auto flex h-9 w-8 items-center justify-center text-sm font-black ${status === "done" ? "" : "pb-1"} ${PATH_LOOK[status]}`}>{status === "done" ? "✓" : status === "locked" ? "🔒" : unit.number}</span>
    <span className={`mt-1 block text-center text-[11px] leading-tight line-clamp-2 ${status === "locked" ? "text-white/50" : "text-emerald-50"}`}>{unit.title}</span>
    <span className="sr-only">Unit {unit.number}: {STATUS_TEXT[status]}</span>
  </>;
  return status === "locked"
    ? <span className="block">{body}</span>
    : <Link to={`/lessons?unit=${unit.id}`} className={`block rounded-lg p-0.5 hover:bg-white/10 ${whiteFocus}`}>{body}</Link>;
}
