import { Link } from "react-router-dom";
import { japaneseDashboardEn as allText } from "../../i18n/japaneseDashboard/en";
import type { JapanesePlanItem } from "../../lib/japaneseDashboard";

// A balanced plan for today on the Japanese dashboard: something new, something to review, a skill and kanji.

const text = allText.plan;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

export function TodayPlan({ plan, level, className = "" }: { plan: readonly JapanesePlanItem[]; level: string; className?: string }) {
  return <section aria-labelledby="today-heading" className={`notice-sheet min-w-0 p-4 pt-6 sm:p-5 sm:pt-7 ${className}`}>
    <h2 id="today-heading" className="text-xl font-black">{text.heading}</h2>
    <p className="mt-0.5 text-sm text-gray-500">{text.blurb}</p>
    <ul className="mt-3 space-y-2">{plan.map(item => {
      const { title, detail } = text.describe(item, level);
      return <li key={item.href}>
        <Link to={item.href} className={`flex items-center gap-3 rounded-xl border border-gray-100 p-2.5 transition hover:border-emerald-300 hover:bg-emerald-50/40 ${focus}`}>
          <span aria-hidden="true" lang="ja" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-lg font-bold text-emerald-800">{item.icon}</span>
          <span className="min-w-0 flex-1"><span className="block truncate font-bold">{title}</span><span className="block truncate text-sm text-gray-500">{detail}</span></span>
          <span aria-hidden="true" className="font-bold text-emerald-600">→</span>
        </Link>
      </li>;
    })}</ul>
  </section>;
}
