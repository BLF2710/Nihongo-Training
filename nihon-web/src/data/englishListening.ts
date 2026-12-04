import scripts from "../../../shared/course/english/listening.json";
import type { PracticeListening } from "../../../shared/course/english/schema.ts";

// The listening practice scripts, written by scripts/import-english-course.ts, which validates each against
// shared/course/english/schema.ts before writing them. Read only by the Listen & answer page.
export const ENGLISH_PRACTICE_LISTENING = scripts as unknown as readonly PracticeListening[];
