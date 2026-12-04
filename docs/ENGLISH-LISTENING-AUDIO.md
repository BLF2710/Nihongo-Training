# Listening audio: browser voices now, and the alternatives

The Listen & answer pages (`/english/listen-and-answer`, and the Japanese `/listen-and-answer`) read their scripts
aloud with the **browser's own voices** (Web Speech API). This note records why, what that costs, and what could
replace it later. It is written for English; the Japanese page works the same way (see the end of "What is built now").

## What is built now

- Scripts are text: `docs/curriculum/english/<level>/listening.ts`, built by the importer into
  `shared/course/english/listening.json`. Each speaker is marked `female` or `male`.
- `nihon-web/src/lib/englishVoices.ts` (with the language-neutral `speakerCasting.ts`) casts each speaker to one of the browser's British (`en-GB`) voices:
  neural voices first (Edge's "Natural", Chrome's "Online"), a voice of the speaker's kind if the name tells
  (Sonia, Libby, Ryan, "Google UK English Female"…), and a different voice per speaker where there are enough. When two
  speakers must share one voice, or a voice is of the other kind, pitch separates them (female 1.15, male 0.85).
- `services/englishSpeech.ts` (`speakEnglishAs`) reads each line with its speaker's voice, pitch and speed (0.9, or
  0.75 with "Slower"); `components/listening/useScriptPlayer.ts` plays the lines one after another, and the player,
  progress bar and controls in `components/listening/` serve both courses.
- **Japanese:** scripts are `docs/curriculum/<n5|n4|n3>/listening.cjs` (furigana shorthand), built by
  `node scripts/import-japanese-listening.mjs` into `shared/course/japanese-listening.json`. `lib/japaneseVoices.ts`
  casts `ja-JP` voices the same way (Nanami, Keita in Edge; Kyoko, Otoya on macOS; Chrome's "Google 日本語" doesn't say
  its kind, so pitch separates speakers). Lines are spoken by their furigana reading (`speakJapaneseAs`), at 0.9 or
  0.7 with "Slower". The same alternatives below apply, with a Japanese neural voice.

## What browser voices cost

- **They vary by device.** Edge on Windows has good neural British voices (Sonia, Libby, Ryan, Thomas, Maisie);
  Chrome has two older Google UK voices; Firefox and many phones have one robotic British voice or none, in which
  case the two speakers differ only in pitch.
- **They read, they don't talk.** Even the neural ones are flat on short conversational lines: no hesitation,
  overlapping, laughter or real question intonation. Fine for learning to follow the words; weak for training an ear
  for real British speech.
- **Free and offline-friendly**, no files to store, and a script change is live at once.

## Alternative 1: neural text-to-speech, generated once and stored

Generate each script's audio once at import time with a paid neural voice service, save it as audio files, and play
the files (falling back to browser voices when one is missing). The scripts stay the source; only the sound changes.

| Service | Why it fits | Notes |
|---|---|---|
| **ElevenLabs** | The most natural conversational voices; a dialogue mode reads a multi-speaker script with turn-taking and emotion. Many British voices. | Paid per character; check the plan's licence covers publishing the audio. |
| **Azure AI Speech (Neural TTS)** | Good British neural voices (the same Sonia, Ryan, Libby as Edge) with speaking styles (e.g. "chat", "cheerful") via SSML on some voices. | Free tier of 0.5M characters a month at the time of writing; SSML lets us add pauses between turns. |
| **Google Cloud Text-to-Speech** | Solid en-GB WaveNet / Neural2 / Studio voices; simple API. | Free tier per month for WaveNet/Neural2; Studio voices cost more. |

Rough size: one or two scripts per unit across A2–C1 and the topic tracks (about 70–140 scripts of ~200 words) is
roughly **100k–150k characters** for the whole course, within or near the free tiers. As 64 kbps MP3 that is about **50–100 MB** of audio, best kept in object
storage or a CDN rather than the git repository.

How it would fit the code:

1. An import step (e.g. `scripts/english-course/listeningAudio.ts`) sends each line to the service, with the speaker's
   chosen voice, and writes `audio/english/listening/<script id>/<line>.mp3`, skipping lines whose text is unchanged
   (a hash per line).
2. `PracticeListening` gains an optional `audio` field per line; `useScriptPlayer` plays the file when present and
   `speakEnglishAs` otherwise.
3. Keys stay out of the repository (an environment variable read by the import script only).

## Alternative 2: real recordings

Real speech is the best training, but **exam audio (Cambridge, IELTS) is copyrighted** and cannot be reused. Openly
licensed sources:

| Source | Licence | Notes |
|---|---|---|
| **LibriVox** | Public domain | Volunteer audiobooks of public-domain books, many British readers. Monologue, literary; suits C1 and tracks (e.g. Pride and Prejudice, already on the Reading page). |
| **VOA Learning English** | Public domain (US government work) | Slow, clear news and features with transcripts; **American** accent, so it conflicts with the course's British English. |
| **Spoken Wikipedia** | CC BY-SA | Volunteers reading Wikipedia articles; quality and accent vary; credit and share-alike needed. |
| **Tatoeba** | Varies per recording (some CC BY, some no reuse) | Single sentences, not conversations; check each recording's licence. |

Real recordings would need their own questions written against the recording's transcript, a credit line like the
Reading page's, and hosting for the files.

## Recommendation

Keep browser voices while the scripts are being written and reviewed. When the content settles, generate the
conversations with a neural service (Azure for its free tier and the same voices Edge users already hear, or
ElevenLabs for the most natural dialogue), and add a few LibriVox extracts for C1 and the tracks.
