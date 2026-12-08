// The English Arcade's own words in English. The words being practised, their meanings and the course's level and
// track names are course content and are not translated here. This catalog defines the shape the others match.

export const en = {
  intro: "Play with the course's words: pair them with their meanings, or spell them from jumbled letters.",
  lobby: {
    chooseGame: "Choose a game",
    wordsFrom: "Words from",
    wholeCourse: "The whole course",
    time: "Time",
    seconds: (seconds: number) => `${seconds} s`,
    start: "Start",
    loading: "Getting the words…",
    loadFailed: "The words couldn't be loaded. Check your connection and try again.",
  },
  games: {
    match: {
      name: "Word Match",
      blurb: "Pair each word with its meaning.",
      rules: ["Pick a word, then its meaning.", "Matches in a row score more; a wrong pair ends the run.", "Clear all six for +500 points, 15 more seconds and new words."],
    },
    scramble: {
      name: "Word Scramble",
      blurb: "Spell the word from its jumbled letters.",
      rules: ["Read the meaning, then tap or type the letters.", "Words in a row score more; each one adds 8 seconds.", "Stuck? See the Vietnamese, or skip the word."],
    },
  },
  countdown: "Get ready",
  status: {
    score: "Score",
    time: "Time",
    timeLeft: (seconds: number) => `${seconds} seconds left`,
    combo: "Combo",
    streak: "Streak",
    quit: "Quit",
  },
  match: {
    words: "Words",
    meanings: "Meanings",
    matched: (word: string) => `${word}, matched`,
    right: (word: string) => `Right: ${word}.`,
    wrong: "Not a pair. Try again.",
    roundCleared: "All pairs found! +500 points and new words.",
  },
  scramble: {
    progress: (number: number, total: number) => `Word ${number} of ${total}`,
    meaning: "Meaning",
    answer: "Your answer",
    letters: "Letters",
    howTo: "Tap the letters or type them. Tap a placed letter, or press Backspace, to take it back.",
    takeBack: (letter: string) => `Take back ${letter}`,
    emptySlot: "Empty",
    showVietnamese: "Show the Vietnamese",
    inVietnamese: "In Vietnamese:",
    skip: "Skip",
    right: (word: string) => `Correct: ${word}!`,
    wrong: "Not quite. Try again.",
  },
  results: {
    timeUp: "Time's up!",
    allDone: "Every word done!",
    score: "Score",
    points: (points: number) => `${points} points`,
    matchStats: (matched: number, tries: number, accuracy: number) => `${matched} matches in ${tries} tries (${accuracy}% accuracy)`,
    bestCombo: (combo: number) => `Best combo: ${combo}`,
    scrambleStats: (solved: number, seen: number) => `${solved} of ${seen} words spelled`,
    bestStreak: (streak: number) => `Best streak: ${streak}`,
    playAgain: "Play again",
    chooseGame: "Choose another game",
  },
};

export type ArcadeMessages = typeof en;
