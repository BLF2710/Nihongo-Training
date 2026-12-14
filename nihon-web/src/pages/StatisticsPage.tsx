import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import SectionTabs from "../components/SectionTabs";
import Navbar from "../components/Navbar";
import { OverviewStats, PracticeStats, TestStats } from "../components/LearningOverview";
import { useLearningOverview } from "../lib/learningOverview";
import type { LearningOverviewState } from "../lib/learningOverview";
import { useStatistics } from "../lib/useStatistics";
import type { StatisticsResponse } from "../api/statistics";
import type { CourseLanguage } from "../lib/courseLevel";
import { EnglishArcadeStats } from "../components/statistics/EnglishArcadeStats";
import { KanaMasteryPanel } from "../components/statistics/KanaMasteryPanel";
import { EnglishCourseProgress } from "../components/englishStudy/EnglishCourseProgress";
import { GuideNote } from "../components/cast/GuideNote";
import { IslandBoard, SHEET } from "../components/theme/IslandBoard";
import { useStatisticsMessages } from "../i18n/statistics/catalogs";

/** Each course's sections, each at its own address (`/statistics/<course>/<section>`) so links and Back work. The
 *  first three are the shared learning overview; the rest are the course's own. */
const JAPANESE_SECTIONS = [
  { key: "overview", label: "Overview" },
  { key: "tests", label: "Tests" },
  { key: "practice", label: "Practice" },
  { key: "kana", label: "Kana" },
] as const;
const ENGLISH_SECTIONS = ["overview", "tests", "practice", "course", "games"] as const;
type JapaneseSection = (typeof JAPANESE_SECTIONS)[number]["key"];
type EnglishSection = (typeof ENGLISH_SECTIONS)[number];
type OverviewSection = "overview" | "tests" | "practice";
const isJapaneseSection = (value: string | undefined): value is JapaneseSection => JAPANESE_SECTIONS.some(item => item.key === value);
const isEnglishSection = (value: string | undefined): value is EnglishSection => ENGLISH_SECTIONS.some(item => item === value);
const FIRST_SECTION = "overview";

export default function StatisticsPage() {
  const { section } = useParams();
  const location = useLocation();
  if (location.pathname.startsWith("/statistics/english")) {
    return isEnglishSection(section) ? <StatisticsView course="english" section={section} /> : <Navigate to={`/statistics/english/${FIRST_SECTION}`} replace />;
  }
  // Old links (/statistics/japanese?type=katakana) open the Kana section.
  const legacyKana = new URLSearchParams(location.search).has("type");
  if (!isJapaneseSection(section)) return <Navigate to={`/statistics/japanese/${legacyKana ? "kana" : FIRST_SECTION}${location.search}`} replace />;
  return <StatisticsView course="japanese" section={section} />;
}

/** Overview, Tests or Practice of one course, from that course's learning overview, loaded once for all three. */
function OverviewArea({ section, state, course }: { section: OverviewSection; state: LearningOverviewState; course: CourseLanguage }) {
  const { text } = useStatisticsMessages();
  if (state.error) return <p role="alert" className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{state.error} <button className="ml-2 font-bold underline" onClick={state.retry}>{text.retry}</button></p>;
  if (!state.overview) return <p role="status" className="mb-8 text-gray-500">{text.loading}</p>;
  if (section === "tests") return <TestStats overview={state.overview} course={course} />;
  if (section === "practice") return <PracticeStats overview={state.overview} course={course} />;
  return <OverviewStats overview={state.overview} course={course} />;
}

type ViewProps = { course: "japanese"; section: JapaneseSection } | { course: "english"; section: EnglishSection };

/** The learner's statistics in one course; the Kana and arcade sections use the older statistics endpoint. */
function StatisticsView(props: ViewProps) {
  const learning = useLearningOverview(props.course);
  const statistics = useStatistics();
  const navigate = useNavigate();
  const { error, retry } = statistics;
  return <div className="min-h-screen bg-gray-50 flex flex-col">
    <Navbar island={props.course === "japanese" ? "fuji" : undefined} />
    <div className="max-w-6xl w-full mx-auto px-4 py-6 sm:px-6 flex-1">
      {error && <div role="alert" className="mb-8 p-6 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-center shadow-sm">
        <p className="font-semibold text-lg">{error.message}</p>
        <div className="mt-4 flex justify-center gap-4">
          <button onClick={retry} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition cursor-pointer">Try Again</button>
          {error.needsSignIn && <button onClick={() => navigate("/login")} className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium text-sm transition cursor-pointer">Go to Login</button>}
        </div>
      </div>}
      {props.course === "japanese"
        ? <JapaneseStatistics section={props.section} learning={learning} statistics={statistics} />
        : <EnglishStatistics section={props.section} learning={learning} stats={statistics.stats} />}
    </div>
  </div>;
}

type Statistics = ReturnType<typeof useStatistics>;

/** The Japanese course's statistics on the Progress island's board, with Kurama. */
function JapaneseStatistics({ section, learning, statistics }: { section: JapaneseSection; learning: LearningOverviewState; statistics: Statistics }) {
  const location = useLocation();
  const initialScript = new URLSearchParams(location.search).get("type") === "katakana" ? "katakana" : "hiragana";
  const { stats, isLoading } = statistics;
  return <>
    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 text-center">📊 Learning Progress &amp; Statistics</h1>
    {isLoading ? <div role="status" className="py-24 text-center text-gray-400 text-xl font-medium animate-pulse">Loading your statistics...</div>
      : stats && <IslandBoard island="fuji">
        {/* The tabs keep their own bottom margin, so the sheet needs none of its own. */}
        <div className={`${SHEET} mb-5 pb-0 sm:pb-0`}>
          <GuideNote character="kurama" className="mb-4"><p>Every climb leaves a mark. Here is how far up the mountain you have come.</p></GuideNote>
          <SectionTabs label="Statistics sections" tabs={JAPANESE_SECTIONS.map(item => ({ to: `/statistics/japanese/${item.key}`, label: item.label }))} />
        </div>
        {section === "kana"
          ? <div className={SHEET}><KanaMasteryPanel stats={stats} initialScript={initialScript} /></div>
          : <OverviewArea section={section} state={learning} course="japanese" />}
      </IslandBoard>}
  </>;
}

/** The English course's statistics, with Sir Edmund: the same overview, tests and practice as the Japanese course, then
 *  the course's levels and the arcade's games. */
function EnglishStatistics({ section, learning, stats }: { section: EnglishSection; learning: LearningOverviewState; stats: StatisticsResponse | null }) {
  const { text, locale } = useStatisticsMessages();
  // Marked with its language, so the headings' medieval font gives way to one with Vietnamese letters (medieval.css).
  return <div lang={locale}>
    <header className="mb-5 rounded-2xl border border-gray-200 bg-white px-4 pt-4 shadow-sm sm:px-6">
      <h1 className="text-2xl font-black text-gray-900 sm:text-3xl">🇬🇧 {text.title}</h1>
      <GuideNote character="knight" className="mt-3 mb-4"><p>{text.guide}</p></GuideNote>
      <SectionTabs label={text.sectionsLabel} tabs={ENGLISH_SECTIONS.map(key => ({ to: `/statistics/english/${key}`, label: text.sections[key] }))} />
    </header>
    {section === "course" ? <EnglishCourseProgress />
      : section === "games" ? <EnglishArcadeStats stats={stats?.english} />
      : <OverviewArea section={section} state={learning} course="english" />}
  </div>;
}
