import { Link, useSearchParams } from "react-router-dom";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { focusRing } from "./EnglishStudyFrame";

// Moves between the English listening and speaking pages, keeping the chosen unit: one dashboard card and one island
// door (the bell tower) open all three.

const SKILL_PAGES = [
  { href: "/english/listening", label: "listening" },
  { href: "/english/listen-and-answer", label: "listenAnswer" },
  { href: "/english/speaking", label: "speaking" },
] as const;
type SkillPageHref = typeof SKILL_PAGES[number]["href"];

export function SkillSwitch({ current }: { current: SkillPageHref }) {
  const { text } = useStudyMessages();
  const [params] = useSearchParams();
  const unit = params.get("unit");
  const query = unit ? `?${new URLSearchParams({ unit }).toString()}` : "";
  return <nav aria-label={text.skillSwitch.label} className="flex gap-1 rounded-xl bg-gray-100 p-1">{SKILL_PAGES.map(page =>
    <Link key={page.href} to={`${page.href}${query}`} aria-current={page.href === current ? "page" : undefined}
      className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-bold sm:px-3 sm:text-sm ${focusRing} ${page.href === current ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>{text.skillSwitch[page.label]}</Link>)}
  </nav>;
}
