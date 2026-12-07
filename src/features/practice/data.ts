import "server-only";

import { createSupabaseServerClient } from "@/shared/supabase/server";

// Legacy sets (AI and curated): a read-only archive since L-1. Only reads remain.

export async function fetchWorksheets(userId: string, limit = 10, offset = 0) {
  const supabase = await createSupabaseServerClient();
  const { data, count } = await supabase
    .from("worksheets")
    .select("id, title, topic, difficulty, language, source, created_at, worksheet_attempts(id)", {
      count: "exact"
    })
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  return {
    data: (data ?? []).map((worksheet) => ({
      ...worksheet,
      done: Array.isArray(worksheet.worksheet_attempts) && worksheet.worksheet_attempts.length > 0
    })),
    total: count ?? 0
  };
}

export async function fetchWorksheetWithQuestions(userId: string, worksheetId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("worksheets")
    .select("id, title, topic, education_type, subject, difficulty, language, source, questions, created_at")
    .eq("id", worksheetId)
    .eq("user_id", userId)
    .single();

  return data;
}

export async function fetchAttemptByWorksheet(userId: string, worksheetId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("worksheet_attempts")
    .select("id, score, answers, created_at")
    .eq("user_id", userId)
    .eq("worksheet_id", worksheetId)
    .maybeSingle();

  return data;
}
