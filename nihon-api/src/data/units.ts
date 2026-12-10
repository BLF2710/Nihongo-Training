import { IMPORTED_UNITS } from "./imported-course";

export type UnitDefinition = {
  id: string;
  number: number;
  title: string;
  description: string;
  requiredLevel: number;
  lessonIds: string[];
  assessmentId?: string;
  isPlaceholder?: boolean;
  placeholderLessons?: { id: string; title: string; description: string; isPlaceholder: true }[];
  previousUnitId?: string;
};

export const UNITS: UnitDefinition[] = IMPORTED_UNITS;
