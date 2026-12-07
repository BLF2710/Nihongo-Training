import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { MenuMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const MENU_MESSAGES: Readonly<Record<InterfaceLocale, MenuMessages>> = { en, vi };

/** The site menu's words: in the chosen interface language on the English course, in English on the others. */
export const useMenuMessages = () => MENU_MESSAGES[useCourseInterfaceLocale()];
