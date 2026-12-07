import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { recordPractice } from "../../api/activity";
import { EmptyNotice, EnglishStudyFrame, focusRing, UnitChooser } from "../../components/englishStudy/EnglishStudyFrame";
import { EnglishListeningCard } from "../../components/englishStudy/EnglishListeningCard";
import { EnglishSpeakingCard } from "../../components/englishStudy/EnglishSpeakingCard";
import { SkillSwitch } from "../../components/englishStudy/SkillSwitch";
import { useActivityTitle } from "../../context/ActivityContext";
import { useStudyMessages } from "../../i18n/study/catalogs";
import { buildEnglishListeningRound, buildEnglishSpeakingRound, ENGLISH_SKILL_SECTIONS, hasSkillMaterial, skillMaterialOf } from "../../lib/englishSkillRounds";
import type { EnglishSkill, EnglishSkillMaterial, EnglishSkillSection } from "../../lib/englishSkillRounds";
import { supportsEnglishSpeech } from "../../services/englishSpeech";
import { useCompletedLessonIds } from "./useCompletedLessonIds";
import { useEnglishSpeechChecker } from "../../components/englishStudy/useEnglishSpeechChecker";
import type { EnglishSpeechChecker } from "../../components/englishStudy/useEnglishSpeechChecker";
import { useEnglishStudyScope } from "./useEnglishStudyScope";

// English listening and speaking (/english/listening, /english/speaking): rounds made from the words, example
// sentences, conversations and (in a topic track) readings of the learner's completed lessons, for one unit or the whole level. A finished round
// counts toward the daily streak, like the Japanese practice.

const TITLES: Record<EnglishSkill, { title: string; titleVi: string }> = {
  listening: { title: "Listening", titleVi: "Nghe" },
  speaking: { title: "Speaking", titleVi: "Nói" },
};
// Readings come only from topic track lessons, so a level shows no Readings button at all.
const sectionsOf = (material: EnglishSkillMaterial) => ENGLISH_SKILL_SECTIONS.filter(key => key !== "reading" || hasSkillMaterial(material, key));
// Small enough on a phone that all four sections fit on one row.
const tab = (isChosen: boolean) => `rounded-xl border px-2 py-1.5 text-xs font-bold sm:px-3 sm:text-sm ${focusRing} ${isChosen ? "border-emerald-600 bg-emerald-600 text-white" : "border-gray-200 bg-white hover:border-emerald-300"}`;

export default function EnglishSkillPage({ skill }: { skill: EnglishSkill }) {
  const { title, titleVi } = TITLES[skill];
  useActivityTitle(`English ${title.toLowerCase()}`);
  const { level, units, unitId, lessons, chooseUnit } = useEnglishStudyScope();
  const { text: { skill: text, goToLessons } } = useStudyMessages();
  const { completed, error } = useCompletedLessonIds(text.progressFailed);
  const material = useMemo(() => skillMaterialOf(completed ? lessons.filter(lesson => completed.has(lesson.id)) : []), [completed, lessons]);
  const [section, setSection] = useState<EnglishSkillSection>("vocabulary");
  const [round, setRound] = useState(0);
  const canHear = supportsEnglishSpeech(), checker = useEnglishSpeechChecker();
  // What a finished round is saved as: the unit practised, or the whole level.
  const scope = unitId === "all" ? `english-${level.toLowerCase()}` : unitId;

  return <EnglishStudyFrame title={title} titleVi={titleVi} level={level} intro={text.intros[skill]}
    controls={<div className="flex flex-wrap items-end gap-3"><SkillSwitch current={`/english/${skill}`} /><UnitChooser units={units} value={unitId} onChange={id => { chooseUnit(id); setRound(value => value + 1); }} /></div>}>
    {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</p>}
    {!completed && !error && <p role="status" className="text-gray-500">{text.loading}</p>}
    {completed && !hasSkillMaterial(material, "vocabulary") && <EmptyNotice>{text.empty({ isWholeLevel: unitId === "all", level })} <Link to="/lessons" className="font-bold text-emerald-700 underline">{goToLessons}</Link></EmptyNotice>}
    {hasSkillMaterial(material, "vocabulary") && <>
      <div role="group" aria-label={text.sectionsLabel} className="mb-3 flex flex-wrap gap-1.5 sm:gap-2">{sectionsOf(material).map(key =>
        <button key={key} type="button" aria-pressed={section === key} disabled={!hasSkillMaterial(material, key)} onClick={() => { setSection(key); setRound(value => value + 1); }} className={tab(section === key)}>{text.sections[key]}</button>)}
      </div>
      {!canHear && <p role="alert" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{text.cannotSpeak[skill]}</p>}
      {skill === "speaking" && checker === "none" && <p role="alert" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{text.cannotRecognise}</p>}
      <SkillRound key={`${unitId}:${section}:${round}`} skill={skill} material={material} section={section} scope={scope} checker={checker} onAgain={() => setRound(value => value + 1)} />
    </>}
  </EnglishStudyFrame>;
}

type RoundProps = { skill: EnglishSkill; material: EnglishSkillMaterial; section: EnglishSkillSection; scope: string; checker: EnglishSpeechChecker; onAgain: () => void };

/** One round: its exercises are drawn once, when it starts; a new round remounts it with a fresh draw. */
function SkillRound({ skill, material, section, scope, checker, onAgain }: RoundProps) {
  const { text: { skill: text } } = useStudyMessages();
  const [listening] = useState(() => skill === "listening" ? buildEnglishListeningRound(material, section) : []);
  const [speaking] = useState(() => skill === "speaking" ? buildEnglishSpeakingRound(material, section) : []);
  const [results, setResults] = useState<boolean[]>([]);
  const total = listening.length + speaking.length;
  const correct = results.filter(Boolean).length;
  const isFinished = total > 0 && results.length === total;
  const isReported = useRef(false);
  useEffect(() => {
    if (!isFinished || isReported.current) return;
    isReported.current = true;
    recordPractice(skill, scope, results.length, correct);
  }, [isFinished, skill, scope, results.length, correct]);
  const record = (isCorrect: boolean) => setResults(previous => [...previous, isCorrect]);

  if (isFinished) return <section aria-label={text.results} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
    <h2 className="text-2xl font-black">{text.complete}</h2>
    <p className="mt-2 text-lg">{text.youGot} <span className="font-black text-emerald-700">{correct} / {total}</span>.</p>
    <p className="mt-1 text-sm text-gray-500">{text.streakNote}</p>
    <button type="button" onClick={onAgain} className={`mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 font-bold text-white hover:bg-emerald-700 ${focusRing}`}>{text.again}</button>
  </section>;

  const index = results.length, isLast = index === total - 1;
  return <>
    <p className="mb-2 flex justify-between text-sm font-semibold text-gray-600"><span>{index + 1} / {total}</span><span>{text.correctCount(correct)}</span></p>
    {listening[index] && <EnglishListeningCard key={listening[index].id} exercise={listening[index]} isLast={isLast} onDone={record} />}
    {speaking[index] && <EnglishSpeakingCard key={speaking[index].id} exercise={speaking[index]} isLast={isLast} checker={checker} onDone={record} />}
  </>;
}
