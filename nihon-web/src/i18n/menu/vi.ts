import type { MenuMessages } from "./en.ts";

// The site menu's words in Vietnamese. Drafted for review by a native speaker.

export const vi: MenuMessages = {
  back: "← Quay lại",
  pageNavigation: "Điều hướng trang",
  toggleSidebar: "Mở hoặc đóng menu",
  closeSidebar: "Đóng menu",
  signIn: "Đăng nhập",
  logOut: "Đăng xuất",
  logOutLong: "Đăng xuất",
  interfaceLanguage: "Ngôn ngữ giao diện",
  learner: "Học viên",

  header: {
    friends: "Bạn bè", messages: "Tin nhắn", assistant: "Trợ lý học tập", statistics: "Thống kê",
    friendRequests: "lời mời kết bạn", unread: "chưa đọc",
    withCount: (label, amount, what) => `${label}, ${amount} ${what}`,
  },

  account: {
    open: "Xem thông tin tài khoản",
    signedIn: "Học viên đã đăng nhập",
    usernameHint: { before: "Bạn bè thêm bạn bằng tên người dùng ", after: "; tên hiển thị thì đặt gì cũng được." },
    profile: "Hồ sơ", settings: "Cài đặt", achievements: "🏆 Thành tích",
    friends: newRequests => newRequests ? `Bạn bè · ${newRequests} mới` : "Bạn bè",
  },

  sidebar: {
    navigation: "Điều hướng", home: "Trang chủ", dashboard: "Bảng học tập", village: "Quảng trường làng", achievements: "Thành tích",
    sections: { learn: "Học", practice: "Luyện tập", games: "🎮 Trò chơi", community: "Cộng đồng" },
    level: "Cấp độ", changeLevel: "· Đổi",
    lessons: "Bài học", vocabulary: "Từ vựng", grammar: "Ngữ pháp", grammarSummary: "Tóm tắt ngữ pháp",
    flashcards: "Thẻ ghi nhớ", listening: "Nghe", speaking: "Nói", reading: "Đọc", review: "Ôn tập",
    mockExam: "Thi thử", mistakes: "Sổ lỗi sai", arcade: "Trò chơi tiếng Anh", support: "Trợ giúp & hỗ trợ", unread: " chưa đọc",
  },

  courses: {
    title: "Ngôn ngữ đang học",
    current: name => `Ngôn ngữ đang học: ${name}. Đổi`,
    soon: "Sắp có",
    names: { japanese: "Tiếng Nhật", english: "Tiếng Anh", korean: "Tiếng Hàn", spanish: "Tiếng Tây Ban Nha", french: "Tiếng Pháp", chinese: "Tiếng Trung" },
  },

  theme: {
    names: { system: "Theo thiết bị", light: "Sáng", dark: "Tối" },
    current: name => `Giao diện: ${name}`,
    showing: isDark => isDark ? " (tối)" : " (sáng)",
    switchTo: name => `. Chuyển sang ${name}`,
  },

  notifications: {
    title: "Thông báo",
    button: newCount => newCount ? `Thông báo, ${newCount} mới` : "Thông báo",
    seeAll: "Xem tất cả",
    loadFailed: "Không tải được thông báo.",
    answerFailed: "Không thực hiện được. Vui lòng thử lại.",
    friendRequests: "Lời mời kết bạn",
    requestsWaiting: amount => `${amount} lời mời kết bạn đang chờ`,
    accept: "Đồng ý", decline: "Từ chối",
    acceptFrom: username => `Đồng ý lời mời kết bạn của ${username}`,
    declineFrom: username => `Từ chối lời mời kết bạn của ${username}`,
    seeAllFriends: "Xem tất cả ở Bạn bè →",
    unreadConversations: amount => `${amount} cuộc trò chuyện có tin chưa đọc`,
    unreadSupport: amount => `${amount} phản hồi chưa đọc từ bộ phận hỗ trợ`,
    recent: "Thông báo gần đây",
    loading: "Đang tải…",
    caughtUp: "Bạn đã xem hết thông báo.",
    isNew: "Mới",
  },
};
