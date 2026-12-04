import { recognizeSpeech } from "./japaneseSpeechRecognition";
import type { RecognitionHandlers } from "./japaneseSpeechRecognition";

// Reads English aloud in a British voice (the course is British English), where the browser can, and listens to the
// learner in British English.
const BRITISH = "en-GB";
/** Learners improving their English hear it a little slower than natural speech. */
export const LEARNER_RATE = 0.9;
/** "Slower" on the listening page: clear, but not so slow it stops sounding like speech. */
export const SLOWER_RATE = 0.75;

/** How a line is read: a voice by name (none: the first British one), its pitch and the speed. */
export type SpeechVoiceOptions = { voiceName: string | null; pitch: number; rate: number };
const LEARNER_VOICE: SpeechVoiceOptions = { voiceName: null, pitch: 1, rate: LEARNER_RATE };

export function supportsEnglishSpeech(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/** Speaks `text`; false when the browser cannot. A British voice is used when one is installed. `onEnd` follows the
 *  last word, so lines can be read one after another; `onError` replaces it if speaking fails. */
export function speakEnglish(text: string, onEnd?: () => void, onError?: () => void): boolean {
  return speakEnglishAs(text, LEARNER_VOICE, onEnd, onError);
}

/** Speaks `text` in a chosen voice, pitch and speed, as `speakEnglish` does otherwise: a listening script gives each
 *  speaker their own (lib/englishVoices.ts casts them). */
export function speakEnglishAs(text: string, options: SpeechVoiceOptions, onEnd?: () => void, onError?: () => void): boolean {
  if (!supportsEnglishSpeech()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = BRITISH;
  utterance.rate = options.rate;
  utterance.pitch = options.pitch;
  const voices = window.speechSynthesis.getVoices();
  const isBritish = (voice: SpeechSynthesisVoice) => voice.lang.replace("_", "-").toLowerCase() === BRITISH.toLowerCase();
  const voice = voices.find(item => item.name === options.voiceName) ?? voices.find(isBritish);
  if (voice) utterance.voice = voice;
  if (onEnd) utterance.onend = onEnd;
  // Cancelling (a new line, leaving the page) is not a failure.
  if (onError) utterance.onerror = event => { if (event.error !== "canceled" && event.error !== "interrupted") onError(); };
  window.speechSynthesis.speak(utterance);
  return true;
}

/** Stops whatever is being read aloud. */
export function stopEnglishSpeech(): void {
  if (supportsEnglishSpeech()) window.speechSynthesis.cancel();
}

/** The voices the browser has, then again when it finishes loading them (Chrome loads them after the page). */
export function watchEnglishVoices(onVoices: (voices: readonly SpeechSynthesisVoice[]) => void): () => void {
  if (!supportsEnglishSpeech()) return () => undefined;
  const report = () => onVoices(window.speechSynthesis.getVoices());
  report();
  window.speechSynthesis.addEventListener("voiceschanged", report);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", report);
}

/** Listens for one English utterance, in British English. */
export const recognizeEnglish = (handlers: RecognitionHandlers) => recognizeSpeech(BRITISH, handlers);
