import type { CharacterStat } from "./kanaReview.ts";

// The kana statistics' arithmetic: counting characters by status, and stepping from one character to the next.

export type CharacterStatus = CharacterStat["status"];
/** Which characters the mastery grid shows: every one, or those with one status. */
export type StatusFilter = "all" | CharacterStatus;

/** How many characters have each status. */
export function countByStatus(characters: readonly CharacterStat[]): Record<CharacterStatus, number> {
  const counts: Record<CharacterStatus, number> = { mastered: 0, learning: 0, untested: 0 };
  for (const { status } of characters) counts[status] += 1;
  return counts;
}

export const withStatus = (characters: readonly CharacterStat[], filter: StatusFilter): readonly CharacterStat[] =>
  filter === "all" ? characters : characters.filter(character => character.status === filter);

/** The character before or after `current`, wrapping round at either end; `current` itself when it isn't among them. */
export function stepCharacter(characters: readonly CharacterStat[], current: CharacterStat, step: "previous" | "next"): CharacterStat {
  const index = characters.findIndex(character => character.id === current.id);
  if (index === -1) return current;
  const offset = step === "next" ? 1 : -1;
  return characters[(index + offset + characters.length) % characters.length];
}
