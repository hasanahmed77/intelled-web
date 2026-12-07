import { RULES } from "@/features/worksheets/progression";

/** Whole-number percentage of marks. */
export const percent = (s: { awarded: number; available: number }) => (s.available > 0 ? Math.round((100 * s.awarded) / s.available) : 0);

/** Colour classes for a score: green at the move-up bar, red under the move-down bar, amber between. */
export function scoreTone(ratio: number | null): string {
  if (ratio === null) return "border-ink-700 text-muted hover:border-ink-500";
  if (ratio >= RULES.UP_AT) return "border-emerald-500/60 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400";
  if (ratio >= RULES.DOWN_BELOW) return "border-amber-500/60 bg-amber-500/10 text-amber-200 hover:border-amber-400";
  return "border-red-500/60 bg-red-500/10 text-red-300 hover:border-red-400";
}
