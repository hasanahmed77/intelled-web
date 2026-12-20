import { cache } from "react";
import { unstable_cache } from "next/cache";
import { readAll } from "@/shared/supabase/read-all";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import { createSupabasePublicServerClient } from "@/shared/supabase/public-server";
import { calculateStreakStats } from "@/features/gamification/streaks";
import { PASSED_WINDOW, type BoardSnapshot } from "@/features/gamification/leaderboard";
import { DAILY_GOAL_XP, DEFAULT_DAILY_GOAL_XP, dailyProgress, todayUtc, type DailyProgress } from "@/features/gamification/daily-goal";

export interface LeaderboardEntry {
  rank: number;
  /** server-side only: used to mark "You"; never passed to client components */
  user_id: string;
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
    .select("user_id, display_name, attempt_count, avg_score, current_streak, level")
    .order("attempt_count", { ascending: false })
    .order("avg_score", { ascending: false })
    .order("last_attempt_at", { ascending: true })
    .order("user_id", { ascending: true })
    .limit(10);

  if (error) throw new Error(error.message);

  return (data ?? []).map((entry, index) => ({
    rank: index + 1,
    user_id: entry.user_id,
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

/** A student's own leaderboard row and rank, wherever they are (fresh; null if not on the board). */
export async function fetchLeaderboardPosition(userId: string): Promise<LeaderboardEntry | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("leaderboard_position", { p_user: userId });
  if (error) throw new Error(error.message);
  const row = (data ?? [])[0];
  if (!row) return null;
  return {
    rank: row.rank,
    user_id: userId,
    display_name: row.display_name,
    attempt_count: row.attempt_count ?? 0,
    avg_score: Number(row.avg_score ?? 0),
    current_streak: row.current_streak ?? 0,
    level: row.level ?? 1
  };
}

/** The top of the board and the student's rank, read fresh, for rank-change notifications (GM-2). */
export async function fetchBoardSnapshot(userId: string): Promise<BoardSnapshot & { names: Map<string, string> }> {
  const admin = createSupabaseAdminClient();
  const [top, me] = await Promise.all([
    admin
      .from("leaderboard_stats")
      .select("user_id, display_name")
      .order("attempt_count", { ascending: false })
      .order("avg_score", { ascending: false })
      .order("last_attempt_at", { ascending: true })
      .order("user_id", { ascending: true })
      .limit(PASSED_WINDOW),
    fetchLeaderboardPosition(userId)
  ]);
  if (top.error) throw new Error(top.error.message);
  const rows = top.data ?? [];
  return {
    top: rows.map((r) => r.user_id as string),
    myRank: me?.rank ?? null,
    names: new Map([...rows.map((r) => [r.user_id as string, r.display_name as string] as const), ...(me ? [[userId, me.display_name] as const] : [])])
  };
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

/**
 * When the student practised: legacy attempts and every worksheet attempt (retries
 * count as practice). Newest first, as `{ created_at }` rows for `calculateStreakStats`.
 */
export async function fetchActivityDates(client: SupabaseClient, userId: string): Promise<Array<{ created_at: string }>> {
  const [legacy, worksheets] = await Promise.all([
    readAll((from, to) => client.from("worksheet_attempts").select("created_at").eq("user_id", userId).order("id").range(from, to)),
    readAll((from, to) => client.from("practice_attempts").select("submitted_at").eq("user_id", userId).order("id").range(from, to))
  ]);
  if (legacy.error) throw new Error(legacy.error.message);
  if (worksheets.error) throw new Error(worksheets.error.message);
  return [
    ...(legacy.data ?? []).map((a) => ({ created_at: a.created_at as string })),
    ...(worksheets.data ?? []).map((a) => ({ created_at: a.submitted_at as string }))
  ].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Current daily streak, computed from the user's practice dates. */
export async function fetchCurrentStreak(userId: string): Promise<number> {
  const supabase = await createSupabaseServerClient();
  return calculateStreakStats(await fetchActivityDates(supabase, userId)).currentStreak;
}

export type GamificationSnapshot = {
  level: number;
  badgeIds: string[];
  activity: Array<{ created_at: string }>;
  /** XP earned today and the daily goal (GM-3). */
  todayXp: number;
  goal: number;
};

/**
 * Level, badges and practice dates, read fresh (not request-cached), so a snapshot
 * before and after an attempt shows what the database triggers just awarded.
 */
export async function fetchGamificationSnapshot(userId: string): Promise<GamificationSnapshot> {
  const admin = createSupabaseAdminClient();
  const [profile, badges, activity, today] = await Promise.all([
    admin.from("profiles").select("level, daily_goal_xp").eq("id", userId).maybeSingle(),
    admin.from("user_badges").select("badge_id").eq("user_id", userId),
    fetchActivityDates(admin, userId),
    admin.from("daily_xp").select("xp").eq("user_id", userId).eq("day", todayUtc()).maybeSingle()
  ]);
  if (profile.error) throw new Error(profile.error.message);
  if (badges.error) throw new Error(badges.error.message);
  if (today.error) throw new Error(today.error.message);
  return {
    level: profile.data?.level ?? 1,
    badgeIds: (badges.data ?? []).map((b) => b.badge_id as string),
    activity,
    todayXp: today.data?.xp ?? 0,
    goal: profile.data?.daily_goal_xp ?? DEFAULT_DAILY_GOAL_XP
  };
}

/** Awards badges decided in code (e.g. guided-path milestones); already-held badges are ignored. */
export async function awardBadges(userId: string, badgeIds: string[]): Promise<void> {
  if (badgeIds.length === 0) return;
  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("user_badges")
    .upsert(badgeIds.map((badge_id) => ({ user_id: userId, badge_id })), { onConflict: "user_id,badge_id", ignoreDuplicates: true });
  if (error) throw new Error(error.message);
}

/** Today's XP against the daily goal (GM-3), for the signed-in student. */
export const fetchDailyProgress = cache(async (userId: string): Promise<DailyProgress> => {
  const supabase = await createSupabaseServerClient();
  const [profile, today] = await Promise.all([
    supabase.from("profiles").select("daily_goal_xp").eq("id", userId).maybeSingle(),
    supabase.from("daily_xp").select("xp").eq("user_id", userId).eq("day", todayUtc()).maybeSingle()
  ]);
  if (profile.error) throw new Error(profile.error.message);
  if (today.error) throw new Error(today.error.message);
  return dailyProgress(today.data?.xp ?? 0, profile.data?.daily_goal_xp ?? DEFAULT_DAILY_GOAL_XP);
});

/** Sets the student's daily goal; only the listed goals are accepted. */
export async function setDailyGoal(userId: string, xp: number): Promise<void> {
  if (!DAILY_GOAL_XP.includes(xp)) throw new Error("Pick one of the daily goals.");
  const { error } = await createSupabaseAdminClient().from("profiles").update({ daily_goal_xp: xp }).eq("id", userId);
  if (error) throw new Error(error.message);
}
