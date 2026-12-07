import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { StudyMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const STUDY_MESSAGES: Readonly<Record<InterfaceLocale, StudyMessages>> = { en, vi };

/** The study tools' words in the interface language, with the locale (for `lang`). The parts shared with the Japanese
 *  course (the listening player, the reading questions) stay in English there. */
export function useStudyMessages() {
  const locale = useCourseInterfaceLocale();
  return { text: STUDY_MESSAGES[locale], locale };
}
