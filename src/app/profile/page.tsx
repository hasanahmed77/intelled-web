import { isAdminEmail, requireUser } from "@/features/auth/server";
import { hasPaidPlan } from "@/features/billing/plan-access";
import { getCurrentSubscription, listActivePlans } from "@/features/billing/data";
import { fetchProfile, fetchUserLearningStats } from "@/features/profile/data";
import { fetchWorksheets } from "@/features/practice/data";
import { fetchCatalogue, fetchTopicStandings } from "@/features/worksheets/data";
import { topicPath } from "@/features/worksheets/paths";
import { fetchUserBadges, fetchCurrentChallengeProgress } from "@/features/gamification/data";
import { getLevelInfo, getCurrentWeekChallenge, BADGE_DEFINITIONS } from "@/features/gamification/types";
import { ProfileDashboard } from "@/features/profile/components/profile-dashboard";
import type { BadgeItem, TopicProgressItem, WorksheetItem } from "@/features/profile/components/profile-dashboard";
import type { BillingPlanId } from "@/features/billing/types";

const VALID_TABS = ["overview", "progress", "badges", "sets", "subscription"] as const;
const PAGE_SIZE = 10;
const PLAN_DISPLAY_NAME: Partial<Record<BillingPlanId, string>> = {
  free: "FREE",
  curated_essential: "ESSENTIAL",
  curated_focus: "FOCUS",
  curated_scholar: "SCHOLAR",
  ai_spark: "AI SPARK",
  ai_flow: "AI FLOW",
  ai_master: "AI MASTER",
  hybrid_plus: "PLUS",
  hybrid_pro: "PRO",
  hybrid_elite: "ELITE"
};

function getPlanDisplayName(planId: BillingPlanId, fallbackName?: string | null) {
  return PLAN_DISPLAY_NAME[planId] ?? fallbackName?.toUpperCase() ?? "PLAN";
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawTab = typeof params.tab === "string" ? params.tab : "overview";
  const initialTab = VALID_TABS.includes(rawTab as (typeof VALID_TABS)[number])
    ? rawTab
    : "overview";

  const user = await requireUser("/profile");
  const fallbackName = (user.email ?? "user").split("@")[0];

  const [{ data: worksheetData, total: totalWorksheets }, billing, plans, profile, learningStats, catalogue, standings, userBadges, challengeProgress] =
    await Promise.all([
      fetchWorksheets(user.id, PAGE_SIZE, 0),
      getCurrentSubscription(user.id),
      listActivePlans(),
      fetchProfile(user.id),
      fetchUserLearningStats(user.id),
      fetchCatalogue(),
      fetchTopicStandings(user.id),
      fetchUserBadges(user.id),
      fetchCurrentChallengeProgress(user.id),
    ]);

  // the same rule as canPractisePaidSets, from the subscription already read above
  const paid = isAdminEmail(user.email) || hasPaidPlan(billing.subscription);
  const displayName = profile?.full_name?.trim() || fallbackName;
  const goalText = profile?.primary_learning_goal?.trim()
    ? `Focused on ${profile.primary_learning_goal}.`
    : "Track your learning progress and achievements.";

  const average = Math.round(Number(learningStats?.avg_score ?? 0));
  const setsCompleted = learningStats?.attempt_count ?? 0;

  // Billing
  const currentPlanId = (billing.subscription?.plan_id ?? "free") as BillingPlanId;
  const currentPlan =
    plans.find((p) => p.id === currentPlanId) ?? plans.find((p) => p.id === "free") ?? null;
  const freeUsed = billing.usage?.free_static_problem_sets_used_lifetime ?? 0;
  const staticUsed = billing.usage?.period_static_problem_sets_used ?? 0;
  const staticLimit =
    currentPlanId === "free" ? null : (currentPlan?.static_problem_sets_per_period ?? null);

  // XP / Level
  const totalXp = profile?.total_xp ?? 0;
  const { current: lvl, next: nextLvl, progressPct } = getLevelInfo(totalXp);

  // Weekly challenge
  const weeklyChallenge = getCurrentWeekChallenge();
  const challengeDone = challengeProgress?.progress ?? 0;
  const challengeCompleted = challengeProgress?.completed ?? false;
  const challengePct = Math.min(Math.round((challengeDone / weeklyChallenge.goal) * 100), 100);

  // Badges
  const earnedIds = new Set(userBadges.map((b) => b.badge_id));
  const earnedBadges: BadgeItem[] = BADGE_DEFINITIONS.filter((b) => earnedIds.has(b.id));
  const lockedBadges: BadgeItem[] = BADGE_DEFINITIONS.filter((b) => !earnedIds.has(b.id));

  // Archived (legacy) sets: all of them, never trimmed to a plan limit
  const worksheetItems: WorksheetItem[] = worksheetData.map((w) => ({
    id: w.id,
    title: w.title,
    difficulty: w.difficulty,
    source: ((w.source as string | null) ?? "ai") as "ai" | "static",
    created_at: w.created_at,
    done: w.done ?? false,
  }));

  // Topics started in the new worksheets, in catalogue order
  const topics: TopicProgressItem[] = catalogue.flatMap((subject) =>
    subject.papers.flatMap((paper) =>
      paper.topics.flatMap((topic) => {
        const key = `${subject.id}/${paper.paper}/${topic.id}`;
        const standing = standings[key];
        if (!standing?.started) return [];
        return [{
          key,
          href: topicPath(subject.id, paper.paper, topic.id),
          subjectName: subject.name,
          paperName: paper.name,
          label: topic.label,
          level: standing.level,
          mastered: standing.mastered,
          done: standing.done,
          total: topic.worksheets
        }];
      })
    )
  );

  return (
    <ProfileDashboard
      initialTab={initialTab}
      displayName={displayName}
      goalText={goalText}
      average={average}
      setsCompleted={setsCompleted}
      topicsStarted={topics.length}
      currentStreak={profile?.current_streak ?? 0}
      longestStreak={profile?.longest_streak ?? 0}
      totalXp={totalXp}
      levelNumber={lvl.level}
      levelName={lvl.name}
      nextLevelName={nextLvl?.name ?? null}
      xpIntoLevel={totalXp - lvl.minXp}
      xpNeededForNext={nextLvl ? nextLvl.minXp - lvl.minXp : null}
      progressPct={progressPct}
      weeklyChallenge={weeklyChallenge}
      challengeDone={challengeDone}
      challengeCompleted={challengeCompleted}
      challengePct={challengePct}
      topics={topics}
      earnedBadges={earnedBadges}
      lockedBadges={lockedBadges}
      worksheets={worksheetItems}
      totalWorksheets={totalWorksheets}
      planId={currentPlanId}
      showLevels={paid}
      planName={getPlanDisplayName(currentPlanId, currentPlan?.name)}
      planStatus={billing.subscription?.status ?? "active"}
      periodEnd={billing.subscription?.period_end ?? null}
      freeUsed={freeUsed}
      freeLimit={currentPlan?.free_static_problem_sets_lifetime_limit ?? 5}
      staticUsed={staticUsed}
      staticLimit={staticLimit}
    />
  );
}
