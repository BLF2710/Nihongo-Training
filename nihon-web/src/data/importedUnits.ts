import units from "../../../shared/course/units.json";

// Units added by scripts/import-course.mjs. A unit is shown only once the importer has published it
// (all six lessons and its assessment are present), matching what the API serves.
export type ImportedUnit = { id: string; level: string; number: number; sequence: number; title: string; titleJp: string; description: string; lessonIds: string[]; published: boolean };

// units.json is written by the importer in this shape; the JSON import is typed loosely.
export const IMPORTED_UNITS = (units as unknown as ImportedUnit[]).filter(unit => unit.published).sort((a, b) => a.sequence - b.sequence);
