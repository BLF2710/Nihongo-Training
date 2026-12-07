import type { AppNotification } from "../../api/notificationSchemas.ts";
import type { Elapsed } from "../../lib/notifications.ts";
import type { NotificationMessages } from "./en.ts";

// Notifications in Vietnamese. Drafted for review by a native speaker. Names, subjects and achievement titles come
// from the server as they are.

type ChallengeData = AppNotification["data"];
const DEFAULT_CHALLENGE_DAYS = 7;
const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

const whoOf = (item: AppNotification) => item.actor ? `${item.actor.displayName} (@${item.actor.username})` : "Một học viên";

function describeChallenge(who: string, data: ChallengeData): string {
  const goal = data.metric === "lessons" ? "nhiều bài học nhất" : "nhiều XP nhất";
  const unit = data.metric === "lessons" ? "bài học" : "XP";
  switch (data.event) {
    case "invited": return `${who} đã gửi thử thách cho bạn: ${goal} trong ${data.days ?? DEFAULT_CHALLENGE_DAYS} ngày.`;
    case "accepted": return `${who} đã nhận thử thách của bạn. Thử thách đã bắt đầu!`;
    case "declined": return `${who} đã từ chối thử thách của bạn.`;
    case "finished": {
      const score = `${data.myScore ?? 0} - ${data.theirScore ?? 0} ${unit}`;
      if (data.outcome === "won") return `Bạn đã thắng thử thách với ${who}, ${score}!`;
      if (data.outcome === "lost") return `${who} đã thắng thử thách với bạn, ${score}.`;
      return `Thử thách giữa bạn và ${who} kết thúc hòa, ${score}.`;
    }
    default: return `${who} đã gửi cho bạn một thử thách.`;
  }
}

export const vi: NotificationMessages = {
  describe(item: AppNotification): string {
    const who = whoOf(item);
    switch (item.kind) {
      case "friend_request": return `${who} đã gửi cho bạn lời mời kết bạn.`;
      case "friend_accepted": return `${who} đã đồng ý lời mời kết bạn của bạn.`;
      case "support_reply": return `Bộ phận hỗ trợ đã trả lời “${item.data.subject || "yêu cầu của bạn"}”.`;
      case "achievement": return `Bạn đã đạt thành tích: ${item.data.title || "một thành tích mới"}.`;
      case "level_up": return item.data.level === undefined ? "Bạn đã lên cấp!" : `Bạn đã lên cấp ${item.data.level}!`;
      case "nudge": return `${who} nhắc bạn: hôm nay học bài thôi!`;
      case "cheer": return `${who} đã cổ vũ bạn${item.data.reason ? ` vì ${item.data.reason}` : ""}.`;
      case "challenge": return describeChallenge(who, item.data);
    }
  },
  timeAgo(elapsed: Elapsed): string {
    switch (elapsed.unit) {
      case "now": return "vừa xong";
      case "minutes": return `${elapsed.amount} phút trước`;
      case "hours": return `${elapsed.amount} giờ trước`;
      case "days": return `${elapsed.amount} ngày trước`;
      case "date": return elapsed.date.toLocaleDateString("vi-VN", DATE_FORMAT);
    }
  },
  fullTime: date => date.toLocaleString("vi-VN"),

  page: {
    title: "Thông báo",
    intro: "Lời mời kết bạn, phản hồi từ bộ phận hỗ trợ và thành tích trong 6 tháng qua.",
    loadFailed: "Không tải được thông báo của bạn.",
    olderFailed: "Không tải được các thông báo cũ hơn.",
    tryAgain: "Thử lại",
    loading: "Đang tải thông báo…",
    emptyTitle: "Chưa có thông báo nào",
    emptyDetail: "Lời mời kết bạn, phản hồi từ bộ phận hỗ trợ và thành tích mới sẽ hiện ở đây.",
    isNew: "Mới",
    loadingMore: "Đang tải…",
    loadOlder: "Xem thông báo cũ hơn",
    friendsHint: { before: "Bạn có thể trả lời lời mời kết bạn ở trang ", link: "Bạn bè", after: "." },
  },

  toasts: {
    requested: person => `${person} đã gửi cho bạn lời mời kết bạn.`,
    accepted: person => `${person} đã đồng ý lời mời kết bạn của bạn.`,
    viewRequests: "Xem lời mời",
    viewProfile: "Xem hồ sơ",
    dismiss: "Đóng",
    dismissWhat: " thông báo",
  },
};
