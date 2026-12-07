import { Link } from "react-router-dom";
import type { Profile } from "../../api/profile";
import { focusRing } from "../englishStudy/EnglishStudyFrame";
import { useDashboardMessages } from "../../i18n/dashboard/catalogs";
import type { PlanItem } from "../../lib/englishDashboard";

// The English dashboard's side card: the streak and level at a glance, then the practice suggested for today.

type Props = { plan: readonly PlanItem[]; profile: Profile | null; className?: string };

export function TodayPanel({ plan, profile, className = "" }: Props) {
  const { today: text } = useDashboardMessages();
  return <section aria-labelledby="today-heading" className={`medieval-card min-w-0 p-4 ${className}`}>
    <div className="flex items-center justify-between gap-2">
      <h2 id="today-heading" className="text-lg font-black">{text.title}</h2>
      <Link to="/statistics/english" className={`text-sm font-semibold text-emerald-700 hover:underline ${focusRing}`}>{text.statistics}</Link>
    </div>

    <dl className="mt-2 grid grid-cols-2 gap-2">
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-2.5 sm:p-3">
        <dt className="text-xs font-semibold text-red-700"><span aria-hidden="true">🔥 </span>{text.streak}</dt>
        <dd className="text-xl font-black">{profile ? text.streakDays(profile.current_streak) : "…"}</dd>
        <dd className="text-xs text-gray-600">{profile?.active_today ? text.doneToday : text.keepStreak}</dd>
      </div>
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-2.5 sm:p-3">
        <dt className="text-xs font-semibold text-amber-800"><span aria-hidden="true">⭐ </span>{profile?.rank ? <span lang="en">{profile.rank}</span> : text.levelFallback}</dt>
        <dd className="text-xl font-black">{profile ? text.level(profile.level) : "…"}</dd>
        {profile && <dd><progress aria-label={text.levelProgress(profile.xpProgress.progressPercent, profile.level + 1)} max={100} value={profile.xpProgress.progressPercent} className="mt-1 h-1.5 w-full" /></dd>}
      </div>
    </dl>

    <h3 className="mt-3 text-xs font-bold uppercase tracking-wider text-gray-500">{text.practiceTitle}</h3>
    {plan.length > 0
      ? <ul className="mt-2 space-y-1.5">{plan.map(item => <PlanRow key={item.href} item={item} {...text.describe(item)} />)}</ul>
      : <p className="mt-2 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">{text.practiceEmpty}</p>}
  </section>;
}

/** A suggestion for today; a lesson's title is course content, so it is marked as English. */
function PlanRow({ item, title, detail }: { item: PlanItem; title: string; detail: string }) {
  return <li>
    <Link to={item.href} className={`group flex items-center gap-3 rounded-xl border border-gray-200 p-2 hover:border-amber-400 hover:bg-amber-50/50 ${focusRing}`}>
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-lg">{item.icon}</span>
      <span className="min-w-0 flex-1"><span lang={item.kind === "lesson" ? "en" : undefined} className="block truncate text-sm font-bold">{title}</span><span className="block truncate text-xs text-gray-500">{detail}</span></span>
      <span aria-hidden="true" className="text-gray-400 group-hover:text-emerald-700">›</span>
    </Link>
  </li>;
}
