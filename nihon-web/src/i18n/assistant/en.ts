// The study assistant's page in English. Each course has its own tutor, guide and example questions; the example
// questions are in the language being learnt. This catalog defines the shape the others match.

const course = (intro: (level: string) => string, welcome: string, placeholder: string, suggestions: readonly string[]) => ({ intro, welcome, placeholder, suggestions });

export const en = {
  title: "Study assistant",
  loading: "Loading…",
  loadFailed: "Could not load the study assistant.",
  answerFailed: "The study assistant could not answer. Please try again.",
  newChatFailed: "Could not start a new chat.",
  newChat: "+ New chat",
  newChatShort: "New chat",
  earlierChats: "Earlier chats",
  noChats: (guide: string) => `None yet. Your chats with ${guide} are kept here.`,
  aiNote: "Answers are written by an AI and can be wrong. Check important points against your lessons.",
  helperNote: "The course helper searches the vocabulary and grammar of your lessons. A full AI tutor can be connected later.",
  chatLabel: "Study assistant chat",
  thinking: "Thinking…",
  courses: {
    japanese: course(level => `Ask about words, grammar and kanji at your level (${level}).`, "Welcome to the tea house. What would you like to learn?",
      "Ask a question in English or Japanese…", ["What does 思う mean?", "When do I use は and when が?", "How do I make the て-form?", "Give me three sentences with 〜たいです"]),
    english: course(level => `Ask about words, grammar and pronunciation at your level (${level}).`, "Welcome to my tower. What would you like to know about English?",
      "Ask a question in English or Vietnamese…", ["When do I use the present perfect?", "What's the difference between 'make' and 'do'?", "How do I say 'đồng nghiệp' in English?", "Correct my sentence: I am living here since 2020."]),
  },
};

export type AssistantMessages = typeof en;
