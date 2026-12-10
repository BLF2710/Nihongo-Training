# Credits and sources

Everything this project takes from the internet, kept so it can be credited when the project is finished. Add a line
whenever something new is used: assets, data, texts, or web pages read to write course content (even when nothing is
copied). Give the link, what it was used for, and the licence where there is one.

Detailed licence notes that already live elsewhere are linked, not repeated.

## Data

| Source | Used for | Licence |
|---|---|---|
| [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) and [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), © James William Breen and the EDRDG, fetched through [kanjiapi.dev](https://kanjiapi.dev/) | Kanji meanings, readings, stroke counts; word spellings (`shared/kanji.json`, `shared/course/kanji-facts.json`) | CC BY-SA 4.0 ([details](../shared/README.md)) |
| [KanjiVG](https://kanjivg.tagaini.net/), © Ulrich Apel and KanjiVG contributors | Kana and kanji stroke diagrams (`nihon-web/public/kanjivg/`, `kanaStrokes.json`, `kanjiStrokes.json`) | CC BY-SA 3.0 ([details](../nihon-web/public/kanjivg/ATTRIBUTION.md)) |

## Grading and levels

The standards and methods the grading system is built on ([GRADING.md](../GRADING.md),
[SPACED_REPETITION.md](../SPACED_REPETITION.md)). Only the names were written down when that work was done, not the pages
read, so the links below are each standard's official home.

| Source | Used for | Notes |
|---|---|---|
| [JF Standard for Japanese-Language Education](https://www.jfstandard.jpf.go.jp/), the Japan Foundation | Speaking and writing grading: target levels A1–C2, Can-do statements, the four-band scale | The site's descriptors are our own wording, not the official Can-do text |
| [CEFR](https://www.coe.int/en/web/common-european-framework-reference-languages), Council of Europe | English course levels (A2–C1); the level scale the JF Standard follows | |
| [JLPT](https://www.jlpt.jp/e/), the Japan Foundation and JEES | Japanese course levels N5–N1 | The N-level to JF-level mapping is our own design choice |
| [SM-2](https://super-memory.com/english/ol/sm2.htm), Piotr Woźniak (SuperMemo) | Flashcard scheduling (a variant of it, `nihon-api/src/learning/srsScheduler.ts`) | |
| [FSRS: The Algorithm](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm), the open-spaced-repetition project (read 2026-12-10) | The optional FSRS-4.5 scheduler (`nihon-api/src/learning/fsrs.ts`): formulas and default parameters | FSRS builds on MaiMemo's DHP model; the page states no licence. Capping stability after a lapse and seeding FSRS from an SM-2 interval are our own choices |

Services the grading calls (credited as providers, not content):

| Service | Used for |
|---|---|
| [Azure AI Speech pronunciation assessment](https://learn.microsoft.com/azure/ai-services/speech-service/how-to-pronunciation-assessment), Microsoft | Pronunciation, fluency and completeness scores (English speaking, Japanese speaking test) |
| [Claude](https://www.anthropic.com/claude), Anthropic | Task, coherence, vocabulary and grammar grading of the speaking test |
| Web Speech API (the browser's speech recognition) | The simpler speaking checks (N5–N4, English practice) |

## 3D models

| Source | Used for | Licence |
|---|---|---|
| [KayKit Medieval Hexagon Pack](https://kaylousberg.itch.io/kaykit-medieval-hexagon), Kay Lousberg | English island buildings, walls | CC0 (credit not required) |
| [KayKit Forest Nature Pack](https://kaylousberg.itch.io/kaykit-forest), Kay Lousberg | Trees, bushes, grass | CC0 |
| [KayKit Adventurers](https://kaylousberg.itch.io/kaykit-adventurers) and [Character Animations](https://kaylousberg.itch.io/kaykit-character-animations), Kay Lousberg | The traveller and villagers | CC0 |
| [Kenney Pirate Kit](https://kenney.nl/assets/pirate-kit), kenney.nl | Harbour ships and boats | CC0 |
| [Quaternius Farm Animals Pack](https://opengameart.org/content/lowpoly-animated-farm-animal-pack) | Farm animals | CC0 |

More on how each pack is used: [ENGLISH.md](ENGLISH.md).

## Fonts

| Source | Used for | Licence |
|---|---|---|
| Cinzel (Natasha Raissa), self-hosted from npm | Headings on the English side | SIL Open Font License 1.1 |

## Reading passages (English course)

Real texts, credited on the page itself. Adapted texts are rewritten from the source's facts ("Adapted from …");
the classic is quoted exactly ("From …"). Sources: `docs/curriculum/english/<level>/readings.ts`.

- **GOV.UK**, Open Government Licence v3.0:
  [Standard Visitor visa](https://www.gov.uk/standard-visitor) (A2),
  [Student visa: what you can and cannot do](https://www.gov.uk/student-visa/what-you-can-and-cannot-do) (B1),
  [Flexible working](https://www.gov.uk/flexible-working) (B2).
- **Simple English Wikipedia**, CC BY-SA:
  [Bacon and eggs](https://simple.wikipedia.org/wiki/Bacon_and_eggs),
  [Great Fire of London](https://simple.wikipedia.org/wiki/Great_Fire_of_London),
  [London Underground](https://simple.wikipedia.org/wiki/London_Underground),
  [Fish and chips](https://simple.wikipedia.org/wiki/Fish_and_chips),
  [Common cold](https://simple.wikipedia.org/wiki/Common_cold) (A2).
- **English Wikipedia**, CC BY-SA:
  [1953 British Mount Everest expedition](https://en.wikipedia.org/wiki/1953_British_Mount_Everest_expedition),
  [Stonehenge](https://en.wikipedia.org/wiki/Stonehenge),
  [Gap year](https://en.wikipedia.org/wiki/Gap_year),
  [BBC](https://en.wikipedia.org/wiki/BBC),
  [Ultra Low Emission Zone](https://en.wikipedia.org/wiki/Ultra_Low_Emission_Zone) (B1);
  [Dunbar's number](https://en.wikipedia.org/wiki/Dunbar%27s_number),
  [History of penicillin](https://en.wikipedia.org/wiki/History_of_penicillin),
  [Parkrun](https://en.wikipedia.org/wiki/Parkrun),
  [Imperial Trans-Antarctic Expedition](https://en.wikipedia.org/wiki/Imperial_Trans-Antarctic_Expedition),
  [Four-day workweek](https://en.wikipedia.org/wiki/Four-day_workweek) (B2);
  [Received Pronunciation](https://en.wikipedia.org/wiki/Received_Pronunciation),
  [Gig worker](https://en.wikipedia.org/wiki/Gig_worker),
  [Dolly (sheep)](https://en.wikipedia.org/wiki/Dolly_(sheep)),
  [Representation of the People Act 1918](https://en.wikipedia.org/wiki/Representation_of_the_People_Act_1918),
  [Plain English Campaign](https://en.wikipedia.org/wiki/Plain_English_Campaign) (C1).
- **Project Gutenberg**, public domain: Jane Austen, [Pride and Prejudice](https://www.gutenberg.org/ebooks/1342),
  chapter 1, quoted exactly (C1).

## References read while writing course content

Nothing below is copied; these pages were read to check rules and to use the usual Vietnamese grammar terms.

### Vietnamese grammar explanations (English course), 2026-12-07

| Page | Checked |
|---|---|
| [IDP: sở hữu cách](https://ielts.idp.com/vietnam/about/news-and-articles/article-possessive-case) | Possessive 's; plural owners ending in -s |
| [PREP: sở hữu cách](https://prepedu.com/vi/blog/so-huu-cach-trong-tieng-anh) | Term "sở hữu cách", examples like *the nurses' room* |
| [PREP: dấu nháy đơn](https://prepedu.com/vi/blog/dau-nhay-don-trong-tieng-anh) | Term "dấu nháy đơn" for the apostrophe |
| [VietJack: sở hữu cách](https://vietjack.com/ngu-phap-tieng-anh-co-ban/so-huu-cach-trong-tieng-anh.jsp) | How Vietnamese textbooks present the possessive |
| [Britannica: a or an](https://www.britannica.com/dictionary/eb/qa/how-do-you-know-whether-to-use-a-or-an) | A / an chosen by sound (an hour, a university) |
| [Merriam-Webster: a or an](https://www.merriam-webster.com/grammar/is-it-a-or-an) | A / an chosen by sound |
| [Lời giải hay: động từ chỉ sở thích + V-ing / to V](https://loigiaihay.com/dong-tu-chi-so-thich-duoc-theo-sau-boi-v-ing-va-to-v-trong-tieng-anh-a153393.html) | Verbs of liking with V-ing / to V |
| [PREP: To V và V-ing](https://prepedu.com/vi/blog/to-v-va-ving) | Term "V-ing", *prefer V-ing to V-ing* |
| [Luật Minh Khuê: động từ theo sau là V-ing](https://luatminhkhue.vn/cac-dong-tu-theo-sau-la-v-ing-va-to-v.aspx) | Verbs followed only by V-ing (enjoy, can't stand) |

### Asset packs looked at for the English map's legends, 2026-12-10

Only looked at; nothing downloaded or used.

| Page | Licence | Checked |
|---|---|---|
| [Kenney: Cartography Pack](https://kenney.nl/assets/cartography-pack) | CC0 | Map icons in plain line art; no dragon or horse |
| [OpenGameArt: Sword in the stone (nicubunu)](https://opengameart.org/content/sword-in-the-stone) | CC0 | Glossy clipart SVG sword in a stone |
| [OpenGameArt: fantasy RPG vector art (collection)](https://opengameart.org/content/fantasy-rpg-vector-art) | CC0 (items) | nicubunu's map clipart; buildings only, no dragon or horse |
