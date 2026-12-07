import type { Celebration } from "../../api/lessons.ts";
import type { LessonMessages } from "./en.ts";

// An English lesson's own words in Vietnamese. "Unit" stays as it is, as in Vietnamese English textbooks. Drafted for
// review by a native speaker.

export const vi: LessonMessages = {
  steps: {
    welcome: "Mở đầu", vocabulary: "Từ vựng", reading: "Đọc hiểu", usefulWords: "Từ hữu ích", grammar: "Ngữ pháp",
    languageInUse: "Cách dùng ngôn ngữ", examples: "Ví dụ", conversation: "Hội thoại", practice: "Luyện tập", challenge: "Thử thách",
  },
  headings: {
    vocabulary: "Từ vựng", reading: "Đọc hiểu", grammar: "Ngữ pháp", languageInUse: "Cách dùng ngôn ngữ", examples: "Ví dụ",
    conversation: "Hội thoại", practice: "Luyện tập", challenge: "Thử thách", readAgain: "Đọc lại bài",
  },

  page: {
    notFound: { title: "Không tìm thấy bài học", body: "Bài học này không tồn tại. Hãy chọn một bài ở trang Bài học." },
    checking: { title: "Đang kiểm tra bài học…", body: "Chờ một chút." },
    locked: { title: "🔒 Bài học đang khóa", body: "Hãy học xong các bài trước trong Unit này đã." },
    saveFailed: "Không lưu được tiến độ bài học. Có thể bài này vẫn đang khóa.",
    place: (stage, unitNumber, lessonNumber) => `🇬🇧 Tiếng Anh ${stage} · Unit ${unitNumber} • Bài ${lessonNumber}`,
    inThisLesson: "Trong bài này",
    stepsNav: "Các bước của bài",
    back: "← Quay lại",
    finishPractice: "Làm xong phần luyện tập",
    next: "Tiếp tục →",
  },

  celebration(celebration: Celebration): string {
    switch (celebration.kind) {
      case "level": return `LÊN CẤP! Cấp ${celebration.from} → Cấp ${celebration.to}`;
      case "rank": return `LÊN HẠNG! ${celebration.from} → ${celebration.to}`;
      case "achievement": return "Mở khóa thành tích!";
    }
  },

  challenge: {
    complete: "Hoàn thành bài học!",
    score: "Điểm:",
    wellDone: "Làm tốt lắm. Khi nào sẵn sàng thì sang bài tiếp theo nhé.",
    intro: "Dùng mọi thứ đã học trong bài. Câu trả lời sẽ được chấm khi bạn xem điểm.",
    checkScore: "Xem điểm của tôi",
    answerAll: count => `Trả lời hết ${count} câu`,
  },

  questions: {
    list: "Câu hỏi",
    number: (number, isAnswered) => `Câu ${number}${isAnswered ? ", đã trả lời" : ""}`,
    answersTo: number => `Các đáp án của câu ${number}`,
    correct: "✓ Đúng rồi!",
    notQuite: "Chưa đúng.",
    next: "Câu tiếp theo →",
  },

  practice: { intro: "Trả lời hết các câu trước khi tiếp tục.", readAgain: "📖 Đọc lại", backToQuestions: "Quay lại câu hỏi" },

  grammar: { points: "Các điểm ngữ pháp", rule: "Quy tắc", examples: "Ví dụ" },

  conversation: {
    hear: speaker => `Nghe ${speaker}`,
    page: ({ first, last }) => first === last ? `Câu ${first}` : `Câu ${first}–${last}`,
  },

  words: { list: "Các từ trong bài", hear: word => `Nghe “${word}”`, hearExample: "Nghe câu ví dụ" },
  examples: { hear: "Nghe câu này" },
  reading: { hearParagraph: number => `Nghe đoạn ${number}`, chosenWord: "Từ đã chọn", chooseWord: "Chọn một từ được gạch chân để xem nghĩa." },
};
