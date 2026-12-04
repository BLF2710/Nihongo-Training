import readings from "../../../shared/course/english/readings.json";
import type { PracticeReading } from "../../../shared/course/english/schema.ts";

// The reading practice passages, written by scripts/import-english-course.ts, which validates each against
// shared/course/english/schema.ts (and its credit, for a real text) before writing them. Read only by the Reading page.
export const ENGLISH_PRACTICE_READINGS = readings as unknown as readonly PracticeReading[];
