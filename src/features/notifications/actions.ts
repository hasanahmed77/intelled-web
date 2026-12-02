"use server";

import { requireUser } from "@/features/auth/server";
import {
  fetchUnreadNotificationCount,
  listUserNotifications,
  markAllNotificationsRead
} from "@/features/notifications/data";

export async function listNotificationsAction() {
  const user = await requireUser();
  return listUserNotifications(user.id);
}

export async function unreadNotificationCountAction() {
  const user = await requireUser();
  return fetchUnreadNotificationCount(user.id);
}

export async function markNotificationsReadAction() {
  const user = await requireUser();
  await markAllNotificationsRead(user.id);
  return { ok: true };
}
