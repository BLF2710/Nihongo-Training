// What the learner's traveller looks like: the character walking the island map, the village, the wild paths and the
// battles. Pure (no React, no browser). The ids must match the API's (nihon-api/src/services/traveller.service.ts).
// Some choices are unlocked by learning (lib/rewardUnlocks.ts): the rogue's outfit by the first English lesson, the
// kimono and the Japanese hats and things by the first Japanese lesson, some by a level or rank too. Skin and hair never are.
import { isUnlocked } from "./rewardUnlocks.ts";
import type { Standing, Unlockable, UnlockRule } from "./rewardUnlocks.ts";

/** A choice for one part of the look: its English name, the colour it paints (for colour choices), and what unlocks
 *  it when it isn't open from the start. */
type Choice = { label: string; unlock?: UnlockRule };
type ColourChoice = Choice & { colour: string };

const JAPANESE_LESSON = { kind: "course", course: "japanese" } as const satisfies UnlockRule;
const ENGLISH_LESSON = { kind: "course", course: "english" } as const satisfies UnlockRule;
const afterJapaneseLesson = (rule: UnlockRule): UnlockRule => ({ kind: "all", rules: [JAPANESE_LESSON, rule] });

/** What the traveller (the KayKit rogue) wears: plain clothes at first, then its own outfit, or a kimono. */
export const CLOTHES = {
  plain: { label: "Plain clothes" },
  rogue: { label: "Rogue's outfit", unlock: ENGLISH_LESSON },
  kimono: { label: "Kimono", unlock: JAPANESE_LESSON },
} as const satisfies Record<string, Choice>;

/** The kimono's colour (shown only with the kimono on). */
export const OUTFITS = {
  indigo: { label: "Indigo", colour: "#2f5d8a" },
  vermilion: { label: "Vermilion", colour: "#c4472f" },
  moss: { label: "Moss green", colour: "#5e7f3a" },
  plum: { label: "Plum", colour: "#7a4a7e" },
  ochre: { label: "Ochre", colour: "#c98f2e" },
  charcoal: { label: "Charcoal", colour: "#3c3f46" },
  sakura: { label: "Sakura pink", colour: "#e59bb0", unlock: { kind: "level", level: 2 } },
} as const satisfies Record<string, ColourChoice>;

/** The kimono's obi sash (shown only with the kimono on). */
export const SASHES = {
  red: { label: "Red", colour: "#c94f35" },
  gold: { label: "Gold", colour: "#e0b23f" },
  white: { label: "White", colour: "#f4efe4" },
  teal: { label: "Teal", colour: "#2f8f88" },
  bronze: { label: "Bronze", colour: "#b0743a", unlock: { kind: "rank", rank: "Bronze" } },
  silver: { label: "Silver", colour: "#c3c7cc", unlock: { kind: "rank", rank: "Silver" } },
} as const satisfies Record<string, ColourChoice>;

export const SKIN_TONES = {
  porcelain: { label: "Porcelain", colour: "#f8e0cc" },
  light: { label: "Light", colour: "#f1d0b0" },
  warm: { label: "Warm", colour: "#dfaf86" },
  tan: { label: "Tan", colour: "#bf8a5e" },
  brown: { label: "Brown", colour: "#94603d" },
  deep: { label: "Deep", colour: "#65402a" },
} as const satisfies Record<string, ColourChoice>;

export const HAIR_COLOURS = {
  black: { label: "Black", colour: "#2a2420" },
  brown: { label: "Brown", colour: "#5b3a24" },
  chestnut: { label: "Chestnut", colour: "#8f4a26" },
  silver: { label: "Silver", colour: "#c9c6c0" },
} as const satisfies Record<string, ColourChoice>;

export const HATS = {
  kasa: { label: "Straw hat", unlock: JAPANESE_LESSON },
  hachimaki: { label: "Headband", unlock: JAPANESE_LESSON },
  kitsune: { label: "Fox mask", unlock: afterJapaneseLesson({ kind: "level", level: 5 }) },
  none: { label: "No hat" },
} as const satisfies Record<string, Choice>;

export const ACCESSORIES = {
  bundle: { label: "Travel bundle" },
  fan: { label: "Paper fan", unlock: JAPANESE_LESSON },
  lantern: { label: "Lantern", unlock: JAPANESE_LESSON },
  dango: { label: "Dango skewer", unlock: afterJapaneseLesson({ kind: "level", level: 4 }) },
  tanzaku: { label: "Wish bamboo", unlock: afterJapaneseLesson({ kind: "level", level: 7 }) },
  none: { label: "Nothing" },
} as const satisfies Record<string, Choice>;

export const CHEEKS = {
  plain: { label: "Plain" },
  rosy: { label: "Rosy" },
} as const satisfies Record<string, Choice>;

export type TravellerLook = {
  clothes: keyof typeof CLOTHES; outfit: keyof typeof OUTFITS; sash: keyof typeof SASHES; skin: keyof typeof SKIN_TONES;
  hair: keyof typeof HAIR_COLOURS; hat: keyof typeof HATS; accessory: keyof typeof ACCESSORIES;
  cheeks: keyof typeof CHEEKS;
};
export type LookPart = keyof TravellerLook;

/** Every part of the look and its choices, in the order the wardrobe shows them. */
export const LOOK_PARTS = [
  { part: "clothes", name: "Clothes", choices: CLOTHES },
  { part: "outfit", name: "Kimono colour", choices: OUTFITS },
  { part: "sash", name: "Sash (obi)", choices: SASHES },
  { part: "skin", name: "Skin", choices: SKIN_TONES },
  { part: "hair", name: "Hair", choices: HAIR_COLOURS },
  { part: "cheeks", name: "Cheeks", choices: CHEEKS },
  { part: "hat", name: "Hat", choices: HATS },
  { part: "accessory", name: "Carrying", choices: ACCESSORIES },
] as const satisfies readonly { part: LookPart; name: string; choices: Record<string, Choice> }[];

/** The parts that only show with the kimono on: its colour and its obi. */
const KIMONO_PARTS: readonly LookPart[] = ["outfit", "sash"];

/** Whether the wardrobe offers a part with these clothes on. */
export const isWorn = (look: TravellerLook, part: LookPart): boolean => look.clothes === "kimono" || !KIMONO_PARTS.includes(part);

/** A new learner's look: the rogue in plain clothes, bare-headed, carrying nothing. Kept equal to the API's. */
export const DEFAULT_TRAVELLER_LOOK: TravellerLook = { clothes: "plain", outfit: "indigo", sash: "red", skin: "light", hair: "black", hat: "none", accessory: "none", cheeks: "plain" };

const isKeyOf = <T extends object>(choices: T, value: unknown): value is keyof T => typeof value === "string" && Object.hasOwn(choices, value);

/** A look read from storage or the API, or null when any part of it is missing or not one of its choices. */
export function parseTravellerLook(value: unknown): TravellerLook | null {
  if (typeof value !== "object" || value === null) return null;
  const partOf = (part: LookPart): unknown => Reflect.get(value, part);
  const [clothes, outfit, sash, skin, hair, hat, accessory, cheeks] = (["clothes", "outfit", "sash", "skin", "hair", "hat", "accessory", "cheeks"] as const).map(partOf);
  if (!isKeyOf(CLOTHES, clothes) || !isKeyOf(OUTFITS, outfit) || !isKeyOf(SASHES, sash) || !isKeyOf(SKIN_TONES, skin)) return null;
  if (!isKeyOf(HAIR_COLOURS, hair) || !isKeyOf(HATS, hat) || !isKeyOf(ACCESSORIES, accessory) || !isKeyOf(CHEEKS, cheeks)) return null;
  return { clothes, outfit, sash, skin, hair, hat, accessory, cheeks };
}

/** The look with one part changed. */
export const withPart = <P extends LookPart>(look: TravellerLook, part: P, choice: TravellerLook[P]): TravellerLook => ({ ...look, [part]: choice });

/** The colours the traveller is painted in. */
export function lookColours(look: TravellerLook) {
  return { outfit: OUTFITS[look.outfit].colour, sash: SASHES[look.sash].colour, skin: SKIN_TONES[look.skin].colour, hair: HAIR_COLOURS[look.hair].colour };
}

/** What unlocks one choice, or undefined when it is open from the start. */
export function choiceRule<P extends LookPart>(part: P, choice: TravellerLook[P]): UnlockRule | undefined {
  const choices: Record<string, Choice> = LOOK_PARTS.find(item => item.part === part)?.choices ?? {};
  return choices[choice]?.unlock;
}

/** The parts of a look whose choice is still locked at this standing. */
export const lockedParts = (look: TravellerLook, standing: Standing): LookPart[] =>
  LOOK_PARTS.map(({ part }) => part).filter(part => !isUnlocked(choiceRule(part, look[part]), standing));

/** Every unlockable choice, as the level-up toast names it. */
export const TRAVELLER_UNLOCKABLES: readonly Unlockable[] = LOOK_PARTS.flatMap(({ part, choices }) =>
  Object.entries(choices as Record<string, Choice>).flatMap(([id, choice]) =>
    choice.unlock ? [{ id: `traveller:${part}:${id}`, title: `New for your traveller: ${choice.label}`, icon: "🎒", rule: choice.unlock }] : []));
