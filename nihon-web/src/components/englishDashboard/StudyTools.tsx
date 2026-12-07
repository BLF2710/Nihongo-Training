import { Link } from "react-router-dom";
import { focusRing } from "../englishStudy/EnglishStudyFrame";
import { useDashboardMessages } from "../../i18n/dashboard/catalogs";
import type { StudyToolGroupId, StudyToolId } from "../../i18n/dashboard/en";

// Every English study tool, grouped by what it is for, each with a line on what it does, so a learner can pick one
// without opening them all.

const MOCK_EXAM_PAGE = "/english/mock-exam";
const FLASHCARDS_PAGE = "/english/flashcards";
const TOOL_GROUPS: readonly { id: StudyToolGroupId; tools: readonly { id: StudyToolId; icon: string; href: string }[] }[] = [
  { id: "learn", tools: [
    { id: "lessons", icon: "📖", href: "/lessons" },
    { id: "vocabulary", icon: "🧠", href: "/english/vocabulary" },
    { id: "grammar", icon: "✍️", href: "/english/grammar" },
    { id: "summary", icon: "🧾", href: "/english/grammar/summary" },
  ] },
  { id: "practise", tools: [
    { id: "flashcards", icon: "🗂️", href: FLASHCARDS_PAGE },
    { id: "review", icon: "🔄", href: "/english/review" },
    { id: "listening", icon: "🎧", href: "/english/listening" },
    { id: "reading", icon: "📄", href: "/english/reading" },
  ] },
  { id: "test", tools: [
    { id: "unitTests", icon: "📝", href: "/quizzes" },
    { id: "mockExam", icon: "🎓", href: MOCK_EXAM_PAGE },
    { id: "mistakes", icon: "📒", href: "/mistakes" },
    { id: "arcade", icon: "🧩", href: "/arcade" },
  ] },
];

type Props = { hasMockExam: boolean; cardsDue: number | null; className?: string };

export function StudyTools({ hasMockExam, cardsDue, className = "" }: Props) {
  const { tools: text } = useDashboardMessages();
  return <section aria-labelledby="tools-heading" className={className}>
    <h2 id="tools-heading" className="sr-only">{text.heading}</h2>
    <div className="grid gap-1.5 sm:gap-3 lg:grid-cols-3">{TOOL_GROUPS.map(group => <div key={group.id} className="medieval-card p-2 sm:p-3">
      <h3 className="flex items-baseline gap-2 border-b border-amber-300/70 pb-0.5 sm:pb-1"><span className="shrink-0 whitespace-nowrap font-black text-emerald-800">{text.groups[group.id].title}</span><span className="truncate text-xs text-gray-600">{text.groups[group.id].blurb}</span></h3>
      <ul className="mt-1 grid grid-cols-2 gap-1 sm:mt-2 sm:grid-cols-4 sm:gap-1.5 lg:grid-cols-2">{group.tools.filter(tool => hasMockExam || tool.href !== MOCK_EXAM_PAGE).map(tool => <li key={tool.href}>
        <Link to={tool.href} className={`relative flex h-full items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1 sm:p-2 hover:border-amber-400 hover:bg-amber-50/50 ${focusRing}`}>
          <span aria-hidden="true" className="flex h-6 w-6 shrink-0 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-white text-lg">{tool.icon}</span>
          <span className="min-w-0">
            <span className="block text-sm font-bold leading-tight">{text.tools[tool.id].title}</span>
            <span className="hidden truncate text-xs text-gray-500 sm:block">{text.tools[tool.id].detail}</span>
          </span>
          {tool.href === FLASHCARDS_PAGE && cardsDue !== null && cardsDue > 0 && <span className="absolute -top-1.5 -right-1.5 rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white">{cardsDue}<span className="sr-only">{text.cardsDue}</span></span>}
        </Link>
      </li>)}</ul>
    </div>)}</div>
  </section>;
}
