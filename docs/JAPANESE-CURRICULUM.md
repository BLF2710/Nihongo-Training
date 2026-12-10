# Japanese N5 Units 1–3

## Curriculum reference

Primary reference: the Japan Foundation's [IRODORI Starter (A1)](https://www.irodori.jpf.go.jp/en/starter/pdf.html) and its [English contents / Can-do and grammar outline](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_contents_en.pdf).

| App lessons | Reference topics |
| --- | --- |
| Unit 2, Lessons 1–3 | Starter Lesson 4: family, residence, and noun relationships |
| Unit 2, Lessons 4–5 | Starter Lesson 5: preferences and eating/drinking habits |
| Unit 3, Lessons 1–2 | Starter Lesson 6: requests, choices, quantities, and availability |
| Unit 3, Lesson 3 | Starter Lesson 7: home, rooms, and objects |
| Unit 3, Lessons 4–5 | Starter Lessons 7–8: locating places, people, and things |
| Both Lesson 6 reviews | Consolidation of the app's preceding five lessons |

The app's explanations, dialogues, questions, and distractors are original adaptations,
not textbook extracts. No textbook audio, images, or exercises are bundled. IRODORI's
A1 outcomes inform this beginner course; this is not a complete reproduction of
IRODORI or an official JLPT coverage/certification claim.

## Deliberate limits

- Kana-first writing with romaji support in vocabulary and grammar examples.
- Learn すんでいます as a useful phrase, without a general lesson on て-form conjugation.
- Family terms distinguish one's own relatives from respectful terms for others.
- Direct references to people use この／その／あの ひと rather than object demonstratives.
- Limit general item counts to ひとつ, ふたつ, みっつ, よっつ.
- Pair frequency あまり with a negative; explain ちょっと… as a contextual soft refusal.
- Keep existence patterns for objects (あります) separate from people (います).
- Do not add unrelated daily-action verbs, advanced conjugations, or new Kanji/stroke lessons.
- Review lessons retain the normal lesson challenge and XP mechanism. A separate
  15-question assessment is still required to complete each unit.
- No recorded listening/speaking assessment is claimed; existing reference TTS remains optional.

## Content and progression

Since 2026-12-08 Units 1–3 use the same system as every other Japanese unit. Their sources are
`docs/curriculum/n5/sources/unit-1.cjs` … `unit-3.cjs`; `node docs/curriculum/n5/sources/unit-N.cjs` writes the
lesson and assessment JSON to `docs/curriculum/n5/unit-N/`, and `scripts/import-course.mjs` checks it and adds it to
`shared/course/` and the API's assessment keys, like Units 4–9. The blueprint (`docs/curriculum/blueprint-n5.json`)
lists them as sequences 1–3. Unit 1 is the one unit with six content lessons and no review lesson
(`has_review_lesson: false`).

When they moved, the vocabulary was kept word for word, so saved flashcards (`lessonId:word`) still match, and the
assessment question ids are unchanged. Each lesson gained grammar examples, dialogue, practice and readings to meet
the importer's rules: two readings per unit, as in later units. Lesson 1 (hello) keeps its own page; its content in
the course files feeds the vocabulary reference and practice tools.

Unit access is now the same as for imported units: complete the unit before. The old level gates (Unit 2 at Level 3,
Unit 3 at Level 5, Lesson 2 at Level 2) are gone.

No database migration is needed: lesson and assessment ids are unchanged. A content review by a Japanese teacher is
recommended before describing the course as professionally reviewed.
