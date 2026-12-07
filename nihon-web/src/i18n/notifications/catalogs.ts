import type { InterfaceLocale } from "../locale.ts";
import { useCourseInterfaceLocale } from "../useCourseInterfaceLocale.ts";
import { en } from "./en.ts";
import type { NotificationMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const NOTIFICATION_MESSAGES: Readonly<Record<InterfaceLocale, NotificationMessages>> = { en, vi };

/** Notifications in the interface language: the learner's choice on the English course, English on the others. */
export const useNotificationMessages = () => NOTIFICATION_MESSAGES[useCourseInterfaceLocale()];
