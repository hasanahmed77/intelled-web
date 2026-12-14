import "server-only";

import type { Verdict } from "@/features/written-marking/second-opinion";
import { createSupabaseAdminClient } from "@/shared/supabase/admin";

/** Cached second-opinion verdicts by key (`written_marking_cache`, service role only). */
export async function readCachedVerdicts(keys: string[]): Promise<Map<string, Verdict>> {
  if (keys.length === 0) return new Map();
  const { data, error } = await createSupabaseAdminClient()
    .from("written_marking_cache")
    .select("key, met, quote")
    .in("key", keys);
  if (error) throw new Error(`written marking cache: ${error.message}`);
  return new Map(
    data.map((row) => [row.key as string, row.quote ? { met: row.met as boolean, quote: row.quote as string } : { met: row.met as boolean }])
  );
}

export async function writeCachedVerdicts(rows: Array<{ key: string; verdict: Verdict }>, model: string): Promise<void> {
  if (rows.length === 0) return;
  const { error } = await createSupabaseAdminClient()
    .from("written_marking_cache")
    .upsert(rows.map(({ key, verdict }) => ({ key, met: verdict.met, quote: verdict.quote ?? null, model })));
  if (error) throw new Error(`written marking cache: ${error.message}`);
}
