import { Router } from "express";
import { englishPronunciationHandlers } from "../controllers/english-pronunciation.controller";
import { authenticate } from "../middleware/auth.middleware";
import { createEnglishPronunciationService } from "../services/speaking/english-pronunciation.service";
import type { EnglishPronunciationService } from "../services/speaking/english-pronunciation.service";
import { pronunciationAssessorFromEnv } from "../services/speaking/pronunciation-assessor";

/** Mounted at /api/english-pronunciation, with the speaking tests' larger body limit (a recording is sent). */
export function createEnglishPronunciationRouter(service: EnglishPronunciationService): Router {
  const handlers = englishPronunciationHandlers(service);
  const router = Router();
  router.use(authenticate);
  router.get("/", handlers.status);
  router.post("/assessments", handlers.assessSentence);
  return router;
}

export const createDefaultEnglishPronunciationRouter = () =>
  createEnglishPronunciationRouter(createEnglishPronunciationService({ assessor: pronunciationAssessorFromEnv(process.env, "en-GB") }));
