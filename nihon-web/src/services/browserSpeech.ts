// Reads text aloud with the browser's speech synthesis, in a chosen voice, pitch and speed, for either course's
// language. englishSpeech.ts and japaneseSpeech.ts wrap it with their language and learner speeds.

/** How a line is read: a voice by name (none: the first of the language), its pitch and the speed. */
export type SpeechVoiceOptions = { voiceName: string | null; pitch: number; rate: number };

export function supportsSpeech(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

const sameLanguage = (voiceLang: string, lang: string) => voiceLang.replace("_", "-").toLowerCase() === lang.toLowerCase();

/** Speaks `text` in `lang` (e.g. "en-GB"); false when the browser cannot. `onEnd` follows the last word, so lines can be
 *  read one after another; `onError` replaces it if speaking fails. */
export function speakAs(text: string, lang: string, options: SpeechVoiceOptions, onEnd?: () => void, onError?: () => void): boolean {
  if (!supportsSpeech()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = options.rate;
  utterance.pitch = options.pitch;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(item => item.name === options.voiceName) ?? voices.find(item => sameLanguage(item.lang, lang));
  if (voice) utterance.voice = voice;
  if (onEnd) utterance.onend = onEnd;
  // Cancelling (a new line, leaving the page) is not a failure.
  if (onError) utterance.onerror = event => { if (event.error !== "canceled" && event.error !== "interrupted") onError(); };
  window.speechSynthesis.speak(utterance);
  return true;
}

/** Stops whatever is being read aloud. */
export function stopSpeech(): void {
  if (supportsSpeech()) window.speechSynthesis.cancel();
}

/** The voices the browser has, then again when it finishes loading them (Chrome loads them after the page). */
export function watchSpeechVoices(onVoices: (voices: readonly SpeechSynthesisVoice[]) => void): () => void {
  if (!supportsSpeech()) return () => undefined;
  const report = () => onVoices(window.speechSynthesis.getVoices());
  report();
  window.speechSynthesis.addEventListener("voiceschanged", report);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", report);
}
