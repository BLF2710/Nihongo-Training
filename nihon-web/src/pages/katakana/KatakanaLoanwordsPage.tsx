import { useState } from "react";
import Navbar from "../../components/Navbar";
import { KatakanaStrip } from "../../components/islandMap/KatakanaStrip";
import { IslandBoard } from "../../components/theme/IslandBoard";
import { useActivityTitle } from "../../context/ActivityContext";
import { LOANWORDS, LOANWORD_THEMES } from "../../data/katakana/loanwords";
import { isRightChoice, loanwordRound, wordsOfTheme } from "../../lib/katakana/loanwordQuiz";
import type { Loanword, LoanwordQuestion, LoanwordTheme } from "../../lib/katakana/loanwordQuiz";
import { speakJapanese } from "../../services/japaneseSpeech";

// The loanword market on the Katakana island (/katakana/loanwords): everyday words Japanese borrowed, written in
// katakana. Browse a theme's words (hear each one, see what it means and where it came from), or take a quiz on a
// theme or on every word, each question one way round or the other. One theme shows at a time, so it fits the screen.

type Tab = "browse" | "quiz";
/** The quiz's chosen theme, or every word. */
type QuizTheme = LoanwordTheme | null;

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";
const segment = (isChosen: boolean) => `rounded-lg px-3 py-1.5 text-sm font-bold ${focusRing} ${isChosen ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"}`;
const chip = (isChosen: boolean) => `shrink-0 rounded-full border px-3 py-1 text-sm font-semibold ${focusRing} ${isChosen ? "border-emerald-700 bg-emerald-700 text-white" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-100"}`;
const FIRST_THEME = LOANWORD_THEMES[0].id;

/** Whether a word came from something other than its meaning (worth saying: サッカー is from "soccer", コーヒー from Dutch). */
const hasTellingOrigin = ({ origin, english }: Loanword): boolean => origin !== english;

export default function KatakanaLoanwordsPage() {
  useActivityTitle("Katakana loanword market");
  const [tab, setTab] = useState<Tab>("browse");
  const [theme, setTheme] = useState<LoanwordTheme>(FIRST_THEME);
  const [quizTheme, setQuizTheme] = useState<QuizTheme>(null);

  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar back={{ to: "/katakana" }} banner={<KatakanaStrip />} />
    <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-4 pb-4 pt-3 sm:px-6">
      <IslandBoard island="katakana" className="flex min-h-0 flex-1 flex-col">
      <div className="notice-sheet px-4 pb-1 pt-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-black sm:text-2xl">The loanword market <span lang="ja" className="whitespace-nowrap text-base font-bold text-gray-500">がいらいご</span></h1>
        <div role="tablist" aria-label="Browse or quiz" className="flex gap-1 rounded-xl bg-gray-100 p-1">
          <button type="button" role="tab" aria-selected={tab === "browse"} onClick={() => setTab("browse")} className={segment(tab === "browse")}>Browse</button>
          <button type="button" role="tab" aria-selected={tab === "quiz"} onClick={() => setTab("quiz")} className={segment(tab === "quiz")}>Quiz</button>
        </div>
      </header>
      {tab === "browse"
        ? <ThemeChips key="browse" label="Theme" chosen={theme} onChoose={chosen => { if (chosen) setTheme(chosen); }} />
        : <ThemeChips key="quiz" label="Quiz on" chosen={quizTheme} onChoose={setQuizTheme} allLabel="Every word" />}
      </div>
      <div role="tabpanel" className="mt-3 min-h-0 flex-1">
        {tab === "browse" ? <WordGrid words={wordsOfTheme(LOANWORDS, theme)} /> : <QuizRound key={quizTheme ?? "all"} words={wordsOfTheme(LOANWORDS, quizTheme)} />}
      </div>
      </IslandBoard>
    </main>
  </div>;
}

type ThemeChipsProps = { label: string; chosen: QuizTheme; onChoose: (theme: QuizTheme) => void; allLabel?: string };

/** The themes to choose from, in one row that scrolls sideways on a phone; with `allLabel`, every word is a choice too. */
function ThemeChips({ label, chosen, onChoose, allLabel }: ThemeChipsProps) {
  const choices: readonly { id: QuizTheme; name: string }[] = allLabel ? [{ id: null, name: allLabel }, ...LOANWORD_THEMES] : LOANWORD_THEMES;
  return <div role="group" aria-label={label} className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 py-1">
    {choices.map(({ id, name }) => <button key={id ?? "all"} type="button" aria-pressed={id === chosen} onClick={() => onChoose(id)} className={chip(id === chosen)}>{name}</button>)}
  </div>;
}

/** A theme's words, each with its katakana, romaji and meaning, and a button to hear it. */
function WordGrid({ words }: { words: readonly Loanword[] }) {
  return <ul className="grid h-full auto-rows-[1fr] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 sm:gap-3">
    {words.map(word => <li key={word.katakana} className="flex flex-col justify-center rounded-2xl border border-gray-200 bg-white px-3 py-1.5 shadow-sm sm:py-2">
      <div className="flex items-start justify-between gap-1">
        <span lang="ja" className="text-lg font-black leading-tight wrap-anywhere sm:text-2xl">{word.katakana}</span>
        <HearButton word={word} />
      </div>
      <p><span lang="en-GB" className="font-bold">{word.english}</span> <span className="text-xs text-gray-500">{word.romaji}</span></p>
      <p className="text-xs text-gray-600 sm:text-sm"><span lang="vi">{word.vietnamese}</span>
        {hasTellingOrigin(word) && <span className="text-gray-500 max-sm:hidden"> · from <span lang="en">{word.origin}</span></span>}</p>
    </li>)}
  </ul>;
}

function HearButton({ word }: { word: Loanword }) {
  return <button type="button" onClick={() => speakJapanese(word.katakana)} aria-label={`Hear ${word.romaji}`}
    className={`shrink-0 rounded-lg px-1.5 py-0.5 text-lg hover:bg-gray-100 ${focusRing}`}><span aria-hidden="true">🔊</span></button>;
}

/** A round of the quiz over `words` (a new round when the words change, as the page keys it). */
function QuizRound({ words }: { words: readonly Loanword[] }) {
  const [questions, setQuestions] = useState(() => loanwordRound(words, LOANWORDS, Math.random));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Loanword | null>(null);
  const [score, setScore] = useState(0);
  const question = questions[index];
  const playAgain = () => { setQuestions(loanwordRound(words, LOANWORDS, Math.random)); setIndex(0); setPicked(null); setScore(0); };

  if (!question) return <RoundDone score={score} total={questions.length} onPlayAgain={playAgain} />;
  const pick = (choice: Loanword) => {
    if (picked) return;
    setPicked(choice);
    if (isRightChoice(question, choice)) setScore(score + 1);
  };
  const next = () => { setIndex(index + 1); setPicked(null); };
  return <QuestionCard question={question} number={index + 1} total={questions.length} score={score} picked={picked} onPick={pick} onNext={next} />;
}

type QuestionCardProps = { question: LoanwordQuestion; number: number; total: number; score: number; picked: Loanword | null; onPick: (choice: Loanword) => void; onNext: () => void };

function QuestionCard({ question, number, total, score, picked, onPick, onNext }: QuestionCardProps) {
  const { word, direction, choices } = question;
  const asksForEnglish = direction === "katakana-to-english";
  const choiceStyle = (choice: Loanword) => {
    if (!picked) return "border-gray-200 bg-white hover:bg-gray-50";
    if (isRightChoice(question, choice)) return "border-emerald-600 bg-emerald-50";
    return choice === picked ? "border-red-500 bg-red-50" : "border-gray-200 bg-white opacity-60";
  };
  return <section aria-labelledby="loanword-question" className="mx-auto flex h-full max-w-2xl flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
    <p className="flex justify-between text-sm font-semibold text-gray-500"><span>Question {number} of {total}</span><span>Score {score}</span></p>
    <h2 id="loanword-question" className="mt-2 text-center text-sm font-bold text-gray-600">{asksForEnglish ? "What does this word mean?" : "Which word means this?"}</h2>
    <p className="my-3 flex items-center justify-center gap-2 sm:my-5">
      {asksForEnglish
        ? <><span lang="ja" className="text-4xl font-black sm:text-5xl">{word.katakana}</span><HearButton word={word} /></>
        : <span lang="en-GB" className="text-3xl font-black sm:text-4xl">{word.english}</span>}
    </p>
    <ul className="grid grid-cols-2 gap-2 sm:gap-3">
      {choices.map(choice => <li key={choice.katakana}>
        <button type="button" onClick={() => onPick(choice)} disabled={picked !== null}
          className={`w-full rounded-xl border-2 px-3 py-3 text-lg font-bold ${choiceStyle(choice)} ${focusRing}`}>
          {asksForEnglish ? <span lang="en-GB">{choice.english}</span> : <span lang="ja">{choice.katakana}</span>}
        </button>
      </li>)}
    </ul>
    <div aria-live="polite" className="mt-auto flex min-h-12 flex-wrap items-center justify-between gap-2 pt-3">
      {picked && <><Feedback question={question} picked={picked} />
        <button type="button" onClick={onNext} className={`rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-800 ${focusRing}`}>{number < total ? "Next" : "See your score"}</button></>}
    </div>
  </section>;
}

function Feedback({ question, picked }: { question: LoanwordQuestion; picked: Loanword }) {
  const { word } = question;
  return <p className="text-sm">
    <span className={`font-bold ${isRightChoice(question, picked) ? "text-emerald-700" : "text-red-600"}`}>{isRightChoice(question, picked) ? "Right!" : "Not quite."}</span>{" "}
    <span lang="ja" className="font-bold">{word.katakana}</span> ({word.romaji}) is <span lang="en-GB">“{word.english}”</span>{hasTellingOrigin(word) && <>, from <span lang="en">{word.origin}</span></>}.
  </p>;
}

function RoundDone({ score, total, onPlayAgain }: { score: number; total: number; onPlayAgain: () => void }) {
  return <section className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
    <h2 className="text-xl font-black">Round done</h2>
    <p role="status" className="text-lg">You got <span className="font-black">{score}</span> of {total} right.</p>
    <button type="button" onClick={onPlayAgain} className={`rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-800 ${focusRing}`}>Play again</button>
  </section>;
}
