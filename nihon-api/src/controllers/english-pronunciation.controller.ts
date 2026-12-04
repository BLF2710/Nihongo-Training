import type { EnglishPronunciationService } from "../services/speaking/english-pronunciation.service";
import { action } from "../utils/action";
import { getUserId } from "../utils/request-user";

/** HTTP handlers for scored English speaking practice; the service (and so Azure) is passed in. */
export function englishPronunciationHandlers(service: EnglishPronunciationService) {
  return {
    status: action(async (_req, res) => res.json(service.status()),
      { label: "englishPronunciationStatus", message: "Could not check pronunciation scoring." }),
    assessSentence: action(async (req, res) => res.json(await service.assessSentence(getUserId(req), req.body ?? {})),
      { label: "assessEnglishSentence", message: "Your reading couldn't be scored. Please try again." }),
  };
}
