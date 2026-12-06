import { lazy, Suspense } from "react";
import GuestLandingPage from "./GuestLandingPage";
import LoadingPage from "../components/LoadingPage";
import { useLanguage } from "../context/LanguageContext";
import { hasSession } from "../lib/authStorage";

// Each language's learner is at home on its own map: the Japanese on the island map (the dashboard is a step off it,
// at /dashboard), the English on the English map.
const IslandMapPage = lazy(() => import("./IslandMapPage"));
const EnglishMapPage = lazy(() => import("./english/EnglishMapPage"));

export default function HomePage() {
  return hasSession() ? <LearnerHome /> : <GuestLandingPage />;
}

function LearnerHome() {
  const { language } = useLanguage();
  const isEnglish = language === "english";
  return <Suspense fallback={<LoadingPage label="Loading map…" />}>
    {isEnglish ? <EnglishMapPage /> : <IslandMapPage />}
  </Suspense>;
}
