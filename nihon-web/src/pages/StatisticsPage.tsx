import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import SectionTabs from "../components/SectionTabs";
import Navbar from "../components/Navbar";
import { OverviewStats, PracticeStats, TestStats } from "../components/LearningOverview";
import { useLearningOverview } from "../lib/learningOverview";
import type { LearningOverviewState } from "../lib/learningOverview";
import { useStatistics } from "../lib/useStatistics";
import { EnglishArcadeStats } from "../components/statistics/EnglishArcadeStats";
import { KanaMasteryPanel } from "../components/statistics/KanaMasteryPanel";
import { EnglishCourseProgress } from "../components/englishStudy/EnglishCourseProgress";
import { GuideNote } from "../components/cast/GuideNote";
import { IslandBoard, SHEET } from "../components/theme/IslandBoard";

const SECTIONS = [
  { key: "overview", label: "Overview" },
  { key: "tests", label: "Tests" },
  { key: "practice", label: "Practice" },
  { key: "kana", label: "Kana" },
] as const;
type Section = (typeof SECTIONS)[number]["key"];
const isSection = (value: string | undefined): value is Section => SECTIONS.some(item => item.key === value);

/** The Japanese statistics sections, each at its own address so links and Back work. */
function StatisticsTabs() {
  return <SectionTabs label="Statistics sections" tabs={SECTIONS.map(item => ({ to: `/statistics/japanese/${item.key}`, label: item.label }))} />;
}

/** Overview, Tests or Practice, from the learning overview loaded once for all of them. */
function OverviewArea({ section, state }: { section: Exclude<Section, "kana">; state: LearningOverviewState }) {
  if (state.error) return <p role="alert" className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{state.error} <button className="ml-2 font-bold underline" onClick={state.retry}>Retry</button></p>;
  if (!state.overview) return <p role="status" className="mb-8 text-gray-500">Loading your learning statistics…</p>;
  if (section === "tests") return <TestStats overview={state.overview} />;
  if (section === "practice") return <PracticeStats overview={state.overview} />;
  return <OverviewStats overview={state.overview} />;
}

export default function StatisticsPage() {
  const { section } = useParams();
  const location = useLocation();
  // Old links (/statistics/japanese?type=katakana) open the Kana section.
  const legacyKana = new URLSearchParams(location.search).has("type");
  if (!location.pathname.startsWith("/statistics/english") && !isSection(section)) {
    return <Navigate to={`/statistics/japanese/${legacyKana ? "kana" : "overview"}${location.search}`} replace />;
  }
  return <StatisticsView jpSection={isSection(section) ? section : "overview"} />;
}

/** The learner's statistics in the chosen language: for Japanese, on the Progress island's board, the learning overview's
 *  sections and the kana quizzes; for English, the course's progress and the arcade's games. */
function StatisticsView({ jpSection }: { jpSection: Section }) {
  const learning = useLearningOverview();
  const { stats, isLoading, error, retry } = useStatistics();
  const navigate = useNavigate();
  const location = useLocation();
  const language: "japanese" | "english" = location.pathname.endsWith("/english") ? "english" : "japanese";
  const initialScript = new URLSearchParams(location.search).get("type") === "katakana" ? "katakana" : "hiragana";

  return <div className="min-h-screen bg-gray-50 flex flex-col">
    <Navbar island={language === "japanese" ? "fuji" : undefined} />
    <div className="max-w-6xl w-full mx-auto px-4 py-6 sm:px-6 flex-1">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6 text-center">
        {language === "english" ? "🇬🇧 English Learning Statistics" : "📊 Learning Progress & Statistics"}
      </h1>

      {error && <div role="alert" className="mb-8 p-6 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-center shadow-sm">
        <p className="font-semibold text-lg">{error.message}</p>
        <div className="mt-4 flex justify-center gap-4">
          <button onClick={retry} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition cursor-pointer">Try Again</button>
          {error.needsSignIn && <button onClick={() => navigate("/login")} className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium text-sm transition cursor-pointer">Go to Login</button>}
        </div>
      </div>}

      {isLoading ? <div role="status" className="py-24 text-center text-gray-400 text-xl font-medium animate-pulse">Loading your statistics...</div>
        : stats && (language === "japanese"
          ? <IslandBoard island="fuji">
            {/* The tabs keep their own bottom margin, so the sheet needs none of its own. */}
            <div className={`${SHEET} mb-5 pb-0 sm:pb-0`}>
              <GuideNote character="kurama" className="mb-4"><p>Every climb leaves a mark. Here is how far up the mountain you have come.</p></GuideNote>
              <StatisticsTabs />
            </div>
            {jpSection === "kana"
              ? <div className={SHEET}><KanaMasteryPanel stats={stats} initialScript={initialScript} /></div>
              : <OverviewArea section={jpSection} state={learning} />}
          </IslandBoard>
          : <><EnglishCourseProgress /><EnglishArcadeStats stats={stats.english} /></>)}
    </div>
  </div>;
}
