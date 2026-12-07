import type { IntervalAmount } from "../../lib/srsIntervals.ts";
import type { StudyMessages, StudyScope } from "./en.ts";

// The English study tools' own words in Vietnamese. "Unit" stays as it is, as in Vietnamese English textbooks.
// Drafted for the learners; a native speaker should review it.

const INTERVAL_UNITS: Readonly<Record<IntervalAmount["unit"], string>> = { minutes: "phút", hours: "giờ", days: "ngày", months: "tháng", years: "năm" };
const RECOGNITION_ERRORS: Readonly<Record<string, string>> = {
  "not-allowed": "Micro đang bị chặn. Hãy cho phép trang này dùng micro rồi thử lại.",
  "service-not-allowed": "Micro đang bị chặn. Hãy cho phép trang này dùng micro rồi thử lại.",
  "audio-capture": "Không tìm thấy micro. Hãy kết nối micro rồi thử lại.",
  "no-speech": "Chưa nghe thấy gì. Hãy thử lại và nói to hơn một chút.",
  network: "Không kết nối được dịch vụ nhận dạng giọng nói. Hãy kiểm tra mạng rồi thử lại.",
};
const scopeOf = ({ isWholeLevel, level }: StudyScope) => isWholeLevel ? `của ${level}` : "trong Unit này";
const placeOf = ({ isWholeLevel }: StudyScope) => isWholeLevel ? "ở cấp độ này" : "trong Unit này";

export const vi: StudyMessages = {
  frame: { course: level => `🇬🇧 Tiếng Anh ${level}`, changeLevel: "Đổi cấp độ" },
  unitChooser: { label: "Unit", all: "Tất cả Unit", unit: number => `Unit ${number}` },
  skillSwitch: { label: "Kỹ năng", listening: "Nghe", listenAnswer: "Nghe hiểu", speaking: "Nói" },
  place: {
    unit: number => `Unit ${number}`,
    unitLesson: (unitNumber, lessonNumber) => `Unit ${unitNumber} · Bài ${lessonNumber}`,
    levelUnit: (level, unitNumber) => `${level} Unit ${unitNumber}`,
  },
  goToLessons: "Đến trang bài học →",

  vocabulary: {
    intro: (words, level) => `${words} từ và cụm từ trong các bài ${level} của bạn.`,
    empty: level => `${level} chưa có bài học nào. Hãy chọn cấp độ khác để xem từ vựng.`,
    list: "Danh sách từ", chosen: "Từ đang chọn",
    search: "Tìm bằng tiếng Anh hoặc tiếng Việt", searchExample: "vd. dilemma hoặc khó xử",
    shown: (found, total) => `Hiện ${found}/${total} từ`,
    allWords: "← Tất cả các từ",
    taughtIn: "Học trong", comeBackIn: "Từ trong các bài đã học sẽ được ôn lại ở", flashcards: "Thẻ ghi nhớ",
    noMatch: query => `Không có từ nào khớp với “${query}”.`,
  },
  grammar: {
    intro: (points, level) => `${points} điểm ngữ pháp trong các bài ${level} của bạn.`,
    empty: level => `${level} chưa có bài học nào. Hãy chọn cấp độ khác để xem ngữ pháp.`,
    list: "Các điểm ngữ pháp", allPoints: "← Tất cả điểm ngữ pháp", from: "Trong",
  },
  grammarSummary: {
    intro: (points, level) => `Toàn bộ ${points} điểm ngữ pháp của ${level}, từng Unit một. In ra để có cả cấp độ trên giấy.`,
    print: level => `In ${level}`,
    unit: "Unit",
    pattern: "Cấu trúc", point: "Điểm ngữ pháp", example: "Ví dụ",
    lesson: number => `Bài ${number} →`,
  },
  flashcards: {
    intro: "Từ trong các bài đã học sẽ quay lại ngay trước khi bạn kịp quên.",
    loadFailed: "Không tải được thẻ ghi nhớ của bạn.", retry: "Thử lại", loading: "Đang tải thẻ ghi nhớ…",
    allDone: "Xong hết cho hôm nay 🎉", nothingDue: "Chưa có thẻ nào cần ôn",
    reviewed: (reviewed, forgotten) =>
      `Bạn đã ôn ${reviewed} thẻ${forgotten ? `, ${forgotten} thẻ sẽ sớm quay lại` : ""}. Mai quay lại ôn các thẻ tiếp theo nhé.`,
    nothingDueDetail: "Học xong một bài để thêm từ của bài đó, hoặc quay lại khi đến hạn ôn thẻ tiếp theo.",
    lessons: "Bài học →", allVocabulary: "Tất cả từ vựng",
    saveFailed: "Không lưu được lượt ôn. Hãy thử lại.", hideFailed: "Không ẩn được thẻ. Hãy thử lại.",
    status: { isNew: "Mới", forgotten: lapses => `Đã quên ${lapses} lần`, review: "Ôn lại" },
    progress: (left, reviewed) => `Còn ${left} thẻ · đã ôn ${reviewed}`,
    card: "Thẻ ghi nhớ", hear: word => `Nghe “${word}”`,
    prompt: "Từ này nghĩa là gì? Tự nói ra, rồi lật thẻ.", showAnswer: "Xem đáp án", showAnswerKey: "(Space)",
    gradeGroup: "Bạn nhớ từ này đến đâu?",
    grades: { again: "Quên", hard: "Khó", good: "Nhớ", easy: "Dễ" },
    interval: ({ unit, amount }) => `${amount} ${INTERVAL_UNITS[unit]}`,
    gradeDetail: (interval, key) => `sau ${interval} · phím ${key}`,
    hideQuestion: "Không muốn học thẻ này?", hide: "Ẩn thẻ",
  },
  review: {
    intro: scope => scope.isWholeLevel
      ? `Ôn tập tổng hợp: câu hỏi và từ vựng của mọi bài ${scope.level} bạn đã học.`
      : "Câu hỏi và từ vựng của các bài đã học trong Unit này.",
    loadFailed: "Không tải được bài ôn tập.", loading: "Đang tải bài ôn tập…",
    empty: scope => `Hãy học xong một bài ${scopeOf(scope)} trước: câu hỏi luyện tập của bài đó sẽ hiện ở đây.`,
    checkFailed: "Không chấm được câu trả lời. Hãy thử lại.",
    score: (correct, total) => `Đúng ${correct}/${total}`,
    perfect: "Đúng hết cả lượt!", notebookNote: "Các câu sai đã vào sổ lỗi sai để bạn luyện lại.",
    again: "Lượt khác →", notebook: "Sổ lỗi sai",
    question: "Câu hỏi ôn tập", position: (number, total) => `Câu ${number}/${total}`,
    progress: "Tiến độ lượt ôn", answer: "Đáp án:", seeScore: "Xem điểm →", next: "Câu tiếp theo →",
  },
  reading: {
    intro: "Bài đọc có thật từ GOV.UK và Wikipedia được chỉnh theo trình độ, bài viết riêng cho khóa học, và các bài đọc trong bài học.",
    empty: scope => `Chưa có bài đọc nào ${placeOf(scope)}.`,
    origins: { real: "Bài đọc có thật", written: "Viết cho khóa học", lesson: "Từ bài học" },
    kinds: {
      article: "bài báo", email: "email", report: "báo cáo", documentation: "tài liệu", "blog post": "bài blog", interview: "phỏng vấn",
      guide: "hướng dẫn", "case study": "nghiên cứu tình huống", notice: "thông báo", message: "tin nhắn", "encyclopedia entry": "mục bách khoa",
      "health advice": "lời khuyên sức khỏe", story: "truyện",
    },
    list: "Các bài đọc",
    size: (words, questions) => `${words} từ · ${questions} câu hỏi`,
    allPassages: "← Tất cả bài đọc", views: "Đọc hoặc trả lời", read: "Đọc",
    questionsTab: (answered, total) => `Câu hỏi ${answered}/${total}`, questions: "Câu hỏi",
    youGot: "Bạn đúng", finishedNote: "Đọc xong một bài sẽ được tính vào chuỗi.", another: "Đọc bài khác →",
    fromLesson: "Trích từ bài", writtenForCourse: "Viết riêng cho khóa học này.",
    credit: { adapted: "Chuyển thể từ", original: "Trích từ", by: author => ` của ${author}` },
  },
  skill: {
    intros: {
      listening: "Nghe từ, câu, hội thoại và bài đọc trong các bài đã học, rồi chọn điều bạn nghe được.",
      speaking: "Nói to từ, câu, câu đáp và các câu trong bài đọc. Giọng nói được chấm theo tiếng Anh Anh.",
    },
    progressFailed: "Không tải được tiến độ học của bạn.", loading: "Đang tải bài học…",
    empty: scope => `Hãy học xong một bài ${scopeOf(scope)} trước: từ, câu và hội thoại của bài đó sẽ hiện ở đây.`,
    sectionsLabel: "Luyện phần nào",
    sections: { vocabulary: "Từ", sentences: "Câu", dialogue: "Hội thoại", reading: "Bài đọc" },
    cannotSpeak: {
      listening: "Trình duyệt này không đọc được tiếng Anh, nên không luyện nghe ở đây được.",
      speaking: "Trình duyệt này không đọc được tiếng Anh, nên bạn không nghe được cách phát âm mẫu.",
    },
    cannotRecognise: "Trình duyệt này không nhận dạng được giọng nói, nên phần nói không được chấm ở đây. Hãy dùng Chrome hoặc Edge có micro để được chấm.",
    results: "Kết quả lượt", complete: "Xong lượt", youGot: "Bạn đúng", streakNote: "Xong một lượt sẽ được tính vào chuỗi.",
    again: "Lượt khác", correctCount: correct => `Đúng ${correct}`,
  },
  listeningCard: {
    playing: "Đang phát…", play: "▶ Phát", hint: "Nghe bao nhiêu lần cũng được, rồi chọn.",
    audioFailed: "Trình duyệt này không phát được âm thanh.",
    question: question => {
      switch (question.kind) {
        case "word-meaning": return "Từ này nghĩa là gì?";
        case "sentence-meaning": return "Câu này nghĩa là gì?";
        case "reply": return `${question.speaker} trả lời thế nào?`;
        case "gap": return "Từ nào điền vào chỗ trống?";
      }
    },
    correct: "Đúng rồi!", notQuite: "Chưa đúng. Đáp án là", seeResults: "Xem kết quả →", next: "Tiếp →",
  },
  speakingCard: {
    hearIt: "🔊 Nghe mẫu", says: speaker => `${speaker} nói`, hearSpeaker: speaker => `🔊 Nghe ${speaker}`,
    answerAs: speaker => `Trả lời trong vai ${speaker}`, sayAloud: "Nói to câu này", from: "Trích từ",
    seeResults: "Xem kết quả →", next: "Tiếp →", skipToResults: "Bỏ qua và xem kết quả →", skip: "Bỏ qua →",
    listening: "Đang nghe…", tryAgain: "🎤 Thử lại", startSpeaking: "🎤 Bắt đầu nói",
    wellSaid: "Nói tốt lắm!", notQuite: "Chưa đúng: nghe lại rồi thử thêm lần nữa.", weHeard: "Đã nghe thấy:", nothing: "(không có gì)",
    recognitionError: code => RECOGNITION_ERRORS[code] ?? "Nhận dạng giọng nói bị dừng bất ngờ. Hãy thử lại.",
    stopAndScore: "■ Dừng và chấm", scoring: "Đang chấm…", startReading: "🎤 Bắt đầu đọc",
    scoreFailed: "Không chấm được phần đọc của bạn. Hãy thử lại.",
    microphoneFailed: "Không bật được micro. Hãy thử lại.",
    scores: { accuracy: "Độ chính xác", fluency: "Độ trôi chảy", completeness: "Độ đầy đủ" },
    workOn: "Cần luyện thêm:",
  },
  listenAnswer: {
    intro: "Nghe một đoạn hội thoại hoặc tin nhắn, rồi trả lời câu hỏi như khi đi thi. Lời thoại hiện ra khi bạn trả lời xong.",
    cannotSpeak: "Trình duyệt này không đọc được tiếng Anh, nên không luyện nghe ở đây được. Hãy dùng Chrome hoặc Edge.",
    empty: scope => `Chưa có bài nghe nào ${placeOf(scope)}.`,
    list: "Các bài nghe",
    size: (speakers, lines, questions) => `${speakers} người nói · ${lines} câu · ${questions} câu hỏi`,
    allScripts: "← Tất cả bài nghe", views: "Nghe hoặc trả lời", listen: "Nghe",
    questionsTab: (answered, total) => `Câu hỏi ${answered}/${total}`, questions: "Câu hỏi",
    youGot: "Bạn đúng", finishedNote: "Đọc lời thoại để kiểm tra điều bạn nghe được.", another: "Nghe bài khác →",
    transcript: "Lời thoại",
  },
  player: {
    kinds: { conversation: "hội thoại", announcement: "thông báo", "phone message": "tin nhắn thoại", talk: "bài nói", interview: "phỏng vấn" },
    backLine: "Lùi một câu", pause: "Tạm dừng", play: "Phát", playAgain: "Phát lại", forwardLine: "Tới một câu", slower: "Chậm hơn",
    speakers: "Người nói", speaking: "(đang nói)",
    hint: "Nghe bao nhiêu lần cũng được. Lời thoại hiện ra khi bạn trả lời hết các câu hỏi.",
    position: "Vị trí trong bản ghi", end: "Hết bản ghi",
    line: (number, total, speaker) => `Câu ${number}/${total}${speaker ? `, ${speaker}` : ""}`,
  },
  readingQuestions: {
    questions: "Câu hỏi",
    types: { choice: "Chọn đáp án", "true-false": "Đúng, sai hay không có thông tin?", gap: "Hoàn thành câu", order: "Sắp xếp thứ tự", evidence: "Tìm câu trong bài" },
    questionLabel: (number, type, isCorrect) => `Câu ${number}: ${type}${isCorrect === undefined ? "" : isCorrect ? ", đúng" : ", sai"}`,
    correct: "✓ Đúng rồi! ", notQuite: "✗ Chưa đúng. Đáp án:", next: "Câu tiếp theo →",
    answers: "Các đáp án", trueFalseGroup: "Câu này đúng, sai hay không có thông tin?",
    trueFalse: { true: "Đúng", false: "Sai", "not given": "Không có" },
    notGivenHint: "Không có: bài không nói đến.",
    missingWords: "Từ còn thiếu", useTextWords: "Dùng từ trong bài.", check: "Kiểm tra",
    orderHint: "Chạm vào các bước theo thứ tự trong bài.", yourOrder: "Thứ tự của bạn", stepsLeft: "Các bước còn lại", undo: "Hoàn tác", checkOrder: "Kiểm tra thứ tự",
    sentences: "Các câu trong bài",
  },
  mockExam: {
    intro: "Bài thi thử có giờ, gồm mọi Unit của cấp độ. Đây không phải kỳ thi chính thức.",
    noTrackExam: "Các chủ đề không có bài thi thử: mỗi Unit kết thúc bằng bài kiểm tra Unit.",
    notAvailable: level => `Chưa có bài thi thử ${level}.`,
    unitsFailed: "Không tải được các Unit của bạn.", loading: "Đang tải các Unit…",
    locked: level => `🔒 Bài thi thử mở khi bạn đến Unit cuối của ${level}. Bài thi gồm mọi Unit, nên làm vào cuối là tốt nhất.`,
    time: "Thời gian", minutes: minutes => `${minutes} phút`, questions: "Số câu", target: "Mục tiêu",
    eachSection: percent => `và ${percent}% mỗi phần`,
    sectionSize: questions => `${questions} câu`,
    rules: "Đồng hồ vẫn chạy nếu bạn rời trang. Bạn có thể đổi đáp án đến khi nộp bài. Câu sai sẽ vào sổ lỗi sai; XP và tiến độ Unit không thay đổi.",
    best: (percent, hasPassed, attempts) => `Tốt nhất: ${percent}%${hasPassed ? " · đã đạt mục tiêu ✓" : ""} · ${attempts} lần làm`,
    start: "Bắt đầu làm bài →",
    timeRemaining: "Thời gian còn lại",
    questionLabel: (number, isAnswered) => `Câu ${number}${isAnswered ? ", đã trả lời" : ""}`,
    readingText: "Bài đọc", previous: "← Câu trước", next: "Câu sau →", submit: "Nộp bài",
    confirm: unanswered => `${unanswered ? `Còn ${unanswered} câu chưa trả lời. Vẫn nộp bài?` : "Nộp bài?"} Sau khi nộp sẽ không đổi được đáp án.`,
    yesSubmit: "Nộp bài", keepWorking: "Làm tiếp",
    result: "Kết quả bài thi", timeUp: "Hết giờ. Bài làm của bạn đã được nộp tự động.",
    passed: level => `Đã đạt mục tiêu. Bạn đã sẵn sàng học tiếp sau ${level}.`,
    notPassed: (passPercent, sectionPercent) => `Chưa đạt mục tiêu: cần ${passPercent}% tổng điểm và ${sectionPercent}% mỗi phần.`,
    saving: "Đang lưu kết quả…", saved: "Đã lưu. Các câu sai đã vào", notebook: "sổ lỗi sai",
    saveFailed: "Không lưu được kết quả của bạn.", emptyNotSaved: "Bài thi không có câu trả lời nào nên không được lưu.",
    tryAgain: "Thử lại", takeAgain: "Làm lại", review: "Ôn tập →",
    yourAnswers: "Bài làm của bạn", reviewLabel: (number, isRight) => `Câu ${number}, ${isRight ? "đúng" : "sai"}`,
    correct: "✓ Đúng", notAnswered: "Chưa trả lời", yourAnswer: "✗ Bạn chọn:", correctAnswer: "Đáp án đúng:", showText: "Xem bài đọc",
  },
};
