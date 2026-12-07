import type { Celebration } from "../../api/lessons.ts";
import type { DialoguePage } from "../../lib/dialoguePages.ts";

// An English lesson's own words in English: its steps, headings, buttons and messages. The lesson's content (words,
// sentences, questions) is course data and is not translated here. This catalog defines the shape every other
// locale's must match.

/** The lesson steps, in the order a lesson can have them. */
export type LessonStepId =
  | "welcome" | "vocabulary" | "reading" | "usefulWords" | "grammar" | "languageInUse" | "examples" | "conversation" | "practice" | "challenge";
/** The steps' headings; the lesson shows each one with the same heading in the other interface language beside it. */
export type LessonHeadingId = "vocabulary" | "reading" | "grammar" | "languageInUse" | "examples" | "conversation" | "practice" | "challenge" | "readAgain";

export const en = {
  steps: {
    welcome: "Welcome", vocabulary: "Vocabulary", reading: "Reading", usefulWords: "Useful words", grammar: "Grammar",
    languageInUse: "Language in use", examples: "Examples", conversation: "Conversation", practice: "Practice", challenge: "Challenge",
  } satisfies Record<LessonStepId, string>,
  headings: {
    vocabulary: "Useful words", reading: "Reading", grammar: "Grammar", languageInUse: "Language in use", examples: "See it in a sentence",
    conversation: "A short conversation", practice: "Practice", challenge: "Final Challenge", readAgain: "Read again",
  } satisfies Record<LessonHeadingId, string>,

  page: {
    notFound: { title: "Lesson not found", body: "This lesson does not exist. Choose one from the Lessons page." },
    checking: { title: "Checking lesson access…", body: "One moment." },
    locked: { title: "🔒 Lesson locked", body: "Complete the earlier lessons of this unit first." },
    saveFailed: "Could not save lesson progress. This lesson may still be locked.",
    place: (stage: string, unitNumber: number, lessonNumber: number) => `🇬🇧 English ${stage} · Unit ${unitNumber} • Lesson ${lessonNumber}`,
    inThisLesson: "In this lesson",
    stepsNav: "Lesson steps",
    back: "← Back",
    finishPractice: "Complete practice",
    next: "Continue →",
  },

  celebration(celebration: Celebration): string {
    switch (celebration.kind) {
      case "level": return `LEVEL UP! Level ${celebration.from} → Level ${celebration.to}`;
      case "rank": return `RANK UP! ${celebration.from} → ${celebration.to}`;
      case "achievement": return "Achievement unlocked!";
    }
  },

  challenge: {
    complete: "Lesson Complete!",
    score: "Score:",
    wellDone: "Well done. On to the next lesson when you are ready.",
    intro: "Use everything from this lesson. Your answers are checked when you ask for your score.",
    checkScore: "Check my score",
    answerAll: (count: number) => `Answer all ${count} questions`,
  },

  questions: {
    list: "Questions",
    number: (number: number, isAnswered: boolean) => `Question ${number}${isAnswered ? ", answered" : ""}`,
    answersTo: (number: number) => `Answers to question ${number}`,
    correct: "✓ Correct!",
    notQuite: "Not quite.",
    next: "Next question →",
  },

  practice: { intro: "Answer every question before continuing.", readAgain: "📖 Read again", backToQuestions: "Back to questions" },

  grammar: { points: "Grammar points", rule: "Rule", examples: "Examples" },

  conversation: {
    hear: (speaker: string) => `Hear ${speaker}`,
    page: ({ first, last }: DialoguePage) => first === last ? `Line ${first}` : `Lines ${first}–${last}`,
  },

  words: { list: "Words in this lesson", hear: (word: string) => `Hear “${word}”`, hearExample: "Hear the example" },
  examples: { hear: "Hear this sentence" },
  reading: { hearParagraph: (number: number) => `Hear paragraph ${number}`, chosenWord: "Chosen word", chooseWord: "Choose an underlined word to see what it means." },
};

export type LessonMessages = typeof en;
