import type { InterfaceLocale } from "../locale.ts";
import { useMessages } from "../locale.ts";
import { en } from "./en.ts";
import type { DashboardMessages } from "./en.ts";
import { vi } from "./vi.ts";

export const DASHBOARD_MESSAGES: Readonly<Record<InterfaceLocale, DashboardMessages>> = { en, vi };

/** The English dashboard's words in the learner's interface language. */
export const useDashboardMessages = () => useMessages(DASHBOARD_MESSAGES);
