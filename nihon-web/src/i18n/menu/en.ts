import type { ThemePreference } from "../../lib/theme.ts";
import { selectPlural } from "../plural.ts";

// The site menu's words in English: the top bar, the side menu, the account box, the notification bell and the Back
// button. This catalog defines the shape every other locale's must match.

const count = (amount: number, one: string, other: string) => `${amount} ${selectPlural("en", amount, { one, other })}`;

export const en = {
  back: "← Back",
  pageNavigation: "Page navigation",
  toggleSidebar: "Toggle navigation sidebar",
  closeSidebar: "Close navigation",
  signIn: "Sign In",
  logOut: "Logout",
  logOutLong: "Log out",
  interfaceLanguage: "Interface language",
  learner: "Learner",

  header: {
    friends: "Friends", messages: "Messages", assistant: "Study assistant", statistics: "Statistics",
    friendRequests: "friend requests", unread: "unread",
    withCount: (label: string, amount: number, what: string) => `${label}, ${amount} ${what}`,
  },

  account: {
    open: "Open account details",
    signedIn: "Signed-in learner",
    /** Split around the username, which is shown in bold between them. */
    usernameHint: { before: "Friends add you with your username ", after: "; your display name can be anything." },
    profile: "Profile", settings: "Settings", achievements: "🏆 Achievements",
    friends: (newRequests: number) => newRequests ? `Friends · ${newRequests} new` : "Friends",
  },

  sidebar: {
    navigation: "Navigation", home: "Home", dashboard: "Dashboard", village: "Village square", achievements: "Achievements",
    sections: { learn: "Learn", practice: "Practice", games: "🎮 Games", community: "Community" },
    level: "Level", changeLevel: "· Change",
    lessons: "Lessons", vocabulary: "Vocabulary", grammar: "Grammar", grammarSummary: "Grammar summary",
    flashcards: "Flashcards", listening: "Listening", speaking: "Speaking", reading: "Reading", review: "Review",
    mockExam: "Mock exam", mistakes: "Mistake notebook", arcade: "English Arcade", support: "Help & support", unread: " unread",
  },

  courses: {
    title: "Learning language",
    current: (name: string) => `Learning language: ${name}. Change`,
    soon: "Soon",
    names: { japanese: "Japanese", english: "English", korean: "Korean", spanish: "Spanish", french: "French", chinese: "Chinese" } as Readonly<Record<string, string>>,
  },

  theme: {
    names: { system: "System", light: "Light", dark: "Dark" } satisfies Record<ThemePreference, string>,
    current: (name: string) => `Theme: ${name}`,
    showing: (isDark: boolean): string => isDark ? " (dark)" : " (light)",
    switchTo: (name: string) => `. Switch to ${name}`,
  },

  notifications: {
    title: "Notifications",
    button: (newCount: number) => newCount ? `Notifications, ${newCount} new` : "Notifications",
    seeAll: "See all",
    loadFailed: "Could not load notifications.",
    answerFailed: "That didn't work. Please try again.",
    friendRequests: "Friend requests",
    requestsWaiting: (amount: number) => `${count(amount, "friend request", "friend requests")} waiting`,
    accept: "Accept", decline: "Decline",
    acceptFrom: (username: string) => `Accept friend request from ${username}`,
    declineFrom: (username: string) => `Decline friend request from ${username}`,
    seeAllFriends: "See all on Friends →",
    unreadConversations: (amount: number) => count(amount, "conversation with unread messages", "conversations with unread messages"),
    unreadSupport: (amount: number) => count(amount, "unread reply from support", "unread replies from support"),
    recent: "Recent notifications",
    loading: "Loading…",
    caughtUp: "You're all caught up.",
    isNew: "New",
  },
};

export type MenuMessages = typeof en;
