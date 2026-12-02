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

export type TopicProgressItem = {
  topicKey: string;
  displayTopic: string;
  masteryLevel: "beginner" | "avg" | "great" | "master";
  recommendedDifficulty: "easy" | "medium" | "hard";
  totalAttempts: number;
  mediumHighScoreCount: number;
  hardHighScoreCount: number;
  hardPerfectCount: number;
};

export type SubjectProgressItem = {
  educationType: string;
  subject: string;
  displaySubject: string;
  masteryLevel: "beginner" | "avg" | "great" | "master";
  topics: TopicProgressItem[];
};

export type ProfileDashboardProps = {
  initialTab: string;
  displayName: string;
  goalText: string;
  // Overview
  average: number;
  worksheetCount: number;
  attemptCount: number;
  currentStreak: number;
  longestStreak: number;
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
  subjectProgress: SubjectProgressItem[];
  // Badges
  earnedBadges: BadgeItem[];
  lockedBadges: BadgeItem[];
  // Problem sets
  worksheets: WorksheetItem[];
  totalWorksheets: number;
  worksheetLimit: number | null;
  // Subscription
  planId: string;
  planName: string;
  planStatus: string;
  periodEnd: string | null;
  freeUsed: number;
  freeLimit: number;
  staticUsed: number;
  staticLimit: number | null;
  aiUsed: number;
  aiLimit: number | null;
};
