import catalog from "../../../shared/kanji.json";
import type { VocabularyItem } from "./studyReference";
export const KANJI = catalog.kanji;
export const KANJI_SOURCE = catalog.source;
export type Kanji = typeof KANJI[number];
export const KANJI_FORMS = catalog.vocabularyForms;
export function vocabularyKanjiForm(item: VocabularyItem) {
  return KANJI_FORMS.find(form => item.kanjiFormId ? form.id === item.kanjiFormId : form.vocabularyIds.includes(item.id));
}
export function introducedKanji(lessonId: string) {
  const ids = catalog.lessonIntroductions.find(item => item.lessonId === lessonId)?.introducedKanji ?? [];
  return KANJI.filter(item => ids.includes(item.id));
}
export function introducingLessons(kanjiId: string) {
  return catalog.lessonIntroductions.filter(item => item.introducedKanji.includes(kanjiId)).map(item => item.lessonId);
}

/** The course level that introduces a kanji ("N5", "N4", …), from the first lesson that teaches it. */
export function kanjiLevel(kanjiId: string): string | null {
  const lessonId = introducingLessons(kanjiId)[0];
  return lessonId ? /^japanese-(n[1-5])-/.exec(lessonId)?.[1].toUpperCase() ?? null : null;
}

/** The ids of the kanji each course level introduces ("N5" → […]). */
export function kanjiIdsByLevel(): Map<string, string[]> {
  const byLevel = new Map<string, string[]>();
  for (const item of KANJI) {
    const level = kanjiLevel(item.id);
    if (!level) continue;
    const ids = byLevel.get(level) ?? [];
    ids.push(item.id);
    byLevel.set(level, ids);
  }
  return byLevel;
}
