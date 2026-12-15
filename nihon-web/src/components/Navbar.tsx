import BackButton from "./BackButton";
import type { BackTarget } from "./BackButton";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { clearSession, getToken, getUserEmail, getUserName, isAdmin } from "../lib/authStorage";
import { useUserHandle } from "../lib/userHandle";
import { useUserAvatar } from "../lib/userAvatar";
import { avatarUrl } from "../lib/avatar";
import NotificationBell from "./NotificationBell";
import LiveNotifications from "./LiveNotifications";
import { useCourseLevel, useEnglishCourseLevel } from "../lib/courseLevel";
import { useInboxSummary } from "../lib/inbox";
import { syncTimeZone } from "../lib/timeZone";
import { ThemeButton } from "./ThemeToggle";
import LanguageMenu from "./LanguageMenu";
import { IslandStrip } from "./islandMap/IslandStrip";
import type { IslandId } from "../lib/islandMap";
import { useMenuMessages } from "../i18n/menu/catalogs";
import { useCanChooseInterfaceLocale, useCourseInterfaceLocale } from "../i18n/useCourseInterfaceLocale";
import { InterfaceLocaleSwitch } from "./InterfaceLocaleSwitch";

// Pages that are a starting point, so they show no Back bar: the home page (the island map), the Katakana island (a stop
// on the sea, like a side's map), and the dashboard, village square and profile, which the menu always links to.
const PATHS_WITHOUT_BACK_BUTTON = ["/", "/katakana", "/dashboard", "/village", "/profile"];
/** Walking scenes (a wild path, an island) have their own ways out on foot, and need the room; a voyage across the sea
 *  goes on by itself. */
const WALKING_PATH_PREFIXES = ["/wilds/", "/islands/", "/sail/"];
/** The English map's places, walked like the Japanese village: each has a lane or gate back to the map. */
const ENGLISH_WALKING_PATHS = ["/english/island", "/english/castle", "/english/market-square", "/english/abbey", "/english/farmstead", "/english/harbour"];
const hasBackButton = (pathname: string) => !PATHS_WITHOUT_BACK_BUTTON.includes(pathname) && !ENGLISH_WALKING_PATHS.includes(pathname)
  && !WALKING_PATH_PREFIXES.some(prefix => pathname.startsWith(prefix));

/** `back` names the page's parent, where Back leads when there is no previous page to return to. `island` shows that
 *  island's strip on a page that has none of its own, such as the start screen before a practice session. `banner` is
 *  shown there instead, in either language, by a place that is on neither side's map (the Katakana island). */
export default function Navbar({ back, island, banner }: { back?: BackTarget; island?: IslandId; banner?: ReactNode } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, supportedLanguages } = useLanguage();
  const text = useMenuMessages();
  const locale = useCourseInterfaceLocale();
  const canChooseLocale = useCanChooseInterfaceLocale();
  const courseLevel = useCourseLevel();
  const englishLevel = useEnglishCourseLevel();
  const currentLanguage = supportedLanguages.find(item => item.id === language);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState({ learn: true, practice: true, games: true, community: true });
  const inbox = useInboxSummary();
  useEffect(() => { syncTimeZone(); }, []);
  const handle = useUserHandle();
  const avatar = useUserAvatar();
  const token = getToken();
  const userName = getUserName() || text.learner;
  const userEmail = getUserEmail() || "";

  const go = (path: string) => { navigate(path); setSidebarOpen(false); };
  const logout = () => { clearSession(); go("/"); };
  const active = (isActive: boolean) => isActive
    ? "bg-indigo-50 text-indigo-700 font-bold"
    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900";
  const toggleSection = (section: keyof typeof sectionsOpen) => {
    setSectionsOpen((open) => ({ ...open, [section]: !open[section] }));
  };
  // A header shortcut: icon only (with a tooltip) until there is room for its label; a red count when something waits.
  const headerLink = (path: string, icon: string, label: string, isActive: boolean, count = 0, countLabel = "") => (
    <button onClick={() => go(path)} title={label} aria-label={count ? text.header.withCount(label, count, countLabel) : label} aria-current={isActive ? "page" : undefined}
      className={`relative rounded-lg px-2 py-2 text-sm font-semibold transition cursor-pointer sm:px-3 ${active(isActive)}`}>
      <span aria-hidden="true">{icon}</span><span aria-hidden="true" className="hidden xl:inline"> {label}</span>
      {count > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[11px] font-bold leading-5 text-white">{count > 9 ? "9+" : count}</span>}
    </button>
  );
  const navItem = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition cursor-pointer";
  const link = (path: string, icon: string, label: string, isActive: boolean) => (
    <button onClick={() => go(path)} className={`${navItem} ${active(isActive)}`}><span>{icon}</span> {label}</button>
  );
  const sectionButton = (label: string, section: keyof typeof sectionsOpen) => (
    <button onClick={() => toggleSection(section)} className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold tracking-wider uppercase text-gray-400 hover:text-gray-700 transition cursor-pointer" aria-expanded={sectionsOpen[section]}>
      {label}<span className="text-base leading-none">{sectionsOpen[section] ? "−" : "+"}</span>
    </button>
  );

  return (
    <>
      <header lang={locale} className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3">
            {token && <button onClick={() => setSidebarOpen((open) => !open)} className="relative w-10 h-10 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 transition cursor-pointer" aria-label={text.toggleSidebar} aria-expanded={sidebarOpen}>☰</button>}
            <button onClick={() => go("/")} className="flex items-center gap-2 sm:gap-2.5 text-lg sm:text-2xl font-black text-gray-900 tracking-tight cursor-pointer">
              <span className="w-9 h-9 bg-linear-to-br from-indigo-600 to-emerald-500 rounded-xl flex items-center justify-center text-white text-lg shadow-sm">🌐</span>
              <span className="max-[420px]:sr-only">Ling<span className="text-emerald-600">ora</span></span>
            </button>
            {token && !isAdmin() && <LanguageMenu onChange={() => go("/")} />}
          </div>

          <div className="flex items-center gap-1 sm:gap-2 xl:gap-3">
            <span className="hidden sm:inline-flex"><ThemeButton /></span>
            {token && !isAdmin() && <NotificationBell inbox={inbox} />}
            {token && <>
              {headerLink("/friends", "👥", text.header.friends, location.pathname.startsWith("/friends") || location.pathname.startsWith("/u/"), inbox?.friendRequests ?? 0, text.header.friendRequests)}
              {headerLink("/messages", "✉️", text.header.messages, location.pathname.startsWith("/messages"), inbox?.total ?? 0, text.header.unread)}
              {headerLink("/assistant", "🤖", text.header.assistant, location.pathname.startsWith("/assistant"))}
              {headerLink(language === "english" ? "/statistics/english" : "/statistics/japanese", "📊", text.header.statistics, location.pathname.startsWith("/statistics"))}
            </>}
            {token ? <>
              <button onClick={() => setProfileOpen((open) => !open)} className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition cursor-pointer" aria-label={text.account.open} aria-expanded={profileOpen}>
                {avatar ? <img src={avatarUrl(avatar)} alt="" width={28} height={28} className="w-7 h-7 rounded-full object-cover" /> : <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">{userName.charAt(0).toUpperCase()}</span>}
                <span className="text-sm font-semibold text-gray-700 max-w-28 truncate">{userName}</span>
              </button>
              <button onClick={logout} className="hidden sm:inline-flex bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-red-600 border border-gray-200 px-2.5 sm:px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer">{text.logOut}</button>
            </> : <button onClick={() => go("/login")} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-xs transition cursor-pointer">{text.signIn}</button>}
          </div>
        </div>
      </header>
      {token && !isAdmin() && (banner ?? (language === "japanese" && <IslandStrip island={island} />))}

      {token && profileOpen && <div lang={locale} className="fixed top-16 right-4 sm:right-6 z-50 w-72 bg-white border border-gray-200 rounded-2xl shadow-xl p-4">
        <div className="flex items-center gap-3">
          {avatar ? <img src={avatarUrl(avatar)} alt="" width={48} height={48} className="w-12 h-12 shrink-0 rounded-full object-cover" /> : <span className="w-12 h-12 rounded-full bg-linear-to-br from-emerald-500 to-indigo-600 text-white flex items-center justify-center text-lg font-black">{userName.charAt(0).toUpperCase()}</span>}
          <div className="min-w-0"><p className="font-bold text-gray-900 truncate">{userName}</p>{handle && <p className="text-sm text-gray-600 truncate">@{handle}</p>}<p className="text-xs text-gray-500 truncate">{userEmail || text.account.signedIn}</p></div>
        </div>
        {handle && <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">{text.account.usernameHint.before}<b className="text-gray-900">@{handle}</b>{text.account.usernameHint.after}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2"><button onClick={() => go("/profile")} className="rounded-lg bg-emerald-600 py-2 text-sm font-bold text-white">{text.account.profile}</button><button onClick={() => go("/settings/profile")} className="rounded-lg border border-gray-200 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50">{text.account.settings}</button></div>
        <div className="mt-2 grid grid-cols-2 gap-2"><button onClick={() => go("/achievements")} className="rounded-lg border border-gray-200 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50">{text.account.achievements}</button><button onClick={() => go("/friends")} className="rounded-lg border border-gray-200 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50">{text.account.friends(inbox?.friendRequests ?? 0)}</button></div>
      </div>}

      {token && !isAdmin() && <LiveNotifications />}
      {sidebarOpen && <button className="fixed inset-0 bg-black/25 z-30 cursor-default" onClick={() => setSidebarOpen(false)} aria-label={text.closeSidebar} />}
      {token && <aside lang={locale} className={`fixed top-18 left-0 bottom-0 z-40 w-72 bg-white border-r border-gray-200 shadow-xl transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="h-full overflow-y-auto p-4 flex flex-col">
          <div className="mb-5"><p className="px-3 text-[11px] font-bold tracking-wider uppercase text-gray-400">{text.sidebar.navigation}</p>
            <button onClick={() => go("/")} className={`mt-2 w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm transition cursor-pointer ${active(location.pathname === "/")}`}>{language === "japanese" ? <><span aria-hidden="true">🏝</span> Island map</> : <><span>⌂</span> {text.sidebar.home}</>}</button>
            {(language === "japanese" || language === "english") && <button onClick={() => go("/dashboard")} className={`mt-1 w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm transition cursor-pointer ${active(location.pathname === "/dashboard")}`}><span>⌂</span> {text.sidebar.dashboard}</button>}
            <button onClick={() => go("/village")} className={`mt-1 w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm transition cursor-pointer ${active(location.pathname === "/village")}`}><span aria-hidden="true">🏮</span> {text.sidebar.village}</button>
            <button onClick={() => go("/achievements")} className={`mt-1 w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm transition cursor-pointer ${active(location.pathname.startsWith("/achievements"))}`}><span aria-hidden="true">🏆</span> {text.sidebar.achievements}</button>
            {currentLanguage && <div className="mt-3 flex items-center justify-between gap-2 px-3"><p className="text-sm font-bold text-gray-800"><span aria-hidden="true">{currentLanguage.flag} </span>{text.courses.names[currentLanguage.id] ?? currentLanguage.name}</p>{canChooseLocale && <InterfaceLocaleSwitch label={text.interfaceLanguage} />}</div>}
          </div>
          {language === "japanese" ? <>
            <div className="mb-4">{sectionButton(text.sidebar.sections.learn, "learn")}{sectionsOpen.learn && <div className="mt-1 space-y-1">
              <button onClick={() => go("/levels")} className={`${navItem} ${active(location.pathname === "/levels")}`}><span lang="ja">道</span> {text.sidebar.level} <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">{courseLevel} {text.sidebar.changeLevel}</span></button>
              {link("/lessons", "📖", text.sidebar.lessons, location.pathname.startsWith("/lessons"))}
              {link("/vocabulary", "🧠", text.sidebar.vocabulary, location.pathname.startsWith("/vocabulary"))}
              {link("/grammar", "✍️", text.sidebar.grammar, location.pathname.startsWith("/grammar"))}
              {link("/learn/hiragana", "あ", "Kana", location.pathname.startsWith("/learn/hiragana") || location.pathname.startsWith("/learn/katakana"))}
              {link("/learn/kanji", "漢", "Kanji", location.pathname.startsWith("/learn/kanji"))}
            </div>}</div>
            <div>{sectionButton(text.sidebar.sections.practice, "practice")}{sectionsOpen.practice && <div className="mt-1 space-y-1">
              <div>{sectionButton(text.sidebar.sections.games, "games")}{sectionsOpen.games && <div className="ml-3 mt-1 space-y-1 border-l border-gray-100 pl-2">
                {link("/practice?type=hiragana", "あ", "Hiragana Speed Quiz", location.pathname === "/practice")}
                {link("/practice?type=katakana", "ア", "Katakana Speed Quiz", location.pathname === "/practice")}
                {link("/games/particles", "は", "Particle Drop", location.pathname === "/games/particles")}
                {link("/games/errands", "🏮", "Island Errands", location.pathname === "/games/errands")}
              </div>}</div>
              {link("/quizzes", "📝", "Quizzes", location.pathname.startsWith("/quizzes"))}
              {link("/listening", "🎧", text.sidebar.listening, location.pathname.startsWith("/listening"))}
              {link("/speaking", "🎤", text.sidebar.speaking, location.pathname.startsWith("/speaking"))}
              {link("/reading", "📄", text.sidebar.reading, location.pathname.startsWith("/reading"))}
              {link("/review", "🔄", text.sidebar.review, location.pathname === "/review")}
              {link("/srs", "🗂️", "Daily review", location.pathname === "/srs")}
              {link("/mistakes", "📒", text.sidebar.mistakes, location.pathname === "/mistakes")}
            </div>}</div>
          </> : <>
            <div className="mb-4">{sectionButton(text.sidebar.sections.learn, "learn")}{sectionsOpen.learn && <div className="mt-1 space-y-1">
              <button onClick={() => go("/levels")} className={`${navItem} ${active(location.pathname === "/levels")}`}><span aria-hidden="true">🏰</span> {text.sidebar.level} <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">{englishLevel} {text.sidebar.changeLevel}</span></button>
              {link("/lessons", "📖", text.sidebar.lessons, location.pathname.startsWith("/lessons"))}
              {link("/english/vocabulary", "🧠", text.sidebar.vocabulary, location.pathname === "/english/vocabulary")}
              {link("/english/grammar", "✍️", text.sidebar.grammar, location.pathname === "/english/grammar")}
              {link("/english/grammar/summary", "🧾", text.sidebar.grammarSummary, location.pathname === "/english/grammar/summary")}
            </div>}</div>
            <div>{sectionButton(text.sidebar.sections.practice, "practice")}{sectionsOpen.practice && <div className="mt-1 space-y-1">
              {link("/english/flashcards", "🗂️", text.sidebar.flashcards, location.pathname === "/english/flashcards")}
              {link("/english/listening", "🎧", text.sidebar.listening, location.pathname === "/english/listening")}
              {link("/english/speaking", "🎤", text.sidebar.speaking, location.pathname === "/english/speaking")}
              {link("/english/reading", "📄", text.sidebar.reading, location.pathname === "/english/reading")}
              {link("/english/review", "🔄", text.sidebar.review, location.pathname === "/english/review")}
              {link("/english/mock-exam", "📝", text.sidebar.mockExam, location.pathname === "/english/mock-exam")}
              {link("/mistakes", "📒", text.sidebar.mistakes, location.pathname === "/mistakes")}
              {link("/arcade", "🧩", text.sidebar.arcade, location.pathname.startsWith("/arcade"))}
            </div>}</div>
          </>}
          <div className="mt-4">{sectionButton(text.sidebar.sections.community, "community")}{sectionsOpen.community && <div className="mt-1 space-y-1">
            {[["/support", "🛟", text.sidebar.support, inbox?.support ?? 0]].map(([path, icon, label, unread]) =>
              <button key={path as string} onClick={() => go(path as string)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition cursor-pointer ${active(location.pathname.startsWith(path as string))}`}>
                <span>{icon}</span> {label}{(unread as number) > 0 && <span className="ml-auto rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">{unread}<span className="sr-only">{text.sidebar.unread}</span></span>}
              </button>)}
          </div>}</div>
          <button onClick={logout} className="mt-6 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-left text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-red-600 transition cursor-pointer sm:hidden">{text.logOutLong}</button>
        </div>
      </aside>}
      {hasBackButton(location.pathname) && <nav lang={locale} aria-label={text.pageNavigation} className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8"><BackButton target={back} className="inline-flex min-h-10 items-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-emerald-600" /></nav>}
    </>
  );
}
