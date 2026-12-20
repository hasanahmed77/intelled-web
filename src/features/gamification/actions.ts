"use server";

import { revalidatePath } from "next/cache";
import { getUser, requireUser } from "@/features/auth/server";
import { fetchCurrentStreak, fetchDailyProgress, setDailyGoal } from "@/features/gamification/data";

export type NavbarStats = { streak: number; todayXp: number; goal: number };

/** Streak and today's XP against the daily goal for the signed-in user; zeros when signed out. */
export async function navbarStatsAction(): Promise<NavbarStats> {
  const user = await getUser();
  if (!user) {
    return { streak: 0, todayXp: 0, goal: 0 };
  }
  const [streak, daily] = await Promise.all([fetchCurrentStreak(user.id), fetchDailyProgress(user.id)]);
  return { streak, todayXp: daily.xp, goal: daily.goal };
}

/** GM-3: the student picks a daily XP goal on their profile. */
export async function setDailyGoalAction(formData: FormData): Promise<void> {
  const user = await requireUser("/profile");
  await setDailyGoal(user.id, Number(formData.get("goal")));
  revalidatePath("/profile");
}
