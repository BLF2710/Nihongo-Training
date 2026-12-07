import type { EnglishNextStep, PlanItem } from "../../lib/englishDashboard.ts";
import type { DashboardMessages, Heading, PlanText } from "./en.ts";

// The English dashboard's words in Vietnamese. "Unit" stays as it is, as in Vietnamese English textbooks.
// Drafted for review by a native speaker.

export const vi: DashboardMessages = {
  greeting: { morning: "Chào buổi sáng", afternoon: "Chào buổi chiều", evening: "Chào buổi tối" },
  readyPrompt: "Sẵn sàng học tiếng Anh hôm nay chưa?",
  courseNav: "Khóa học",
  changeLevel: "· Đổi",
  mapShort: "Bản đồ",
  mapLong: "Mở bản đồ",
  progressFailed: "Không tải được tiến độ của bạn. Các công cụ học bên dưới vẫn dùng được.",
  phonePanels: { label: "Hiển thị", today: "Hôm nay", tools: "Công cụ học" },
  localeSwitch: "Ngôn ngữ giao diện",

  nextStep: {
    actions: { lesson: "Học tiếp", assessment: "Làm bài kiểm tra Unit", "level-complete": "Chọn bước tiếp theo", "nothing-open": "Xem các bài học" },
    loading: { label: "Bước tiếp theo", title: "Đang tải tiến độ…", detail: "" },
    heading(step: EnglishNextStep, isTrack: boolean): Heading {
      if (step.kind === "lesson") return { label: `Unit ${step.unit.number} · ${step.unit.title}`, title: step.lesson.title, detail: "Tiếp tục từ chỗ bạn dừng lại." };
      if (step.kind === "assessment") return { label: `Unit ${step.unit.number} · ${step.unit.title}`, title: "Đến lúc làm bài kiểm tra Unit", detail: "Bạn đã học xong mọi bài. Đạt 80% để hoàn thành Unit." };
      if (step.kind === "level-complete") return { label: "Hoàn thành", title: "Bạn đã học xong khóa này!", detail: isTrack ? "Chọn một chủ đề khác để tiếp tục mở rộng vốn từ." : "Thử bài thi thử, hoặc chuyển sang cấp độ tiếp theo." };
      return { label: "Bước tiếp theo", title: "Chọn một bài học", detail: "Xem các Unit để biết bài nào đang mở." };
    },
    status: { done: "đã xong", current: "bạn đang ở đây", open: "đang mở", locked: "chưa mở" },
    lessonsInUnit: unitNumber => `Các bài trong Unit ${unitNumber}`,
    lessonPosition: (position, total) => `Bài ${position}/${total}`,
    allLessonsDone: "Đã xong mọi bài",
    seeUnit: unitNumber => `Xem toàn bộ Unit ${unitNumber}`,
    path: stageName => `Lộ trình · ${stageName}`,
    lessonsDone: (done, total) => `${done}/${total} bài`,
    unitsOf: stageName => `Các Unit của ${stageName}`,
    unitStatus: (unitNumber, status) => `Unit ${unitNumber}: ${status}`,
  },

  today: {
    title: "Hôm nay",
    statistics: "Thống kê →",
    streak: "Chuỗi",
    streakDays: days => `${days} ngày`,
    doneToday: "Hôm nay đã học ✓",
    keepStreak: "Học để giữ chuỗi",
    levelFallback: "Cấp",
    level: level => `Cấp ${level}`,
    levelProgress: (percent, nextLevel) => `Đã đi được ${percent}% đến cấp ${nextLevel}`,
    practiceTitle: "Luyện tập hôm nay",
    practiceEmpty: "Học xong bài đầu tiên, phần luyện tập cho bài đó sẽ hiện ở đây.",
    describe(item: PlanItem): PlanText {
      switch (item.kind) {
        case "lesson": return { title: item.lessonTitle, detail: `Unit ${item.unitNumber} · bài tiếp theo` };
        case "unit-test": return { title: `Bài kiểm tra Unit ${item.unitNumber}`, detail: "Đã xong mọi bài: đạt 80% để hoàn thành Unit." };
        case "flashcards": return { title: "Thẻ ghi nhớ", detail: item.cardsDue ? `${item.cardsDue} thẻ đang chờ` : "Từ vựng trong các bài đã học" };
        case "review": return { title: `Ôn tập Unit ${item.unitNumber}`, detail: "Câu hỏi và từ vựng, mỗi lượt mười câu." };
        case "listening": return { title: "Nghe", detail: `Unit ${item.unitNumber}: nghe rồi chọn đáp án.` };
        case "speaking": return { title: "Nói", detail: `Unit ${item.unitNumber}: nói to thành tiếng.` };
      }
    },
  },

  tools: {
    heading: "Công cụ học",
    cardsDue: " thẻ cần ôn",
    groups: {
      learn: { title: "Học", blurb: "Từ mới và ngữ pháp" },
      practise: { title: "Luyện tập", blurb: "Nhớ lâu hơn" },
      test: { title: "Kiểm tra và chơi", blurb: "Tự kiểm tra, rồi giải trí" },
    },
    tools: {
      lessons: { title: "Bài học", detail: "Từng Unit một" },
      vocabulary: { title: "Từ vựng", detail: "Những từ đã gặp" },
      grammar: { title: "Ngữ pháp", detail: "Mọi quy tắc" },
      summary: { title: "Tóm tắt", detail: "Gọn trong một trang" },
      flashcards: { title: "Thẻ ghi nhớ", detail: "Lặp lại ngắt quãng" },
      review: { title: "Ôn tập", detail: "Câu hỏi tổng hợp" },
      listening: { title: "Nghe & nói", detail: "Nghe rồi nói theo" },
      reading: { title: "Đọc", detail: "Luyện đọc" },
      unitTests: { title: "Bài kiểm tra", detail: "Đạt 80% để qua" },
      mockExam: { title: "Thi thử", detail: "Bài thi có giờ" },
      mistakes: { title: "Lỗi sai", detail: "Sửa lỗi đã mắc" },
      arcade: { title: "Trò chơi", detail: "Trò chơi từ vựng" },
    },
  },
};
