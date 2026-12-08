# Manual testing list

Features that pass the automated tests (`npm test` in `nihon-web`) but still need a person to try them in a real
browser: sound, microphones, feel. Tick an item off, or note what went wrong, after trying it. Remove items once
they're tested and fixed.

## Japanese: Reading (`/reading`)

Added 2026-12-04. All 48 passages (two per unit: N5 Units 4–9, N4, N3; the second, added 2026-12-08, is on
each unit's fifth lesson) are open from the start and use the same question
cards as English reading: the old multiple-choice questions plus true / false / not given, gap, order and "find the
sentence".

- [ ] **Typing Japanese in a gap.** With a Japanese keyboard (IME) on a laptop and a phone, type a gap answer in kana
      and in kanji (e.g. N4 Unit 9: ちかてつ and 地下鉄): both count. Pressing Enter to confirm the IME must not
      submit a half-typed answer.
- [ ] **Furigana toggle.** Turning furigana off hides it in the passage and in the "find the sentence" choices too.
- [ ] **Order and evidence on a phone.** Tapping steps, Undo, and choosing a sentence work by touch; the sentence list
      scrolls inside its card.
- [ ] **Admin edit.** In the admin lesson editor, open a review lesson (e.g. N4 Unit 1 Review), change a true / false
      answer in the "Reading passage" JSON, publish, and check `/reading` shows the change. A gap answer that isn't in
      the passage should be refused with a clear message.
- [ ] **Streak.** Finishing a passage counts as reading practice.
- [ ] **Content.** Are the new questions fair, and do the English statements match the Japanese?

## Japanese: Listen & answer (`/listen-and-answer`)

Added 2026-12-04. 54 scripts (two per unit, N5–N3; the second added 2026-12-08), read aloud with browser voices; linked from Japanese Listening.
Same player as the English page. Background: [ENGLISH-LISTENING-AUDIO.md](ENGLISH-LISTENING-AUDIO.md).

- [ ] **Voices in Edge.** A two-person conversation (e.g. N4 Unit 1, "Why Was Lee Absent?"): Mai and Ken should get
      different Japanese voices (Nanami and Keita), the right gender.
- [ ] **Voices in Chrome.** Chrome has one Japanese voice ("Google 日本語"): both speakers share it, told apart by pitch.
- [ ] **Readings.** Kanji are read by their furigana, not guessed (listen for 今日 = きょう, 三日 = みっか).
      N5 lines with spaces between phrases should still sound natural.
- [ ] **Playback and progress bar.** As for English: play, pause, back/forward a line, dragging the bar, Slower.
- [ ] **Answering.** Choice, true / false / not given, gap (type kana or kanji with a Japanese keyboard) and order.
      Afterwards the transcript appears with furigana (the Furigana switch also hides it in the questions) and an
      English switch; the summary shows under the score.
- [ ] **No Japanese voice.** In a browser without one (some Firefox installs), the player says so.
- [ ] **Streak.** Finishing a script counts as listening practice.
- [ ] **Content.** Natural Japanese at each level? Any question unfair by ear?

## English: scored speaking with Azure (`/english/speaking`)

Added 2026-12-04, switched off until `AZURE_SPEECH_KEY` and `AZURE_SPEECH_ENDPOINT` are set on the API (the same
resource as the Japanese speaking test). Without them, nothing changes: the browser checks speech as before.

- [ ] **Without the key.** The Speaking page shows "🎤 Start speaking" (browser recognition) and works as before.
- [ ] **With the key.** The button becomes "🎤 Start reading": record a sentence, press "■ Stop and score", and see
      accuracy, fluency and completeness out of 100, "Well said!" or "Not quite", and any words to work on.
      Recording stops by itself after 15 seconds.
- [ ] **Scores are fair.** A clear reading passes (accuracy ≥ 60 and completeness ≥ 80); leaving out half the
      sentence or mumbling doesn't. Adjust `PASS_ACCURACY` / `PASS_COMPLETENESS` in
      `nihon-api/src/services/speaking/english-pronunciation.service.ts` if not.
- [ ] **Silence and errors.** Saying nothing gives "Nothing was heard"; a blocked microphone gives a clear message.
- [ ] **Daily limit.** After 100 scored sentences in a day the learner is told; the limit is kept in the API's
      memory, so it resets when the API restarts.

## English: Listen & answer (`/english/listen-and-answer`)

Added 2026-12-04. 24 scripts (A2–C1, one per unit), read aloud with browser voices. Background:
[ENGLISH-LISTENING-AUDIO.md](ENGLISH-LISTENING-AUDIO.md).

- [ ] **Voices in Edge.** Open a two-person conversation (e.g. A2 Unit 1, "Meeting a New Flatmate"). Each speaker
      should get a different British voice (Edge's "Natural" ones, such as Sonia and Ryan), and the right gender.
- [ ] **Voices in Chrome.** The same script: Chrome has only "Google UK English Female/Male", so the voices sound
      older, but the two speakers should still differ.
- [ ] **Three speakers, two of one kind.** B1 Unit 6 ("A Residents' Meeting About the Park": Helen, Mr Patel, Linh)
      and C1 Unit 3 (the panel): each of the three should sound different (by voice or at least by pitch).
- [ ] **One voice only.** Firefox, or a phone: the speakers should still be told apart by pitch, and nothing breaks.
- [ ] **Playback.** Play reads the lines one after another without gaps or skipped lines; the speaker's name lights
      up and the bar fills (the line being read pulses); Pause, then Play, resumes from the start of the same line;
      leaving the page stops the voice.
- [ ] **Progress bar.** Clicking or dragging along the bar jumps to that line, both while playing (keeps playing from
      there) and while paused. ⏮ / ⏭ move back or forward one line. With the bar focused (Tab), ←/→ move a line
      and Home/End go to the start or end. At the end, Play becomes "Play again". Try dragging on a phone too.
      Seeking is by line, not by second: browser voices can't start in the middle of a sentence.
- [ ] **Slower.** Tick "Slower" mid-script: the next line is noticeably slower but still natural.
- [ ] **Long lines.** The announcement (B1 Unit 3) and the talks (C1 Units 1 and 6) have long lines: Chrome
      sometimes stops speaking after ~15 seconds of one utterance. Check every line is read to the end.
- [ ] **Answering.** Answer all questions (choice, true / false / not given, gap, order). The transcript then appears,
      the player shrinks to one row, the line being replayed is highlighted, and tapping an underlined word explains it.
- [ ] **Streak.** Finishing a script counts as listening practice: check today's streak and English statistics.
- [ ] **Fit one screen.** 1366×768 laptop and a phone: no page scrolling, before and after answering. On a phone the
      transcript box is short (about five lines) and scrolls; judge whether that's acceptable.
- [ ] **Content.** Does each script sound like real speech at its level? Are any questions unfair by ear (too much
      detail to hold in memory, numbers said too fast)?
- [ ] **Skill tabs.** Listening, Listen & answer and Speaking link to each other and keep the chosen unit.

## Island life: Japanese islands (`/islands/*`) and the English village (`/english/island`)

- [ ] **Performance.** On a low-end laptop and a phone, walk around each island for a minute: no stutter compared with
      before. Watch the frame rate in DevTools' rendering panel if unsure. Far-away residents stop moving their
      limbs (more than 24 tiles from the camera), and the birds, butterflies and other creatures share one mesh per kind.
- [ ] **Reduced motion.** With "reduce motion" switched on in the OS, residents stand still at their first stop
      and creatures don't move.
- [ ] **Residents.** On each Japanese island (Kana, Practice, Games, Lessons, Review, Fuji), residents walk their
      rounds and do their jobs (sweeping, reading, fishing, hammering and so on). Their tools sit in their hands, not
      through their bodies. A walking resident stops and lets you by when you walk up in front of them.
- [ ] **Creatures.** Sparrows and crows fly off when you walk close and come back later. Chickens scurry away.
      Butterflies, dragonflies and the sleeping cat look natural, not glitchy.
- [ ] **Talking.** Walk up to a resident with a "Talk E" label (for example the carpenter on the Games island, or the
      smith in the English village), press E: a card with their words and meaning appears at the top left. E again or
      walking away hides it. A screen reader announces "… is nearby. Press E to talk." Check the card doesn't cover
      the island's name card on a phone.
- [ ] **English village layout.** The village reads as a real place: castle hill (castle, gatehouse, towers, abbey,
      archery range), fields and crafts (windmill, pasture, blacksmith, lumbermill), village (church, well, market,
      tavern, cottages). Every door can be reached, and you can't walk through buildings, fences or standing residents.
- [ ] **Clips.** The English residents' work animations (hammering, chopping, sawing, fishing, sweeping, waving,
      cheering) play. A missing clip falls back to standing idle. `animations.glb` grew from about 150 KB to 640 KB,
      so check the first load on a slow connection.

## English map (`/` for English learners, also `/english/map`)

- [ ] **Look.** The land reads as one country with the castle, abbey, village, market town, farmstead and harbour, at
      every time of day (choose one with the Japanese map's bell tower) and in the dark theme. None is faded or says
      "being built" any more.
- [ ] **Fit one screen.** At 1366×768 and on a phone the whole land and every label shows without scrolling, and the
      top bar's chips (title on the left; crossing slider and classic dashboard on the right) don't cover the land. There's no Katakana island on
      the English map any more: it's in the strait between the two sides (below).
- [ ] **Panel.** Clicking a place opens its panel (beside the map on a laptop, a sheet at the bottom on a phone).
      Every place has "Walk in", and its page links match the doors inside it. Every page link works. Escape, × or clicking
      the sea closes it and puts focus back on the place.
- [ ] **Keyboard and screen reader.** Tab reaches every place in order; Enter opens the panel; the place names are
      read out.
- [ ] **Motion.** The windmill turns, the harbour's ship rocks, and beside the land (laptop and wider, not on phones)
      ships sail across, boats bob and gulls glide; the beacon tower (a square stone tower drawn with depth, lit top and
      shaded side, battlements and a fire on its roof, not a striped lighthouse) flickers, and glows at dusk and night. With "reduce motion" on
      everything stays still. Check the frame rate stays smooth on a low-end laptop.

## Crossing the sea: the English Isle, the Katakana island and the Japanese islands

- [ ] **Slider.** Both maps and the Katakana island have a slider at the top with three stops, "🇬🇧 English · カ ·
      日本語 🇯🇵" (EN · カ · 日本 on a phone), its knob under the stop you're at. A screen reader reads the stops as
      "Sail to the Katakana island", "Sail to the Japanese islands and learn Japanese" and so on, and the one you're
      at as "…: you are here" (it does nothing).
- [ ] **Voyage.** Pressing a stop (click, tap, Enter or Space) slides the knob over, then the voyage page
      (`/sail/<stop>?from=<stop>`) fills the screen for about two seconds: open sea, your boat under sail (facing east or
      west, the way you're sailing) and "Sailing to …" at the bottom. Between the two sides the Katakana island drifts
      past; sailing to it, it comes up ahead and stays; sailing from it, it falls behind.
- [ ] **Arrival.** Sailing to a side switches the learning language (the top bar's language menu agrees) and opens
      that side's map at `/`; sailing to the Katakana island keeps the language and opens `/katakana`. The place
      reached slides in once; reloading doesn't replay it.
- [ ] **Every way.** All six voyages work: English ↔ カ, カ ↔ 日本語, English ↔ 日本語, from the slider and from the
      boats (the English harbour's ferry, the island's two piers, the Japanese map's Kana island panel, and the
      Kana island's own boat: walk the south-west path past the review hall to the little pier, where a rowing boat
      is moored across its end, with no sea showing inside it, and "Sail").
- [ ] **Landing by boat.** A boat comes in at the dock, not the map: from the Katakana island's west pier you step
      off at the English harbour's ferry (on the long pier, beside the ferryman), from its east pier at the Kana
      island's pier. The learning language still switches. The slider still lands at the map.
- [ ] **Time of day.** The voyage's sea is at the maps' time of day (night, dawn, dusk, or the time you chose on the
      map), not always daytime.
- [ ] **Bad address.** `/sail/france?from=english` or `/sail/english?from=english` goes straight to the map.
- [ ] **Back.** The browser's Back button from a map you've sailed to doesn't land on the voyage page again.
- [ ] **Reduce motion.** With "reduce motion" on, pressing a stop arrives straight away, with no voyage.
- [ ] **Fit.** At 1366×768 and 390×844 the slider sits in the top bar without covering the islands or the land, in
      every time of day and the dark theme.

## The Katakana island (`/katakana`)

- [ ] **Walk.** You arrive on the street before the market. The island is half English (KayKit cottages, a well,
      barrels, red flags at the west pier) and half Japanese (the katakana school with its カタカナ sign and red roof,
      the review hall with ふくしゅう, cherry trees, stone lanterns, a tea garden and a torii over the street at the
      east pier); the market stands in the middle between two yatai stalls. Nothing pokes through anything else.
- [ ] **Doors.** E at the school opens `/learn/katakana`, at the review hall `/review/katakana`, at the market
      `/katakana/loanwords`; at the end of the west pier "Sail" goes to England, at the east pier to Japan.
- [ ] **People.** The ferryman (west pier), the boatwoman (east pier), the stallholder and the student say their line
      in Japanese with its English underneath; a pilgrim and a sailor walk the street.
- [ ] **Coming back.** Back from the school or the market puts you where you were.
- [ ] **Fit.** At 1366×768 and 390×844 the slider in the corner doesn't hide the doors' prompts; the touch pad works.

## The loanword market (`/katakana/loanwords`)

- [ ] **Browse.** Seven themes; each shows its words as cards with katakana, romaji, the English and the Vietnamese,
      and where the word came from when that says something (コーヒー from Dutch koffie, サッカー from soccer). 🔊 says
      the word in Japanese. "Made in Japan" explains マンション, サラリーマン, コンセント and the rest.
- [ ] **Quiz.** Choose a theme or "Every word": ten questions (fewer on a small theme), taking turns between "What does
      this word mean?" (katakana shown, with 🔊) and "Which word means this?" (English shown). Picking marks the right
      answer green and a wrong pick red, says what the word is, and "Next" goes on; the end shows your score and "Play
      again". Changing the theme starts a new round.
- [ ] **Fit one screen.** At 1366×768 and 390×844 a theme's cards and a whole question fit without scrolling the page
      (the theme chips scroll sideways on a phone).

## English: the abbey (`/english/abbey`)

- [ ] **Walk.** Walk in from the map's abbey. The church closes the north side of the square cloister walk, with the
      library tower and the scriptorium facing each other across it (their doors on their sides) and the garth's
      paths crossing at the well. Round it the graveyard, the orchard, the herb beds and the fishpond, and the low
      dry-stone precinct wall (like the farm's, not a castle wall) with a gap for the path, which doesn't hide the traveller. You can't walk through buildings, trees,
      the wall or the monks who stand still.
- [ ] **Doors.** E at the library opens the grammar summary, at the church's door the grammar lessons, at the
      scriptorium reading, and where the path leaves through the wall, at the bottom edge, the map.
- [ ] **Monks.** The librarian, scribe, abbot and gardener each say their line in English with its Vietnamese when you
      press E beside them; the sweeper walks the cloister and the fisher sits by the pond.
- [ ] **Fit one screen.** At 1366×768 and on a phone the speech card doesn't cover the place's name card.

## English: the farmstead (`/english/farmstead`)

- [ ] **Walk.** Walk in from the map's farmstead: you arrive on the lane at the west edge. The farmhouse and the barn
      stand round the gravel farmyard, the orchard behind, the walled sheep pasture (walk in by the gap) and the duck
      pond to the south. Cross the brook by the plain wooden footbridge (no red railings; two tiles wide, so you walk
      between its rails, not on them) to the windmill, its wheat
      fields with a track between them, and the hay meadow.
- [ ] **Doors.** E at the windmill opens flashcards, at the farmhouse review, and at the lane's end the map.
- [ ] **People and animals.** The miller, farmer, shepherd and cook each say their line in English with its Vietnamese;
      the woodcutter chops by the woodpile and the farmhand crosses the yard. Sheep and two black-and-white cows graze
      in the pasture, two pink pigs root by the barn, a brown horse grazes in the hay meadow (all real models, sized
      sensibly beside the people, lowering their heads now and then), chickens scatter about the yard, dragonflies
      dart over the pond. The village's sheep and the Japanese islands' sheep are the same new model.
- [ ] **Fit one screen.** At 1366×768 and on a phone the speech card doesn't cover the place's name card.

## English: the harbour (`/english/harbour`)

- [ ] **Walk.** Walk in from the map's harbour: you come down the road inland, past the harbour street and its houses,
      to the quay. Three timber piers run out into the sea; two ships are moored broadside, their wood a dark brown
      that matches the houses (not orange), and the rowing boats float with their insides showing, not full of water.
      The ships' masts don't hide the traveller anywhere on the quay or the piers.
- [ ] **Doors.** E at the Ship Inn opens listening, at the harbourmaster's lookout Listen & answer, at the road's end
      the map, and beside the ferryman "Sail" crosses to the Katakana island.
- [ ] **People.** The innkeeper, the harbourmaster and the ferryman (at the end of the long middle pier, by his boat)
      each say their line in English with its Vietnamese; the docker walks the quay, a sailor the street, and a fisher
      sits at the end of the east pier.
- [ ] **Bridges.** The English village's bridge over its river is plain timber now, not red; the Japanese islands' bridges
      are still red.
- [ ] **Fit one screen.** At 1366×768 and on a phone the speech card doesn't cover the place's name card.

## English: one home per page (the map's places)

- [ ] **The village** (`/english/island`, named "The Village"): only the church school (lessons) and the bell tower
      (today's plan, the dashboard) open pages; the castle's gatehouse, the chapel, the windmill, the forge, the
      market, the tavern and the archery range are scenery now. The shore lane's east end says "Leave" and goes
      back to the map.
- [ ] **The castle courtyard's gate** and **the market square's lane** lead back to the map, not to the village. The
      market square's tent no longer opens grammar (the abbey does).
- [ ] **The English dashboard's** "Open the map" chip (🗺, "Map" on a phone) opens the map.

## English: one landmass (the countryside round each place)

- [ ] **No sea at the edges.** In the castle courtyard, the abbey, the village, the market square and the farmstead,
      walk to every edge: beyond it are fields, low hills and scattered trees, never open sea. The village no
      longer has a sea border.
- [ ] **Roads and rivers carry on.** The lane or road you leave by runs on into the countryside (the farm lane west,
      the village lane east, the harbour road south); the village's river and the farm's brook run on past the edge.
- [ ] **The harbour** still looks out to open sea to the north, past its piers, with land to the east, west and south.
- [ ] **Farmland.** Beyond each place: grain fields edged with low hedges (each with a gap for its gate), copses
      and lone trees, and shrubs (no stones), none standing on another, on a road or blocking the way out; the
      hills sit low in the distance.
- [ ] **Performance.** The places still run smoothly on a laptop and a phone with the countryside drawn.

## Island style on every island door's page

- [ ] **Kana review** (`/review/hiragana`, `/review/katakana`): the Kana island banner, the indigo かな board, Chun's
      note above the size choice; a whole review (questions, feedback, summary) still works and fits the screen.
- [ ] **Japanese statistics** (`/statistics/japanese/…`): the Progress (Fuji) banner and the tatami 道場 board, Kurama's
      note above the tabs; every tab, the kana filters and a character's details still work. The English view is unchanged.
- [ ] **Empty screens on a board**: with no unit reached yet, Listening and Speaking (稽古 board), Unit review (庭 board)
      and the mock exam, before its level or when it isn't available (道場 board), show their note pinned to the board.

## English townsfolk portraits

- [ ] **Talking to the townsfolk.** In the castle, the market square and the other English places, walk up to Sir
      Edmund, Morwen, Wren, Bran and Kit: each talk panel shows their drawn portrait (smiling when they have news),
      not an emoji. Check them in dark mode too.
- [ ] **English lessons.** A lesson's welcome step and its "Well done" note after the challenge show Sir Edmund, not
      Hakase the owl.
- [ ] **Gallery.** `/dev/cast` (development only) shows the five townsfolk in all three moods.

## The Katakana island's banner and the loanword market

- [ ] **Banner.** `/katakana/loanwords` shows the Katakana island strip under the top bar (in Japanese and in English),
      with Chun and Wren greeting together and "The island" taking you back to /katakana.
- [ ] **Board.** The market sits on the blue-grey カタカナ board; Browse shows a theme's words in three lines each
      (katakana and the hear button; English and romaji; Vietnamese and where it came from), and a whole theme fits at
      1366×768. On a phone the words scroll inside the board. The quiz still works on the board.

## Shorter headers (Listening, Speaking, Daily review)

- [ ] **Listening / Speaking:** the title and level switch share a row; Listen & answer (or the speaking test) is a link
      after the intro (the intro hides on a phone). The start screen fits 1366×768 with a unit reached.
- [ ] **Daily review** fits 1366×768 before starting.

## Statistics (after the split)

- [ ] **Kana tab:** totals, the two script cards (choosing one changes the grid), the filters with their counts, a
      character's dialog with ← / → (wrapping round), Escape and "Practice"; Review Hiragana/Katakana opens the review.
- [ ] **English view:** totals, each game, recent games, and the empty state before any game.
- [ ] **Errors:** with the server down, "Try Again" reloads; an expired session also offers "Go to Login".

## Checked API responses (zod at the boundary)

- [ ] **Real data still loads.** Signed in with a real account that has activity: Lessons (Japanese and English), the
      Profile, Achievements, Friends, the mistake notebook (both courses), kana Practice, the daily review's summary and
      every Statistics tab show your data as before. (Checked against a scratch API on 2026-12-07; worth a look on the
      real database, where older rows exist.)
- [ ] **A broken response shows a message.** With the API stopped mid-session, or returning errors, each of those pages
      shows its own "could not be loaded" message with a retry, never a blank page.
- [ ] **Notifications (bell and page):** real notifications of each kind (friend request, accepted, support reply,
      achievement, level up, nudge, cheer, challenge) still show and open the right page; a broken reply shows "Could
      not load notifications." in the bell instead of the "rough water" page.
- [ ] **A page that still crashes** shows "This page hit rough water" with "Try again" and "Back to the map", and the
      rest of the site keeps working once you navigate away.

## Vietnamese interface (English dashboard, first area)

- [ ] **Default stays English.** A fresh browser (or one that never chose) shows the English dashboard exactly as
      before, with an EN / VI switch beside "Open the map".
- [ ] **VI switches the dashboard's own words** (greeting, buttons, the next-step card, Today, the study tools, the
      phone tabs); lesson titles, unit titles and the level name stay in English. Headings use the plain font, with the
      Vietnamese marks drawn correctly. Fits 1366×768 and 390×844.
- [ ] **The choice is kept** after a reload and applies in another open tab; EN switches back.
- [ ] **The site menu follows the choice** on the English course: the top bar (Friends, Messages, Statistics, Logout,
      the learning-language menu, the theme button's label), the side menu (with its own EN / VI switch under the
      course name), the account box, the bell's panel and "← Back".
- [ ] **Notifications in Vietnamese:** the Notifications page, the bell's list and the pop-up friend toasts (send a
      friend request from another account) say each kind in Vietnamese with "5 phút trước"-style times; a week or older
      shows a Vietnamese date. Names, support subjects and achievement titles stay as the server sends them. On the
      Japanese course, or with EN, every notification reads as before, except a nudge, which now says "time to study
      today!" (it used to say Japanese on both courses).
- [ ] **The Japanese course stays English** everywhere, menu included, even with VI chosen; switching back to English
      shows VI again.
- [ ] **English lessons in Vietnamese** (level and topic-track lessons): the header line ("Tiếng Anh A2 · Unit 2 •
      Bài 1"), the step name over the progress bar, every step heading (now "Luyện tập · Practice"), the buttons
      (Tiếp tục, Quay lại, Câu tiếp theo, Xem điểm của tôi), "Đúng rồi!" / "Chưa đúng." with the English explanation, the
      phone's conversation pages ("Câu 1–4"), the reading step's word panel, and the lesson-complete message (try one
      that levels you up). Lesson content (titles, words, sentences, questions, grammar explanations) is unchanged, and
      the grammar's own English / Tiếng Việt switch still works on its own. Fits 1366×768 and 390×844.
- [ ] **With EN, lessons look exactly as before**, including "LEVEL UP! Level 2 → Level 3" on the Japanese lessons.
- [ ] **English study pages in Vietnamese:** Vocabulary (search, "Hiện 12/40 từ"), Grammar, Grammar summary (print it
      too), Flashcards (the four grades "Quên / Khó / Nhớ / Dễ" with "sau 3 ngày · phím 3", hiding a card, the finished
      card), Review (a whole round to the score), Reading (list labels and kinds, a passage's tabs, every question type,
      the credit line), Listening and Speaking (the section buttons, a whole round, a wrong answer, the browser's speech
      check and, with Azure, the scores), Listen & answer (the player's buttons, the transcript) and the Mock exam
      (start page, the submit question, results, an unanswered question, a failed save). The title shows "Từ vựng
      Vocabulary"; course content (words, titles, passages, explanations, licence notices) stays English. Fits 1366×768
      and 390×844.
- [ ] **With EN, the study pages read as before**, apart from "1 word or phrase" / "1 grammar point" now taking the
      singular.
- [ ] **The Japanese pages that share parts stay English:** the Japanese reading and Listen & answer pages (questions,
      the player, its slider read by a screen reader), the Japanese flashcards and deck ("in 3 d", "Due in 5 h") and the
      Japanese speaking pages' microphone messages.
- [ ] **Still English with VI** (not converted yet): the Mistake notebook page's own text (its title does flip), the
      server's "no speech" message in Azure scoring, and the microphone messages from the recorder.
- [ ] **Only the dashboard, the menu, notifications, lessons and the study pages change.** Other pages stay English
      for now.
- [ ] **Screen reader:** the switch reads as "English" / "Tiếng Việt" (pressed or not), and the Vietnamese text is
      read with a Vietnamese voice.
- [ ] **Grammar in Vietnamese follows the interface:** with VI and the grammar switch never touched, Grammar, the
      grammar summary and the lessons' grammar steps show the Vietnamese explanation and the Vietnamese "why" of each
      common mistake. Choosing English on the grammar switch keeps English after that, whatever the interface. Spot-check
      a few points per level and track (A2–C1, IT, business, academic, life, earth, society): the Vietnamese uses
      textbook terms (thì hiện tại hoàn thành, quá khứ phân từ, V-ing, mệnh đề quan hệ…), the English examples stay
      inline, and the quotes are curly “ ”.
- [ ] **Wording review by a native speaker:** the `vi.ts` files in `nihon-web/src/i18n/`
      (dashboard, menu, notifications, lesson, study) and the Vietnamese grammar explanations and mistake notes in
      `docs/curriculum/english/*/unit-*.ts` are drafts.
