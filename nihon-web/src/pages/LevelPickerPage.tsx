import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import importedUnits from "../../../shared/course/units.json";
import englishUnits from "../../../shared/course/english/units.json";
import { isCourseLanguage, levelsOf, setStudyLevel, tracksOf, useStudyLevel } from "../lib/courseLevel";
import type { CourseLanguage, StudyLevel, StudyLevelInfo } from "../lib/courseLevel";
import { useLanguage } from "../context/LanguageContext";
import { IslandBoard } from "../components/theme/IslandBoard";
import { useTopicTracksAccess } from "./useTopicTracksAccess";
import type { TopicTracksAccess } from "./useTopicTracksAccess";

const BUILT_IN_N5_UNITS = 3;
const liveUnits = [...importedUnits, ...englishUnits] as { level: string; published: boolean }[];
const unitCount = (level: StudyLevel) => (level === "N5" ? BUILT_IN_N5_UNITS : 0) + liveUnits.filter(unit => unit.published && unit.level === level).length;

/** What each course's level scale is, and its kanji-or-not mark beside "Your path". */
const SCALES: Record<CourseLanguage, { note: string; mark: string; markLang: string }> = {
  japanese: { note: "Levels follow the JLPT scale from N5 (beginner) to N1 (advanced). Course placement is approximate and is not an official JLPT list.", mark: "道", markLang: "ja" },
  english: { note: "Levels follow the CEFR scale from A2 (elementary) to C1 (advanced), in British English. Course placement is approximate.", mark: "Lộ trình", markLang: "vi" },
};

const LOCK_NOTE: Record<TopicTracksAccess, string | null> = { checking: "Checking…", locked: "🔒 Finish C1 to open", open: null };

// A phone shows the levels or the tracks, switched at the top, so both are in sight without scrolling; wider
// screens show both rows.
const PANELS = [{ key: "levels", label: "Levels" }, { key: "tracks", label: "Topic tracks" }] as const;
type Panel = (typeof PANELS)[number]["key"];

// Only pages of this site may be returned to after choosing a level.
const safeNext = (next: string | null) => next && /^\/(?!\/)/.test(next) ? next : "/lessons";

export default function LevelPickerPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { language: chosenLanguage } = useLanguage();
  const language = isCourseLanguage(chosenLanguage) ? chosenLanguage : "japanese";
  const levels = levelsOf(language), tracks = tracksOf(language), scale = SCALES[language];
  const current = useStudyLevel(language);
  const tracksAccess = useTopicTracksAccess(tracks.length > 0);
  const [phonePanel, setPhonePanel] = useState<Panel>("levels");
  const shownOnPhone = (panel: Panel) => tracks.length === 0 || panel === phonePanel ? "" : "hidden lg:block";
  const choose = (level: StudyLevel) => { setStudyLevel(level); navigate(safeNext(params.get("next"))); };
  const card = (level: StudyLevelInfo, lockNote: string | null = null) =>
    <LevelCard key={level.id} level={level} isSelected={level.id === current} lockNote={lockNote} onChoose={() => choose(level.id)} />;

  return <div className="min-h-screen bg-gray-50 text-gray-900"><Navbar />
    <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Your path <span lang={scale.markLang} aria-hidden="true" className="ml-3 text-base font-normal normal-case tracking-normal text-gray-400">{scale.mark}</span></p>
        <h1 className="mt-1 text-xl font-black tracking-tight sm:text-3xl">A clearer place to start. <span className="text-emerald-700">Step by step.</span></h1>
        <p className="mt-1 hidden text-sm text-gray-600 sm:block sm:text-base">Choose what to study. You can switch at any time, and your progress everywhere is kept.</p>
      </header>
      {tracks.length > 0 && <div role="group" aria-label="Show" className="mx-auto mt-3 flex w-fit rounded-xl bg-gray-100 p-1 lg:hidden">{PANELS.map(panel =>
        <button key={panel.key} type="button" aria-pressed={panel.key === phonePanel} onClick={() => setPhonePanel(panel.key)}
          className={`rounded-lg px-4 py-1.5 text-sm font-bold ${panel.key === phonePanel ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}>{panel.label}</button>)}</div>}
      <IslandBoard island="fuji" className="mt-3">
        <section aria-labelledby="levels-heading" className={shownOnPhone("levels")}>
          <h2 id="levels-heading" className="sr-only">Levels</h2>
          <ol className={`grid grid-cols-2 gap-2 sm:gap-3 ${levels.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-5"}`}>{levels.map(level => card(level))}</ol>
        </section>
        {tracks.length > 0 && <section aria-labelledby="tracks-heading" className={`lg:mt-3 ${shownOnPhone("tracks")}`}>
          <h2 id="tracks-heading" className="mb-2 rounded-xl bg-white/85 px-3 py-1.5 text-center text-base font-black">Topic tracks <span className="text-sm font-semibold text-gray-600">· after C1, in any order<span className="hidden sm:inline">. C1 covers the grammar; a track builds the vocabulary and reading of one field.</span></span></h2>
          <ol className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-6 lg:[&_.card-blurb]:hidden">{tracks.map(track => card(track, LOCK_NOTE[tracksAccess]))}</ol>
        </section>}
      </IslandBoard>
      <p className="mt-3 text-center text-xs text-gray-500">{scale.note}</p>
    </main>
  </div>;
}

type LevelCardProps = { level: StudyLevelInfo; isSelected: boolean; lockNote: string | null; onChoose: () => void };

/** A level or track to choose: its badge, what it teaches, its live units, and whether it is the current choice.
 *  With a `lockNote` it can't be chosen yet, and says why. */
function LevelCard({ level, isSelected, lockNote, onChoose }: LevelCardProps) {
  const units = unitCount(level.id);
  const isLocked = lockNote !== null;
  const body = <>
    <span className="flex items-center gap-3">
      <span aria-hidden={level.badge ? true : undefined} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-black ${isSelected ? "bg-emerald-600 text-white shadow-md" : "bg-emerald-50 text-emerald-800"}`}>{level.badge ?? level.id}</span>
      <span className="block text-sm font-black leading-tight sm:text-base">{level.title}</span>
    </span>
    <span className="card-blurb mt-2 hidden text-sm leading-snug text-gray-600 sm:block">{level.blurb}</span>
    <span className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1 pt-2">
      <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{units ? `${units} ${units === 1 ? "unit" : "units"}` : "Coming soon"}</span>
      <span className={`text-sm font-black ${isLocked ? "text-gray-500" : "text-emerald-700"}`}>{lockNote ?? (isSelected ? "Current ✓" : `${level.action} →`)}</span>
    </span>
  </>;
  const frame = "notice-sheet flex h-full w-full flex-col p-3 text-left sm:p-4";
  if (isLocked) return <li><div className={`${frame} border-gray-200 grayscale *:opacity-70`}>{body}</div></li>;
  return <li>
    <button type="button" aria-pressed={isSelected} onClick={onChoose}
      className={`group ${frame} transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 motion-reduce:transform-none ${isSelected ? "border-emerald-500 shadow-sm" : "border-gray-200 hover:border-emerald-300"}`}>{body}</button>
  </li>;
}
