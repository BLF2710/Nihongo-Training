# Manual testing list

Features that pass the automated tests (`npm test` in `nihon-web`) but still need a person to try them in a real
browser: sound, microphones, feel. Tick an item off, or note what went wrong, after trying it. Remove items once
they're tested and fixed.

## Japanese: Reading (`/reading`)

Added 2026-12-04. All 22 review passages (N5 Units 6–9, N4, N3) are open from the start and use the same question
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

Added 2026-12-04. 27 scripts (one per unit, N5–N3), read aloud with browser voices; linked from Japanese Listening.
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
