import type { ListeningSpeaker, SpeakerVoice } from "../../../shared/course/english/schema.ts";

// Casts a listening script's speakers to the browser's British voices, so the two people of a conversation sound
// different. Pure: the page passes in the voices the browser has (docs/ENGLISH-LISTENING-AUDIO.md says why these, and
// what could replace them).

/** What casting needs of a browser voice (SpeechSynthesisVoice has these). */
export type VoiceOption = { name: string; lang: string };
/** How one speaker's lines are read: the voice to use (none: the browser's default British voice) and its pitch. */
export type SpeakerCasting = { voiceName: string | null; pitch: number };

const BRITISH = "en-gb";
const NATURAL_PITCH = 1;
/** When a speaker must share a voice, or gets one of the other kind, pitch tells them apart. */
const PITCH_BY_VOICE: Readonly<Record<SpeakerVoice, number>> = { female: 1.15, male: 0.85 };
// Neural voices (Edge's "Natural", Chrome's "Online") sound far less robotic than the old ones, so they are cast first.
const NEURAL = /natural|online|neural/i;
// Names of the British voices Windows, macOS, Chrome and Edge ship. "female" is checked first: it contains "male".
const FEMALE = /female|woman|sonia|libby|maisie|hazel|susan|kate|serena|stephanie|martha|bella|hollie|abbi|olivia|ellie|mia|emily|fiona/i;
const MALE = /\bmale|\bman\b|ryan|thomas|george|daniel|oliver|arthur|alfie|elliot|ethan|noah|alfred|james/i;

export const isBritishVoice = (voice: VoiceOption) => voice.lang.replace("_", "-").toLowerCase() === BRITISH;

/** Which kind of voice a name sounds like, or null when the name doesn't say. */
export function voiceKindOf(name: string): SpeakerVoice | null {
  if (FEMALE.test(name)) return "female";
  return MALE.test(name) ? "male" : null;
}

/** The British voices, neural ones first, each kept in the browser's order otherwise. */
export function britishVoicesOf(voices: readonly VoiceOption[]): VoiceOption[] {
  const british = voices.filter(isBritishVoice);
  return [...british.filter(voice => NEURAL.test(voice.name)), ...british.filter(voice => !NEURAL.test(voice.name))];
}

/** The best free voice for a speaker: an unused one of their kind, then any unused one, then any of their kind. */
function voiceFor(speaker: ListeningSpeaker, voices: readonly VoiceOption[], used: ReadonlySet<string>): VoiceOption | undefined {
  const isFree = (voice: VoiceOption) => !used.has(voice.name);
  const isTheirKind = (voice: VoiceOption) => voiceKindOf(voice.name) === speaker.voice;
  return voices.find(voice => isFree(voice) && isTheirKind(voice)) ?? voices.find(isFree) ?? voices.find(isTheirKind) ?? voices[0];
}

/** Each speaker's voice and pitch, by name. A speaker keeps their voice's natural pitch only when it is theirs alone
 *  and of their kind; otherwise the pitch is moved toward their kind, so two speakers never sound the same. */
export function castSpeakers(speakers: readonly ListeningSpeaker[], voices: readonly VoiceOption[]): Record<string, SpeakerCasting> {
  const british = britishVoicesOf(voices);
  const used = new Set<string>();
  return Object.fromEntries(speakers.map(speaker => {
    const voice = voiceFor(speaker, british, used);
    if (!voice) return [speaker.name, { voiceName: null, pitch: PITCH_BY_VOICE[speaker.voice] }];
    const isShared = used.has(voice.name);
    used.add(voice.name);
    const isTheirKind = voiceKindOf(voice.name) === speaker.voice;
    return [speaker.name, { voiceName: voice.name, pitch: isTheirKind && !isShared ? NATURAL_PITCH : PITCH_BY_VOICE[speaker.voice] }];
  }));
}
