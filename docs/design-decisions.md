# Design decisions

Where the project applies SOLID and the design patterns required by CLAUDE.md, one line each:
`- <Pattern/Principle> — <file path> — <why it is used here>`. Only what exists in the code is listed; add, change or
remove a line in the same change that adds, changes or removes the code.

## SOLID

- Single Responsibility — nihon-api/src/routes/srs.routes.ts, controllers/srs.controller.ts, services/srs.service.ts, repositories/srs.repository.ts — every API entity is split the same way, so HTTP handling, the review rules and the SQL each change for their own reason.
- Single Responsibility — nihon-web/src/lib/lessonBody.ts — the `useLessonBody` hook loads a lesson's content and reports its state; the lesson page only draws it.
- Single Responsibility — nihon-web/src/pages/StudyReferencePage.tsx — the page loads the level's units and `StudyReference` only renders them, so the rendering is tested with real data and no loading.
- Open/Closed — nihon-api/src/gamification/achievementRules.ts — an achievement is added as one more rule in `ACHIEVEMENT_RULES`; `measureAchievements` does not change.
- Open/Closed — nihon-api/src/services/question-types.ts — a question kind (multiple choice, word match, word scramble) is added as one more entry in `QUESTION_TYPES` with its own parse, present and grade; nothing switches on the kind.
- Open/Closed — nihon-api/src/services/assistant-providers.ts — another model or service for the study assistant is one more `AssistantProvider`; the assistant service is untouched.
- Open/Closed — nihon-web/src/components/englishMap/LegendArt.tsx — a legend on the English map is one more entry in `ENGLISH_LEGENDS` (its story) and in the drawings map (its art); the map page and the story card don't change.
- Open/Closed — nihon-web/src/components/islandMap/JapaneseLegendArt.tsx — a new legend on the Japanese islands is a new entry in JAPANESE_LEGENDS plus its drawing in the DRAWINGS record, with no branches added to the map or the card.
- Liskov Substitution — nihon-api/src/services/mail/mailer.ts — `SmtpMailer`, `ConsoleMailer` and `MemoryMailer` honour the same `Mailer` contract, so production, development and tests send mail through the same code.
- Liskov Substitution — nihon-api/src/shared-state/rate-limit-store.ts, nonce-store.ts, realtime-bus.ts — each store has a memory and a Postgres implementation that behave the same, so one server or several share the same callers.
- Interface Segregation — nihon-api/src/services/speaking/pronunciation-assessor.ts, content-grader.ts — the speaking test depends on two small interfaces (assess pronunciation; grade what was said) rather than one speech service, so either can be missing or replaced alone.
- Dependency Inversion — nihon-api/src/services/speaking/speaking-test.service.ts — `createSpeakingTestService` receives its assessor, grader and reward function; the route wires Azure and Claude, tests wire fakes.
- Interface Segregation — nihon-api/src/services/question-types.ts — a review needs only `Presentable` to show a question and only `Gradable` to check an answer; the admin form uses only `parseQuestionContent`.
- Dependency Inversion — nihon-api/src/services/srs.service.ts — `getQueue` and `reviewCard` take a `SpacedRepetitionAlgorithm` and a `Clock` (src/time/clock.ts) instead of calling the scheduler and `new Date()` directly; tests pass a fixed clock.
- Dependency Inversion — nihon-api/src/services/friend.service.ts, shared-state/rate-limit-store.ts, nonce-store.ts, middleware/rate-limit.middleware.ts — time rules (the friend-request cool-down, the leaderboard week, rate-limit windows, nonce expiry, Retry-After) get the time from an injected `Clock`; the rules themselves are pure functions (src/social/friendRequests.ts, `waitSeconds`).
- Liskov Substitution — nihon-api/src/learning/srsScheduler.ts, fsrs.ts — `SM2_ALGORITHM` and `FSRS_ALGORITHM` take the same card state and return the same scheduled card, so the review service, the interval preview and the repository work with either (scripts/test-learning.cjs).

## Design patterns

- Strategy — nihon-api/src/services/question-types.ts — each question kind grades answers its own way behind the same `QuestionType` contract, looked up by the kind stored with the question.
- Strategy — nihon-api/src/services/assistant-providers.ts — the assistant answers through Claude or the offline course helper, chosen at run time behind `AssistantProvider`.
- Factory — nihon-api/src/services/speaking/pronunciation-assessor.ts, content-grader.ts — `pronunciationAssessorFromEnv` and `contentGraderFromEnv` pick the implementation (or none) from the server's settings, so callers never name Azure or Claude.
- Adapter — nihon-api/src/services/mail/mailer.ts — nodemailer's SMTP transport behind our `Mailer` interface.
- Adapter — nihon-api/src/services/speaking/pronunciation-assessor.ts — Azure Speech's REST API behind `PronunciationAssessor`, its statuses mapped to our outcome union.
- Adapter — nihon-api/src/services/speaking/content-grader.ts — the Anthropic SDK behind `SpeakingContentGrader`, its reply validated into our `ContentGrade`.
- Adapter — nihon-api/src/services/google/google-token-verifier.ts — google-auth-library behind `GoogleTokenVerifier`, so tests swap in a fake.
- Adapter — nihon-api/src/services/images/avatar-processor.ts — the sharp image library behind `AvatarProcessor`.
- Adapter — nihon-web/src/services/browserSpeech.ts — the browser's speech synthesis behind `speakAs` and `stopSpeech`, wrapped per language by japaneseSpeech.ts and englishSpeech.ts.
- Repository — nihon-api/src/repositories/ — persistence per entity (srs, lesson-progress, profile, streak, …) with parameterised SQL, so services never write queries.
- Facade — nihon-api/src/services/speaking/speaking-test.service.ts — one submit call over pronunciation assessment, measurements, content grading, scoring and the reward.
- Decorator — nihon-web/src/data/cachedByKey.ts — wraps any loader with a per-key cache (one download, the same promise for React's `use`, a failed load retried) without changing the loader.
- Dependency Injection — nihon-api/src/services/speaking/content-grader.ts — `ClaudeContentGrader` takes its Anthropic client in the constructor, so tests inject a fake client (scripts/test-speaking-grading.cjs).
- Observer — nihon-api/src/events/lessonCompleted.ts — `completeLesson` publishes `LessonCompleted` on an `EventChannel` (src/events/eventChannel.ts); the XP payout (which also records the day's Streak) and the achievement check are separate subscribers, tested with fakes in scripts/test-domain-events.cjs.
- State — nihon-web/src/lib/lessonSession.ts — the lesson flow of both courses (not started → in progress → reviewing → completed) is a discriminated union with one behaviour object per status deciding Continue, Back and completion; the Japanese and English lesson pages ask the state instead of comparing step numbers (scripts/verify-lesson-session.mjs; diagram Diagram/state/S1-lesson-session.puml).
- Strategy — nihon-api/src/learning/srsScheduler.ts, fsrs.ts — `SpacedRepetitionAlgorithm` with two implementations, the SM-2 variant `SM2_ALGORITHM` (default) and FSRS-4.5 `FSRS_ALGORITHM`; the review service and the interval preview work with either.
- Factory — nihon-api/src/learning/srsAlgorithms.ts — `srsAlgorithmFromEnv` picks the review deck's algorithm from SRS_ALGORITHM (sm2 or fsrs) and refuses an unknown name at start-up.
- Strategy — nihon-web/src/lib/answerMatching.ts — `AnswerMatcher`: exact (NFC, case, spacing), a language's own normalisation for reading gaps, and romaji spelling systems (lib/romaji.ts) for kana practice.
- Factory — nihon-api/src/services/question-types.ts — `createExercise` builds the right exercise (multiple choice, word match, word scramble) from a stored question, its content bound to its kind's rules.
- Builder — nihon-web/src/lib/reviewSession.ts — `ReviewSessionBuilder` assembles a unit review from optional parts (bank questions, listening, speaking, size) instead of a five-parameter function.
- Decorator — nihon-api/src/services/speaking/retrying-assessor.ts — `RetryingPronunciationAssessor` retries Azure once when the service is briefly unavailable, without changing the Azure adapter.
- Open/Closed — nihon-web/src/lib/rewardUnlocks.ts — what XP unlocks is data (a level or rank rule on a legend or a traveller choice), so a new unlockable is one more entry; the maps, the wardrobe and the level-up toast don't change.
- Open/Closed — nihon-web/src/components/world3d/japanese/people.ts — the 3D traveller's headwear and carried things are lookup tables keyed by wardrobe choice, so a new choice is one entry and a missing 3D model fails the type check instead of showing nothing.
- Decorator — nihon-web/src/components/world3d/dressedTraveller.ts — `DressedTravellerMaker` wraps any `ModelMaker` and dresses only the traveller it makes (the KayKit rogue: repainted texture, cape/kimono, hat and carried things on its bones), so every island, the village, the wild paths and the wardrobe preview wear the same look without changing the glTF loader or the Japanese builders.
- Open/Closed — nihon-web/src/components/world3d/english/englishPropBuilders.ts — the English village's code-built pieces (lamp posts, signs, fences, stalls) are a builder map keyed by kind, so a new piece is a new entry, not a new branch.
- Strategy (ModelMaker) — nihon-web/src/components/world3d/english/englishModelMaker.ts — `EnglishPieceMaker` is one more `ModelMaker`, combined with the KayKit one by the existing `MixedModelMaker`, so the renderer draws the English places without knowing which pieces are built in code; `EnglishPlaceWalk` uses it unless given another maker.
- Strategy — nihon-web/src/lib/rewardUnlocks.ts — an `UnlockRule` is a level, a rank, a first lesson in a course, or `all` of several; the wardrobe, the maps and the toast evaluate any rule the same way, and the API (traveller.service.ts) mirrors it so a locked item can't be saved.
- Strategy — nihon-api/src/services/assistant-courses.ts — each course's `AssistantCourse` (tutor brief, refusal, levels, lesson search) is passed to the study assistant's providers, so the AI tutor and the offline course helper serve Japanese and English without branching on the course.
