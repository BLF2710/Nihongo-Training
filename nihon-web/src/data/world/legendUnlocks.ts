import { isUnlocked } from "../../lib/rewardUnlocks.ts";
import type { Standing, Unlockable, UnlockRule } from "../../lib/rewardUnlocks.ts";
import type { EnglishLegendId } from "./englishLegends";
import type { JapaneseLegendId } from "./japaneseLegends";

// The level at which each legend appears on its map. A few are there from the start; each level after that brings
// one more to each map, so levelling up keeps something new to find. Kept apart from the stories so the level-up
// toast can name what appeared without loading them.

const LEVEL_FOR_JAPANESE_LEGEND: Record<JapaneseLegendId, number> = {
  momotaro: 1, urashima: 1, kitsune: 1, kappa: 2, "moon-rabbit": 3, bunbuku: 4, kaguya: 5, tanabata: 6, tengu: 7,
};

const LEVEL_FOR_ENGLISH_LEGEND: Record<EnglishLegendId, number> = {
  stonehenge: 1, "white-cliffs": 1, maypole: 1, sherwood: 2, "white-horse": 3, "glastonbury-tor": 4,
  "lady-of-the-lake": 5, "sword-in-the-stone": 6, "st-george": 7, avalon: 8,
};

const levelRule = (level: number): UnlockRule => ({ kind: "level", level });

export const japaneseLegendRule = (id: JapaneseLegendId) => levelRule(LEVEL_FOR_JAPANESE_LEGEND[id]);
export const englishLegendRule = (id: EnglishLegendId) => levelRule(LEVEL_FOR_ENGLISH_LEGEND[id]);

/** The rule of a legend that is still hidden at this standing, or null when it can be read. */
export const hiddenUntil = (rule: UnlockRule, standing: Standing): UnlockRule | null => (isUnlocked(rule, standing) ? null : rule);

export const LEGEND_UNLOCK_LABELS = {
  japanese: "A new legend on the Japanese islands",
  english: "A new legend on the English isle",
  hidden: "Undiscovered legend",
} as const;

/** Every legend as the level-up toast names it: which map it appeared on, not what it is, so it stays a surprise. */
export const LEGEND_UNLOCKABLES: readonly Unlockable[] = [
  ...Object.entries(LEVEL_FOR_JAPANESE_LEGEND).map(([id, level]) => ({ id: `legend:${id}`, title: LEGEND_UNLOCK_LABELS.japanese, icon: "⛩️", rule: levelRule(level) })),
  ...Object.entries(LEVEL_FOR_ENGLISH_LEGEND).map(([id, level]) => ({ id: `legend:${id}`, title: LEGEND_UNLOCK_LABELS.english, icon: "🏰", rule: levelRule(level) })),
];
