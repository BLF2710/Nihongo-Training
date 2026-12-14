import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { LearningOverview as Overview } from "../api/statistics";
import type { CourseLanguage } from "../lib/courseLevel";
import { useStatisticsMessages } from "../i18n/statistics/catalogs";
import type { StatisticsMessages } from "../i18n/statistics/en";

const SECONDS_PER_MINUTE = 60;
const ASSESSMENT_PASS_PERCENT = 80;
const card = "min-w-0 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm";
const PRACTICE_ICONS: Readonly<Record<string, string>> = { listening: "🎧", speaking: "🗣️", reading: "📖", "mock-exam": "📝", review: "🔁", particles: "は" };
type Words = StatisticsMessages["panels"];
type MistakeSource = keyof Words["mistakeSources"];

/** Where each course's statistics link to, and which of its parts it has (the Japanese course alone has Kana, Kanji and
 *  speaking tests). Their words are in the statistics catalog. */
type StatsCourse = { lessonsHref: string; reviewHref: string; mockExamHref: string; listeningHref: string; mistakeSources: readonly MistakeSource[] };
const STATS_COURSES: Readonly<Record<CourseLanguage, StatsCourse>> = {
  japanese: { lessonsHref: "/lessons", reviewHref: "/srs", mockExamHref: "/mock-exam", listeningHref: "/listening", mistakeSources: ["lesson", "review", "assessment", "mock_exam", "kana", "kanji"] },
  english: { lessonsHref: "/dashboard", reviewHref: "/english/flashcards", mockExamHref: "/english/mock-exam", listeningHref: "/english/listening", mistakeSources: ["lesson", "review", "assessment", "mock_exam"] },
};

const minutes = (seconds: number) => Math.round(seconds / SECONDS_PER_MINUTE);
const shortDay = (day: string, dateLocale?: string) => new Date(`${day}T00:00:00`).toLocaleDateString(dateLocale, { weekday: "short", day: "numeric" });
const percent = (part: number, whole: number) => whole ? Math.round(part / whole * 100) : 0;

// ---- Building blocks

/** A headline number in the Kana tab's style: an icon badge, the label, the value and a detail line. */
function Tile({ icon, label, value, detail }: { icon: string; label: string; value: string; detail?: string }) {
  return <div className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-2xl">{icon}</span>
    <div className="min-w-0"><p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-gray-900">{value}</p>
      {detail && <p className="mt-0.5 text-xs text-gray-500">{detail}</p>}</div>
  </div>;
}

/** A card with an icon badge and title; `summary` is one headline sentence under the title. */
function Panel({ icon, title, summary, action, children }: { icon: string; title: string; summary?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return <div className={card}>
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-xl">{icon}</span>
      <div className="min-w-0 flex-1"><h3 className="text-lg font-bold text-gray-900">{title}</h3>{summary && <p className="text-sm text-gray-600">{summary}</p>}</div>
    </div>
    <div className="mt-4">{children}</div>
    {action && <div className="mt-4 border-t border-gray-100 pt-3">{action}</div>}
  </div>;
}

function CardLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="text-sm font-bold text-emerald-700 hover:underline">{children} →</Link>;
}

/** Nothing recorded yet: says so plainly and offers where to start. */
function Empty({ text, to, cta }: { text: string; to: string; cta: string }) {
  return <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-center">
    <p className="text-sm text-gray-600">{text}</p>
    <Link to={to} className="mt-3 inline-block rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-emerald-700">{cta}</Link>
  </div>;
}

/** Passed / not yet: colour always comes with an icon and a word. */
function Status({ passed }: { passed: boolean }) {
  const { panels: words } = useStatisticsMessages().text;
  return passed
    ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800"><span aria-hidden="true">✓</span>{words.passed}</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900"><span aria-hidden="true">↻</span>{words.notYet}</span>;
}

/** A thin horizontal bar for a 0–100 value, with an optional marker (e.g. the pass mark). */
function Meter({ value, label, marker }: { value: number; label: string; marker?: number }) {
  return <div className="relative h-2 w-full rounded-full bg-gray-100" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
    <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    {marker !== undefined && <span aria-hidden="true" className="absolute -top-1 h-4 w-0.5 rounded bg-gray-500" style={{ left: `${marker}%` }} />}
  </div>;
}

/** One share as a ring, with the number in the middle. */
function Ring({ value, label }: { value: number; label: string }) {
  return <div role="img" aria-label={`${label}: ${value}%`} className="relative h-24 w-24 shrink-0 rounded-full"
    style={{ background: `conic-gradient(var(--color-emerald-600) ${value * 3.6}deg, var(--color-gray-100) 0deg)` }}>
    <div className="absolute inset-2.5 flex items-center justify-center rounded-full bg-white"><span className="text-xl font-extrabold text-gray-900">{value}%</span></div>
  </div>;
}

/** Bars for one measure per day or week, with the exact numbers on hover/focus and in a table. */
function BarChart({ title, rows, unit, goal }: { title: string; rows: { label: string; value: number }[]; unit: string; goal?: number }) {
  const { panels: words } = useStatisticsMessages().text;
  const max = Math.max(1, goal ?? 0, ...rows.map(row => row.value));
  const hasGoal = goal !== undefined && goal > 0;
  return <figure className="mt-1">
    <div className="relative flex h-40 items-end gap-0.5 border-b border-gray-200" role="img" aria-label={`${title}: ${rows.map(row => `${row.label} ${row.value} ${unit}`).join(", ")}`}>
      {hasGoal && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-gray-500" style={{ bottom: `${goal / max * 100}%` }} />}
      {rows.map(row => <div key={row.label} className="group relative flex h-full flex-1 items-end px-px" tabIndex={0} aria-label={`${row.label}: ${row.value} ${unit}`}>
        <div className={`w-full rounded-t ${hasGoal && row.value < goal ? "bg-emerald-300" : "bg-emerald-600"} group-hover:opacity-80`} style={{ height: `${row.value / max * 100}%`, minHeight: row.value ? 3 : 0 }} />
        <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-2 py-1 text-xs text-white group-hover:block group-focus:block">{row.label}: {row.value} {unit}</span>
      </div>)}
    </div>
    <div aria-hidden="true" className="mt-1 flex justify-between text-[11px] text-gray-500"><span>{rows[0]?.label}</span><span>{rows.at(-1)?.label}</span></div>
    {hasGoal && <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-600">
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />{words.goalMet}</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-emerald-300" />{words.belowGoal}</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="w-4 border-t border-dashed border-gray-500" />{words.goalLine(goal, unit)}</span>
    </div>}
    <details className="mt-2 text-sm text-gray-600"><summary className="cursor-pointer font-semibold">{words.showTable}</summary>
      <table className="mt-2 w-full text-left"><thead><tr><th className="py-1">{words.date}</th><th className="py-1 text-right">{unit}</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.label} className="border-t border-gray-100"><td className="py-1">{row.label}</td><td className="py-1 text-right tabular-nums">{row.value}</td></tr>)}</tbody></table></details>
  </figure>;
}

type Props = { overview: Overview; course: CourseLanguage };

// ---- Tabs

/** At a glance: study time, lessons, the review deck and open mistakes, with the two activity charts. */
export function OverviewStats({ overview, course }: Props) {
  const { studyTime, lessons, srs, mistakes } = overview;
  const { lessonsHref } = STATS_COURSES[course];
  const { text } = useStatisticsMessages();
  const words = text.panels;
  const thisWeek = lessons.weeks.at(-1)?.lessons ?? 0;
  const weekStart = (week: string) => new Date(`${week}T00:00:00`).toLocaleDateString(text.dateLocale, { month: "short", day: "numeric" });
  return <section aria-labelledby="learning-heading">
    <h2 id="learning-heading" className="text-2xl font-black text-gray-900">{words.yourLearning}</h2>
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tile icon="⏱️" label={words.studyTime} value={words.minutesValue(minutes(studyTime.totalSeconds))} detail={words.goalMetOn(studyTime.daysGoalMet)} />
      <Tile icon="📚" label={words.lessonsCompleted} value={String(lessons.completed)} detail={words.thisWeek(thisWeek)} />
      <Tile icon="🃏" label={words.reviewDeck} value={String(srs.total)} detail={words.deckDetail(srs.mature, srs.dueTotal)} />
      <Tile icon="📒" label={words.mistakesToPractise} value={String(mistakes.open)} detail={words.cleared(mistakes.resolved)} />
    </div>
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
      <Panel icon="📈" title={words.minutesPerDay} summary={words.goalPerDay(studyTime.goalMinutes)} action={<CardLink to={lessonsHref}>{words.keepStudying}</CardLink>}>
        <BarChart title={words.minutesPerDay} unit={words.minuteUnit} goal={studyTime.goalMinutes} rows={studyTime.days.map(day => ({ label: shortDay(day.day, text.dateLocale), value: minutes(day.seconds) }))} />
      </Panel>
      <Panel icon="🗓️" title={words.lessonsPerWeek} summary={words.lessonsSoFar(thisWeek)} action={<CardLink to={lessonsHref}>{words.nextLesson}</CardLink>}>
        <BarChart title={words.lessonsPerWeek} unit={words.lessonUnit} rows={lessons.weeks.map(week => ({ label: words.weekOf(weekStart(week.week)), value: week.lessons }))} />
      </Panel>
    </div>
  </section>;
}

/** One result row: what it was, a score bar, the score and passed / not yet. */
function ResultRow({ title, detail, score, passed, marker }: { title: string; detail?: string; score: number; passed: boolean | null; marker?: number }) {
  return <li className="py-3">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0"><p className="truncate font-semibold text-gray-900">{title}</p>{detail && <p className="text-xs text-gray-500">{detail}</p>}</div>
      <div className="flex shrink-0 items-center gap-2"><span className="font-bold tabular-nums text-gray-900">{score}%</span>{passed !== null && <Status passed={passed} />}</div>
    </div>
    <div className="mt-2"><Meter value={score} label={`${title}: ${score}%`} marker={marker} /></div>
  </li>;
}

/** Unit assessments, mock exams and (Japanese) speaking tests. */
export function TestStats({ overview, course }: Props) {
  const { assessments, mockExams, speaking } = overview;
  const { lessonsHref, mockExamHref } = STATS_COURSES[course];
  const { text } = useStatisticsMessages();
  const words = text.panels;
  const passed = assessments.filter(item => item.isPassed).length;
  const bestMock = mockExams.reduce((best, result) => Math.max(best, result.percent), 0);
  return <section aria-labelledby="tests-heading">
    <h2 id="tests-heading" className="text-2xl font-black text-gray-900">{words.tests}</h2>
    <div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
      <Panel icon="🎓" title={words.unitAssessments} summary={assessments.length ? words.assessmentSummary(passed, assessments.length, ASSESSMENT_PASS_PERCENT) : undefined}>
        {assessments.length
          ? <ul className="divide-y divide-gray-100">{assessments.map(item => <ResultRow key={item.unitId} title={words.unitTitle(item.level, item.number, item.title)} detail={words.bestScore} score={item.bestScore} passed={item.isPassed} marker={ASSESSMENT_PASS_PERCENT} />)}</ul>
          : <Empty text={words.noAssessments} to={lessonsHref} cta={words.goToLessons} />}
      </Panel>
      <div className="grid gap-5">
        <Panel icon="📝" title={words.mockExams} summary={mockExams.length ? words.mockSummary(mockExams.length, bestMock) : undefined}>
          {mockExams.length
            ? <ul className="divide-y divide-gray-100">{mockExams.map(result => <ResultRow key={result.id} title={words.mockTitle(result.level)} detail={`${new Date(result.createdAt).toLocaleDateString(text.dateLocale)}${result.timedOut ? ` · ${words.timeRanOut}` : ""}`} score={result.percent} passed={result.passed} />)}</ul>
            : <Empty text={words.noMockExams} to={mockExamHref} cta={words.takeMockExam} />}
        </Panel>
        {course === "japanese" && <Panel icon="🎤" title={words.speakingTests}>
          {speaking.length
            ? <ul className="divide-y divide-gray-100">{speaking.map(item => <ResultRow key={item.level} title={words.speakingTitle(item.level)} detail={words.speakingDetail(item.attempts, item.tasksMet)} score={item.bestScore} passed={null} />)}</ul>
            : <Empty text={words.noSpeakingTests} to="/speaking/test" cta={words.seeSpeakingTest} />}
        </Panel>}
      </div>
    </div>
  </section>;
}

/** Kanji mastery (the Japanese course's): mastered, learning and not practised yet. */
function KanjiPanel({ kanji, words }: { kanji: NonNullable<Overview["kanji"]>; words: Words }) {
  const kanjiParts = [
    { label: words.kanjiParts.mastered, count: kanji.mastered, colour: "bg-emerald-600" },
    { label: words.kanjiParts.learning, count: kanji.learning, colour: "bg-emerald-300" },
    { label: words.kanjiParts.untested, count: kanji.untested, colour: "bg-gray-200" },
  ];
  return <Panel icon="漢" title={words.kanji} summary={words.kanjiSummary(kanji.mastered, kanji.total)} action={<CardLink to="/learn/kanji/practice">{words.kanjiPractice}</CardLink>}>
    <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={kanjiParts.map(part => `${part.label} ${part.count}`).join(", ")}>
      {kanjiParts.filter(part => part.count > 0).map(part => <div key={part.label} className={part.colour} style={{ width: `${percent(part.count, kanji.total || 1)}%` }} />)}
    </div>
    <ul className="mt-3 grid grid-cols-3 gap-2 text-sm">{kanjiParts.map(part => <li key={part.label}>
      <span className="flex items-center gap-1.5 text-xs text-gray-500"><span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${part.colour}`} />{part.label}</span>
      <span className="font-bold tabular-nums text-gray-900">{part.count}</span>
    </li>)}</ul>
  </Panel>;
}

/** Daily review, kanji (Japanese), mistakes and listening / speaking / reading / review practice. */
export function PracticeStats({ overview, course }: Props) {
  const { kanji, srs, mistakes, practice } = overview;
  const { reviewHref, listeningHref, mistakeSources } = STATS_COURSES[course];
  const words = useStatisticsMessages().text.panels;
  const remembered = srs.days.reduce((sum, day) => sum + day.remembered, 0), reviews = srs.days.reduce((sum, day) => sum + day.reviews, 0);
  const mistakeMax = Math.max(1, ...mistakeSources.map(source => mistakes.bySource[source]));
  return <section aria-labelledby="practice-heading">
    <h2 id="practice-heading" className="text-2xl font-black text-gray-900">{words.practice}</h2>
    <div className="mt-4 grid items-start gap-5 lg:grid-cols-2">
      <Panel icon="🃏" title={words.dailyReview} action={<CardLink to={reviewHref}>{words.openDailyReview}</CardLink>}>
        <div className="flex items-center gap-5">
          <Ring value={percent(remembered, reviews)} label={words.rememberedRing} />
          <div className="text-sm text-gray-600">
            <p className="font-semibold text-gray-900">{reviews ? words.reviewsRemembered(reviews, percent(remembered, reviews)) : words.noReviews}</p>
            <p className="mt-1">{words.cardsStudied(srs.learned, srs.total, srs.newCards)}</p>
            <p className="mt-1">{words.dueToday(srs.dueTotal)}</p>
          </div>
        </div>
      </Panel>
      {kanji && <KanjiPanel kanji={kanji} words={words} />}
      <Panel icon="📒" title={words.mistakesBySource} summary={words.mistakesSummary(mistakes.open, mistakes.resolved)} action={<CardLink to="/mistakes">{words.mistakeNotebook}</CardLink>}>
        <ul className="space-y-2.5">{mistakeSources.map(source => <li key={source} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-sm">
          <span className="text-gray-600">{words.mistakeSources[source]}</span>
          <span className="h-2 rounded-full bg-gray-100"><span className="block h-2 rounded-full bg-emerald-600" style={{ width: `${percent(mistakes.bySource[source], mistakeMax)}%` }} /></span>
          <span className="text-right font-semibold tabular-nums text-gray-900">{mistakes.bySource[source]}</span>
        </li>)}</ul>
      </Panel>
      <Panel icon="🎯" title={words.practiceSessions} summary={words.practiceSummary[course]}>
        {practice.length
          ? <ul className="divide-y divide-gray-100">{practice.map(item => {
            const kind = { label: words.practiceKinds[item.kind] ?? item.kind, icon: PRACTICE_ICONS[item.kind] ?? "•" };
            const right = percent(item.correct, item.answered);
            return <li key={item.kind} className="py-3">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-gray-900"><span aria-hidden="true">{kind.icon} </span>{kind.label} · {words.sessions(item.sessions)}</span>
                <span className="font-bold tabular-nums text-gray-900">{item.answered ? words.right(right) : "—"}</span>
              </div>
              <div className="mt-2"><Meter value={right} label={`${kind.label}: ${words.right(right)}`} /></div>
            </li>;
          })}</ul>
          : <Empty text={words.practiceEmpty[course]} to={listeningHref} cta={words.tryListening} />}
      </Panel>
    </div>
  </section>;
}
