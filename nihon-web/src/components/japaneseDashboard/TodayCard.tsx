import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { fetchMistakes } from "../../api/mistakes";
import type { Profile } from "../../api/profile";
import { fetchSrsSummary } from "../../api/srs";
import type { SrsSummary } from "../../api/srs";
import type { CourseUnit } from "../../api/units";
import { japaneseDashboardEn as allText } from "../../i18n/japaneseDashboard/en";
import { useDailyGoal } from "../../lib/dailyGoal";
import type { KanjiCount } from "../../lib/japaneseDashboard";
import { syncDeck } from "../../lib/srsDeckSync";

// Today at a glance on the Japanese dashboard: the streak and level, then reviews due, the daily goal and mistakes to
// practise. Each part loads and fails on its own.

const text = allText.today;
const SECONDS_PER_MINUTE = 60;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const row = `flex min-w-0 items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 transition ${focus}`;
const icon = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-lg";

type Props = { units: CourseUnit[] | null; profile: Profile | null; profileFailed: boolean; kanji: KanjiCount; level: string; className?: string };

export function TodayCard({ units, profile, profileFailed, kanji, level, className = "" }: Props) {
  return <section aria-labelledby="today-goals-heading" className={`notice-sheet flex min-w-0 flex-col p-4 pt-6 sm:p-5 sm:pt-7 ${className}`}>
    <div className="flex items-center justify-between"><h2 id="today-goals-heading" className="text-xl font-black">{text.heading}</h2>
      <Link to="/statistics/japanese" className={`text-sm font-semibold text-emerald-700 ${focus}`}>{text.statistics}</Link></div>
    <ProgressTiles profile={profile} failed={profileFailed} />
    {/* The rows share whatever height the row of sheets gives the card, so it never ends in a gap. */}
    <ul className="mt-3 flex flex-1 flex-col gap-2 [&>li]:flex [&>li]:flex-1 [&>li>*]:w-full">
      <li><ReviewRow units={units} /></li>
      <li><GoalRow /></li>
      <li><MistakesRow /></li>
      <li><KanjiRow kanji={kanji} level={level} /></li>
    </ul>
  </section>;
}

function ProgressTiles({ profile, failed }: { profile: Profile | null; failed: boolean }) {
  if (!profile) return <p role="status" className="mt-3 text-sm text-gray-500">{failed ? text.profileFailed : text.profileLoading}</p>;
  const streakNote = profile.active_today ? text.doneToday : profile.current_streak > 0 ? text.keepStreak : text.startStreak;
  return <section aria-labelledby="progress-heading" className="mt-3">
    <h3 id="progress-heading" className="sr-only">{text.heading}</h3>
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-xl bg-orange-50 p-3">
        <p className="text-sm font-semibold text-orange-800"><span aria-hidden="true">🔥 </span>{text.streak}</p>
        <p className="text-xl font-black">{text.streakDays(profile.current_streak)}</p>
        <p className="truncate text-xs text-gray-600">{streakNote}{profile.longest_streak ? text.best(profile.longest_streak) : ""}</p>
      </div>
      <Link to="/profile" className={`block rounded-xl bg-amber-50 p-3 hover:bg-amber-100 ${focus}`}>
        <p className="text-sm font-semibold text-amber-800"><span aria-hidden="true">⭐ </span>{profile.rank}</p>
        <p className="text-xl font-black">{text.level(profile.level)}</p>
        <progress aria-label={text.xpLabel} max={100} value={profile.xpProgress.progressPercent} className="mt-1 h-1.5 w-full accent-emerald-600" />
        <p className="truncate text-xs text-gray-600">{text.xp(profile.xp, profile.xpProgress.nextLevelXp)}</p>
      </Link>
    </div>
    <p className="mt-1 text-xs text-gray-500">{text.achievements(profile.achievements_count)}<Link to="/profile" className="font-semibold text-emerald-700 hover:underline">{text.seeAchievements}</Link></p>
  </section>;
}

function Row({ mark, title, value, detail, children }: { mark: string; title: string; value: string; detail: string; children?: ReactNode }) {
  return <>
    <span aria-hidden="true" className={icon}>{mark}</span>
    <span className="min-w-0 flex-1">
      <span className="flex items-baseline justify-between gap-2"><span className="text-sm font-semibold text-gray-600">{title}</span><span className="shrink-0 font-black">{value}</span></span>
      {children}
      <span className="block truncate text-xs text-gray-500">{detail}</span>
    </span>
  </>;
}

function ReviewRow({ units }: { units: CourseUnit[] | null }) {
  const [reviews, setReviews] = useState<SrsSummary | null | "error">(null);
  useEffect(() => {
    if (!units) return;
    const controller = new AbortController();
    // Newly completed lessons add their words and kanji before the count is shown.
    syncDeck(units).catch(() => 0).then(() => fetchSrsSummary(controller.signal)).then(setReviews)
      .catch(() => { if (!controller.signal.aborted) setReviews("error"); });
    return () => controller.abort();
  }, [units]);
  const loaded = reviews !== null && reviews !== "error" ? reviews : null;
  const detail = !loaded ? text.review.fallback : loaded.total === 0 ? text.review.empty : loaded.dueTotal === 0 ? text.review.caughtUp : text.review.split(loaded.dueNow, loaded.newToday);
  return <Link to="/srs" className={`${row} hover:border-emerald-300`}>
    <Row mark="🗂️" title={text.review.title} value={reviews === null ? "…" : loaded ? text.review.due(loaded.dueTotal) : "—"} detail={detail} />
  </Link>;
}

function GoalRow() {
  const goal = useDailyGoal();
  if (goal === null || goal === "error") return <div className={row}><Row mark="🎯" title={text.goal.title} value={goal === null ? "…" : "—"} detail={goal === null ? "" : text.goal.unavailable} /></div>;
  const minutesLeft = Math.max(1, goal.goalMinutes - goal.minutesToday);
  const share = Math.min(1, goal.secondsToday / (goal.goalMinutes * SECONDS_PER_MINUTE));
  return <Link to="/settings/learning" title={text.goal.change} className={`${row} hover:border-emerald-300`}>
    <Row mark="🎯" title={text.goal.title} value={text.goal.minutes(goal.minutesToday, goal.goalMinutes)} detail={goal.isGoalMet ? text.goal.reached : text.goal.left(minutesLeft)}>
      <progress aria-label={text.goal.progressLabel} max={1} value={share} className="block h-1.5 w-full accent-emerald-600" />
    </Row>
    <span className="sr-only">{text.goal.change}</span>
  </Link>;
}

function MistakesRow() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchMistakes("open", "japanese", controller.signal).then(notebook => setOpen(notebook.counts.open)).catch(() => { /* the row shows a dash */ });
    return () => controller.abort();
  }, []);
  return <Link to="/mistakes" className={`${row} hover:border-emerald-300`}>
    <Row mark="📒" title={text.mistakes.title} value={open === null ? "—" : text.mistakes.open(open)} detail={open === 0 ? text.mistakes.none : text.mistakes.detail} />
  </Link>;
}

function KanjiRow({ kanji, level }: { kanji: KanjiCount; level: string }) {
  const value = kanji.mastered === null ? "—" : text.kanji.count(kanji.mastered, kanji.total);
  return <Link to={`/learn/kanji?level=${level}`} className={`${row} hover:border-emerald-300`}>
    <Row mark="漢" title={text.kanji.title(level)} value={value} detail={text.kanji.detail}>
      {kanji.mastered !== null && kanji.total > 0 && <progress aria-label={text.kanji.progressLabel(level)} max={kanji.total} value={kanji.mastered} className="block h-1.5 w-full accent-emerald-600" />}
    </Row>
  </Link>;
}
