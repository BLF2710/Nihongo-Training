import { use, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import type { EnglishLesson, Question } from "../../../shared/course/english/schema.ts";
import Navbar from "../components/Navbar";
import { Portrait } from "../components/cast/GuideNote";
import { ChallengeStep } from "../components/englishLesson/ChallengeStep";
import { DialogueStep } from "../components/englishLesson/DialogueStep";
import { ExamplesStep } from "../components/englishLesson/ExamplesStep";
import { GrammarStep } from "../components/englishLesson/GrammarStep";
import { PracticeStep } from "../components/englishLesson/PracticeStep";
import { ReadingStep } from "../components/englishLesson/ReadingStep";
import { VocabularyStep } from "../components/englishLesson/VocabularyStep";
import { celebrationOf, checkLessonAccess, completeLesson } from "../api/lessons";
import { useLessonMessages } from "../i18n/lesson/catalogs";
import type { LessonStepId } from "../i18n/lesson/en";
import { recordLessonChallenge } from "../api/mistakes";
import { useActivity, useActivityState, useActivityTitle } from "../context/ActivityContext";
import { englishLevelOfLesson, loadEnglishLessons } from "../data/englishCourse";
import { englishStageName } from "../lib/courseLevel";
import { advanceLessonSession, awaitsPractice, canAdvanceLessonSession, canGoBackInLessonSession, completeLessonSession, isOnLastStep, lessonSessionBack, restoreLessonSession } from "../lib/lessonSession";

// An English lesson (/lessons/english/:lessonSlug): the same steps as a Japanese one, but explaining English in
// Vietnamese as well (docs/ENGLISH.md). Progress, XP and the mistake notebook are shared with the Japanese course.
// A topic track's lesson starts with its reading (its words are explained in the text), then studies the useful words,
// and its grammar is language in use rather than new grammar.
const LEVEL_STEPS: readonly LessonStepId[] = ["welcome", "vocabulary", "grammar", "examples", "conversation", "practice", "challenge"];
const TRACK_STEPS: readonly LessonStepId[] = ["welcome", "reading", "usefulWords", "languageInUse", "examples", "conversation", "practice", "challenge"];
const stepsOf = (lesson: EnglishLesson) => lesson.reading ? TRACK_STEPS : LEVEL_STEPS;
const PERCENT = 100;

type Access = "checking" | "allowed" | "locked";

export default function EnglishLessonPage() {
  const { lessonSlug } = useParams();
  return <LessonSession key={lessonSlug} slug={lessonSlug} />;
}

function Notice({ title, body }: { title: string; body: string }) {
  const { locale } = useLessonMessages();
  return <div className="min-h-screen bg-gray-50"><Navbar /><main lang={locale} className="mx-auto max-w-4xl p-8"><div role="status" className="mt-6 rounded-3xl border bg-white p-8">
    <h1 className="text-2xl font-black">{title}</h1><p className="mt-2 text-gray-600">{body}</p>
  </div></main></div>;
}

// An English lesson's id is its slug with the course in front (english-a2-unit-1-introductions).
const NO_LESSONS: Promise<readonly EnglishLesson[]> = Promise.resolve([]);
const lessonsAround = (slug: string | undefined) => {
  const level = slug ? englishLevelOfLesson(`english-${slug}`) : undefined;
  return level ? loadEnglishLessons(level) : NO_LESSONS;
};

function LessonSession({ slug }: { slug: string | undefined }) {
  // Suspends while the lesson's level loads (the page's loading screen shows).
  const lesson = use(lessonsAround(slug)).find(item => item.slug === slug);
  useActivityTitle(lesson?.title ?? "English lesson");
  const [access, setAccess] = useState<Access>("checking");
  const { page: text } = useLessonMessages().text;
  useEffect(() => {
    if (!lesson) return;
    checkLessonAccess(lesson.id).then(() => setAccess("allowed")).catch(() => setAccess("locked"));
  }, [lesson]);
  if (!lesson) return <Notice {...text.notFound} />;
  if (access === "checking") return <Notice {...text.checking} />;
  if (access === "locked") return <Notice {...text.locked} />;
  return <LessonSteps lesson={lesson} />;
}

const scoreOf = (questions: readonly Question[], answers: Record<number, string>) =>
  Math.round(questions.filter((question, index) => answers[index] === question.correct).length / questions.length * PERCENT);

function LessonSteps({ lesson }: { lesson: EnglishLesson }) {
  const session = useActivity();
  const { text: words, locale } = useLessonMessages();
  const text = words.page;
  const [step, setStep] = useActivityState("step", 0);
  const [practice, setPractice] = useActivityState<Record<number, string>>("practice", {});
  const [challenge, setChallenge] = useActivityState<Record<number, string>>("challenge", {});
  const [score, setScore] = useActivityState<number | null>("score", null);
  const [notice, setNotice] = useState(""), [error, setError] = useState("");
  const challengeScore = useMemo(() => scoreOf(lesson.challenge, challenge), [lesson, challenge]);
  const isPracticeDone = Object.keys(practice).length === lesson.practice.length;
  const steps = stepsOf(lesson), shown = steps[step] ?? "welcome";
  const isPracticeStep = shown === "practice";
  const lessonSession = restoreLessonSession({ step, score }, steps.length);
  const sessionFacts = { practiceComplete: isPracticeDone };

  const finish = async () => {
    try {
      const result = await completeLesson(lesson.id, challengeScore);
      recordLessonChallenge(lesson.id, lesson.challenge, challenge);
      const completed = completeLessonSession(lessonSession, challengeScore);
      if (completed.status === "completed") { setScore(completed.score); setStep(completed.step); }
      session.complete();
      const celebration = celebrationOf(result);
      if (celebration) setNotice(words.celebration(celebration));
    } catch {
      setError(text.saveFailed);
    }
  };

  return <div className="flex min-h-screen flex-col bg-gray-50"><Navbar /><main lang={locale} className="mx-auto w-full max-w-6xl flex-1 px-4 py-3 sm:px-6">
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1.5 rounded-2xl border border-gray-200 bg-white px-4 py-2 shadow-sm sm:px-5 sm:py-3">
      <div>
        <p className="text-xs font-bold uppercase text-emerald-700">{text.place(englishStageName(lesson.level), lesson.unitNumber, lesson.lessonNumber)}</p>
        <h1 className="text-xl font-black text-gray-900 sm:text-2xl"><span lang="en-GB">{lesson.title}</span> <span lang="vi" className="text-sm font-semibold text-gray-500 sm:text-base">{lesson.titleVi}</span></h1>
      </div>
      <div className="w-full sm:w-64"><div className="mb-1 flex justify-between text-xs font-bold text-gray-500"><span>{words.steps[shown]}</span><span>{step + 1} / {steps.length}</span></div>
        <div className="h-2 rounded-full bg-gray-100"><div className="h-full rounded-full bg-linear-to-r from-emerald-500 to-indigo-500" style={{ width: `${(step + 1) / steps.length * PERCENT}%` }} /></div></div>
    </header>
    {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="mt-4 rounded-xl bg-indigo-50 p-4 text-center font-black text-indigo-800">🎉 {notice}</p>}
    <section className="mt-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5">
      {shown === "welcome" && <div><Portrait character="knight" mood="happy" /><h2 className="mt-3 text-2xl font-black">{text.inThisLesson}</h2>
        <ul lang="en-GB" className="mt-3 space-y-1 text-gray-700">{lesson.objectives.map(objective => <li key={objective}>✓ {objective}</li>)}</ul></div>}
      {(shown === "vocabulary" || shown === "usefulWords") && <VocabularyStep words={lesson.vocabulary} />}
      {shown === "reading" && lesson.reading && <ReadingStep reading={lesson.reading} vocabulary={lesson.vocabulary} />}
      {shown === "grammar" && <GrammarStep points={lesson.grammar} />}
      {shown === "languageInUse" && <GrammarStep points={lesson.grammar} heading="languageInUse" />}
      {shown === "examples" && <ExamplesStep examples={lesson.examples} />}
      {shown === "conversation" && <DialogueStep lines={lesson.dialogue} />}
      {isPracticeStep && <PracticeStep questions={lesson.practice} answers={practice} onAnswer={(index, option) => setPractice({ ...practice, [index]: option })} reading={lesson.reading} />}
      {shown === "challenge" && <ChallengeStep questions={lesson.challenge} answers={challenge} onAnswer={(index, option) => setChallenge({ ...challenge, [index]: option })}
        score={score} onFinish={() => void finish()} />}
    </section>
    <nav aria-label={text.stepsNav} className="mt-3 flex justify-between">
      <button type="button" disabled={!canGoBackInLessonSession(lessonSession)} onClick={() => setStep(lessonSessionBack(lessonSession).step)} className="rounded-xl border bg-white px-5 py-2.5 font-bold disabled:opacity-40">{text.back}</button>
      {!isOnLastStep(lessonSession) && <button type="button" disabled={!canAdvanceLessonSession(lessonSession, sessionFacts)} onClick={() => setStep(advanceLessonSession(lessonSession, sessionFacts).step)}
        className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:bg-gray-300">{awaitsPractice(lessonSession, sessionFacts) ? text.finishPractice : text.next}</button>}
    </nav>
  </main></div>;
}
