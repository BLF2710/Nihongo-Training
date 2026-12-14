import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { SocialMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const SOCIAL_MESSAGES: Readonly<Record<InterfaceLocale, SocialMessages>> = { en, vi };

/** Friends and Messages' words in the interface language (always English on the Japanese course), with the locale. */
export function useSocialMessages() {
  const locale = useCourseInterfaceLocale();
  return { text: SOCIAL_MESSAGES[locale], locale };
}
