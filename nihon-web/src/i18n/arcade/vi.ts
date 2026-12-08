import type { ArcadeMessages } from "./en.ts";

// The English Arcade's own words in Vietnamese. Drafted for the learners; a native speaker should review it.

export const vi: ArcadeMessages = {
  intro: "Chơi với từ vựng của khóa học: ghép từ với nghĩa, hoặc sắp xếp chữ cái thành từ đúng.",
  lobby: {
    chooseGame: "Chọn trò chơi",
    wordsFrom: "Lấy từ",
    wholeCourse: "Cả khóa học",
    time: "Thời gian",
    seconds: seconds => `${seconds} giây`,
    start: "Bắt đầu",
    loading: "Đang lấy từ…",
    loadFailed: "Không tải được từ vựng. Hãy kiểm tra kết nối rồi thử lại.",
  },
  games: {
    match: {
      name: "Ghép từ",
      blurb: "Ghép mỗi từ với nghĩa của nó.",
      rules: ["Chọn một từ, rồi chọn nghĩa của nó.", "Ghép đúng liên tiếp được nhiều điểm hơn; ghép sai sẽ mất chuỗi.", "Ghép hết sáu cặp được +500 điểm, thêm 15 giây và từ mới."],
    },
    scramble: {
      name: "Xếp chữ",
      blurb: "Sắp xếp các chữ cái lộn xộn thành từ đúng.",
      rules: ["Đọc nghĩa, rồi chạm hoặc gõ các chữ cái.", "Đúng liên tiếp được nhiều điểm hơn; mỗi từ đúng thêm 8 giây.", "Bí quá? Xem nghĩa tiếng Việt, hoặc bỏ qua từ đó."],
    },
  },
  countdown: "Chuẩn bị",
  status: {
    score: "Điểm",
    time: "Thời gian",
    timeLeft: seconds => `Còn ${seconds} giây`,
    combo: "Liên tiếp",
    streak: "Chuỗi",
    quit: "Thoát",
  },
  match: {
    words: "Từ",
    meanings: "Nghĩa",
    matched: word => `${word}, đã ghép`,
    right: word => `Đúng: ${word}.`,
    wrong: "Không phải một cặp. Thử lại nhé.",
    roundCleared: "Đã ghép hết! +500 điểm và từ mới.",
  },
  scramble: {
    progress: (number, total) => `Từ ${number} / ${total}`,
    meaning: "Nghĩa",
    answer: "Câu trả lời",
    letters: "Chữ cái",
    howTo: "Chạm hoặc gõ các chữ cái. Chạm vào chữ đã đặt, hoặc nhấn Backspace, để lấy lại.",
    takeBack: letter => `Lấy lại ${letter}`,
    emptySlot: "Trống",
    showVietnamese: "Xem nghĩa tiếng Việt",
    inVietnamese: "Tiếng Việt:",
    skip: "Bỏ qua",
    right: word => `Chính xác: ${word}!`,
    wrong: "Chưa đúng. Thử lại nhé.",
  },
  results: {
    timeUp: "Hết giờ!",
    allDone: "Đã xong tất cả các từ!",
    score: "Điểm",
    points: points => `${points} điểm`,
    matchStats: (matched, tries, accuracy) => `Ghép đúng ${matched} trong ${tries} lần (chính xác ${accuracy}%)`,
    bestCombo: combo => `Liên tiếp cao nhất: ${combo}`,
    scrambleStats: (solved, seen) => `Xếp đúng ${solved} / ${seen} từ`,
    bestStreak: streak => `Chuỗi dài nhất: ${streak}`,
    playAgain: "Chơi lại",
    chooseGame: "Chọn trò khác",
  },
};
