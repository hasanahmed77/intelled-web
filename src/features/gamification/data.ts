import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { createSupabasePublicServerClient } from "@/shared/supabase/public-server";
import { calculateStreakStats } from "@/features/gamification/streaks";

export interface LeaderboardEntry {
  rank: number;
  display_name: string;
  attempt_count: number;
  avg_score: number;
  current_streak: number;
  level: number;
}

const getCachedLeaderboard = unstable_cache(async (): Promise<LeaderboardEntry[]> => {
  const supabase = createSupabasePublicServerClient();
  const { data, error } = await supabase
    .from("leaderboard_stats")
    .select("display_name, attempt_count, avg_score, current_streak, level")
    .order("attempt_count", { ascending: false })
    .order("avg_score", { ascending: false })
    .order("last_attempt_at", { ascending: true })
    .limit(10);

  if (error) throw new Error(error.message);

  return (data ?? []).map((entry, index) => ({
    rank: index + 1,
    display_name: entry.display_name,
    attempt_count: entry.attempt_count ?? 0,
    avg_score: Number(entry.avg_score ?? 0),
    current_streak: entry.current_streak ?? 0,
    level: entry.level ?? 1
  }));
}, ["leaderboard"], { revalidate: 300, tags: ["leaderboard"] });

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  return getCachedLeaderboard();
}

export interface UserBadge {
  badge_id: string;
  earned_at: string;
}

export const fetchUserBadges = cache(async (userId: string): Promise<UserBadge[]> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_badges")
    .select("badge_id, earned_at")
    .eq("user_id", userId)
    .order("earned_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
});

export interface ChallengeProgress {
  challenge_index: number;
  progress: number;
  completed: boolean;
  completed_at: string | null;
  week_start: string;
}

export const fetchCurrentChallengeProgress = cache(
  async (userId: string): Promise<ChallengeProgress | null> => {
    const supabase = await createSupabaseServerClient();

    const today = new Date();
    const dow = today.getUTCDay();
    const monday = new Date(today);
    monday.setUTCHours(0, 0, 0, 0);
    monday.setUTCDate(monday.getUTCDate() - ((dow + 6) % 7));
    const weekStart = monday.toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("user_challenge_progress")
      .select("challenge_index, progress, completed, completed_at, week_start")
      .eq("user_id", userId)
      .eq("week_start", weekStart)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ?? null;
  }
);

/** Current daily streak, computed from the user's attempt dates. */
export async function fetchCurrentStreak(userId: string): Promise<number> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("worksheet_attempts")
    .select("created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return calculateStreakStats(data ?? []).currentStreak;
}
