import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProfile } from "../../api/profile";
import type { Profile } from "../../api/profile";
import { fetchSrsSummary } from "../../api/srs";
import { fetchUnits } from "../../api/units";
import type { CourseUnit } from "../../api/units";
import Navbar from "../../components/Navbar";
import { useVillageShortcuts } from "../../lib/village/useVillageShortcuts";
import { NextStepCard } from "../../components/englishDashboard/NextStepCard";
import { StudyTools } from "../../components/englishDashboard/StudyTools";
import { TodayPanel } from "../../components/englishDashboard/TodayPanel";
import { focusRing } from "../../components/englishStudy/EnglishStudyFrame";
import { InterfaceLocaleSwitch } from "../../components/InterfaceLocaleSwitch";
import { DASHBOARD_MESSAGES } from "../../i18n/dashboard/catalogs";
import type { DayPeriod } from "../../i18n/dashboard/en";
import { useInterfaceLocale } from "../../i18n/locale";
import { ENGLISH_COURSE_LEVELS, ENGLISH_TRACK_INFO, useEnglishCourseLevel } from "../../lib/courseLevel";
import { isEnglishTrack } from "../../../../shared/course/english/schema.ts";
import { englishFocusUnit, englishNextStep, englishTodayPlan, englishUnitsOfLevel } from "../../lib/englishDashboard";

// The English study dashboard (/dashboard for English learners): for learners who'd rather study than walk the island.
// The next step and the path through the chosen level, today's practice, and every study tool, on one screen.

const MS_PER_DAY = 86_400_000;
const LEVELS_PAGE = "/levels?next=/dashboard";
const chip = `flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm font-bold shadow-sm hover:border-amber-400 ${focusRing}`;

const MORNING_STARTS = 5, AFTERNOON_STARTS = 12, EVENING_STARTS = 18;
const dayPeriodOf = (hour: number): DayPeriod =>
  hour >= MORNING_STARTS && hour < AFTERNOON_STARTS ? "morning" : hour >= AFTERNOON_STARTS && hour < EVENING_STARTS ? "afternoon" : "evening";

// A phone shows one of these at a time, under the next step, so the dashboard fits the screen; wider screens show both.
const PANELS = ["today", "tools"] as const;
type Panel = (typeof PANELS)[number];

/** How the chosen level or track is named: a track by its badge and title, a level by its id and title. */
function stageOf(level: string): { badge: string; name: string } {
  const track = ENGLISH_TRACK_INFO.find(item => item.id === level);
  if (track) return { badge: track.badge, name: track.title };
  const info = ENGLISH_COURSE_LEVELS.find(item => item.id === level);
  return { badge: "🏰", name: info ? `${level} · ${info.title}` : level };
}

export default function EnglishDashboard() {
  useVillageShortcuts("dashboard");
  const locale = useInterfaceLocale();
  const text = DASHBOARD_MESSAGES[locale];
  // The greeting is also given in the other language, so either way the learner meets both.
  const otherLocale = locale === "en" ? "vi" : "en";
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
  const period = dayPeriodOf(now.getHours());
  const name = profile ? profile.display_name || profile.username : null;

  return <div className="flex min-h-screen flex-col"><Navbar /><main lang={locale} className="mx-auto w-full max-w-6xl flex-1 px-4 py-3 sm:px-6 sm:py-4">
    <header className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
      <div>
        <h1 className="text-2xl font-black sm:text-3xl">{text.greeting[period]}{name ? `, ${name}` : ""}</h1>
        <p className="hidden text-sm text-gray-600 sm:block"><span lang={otherLocale}>{DASHBOARD_MESSAGES[otherLocale].greeting[period]}!</span> {text.readyPrompt}</p>
      </div>
      <nav aria-label={text.courseNav} className="flex w-full gap-2 sm:w-auto">
        <Link to={LEVELS_PAGE} className={`${chip} min-w-0 flex-1 sm:flex-none`}><span aria-hidden="true">{stage.badge}</span><span lang="en" className="truncate">{stage.name}</span><span className="shrink-0 font-semibold text-emerald-700">{text.changeLevel}</span></Link>
        <Link to="/" className={`${chip} shrink-0`}><span aria-hidden="true">🗺</span><span className="sm:hidden">{text.mapShort}</span><span className="hidden sm:inline">{text.mapLong}</span></Link>
        <InterfaceLocaleSwitch label={text.localeSwitch} />
      </nav>
    </header>
    {hasFailed && <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{text.progressFailed}</p>}

    <div className="mt-3 grid gap-3 lg:grid-cols-[1.5fr_1fr]">
      <NextStepCard step={step} units={course} level={level} stageName={stage.name} isLoading={units === null && !hasFailed} />
      <div role="group" aria-label={text.phonePanels.label} className="flex gap-1 rounded-xl bg-gray-100 p-1 lg:hidden">{PANELS.map(key =>
        <button key={key} type="button" aria-pressed={phonePanel === key} onClick={() => setPhonePanel(key)}
          className={`flex-1 rounded-lg px-2 py-1.5 text-sm font-bold ${focusRing} ${phonePanel === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}>{text.phonePanels[key]}</button>)}
      </div>
      <TodayPanel plan={practice} profile={profile} className={shownOnPhone("today")} />
    </div>

    <StudyTools hasMockExam={!isEnglishTrack(level)} cardsDue={cardsDue} className={`mt-3 ${shownOnPhone("tools")}`} />
  </main></div>;
}
