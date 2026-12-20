// Data shapes the profile page passes to the dashboard.

export type BadgeItem = {
  id: string;
  name: string;
  description: string;
  icon: string;
};

export type WorksheetItem = {
  id: string;
  title: string;
  difficulty: string;
  source: "ai" | "static";
  created_at: string;
  done: boolean;
};

/** Guided-path standing in one topic the student has started (new worksheets). */
export type TopicProgressItem = {
  key: string;
  href: string;
  subjectName: string;
  paperName: string;
  label: string;
  level: "easy" | "medium" | "hard";
  mastered: boolean;
  /** Worksheets tried / available in the topic. */
  done: number;
  total: number;
};

export type ProfileDashboardProps = {
  initialTab: string;
  displayName: string;
  goalText: string;
  // Overview
  average: number;
  /** Scored sets: legacy sets plus first tries of worksheets. */
  setsCompleted: number;
  topicsStarted: number;
  currentStreak: number;
  longestStreak: number;
  /** GM-3: XP earned today and the daily goal. */
  dailyXp: number;
  dailyGoal: number;
  /** GM-5: topic papers at each crown (paid plans only show them). */
  crowns: Record<"easy" | "medium" | "hard" | "mastered", number>;
  // Progress
  totalXp: number;
  levelNumber: number;
  levelName: string;
  nextLevelName: string | null;
  xpIntoLevel: number;
  xpNeededForNext: number | null;
  progressPct: number;
  weeklyChallenge: { title: string; description: string; goal: number };
  challengeDone: number;
  challengeCompleted: boolean;
  challengePct: number;
  topics: TopicProgressItem[];
  /** Guided levels are shown on paid plans only (Guided mode is paid). */
  showLevels: boolean;
  // Badges
  earnedBadges: BadgeItem[];
  lockedBadges: BadgeItem[];
  // Archived sets (legacy, read-only since L-1)
  worksheets: WorksheetItem[];
  totalWorksheets: number;
  // Subscription
  planId: string;
  planName: string;
  planStatus: string;
  periodEnd: string | null;
};
