import { z } from "zod";
import api from "./axios";
import { maybe, numeric, parseResponse } from "./responses";

const lessonSchema = z.object({
  id: z.string(), slug: z.string(), title: z.string(), description: z.string(), isPlaceholder: z.boolean(), allowed: z.boolean(),
  reasons: z.array(z.string()), completed: z.boolean(),
});
const courseUnitSchema = z.object({
  id: z.string(), number: numeric, title: z.string(), description: z.string(), requiredLevel: numeric,
  previousUnitId: maybe(z.string()), allowed: z.boolean(), reasons: z.array(z.string()),
  completedLessons: numeric, totalLessons: numeric, allLessonsCompleted: z.boolean(),
  assessmentId: maybe(z.string()), assessmentUnlocked: z.boolean(), assessmentPassed: z.boolean(), isPlaceholder: maybe(z.boolean()),
  completed: z.boolean(), bestScore: numeric.nullable(), bestCorrect: numeric.nullable(), questionCount: numeric, passPercent: numeric.nullable(),
  lessons: z.array(lessonSchema),
});
const unitsSchema = z.object({ units: z.array(courseUnitSchema) });
export type CourseUnit = z.infer<typeof courseUnitSchema>;
export type Assessment = {
  assessmentId: string; unitId: string; unitNumber: number; title: string; passPercent: number; assessmentPassed: boolean;
  questions: { id: string; prompt: string; options: string[] }[];
};
export type AssessmentResult = {
  correct: number; wrong: number; total: number; accuracy: number; passed: boolean;
  passPercent: number; assessmentPassed: boolean; unitCompleted: boolean; bestScore: number;
};
export async function fetchUnits(signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/units", { signal });
  return parseResponse(unitsSchema, data, "/units").units;
}
export async function fetchAssessment(unitId: string, signal?: AbortSignal) {
  return (await api.get<Assessment>(`/units/${encodeURIComponent(unitId)}/assessment`, { signal })).data;
}
export async function submitAssessment(unitId: string, assessmentId: string, answers: number[]) {
  return (await api.post<AssessmentResult>(`/units/${encodeURIComponent(unitId)}/assessment`, { assessmentId, answers })).data;
}
