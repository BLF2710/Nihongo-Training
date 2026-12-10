import { GuideNote } from "../components/cast/GuideNote";
import { use, useDeferredValue, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { GrammarCard, VocabularyCard } from "../components/StudyReferenceCards";
import VocabularyFlashcards from "../components/VocabularyFlashcard";
import type { StudyUnit } from "../data/studyReference";
import { loadJapaneseStudyUnits } from "../data/japaneseStudyUnits";
import { KanjiAttribution } from "../components/KanjiReferences";
import LevelSwitch from "../components/LevelSwitch";
import { useShownLevel } from "../lib/courseLevel";
import type { CourseLevel } from "../lib/courseLevel";
import { IslandBoard, SHEET } from "../components/theme/IslandBoard";

type Kind = "vocabulary" | "grammar";

/** The vocabulary or grammar reference of the level shown; suspends while that level's lessons load. */
export default function StudyReferencePage({ kind }: { kind: Kind }) {
  const [params] = useSearchParams();
  // Unit numbers restart at each level, so the unit list shows one level at a time. After a change of level the page
  // keeps showing the previous one until the new level has loaded.
  const level = useDeferredValue(useShownLevel(params.get("unit")));
  return <StudyReference kind={kind} level={level} units={use(loadJapaneseStudyUnits(level))} />;
}

/** One level's reference: the unit named in the address (`?unit=`), or the level's first unit. */
export function StudyReference({ kind, level, units }: { kind: Kind; level: CourseLevel; units: StudyUnit[] }) {
  const [params, setParams] = useSearchParams();
  const unit = units.find(item => item.id === params.get("unit")) ?? units[0];
  if (!unit) return <NoUnits kind={kind} level={level} />;
  return <StudyReferenceContent key={`${kind}:${unit.id}`} kind={kind} unit={unit} level={level} units={units}
    initialLesson={params.get("lesson") ?? "all"} onUnitChange={id => setParams({ unit: id })} />;
}

function NoUnits({ kind, level }: { kind: "vocabulary" | "grammar"; level: CourseLevel }) {
  return <div className="min-h-screen bg-gray-50"><Navbar /><main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
    <div className="mt-6"><LevelSwitch level={level} /></div>
    <h1 className="mt-3 text-3xl font-black text-gray-900 sm:text-4xl">{kind === "vocabulary" ? "Vocabulary" : "Grammar"}</h1>
    <GuideNote character="hakase" mood="worried" className="mt-4"><p className="text-gray-600">{level} has no units yet. Its {kind} appears here as soon as its first unit arrives.</p></GuideNote>
  </main></div>;
}

function StudyReferenceContent({ kind, unit, level, units, initialLesson, onUnitChange }: {
  kind: "vocabulary" | "grammar"; unit: StudyUnit; level: CourseLevel; units: StudyUnit[]; initialLesson: string; onUnitChange: (id: string) => void;
}) {
  const [selectedLesson, setSelectedLesson] = useState(() => unit.lessons.some(lesson => lesson.id === initialLesson) ? initialLesson : "all");
  const [view, setView] = useState<"list" | "flashcards">("list");
  const title = kind === "vocabulary" ? "Vocabulary" : "Grammar";
  const lessons = unit.lessons.filter(lesson => lesson[kind].length > 0);
  const visible = lessons.filter(lesson => selectedLesson === "all" || lesson.id === selectedLesson);
  return <div className="min-h-screen bg-gray-50 flex flex-col">
    <Navbar />
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">

      <header className="mt-6 mb-8">
        <LevelSwitch level={level} />
        <h1 className="mt-3 text-3xl font-black text-gray-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 text-lg font-semibold text-gray-700">Unit {unit.number} {kind}</p>
        <p className="mt-1 text-gray-600">{unit.title} · Revisit the {kind === "vocabulary" ? "words and expressions" : "sentence patterns"} from your lessons.</p>
        <p className="mt-3 text-sm text-gray-500">Browse at any time. Linked lessons keep their usual completion requirements.</p>
      </header>
      <IslandBoard island="lessons"><div className={SHEET}>
      <label className="mb-6 block max-w-md text-sm font-bold text-gray-700">Choose a unit
        <select value={unit.id} onChange={event => onUnitChange(event.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 focus-visible:outline-2 focus-visible:outline-emerald-600">
          {units.map(item => <option key={item.id} value={item.id}>Unit {item.number}: {item.title}</option>)}
        </select>
      </label>
      {kind === "vocabulary" && <div role="group" aria-label="Vocabulary view" className="mb-4 flex gap-2">
        {(["list", "flashcards"] as const).map(mode => <button key={mode} type="button" aria-pressed={view === mode} onClick={() => setView(mode)}
          className={`rounded-xl border px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${view === mode ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300"}`}
        >{mode === "list" ? "List" : "Flashcards"}</button>)}
      </div>}
      <nav aria-label="Filter by lesson" className="flex flex-wrap gap-2">
        {[{ id: "all", label: "All" }, ...lessons.map(lesson => ({ id: lesson.id, label: `Lesson ${lesson.number}` }))].map(filter => <button
          key={filter.id} type="button" aria-pressed={selectedLesson === filter.id} onClick={() => setSelectedLesson(filter.id)}
          className={`rounded-xl border px-4 py-2 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${selectedLesson === filter.id ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300"}`}
        >{filter.label}</button>)}
      </nav>
      </div>
      {kind === "vocabulary" && view === "flashcards" ? <VocabularyFlashcards key={`${unit.id}:${selectedLesson}`} lessons={visible} /> : <div className="space-y-10">
        {visible.map(lesson => <section key={lesson.id} aria-labelledby={`heading-${lesson.id}`}>
          <div className="board-label mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Unit {unit.number} · Lesson {lesson.number}</p>
            <h2 id={`heading-${lesson.id}`} className="mt-1 text-2xl font-black text-gray-900">{lesson.title}</h2>
          </div>
          {kind === "vocabulary" ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{lesson.vocabulary.map(item => <VocabularyCard key={item.id} item={item} lesson={lesson} />)}</div>
            : <div className="space-y-5">{lesson.grammar.map(point => <GrammarCard key={point.id} point={point} lesson={lesson} />)}</div>}
        </section>)}
      </div>}
      </IslandBoard>
      {kind === "vocabulary" && <KanjiAttribution />}
    </main>
  </div>;
}
