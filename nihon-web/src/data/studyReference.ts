// The shapes the vocabulary and grammar references, flashcards and kanji pages share. Built from lesson content in
// japaneseStudyUnits.ts.
export type VocabularyItem = {
  id: string;
  unitId: string;
  lessonId: string;
  japanese: string;
  romaji: string;
  meaning: string;
  audioText?: string;
  note?: string;
  kanjiFormId?: string;
};

export type GrammarPoint = {
  id: string;
  unitId: string;
  lessonId: string;
  title: string;
  pattern: string;
  explanation: string;
  examples: { japanese: string; romaji: string; meaning: string }[];
  notes?: string[];
};

export type StudyLesson = {
  id: string;
  number: number;
  title: string;
  href: string;
  vocabulary: VocabularyItem[];
  grammar: GrammarPoint[];
};

export type StudyUnit = {
  id: string;
  number: number;
  title: string;
  lessons: StudyLesson[];
};
