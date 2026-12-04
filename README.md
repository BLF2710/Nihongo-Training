# NihonWeb

A language-learning website with a Japanese N5–N3 course, Kana learning tools, practice games, and learner progression.

## Implemented

These features exist in the repository; this is not a claim that every edge case has been tested.

- [x] User registration, login, profiles, and learning settings.
- [x] Centralized XP, levels, ranks, and achievement infrastructure.
- [x] Unit 1: six lessons, practice questions, lesson challenges, prerequisites, and saved completion.
- [x] Unit chooser, progress display, and lock reasons.
- [x] Unit 1 assessment: 15 questions, 80% passing score, and saved passes that survive failed retakes.
- [x] Units 2 and 3: six lessons each, vocabulary/grammar references, and unit assessments with level AND previous-unit completion requirements.
- [x] Unit 1 vocabulary and grammar references for Lessons 1–5.
- [x] Vocabulary list and flashcards with lesson filters and shuffle.
- [x] Hiragana and Katakana learning pages with pronunciation, stroke-order viewing, writing practice, and an original picture-and-sound mnemonic for each of the 46 basic kana (`src/data/kanaMnemonics.ts`; voiced, contracted and extended kana build on these, so they have none).
- [x] Hiragana and Katakana Speed Quizzes and character-performance statistics.
- [x] Kana Review sessions using the existing character-statistics system.
- [x] Course-linked Kanji reference, search/filters, per-user progress, shared flashcards, KanjiVG stroke animation, one shared flip card for kanji pages, the flashcards screen and lesson pop-ups (detail pages add How to Draw / Write It! / Words tabs on one screen, Previous/Next within the chosen level and unit; source notes sit outside the card), and meaning/reading/vocabulary practice (10 verified characters).
- [x] Dashboard (styled as Home island's notice board: each section a sheet pinned to a wooden board) and English game section.
- [x] Island map, the Japanese learner's home page (`/`; the old `/map` address redirects there; the dashboard is a step off it at `/dashboard`, linked from the map, the menu and the Home island), linked from the strip at the top of the dashboard and other hub pages ( which shows each page's island as grown on the map): Home in the middle with Lessons, Practice, Games, Review, Kanji and Kana islands around it. An island opens a panel with its pages. Islands the learner has not reached are in fog until enough lessons (Practice 1, Review 2, Games 3) or Unit 1 (Kanji) are done; their pages stay reachable. Places off the ring are always open: Achievements at the onsen (an ema plaque on the rack for each badge), Progress on Mt Fuji (the JLPT climb, N5 at the foot to N1 at the summit, with the level picker, mock exam and statistics), Community at the harbour (friends, messages, leaderboard; a boat moors for each friend who studied today) and Assistant at the tea house (Ask sensei, opening the study assistant). The map has its own time of day, separate from the site theme: it follows the learner's clock (dawn 5–8, day 8–16, dusk 16–18, night otherwise; `nihon-web/src/lib/timeOfDay.ts`), or a time picked on the Time island (a bell tower with a moon-viewing deck), remembered in the browser. Islands grow with progress (`nihon-web/src/lib/islandGrowth.ts`): Lessons' pagoda gains tiers with lessons completed, Practice grows a corner per skill with its own sessions (listening: wind chime, water basin, deer scarer; speaking: a stage; reading: a pavilion with books), Games becomes a festival with Particle Drop games (lanterns lit, food stall, taiko, goldfish pool, fireworks at night), Review's gravel garden is raked further with cards learned and gathers moss and rocks with mature cards, with a fallen maple leaf for every 5 cards due today, Kanji gains scrolls with kanji mastered, Kana's cherry tree blooms with kana mastered, and Home's torii grows with each JLPT level completed, with a sheet on its notice board for each; Fuji's checkpoint lanterns light as levels are completed. Rules in `nihon-web/src/lib/islandMap.ts`.
- [x] Island cast and traveller: each island has a character (`nihon-web/src/lib/cast.ts`, drawn in `src/components/cast/`) who greets the learner in the island strip of its hub pages with a line of the day (`src/lib/castLines.ts`), speaks in that island's empty states and at the end of lessons, games and practice rounds, and reacts to right and wrong answers (Sensei answers in the study assistant): Kon the shrine fox (Home), Hakase the owl (Lessons), Tama the cat (Practice), Pon the tanuki (Games), Zen the monk (Review), Tsuru the crane (Kanji), Chun the sparrow (Kana), Kurama the tengu (exams), Hato the pigeon (Community), Sensei (Assistant) and Momo the snow monkey (Achievements). The learner's traveller stands on the island of each hub page's strip, and on the map walks the bridges to the island picked, or takes the ferry to an outlying place (`src/lib/traveller.ts`). Unit assessments are a trial at Kurama's dojo, sealed 合格 when passed; the mock exam is a climb up Fuji, a station per section, the traveller climbing as questions are answered (`src/lib/fujiTrail.ts`). `/dev/cast` (development builds only) shows every character in every mood.
- [x] Messages between learners (by exact username, with block and report), Help & support requests with an admin support inbox, and a study assistant chat (migration `011_communication.sql`).
- [x] Privacy policy at `/privacy` (readable signed out; linked from sign-in, sign-up and Settings). The text is data in `nihon-web/src/content/privacyPolicy.ts`: keep it true to what the code collects, and fill in `OPERATOR` (your name and a contact email) before launch.
- [x] Database backups: `npm run db:backup` (compressed `pg_dump` plus every table's row count from the same snapshot, newest 14 kept in `backups/`), `npm run db:verify-backup` (restores the newest into a temporary database and checks every count, then drops it) and `npm run db:restore -- <file> <new database>` (never overwrites the live database). Settings: `PG_BIN`, `BACKUP_DIR`, `BACKUP_KEEP` (see `nihon-api/.env.example`).
- [x] Profile pictures (migration `026_avatars.sql`): uploaded in Settings → Profile, cropped and shrunk in the browser, then re-encoded by the API (`sharp`) to one 128×128 WebP of a few KB with all metadata (camera, GPS) removed. Stored in PostgreSQL (`user_avatars`, one per learner, replaced on upload, deleted with the account; the original is never kept) and served at a random, unguessable address (`/api/avatars/<key>.webp`, cached for a year, new on every upload). Shown wherever the name is: profile, public profile, friends list.
- [x] Settings page (`/settings/:section`): Profile, Learning, Privacy & friends (choices save as they change), Blocked learners, Account & security; warns before leaving a section with unsaved changes. Old `/profile?tab=settings` links redirect.
- [x] Admin area: grouped sidebar (People / Content / System) with counts of open reports and unread support requests; an overview with "Needs attention"; **Content** at `/admin/content/:section` with tabs for availability, the question bank and the lesson editor (old `/admin/questions` and `/admin/lessons` addresses redirect); administrators can email a learner a password-reset link (optionally signing them out everywhere), recorded in the audit log.
- [x] Moderation and lesson editing (migration `025_moderation_and_lesson_edits.sql`): an admin **Audit log** of every administrator action; **Reports** grouped per learner (a learner reported by 3 different learners in 30 days is flagged), resolved together by dismissing, warning (sent to the learner as a support message) or suspending, with every reporter answered; a **Lesson editor** with drafts, preview, publish and restore original. Published edits are fetched when the site starts (`GET /api/site/lesson-edits`, cached in the browser) and applied to every page; new lessons and kanji still come from the importer. *Export published edits* downloads them for `node scripts/course-import/apply-lesson-edits.mjs <file>`, which writes them into `shared/course/lessons.json` (Units 1–3 are listed for editing by hand).
- [x] Gamification (migration `027_gamification.sql`): XP from every kind of study (lessons, unit assessments, daily review, cleared mistakes, kanji practice, listening/speaking/reading sessions, mock exams, speaking tests, the daily goal), with daily limits on repeatable activities (all amounts in `nihon-api/src/gamification/xpRules.ts`); levels with no top (each costs 50 XP more than the one before; levels 1–6 unchanged); 30 achievements in 8 categories with progress (rules in `achievementRules.ts`), checked after any XP award and when a friendship starts; level-up notifications; an **Achievements** page (`/achievements`, `/achievements/xp`) with level, ranks, achievements by category and ways to earn XP; a level card on the profile. A **"+XP" pop-up** appears during any activity: every API response with a `reward` (XP, new level or rank, achievements unlocked) is shown by `components/XpToast.tsx` via the shared axios client; quick rewards (daily review) add up into one total, and nothing shows once a daily limit is reached.
- [x] Friends, part two (migration `024_social.sql`): block and report from a profile and a blocked list in Settings; opt-in friend suggestions (friends of friends, same course level); an activity feed with cheers; nudges; friend challenges (most XP or lessons in 3 or 7 days); friend streaks; opt-in "studying now". Settings → *Friends and activity* holds the three opt-in choices.
- [x] Daily review follow-ups (migration `030_srs_suspended_cards.sql`): **Your deck** (`/srs/deck`) lists every card with its status (new, learning, mature, hidden) and next review, with search and filters; a card can be **hidden** (left out of reviews and counts, kept in the deck with its progress so syncing a lesson never re-adds it; stored as `suspended_at`) from the deck or mid-review, and shown again. **Review ahead**: once today's cards are done, studied cards due within 24 hours can be reviewed early (`REVIEW_AHEAD_HOURS`). A kanji's page has **Add to daily review**.
- [x] **Particle Drop** (`/games/particles`, migration `029_particle_drop.sql`): fill the missing particle (は, が, を, に, で, へ, と, も, の) in sentences from the learner's finished lessons, 10 per round, 15 seconds each, by click or keys 1–4; faster answers and streaks score more. Gaps are found where a phrase-final particle in the Japanese matches a separate particle word in the romaji, so は inside a word is never a gap (`nihon-web/src/lib/particleDrop.ts`); に/へ are never offered against each other. Rounds are balanced: a sentence with several particles asks its least common one, and particles take turns, at most 3 of one per round (about one of each particle per round on the full N5 course). A round is saved as a practice session (game XP, statistics, streak) and answered sentences go to the mistake notebook. N5 only for now: N4 examples have no spaces or romaji to find particles reliably. Admins can switch it off under content availability.
- [x] **Island Errands** (`/games/errands`, migration `032_island_errands.sql`): a top-down village game. Walk Festival Village (まつりむら) with WASD/arrow keys or a touch pad, talk to the island cast with E and run three N5 errands in Japanese: buy bread for Pon (を, counting), deliver Hato's letter (〜は どこですか, の), and order Zen's tea by building the sentence from word tiles. Wrong replies get an in-character reaction and a hint, then the question again; English can be shown or revealed per line. Each errand opens a gate to the next area; the last lights the festival lanterns. A finished errand is saved as a practice session (game XP, streak; first tries only). Progress is saved in the browser. Rules in `nihon-web/src/lib/errands/` (pure, tested in `scripts/verify-island-errands.mjs`), the village's content in `nihon-web/src/data/errands/`; more game ideas in `game.txt`. Admins can switch it off under content availability.
- [x] **Village square** (`/village`, from the menu, the dashboard and the Home island): the whole island cast stands in front of their buildings in a walkable square (same engine as Island Errands). Talking to a villager gives their news from the learner's own data, in Japanese with English, and links to their part of the site: Zen counts the review cards due, Hato reports unread messages and friend requests, Hakase points to the next lesson, Kon shows today's study minutes, Momo the streak, Kurama the mistakes before an exam; Pon, Sensei, Tsuru and Chun lead to games, the study assistant, kanji and kana. A **!** marks a villager with news. **Today's errands** are the day's study plan from real activity: clear the review cards, finish a new lesson, do a listening/speaking/reading round, reach the daily goal; each is ticked from today's XP, review and goal (whatever page it was done on), and each one done lights some of the square's lanterns. It's laid out on Island Errands' village with no gates, seen 2.5D (a tilted ground in perspective, buildings as 3D boxes, people and props as upright cards), and each building is drawn as what it is (the school's clock, the shrine's torii, the post office's postbox, the onsen's steam…). The learner's own house carries their name and its door opens their profile. Shift runs; Tab opens the dashboard and M the island map, and the same key comes back. Each part of the data loads and fails on its own; the walk loop only runs while a direction is held. Rules in `nihon-web/src/lib/village/` (tested in `scripts/verify-village.mjs`), the square's layout in `nihon-web/src/data/village/`.
- [x] Kana and kanji in the mistake notebook (migration `028_character_mistakes.sql`): wrong kana answers (speed quiz, kana review) and wrong kanji practice answers join the notebook and clear after 2 right in a row, like other mistakes; a **Weak characters** tab lists kana and kanji the learner has missed and still answers below 85% (`WEAK_ACCURACY` in `character-progress.ts`), mastered ones included, weakest first. Weak kana are drilled there by typing the reading (graded by the server, so accuracy really improves); each weak kanji opens its practice.
- [x] Learning records (migration `020_learning_records.sql`):
  - **Daily review** (`/srs`): spaced repetition (SM-2 style: Again / Hard / Good / Easy) for the words and kanji of completed lessons, at most 5 new cards a day (`MAX_NEW_PER_DAY`; reviews of studied cards are never capped), with a "due today" tile on the dashboard. The scheduler is pure (`nihon-api/src/learning/srsScheduler.ts`).
  - **Mistake notebook** (`/mistakes`): wrong answers from lesson challenges, unit reviews, assessments and mock exams; cleared after two right answers in a row. An assessment's right answers stay hidden (and can't be practised) until the learner passes it.
  - **Mock exams** are graded and saved on the server, with history; they count as practice and toward the streak.
  - **Daily goal**: active study time on learning pages (visible page, input in the last 90 s), reported about once a minute; the server never credits more than the time that really passed. Shown against the goal in Settings.
  - **Statistics overview**: study time, lessons per week, assessments, kanji mastery, reviews, mistakes, mock exams, practice and speaking results.
- [x] Unit reviews use only the question bank, never the unit assessment's questions.
- [x] Lesson data split by use: practice, challenge, concept and objectives of imported units load per unit when a lesson opens (`nihon-web/build-tools/courseLessonSplit.ts`); the rest of `shared/course/lessons.json` stays in the main bundle, so the other pages read it at once.
- [x] N4 complete: 9 units (54 lessons, 147 new kanji, 250 in the course), unit assessments, an N4 mock exam and a review question bank (migration `021_n4_review_bank.sql`). Sources live in `docs/curriculum/n4/sources/`; listening, speaking and reading practice come from the lessons.
- [x] N3 complete: 9 units (54 lessons, 270 new kanji, six per content lesson, 520 in the course), unit assessments, an N3 mock exam (40 questions, 60 minutes) and a review question bank (migration `031_n3_review_bank.sql`). Sources live in `docs/curriculum/n3/sources/`. N3 drops romaji and keeps furigana on every kanji. Not yet reviewed by a teacher.

### Study assistant configuration

The study assistant answers through a provider chosen by environment variables in `nihon-api/.env`:

| Variable | Effect |
| --- | --- |
| `ANTHROPIC_API_KEY` | When set, the assistant uses Claude. Without it, the offline course helper answers by searching lesson vocabulary and grammar. |
| `ASSISTANT_PROVIDER` | `claude` or `course` to force a provider. |
| `ASSISTANT_MODEL` | Claude model id; defaults to `claude-opus-5-5`. |

Each learner can send 40 assistant messages per hour. Administrators can switch Messages and the study assistant off under Manage content; Help & support always stays open.

### Speaking test configuration (N3 and above)

The speaking test grades free answers and read-aloud as described in [GRADING.md](GRADING.md). Both services are optional; the test says what it can grade without them.

| Variable | Effect |
| --- | --- |
| `AZURE_SPEECH_KEY` | Azure Speech resource key. With the endpoint below, recordings are sent to Azure for pronunciation, fluency and (read-aloud) completeness scores. Without them, the browser's speech recognition provides the transcript and delivery isn't scored. The same key also scores English speaking practice (British English, up to 100 sentences per learner a day); without it, English speaking is checked by the browser as before. |
| `AZURE_SPEECH_ENDPOINT` | The resource's short-audio recognition URL, e.g. `https://<resource>.cognitiveservices.azure.com/stt/speech/recognition/conversation/cognitiveservices/v1`. |
| `SPEAKING_GRADER` | `claude` or `off`. By default the AI grades content whenever the assistant would use Claude (`ANTHROPIC_API_KEY` set). Without it, only read-aloud tasks can be graded. |
| `SPEAKING_GRADER_MODEL` | Claude model id for grading; defaults to `claude-opus-5-5`. |

Each learner can have 30 answers graded per day. Recordings are never stored.

### Accounts and security configuration

Copy `nihon-api/.env.example` to `nihon-api/.env` (and, for a deployed web app, `nihon-web/.env.example` to `nihon-web/.env`). `.env` files are never committed.

| Variable | Effect |
| --- | --- |
| `PORT` | API port (default 5000). |
| `CORS_ORIGINS` | Comma-separated web app address(es) allowed to call the API from a browser. Required in production; local Vite addresses in development. |
| `APP_URL` | The web app's address, used in links sent by email (default `http://localhost:5173`). |
| `TRUST_PROXY` | Number of proxies in front of the API, so rate limits see the real client address (default 0). |
| `JWT_SECRET` | Signs sign-in tokens; a long random value. Changing it signs everyone out. |
| `SMTP_URL`, `MAIL_FROM` | Email for password reset and confirmation, e.g. `smtps://you%40gmail.com:app-password@smtp.gmail.com:465` (write `@` in the user name as `%40`) and `Lingora <you@gmail.com>`. Without `SMTP_URL`, emails are printed to the API console (development only); production refuses to start without it, and `SMTP_URL` needs `MAIL_FROM`. The API logs at start whether the mail server accepts the sign-in; `npm run mail:test -- you@example.com` (in `nihon-api`) sends a test email. |
| `VITE_API_URL` (web) | The API's address for a deployed build, e.g. `https://api.example.com/api`. |
| `GOOGLE_CLIENT_ID` | Turns on "Continue with Google" (sign-in, registration and Settings). The web app reads it from the public site settings, so it's set only here. |
| `SHARED_STATE` | `postgres` (default in production) or `memory` (default in development): where rate limits, Google sign-in nonces and live-update delivery live. Use `postgres` whenever more than one API process runs. |

What's in place:

- **Sessions are revocable.** Every token carries the account's token version. Changing or resetting the password, or *Sign out on all devices* (Profile → Settings → Account security), raises it, so every older token stops working and live connections close. A browser holding a revoked token is signed out with an explanation.
- **Password reset and email confirmation** use single-use links (1 hour and 48 hours) stored only as SHA-256 hashes. The reset form answers the same way whether or not an address has an account. A reset also confirms the address. Unconfirmed accounts can use the site; a dashboard banner offers to resend the link.
- **Rate limits:** sign-in 10 tries per account and 50 per address every 15 minutes; registration 10 per hour per address; reset requests and link use limited per address, and at most 3 emails an hour per account. Limits are counted in the shared state (`SHARED_STATE`), so they hold across several API processes.
- **CORS** only allows the configured web app address(es). **Security headers** on API responses: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, a deny-all `Content-Security-Policy`, `Permissions-Policy`, and HSTS in production.
- **Sign in with Google** checks Google's ID token with Google's library (signature, this app as audience, issuer, expiry, at most 1 hour) and requires a one-time nonce from the API inside it, so a captured token can't be replayed. Accounts are matched by Google's permanent account id, never by email. An existing account with the same email is linked automatically only when Google confirmed the address and the account's own email is confirmed, and never for administrators; otherwise the learner signs in with the password and connects Google in Settings. Google can only be disconnected while the account also has a password; Google-only accounts add one through *Forgot password*.
- **Setting up Google sign-in:** in Google Cloud Console, configure the OAuth consent screen (app name, support email; a privacy policy URL before going public), then *Credentials → Create credentials → OAuth client ID → Web application*. Under *Authorized JavaScript origins* add the web app's addresses (for local development both `http://localhost` and `http://localhost:5173`). No redirect URI is needed (the button uses a popup). Put the client id in `GOOGLE_CLIENT_ID` and restart the API.
- **Several API processes** (a load balancer, or a host that scales the API): set `SHARED_STATE=postgres` (the production default). Rate limits and Google sign-in nonces are then kept in PostgreSQL (migration `023_shared_state.sql`), and live updates go through PostgreSQL `LISTEN`/`NOTIFY`, so an event reaches a learner's tab whichever process holds it; *Sign out on all devices* closes streams on every process. No extra service is needed.
- **Behind a proxy**, live updates (`GET /api/events`, server-sent events) must not be buffered and need a long read timeout. The API sends `X-Accel-Buffering: no`, which nginx honours; for nginx also set `proxy_read_timeout 1h;` (and `proxy_http_version 1.1;`) on that location. Other proxies: turn response buffering off for `/api/events`. Set `TRUST_PROXY` to the number of proxies.
- **The web app's own headers** come from whatever hosts the built files. Set at least `Content-Security-Policy` (the theme script in `index.html` is inline, so allow it by hash; `img-src` must include the API's address for profile pictures), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` allowing `microphone=(self)`, and HSTS. For Google sign-in the policy must allow `https://accounts.google.com/gsi/client` (script), `https://accounts.google.com/gsi/` (frame and connect) and `https://accounts.google.com/gsi/style` (style), and a `Cross-Origin-Opener-Policy` header, if any, must be `same-origin-allow-popups`.

## Prioritized to-do list

### 1. Reliability and release readiness

- [x] Put existing verification scripts behind documented test commands; replace the backend's placeholder `npm test` (see Project checks).
- [x] Add CI checks for frontend lint/build, backend type checking, and automated tests (`.github/workflows/ci.yml`).
- [ ] Update navigation tests for the unit chooser and unit-specific return links, including refresh and direct URLs.
- [ ] Add regression tests for duplicate XP requests, concurrent submissions, locked lesson access, assessment scoring, and failed retakes after passing.
- [ ] Verify progress across refresh, logout/login, and multiple devices; keep the backend authoritative.
- [ ] Test failed saves, slow networks, and retries without losing answers or silently marking work complete.
- [ ] Audit account authorization, input validation, authentication rate limiting, and session expiry.
- [ ] Document environment variables with safe examples, local setup, migrations, and database backup/restore procedures.
- [ ] Review credentials previously included in documentation; rotate any real exposed credentials and assess Git history separately.

### 2. Finish the Unit 1 learning experience

- [ ] Review all six lessons and the assessment for natural Japanese, accurate readings/translations, and unambiguous answers.
- [ ] Extend vocabulary and grammar references to Lesson 6 using its actual content.
- [ ] Review assessment feedback so learners understand mistakes and can revisit the relevant lesson.
- [ ] Check that prerequisites and available XP provide a smooth path without progression dead ends.
- [ ] Audit Kana examples and verified stroke-data coverage, including compound Katakana; retain honest unsupported states and attribution.
- [ ] Verify pronunciation support and graceful fallback across browsers and devices.

### 3. Usability and accessibility

- [ ] Test the learning flow on desktop, tablet, and mobile, including long Japanese text.
- [ ] Audit keyboard navigation, focus indicators, screen-reader labels, contrast, and reduced-motion support.
- [ ] Test writing practice with mouse, touch, and stylus, including resizing without misaligned strokes.
- [ ] Add optional Kana row/group selection to the existing Speed Quiz without duplicating data or statistics.
- [ ] Clarify session answer streaks versus daily learning streaks; add personal-best displays using existing records where available.
- [x] Daily learning streaks: graded learning work counts, in the learner's time zone (migration `012_learning_streaks.sql`).
- [x] Finished listening, speaking, reading and mock-exam sessions count toward the streak (`POST /api/activity/practice`, migration `013_practice_sessions.sql`).
- [x] Admin overview learning analytics: active learners, daily actives, unit funnels and pass rates, drop-off points, practice volume (`GET /api/admin/analytics`).
- [x] Light-theme contrast meets WCAG AA (overrides at the end of `src/index.css`).
- [ ] Connect the existing daily-goal setting to meaningful daily activity tracking; avoid rewarding idle time or repeated clicks.
- [x] Add a persisted light/dark/system theme (`src/lib/theme.ts`; colours from `scripts/build-palette.mjs`: the island map's washi palette in light, a cool blue-grey night in dark).

### 4. Expand the course deliberately

- [ ] Have a Japanese teacher review the adapted Unit 2/3 curriculum, examples, and assessment distractors.
- [ ] Gather learner feedback on the difficulty and pacing of Units 2–3 before planning further units.
- [ ] Keep placeholder lessons and assessments non-playable and excluded from completion until real content is ready.
- [ ] Expand Kanji only with reviewed course vocabulary and verified stroke assets; preserve source attribution.
- [ ] Add listening and reading practice tied to taught material, with real audio or clearly identified supported TTS.

### 5. Later enhancements

- [ ] Design vocabulary practice and spaced repetition after defining learning outcomes and persistence rules.
- [ ] Consider additional question types within the existing Review architecture.
- [ ] Evaluate password recovery and email verification against existing authentication and email infrastructure.
- [ ] Document deployment, monitoring, error reporting, and recovery procedures before public release.

## Development guardrails

- Reuse authentication, XP, levels, lesson progression, and quiz systems.
- Keep Kana learning separate from game accuracy/mastery statistics.
- Review answers must continue updating the same character statistics as Speed Quiz.
- Do not award automatic XP or mastery for vocabulary/grammar browsing or flashcards.
- Unit unlocking requires BOTH the required level and previous-unit completion.
- Preserve successful assessments across failed retakes and existing user data across migrations.
- Do not invent stroke paths, audio, or placeholder educational content.
- Community, messaging, social feeds, and notifications are outside the current roadmap.

## Project checks

From the repository root:

```sh
npm test            # everything below
npm run test:unit   # unit tests of both projects (no database, no browser)
npm run test:db     # the API's database checks, on temporary tables (rolled back)
npm run test:api    # API tests, on temporary copies of every table (rolled back)
npm run test:e2e    # browser tests against the web dev server (fake API answers)
```

- The database checks and API tests use the database in `nihon-api/.env` (migrated) and leave it unchanged. One test starts two real API processes and creates accounts; it runs only with `DISPOSABLE_DATABASE=1`, which you should set only for a throwaway database (CI does).
- Browser tests need the web dev server running (`npm run dev` in `nihon-web`) and Playwright's browser installed once: `npx playwright install chromium` (or point `BROWSER_EXECUTABLE` at an installed Chrome).
- In each project: `npm run lint` and `npm run build` (web; the build includes type checking), `npm run typecheck` and `npm test` (API).
- Tests live in `tests/` (`tests/run.sh` runs them). API tests are generated from `tests/api/make-*.cjs` into `tests/api/generated/` on each run.

**CI** (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request: lint, build and unit tests for the web app; type checking, unit tests, a new PostgreSQL built from the migrations, the database checks and the API tests for the API; and the browser tests. A new database can be built from the migrations alone (`000_base_schema.sql` creates the tables that predate them).

See [unit progression documentation](nihon-api/UNIT-PROGRESSION.md) for the unit rules.
