import { Link } from "react-router-dom";
import { isEnglishTrack } from "../../../../shared/course/english/schema.ts";
import { useDashboardMessages } from "../../i18n/dashboard/catalogs";
import { englishLessonTrail, englishUnitPath } from "../../lib/englishDashboard";
import type { DashboardUnit, EnglishNextStep, StepStatus } from "../../lib/englishDashboard";

// The English dashboard's main card: the one thing to do next, where it sits in its unit (a trail of lessons), and
// where the unit sits in the level (a path of units).

const whiteFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const TRAIL_LOOK: Record<StepStatus, string> = { done: "bg-white", current: "bg-amber-300", open: "bg-white/30", locked: "bg-white/15" };
// A finished unit carries a wax seal; the others are shields, gold for the one in hand.
const PATH_LOOK: Record<StepStatus, string> = {
  done: "medieval-seal", current: "medieval-shield bg-amber-300 text-gray-900",
  open: "medieval-shield bg-white/25 text-white", locked: "medieval-shield bg-white/10 text-white/50",
};

type Props = { step: EnglishNextStep; units: readonly DashboardUnit[]; level: string; stageName: string; isLoading: boolean };

export function NextStepCard({ step, units, level, stageName, isLoading }: Props) {
  const { nextStep: text } = useDashboardMessages();
  const heading = isLoading ? text.loading : text.heading(step, isEnglishTrack(level));
  // A lesson's title is course content, in English whatever the interface language.
  const isTitleContent = !isLoading && step.kind === "lesson";
  const trail = "unit" in step ? englishLessonTrail(step.unit) : [];
  const position = trail.findIndex(item => item.status === "current") + 1;
  const done = units.reduce((sum, unit) => sum + unit.completedLessons, 0), total = units.reduce((sum, unit) => sum + unit.totalLessons, 0);

  return <section aria-labelledby="next-heading" className="medieval-banner flex min-w-0 flex-col rounded-2xl p-4 text-white shadow-md sm:p-5">
    <p className="truncate text-xs font-bold uppercase tracking-wider text-emerald-100">{heading.label}</p>
    <h2 id="next-heading" lang={isTitleContent ? "en" : undefined} className="mt-1 text-2xl font-black sm:text-3xl">{heading.title}</h2>
    {heading.detail && <p className="mt-1 hidden text-sm text-emerald-50 sm:block">{heading.detail}</p>}

    {trail.length > 0 && "unit" in step && <div className="mt-3 flex items-center gap-3">
      <ol aria-label={text.lessonsInUnit(step.unit.number)} className="flex flex-1 gap-1">{trail.map(({ lesson, status }) =>
        <li key={lesson.slug} title={lesson.title} className={`h-2 flex-1 rounded-full ${TRAIL_LOOK[status]}`}><span className="sr-only"><span lang="en">{lesson.title}</span>: {text.status[status]}</span></li>)}
      </ol>
      <p className="shrink-0 text-xs font-semibold text-emerald-100">{position > 0 ? text.lessonPosition(position, trail.length) : text.allLessonsDone}</p>
    </div>}

    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <Link to={step.href} className={`rounded-xl bg-white px-5 py-2.5 font-bold text-emerald-800 shadow-sm hover:bg-emerald-50 ${whiteFocus}`}>{text.actions[step.kind]} →</Link>
      {"unit" in step && <Link to={`/lessons?unit=${step.unit.id}`} className={`text-sm font-semibold text-emerald-50 underline-offset-4 hover:underline ${whiteFocus}`}>{text.seeUnit(step.unit.number)}</Link>}
    </div>

    {units.length > 0 && <div className="mt-auto hidden pt-4 sm:block"><div className="border-t border-white/15 pt-3">
      <div className="flex items-baseline justify-between gap-2 text-xs text-emerald-100">
        <p className="font-bold uppercase tracking-wider">{text.path(stageName)}</p>
        <p>{text.lessonsDone(done, total)}</p>
      </div>
      <ol aria-label={text.unitsOf(stageName)} className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${units.length}, minmax(0, 1fr))` }}>
        {englishUnitPath(units, step).map(({ unit, status }) => <li key={unit.id}><UnitStop unit={unit} status={status} statusText={text.unitStatus(unit.number, text.status[status])} /></li>)}
      </ol>
    </div></div>}
  </section>;
}

function UnitStop({ unit, status, statusText }: { unit: DashboardUnit; status: StepStatus; statusText: string }) {
  const body = <>
    <span aria-hidden="true" className={`mx-auto flex h-9 w-8 items-center justify-center text-sm font-black ${status === "done" ? "" : "pb-1"} ${PATH_LOOK[status]}`}>{status === "done" ? "✓" : status === "locked" ? "🔒" : unit.number}</span>
    <span lang="en" className={`mt-1 block text-center text-[11px] leading-tight line-clamp-2 ${status === "locked" ? "text-white/50" : "text-emerald-50"}`}>{unit.title}</span>
    <span className="sr-only">{statusText}</span>
  </>;
  return status === "locked"
    ? <span className="block">{body}</span>
    : <Link to={`/lessons?unit=${unit.id}`} className={`block rounded-lg p-0.5 hover:bg-white/10 ${whiteFocus}`}>{body}</Link>;
}
