import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { AssistantMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const ASSISTANT_MESSAGES: Readonly<Record<InterfaceLocale, AssistantMessages>> = { en, vi };

/** The study assistant page's words in the interface language, with the locale (for `lang`). */
export function useAssistantMessages() {
  const locale = useCourseInterfaceLocale();
  return { text: ASSISTANT_MESSAGES[locale], locale };
}
