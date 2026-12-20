import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { canPractisePaidSets } from "@/features/billing/access";
import { DIFFICULTIES, type Difficulty } from "@/features/content/template";
import { AttemptResults } from "@/features/worksheets/components/attempt-results";
import { StreakRefresh } from "@/features/gamification/components/streak-refresh";
import { ResultsCelebration } from "@/features/gamification/components/results-celebration";
import { fetchCurrentStreak, fetchDailyProgress } from "@/features/gamification/data";
import { WorksheetHeader } from "@/features/worksheets/components/worksheet-header";
import { fetchAnswerKeys, fetchAttempt, fetchAttemptHistory, fetchAttemptQuestions, fetchProgress, fetchTopicWorksheets, fetchWorksheet } from "@/features/worksheets/data";
import { attemptPath, DIFFICULTY_LABEL, topicPath, worksheetPath } from "@/features/worksheets/paths";
import { guidedPath, pathChange, RULES } from "@/features/worksheets/progression";
import { ViewportSection } from "@/shared/ui/viewport-section";

type Params = Promise<{ attemptId: string }>;

export default async function AttemptPage({ params }: { params: Params }) {
  const { attemptId } = await params;
  const user = await requireUser(attemptPath(attemptId));
  // own attempts only (RLS and an explicit user check)
  const attempt = await fetchAttempt(user.id, attemptId);
  if (!attempt) notFound();
  const worksheetId = attempt.worksheetId;
  const worksheet = await fetchWorksheet(worksheetId);
  if (!worksheet) notFound();

  // the questions this attempt was marked on (a question changed later is a new row; the old one stays)
  const markedIds = attempt.result.questions.map((r) => r.questionId);
  const questionIds = markedIds.length ? markedIds : worksheet.questions.map((q) => q.id);
  // the student has submitted this worksheet, so the mark scheme can be shown
  const [questions, keys, progress, [topicWorksheets, history], paid, streak, daily] = await Promise.all([
    fetchAttemptQuestions(questionIds),
    fetchAnswerKeys(questionIds),
    fetchProgress(user.id, [worksheetId]),
    fetchTopicWorksheets(worksheet.subjectId, worksheet.paper, worksheet.topicId).then(
      async (ws) => [ws, await fetchAttemptHistory(user.id, ws.map((w) => w.id))] as const
    ),
    canPractisePaidSets(user),
    fetchCurrentStreak(user.id),
    fetchDailyProgress(user.id)
  ]);
  // the guided path just before and just after this attempt, and as it stands now
  const upTo = history.filter((a) => a.submittedAt <= attempt.submittedAt);
  const before = guidedPath(topicWorksheets, upTo.filter((a) => a.submittedAt < attempt.submittedAt));
  // the guided path (level changes, its next set) is a paid feature; free plans get the next untried Easy set
  const change = paid ? pathChange(before, guidedPath(topicWorksheets, upTo)) : null;
  const tried = new Set(history.map((a) => a.worksheetId));
  const nextSet = paid ? guidedPath(topicWorksheets, history).next : topicWorksheets.find((w) => w.difficulty === "easy" && !tried.has(w.id));
  const nextSummary = nextSet ? topicWorksheets.find((w) => w.id === nextSet.id) : undefined;
  const p = progress[worksheetId];
  const percent = Math.round((100 * attempt.awarded) / attempt.available);
  const isLatest = p?.latest.id === attempt.id;
  // celebrate (animate) only straight after submitting, not when coming back to old results
  // eslint-disable-next-line react-hooks/purity -- a server component reads the clock once per request
  const fresh = isLatest && Date.now() - new Date(attempt.submittedAt).getTime() < 2 * 60_000;

  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <StreakRefresh />
      <WorksheetHeader
        worksheet={worksheet}
        subjectName={worksheet.subjectName}
        paperName={worksheet.paperName}
        topicLabel={worksheet.topicLabel}
        title="Results"
      />
      {change ? (
        <p className="card border-accent/50 p-5 text-lg" data-testid="path-change">
          {change === "up"
            ? `You've moved up to ${DIFFICULTY_LABEL[after(before.level)]}. Guided practice will give you ${DIFFICULTY_LABEL[after(before.level)]} sets now.`
            : change === "mastered"
              ? "You've mastered this topic. Keep doing Hard sets now and then to stay sharp."
              : `Guided practice is moving you back a level to firm things up. ${RULES.UP_STREAK} strong sets in a row and you'll move up again.`}
        </p>
      ) : null}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-4xl font-semibold" data-testid="attempt-score">
            {attempt.awarded}/{attempt.available}
          </p>
          <p className="text-sm text-muted">
            {percent}% · submitted {new Date(attempt.submittedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            {isLatest ? "" : " (an earlier try)"}
          </p>
          {p && p.attempts > 1 ? (
            <p className="text-sm text-muted" data-testid="best-latest">
              Best {p.best.awarded}/{p.best.available} · latest {p.latest.awarded}/{p.latest.available} · {p.attempts} tries
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="button" href={topicPath(worksheet.subjectId, worksheet.paper, worksheet.topicId)}>
            Back to topic
          </Link>
          <Link className="button" href={worksheetPath(worksheet.id)}>
            Try again
          </Link>
          {nextSummary && nextSummary.id !== worksheet.id ? (
            <Link className="button button-primary" href={worksheetPath(nextSummary.id)} data-testid="next-set">
              Next: {DIFFICULTY_LABEL[nextSummary.difficulty]} set {nextSummary.number}
            </Link>
          ) : null}
        </div>
      </div>
      {isLatest ? (
        <ResultsCelebration
          xp={attempt.xpAwarded}
          fullMarks={attempt.awarded === attempt.available}
          streak={streak}
          dailyXp={daily.xp}
          dailyGoal={daily.goal}
          fresh={fresh}
        />
      ) : null}
      <AttemptResults attempt={attempt} questions={questions} keys={keys} />
    </ViewportSection>
  );
}

const after = (level: Difficulty): Difficulty => DIFFICULTIES[Math.min(DIFFICULTIES.indexOf(level) + 1, DIFFICULTIES.length - 1)];
