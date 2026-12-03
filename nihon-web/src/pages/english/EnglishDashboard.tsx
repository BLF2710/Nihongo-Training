import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProfile } from "../../api/profile";
import type { Profile } from "../../api/profile";
import { fetchSrsSummary } from "../../api/srs";
import { fetchUnits } from "../../api/units";
import type { CourseUnit } from "../../api/units";
import Navbar from "../../components/Navbar";
import { NextStepCard } from "../../components/englishDashboard/NextStepCard";
import { StudyTools } from "../../components/englishDashboard/StudyTools";
import { TodayPanel } from "../../components/englishDashboard/TodayPanel";
import { focusRing } from "../../components/englishStudy/EnglishStudyFrame";
import { ENGLISH_COURSE_LEVELS, ENGLISH_TRACK_INFO, useEnglishCourseLevel } from "../../lib/courseLevel";
import { isEnglishTrack } from "../../../../shared/course/english/schema.ts";
import { englishFocusUnit, englishNextStep, englishTodayPlan, englishUnitsOfLevel } from "../../lib/englishDashboard";

// The English study dashboard (/dashboard for English learners): for learners who'd rather study than walk the island.
// The next step and the path through the chosen level, today's practice, and every study tool, on one screen.

const MS_PER_DAY = 86_400_000;
const LEVELS_PAGE = "/levels?next=/dashboard";
const chip = `flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-bold shadow-sm hover:border-amber-400 ${focusRing}`;

/** Good morning / afternoon / evening, with its Vietnamese. */
function greeting(hour: number) {
  return hour >= 5 && hour < 12 ? { english: "Good morning", vietnamese: "Chào buổi sáng" }
    : hour < 18 && hour >= 12 ? { english: "Good afternoon", vietnamese: "Chào buổi chiều" } : { english: "Good evening", vietnamese: "Chào buổi tối" };
}

// A phone shows one of these at a time, under the next step, so the dashboard fits the screen; wider screens show both.
const PANELS = [{ key: "today", label: "Today" }, { key: "tools", label: "Study tools" }] as const;
type Panel = (typeof PANELS)[number]["key"];

/** How the chosen level or track is named: a track by its badge and title, a level by its id and title. */
function stageOf(level: string): { badge: string; name: string } {
  const track = ENGLISH_TRACK_INFO.find(item => item.id === level);
  if (track) return { badge: track.badge, name: track.title };
  const info = ENGLISH_COURSE_LEVELS.find(item => item.id === level);
  return { badge: "🏰", name: info ? `${level} · ${info.title}` : level };
}

export default function EnglishDashboard() {
  const level = useEnglishCourseLevel();
  const stage = stageOf(level);
  const [units, setUnits] = useState<CourseUnit[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cardsDue, setCardsDue] = useState<number | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [phonePanel, setPhonePanel] = useState<Panel>("today");
  const shownOnPhone = (panel: Panel) => panel === phonePanel ? "" : "hidden lg:block";
  useEffect(() => {
    const controller = new AbortController();
    fetchUnits(controller.signal).then(setUnits).catch(() => { if (!controller.signal.aborted) setHasFailed(true); });
    // The profile and flashcards only add figures, so a failure leaves them out.
    fetchProfile(controller.signal).then(setProfile).catch(() => { /* optional */ });
    fetchSrsSummary(controller.signal, "english").then(summary => setCardsDue(summary.dueTotal)).catch(() => { /* optional */ });
    return () => controller.abort();
  }, []);

  const course = englishUnitsOfLevel(units ?? [], level);
  const step = englishNextStep(course);
  const now = new Date();
  // The next lesson is the main card's, so today's practice lists only what comes around it.
  const practice = englishTodayPlan(step, englishFocusUnit(course), cardsDue, Math.floor(now.getTime() / MS_PER_DAY)).filter(item => item.href !== step.href);
  const hello = greeting(now.getHours());
  const name = profile ? profile.display_name || profile.username : null;

  return <div className="flex min-h-screen flex-col"><Navbar /><main className="mx-auto w-full max-w-6xl flex-1 px-4 py-3 sm:px-6 sm:py-4">
    <header className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
      <div>
        <h1 className="text-2xl font-black sm:text-3xl">{hello.english}{name ? `, ${name}` : ""}</h1>
        <p className="hidden text-sm text-gray-600 sm:block"><span lang="vi">{hello.vietnamese}!</span> Ready for some English today?</p>
      </div>
      <nav aria-label="Course" className="flex w-full gap-2 sm:w-auto">
        <Link to={LEVELS_PAGE} className={`${chip} min-w-0 flex-1 sm:flex-none`}><span aria-hidden="true">{stage.badge}</span><span className="truncate">{stage.name}</span><span className="shrink-0 font-semibold text-emerald-700">· Change</span></Link>
        <Link to="/english/island" className={`${chip} shrink-0`}><span aria-hidden="true">🏰</span><span className="sm:hidden">Island</span><span className="hidden sm:inline">Walk the island</span></Link>
      </nav>
    </header>
    {hasFailed && <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Your progress could not be loaded. The study tools below still work.</p>}

    <div className="mt-3 grid gap-3 lg:grid-cols-[1.5fr_1fr]">
      <NextStepCard step={step} units={course} level={level} stageName={stage.name} isLoading={units === null && !hasFailed} />
      <div role="group" aria-label="Show" className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">{PANELS.map(({ key, label }) =>
        <button key={key} type="button" aria-pressed={phonePanel === key} onClick={() => setPhonePanel(key)}
          className={`flex-1 rounded-lg px-2 py-1.5 text-sm font-bold ${focusRing} ${phonePanel === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}>{label}</button>)}
      </div>
      <TodayPanel plan={practice} profile={profile} className={shownOnPhone("today")} />
    </div>

    <StudyTools hasMockExam={!isEnglishTrack(level)} cardsDue={cardsDue} className={`mt-3 ${shownOnPhone("tools")}`} />
  </main></div>;
}
