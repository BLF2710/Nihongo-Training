import type { InterfaceLocale } from "../locale.ts";
import { DEFAULT_INTERFACE_LOCALE } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { LessonMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const LESSON_MESSAGES: Readonly<Record<InterfaceLocale, LessonMessages>> = { en, vi };

/** An English lesson's words in the interface language, with the locale (for `lang`) and the other locale's words,
 *  which the lesson shows beside its headings. */
export function useLessonMessages() {
  const locale = useCourseInterfaceLocale();
  const otherLocale: InterfaceLocale = locale === DEFAULT_INTERFACE_LOCALE ? "vi" : DEFAULT_INTERFACE_LOCALE;
  return { text: LESSON_MESSAGES[locale], locale, other: LESSON_MESSAGES[otherLocale], otherLocale };
}
