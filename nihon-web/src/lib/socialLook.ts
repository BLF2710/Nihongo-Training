import { useLanguage } from "../context/LanguageContext";
import type { SpeakerId } from "./cast";

// Friends and Messages are shared by both courses; only their look follows the course being studied: the Japanese
// harbour's board with Hato the carrier pigeon, or the English isle's inked cards with Kit the messenger. The guides'
// lines are in the social catalog (i18n/social), under `guides.<side>`.

export type SocialSide = "japanese" | "english";
type SocialLook = { side: SocialSide; guide: SpeakerId };
const GUIDES: Readonly<Record<SocialSide, SpeakerId>> = { japanese: "hato", english: "rogue_hooded" };

export const useIsEnglish = () => useLanguage().language === "english";

/** Which side's look the social pages wear, and who speaks on them. */
export function useSocialLook(): SocialLook {
  const side: SocialSide = useIsEnglish() ? "english" : "japanese";
  return { side, guide: GUIDES[side] };
}
