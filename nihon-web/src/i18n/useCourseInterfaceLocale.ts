import { useLanguage } from "../context/LanguageContext";
import { DEFAULT_INTERFACE_LOCALE, useInterfaceLocale } from "./locale.ts";
import type { InterfaceLocale } from "./locale.ts";

/** The course whose learners can choose the interface language; the others stay in English for now. */
const COURSE_WITH_INTERFACE_CHOICE = "english";

/** The interface language for the course being studied: the learner's choice on the English course, else English. */
export function useCourseInterfaceLocale(): InterfaceLocale {
  const { language } = useLanguage();
  const chosen = useInterfaceLocale();
  return language === COURSE_WITH_INTERFACE_CHOICE ? chosen : DEFAULT_INTERFACE_LOCALE;
}

/** Whether the learner can choose the interface language on the course being studied. */
export function useCanChooseInterfaceLocale(): boolean {
  return useLanguage().language === COURSE_WITH_INTERFACE_CHOICE;
}
