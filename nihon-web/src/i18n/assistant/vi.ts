import type { AssistantMessages } from "./en.ts";

// The study assistant's page in Vietnamese (a draft, like the other Vietnamese catalogs). The example questions stay in
// the language being learnt.

export const vi: AssistantMessages = {
  title: "Trợ lý học tập",
  loading: "Đang tải…",
  loadFailed: "Không tải được trợ lý học tập.",
  answerFailed: "Trợ lý học tập chưa trả lời được. Vui lòng thử lại.",
  newChatFailed: "Không bắt đầu được cuộc trò chuyện mới.",
  newChat: "+ Trò chuyện mới",
  newChatShort: "Trò chuyện mới",
  earlierChats: "Các cuộc trò chuyện trước",
  noChats: guide => `Chưa có. Các cuộc trò chuyện với ${guide} được lưu ở đây.`,
  aiNote: "Câu trả lời do AI viết và có thể sai. Hãy đối chiếu những điểm quan trọng với bài học.",
  helperNote: "Trợ lý khóa học tìm trong từ vựng và ngữ pháp của các bài học. Gia sư AI đầy đủ có thể được kết nối sau.",
  chatLabel: "Trò chuyện với trợ lý học tập",
  thinking: "Đang suy nghĩ…",
  courses: {
    japanese: {
      intro: level => `Hỏi về từ vựng, ngữ pháp và kanji ở trình độ của bạn (${level}).`, welcome: "Chào mừng đến quán trà. Bạn muốn học gì?",
      placeholder: "Đặt câu hỏi bằng tiếng Anh hoặc tiếng Nhật…", suggestions: ["What does 思う mean?", "When do I use は and when が?", "How do I make the て-form?", "Give me three sentences with 〜たいです"],
    },
    english: {
      intro: level => `Hỏi về từ vựng, ngữ pháp và phát âm ở trình độ của bạn (${level}).`, welcome: "Chào mừng đến tòa tháp của ta. Bạn muốn biết gì về tiếng Anh?",
      placeholder: "Đặt câu hỏi bằng tiếng Anh hoặc tiếng Việt…", suggestions: ["When do I use the present perfect?", "What's the difference between 'make' and 'do'?", "Từ 'đồng nghiệp' trong tiếng Anh là gì?", "Correct my sentence: I am living here since 2020."],
    },
  },
};
