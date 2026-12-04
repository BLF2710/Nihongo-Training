import { Link } from "react-router-dom";
import { focusRing } from "../englishStudy/EnglishStudyFrame";

// Every English study tool, grouped by what it is for, each with a line on what it does, so a learner can pick one
// without opening them all.

const MOCK_EXAM_PAGE = "/english/mock-exam";
const FLASHCARDS_PAGE = "/english/flashcards";
const TOOL_GROUPS = [
  { title: "Learn", blurb: "New words and grammar", tools: [
    { icon: "📖", title: "Lessons", detail: "Unit by unit", href: "/lessons" },
    { icon: "🧠", title: "Vocabulary", detail: "Words you've met", href: "/english/vocabulary" },
    { icon: "✍️", title: "Grammar", detail: "Every rule", href: "/english/grammar" },
    { icon: "🧾", title: "Summary", detail: "All on one page", href: "/english/grammar/summary" },
  ] },
  { title: "Practise", blurb: "Make it stick", tools: [
    { icon: "🗂️", title: "Flashcards", detail: "Spaced repetition", href: FLASHCARDS_PAGE },
    { icon: "🔄", title: "Review", detail: "Mixed questions", href: "/english/review" },
    { icon: "🎧", title: "Listen & speak", detail: "Hear it, say it", href: "/english/listening" },
    { icon: "📄", title: "Reading", detail: "Real texts too", href: "/english/reading" },
  ] },
  { title: "Test and play", blurb: "Check yourself, then have fun", tools: [
    { icon: "📝", title: "Unit tests", detail: "80% to pass", href: "/quizzes" },
    { icon: "🎓", title: "Mock exam", detail: "Timed level test", href: MOCK_EXAM_PAGE },
    { icon: "📒", title: "Mistakes", detail: "Fix your errors", href: "/mistakes" },
    { icon: "🧩", title: "Arcade", detail: "Word games", href: "/arcade" },
  ] },
] as const;

type Props = { hasMockExam: boolean; cardsDue: number | null; className?: string };

export function StudyTools({ hasMockExam, cardsDue, className = "" }: Props) {
  return <section aria-labelledby="tools-heading" className={className}>
    <h2 id="tools-heading" className="sr-only">Study tools</h2>
    <div className="grid gap-1.5 sm:gap-3 lg:grid-cols-3">{TOOL_GROUPS.map(group => <div key={group.title} className="medieval-card p-2 sm:p-3">
      <h3 className="flex items-baseline gap-2 border-b border-amber-300/70 pb-0.5 sm:pb-1"><span className="shrink-0 whitespace-nowrap font-black text-emerald-800">{group.title}</span><span className="truncate text-xs text-gray-600">{group.blurb}</span></h3>
      <ul className="mt-1 grid grid-cols-2 gap-1 sm:mt-2 sm:grid-cols-4 sm:gap-1.5 lg:grid-cols-2">{group.tools.filter(tool => hasMockExam || tool.href !== MOCK_EXAM_PAGE).map(tool => <li key={tool.href}>
        <Link to={tool.href} className={`relative flex h-full items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1 sm:p-2 hover:border-amber-400 hover:bg-amber-50/50 ${focusRing}`}>
          <span aria-hidden="true" className="flex h-6 w-6 shrink-0 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-white text-lg">{tool.icon}</span>
          <span className="min-w-0">
            <span className="block text-sm font-bold leading-tight">{tool.title}</span>
            <span className="hidden truncate text-xs text-gray-500 sm:block">{tool.detail}</span>
          </span>
          {tool.href === FLASHCARDS_PAGE && cardsDue !== null && cardsDue > 0 && <span className="absolute -top-1.5 -right-1.5 rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white">{cardsDue}<span className="sr-only"> cards due</span></span>}
        </Link>
      </li>)}</ul>
    </div>)}</div>
  </section>;
}
