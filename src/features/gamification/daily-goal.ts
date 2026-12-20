/** GM-3: daily XP goals. Keep in step with the check on profiles.daily_goal_xp. */
export const DAILY_GOALS = [
  { id: "casual", label: "Casual", xp: 15, hint: "About one set a day" },
  { id: "regular", label: "Regular", xp: 30, hint: "About two sets a day" },
  { id: "serious", label: "Serious", xp: 50, hint: "About three or four sets a day" },
  { id: "intense", label: "Intense", xp: 80, hint: "Five sets or more a day" }
] as const;

export type DailyGoal = (typeof DAILY_GOALS)[number];
export const DEFAULT_DAILY_GOAL_XP = 30;
export const DAILY_GOAL_XP = DAILY_GOALS.map((g) => g.xp) as number[];

export const goalFor = (xp: number): DailyGoal => DAILY_GOALS.find((g) => g.xp === xp) ?? DAILY_GOALS[1];

export type DailyProgress = { xp: number; goal: number; met: boolean; ratio: number };

export function dailyProgress(xp: number, goal: number): DailyProgress {
  const safeXp = Math.max(0, Math.floor(xp));
  const safeGoal = goal > 0 ? goal : DEFAULT_DAILY_GOAL_XP;
  return { xp: safeXp, goal: safeGoal, met: safeXp >= safeGoal, ratio: Math.min(1, safeXp / safeGoal) };
}

/** True when this attempt took today's XP from below the goal to the goal or past it. */
export const goalJustMet = (beforeXp: number, afterXp: number, goal: number) => beforeXp < goal && afterXp >= goal;

/** Today's date as the database counts it (UTC, like the streak). */
export const todayUtc = (now = new Date()) => now.toISOString().slice(0, 10);
