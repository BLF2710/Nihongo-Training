import { useEffect, useState } from "react";
import type { VoiceOption } from "../../lib/speakerCasting";
import { watchSpeechVoices } from "../../services/browserSpeech";

/** The browser's voices, kept up to date: Chrome lists them only after the page has loaded. */
export function useBrowserVoices(): readonly VoiceOption[] {
  const [voices, setVoices] = useState<readonly VoiceOption[]>([]);
  useEffect(() => watchSpeechVoices(setVoices), []);
  return voices;
}
