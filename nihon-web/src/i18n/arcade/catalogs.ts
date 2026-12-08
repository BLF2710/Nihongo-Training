import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { ArcadeMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const ARCADE_MESSAGES: Readonly<Record<InterfaceLocale, ArcadeMessages>> = { en, vi };

/** The English Arcade's words in the interface language, with the locale (for `lang`). */
export function useArcadeMessages() {
  const locale = useCourseInterfaceLocale();
  return { text: ARCADE_MESSAGES[locale], locale };
}
