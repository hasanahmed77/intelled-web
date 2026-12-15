import "server-only";

import { readCachedVerdicts, writeCachedVerdicts } from "@/features/written-marking/data";
import { judgeUnsureBoxes, type UnsureBox, type WorksheetJudgements } from "@/features/written-marking/judge";
import { callLimits, globalBudget, type CallLimit } from "@/features/written-marking/limits";
import { askSecondOpinion } from "@/features/written-marking/second-opinion";
import { createSupabaseAdminClient } from "@/shared/supabase/admin";

const TIMEOUT_MS = 15_000;

/** On when both are set; without them written answers are marked by the rules alone. */
function config() {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MARKING_MODEL;
  return apiKey && model ? { apiKey, model, timeoutMs: TIMEOUT_MS } : null;
}

/**
 * Counts one call against every limit, in order; false as soon as one is reached. Unlike
 * assertRateLimit this fails closed: if a counter can't be reached, no call is made.
 */
export async function passesLimits(
  limits: CallLimit[],
  hit: (limit: CallLimit) => Promise<boolean> = hitCounter
): Promise<boolean> {
  try {
    for (const limit of limits) if (!(await hit(limit))) return false;
    return true;
  } catch (error) {
    console.error("written marking: limit check failed; no second opinion", error);
    return false;
  }
}

async function hitCounter({ key, limit, windowMs }: CallLimit): Promise<boolean> {
  const { data, error } = await createSupabaseAdminClient().rpc("hit_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_ms: windowMs
  });
  if (error) throw new Error(error.message);
  return data === true;
}

/** Second opinions for a submission's unsure written points (see judge.ts). Never throws. */
export async function judgeWrittenAnswers(user: { id: string; paid: boolean }, boxes: UnsureBox[]): Promise<WorksheetJudgements> {
  const settings = config();
  const budget = globalBudget(process.env.WRITTEN_AI_DAILY_BUDGET);
  if (!settings || budget === 0 || boxes.length === 0) return {};
  const limits = callLimits(user.id, user.paid, budget);
  try {
    return await judgeUnsureBoxes(boxes, {
      model: settings.model,
      readCache: readCachedVerdicts,
      writeCache: (rows) => writeCachedVerdicts(rows, settings.model),
      allowCall: () => passesLimits(limits),
      ask: (request) => askSecondOpinion(settings, request)
    });
  } catch (error) {
    console.error("written marking failed; marking by the rules alone", error);
    return {};
  }
}
