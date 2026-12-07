import { useSyncExternalStore } from "react";
import { useCourseInterfaceLocale } from "../i18n/useCourseInterfaceLocale";

// Which language the English course explains its grammar in. Until the learner uses the grammar's own switch, it
// follows the interface language: English, or Vietnamese with the Vietnamese interface. A choice made with the switch
// is kept in this browser and wins.
export type ExplanationLanguage = "english" | "vietnamese";

const KEY = "english_explanation_language";
const DEFAULT_LANGUAGE: ExplanationLanguage = "english";
const listeners = new Set<() => void>();

function getChosenLanguage(): ExplanationLanguage | null {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "vietnamese" || saved === "english" ? saved : null;
  } catch { return null; }
}

export function setExplanationLanguage(language: ExplanationLanguage) {
  try { localStorage.setItem(KEY, language); } catch { /* The choice then lasts only until the page is reloaded. */ }
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useExplanationLanguage(): ExplanationLanguage {
  const chosen = useSyncExternalStore(subscribe, getChosenLanguage, () => null);
  const locale = useCourseInterfaceLocale();
  return chosen ?? (locale === "vi" ? "vietnamese" : DEFAULT_LANGUAGE);
}
