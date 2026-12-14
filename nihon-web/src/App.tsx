import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
  useParams
} from "react-router-dom";

import ProtectedRoute
from "./components/ProtectedRoute";
import LearnerRoute from "./components/LearnerRoute";
import LoadingPage from "./components/LoadingPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PracticePage from "./pages/PracticePage";
import GuestPracticePage from "./pages/GuestPracticePage";
import StatisticsPage from "./pages/StatisticsPage";
import ReviewPage from "./pages/ReviewPage";
import EnglishArcadePage from "./pages/EnglishArcadePage";
import JapaneseHelloLessonPage from "./pages/JapaneseHelloLessonPage";
import ProfilePage from "./pages/ProfilePage";
import HiraganaLearningPage from "./pages/HiraganaLearningPage";
import { PageErrorBoundary } from "./components/PageErrorBoundary";
import ActivitySessionBoundary from "./components/ActivitySessionBoundary";
import SiteGate from "./components/SiteGate";
import XpToast from "./components/XpToast";
import StudyTimeTracker from "./components/StudyTimeTracker";

import { LanguageProvider } from "./context/LanguageProvider";
import { LanguageStyle } from "./components/theme/LanguageStyle";
import { KeptScenesProvider } from "./components/world3d/KeptScenesProvider";

const QuizzesPage = lazy(() => import("./pages/QuizzesPage"));
const KanjiPage = lazy(() => import("./pages/KanjiPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
// Development only: the island cast in every mood.
const CastGalleryPage = lazy(() => import("./pages/dev/CastGalleryPage"));
const KanjiPracticePage = lazy(() => import("./pages/KanjiPracticePage"));
const KanjiFlashcardsPage = lazy(() => import("./pages/KanjiFlashcardsPage"));
const StudyReferencePage = lazy(() => import("./pages/StudyReferencePage"));
const JapaneseN5LessonPage = lazy(() => import("./pages/JapaneseN5LessonPage"));
const EnglishLessonPage = lazy(() => import("./pages/EnglishLessonPage"));
const EnglishVocabularyPage = lazy(() => import("./pages/english/EnglishVocabularyPage"));
const EnglishGrammarPage = lazy(() => import("./pages/english/EnglishGrammarPage"));
const EnglishFlashcardsPage = lazy(() => import("./pages/english/EnglishFlashcardsPage"));
const EnglishReviewPage = lazy(() => import("./pages/english/EnglishReviewPage"));
const EnglishSkillPage = lazy(() => import("./pages/english/EnglishSkillPage"));
const EnglishReadingPage = lazy(() => import("./pages/english/EnglishReadingPage"));
const EnglishListenAnswerPage = lazy(() => import("./pages/english/EnglishListenAnswerPage"));
const EnglishGrammarSummaryPage = lazy(() => import("./pages/english/EnglishGrammarSummaryPage"));
const EnglishMockExamPage = lazy(() => import("./pages/english/EnglishMockExamPage"));
const LessonsPage = lazy(() => import("./pages/LessonsPage"));
const UnitAssessmentPage = lazy(() => import("./pages/UnitAssessmentPage"));
const UnitReviewPage = lazy(() => import("./pages/UnitReviewPage"));
const ReadingPage = lazy(() => import("./pages/ReadingPage"));
const JapaneseListenAnswerPage = lazy(() => import("./pages/JapaneseListenAnswerPage"));
const LevelPickerPage = lazy(() => import("./pages/LevelPickerPage"));
const GrammarSummaryPage = lazy(() => import("./pages/GrammarSummaryPage"));
const MockExamPage = lazy(() => import("./pages/MockExamPage"));
const MessagesPage = lazy(() => import("./pages/MessagesPage"));
const SupportPage = lazy(() => import("./pages/SupportPage"));
const AssistantPage = lazy(() => import("./pages/AssistantPage"));
const FriendsPage = lazy(() => import("./pages/FriendsPage"));
const PublicProfilePage = lazy(() => import("./pages/PublicProfilePage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage"));
const ParticleDropPage = lazy(() => import("./pages/ParticleDropPage"));
const KanaWildsPage = lazy(() => import("./pages/KanaWildsPage"));
const IslandErrandsPage = lazy(() => import("./pages/IslandErrandsPage"));
const VillagePage = lazy(() => import("./pages/VillagePage"));
const WildRoutePage = lazy(() => import("./pages/WildRoutePage"));
const IslandScenePage = lazy(() => import("./pages/IslandScenePage"));
const EnglishIslandPage = lazy(() => import("./pages/EnglishIslandPage"));
const EnglishMapPage = lazy(() => import("./pages/english/EnglishMapPage"));
const EnglishQuietPlacePage = lazy(() => import("./pages/english/EnglishQuietPlacePage"));
const EnglishTownPage = lazy(() => import("./pages/english/EnglishTownPage"));
const SailPage = lazy(() => import("./pages/SailPage"));
const KatakanaIslandPage = lazy(() => import("./pages/katakana/KatakanaIslandPage"));
const KatakanaLoanwordsPage = lazy(() => import("./pages/katakana/KatakanaLoanwordsPage"));
const WardrobePage = lazy(() => import("./pages/WardrobePage"));
const SrsDeckPage = lazy(() => import("./pages/SrsDeckPage"));
const SpeakingTestPage = lazy(() => import("./pages/SpeakingTestPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("./pages/VerifyEmailPage"));
const SkillPracticePage = lazy(() => import("./pages/SkillPracticePage"));
const SrsReviewPage = lazy(() => import("./pages/SrsReviewPage"));
const MistakesPage = lazy(() => import("./pages/MistakesPage"));
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));

// Signed-in learner pages; lazily loaded ones show a labelled placeholder while their code arrives.
const signedIn = (page: ReactNode) => <ProtectedRoute><LearnerRoute>{page}</LearnerRoute></ProtectedRoute>;
const signedInLazy = (label: string, page: ReactNode) => signedIn(<Suspense fallback={<LoadingPage label={label} />}>{page}</Suspense>);

// An invite link (/add/<username>) opens that learner's profile with the invitation shown.
function InviteRedirect() {
  const { username = "" } = useParams();
  return <Navigate to={`/u/${encodeURIComponent(username)}?invite=1`} replace />;
}

function App() {
  return (
    <LanguageProvider>
      <LanguageStyle />
      <KeptScenesProvider>
      <BrowserRouter>
        <StudyTimeTracker />
        <XpToast />
        <SiteGate><ActivitySessionBoundary><PageErrorBoundary><Routes>
          <Route path="/admin/*" element={<ProtectedRoute><Suspense fallback={<p role="status" className="mx-auto max-w-lg p-8">Loading admin…</p>}><AdminPage /></Suspense></ProtectedRoute>} />
          {/* The island map is the home page now; old links and bookmarks to /map still find it. */}
          <Route path="/map" element={<Navigate to="/" replace />} />
          <Route path="/dashboard" element={signedInLazy("Loading dashboard…", <DashboardPage />)} />
          {import.meta.env.DEV && <Route path="/dev/cast" element={<Suspense fallback={null}><CastGalleryPage /></Suspense>} />}
          <Route path="/learn/kanji" element={signedInLazy("Loading Kanji…", <KanjiPage />)} />
          <Route path="/learn/kanji/practice" element={signedInLazy("Loading practice…", <KanjiPracticePage />)} />
          <Route path="/learn/kanji/flashcards" element={signedInLazy("Loading flashcards…", <KanjiFlashcardsPage />)} />
          <Route path="/learn/kanji/:kanjiId" element={signedInLazy("Loading Kanji…", <KanjiPage />)} />
          <Route path="/quizzes" element={signedInLazy("Loading quizzes…", <QuizzesPage />)} />
          <Route path="/quizzes/:unitId" element={signedInLazy("Loading assessment…", <UnitAssessmentPage />)} />
          <Route path="/vocabulary" element={signedInLazy("Loading vocabulary…", <StudyReferencePage key="vocabulary" kind="vocabulary" />)} />
          <Route path="/messages" element={signedInLazy("Loading messages…", <MessagesPage />)} />
          <Route path="/messages/:conversationId" element={signedInLazy("Loading messages…", <MessagesPage />)} />
          <Route path="/support" element={signedInLazy("Loading Help & support…", <SupportPage />)} />
          <Route path="/support/:requestId" element={signedInLazy("Loading Help & support…", <SupportPage />)} />
          <Route path="/assistant" element={signedInLazy("Loading the study assistant…", <AssistantPage />)} />
          <Route path="/friends" element={signedInLazy("Loading friends…", <FriendsPage />)} />
          <Route path="/u/:username" element={signedInLazy("Loading profile…", <PublicProfilePage />)} />
          <Route path="/add/:username" element={signedIn(<InviteRedirect />)} />
          <Route path="/notifications" element={signedInLazy("Loading notifications…", <NotificationsPage />)} />
          <Route path="/achievements" element={signedInLazy("Loading achievements…", <AchievementsPage />)} />
          <Route path="/achievements/:section" element={signedInLazy("Loading achievements…", <AchievementsPage />)} />
          <Route path="/levels" element={signedInLazy("Loading levels…", <LevelPickerPage />)} />
          <Route path="/grammar/summary" element={signedInLazy("Loading grammar summary…", <GrammarSummaryPage />)} />
          <Route path="/mock-exam" element={signedInLazy("Loading mock exam…", <MockExamPage />)} />
          <Route path="/grammar" element={signedInLazy("Loading grammar…", <StudyReferencePage key="grammar" kind="grammar" />)} />
          <Route path="/review/hiragana" element={signedIn(<ReviewPage key="hiragana-review" script="hiragana" />)} />
          <Route path="/review/katakana" element={signedIn(<ReviewPage key="katakana-review" script="katakana" />)} />
          <Route path="/review" element={signedInLazy("Loading review…", <UnitReviewPage />)} />
          <Route path="/srs" element={signedInLazy("Loading your daily review…", <SrsReviewPage />)} />
          <Route path="/srs/deck" element={signedInLazy("Loading your deck…", <SrsDeckPage />)} />
          <Route path="/mistakes" element={signedInLazy("Loading your mistakes…", <MistakesPage />)} />
          <Route path="/reading" element={signedInLazy("Loading reading…", <ReadingPage />)} />
          <Route path="/listen-and-answer" element={signedInLazy("Loading listening…", <JapaneseListenAnswerPage />)} />
          <Route path="/listening" element={signedInLazy("Loading listening…", <SkillPracticePage key="listening" skill="listening" />)} />
          <Route path="/speaking/test" element={signedInLazy("Loading the speaking test…", <SpeakingTestPage />)} />
          <Route path="/speaking" element={signedInLazy("Loading speaking…", <SkillPracticePage key="speaking" skill="speaking" />)} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/privacy" element={<Suspense fallback={<p role="status" className="p-8">Loading…</p>}><PrivacyPage /></Suspense>} />
          <Route path="/forgot-password" element={<Suspense fallback={<p role="status" className="p-8">Loading…</p>}><ForgotPasswordPage /></Suspense>} />
          <Route path="/reset-password" element={<Suspense fallback={<p role="status" className="p-8">Loading…</p>}><ResetPasswordPage /></Suspense>} />
          <Route path="/verify-email" element={<Suspense fallback={<p role="status" className="p-8">Loading…</p>}><VerifyEmailPage /></Suspense>} />
          <Route path="/practice" element={signedIn(<PracticePage />)} />
          <Route path="/guest/practice" element={<GuestPracticePage />} />
          <Route path="/arcade" element={signedIn(<EnglishArcadePage />)} />
          <Route path="/games/particles" element={signedInLazy("Loading Particle Drop…", <ParticleDropPage />)} />
          <Route path="/games/kana-wilds" element={signedInLazy("Loading Kana Wilds…", <KanaWildsPage />)} />
          <Route path="/games/errands" element={signedInLazy("Loading Island Errands…", <IslandErrandsPage />)} />
          <Route path="/village" element={signedInLazy("Loading the village…", <VillagePage />)} />
          <Route path="/wilds/:routeId" element={signedInLazy("Loading the wild path…", <WildRoutePage />)} />
          <Route path="/islands/:islandId" element={signedInLazy("Loading the island…", <IslandScenePage />)} />
          <Route path="/sail/:to" element={signedInLazy("Setting sail…", <SailPage />)} />
          <Route path="/katakana" element={signedInLazy("Loading the Katakana island…", <KatakanaIslandPage />)} />
          <Route path="/katakana/loanwords" element={signedInLazy("Loading the loanword market…", <KatakanaLoanwordsPage />)} />
          <Route path="/english/map" element={signedInLazy("Loading map…", <EnglishMapPage />)} />
          <Route path="/english/abbey" element={signedInLazy("Loading the abbey…", <EnglishQuietPlacePage key="abbey" placeId="abbey" />)} />
          <Route path="/english/farmstead" element={signedInLazy("Loading the farmstead…", <EnglishQuietPlacePage key="farmstead" placeId="farmstead" />)} />
          <Route path="/english/harbour" element={signedInLazy("Loading the harbour…", <EnglishQuietPlacePage key="harbour" placeId="harbour" />)} />
          <Route path="/english/island" element={signedInLazy("Loading the village…", <EnglishIslandPage />)} />
          <Route path="/english/castle" element={signedInLazy("Loading the castle…", <EnglishTownPage key="castle" placeId="castle" />)} />
          <Route path="/english/market-square" element={signedInLazy("Loading the market square…", <EnglishTownPage key="market-square" placeId="market-square" />)} />
          <Route path="/english/vocabulary" element={signedInLazy("Loading vocabulary…", <EnglishVocabularyPage />)} />
          <Route path="/english/grammar" element={signedInLazy("Loading grammar…", <EnglishGrammarPage />)} />
          <Route path="/english/flashcards" element={signedInLazy("Loading your flashcards…", <EnglishFlashcardsPage />)} />
          <Route path="/english/review" element={signedInLazy("Loading review…", <EnglishReviewPage />)} />
          <Route path="/english/reading" element={signedInLazy("Loading reading…", <EnglishReadingPage />)} />
          <Route path="/english/listening" element={signedInLazy("Loading listening…", <EnglishSkillPage key="listening" skill="listening" />)} />
          <Route path="/english/listen-and-answer" element={signedInLazy("Loading listening…", <EnglishListenAnswerPage />)} />
          <Route path="/english/speaking" element={signedInLazy("Loading speaking…", <EnglishSkillPage key="speaking" skill="speaking" />)} />
          <Route path="/english/grammar/summary" element={signedInLazy("Loading grammar summary…", <EnglishGrammarSummaryPage />)} />
          <Route path="/english/mock-exam" element={signedInLazy("Loading the mock exam…", <EnglishMockExamPage />)} />
          <Route path="/traveller" element={signedInLazy("Loading the wardrobe…", <WardrobePage />)} />
          <Route path="/games/english" element={signedIn(<EnglishArcadePage />)} />
          <Route path="/statistics" element={signedIn(<StatisticsPage />)} />
          <Route path="/statistics/japanese" element={signedIn(<StatisticsPage />)} />
          <Route path="/statistics/japanese/:section" element={signedIn(<StatisticsPage />)} />
          <Route path="/statistics/english" element={signedIn(<StatisticsPage />)} />
          <Route path="/statistics/english/:section" element={signedIn(<StatisticsPage />)} />
          <Route path="/lessons" element={signedInLazy("Loading lessons…", <LessonsPage />)} />
          <Route path="/lessons/japanese/n5-unit-1-hello" element={signedIn(<JapaneseHelloLessonPage />)} />
          <Route path="/lessons/japanese/:lessonSlug" element={signedInLazy("Loading lesson…", <JapaneseN5LessonPage />)} />
          <Route path="/lessons/english/:lessonSlug" element={signedInLazy("Loading lesson…", <EnglishLessonPage />)} />
          <Route path="/profile" element={signedIn(<ProfilePage />)} />
          <Route path="/settings" element={signedInLazy("Loading settings…", <SettingsPage />)} />
          <Route path="/settings/:section" element={signedInLazy("Loading settings…", <SettingsPage />)} />
          <Route path="/learn/hiragana" element={signedIn(<HiraganaLearningPage />)} />
          <Route path="/learn/hiragana/:characterId" element={signedIn(<HiraganaLearningPage />)} />
          <Route path="/learn/katakana" element={signedIn(<HiraganaLearningPage key="katakana" script="katakana" />)} />
          <Route path="/learn/katakana/:characterId" element={signedIn(<HiraganaLearningPage key="katakana" script="katakana" />)} />
          <Route path="/" element={<LearnerRoute><HomePage /></LearnerRoute>} />
        </Routes></PageErrorBoundary></ActivitySessionBoundary></SiteGate>
      </BrowserRouter>
      </KeptScenesProvider>
    </LanguageProvider>
  );
}

export default App;
