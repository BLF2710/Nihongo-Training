import { Link } from "react-router-dom";
import type { CourseUnit } from "../../api/units";
import { japaneseDashboardEn as allText } from "../../i18n/japaneseDashboard/en";
import type { Heading } from "../../i18n/japaneseDashboard/en";
import type { SavedActivity } from "../../lib/activitySession";
import { activityProgress } from "../../lib/activitySession";
import { lessonTrail, trailPosition, unitPath } from "../../lib/courseTrail";
import type { StepStatus, TrailLesson } from "../../lib/courseTrail";
import type { JapaneseNextStep } from "../../lib/japaneseDashboard";

// The Japanese dashboard's main sheet, dyed cloth pinned to the notice board: the one thing to do next, where it sits in
// its unit (a trail of lessons), and where the unit sits in the level (a path of stamps, a hanko seal for each one done).

const text = allText.nextStep;
// On the dyed sheet the outline takes the sheet's pale ink, so it shows against the dye.
const focusOnDye = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--dye-ink)";
const TRAIL_LOOK: Record<StepStatus, string> = { done: "bg-(--dye-ink)", current: "bg-(--dye-gold)", open: "bg-(--dye-ink)/30", locked: "bg-(--dye-ink)/15" };
const LESSON_MARK: Record<StepStatus, string> = { done: "✓", current: "●", open: "○", locked: "🔒" };
const LESSON_LOOK: Record<StepStatus, string> = { done: "text-(--dye-label)", current: "font-bold [&>span:first-child]:text-(--dye-gold)", open: "", locked: "text-(--dye-ink)/55" };
const LESSON_COLUMNS = 2;
const RING_RADIUS = 42;
const DONE_MARK = "済";
// Up to this many units, each stamp carries its title; a longer path shows the stamps alone (titles on hover).
const MAX_TITLED_STAMPS = 6;

type Props = {
  step: JapaneseNextStep; units: readonly CourseUnit[]; level: string; levelTitle: string;
  active: SavedActivity | null; state: "loading" | "failed" | "ready";
};

export function NextStepSheet({ step, units, level, levelTitle, active, state }: Props) {
  const heading: Heading = state === "loading" ? text.loading : state === "failed" ? text.failed : text.heading(step, level);
  const trail = state === "ready" && "unit" in step ? lessonTrail(step.unit) : [];
  const done = units.reduce((sum, unit) => sum + unit.completedLessons, 0), total = units.reduce((sum, unit) => sum + unit.totalLessons, 0);
  const href = active?.href ?? (state === "failed" ? "/lessons" : step.href);
  const action = active ? text.actions.resume : state === "failed" ? text.actions.failed : text.actions[step.kind];

  return <section aria-labelledby="next-heading" className="notice-sheet next-step-sheet flex min-w-0 flex-col overflow-hidden bg-linear-to-br from-(--dye-from) via-(--dye-via) to-(--dye-to) p-5 pt-7 text-(--dye-ink) sm:p-6 sm:pt-7">
    <span aria-hidden="true" className="dye-waves" />
    <div className="relative flex items-start gap-4">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold uppercase tracking-widest text-(--dye-label)">{active ? text.resumeLabel : heading.label}</p>
        <h2 id="next-heading" className="mt-1 text-2xl font-black sm:text-3xl">{active ? active.title : heading.title}</h2>
        <p className="mt-1 text-sm text-(--dye-label)">{active ? activityProgress(active) : heading.detail}</p>
      </div>
      {state === "ready" && total > 0 && <ProgressRing value={done} max={total} label={text.ringLabel(done, total, level)} />}
    </div>
    {active && <p className="relative mt-2 rounded-lg bg-(--dye-ink)/10 px-3 py-2 text-sm">{text.inProgress[active.kind]}{text.placeSaved}</p>}

    {!active && trail.length > 0 && "unit" in step && <div className="relative mt-3 flex items-center gap-3">
      <ol aria-hidden="true" className="flex flex-1 gap-1">{trail.map(({ lesson, status }) =>
        <li key={lesson.slug} title={lesson.title} className={`h-2 flex-1 rounded-full ${TRAIL_LOOK[status]}`} />)}
      </ol>
      <p className="shrink-0 text-xs font-semibold text-(--dye-label)">{trailPosition(trail) > 0 ? text.lessonPosition(trailPosition(trail), trail.length) : text.allLessonsDone}</p>
    </div>}

    <div className="relative mt-4 flex flex-wrap items-center gap-3">
      <Link to={href} className={`rounded-xl bg-(--dye-ink) px-5 py-2.5 font-bold text-(--dye-button-ink) shadow-sm hover:bg-(--dye-button-hover) ${focusOnDye}`}>{action} →</Link>
      {!active && <Link to="/lessons" className={`rounded-xl border border-(--dye-ink)/30 px-4 py-2.5 text-sm font-semibold hover:bg-(--dye-ink)/10 ${focusOnDye}`}>{text.allUnits}</Link>}
    </div>

    {/* The space between the buttons and the path, with the unit's lessons centred in it. */}
    <div className="relative flex flex-1 flex-col justify-center py-4">
      {!active && trail.length > 0 && "unit" in step && <UnitLessons unitNumber={step.unit.number} trail={trail} />}
    </div>

    {units.length > 0 && <UnitPath units={units} currentUnitId={"unit" in step ? step.unit.id : null} level={level} levelTitle={levelTitle} />}
  </section>;
}

/** The unit's lessons by name, so the learner sees what is done and what comes next. A phone keeps just the trail. */
function UnitLessons({ unitNumber, trail }: { unitNumber: number; trail: readonly { lesson: TrailLesson; status: StepStatus }[] }) {
  // Down the first column, then the second.
  const rows = Math.ceil(trail.length / LESSON_COLUMNS);
  return <section aria-label={text.lessonsInUnit(unitNumber)} className="relative sr-only sm:not-sr-only"><div className="rounded-xl bg-(--dye-ink)/10 px-3 py-2">
    <h3 className="text-[11px] font-bold uppercase tracking-wider text-(--dye-label)">{text.lessonsInUnit(unitNumber)}</h3>
    <ol className="mt-1 grid grid-flow-col grid-cols-2 gap-x-4 gap-y-0.5" style={{ gridTemplateRows: `repeat(${rows}, auto)` }}>{trail.map(({ lesson, status }) => {
      const body = <><span aria-hidden="true" className="w-4 shrink-0 text-center">{LESSON_MARK[status]}</span><span className="truncate">{lesson.title}</span><span className="sr-only"> · {text.status[status]}</span></>;
      const look = `flex min-w-0 items-center gap-1.5 rounded px-1 py-0.5 text-sm ${LESSON_LOOK[status]}`;
      return <li key={lesson.slug}>{status === "locked"
        ? <span className={look}>{body}</span>
        : <Link to={`/lessons/japanese/${lesson.slug}`} className={`${look} hover:bg-(--dye-ink)/10 ${focusOnDye}`}>{body}</Link>}</li>;
    })}</ol>
  </div></section>;
}

function UnitPath({ units, currentUnitId, level, levelTitle }: { units: readonly CourseUnit[]; currentUnitId: string | null; level: string; levelTitle: string }) {
  return <section aria-labelledby="path-heading" className="relative"><div className="border-t border-(--dye-ink)/20 pt-3">
    <div className="flex items-baseline justify-between gap-2 text-xs text-(--dye-label)">
      <div className="min-w-0 truncate"><h3 id="path-heading" className="inline font-bold uppercase tracking-wider">{text.path}</h3> · {text.pathOf(level, levelTitle)}</div>
      <Link to="/quizzes" className={`shrink-0 font-semibold hover:underline ${focusOnDye}`}>{text.viewAssessments}</Link>
    </div>
    <ol className="relative mt-2 grid gap-1.5 before:absolute before:inset-x-[5%] before:top-[0.875rem] sm:before:top-[1.125rem] before:h-0.5 before:bg-(--dye-ink)/25" style={{ gridTemplateColumns: `repeat(${units.length}, minmax(0, 1fr))` }}>
      {unitPath(units, currentUnitId).map(({ unit, status }) => <li key={unit.id} className="relative"><UnitStamp unit={unit} status={status} isTitled={units.length <= MAX_TITLED_STAMPS} /></li>)}
    </ol>
  </div></section>;
}

function UnitStamp({ unit, status, isTitled }: { unit: CourseUnit; status: StepStatus; isTitled: boolean }) {
  const statusText = text.unitStatus(unit.number, text.status[status]);
  const body = <>
    <span aria-hidden="true" lang={status === "done" ? "ja" : undefined} data-status={status} className="unit-stamp">{status === "done" ? DONE_MARK : status === "locked" ? "🔒" : unit.number}</span>
    <span aria-hidden="true" className={`mt-1 hidden text-center text-[11px] leading-tight sm:block ${status === "locked" ? "text-(--dye-ink)/55" : "text-(--dye-label)"}`}>
      {isTitled ? <span className="line-clamp-2">{unit.title}</span> : text.stampLessons(unit.completedLessons, unit.totalLessons)}
    </span>
    <span className="sr-only">{unit.title} · {statusText}{status === "locked" && unit.reasons.length ? ` · ${unit.reasons.join(" + ")}` : ""}</span>
  </>;
  return status === "locked"
    ? <span title={`${unit.title} · ${unit.reasons.join(" + ")}`} className="block">{body}</span>
    : <Link to={`/lessons?unit=${unit.id}`} title={unit.title} className={`block rounded-lg p-0.5 hover:bg-(--dye-ink)/10 ${focusOnDye}`}>{body}</Link>;
}

/** A ring showing a share of the level complete. */
function ProgressRing({ value, max, label }: { value: number; max: number; label: string }) {
  const share = max ? Math.min(1, value / max) : 0;
  const circumference = 2 * Math.PI * RING_RADIUS;
  return <figure className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24" aria-label={label}>
    <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
      <circle cx="50" cy="50" r={RING_RADIUS} fill="none" stroke="currentColor" strokeWidth="10" className="text-(--dye-ink)/15" />
      <circle cx="50" cy="50" r={RING_RADIUS} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" className="text-(--dye-ring)"
        strokeDasharray={circumference} strokeDashoffset={circumference * (1 - share)} />
    </svg>
    <figcaption aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center text-center"><span className="text-xl font-black">{Math.round(share * 100)}%</span><span className="text-[10px] font-bold uppercase tracking-wider text-(--dye-label)">{text.ringCaption}</span></figcaption>
  </figure>;
}
