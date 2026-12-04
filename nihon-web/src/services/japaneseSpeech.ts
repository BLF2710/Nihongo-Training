import { toReading } from "../lib/furigana";
import { speakAs, stopSpeech } from "./browserSpeech";
import type { SpeechVoiceOptions } from "./browserSpeech";

const JAPANESE = "ja-JP";
/** Listen & answer reads conversations a little slower than natural speech; "Slower" slows them further. */
export const JAPANESE_LISTENING_RATE = 0.9;
export const JAPANESE_SLOWER_RATE = 0.7;

export function supportsJapaneseSpeech(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function speakJapanese(text: string, onEnd?: () => void, onError?: () => void): boolean {
  if (!supportsJapaneseSpeech()) return false;
  window.speechSynthesis.cancel();
  // Annotated words are spoken by their marked reading.
  const utterance = new SpeechSynthesisUtterance(toReading(text));
  utterance.lang = "ja-JP";
  utterance.rate = 0.75;
  const japaneseVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("ja"));
  if (japaneseVoice) utterance.voice = japaneseVoice;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onError?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

/** Speaks `text` (furigana read by its marked reading) in a chosen voice, pitch and speed: a listening script gives each
 *  speaker their own (lib/japaneseVoices.ts casts them). False when the browser cannot. */
export const speakJapaneseAs = (text: string, options: SpeechVoiceOptions, onEnd?: () => void, onError?: () => void) =>
  speakAs(toReading(text), JAPANESE, options, onEnd, onError);

/** Stops whatever is being read aloud. */
export const stopJapaneseSpeech = stopSpeech;
