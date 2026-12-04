# Manual testing list

Features that pass the automated tests (`npm test` in `nihon-web`) but still need a person to try them in a real
browser: sound, microphones, feel. Tick an item off, or note what went wrong, after trying it. Remove items once
they're tested and fixed.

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
