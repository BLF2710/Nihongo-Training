import api from "./axios";
import { notificationPageSchema, unreadCountSchema } from "./notificationSchemas";
import { parseResponse } from "./responses";

export type { AppNotification, NotificationKind, NotificationPage } from "./notificationSchemas";

const NOTIFICATIONS = "/notifications";
const READ_NOTIFICATIONS = "/notifications/read";

export const fetchNotifications = async (options: { before?: number; limit?: number } = {}, signal?: AbortSignal) =>
  parseResponse(notificationPageSchema, (await api.get<unknown>(NOTIFICATIONS, { signal, params: options })).data, NOTIFICATIONS);
/** Marks the given notifications, or all of them, as read. */
export const markNotificationsRead = async (ids?: number[]) =>
  parseResponse(unreadCountSchema, (await api.post<unknown>(READ_NOTIFICATIONS, ids ? { ids } : {})).data, READ_NOTIFICATIONS);
