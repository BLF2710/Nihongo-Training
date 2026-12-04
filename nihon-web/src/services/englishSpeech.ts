import { recognizeSpeech } from "./japaneseSpeechRecognition";
import type { RecognitionHandlers } from "./japaneseSpeechRecognition";
import { speakAs, stopSpeech, supportsSpeech } from "./browserSpeech";
import type { SpeechVoiceOptions } from "./browserSpeech";

// Reads English aloud in a British voice (the course is British English), where the browser can, and listens to the
// learner in British English.
const BRITISH = "en-GB";
/** Learners improving their English hear it a little slower than natural speech. */
export const LEARNER_RATE = 0.9;
/** "Slower" on the listening page: clear, but not so slow it stops sounding like speech. */
export const SLOWER_RATE = 0.75;

const LEARNER_VOICE: SpeechVoiceOptions = { voiceName: null, pitch: 1, rate: LEARNER_RATE };

export const supportsEnglishSpeech = supportsSpeech;

/** Speaks `text`; false when the browser cannot. A British voice is used when one is installed. `onEnd` follows the
 *  last word, so lines can be read one after another; `onError` replaces it if speaking fails. */
export function speakEnglish(text: string, onEnd?: () => void, onError?: () => void): boolean {
  return speakEnglishAs(text, LEARNER_VOICE, onEnd, onError);
}

/** Speaks `text` in a chosen voice, pitch and speed, as `speakEnglish` does otherwise: a listening script gives each
 *  speaker their own (lib/englishVoices.ts casts them). */
export const speakEnglishAs = (text: string, options: SpeechVoiceOptions, onEnd?: () => void, onError?: () => void) =>
  speakAs(text, BRITISH, options, onEnd, onError);

/** Stops whatever is being read aloud. */
export const stopEnglishSpeech = stopSpeech;

/** Listens for one English utterance, in British English. */
export const recognizeEnglish = (handlers: RecognitionHandlers) => recognizeSpeech(BRITISH, handlers);
