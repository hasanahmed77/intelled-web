/**
 * How many second opinions (OpenAI calls, one per answer box) may be made, so marking cost stays
 * bounded (owner decision 2026-12-15). Every limit is checked before a call; if a counter can't
 * be read, no call is made (fail closed: an outage costs marks, never money).
 */
export type CallLimit = { key: string; limit: number; windowMs: number };

const MINUTE = 60_000;
const DAY = 86_400_000;

export const SECOND_OPINION_LIMITS = {
  /** A student on the free plan, per day. */
  freePerDay: 5,
  /** A student on a paid plan (or an admin), per day. */
  paidPerDay: 40,
  /** Any student, per 10 minutes: stops a burst of resubmissions using the day's allowance at once. */
  perTenMinutes: 15,
  /** Everyone together, per day: a ceiling on the whole bill even if many accounts are made. */
  globalPerDay: 4000
} as const;

/** Most boxes one submission may send for a second opinion. */
export const MAX_BOXES_PER_SUBMISSION = 6;

/** The counters one call must pass, in order. `globalPerDay` can be lowered with WRITTEN_AI_DAILY_BUDGET. */
export function callLimits(userId: string, paid: boolean, globalPerDay: number = SECOND_OPINION_LIMITS.globalPerDay): CallLimit[] {
  return [
    { key: `written-ai-burst:${userId}`, limit: SECOND_OPINION_LIMITS.perTenMinutes, windowMs: 10 * MINUTE },
    { key: `written-ai:${userId}`, limit: paid ? SECOND_OPINION_LIMITS.paidPerDay : SECOND_OPINION_LIMITS.freePerDay, windowMs: DAY },
    { key: "written-ai-global", limit: globalPerDay, windowMs: DAY }
  ];
}

/** WRITTEN_AI_DAILY_BUDGET as a whole number of calls, or the default; 0 turns second opinions off. */
export function globalBudget(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === "") return SECOND_OPINION_LIMITS.globalPerDay;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : SECOND_OPINION_LIMITS.globalPerDay;
}
