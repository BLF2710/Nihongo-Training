// The English study tools (lib/englishStudy.ts), English lesson edits from the admin area (data/englishLessonEdits.ts)
// and the English mock exams' import rules (scripts/english-course/mockExam.ts). Run with --experimental-strip-types.
import assert from "node:assert/strict";
import { test } from "node:test";
import { areTopicTracksOpen, englishDeckItemIds, englishPracticeOfLevel, englishProgressByLevel, englishWordId, foldForSearch, searchWords, studyGrammarOf, studyWordsOf, unitsOfLevel } from "../src/lib/englishStudy.ts";
import { languageStyleClass } from "../src/lib/languageStyle.ts";
import { courseOfUnit, unitReviewHref } from "../src/lib/unitAssessments.ts";
import { creditLineOf, originOf, readingPassagesOf } from "../src/lib/englishReading.ts";
import { britishVoicesOf, castSpeakers, voiceKindOf } from "../src/lib/englishVoices.ts";
import { fractionBefore, lineAtFraction, lineWeightsOf } from "../src/lib/listeningTimeline.ts";
import { normalizeTypedAnswer, passageSentences } from "../../shared/course/english/readingText.ts";
import { normalisedMatcher } from "../src/lib/answerMatching.ts";
import { checkEvidence, checkGap, checkOrder, checkTrueFalse, correctAnswerOf } from "../src/lib/readingQuestions.ts";
import { matchEnglishSpeech, speechScore, speechWords } from "../src/lib/englishSpeechMatch.ts";
import { buildEnglishListeningRound, buildEnglishSpeakingRound, ENGLISH_ROUND_SIZE, hasSkillMaterial, skillMaterialOf } from "../src/lib/englishSkillRounds.ts";
import { editableEnglishLesson, ENGLISH_EDITABLE_FIELDS, withEnglishEdit } from "../src/data/englishLessonEdits.ts";
import { buildMockExam, MIN_QUESTIONS_PER_SECTION, mockExamErrors, mockExamIdOf } from "../../scripts/english-course/mockExam.ts";
import { mockExam as a2MockExam } from "../../docs/curriculum/english/a2/mock-exam.ts";
import { mockExam as b1MockExam } from "../../docs/curriculum/english/b1/mock-exam.ts";
import { mockExam as b2MockExam } from "../../docs/curriculum/english/b2/mock-exam.ts";
import { mockExam as c1MockExam } from "../../docs/curriculum/english/c1/mock-exam.ts";

const word = (text, vietnamese = "từ") => ({ word: text, ipa: "/wɜːd/", partOfSpeech: "noun", vietnamese, definition: `a ${text}`, example: { english: `A ${text}.`, vietnamese: "Một từ." } });
const question = prompt => ({ prompt, options: ["a", "b", "c"], correct: "a", explanation: "" });
const lesson = (id, changes = {}) => ({
  id, slug: id.replace("english-", ""), unitId: id.split("-").slice(0, 4).join("-"), level: "A2", unitNumber: 1, lessonNumber: 1, isReview: false,
  title: `Lesson ${id}`, titleVi: "Bài", objectives: ["Learn"], vocabulary: [word("castle", "lâu đài")], grammar: [{ title: "Be", pattern: "I am", explanation: { english: "Use be.", vietnamese: "Dùng be." }, examples: [] }],
  examples: [], dialogue: [], practice: [question("p1")], challenge: [question("c1")], ...changes,
});
const first = lesson("english-a2-unit-1-hello");
const review = lesson("english-a2-unit-1-review", { isReview: true, vocabulary: [word("castle", "lâu đài")] });

test("each word is listed once, under the lesson that teaches it, not its unit's review", () => {
  assert.deepEqual(studyWordsOf([first, review]).map(item => item.id), [englishWordId(first.id, "castle")]);
});

test("a word's flashcard id is its lesson id and the word", () => {
  assert.equal(englishWordId(first.id, "castle"), "english-a2-unit-1-hello:castle");
});

test("grammar points are numbered within their lesson, and reviews are left out", () => {
  assert.deepEqual(studyGrammarOf([first, review]).map(point => point.id), [`${first.id}:grammar-1`]);
});

test("searching ignores Vietnamese tone marks and đ", () => {
  assert.equal(foldForSearch("  Bất Bình Đẳng "), "bat binh dang");
});

test("a search finds words by their English, Vietnamese or definition", () => {
  const words = [word("castle", "lâu đài"), word("bridge", "cây cầu")];
  assert.deepEqual([searchWords(words, "lau dai"), searchWords(words, "a bridge"), searchWords(words, "")].map(found => found.map(item => item.word)), [["castle"], ["bridge"], ["castle", "bridge"]]);
});

test("the flashcard deck holds the words of completed lessons only", () => {
  const second = lesson("english-a2-unit-1-family", { vocabulary: [word("mother")] });
  assert.deepEqual(englishDeckItemIds([first, second], new Set([second.id])), [englishWordId(second.id, "mother")]);
});

test("a level's units are its published ones, in course order", () => {
  const units = [{ id: "b", level: "A2", number: 2, published: true }, { id: "a", level: "A2", number: 1, published: true }, { id: "c", level: "A2", number: 3, published: false }, { id: "d", level: "B1", number: 1, published: true }];
  assert.deepEqual(unitsOfLevel(units, "A2").map(unit => unit.id), ["a", "b"]);
});

test("progress is summed per level, and levels without units are left out", () => {
  const units = [
    { id: "english-a2-unit-1", completed: true, completedLessons: 6, totalLessons: 6 },
    { id: "english-a2-unit-2", completed: false, completedLessons: 2, totalLessons: 6 },
    { id: "japanese-n5-unit-1", completed: true, completedLessons: 6, totalLessons: 6 },
  ];
  assert.deepEqual(englishProgressByLevel(units, ["A2", "B1"]), [{ level: "A2", lessonsDone: 8, lessonsTotal: 12, unitsDone: 1, unitsTotal: 2 }]);
});

test("a published English edit replaces the lesson's content and keeps its place in the course", () => {
  const edited = withEnglishEdit(first, { ...editableEnglishLesson(first), title: "Edited" });
  assert.deepEqual([edited.title, edited.id, edited.unitId, edited.lessonNumber], ["Edited", first.id, first.unitId, first.lessonNumber]);
});

test("a lesson without an edit is left as it is", () => {
  assert.equal(withEnglishEdit(first, undefined), first);
});

test("the editable part of a lesson is exactly its editable fields, the reading only where it has one", () => {
  const withReading = lesson("english-it-unit-1-read", { reading: { title: "T", kind: "article", paragraphs: ["P."], summaryVi: "S." } });
  assert.deepEqual([Object.keys(editableEnglishLesson(withReading)).sort(), Object.keys(editableEnglishLesson(first)).sort()],
    [[...ENGLISH_EDITABLE_FIELDS].sort(), ENGLISH_EDITABLE_FIELDS.filter(field => field !== "reading").sort()]);
});

const MOCK_EXAMS = [a2MockExam, b1MockExam, b2MockExam, c1MockExam];

test("every level's mock exam passes the import rules", () => {
  assert.deepEqual(MOCK_EXAMS.flatMap(exam => mockExamErrors(exam, exam.level)), []);
});

test("a mock exam section needs enough questions", () => {
  const exam = { ...a2MockExam, sections: [{ ...a2MockExam.sections[0], groups: [{ ...a2MockExam.sections[0].groups[0], questions: a2MockExam.sections[0].groups[0].questions.slice(0, MIN_QUESTIONS_PER_SECTION - 1) }] }] };
  assert.deepEqual(mockExamErrors(exam, "exam"), [`exam.sections[0] has ${MIN_QUESTIONS_PER_SECTION - 1} questions (at least ${MIN_QUESTIONS_PER_SECTION})`]);
});

test("a mock exam may not repeat a question id", () => {
  const [section] = a2MockExam.sections, [group] = section.groups;
  const exam = { ...a2MockExam, sections: [{ ...section, groups: [{ ...group, questions: [...group.questions, group.questions[0]] }] }] };
  assert.deepEqual(mockExamErrors(exam, "exam"), ["exam repeats a question id"]);
});

test("a built mock exam keeps each correct answer at its stored index", () => {
  const built = buildMockExam(b2MockExam);
  const sourceQuestions = b2MockExam.sections.flatMap(section => section.groups.flatMap(group => group.questions));
  const builtQuestions = built.sections.flatMap(section => section.groups.flatMap(group => group.questions));
  assert.deepEqual([built.id, builtQuestions.map(item => item.options[item.correctIndex])], [mockExamIdOf("B2"), sourceQuestions.map(item => item.correct)]);
});

const dialogue = [
  { speaker: "Lan", english: "Where are you from?", vietnamese: "Bạn đến từ đâu?" },
  { speaker: "Tom", english: "I'm from Leeds.", vietnamese: "Tôi đến từ Leeds." },
  { speaker: "Lan", english: "Is it far?", vietnamese: "Có xa không?" },
];
const talking = lesson("english-a2-unit-1-talk", { examples: [{ english: "I am a nurse.", vietnamese: "Tôi là y tá." }], dialogue,
  vocabulary: ["castle", "bridge", "river", "market", "abbey"].map((text, index) => word(text, `nghĩa ${index}`)) });

test("speech is compared as plain words, with contractions and small numbers written out", () => {
  assert.deepEqual(speechWords("I'm 12, I can't go!"), ["i", "am", "twelve", "i", "cannot", "go"]);
});

test("an American spelling from the recogniser counts as the British one", () => {
  assert.equal(speechScore("My favourite colour", "my favorite color"), 1);
});

test("speech that says the sentence, give or take a word, is accepted", () => {
  assert.equal(matchEnglishSpeech("Could you tell me the way to the station?", ["could you tell me way to the station"]).matched, true);
});

test("speech that says something else, or rambles on, is not", () => {
  const target = "I'm from Leeds.";
  assert.deepEqual([matchEnglishSpeech(target, ["I'm from London"]).matched, matchEnglishSpeech(target, ["I'm from Leeds and I really love it there"]).matched, matchEnglishSpeech(target, []).matched], [false, false, false]);
});

test("the best of the recogniser's guesses is the one judged", () => {
  assert.deepEqual(matchEnglishSpeech("I'm from Leeds.", ["I'm from leaves", "I am from Leeds"]), { matched: true, heard: "I am from Leeds" });
});

test("every pair of consecutive conversation lines is an exchange", () => {
  const { exchanges } = skillMaterialOf([talking]);
  assert.deepEqual(exchanges.map(({ lead, reply }) => [lead.speaker, reply.speaker]), [["Lan", "Tom"], ["Tom", "Lan"]]);
});

test("a listening question offers the right meaning among others, each once", () => {
  const [exercise] = buildEnglishListeningRound(skillMaterialOf([talking]), "vocabulary", () => 0.3);
  assert.ok(exercise.choices.includes(exercise.answer) && new Set(exercise.choices).size === exercise.choices.length && exercise.audio.length === 1);
});

test("a conversation question plays both lines and asks for the reply", () => {
  const exercises = buildEnglishListeningRound(skillMaterialOf([talking]), "dialogue");
  assert.ok(exercises.every(exercise => exercise.audio.length === 2 && exercise.audio[1] === exercise.answer && exercise.areChoicesEnglish));
});

test("speaking a reply gives the other speaker's line first", () => {
  const [first] = buildEnglishSpeakingRound(skillMaterialOf([talking]), "dialogue", () => 0);
  assert.ok(first.lead && first.speaker && first.target !== first.lead.english);
});

test("a round has at most ten exercises", () => {
  const many = lesson("english-a2-unit-2-many", { vocabulary: Array.from({ length: 15 }, (_, index) => word(`word${index}`, `nghĩa ${index}`)) });
  assert.equal(buildEnglishSpeakingRound(skillMaterialOf([many]), "vocabulary").length, ENGLISH_ROUND_SIZE);
});

test("a section without material is reported as empty", () => {
  assert.equal(hasSkillMaterial(skillMaterialOf([first]), "dialogue"), false);
});

// A topic track's reading feeds the Readings section.
const reading = { title: "Phones", kind: "article", summaryVi: "Tóm tắt.", paragraphs: [
  "Many of us [[reach for]] a phone before we get up in the morning. Then we [[scroll]] for a while.",
  "Short. Apps are [[designed|design]] to keep us looking at the screen all day long.",
] };
const reader = lesson("english-it-unit-1-phones", { level: "IT", reading,
  vocabulary: [word("reach for", "với lấy"), word("scroll", "cuộn"), word("design", "thiết kế")] });

test("a reading gives each of its sentences, with the first lesson word cut out as a gap", () => {
  const { readingLines } = skillMaterialOf([reader]);
  assert.deepEqual(readingLines.map(line => line.gap?.shown ?? null), ["reach for", "scroll", null, "designed"]);
  assert.deepEqual(readingLines[3].gap, { before: "Apps are ", shown: "designed", after: " to keep us looking at the screen all day long.", word: { english: "design", vietnamese: "thiết kế" } });
});

test("a reading's listening question plays the sentence and asks for the word in its gap", () => {
  const exercises = buildEnglishListeningRound(skillMaterialOf([reader]), "reading");
  assert.equal(exercises.length, 3);
  assert.ok(exercises.every(exercise => exercise.choices.includes(exercise.answer) && exercise.gapSentence.includes("_____") && !exercise.gapSentence.includes(exercise.answer) && exercise.areChoicesEnglish));
});

test("a reading's sentence too long for a phone's screen is not asked as a gap", () => {
  const long = { ...reading, paragraphs: [`We [[scroll]] ${"and scroll ".repeat(12)}all day.`, ...reading.paragraphs.slice(1)] };
  const answers = buildEnglishListeningRound(skillMaterialOf([{ ...reader, reading: long }]), "reading").map(exercise => exercise.answer);
  assert.deepEqual(answers.toSorted(), ["designed"]);
});

test("a reading's sentences are read aloud when they are neither too short nor too long", () => {
  const targets = buildEnglishSpeakingRound(skillMaterialOf([reader]), "reading").map(exercise => exercise.target);
  assert.deepEqual(targets.toSorted(), ["Apps are designed to keep us looking at the screen all day long.", "Many of us reach for a phone before we get up in the morning.", "Then we scroll for a while."]);
});

test("a level's lessons have no readings to practise", () => {
  assert.deepEqual([hasSkillMaterial(skillMaterialOf([talking]), "reading"), hasSkillMaterial(skillMaterialOf([reader]), "reading")], [false, true]);
});

// The English study dashboard (lib/englishDashboard.ts).
import { englishFocusUnit, englishLessonTrail, englishNextStep, englishTodayPlan, englishUnitPath, englishUnitsOfLevel } from "../src/lib/englishDashboard.ts";

const dashLesson = (slug, completed = false, allowed = true) => ({ slug, title: `Lesson ${slug}`, allowed, completed });
const dashUnit = (number, changes = {}) => ({
  id: `english-a2-unit-${number}`, number, title: `Unit ${number}`, allowed: true, completed: false, completedLessons: 0, totalLessons: 2,
  assessmentUnlocked: false, assessmentPassed: false, lessons: [dashLesson(`a2-unit-${number}-one`), dashLesson(`a2-unit-${number}-two`, false, false)], ...changes,
});

test("the dashboard only shows the chosen level's units", () => {
  const units = [dashUnit(1), { ...dashUnit(1), id: "english-b1-unit-1" }, { ...dashUnit(2), isPlaceholder: true }];
  assert.deepEqual(englishUnitsOfLevel(units, "A2").map(unit => unit.id), ["english-a2-unit-1"]);
});

test("the next step is the first open lesson of the first unfinished unit", () => {
  const step = englishNextStep([dashUnit(1, { completed: true }), dashUnit(2)]);
  assert.deepEqual([step.kind, step.href], ["lesson", "/lessons/english/a2-unit-2-one"]);
});

test("once a unit's lessons are done, the next step is its unit test", () => {
  const step = englishNextStep([dashUnit(1, { assessmentUnlocked: true })]);
  assert.deepEqual([step.kind, step.href], ["assessment", "/quizzes/english-a2-unit-1"]);
});

test("a finished level sends the learner to choose the next one", () => {
  assert.equal(englishNextStep([dashUnit(1, { completed: true })]).kind, "level-complete");
});

test("the unit to review is the one in progress", () => {
  const units = [dashUnit(1, { completed: true, completedLessons: 2 }), dashUnit(2, { completedLessons: 1 }), dashUnit(3)];
  assert.equal(englishFocusUnit(units)?.number, 2);
});

test("today's plan has the next lesson, flashcards, a review and a skill that changes by day", () => {
  const units = [dashUnit(1, { completedLessons: 1 })];
  const plan = (day) => englishTodayPlan(englishNextStep(units), englishFocusUnit(units), 3, day).map(item => item.href);
  assert.deepEqual([plan(0), plan(1)[3]], [["/lessons/english/a2-unit-1-one", "/english/flashcards", "/english/review?unit=english-a2-unit-1", "/english/listening?unit=english-a2-unit-1"], "/english/speaking?unit=english-a2-unit-1"]);
});

test("flashcards are left out of the plan when none are due", () => {
  assert.equal(englishTodayPlan({ kind: "nothing-open", href: "/lessons" }, undefined, 0, 0).length, 0);
});

test("the unit path marks finished units, the next step's unit, and units not open yet", () => {
  const units = [dashUnit(1, { completed: true }), dashUnit(2), dashUnit(3, { allowed: false })];
  assert.deepEqual(englishUnitPath(units, englishNextStep(units)).map(item => item.status), ["done", "current", "locked"]);
});

test("a finished level's path has no current unit", () => {
  const units = [dashUnit(1, { completed: true }), dashUnit(2, { completed: true })];
  assert.deepEqual(englishUnitPath(units, englishNextStep(units)).map(item => item.status), ["done", "done"]);
});

test("a unit's lesson trail marks the first open, unfinished lesson as current", () => {
  const unit = dashUnit(1, { lessons: [dashLesson("a", true), dashLesson("b"), dashLesson("c"), dashLesson("d", false, false), { ...dashLesson("e"), isPlaceholder: true }] });
  assert.deepEqual(englishLessonTrail(unit).map(item => item.status), ["done", "current", "open", "locked"]);
});

test("a level's practice lists listening, speaking and review in order, with accuracy", () => {
  const rows = [{ kind: "review", level: "A2", sessions: 2, answered: 20, correct: 15 }, { kind: "listening", level: "A2", sessions: 1, answered: 8, correct: 8 }, { kind: "speaking", level: "B1", sessions: 3, answered: 15, correct: 9 }];
  assert.deepEqual(englishPracticeOfLevel(rows, "A2"), [{ kind: "listening", sessions: 1, accuracyPercent: 100 }, { kind: "review", sessions: 2, accuracyPercent: 75 }]);
});

test("a level with no practice lists none", () => {
  assert.deepEqual(englishPracticeOfLevel([{ kind: "listening", level: "B1", sessions: 1, answered: 5, correct: 5 }], "C1"), []);
});

const unitOf = (id, completed, allowed = true) => ({ id, completed, allowed });

test("the topic tracks are locked until C1's last unit is completed", () => {
  assert.equal(areTopicTracksOpen([unitOf("english-c1-unit-5", true), unitOf("english-c1-unit-6", false), unitOf("english-it-unit-1", false, false)]), false);
});

test("the topic tracks open once C1's last unit is completed", () => {
  assert.equal(areTopicTracksOpen([unitOf("english-c1-unit-5", true), unitOf("english-c1-unit-6", true), unitOf("japanese-n5-unit-1", false)]), true);
});

test("a track unit the server already opens opens the tracks", () => {
  assert.equal(areTopicTracksOpen([unitOf("english-c1-unit-6", false), unitOf("english-it-unit-1", false, true)]), true);
});

test("English pages take the medieval look; Japanese keeps the island look", () => {
  assert.deepEqual([languageStyleClass("english"), languageStyleClass("japanese")], ["medieval", undefined]);
});

test("a unit test belongs to its unit's course", () => {
  assert.deepEqual([courseOfUnit("english-a2-unit-1"), courseOfUnit("japanese-n5-unit-4")], ["english", "japanese"]);
});

test("a failed unit test points to that unit's review in its own course", () => {
  assert.deepEqual([unitReviewHref("english-a2-unit-1"), unitReviewHref("japanese-n5-unit-4")], ["/english/review?unit=english-a2-unit-1", "/review?unit=japanese-n5-unit-4"]);
});

const sampleReading = { title: "T", kind: "article", paragraphs: ["x"], summaryVi: "v" };
const practiceReading = (unitId, key, credit) => ({ ...sampleReading, id: `${unitId}-reading-${key}`, unitId, level: "A2", glossary: [], questions: [], ...(credit ? { credit } : {}) });
const trackLesson = (unitId, key) => ({ id: `${unitId}-${key}`, slug: key, unitId, title: key, vocabulary: [], practice: [], reading: sampleReading });
const CREDIT = { publisher: "GOV.UK", title: "Page", url: "https://www.gov.uk/page", licence: "OGL-3.0", isAdapted: true };

test("every passage is open from the start, in unit order, whether or not any lesson is completed", () => {
  const passages = readingPassagesOf({ practiceReadings: [practiceReading("u1", "a"), practiceReading("u2", "b")], lessons: [trackLesson("u1", "l1"), trackLesson("u2", "l2")] });
  assert.deepEqual(passages.map(passage => passage.id), ["u1-reading-a", "u1-l1:reading", "u2-reading-b", "u2-l2:reading"]);
});

test("in each unit, real texts come first, then written ones, then lesson articles", () => {
  const passages = readingPassagesOf({ practiceReadings: [practiceReading("u1", "written"), practiceReading("u1", "real", CREDIT)], lessons: [trackLesson("u1", "l1")] });
  assert.deepEqual(passages.map(originOf), ["real", "written", "lesson"]);
});

test("an adapted GOV.UK text is credited with the Open Government Licence's own notice", () => {
  assert.deepEqual(creditLineOf(CREDIT), { isAdapted: true, licenceName: "Open Government Licence v3.0", licenceUrl: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/", notice: "Contains public sector information licensed under the Open Government Licence v3.0." });
});

const readingText = passageSentences(["The fire started in a bakery. It burned for days.", "Samuel Pepys wrote a diary! People still read it."]);

test("a gap answer is right whatever its case, spacing or closing full stop", () => {
  const gap = { type: "gap", sentence: "He wrote a ___.", answers: ["diary"], explanation: "" };
  assert.deepEqual([checkGap(gap, "  Diary. ", normalisedMatcher(normalizeTypedAnswer)).isCorrect, checkGap(gap, "book", normalisedMatcher(normalizeTypedAnswer)).isCorrect], [true, false]);
});

test("an order is right only with every step in the text's order", () => {
  const order = { type: "order", prompt: "", steps: ["a", "b", "c"], shownOrder: ["c", "a", "b"], explanation: "" };
  assert.deepEqual([checkOrder(order, ["a", "b", "c"]).isCorrect, checkOrder(order, ["a", "c", "b"]).isCorrect, checkOrder(order, ["a", "b"]).isCorrect], [true, false, false]);
});

test("an evidence answer is right when it picks the sentence, and gives that sentence's text", () => {
  const evidence = { type: "evidence", prompt: "", paragraph: 2, sentence: 1, explanation: "" };
  assert.deepEqual([checkEvidence(evidence, readingText, { paragraph: 2, sentence: 1 }), checkEvidence(evidence, readingText, { paragraph: 1, sentence: 2 }).isCorrect],
    [{ isCorrect: true, given: "Samuel Pepys wrote a diary!" }, false]);
});

test("not given is a different answer from false", () => {
  const statement = { type: "true-false", statement: "", answer: "not given", explanation: "" };
  assert.deepEqual([checkTrueFalse(statement, "not given").isCorrect, checkTrueFalse(statement, "false").isCorrect], [true, false]);
});

test("the shown right answer of an evidence question is its sentence, and of an order its steps", () => {
  const evidence = { type: "evidence", prompt: "", paragraph: 1, sentence: 2, explanation: "" };
  const order = { type: "order", prompt: "", steps: ["a", "b"], shownOrder: ["b", "a"], explanation: "" };
  assert.deepEqual([correctAnswerOf(evidence, readingText), correctAnswerOf(order, readingText)], ["It burned for days.", "a → b"]);
});

const british = name => ({ name, lang: "en-GB" });
const couple = [{ name: "Tom", voice: "male" }, { name: "Lan", voice: "female" }];

test("a voice called Female is not taken for a male one", () => {
  assert.deepEqual([voiceKindOf("Google UK English Female"), voiceKindOf("Google UK English Male"), voiceKindOf("Microsoft Sonia Online (Natural)"), voiceKindOf("Robot")], ["female", "male", "female", null]);
});

test("only British voices are cast, neural ones first", () => {
  const voices = [british("Microsoft Hazel"), { name: "Microsoft Aria Online (Natural)", lang: "en-US" }, british("Microsoft Ryan Online (Natural)")];
  assert.deepEqual(britishVoicesOf(voices).map(voice => voice.name), ["Microsoft Ryan Online (Natural)", "Microsoft Hazel"]);
});

test("each speaker gets a voice of their own kind at its natural pitch", () => {
  const cast = castSpeakers(couple, [british("Microsoft Sonia Online (Natural)"), british("Microsoft Ryan Online (Natural)")]);
  assert.deepEqual(cast, { Tom: { voiceName: "Microsoft Ryan Online (Natural)", pitch: 1 }, Lan: { voiceName: "Microsoft Sonia Online (Natural)", pitch: 1 } });
});

test("two speakers sharing the only voice are told apart by pitch", () => {
  const cast = castSpeakers(couple, [british("Microsoft Hazel")]);
  assert.ok(cast.Tom.pitch < cast.Lan.pitch);
});

test("with no British voice, speakers still differ in pitch", () => {
  const cast = castSpeakers(couple, [{ name: "Alex", lang: "en-US" }]);
  assert.deepEqual([cast.Tom.voiceName, cast.Lan.voiceName, cast.Tom.pitch < cast.Lan.pitch], [null, null, true]);
});

const timelineLines = [{ speaker: "A", text: "One two." }, { speaker: "B", text: "Three four five six [[seven]] eight." }];

test("a longer line takes a bigger share of the listening bar, counted without its marks", () => {
  assert.deepEqual(lineWeightsOf(timelineLines), [2, 6]);
});

test("a line starts on the bar after the lines before it", () => {
  assert.deepEqual([fractionBefore([2, 6], 0), fractionBefore([2, 6], 1), fractionBefore([2, 6], 2)], [0, 0.25, 1]);
});

test("a point on the bar lands on the line whose segment holds it, and the ends stay on the bar", () => {
  assert.deepEqual([0.1, 0.25, 0.9, -1, 2].map(fraction => lineAtFraction([2, 6], fraction)), [0, 1, 1, 0, 1]);
});
