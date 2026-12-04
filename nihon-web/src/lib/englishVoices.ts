import type { ListeningSpeaker, SpeakerVoice } from "../../../shared/course/listening.ts";
import { castSpeakersAmong, isVoiceOf, voicesOfLanguage } from "./speakerCasting.ts";
import type { SpeakerCasting, VoiceOption } from "./speakerCasting";

// The English course's voices: British ones (the course is British English), told apart by their names. Pure.
export type { SpeakerCasting, VoiceOption } from "./speakerCasting";

const BRITISH = "en-GB";
// Names of the British voices Windows, macOS, Chrome and Edge ship. "female" is checked first: it contains "male".
const FEMALE = /female|woman|sonia|libby|maisie|hazel|susan|kate|serena|stephanie|martha|bella|hollie|abbi|olivia|ellie|mia|emily|fiona/i;
const MALE = /\bmale|\bman\b|ryan|thomas|george|daniel|oliver|arthur|alfie|elliot|ethan|noah|alfred|james/i;

export const isBritishVoice = (voice: VoiceOption) => isVoiceOf(voice, BRITISH);

/** Which kind of voice a name sounds like, or null when the name doesn't say. */
export function voiceKindOf(name: string): SpeakerVoice | null {
  if (FEMALE.test(name)) return "female";
  return MALE.test(name) ? "male" : null;
}

/** The British voices, neural ones first, each kept in the browser's order otherwise. */
export const britishVoicesOf = (voices: readonly VoiceOption[]) => voicesOfLanguage(voices, BRITISH);

/** Each speaker's British voice and pitch, by name. */
export const castSpeakers = (speakers: readonly ListeningSpeaker[], voices: readonly VoiceOption[]): Record<string, SpeakerCasting> =>
  castSpeakersAmong(speakers, { voices: britishVoicesOf(voices), kindOf: voiceKindOf });
