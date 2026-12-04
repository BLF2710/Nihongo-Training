import { useEffect, useState } from "react";
import { fetchEnglishPronunciationStatus } from "../../api/englishPronunciation";
import { supportsRecording } from "../../lib/wavRecorder";
import { supportsSpeechRecognition } from "../../services/japaneseSpeechRecognition";

/** How English speaking is checked: scored by the server's pronunciation service (Azure), recognised by the browser,
 *  or not at all (the learner can still listen and practise). */
export type EnglishSpeechChecker = "azure" | "browser" | "none";

/** The best checker here: Azure when the server has it and the browser can record, otherwise the browser's own
 *  recognition. Until the server answers (or if it can't), the browser's is used. */
export function useEnglishSpeechChecker(): EnglishSpeechChecker {
  const [hasAzure, setHasAzure] = useState(false);
  useEffect(() => {
    if (!supportsRecording()) return undefined;
    const controller = new AbortController();
    fetchEnglishPronunciationStatus(controller.signal).then(status => setHasAzure(status.available)).catch(() => setHasAzure(false));
    return () => controller.abort();
  }, []);
  if (hasAzure) return "azure";
  return supportsSpeechRecognition() ? "browser" : "none";
}
