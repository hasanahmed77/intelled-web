import { cache } from "react";
import { createSupabaseServerClient } from "@/shared/supabase/server";

export const fetchProfile = cache(async (userId: string) => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, primary_learning_goal, current_streak, longest_streak, last_activity_date, total_xp, level")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? null;
});

export const fetchUserLearningStats = cache(async (userId: string) => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_learning_stats")
    .select("attempt_count, avg_score, best_score, last_attempt_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ?? null;
});

export type WorksheetListItem = {
  id: string;
  title: string;
  difficulty: string;
  source: "ai" | "static";
  created_at: string;
  done: boolean;
};

/** One page of a user's problem sets, newest first. */
export async function fetchWorksheetPage(
  userId: string,
  offset: number,
  limit: number
): Promise<WorksheetListItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("worksheets")
    .select("id, title, difficulty, source, created_at, worksheet_attempts(id)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((w) => ({
    id: w.id as string,
    title: w.title as string,
    difficulty: w.difficulty as string,
    source: ((w.source as string | null) ?? "ai") as "ai" | "static",
    created_at: w.created_at as string,
    done: Array.isArray(w.worksheet_attempts) && w.worksheet_attempts.length > 0
  }));
}
