import "server-only";

import { createSupabaseAdminClient } from "@/shared/supabase/admin";

export type RateLimit = {
  /** What is limited and for whom, e.g. `worksheet-submit:<userId>`. */
  key: string;
  /** Hits allowed per window. */
  limit: number;
  windowMs: number;
  /** Error message when the limit is reached. */
  message: string;
};

/** Counts one hit and says whether it is within the limit. */
export type HitRateLimit = (key: string, limit: number, windowMs: number) => Promise<boolean>;

/** Counters in Postgres (`hit_rate_limit`), shared by every server instance (R-3). */
const hitInDatabase: HitRateLimit = async (key, limit, windowMs) => {
  const { data, error } = await createSupabaseAdminClient().rpc("hit_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_ms: windowMs
  });
  if (error) throw new Error(error.message);
  return data === true;
};

/**
 * Throws `message` when `key` has been hit more than `limit` times in the window.
 * If the counter can't be reached the hit is allowed (and logged): a limiter
 * problem must not stop students submitting their work.
 */
export async function assertRateLimit(params: RateLimit, hit: HitRateLimit = hitInDatabase): Promise<void> {
  let allowed: boolean;
  try {
    allowed = await hit(params.key, params.limit, params.windowMs);
  } catch (error) {
    console.error(`rate limit check failed for ${params.key.split(":")[0]}; allowing`, error);
    return;
  }
  if (!allowed) throw new Error(params.message);
}
