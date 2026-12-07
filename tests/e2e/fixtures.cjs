// Shared fixture data for the browser tests. The web app checks every API response against a schema
// (nihon-web/src/api), so a fixture must have every field the real API always sends; start from these and override
// only what a test is about.

/** GET /profile/me as the API sends it, for a level 1 learner with no progress. */
const profileFixture = overrides => ({
  username: 'mika', display_name: 'Mika', email: 'mika@example.com', email_verified_at: '2026-01-01T00:00:00Z', bio: '', avatar: null,
  learning_language: 'japanese', native_language: null, learning_goal: null, daily_goal: 10, profile_visibility: 'private', friend_requests: 'everyone',
  xp: 0, level: 1, rank: 'Beginner', lessons_completed: 0, current_streak: 0, longest_streak: 0, active_today: false, achievements_count: 0, achievements: [],
  xpProgress: { currentLevelXp: 0, nextLevelXp: 100, progressXp: 0, progressPercent: 0 },
  sign_in: { password: true, google: null },
  ...overrides,
});

/** GET /srs/summary as the API sends it: an empty deck. */
const srsSummaryFixture = overrides => ({
  total: 0, newCards: 0, dueNow: 0, dueToday: 0, learned: 0, mature: 0, reviewedToday: 0, dueSoon: 0, suspended: 0, newToday: 0, dueTotal: 0,
  ...overrides,
});

/** The mistake counts the API sends with the notebook and the overview: none at all. */
const mistakeCountsFixture = () => ({
  open: 0, resolved: 0, bySource: { lesson: 0, review: 0, assessment: 0, mock_exam: 0, kana: 0, kanji: 0 },
});

/** GET /mistakes as the API sends it: an empty notebook. */
const mistakeNotebookFixture = overrides => ({ mistakes: [], counts: mistakeCountsFixture(), correctInARowToResolve: 3, ...overrides });

/** GET /statistics as the API sends it: no Kana answered yet. */
const statisticsFixture = overrides => {
  const noAnswers = { totalCorrect: 0, totalWrong: 0, totalAnswers: 0, accuracy: 0, characters: [] };
  return { totalCorrect: 0, totalWrong: 0, totalAnswers: 0, accuracy: 0, hiragana: noAnswers, katakana: noAnswers, english: null, ...overrides };
};

/** GET /statistics/overview as the API sends it: nothing studied yet. */
const statisticsOverviewFixture = overrides => ({
  studyTime: { days: [], goalMinutes: 10, totalSeconds: 0, daysGoalMet: 0 },
  lessons: { completed: 0, weeks: [] },
  assessments: [],
  kanji: { total: 0, mastered: 0, learning: 0, untested: 0 },
  srs: { ...srsSummaryFixture(), days: [] },
  mistakes: mistakeCountsFixture(),
  mockExams: [],
  practice: [],
  speaking: [],
  ...overrides,
});

module.exports = { profileFixture, srsSummaryFixture, mistakeNotebookFixture, statisticsFixture, statisticsOverviewFixture };
