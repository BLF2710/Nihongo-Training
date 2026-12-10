import { introducingLessons, KANJI } from "../data/kanji";
import { IMPORTED_UNITS, type ImportedUnit } from "../data/importedUnits";
import { levelOfId, unitIdOf } from "./courseLevel";

type Placement = { level: string | null; unit: ImportedUnit | undefined };

// A kanji belongs to the level and unit of the first lesson that introduces it.
export const KANJI_PLACEMENT = new Map<string, Placement>(KANJI.map(item => {
  const lessonId = introducingLessons(item.id)[0];
  const unit = IMPORTED_UNITS.find(candidate => candidate.id === (lessonId && unitIdOf(lessonId)));
  return [item.id, { level: lessonId ? levelOfId(lessonId) : null, unit }];
}));

/** True when the kanji is in the chosen level ("all" for every level) and unit ("all" for every unit). */
export const isInKanjiScope = (kanjiId: string, level: string, unitId: string) => {
  const placed = KANJI_PLACEMENT.get(kanjiId);
  return (level === "all" || placed?.level === level) && (unitId === "all" || placed?.unit?.id === unitId);
};

/** Where the course teaches a kanji, for card captions: "N5 · Unit 2", or "Reference" when no unit teaches it. */
export const kanjiPlacementLabel = (kanjiId: string) => {
  const placed = KANJI_PLACEMENT.get(kanjiId);
  return placed?.level && placed.unit ? `${placed.level} · Unit ${placed.unit.number}` : "Reference";
};
