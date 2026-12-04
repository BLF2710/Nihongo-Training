import type { ListeningSpeaker, SpeakerVoice } from "../../../shared/course/listening.ts";

// Casts a listening script's speakers to the browser's voices of one language, so the people of a conversation sound
// different. Pure: the page passes in the voices the browser has. englishVoices.ts and japaneseVoices.ts supply the
// language and which voice names are women's or men's (docs/ENGLISH-LISTENING-AUDIO.md says why browser voices).

/** What casting needs of a browser voice (SpeechSynthesisVoice has these). */
export type VoiceOption = { name: string; lang: string };
/** How one speaker's lines are read: the voice to use (none: the browser's default for the language) and its pitch. */
export type SpeakerCasting = { voiceName: string | null; pitch: number };
/** Which kind of voice a name sounds like, or null when the name doesn't say. */
export type VoiceKindOf = (voiceName: string) => SpeakerVoice | null;

const NATURAL_PITCH = 1;
/** When a speaker must share a voice, or gets one of the other kind, pitch tells them apart. */
const PITCH_BY_VOICE: Readonly<Record<SpeakerVoice, number>> = { female: 1.15, male: 0.85 };
// Neural voices (Edge's "Natural", Chrome's "Online") sound far less robotic than the old ones, so they are cast first.
const NEURAL = /natural|online|neural/i;

/** Whether a voice speaks `lang` ("en-GB", "ja-JP"); browsers write it with - or _ and in either case. */
export const isVoiceOf = (voice: VoiceOption, lang: string) => voice.lang.replace("_", "-").toLowerCase() === lang.toLowerCase();

/** The voices of a language, neural ones first, each kept in the browser's order otherwise. */
export function voicesOfLanguage(voices: readonly VoiceOption[], lang: string): VoiceOption[] {
  const ofLanguage = voices.filter(voice => isVoiceOf(voice, lang));
  return [...ofLanguage.filter(voice => NEURAL.test(voice.name)), ...ofLanguage.filter(voice => !NEURAL.test(voice.name))];
}

type Candidates = { voices: readonly VoiceOption[]; kindOf: VoiceKindOf };

/** The best free voice for a speaker: an unused one of their kind, then any unused one, then any of their kind. */
function voiceFor(speaker: ListeningSpeaker, { voices, kindOf }: Candidates, used: ReadonlySet<string>): VoiceOption | undefined {
  const isFree = (voice: VoiceOption) => !used.has(voice.name);
  const isTheirKind = (voice: VoiceOption) => kindOf(voice.name) === speaker.voice;
  return voices.find(voice => isFree(voice) && isTheirKind(voice)) ?? voices.find(isFree) ?? voices.find(isTheirKind) ?? voices[0];
}

/** Each speaker's voice and pitch, by name, from `voices` (one language's, best first). A speaker keeps their voice's
 *  natural pitch only when it is theirs alone and of their kind; otherwise the pitch is moved toward their kind, so two
 *  speakers never sound the same. */
export function castSpeakersAmong(speakers: readonly ListeningSpeaker[], candidates: Candidates): Record<string, SpeakerCasting> {
  const used = new Set<string>();
  return Object.fromEntries(speakers.map(speaker => {
    const voice = voiceFor(speaker, candidates, used);
    if (!voice) return [speaker.name, { voiceName: null, pitch: PITCH_BY_VOICE[speaker.voice] }];
    const isShared = used.has(voice.name);
    used.add(voice.name);
    const isTheirKind = candidates.kindOf(voice.name) === speaker.voice;
    return [speaker.name, { voiceName: voice.name, pitch: isTheirKind && !isShared ? NATURAL_PITCH : PITCH_BY_VOICE[speaker.voice] }];
  }));
}
