import { UNITS } from "../data/units";
import { listAssessmentProgress } from "../repositories/assessment.repository";
import { listKanjiProgress } from "../repositories/kanji.repository";
import * as learnerStatistics from "../repositories/learner-statistics.repository";
import { countMistakes } from "../repositories/mistake.repository";
import { listMockResultsAt } from "../repositories/mock-exam-result.repository";
import { listDailyReviews } from "../repositories/srs.repository";
import type { SrsCourse as Course } from "../repositories/srs.repository";
import { getDailyGoalMinutes, listDailySeconds } from "../repositories/study-time.repository";
import { characterProgress } from "./character-progress";
import { catalog } from "./kanji.service";
import { getSummary as getSrsSummary } from "./srs.service";
import { courseLevelOf } from "../learning/courseLevel";
import { ENGLISH_LEVEL_IDS } from "../learning/englishStages";

const STUDY_DAYS = 14;
const LESSON_WEEKS = 8;
const RECENT_MOCK_EXAMS = 10;
const SECONDS_PER_MINUTE = 60;
/** Each course's mock exams, by the level they were taken at. */
const MOCK_EXAM_LEVELS: Record<Course, readonly string[]> = { japanese: ["N5", "N4", "N3", "N2", "N1"], english: ENGLISH_LEVEL_IDS.map(id => id.toUpperCase()) };


/** Unit ids start with their course: `japanese-…` or `english-…`. */
const isUnitOf = (course: Course, unitId: string) => unitId.startsWith(`${course}-`);

async function getAssessmentResults(userId: number, course: Course) {
  const progress = new Map((await listAssessmentProgress(userId)).map(row => [row.assessment_id, row]));
  return UNITS.filter(unit => isUnitOf(course, unit.id) && unit.assessmentId && progress.has(unit.assessmentId)).map(unit => {
    const row = progress.get(unit.assessmentId ?? "");
    return { unitId: unit.id, level: courseLevelOf(unit.id), number: unit.number, title: unit.title, bestScore: Number(row?.best_score ?? 0), isPassed: Boolean(row?.passed_at) };
  });
}

async function getKanjiMastery(userId: number) {
  const statuses = (await listKanjiProgress(userId)).map(row => characterProgress(row.correct_count, row.wrong_count).status);
  const mastered = statuses.filter(status => status === "mastered").length;
  const learning = statuses.filter(status => status === "learning").length;
  return { total: catalog.kanji.length, mastered, learning, untested: catalog.kanji.length - mastered - learning };
}

/** The English course's listening, speaking and review rounds, per kind and level. */
export async function getEnglishPractice(userId: number) {
  return { sessions: await learnerStatistics.summarizeEnglishPractice(userId) };
}

/** Everything the statistics page shows for one course beyond Kana and the arcade: study time (shared by both courses),
 *  and the course's lessons, unit tests, Kanji (Japanese only), reviews, mistakes, mock exams and practice. */
export async function getLearningOverview(userId: number, course: Course) {
  const isJapanese = course === "japanese";
  const [studyDays, goalMinutes, lessonWeeks, lessonsCompleted, assessments, kanji, srs, srsDays, mistakes, mockExams, practice, speaking] = await Promise.all([
    listDailySeconds(userId, STUDY_DAYS), getDailyGoalMinutes(userId), learnerStatistics.listWeeklyLessons(userId, LESSON_WEEKS, course),
    learnerStatistics.countCompletedLessons(userId, course), getAssessmentResults(userId, course), isJapanese ? getKanjiMastery(userId) : null,
    getSrsSummary(userId, course), listDailyReviews(userId, STUDY_DAYS, course), countMistakes(userId, course),
    listMockResultsAt(userId, MOCK_EXAM_LEVELS[course], RECENT_MOCK_EXAMS), learnerStatistics.summarizePracticeSessions(userId, course),
    // The speaking tests are the Japanese course's; English speaking is practice, counted with the rest.
    isJapanese ? learnerStatistics.summarizeSpeakingByLevel(userId) : [],
  ]);
  return {
    studyTime: { days: studyDays, goalMinutes, totalSeconds: studyDays.reduce((sum, day) => sum + day.seconds, 0), daysGoalMet: studyDays.filter(day => day.seconds >= goalMinutes * SECONDS_PER_MINUTE).length },
    lessons: { completed: lessonsCompleted, weeks: lessonWeeks },
    assessments, kanji, srs: { ...srs, days: srsDays }, mistakes, mockExams, practice, speaking,
  };
}
