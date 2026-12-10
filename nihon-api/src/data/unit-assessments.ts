import { IMPORTED_ASSESSMENTS } from "./imported-course";
export type AssessmentQuestion = { id: string; prompt: string; options: string[]; correctIndex: number };
export type UnitAssessment = { id: string; passPercent: number; questions: AssessmentQuestion[] };

// Answer keys stay on the server.
export const UNIT_ASSESSMENTS: UnitAssessment[] = IMPORTED_ASSESSMENTS;
