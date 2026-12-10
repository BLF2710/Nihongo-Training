import { cachedByKey } from "./cachedByKey";
import { loadJapaneseLessons } from "./importedCourse";
import type { LessonSummary } from "./japaneseN5Lessons";
import { studyUnitsOf } from "./japaneseStudyUnits";
import { toPlain } from "../lib/furigana";

// Speaking and Listening material for one unit. This is the whole contract the practice screens
// depend on, so another source (for example generated material) only has to produce this shape.
export type SkillWord = { id: string; japanese: string; romaji: string; meaning: string };
export type SkillSentence = { id: string; japanese: string; meaning: string };
export type SkillDialogue = { id: string; topic: string; lines: { speaker: string; japanese: string }[] };
export type SkillUnit = { unitId: string; number: number; title: string; vocabulary: SkillWord[]; sentences: SkillSentence[]; dialogues: SkillDialogue[] };

const uniqueBy = <T>(items: T[], key: (item: T) => string) => [...new Map(items.map(item => [key(item), item])).values()];

// Material is projected from the lessons a learner has already completed, not copied into a second catalog.
const skillUnitsOf = (level: string, levelLessons: readonly LessonSummary[]): SkillUnit[] => studyUnitsOf(level, levelLessons).map(unit => {
  // Unit numbers restart at each level, so lessons are matched by unit id.
  const lessons = levelLessons.filter(lesson => lesson.unitId === unit.id);
  return {
    unitId: unit.id, number: unit.number, title: unit.title,
    // Affixes such as 〜じん are not words that can be said or recognised on their own.
    vocabulary: uniqueBy(
      unit.lessons.flatMap(lesson => lesson.vocabulary).filter(word => !word.japanese.startsWith("〜"))
        .map(({ id, japanese, romaji, meaning }) => ({ id, japanese, romaji, meaning })),
      word => word.japanese),
    sentences: uniqueBy(
      lessons.flatMap(lesson => lesson.examples.map(([japanese, meaning], index) => ({ id: `${lesson.id}:sentence-${index + 1}`, japanese, meaning }))),
      sentence => sentence.japanese),
    dialogues: lessons.flatMap(lesson => lesson.dialogue.map(([speakerA, lineA, speakerB, lineB], index) => ({
      id: `${lesson.id}:dialogue-${index + 1}`, topic: lesson.title,
      // Speaker names are labels in English sentences ("What does … answer?"), so they are shown without furigana.
      lines: [{ speaker: toPlain(speakerA), japanese: lineA }, { speaker: toPlain(speakerB), japanese: lineB }],
    }))),
  };
});

/** One body of material from several units, for a review that spans them. */
export function mergeSkillUnits(units: SkillUnit[], title: string): SkillUnit {
  return {
    unitId: units.map(unit => unit.unitId).join("+"), number: 0, title,
    vocabulary: uniqueBy(units.flatMap(unit => unit.vocabulary), word => word.japanese),
    sentences: uniqueBy(units.flatMap(unit => unit.sentences), sentence => sentence.japanese),
    dialogues: units.flatMap(unit => unit.dialogues),
  };
}

/** A level's practice material by unit id; the same promise every time (for React's `use`). */
export const loadJapaneseSkillUnits = cachedByKey(async (level): Promise<ReadonlyMap<string, SkillUnit>> =>
  new Map(skillUnitsOf(level, await loadJapaneseLessons(level)).map(unit => [unit.unitId, unit])));
