import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { StatisticsMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const STATISTICS_MESSAGES: Readonly<Record<InterfaceLocale, StatisticsMessages>> = { en, vi };

/** The statistics pages' words in the interface language (always English on the Japanese course), with the locale (for `lang`). */
export function useStatisticsMessages() {
  const locale = useCourseInterfaceLocale();
  return { text: STATISTICS_MESSAGES[locale], locale };
}
