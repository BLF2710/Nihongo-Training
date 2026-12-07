import type { ListeningKind } from "../../../../shared/course/listening.ts";
import type { ReadingQuestionType, TrueFalseAnswer } from "../../../../shared/course/readingQuestions.ts";
import type { ReadingKind } from "../../../../shared/course/english/schema.ts";
import type { SrsGrade } from "../../api/srs.ts";
import type { EnglishListeningQuestion, EnglishSkill, EnglishSkillSection } from "../../lib/englishSkillRounds.ts";
import type { PassageOrigin } from "../../lib/englishReading.ts";
import type { IntervalAmount } from "../../lib/srsIntervals.ts";
import { selectPlural } from "../plural.ts";

// The English study tools' own words in English: vocabulary, grammar, flashcards, review, reading, listening,
// speaking and the mock exam, with the parts they share with the Japanese course (the listening player and the
// reading questions). Course content (words, sentences, titles) is data and is not translated here. This catalog
// defines the shape every other locale's must match.

const count = (amount: number, one: string, other: string) => `${amount} ${selectPlural("en", amount, { one, other })}`;
/** Where a list comes from: the chosen unit or the whole level. */
export type StudyScope = { isWholeLevel: boolean; level: string };
const scopeOf = ({ isWholeLevel, level }: StudyScope) => isWholeLevel ? `of ${level}` : "of this unit";
const placeOf = ({ isWholeLevel }: StudyScope) => isWholeLevel ? "at this level" : "in this unit";

/** A wait until a card's next review, short enough for a button: "10 min", "5 h", "3 d", "2 mo", "1.5 y". */
const INTERVAL_UNITS: Readonly<Record<IntervalAmount["unit"], string>> = { minutes: "min", hours: "h", days: "d", months: "mo", years: "y" };
/** What the browser's speech recognition reports, by its error code. */
const RECOGNITION_ERRORS: Readonly<Record<string, string>> = {
  "not-allowed": "Microphone access is blocked. Allow the microphone for this site, then try again.",
  "service-not-allowed": "Microphone access is blocked. Allow the microphone for this site, then try again.",
  "audio-capture": "No microphone was found. Connect one, then try again.",
  "no-speech": "We did not hear anything. Try again and speak a little louder.",
  network: "The speech recognition service could not be reached. Check your connection and try again.",
};

export const en = {
  frame: { course: (level: string) => `🇬🇧 English ${level}`, changeLevel: "Change level" },
  unitChooser: { label: "Unit", all: "All units", unit: (number: number) => `Unit ${number}` },
  skillSwitch: { label: "Skill", listening: "Listening", listenAnswer: "Listen & answer", speaking: "Speaking" },
  /** Shared wording for a lesson's place in the course: "Unit 2 · Lesson 3". */
  place: {
    unit: (number: number) => `Unit ${number}`,
    unitLesson: (unitNumber: number, lessonNumber: number) => `Unit ${unitNumber} · Lesson ${lessonNumber}`,
    levelUnit: (level: string, unitNumber: number) => `${level} Unit ${unitNumber}`,
  },
  goToLessons: "Go to lessons →",

  vocabulary: {
    intro: (words: number, level: string) => `${count(words, "word or phrase", "words and phrases")} from your ${level} lessons.`,
    empty: (level: string) => `${level} has no lessons yet. Choose another level to see its words.`,
    list: "Word list", chosen: "Chosen word",
    search: "Search in English or Vietnamese", searchExample: "e.g. dilemma or khó xử",
    shown: (found: number, total: number) => `${found} of ${total} shown`,
    allWords: "← All words",
    taughtIn: "Taught in", comeBackIn: "Words from your completed lessons come back in", flashcards: "Flashcards",
    noMatch: (query: string) => `No word matches “${query}”.`,
  },
  grammar: {
    intro: (points: number, level: string) => `${count(points, "grammar point", "grammar points")} from your ${level} lessons.`,
    empty: (level: string) => `${level} has no lessons yet. Choose another level to see its grammar.`,
    list: "Grammar points", allPoints: "← All grammar points", from: "From",
  },
  grammarSummary: {
    intro: (points: number, level: string) => `All ${count(points, "grammar point", "grammar points")} of ${level}, one unit at a time. Print for the whole level on paper.`,
    print: (level: string) => `Print ${level}`,
    unit: "Unit",
    pattern: "Pattern", point: "Point", example: "Example",
    lesson: (number: number) => `Lesson ${number} →`,
  },
  flashcards: {
    intro: "Words from your completed lessons come back just before you would forget them.",
    loadFailed: "Your flashcards could not be loaded.", retry: "Retry", loading: "Loading your flashcards…",
    allDone: "All done for today 🎉", nothingDue: "Nothing to review right now",
    reviewed: (reviewed: number, forgotten: number) =>
      `You reviewed ${count(reviewed, "card", "cards")}${forgotten ? `, and ${forgotten} will come back soon` : ""}. Come back tomorrow for the next ones.`,
    nothingDueDetail: "Finish a lesson to add its words, or come back when your next cards are due.",
    lessons: "Lessons →", allVocabulary: "All vocabulary",
    saveFailed: "The review could not be saved. Please try again.", hideFailed: "The card could not be hidden. Please try again.",
    status: { isNew: "New", forgotten: (lapses: number) => `Forgotten ${lapses}×`, review: "Review" },
    progress: (left: number, reviewed: number) => `${count(left, "card", "cards")} left · ${reviewed} reviewed`,
    card: "Flashcard", hear: (word: string) => `Hear “${word}”`,
    prompt: "What does it mean? Say it to yourself, then turn the card.", showAnswer: "Show answer", showAnswerKey: "(Space)",
    gradeGroup: "How well did you remember it?",
    grades: { again: "Again", hard: "Hard", good: "Good", easy: "Easy" } satisfies Record<SrsGrade, string>,
    interval: ({ unit, amount }: IntervalAmount) => `${amount} ${INTERVAL_UNITS[unit]}`,
    gradeDetail: (interval: string, key: number) => `in ${interval} · key ${key}`,
    hideQuestion: "Don't want this card?", hide: "Hide it",
  },
  review: {
    intro: (scope: StudyScope) => scope.isWholeLevel
      ? `A cumulative review: questions and words from every ${scope.level} lesson you have completed.`
      : "Questions and words from this unit's completed lessons.",
    loadFailed: "The review could not be loaded.", loading: "Loading your review…",
    empty: (scope: StudyScope) => `Complete a lesson ${scopeOf(scope)} first: its practice questions then appear here.`,
    checkFailed: "Your answer could not be checked. Please try again.",
    score: (correct: number, total: number) => `${correct} / ${total} correct`,
    perfect: "Perfect round!", notebookNote: "Wrong answers are in your mistake notebook, so you can practise them again.",
    again: "Another round →", notebook: "Mistake notebook",
    question: "Review question", position: (number: number, total: number) => `Question ${number} of ${total}`,
    progress: "Round progress", answer: "Answer:", seeScore: "See my score →", next: "Next question →",
  },
  reading: {
    intro: "Real texts from GOV.UK and Wikipedia adapted to your level, texts written for the course, and the articles from lessons.",
    empty: (scope: StudyScope) => `There are no reading passages ${placeOf(scope)} yet.`,
    origins: { real: "Real text", written: "Written for the course", lesson: "From a lesson" } satisfies Record<PassageOrigin, string>,
    kinds: {
      article: "article", email: "email", report: "report", documentation: "documentation", "blog post": "blog post", interview: "interview",
      guide: "guide", "case study": "case study", notice: "notice", message: "message", "encyclopedia entry": "encyclopedia entry",
      "health advice": "health advice", story: "story",
    } satisfies Record<ReadingKind, string>,
    list: "Reading passages",
    size: (words: number, questions: number) => `${count(words, "word", "words")} · ${count(questions, "question", "questions")}`,
    allPassages: "← All passages", views: "Read or answer", read: "Read",
    questionsTab: (answered: number, total: number) => `Questions ${answered}/${total}`, questions: "Questions",
    youGot: "You got", finishedNote: "A finished passage counts toward your streak.", another: "Read another →",
    fromLesson: "From the lesson", writtenForCourse: "Written for this course.",
    credit: { adapted: "Adapted from", original: "From", by: (author: string) => ` by ${author}` },
  },
  skill: {
    intros: {
      listening: "Hear words, sentences, conversations and readings from your lessons, then choose what you heard.",
      speaking: "Say words, sentences, replies and lines of your readings aloud. Your speech is checked in British English.",
    } satisfies Record<EnglishSkill, string>,
    progressFailed: "Your progress could not be loaded.", loading: "Loading your lessons…",
    empty: (scope: StudyScope) => `Complete a lesson ${scopeOf(scope)} first: its words, sentences and conversations then appear here.`,
    sectionsLabel: "What to practise",
    sections: { vocabulary: "Words", sentences: "Sentences", dialogue: "Conversations", reading: "Readings" } satisfies Record<EnglishSkillSection, string>,
    cannotSpeak: {
      listening: "This browser can't read English aloud, so listening practice won't work here.",
      speaking: "This browser can't read English aloud, so you can't hear the model pronunciation.",
    } satisfies Record<EnglishSkill, string>,
    cannotRecognise: "This browser can't recognise speech, so your speaking isn't checked here. Use Chrome or Edge with a microphone to have it checked.",
    results: "Round results", complete: "Round complete", youGot: "You got", streakNote: "A finished round counts toward your daily streak.",
    again: "Another round", correctCount: (correct: number) => `${correct} correct`,
  },
  listeningCard: {
    playing: "Playing…", play: "▶ Play", hint: "Listen as often as you like, then choose.",
    audioFailed: "This browser could not play the audio.",
    question: (question: EnglishListeningQuestion) => {
      switch (question.kind) {
        case "word-meaning": return "What does this mean?";
        case "sentence-meaning": return "What does this sentence mean?";
        case "reply": return `What does ${question.speaker} answer?`;
        case "gap": return "Which words fill the gap?";
      }
    },
    correct: "Correct!", notQuite: "Not quite. The answer is", seeResults: "See results →", next: "Next →",
  },
  speakingCard: {
    hearIt: "🔊 Hear it", says: (speaker: string) => `${speaker} says`, hearSpeaker: (speaker: string) => `🔊 Hear ${speaker}`,
    answerAs: (speaker: string) => `Answer as ${speaker}`, sayAloud: "Say this aloud", from: "From",
    seeResults: "See results →", next: "Next →", skipToResults: "Skip and see results →", skip: "Skip →",
    listening: "Listening…", tryAgain: "🎤 Try again", startSpeaking: "🎤 Start speaking",
    wellSaid: "Well said!", notQuite: "Not quite: listen again and try once more.", weHeard: "We heard:", nothing: "(nothing)",
    recognitionError: (code: string) => RECOGNITION_ERRORS[code] ?? "Speech recognition stopped unexpectedly. Please try again.",
    stopAndScore: "■ Stop and score", scoring: "Scoring…", startReading: "🎤 Start reading",
    scoreFailed: "Your reading couldn't be scored. Please try again.",
    microphoneFailed: "The microphone couldn't be started. Please try again.",
    scores: { accuracy: "Accuracy", fluency: "Fluency", completeness: "Completeness" },
    workOn: "Work on:",
  },
  listenAnswer: {
    intro: "Hear a conversation or a message, then answer questions on it, as in an exam. The words show once you've answered.",
    cannotSpeak: "This browser can't read English aloud, so listening practice won't work here. Try Chrome or Edge.",
    empty: (scope: StudyScope) => `There are no listening scripts ${placeOf(scope)} yet.`,
    list: "Listening scripts",
    size: (speakers: number, lines: number, questions: number) =>
      `${count(speakers, "speaker", "speakers")} · ${count(lines, "line", "lines")} · ${count(questions, "question", "questions")}`,
    allScripts: "← All scripts", views: "Listen or answer", listen: "Listen",
    questionsTab: (answered: number, total: number) => `Questions ${answered}/${total}`, questions: "Questions",
    youGot: "You got", finishedNote: "Read the words to check what you heard.", another: "Listen to another →",
    transcript: "Transcript",
  },
  player: {
    kinds: {
      conversation: "conversation", announcement: "announcement", "phone message": "phone message", talk: "talk", interview: "interview",
    } satisfies Record<ListeningKind, string>,
    backLine: "Back a line", pause: "Pause", play: "Play", playAgain: "Play again", forwardLine: "Forward a line", slower: "Slower",
    speakers: "Speakers", speaking: "(speaking)",
    hint: "Listen as many times as you like. The words appear once every question is answered.",
    position: "Position in the recording", end: "End of the recording",
    line: (number: number, total: number, speaker?: string) => `Line ${number} of ${total}${speaker ? `, ${speaker}` : ""}`,
  },
  readingQuestions: {
    questions: "Questions",
    types: {
      choice: "Choose the answer", "true-false": "True, false or not given?", gap: "Complete the sentence", order: "Put in order", evidence: "Find the sentence",
    } satisfies Record<ReadingQuestionType, string>,
    questionLabel: (number: number, type: string, isCorrect?: boolean) =>
      `Question ${number}: ${type}${isCorrect === undefined ? "" : isCorrect ? ", right" : ", wrong"}`,
    correct: "✓ Correct! ", notQuite: "✗ Not quite. Answer:", next: "Next question →",
    answers: "Answers", trueFalseGroup: "Is the statement true, false or not given?",
    trueFalse: { true: "True", false: "False", "not given": "Not given" } satisfies Record<TrueFalseAnswer, string>,
    notGivenHint: "Not given: the text doesn't say.",
    missingWords: "Missing words", useTextWords: "Use words from the text.", check: "Check",
    orderHint: "Tap the steps in the order the text gives them.", yourOrder: "Your order", stepsLeft: "Steps left", undo: "Undo", checkOrder: "Check order",
    sentences: "Sentences of the text",
  },
  mockExam: {
    intro: "A timed practice test over every unit of the level. It is not an official exam.",
    noTrackExam: "Topic tracks have no mock exam: each unit ends with its unit test.",
    notAvailable: (level: string) => `The ${level} mock exam is not available yet.`,
    unitsFailed: "Your units could not be loaded.", loading: "Loading your units…",
    locked: (level: string) => `🔒 The mock exam opens when you reach the last unit of ${level}. It covers every unit, so it's best taken at the end.`,
    time: "Time", minutes: (minutes: number) => count(minutes, "minute", "minutes"), questions: "Questions", target: "Target",
    eachSection: (percent: number) => `and ${percent}% in each section`,
    sectionSize: (questions: number) => count(questions, "question", "questions"),
    rules: "The clock keeps running if you leave the page. You can change answers until you submit. Wrong answers go to your mistake notebook; XP and unit progress don't change.",
    best: (percent: number, hasPassed: boolean, attempts: number) =>
      `Your best: ${percent}%${hasPassed ? " · target reached ✓" : ""} · ${count(attempts, "attempt", "attempts")}`,
    start: "Start the exam →",
    timeRemaining: "Time remaining",
    questionLabel: (number: number, isAnswered: boolean) => `Question ${number}${isAnswered ? ", answered" : ""}`,
    readingText: "Reading text", previous: "← Previous", next: "Next →", submit: "Submit exam",
    confirm: (unanswered: number) => `${unanswered ? `${unanswered} unanswered. Submit anyway?` : "Submit your answers?"} You can't change them afterwards.`,
    yesSubmit: "Yes, submit", keepWorking: "Keep working",
    result: "Exam result", timeUp: "Time is up. Your answers were submitted automatically.",
    passed: (level: string) => `Target reached. You're ready to move beyond ${level}.`,
    notPassed: (passPercent: number, sectionPercent: number) => `Not at the target yet: ${passPercent}% overall and ${sectionPercent}% in each section.`,
    saving: "Saving your result…", saved: "Saved. Wrong answers are in your", notebook: "mistake notebook",
    saveFailed: "Your result could not be saved.", emptyNotSaved: "An exam without answers isn't saved.",
    tryAgain: "Try again", takeAgain: "Take it again", review: "Review →",
    yourAnswers: "Your answers", reviewLabel: (number: number, isRight: boolean) => `Question ${number}, ${isRight ? "correct" : "wrong"}`,
    correct: "✓ Correct", notAnswered: "Not answered", yourAnswer: "✗ Your answer:", correctAnswer: "Correct answer:", showText: "Show the text",
  },
};

export type StudyMessages = typeof en;
