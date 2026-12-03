import { Link } from "react-router-dom";
import type { Profile } from "../../api/profile";
import { focusRing } from "../englishStudy/EnglishStudyFrame";
import type { PlanItem } from "../../lib/englishDashboard";

// The English dashboard's side card: the streak and level at a glance, then the practice suggested for today.

type Props = { plan: readonly PlanItem[]; profile: Profile | null; className?: string };

export function TodayPanel({ plan, profile, className = "" }: Props) {
  return <section aria-labelledby="today-heading" className={`medieval-card min-w-0 p-4 ${className}`}>
    <div className="flex items-center justify-between gap-2">
      <h2 id="today-heading" className="text-lg font-black">Today</h2>
      <Link to="/statistics/english" className={`text-sm font-semibold text-emerald-700 hover:underline ${focusRing}`}>Statistics →</Link>
    </div>

    <dl className="mt-2 grid grid-cols-2 gap-2">
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-2.5 sm:p-3">
        <dt className="text-xs font-semibold text-red-700"><span aria-hidden="true">🔥 </span>Streak</dt>
        <dd className="text-xl font-black">{profile ? `${profile.current_streak} ${profile.current_streak === 1 ? "day" : "days"}` : "…"}</dd>
        <dd className="text-xs text-gray-600">{profile?.active_today ? "Done for today ✓" : "Study today to keep it"}</dd>
      </div>
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-2.5 sm:p-3">
        <dt className="text-xs font-semibold text-amber-800"><span aria-hidden="true">⭐ </span>{profile?.rank ?? "Level"}</dt>
        <dd className="text-xl font-black">{profile ? `Level ${profile.level}` : "…"}</dd>
        {profile && <dd><progress aria-label={`${profile.xpProgress.progressPercent}% of the way to level ${profile.level + 1}`} max={100} value={profile.xpProgress.progressPercent} className="mt-1 h-1.5 w-full" /></dd>}
      </div>
    </dl>

    <h3 className="mt-3 text-xs font-bold uppercase tracking-wider text-gray-500">Practice for today</h3>
    {plan.length > 0
      ? <ul className="mt-2 space-y-1.5">{plan.map(item => <li key={item.href}>
        <Link to={item.href} className={`group flex items-center gap-3 rounded-xl border border-gray-200 p-2 hover:border-amber-400 hover:bg-amber-50/50 ${focusRing}`}>
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-lg">{item.icon}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{item.title}</span><span className="block truncate text-xs text-gray-500">{item.detail}</span></span>
          <span aria-hidden="true" className="text-gray-400 group-hover:text-emerald-700">›</span>
        </Link>
      </li>)}</ul>
      : <p className="mt-2 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">Finish your first lesson and practice for it shows up here.</p>}
  </section>;
}
