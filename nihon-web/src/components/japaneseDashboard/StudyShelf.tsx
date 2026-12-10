import { Link } from "react-router-dom";
import type { CourseUnit } from "../../api/units";
import { getMockExam, levelReached } from "../../data/mockExams";
import { japaneseDashboardEn as allText } from "../../i18n/japaneseDashboard/en";
import type { ShelfGroupId, ShelfToolId } from "../../i18n/japaneseDashboard/en";
import type { CourseLevel } from "../../lib/courseLevel";

// Every Japanese study tool, grouped by what it is for, on three sheets pinned to the board. The level's wrap-up tools
// (grammar summary, cumulative review, mock exam) sit with the others, pointed at the chosen level.

const text = allText.shelf;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
type Tool = { id: ShelfToolId; icon: string; href: string };

function shelfGroups(level: CourseLevel, hasMockExam: boolean): { id: ShelfGroupId; tools: Tool[] }[] {
  return [
    { id: "learn", tools: [
      { id: "vocabulary", icon: "言", href: "/vocabulary" },
      { id: "grammar", icon: "文", href: "/grammar" },
      { id: "kana", icon: "あ", href: "/learn/hiragana" },
      { id: "kanji", icon: "漢", href: "/learn/kanji" },
      { id: "reading", icon: "読", href: "/reading" },
      { id: "summary", icon: "要", href: `/grammar/summary?level=${level}` },
    ] },
    { id: "practise", tools: [
      { id: "unitReview", icon: "🔄", href: "/review" },
      { id: "cumulative", icon: "復", href: `/review?unit=level:${level}` },
      { id: "listening", icon: "🎧", href: "/listening" },
      { id: "speaking", icon: "🎤", href: "/speaking" },
      { id: "kanjiPractice", icon: "✍️", href: "/learn/kanji/practice" },
      { id: "kanaReview", icon: "か", href: "/review/hiragana" },
    ] },
    { id: "play", tools: [
      { id: "assessments", icon: "📝", href: "/quizzes" },
      ...(hasMockExam ? [{ id: "mockExam" as const, icon: "🎓", href: `/mock-exam?level=${level}` }] : []),
      { id: "speedQuiz", icon: "⚡", href: "/practice?type=hiragana" },
      { id: "particles", icon: "は", href: "/games/particles" },
      { id: "errands", icon: "🏮", href: "/games/errands" },
      { id: "village", icon: "🏘️", href: "/village" },
    ] },
  ];
}

type Props = { level: CourseLevel; units: CourseUnit[]; className?: string };

export function StudyShelf({ level, units, className = "" }: Props) {
  const lastUnit = units.at(-1);
  const mockExamLocked = lastUnit && !levelReached(units) ? text.mockExamLocked(lastUnit.number) : null;
  return <section aria-labelledby="tools-heading" className={className}>
    <h2 id="tools-heading" className="sr-only">{text.heading}</h2>
    <div className="grid gap-3 lg:grid-cols-3">{shelfGroups(level, Boolean(getMockExam(level))).map(group => <div key={group.id} className="notice-sheet min-w-0 p-3 pt-6 sm:p-4 sm:pt-6">
      <h3 className="flex items-center gap-2 border-b border-gray-200 pb-1.5">
        <span aria-hidden="true" lang="ja" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-red-600 text-sm font-black text-red-700">{text.groups[group.id].mark}</span>
        <span className="shrink-0 font-black">{text.groups[group.id].title}</span>
        <span className="truncate text-xs text-gray-500">{text.groups[group.id].blurb}</span>
      </h3>
      <ul className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-2">{group.tools.map(tool => <li key={tool.href}>
        <Link to={tool.href} className={`flex h-full items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1.5 hover:border-emerald-400 hover:bg-emerald-50/50 sm:p-2 ${focus}`}>
          <span aria-hidden="true" lang="ja" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-base font-bold text-emerald-800 sm:h-8 sm:w-8">{tool.icon}</span>
          <span className="min-w-0">
            <span className="block text-sm font-bold leading-tight">{text.tools[tool.id].title}</span>
            <span className="block truncate text-xs text-gray-500">{tool.id === "mockExam" && mockExamLocked ? `🔒 ${mockExamLocked}` : text.tools[tool.id].detail}</span>
          </span>
        </Link>
      </li>)}</ul>
    </div>)}</div>
  </section>;
}
