"use server";

import { getUser } from "@/features/auth/server";
import { fetchCurrentStreak } from "@/features/gamification/data";

/** Streak for the signed-in user; 0 when signed out. */
export async function currentStreakAction(): Promise<number> {
  const user = await getUser();
  if (!user) {
    return 0;
  }
  return fetchCurrentStreak(user.id);
}
