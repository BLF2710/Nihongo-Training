import type { ReviewQuestion } from "../api/review";
import type { SkillUnit } from "../data/japaneseSkillPractice";
import { shuffle } from "./random";
import { buildListeningRound, buildSpeakingRound } from "./skillRounds";
import type { ListeningExercise, SpeakingExercise } from "./skillRounds";

export type ReviewItem =
  | { kind: "bank"; id: string; question: ReviewQuestion }
  | { kind: "vocabulary"; id: string; exercise: ListeningExercise }
  | { kind: "listening"; id: string; exercise: ListeningExercise }
  | { kind: "speaking"; id: string; exercise: SpeakingExercise };

export const REVIEW_SIZE = 12;
const VOCABULARY_QUESTIONS = 2;
const LISTENING_QUESTIONS = 2;
const SPEAKING_QUESTIONS = 2;
const SPARE_VOCABULARY_QUESTIONS = 2;

export type ReviewRound = { items: ReviewItem[]; reserve: ReviewItem[] };

/**
 * Builder: a unit review mixes server-graded question-bank questions with vocabulary, listening and speaking drawn
 * from the unit's lessons. Listening and speaking are added only for a device that can play and record speech. When a
 * unit has few bank questions, extra vocabulary questions fill the round; `reserve` holds replacements for questions
 * the learner cannot do.
 */
export class ReviewSessionBuilder {
  private bankQuestions: ReviewQuestion[] = [];
  private listening = false;
  private speaking = false;
  private size = REVIEW_SIZE;

  private readonly unit: SkillUnit;

  constructor(unit: SkillUnit) { this.unit = unit; }

  withBankQuestions(questions: ReviewQuestion[]): this { this.bankQuestions = questions; return this; }
  withListening(): this { this.listening = true; return this; }
  withSpeaking(): this { this.speaking = true; return this; }
  ofSize(size: number): this { this.size = size; return this; }

  build(random: () => number = Math.random): ReviewRound {
    const vocabulary = buildListeningRound(this.unit, "vocabulary", random).map(exercise => item("vocabulary", exercise));
    const skills = [...vocabulary.slice(0, VOCABULARY_QUESTIONS), ...this.listeningItems(random), ...this.speakingItems(random)];
    const bank = this.bankQuestions.map((question): ReviewItem => ({ kind: "bank", id: question.id, question }));
    const bankShare = Math.max(0, this.size - skills.length);
    const fromBank = bank.slice(0, bankShare);
    const extraVocabulary = vocabulary.slice(VOCABULARY_QUESTIONS, VOCABULARY_QUESTIONS + bankShare - fromBank.length);
    const spareFrom = VOCABULARY_QUESTIONS + extraVocabulary.length;
    return {
      items: shuffle([...skills, ...fromBank, ...extraVocabulary], random),
      reserve: [...bank.slice(bankShare), ...vocabulary.slice(spareFrom, spareFrom + SPARE_VOCABULARY_QUESTIONS)],
    };
  }

  private listeningItems(random: () => number): ReviewItem[] {
    if (!this.listening) return [];
    return buildListeningRound(this.unit, "sentences", random).slice(0, LISTENING_QUESTIONS).map(exercise => item("listening", exercise));
  }

  private speakingItems(random: () => number): ReviewItem[] {
    if (!this.speaking) return [];
    const words = buildSpeakingRound(this.unit, "vocabulary", random).slice(0, 1);
    const sentences = buildSpeakingRound(this.unit, "sentences", random).slice(0, SPEAKING_QUESTIONS - 1);
    return [...words, ...sentences].map((exercise): ReviewItem => ({ kind: "speaking", id: `speaking:${exercise.id}`, exercise }));
  }
}

const item = (kind: "vocabulary" | "listening", exercise: ListeningExercise): ReviewItem => ({ kind, id: `${kind}:${exercise.id}`, exercise });
