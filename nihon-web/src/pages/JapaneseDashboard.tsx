import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { fetchKanjiProgress } from "../api/kanji";
import type { KanjiProgress } from "../api/kanji";
import { fetchProfile } from "../api/profile";
import type { Profile } from "../api/profile";
import { fetchUnits } from "../api/units";
import type { CourseUnit } from "../api/units";
import EmailVerificationBanner from "../components/EmailVerificationBanner";
import { AskAndConnect } from "../components/japaneseDashboard/AskAndConnect";
import { NextStepSheet } from "../components/japaneseDashboard/NextStepSheet";
import { StudyShelf } from "../components/japaneseDashboard/StudyShelf";
import { TodayCard } from "../components/japaneseDashboard/TodayCard";
import { TodayPlan } from "../components/japaneseDashboard/TodayPlan";
import Navbar from "../components/Navbar";
import { japaneseDashboardEn as text } from "../i18n/japaneseDashboard/en";
import type { DayPeriod } from "../i18n/japaneseDashboard/en";
import { parseSession, sessionSnapshot, subscribeSession } from "../lib/activitySession";
import { COURSE_LEVELS, inLevel, useCourseLevel } from "../lib/courseLevel";
import { japaneseFocusUnit, japaneseNextStep, japaneseTodayPlan, LEVELS_PAGE } from "../lib/japaneseDashboard";
import { syncTimeZone } from "../lib/timeZone";
import { useVillageShortcuts } from "../lib/village/useVillageShortcuts";
import "../components/theme/islandBoard.css";
import "./noticeBoard.css";

// The Japanese study dashboard (/dashboard for Japanese learners), the Home island's notice board: the next step and
// the path through the level, today at a glance, every study tool, then a suggested plan and the assistant.

const MS_PER_DAY = 86_400_000;
const MORNING_STARTS = 5, AFTERNOON_STARTS = 11, EVENING_STARTS = 18;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600";
// The board's two-sheet rows share one split, so their edges line up down the board.
const twoSheetRow = "grid gap-4 lg:grid-cols-[1.5fr_1fr]";
const chip = `rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold shadow-sm hover:border-emerald-400 ${focus}`;

// A phone shows one of these at a time, under the next step, so the board stays short; wider screens show them all.
const PANELS = ["today", "tools", "plan"] as const;
type Panel = (typeof PANELS)[number];

const dayPeriodOf = (hour: number): DayPeriod =>
  hour >= MORNING_STARTS && hour < AFTERNOON_STARTS ? "morning" : hour >= AFTERNOON_STARTS && hour < EVENING_STARTS ? "afternoon" : "evening";

type KanjiState = { progress: KanjiProgress[]; idsByLevel: ReadonlyMap<string, readonly string[]> };

export default function JapaneseDashboard() {
  useVillageShortcuts("dashboard");
  const snapshot = useSyncExternalStore(subscribeSession, sessionSnapshot, () => null);
  const saved = parseSession(snapshot);
  const active = saved?.status === "active" ? saved : null;
  const level = useCourseLevel();
  const levelInfo = COURSE_LEVELS.find(item => item.id === level);
  const [units, setUnits] = useState<CourseUnit[] | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [kanji, setKanji] = useState<KanjiState | null>(null);
  const [courseError, setCourseError] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [phonePanel, setPhonePanel] = useState<Panel>("today");
  const shownOnPhone = (panel: Panel) => panel === phonePanel ? "" : "hidden lg:block";
  useEffect(() => {
    const controller = new AbortController();
    fetchUnits(controller.signal).then(data => { setUnits(data); setCourseError(false); }).catch(() => { if (!controller.signal.aborted) setCourseError(true); });
    fetchProfile(controller.signal).then(data => { setProfile(data); setProfileError(false); syncTimeZone(data.time_zone ?? null); }).catch(() => { if (!controller.signal.aborted) setProfileError(true); });
    // Kanji progress only adds a count to Today and the plan, so a failure just leaves it out.
    // The kanji list is loaded with the progress it is compared with, so it stays out of the dashboard's own code.
    Promise.all([fetchKanjiProgress(controller.signal), import("../data/kanji")])
      .then(([progress, catalog]) => setKanji({ progress, idsByLevel: catalog.kanjiIdsByLevel() })).catch(() => { /* optional */ });
    return () => controller.abort();
  }, [retry]);

  const course = units?.filter(unit => !unit.isPlaceholder && inLevel(level)(unit)) ?? [];
  const step = japaneseNextStep(course);
  const levelKanji = kanji?.idsByLevel.get(level) ?? [];
  const mastered = kanji ? kanji.progress.filter(item => item.status === "mastered" && levelKanji.includes(item.kanjiId)).length : null;
  const now = new Date();
  const period = dayPeriodOf(now.getHours());
  const kanjiCount = { mastered, total: levelKanji.length };
  const plan = japaneseTodayPlan({ step, focus: japaneseFocusUnit(course), kanji: kanjiCount, day: Math.floor(now.getTime() / MS_PER_DAY), level });
  const name = profile ? profile.display_name || profile.username : null;

  return <div className="min-h-screen bg-gray-50 text-gray-900"><Navbar />
    <main className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
      {profile?.email && !profile.email_verified_at && <EmailVerificationBanner email={profile.email} />}
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl"><span lang="ja">{text.greeting.ja[period]}</span>{name ? `, ${name}` : ""}</h1>
          <p className="text-sm text-gray-600">{now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })} · {text.greeting.en[period]}. {text.welcome}</p>
        </div>
        <nav aria-label={text.courseNav} className="flex flex-wrap gap-2">
          <Link to={LEVELS_PAGE} className={chip}>{text.levelChip(level)}</Link>
          <Link to="/profile" className={chip}>{text.profile}</Link>
        </nav>
      </header>
      {(courseError || profileError) && <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{courseError ? text.courseFailed : ""}{profileError ? text.profileFailed : ""}{text.toolsStillWork} <button onClick={() => setRetry(value => value + 1)} className={`ml-2 font-bold underline ${focus}`}>{text.retry}</button></div>}

      <div className="notice-board">
        <p aria-hidden="true" lang="ja" className="notice-board-plaque">掲示板</p>
        <div className={twoSheetRow}>
          <NextStepSheet step={step} units={course} level={level} levelTitle={levelInfo?.title ?? level} active={active}
            state={courseError ? "failed" : units === null ? "loading" : "ready"} />
          <div role="group" aria-label={text.phonePanels.label} className="board-label flex gap-1 p-1 lg:hidden">{PANELS.map(key =>
            <button key={key} type="button" aria-pressed={phonePanel === key} onClick={() => setPhonePanel(key)}
              className={`flex-1 rounded-md px-2 py-1.5 text-sm font-bold ${focus} ${phonePanel === key ? "bg-emerald-700 text-white shadow-sm" : "text-gray-700"}`}>{text.phonePanels[key]}</button>)}
          </div>
          <TodayCard units={units} profile={profile} profileFailed={profileError} kanji={kanjiCount} level={level} className={shownOnPhone("today")} />
        </div>
        <StudyShelf level={level} units={course} className={shownOnPhone("tools")} />
        <div className={`${twoSheetRow} ${phonePanel === "plan" ? "" : "hidden lg:grid"}`}>
          <TodayPlan plan={plan} level={level} />
          <AskAndConnect />
        </div>
      </div>
    </main>
  </div>;
}
