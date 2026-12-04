import type { ListeningSpeaker, SpeakerVoice } from "../../../shared/course/listening.ts";
import { castSpeakersAmong, voicesOfLanguage } from "./speakerCasting.ts";
import type { SpeakerCasting, VoiceOption } from "./speakerCasting";

// The Japanese course's voices, told apart by their names. Pure.

const JAPANESE = "ja-JP";
// Names of the Japanese voices Windows and Edge (Nanami, Keita…), macOS (Kyoko, Otoya…) and Chrome ship. Chrome's
// "Google 日本語" doesn't say, so it is cast to whoever is left.
const FEMALE = /nanami|ayumi|haruka|sayaka|aoi|mayu|shiori|kyoko|o-ren|mizuki|female/i;
const MALE = /keita|ichiro|daichi|naoki|otoya|hattori|\bmale/i;

/** Which kind of voice a name sounds like, or null when the name doesn't say. */
export function japaneseVoiceKindOf(name: string): SpeakerVoice | null {
  if (FEMALE.test(name)) return "female";
  return MALE.test(name) ? "male" : null;
}

/** The Japanese voices, neural ones first. */
export const japaneseVoicesOf = (voices: readonly VoiceOption[]) => voicesOfLanguage(voices, JAPANESE);

/** Each speaker's Japanese voice and pitch, by name. */
export const castJapaneseSpeakers = (speakers: readonly ListeningSpeaker[], voices: readonly VoiceOption[]): Record<string, SpeakerCasting> =>
  castSpeakersAmong(speakers, { voices: japaneseVoicesOf(voices), kindOf: japaneseVoiceKindOf });
