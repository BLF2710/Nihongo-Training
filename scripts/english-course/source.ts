// How English course content is written (docs/curriculum/english/<level or track>/): a blueprint per level naming its units
// and lessons, then one source file per unit with the lessons and the unit assessment in full. Ids and slugs are
// made from the level, unit number and each lesson's `key`, so authors never write them.
import type { Bilingual, DialogueLine, EnglishStage, EnglishWord, GrammarPoint, Question, Reading } from "../../shared/course/english/schema.ts";

export type BlueprintLesson = { key: string; title: string; titleVi: string };
export type BlueprintUnit = { number: number; title: string; titleVi: string; description: string; lessons: readonly BlueprintLesson[] };
/** A level's or a topic track's units (`level` names either). */
export type LevelBlueprint = { level: EnglishStage; units: readonly BlueprintUnit[] };

export type LessonSource = BlueprintLesson & {
  isReview?: boolean;
  objectives: readonly string[];
  /** A track lesson's text; a level's lessons have none. */
  reading?: Reading;
  vocabulary: readonly EnglishWord[];
  grammar: readonly GrammarPoint[];
  examples: readonly Bilingual[];
  dialogue: readonly DialogueLine[];
  practice: readonly Question[];
  challenge: readonly Question[];
};

export type AssessmentQuestionSource = Question & { id: string };
export type UnitSource = { level: EnglishStage; number: number; lessons: readonly LessonSource[]; assessment: readonly AssessmentQuestionSource[] };
