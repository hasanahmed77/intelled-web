import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { canPractisePaidSets } from "@/features/billing/access";
import { ChooseSets } from "@/features/worksheets/components/choose-sets";
import { GuidedPanel } from "@/features/worksheets/components/guided-panel";
import { ModeTabs } from "@/features/worksheets/components/mode-tabs";
import { PAID_SETS_TEXT, PaidLock } from "@/features/worksheets/components/paid-lock";
import { fetchAttemptHistory, fetchCatalogue, fetchProgress, fetchTopicWorksheets } from "@/features/worksheets/data";
import { cataloguePath, topicPath } from "@/features/worksheets/paths";
import { guidedPath } from "@/features/worksheets/progression";
import { ViewportSection } from "@/shared/ui/viewport-section";

type Params = Promise<{ subject: string; paper: string; topic: string }>;
type SearchParams = Promise<{ mode?: string }>;

export default async function TopicPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ subject, paper: paperParam, topic }, { mode }] = await Promise.all([params, searchParams]);
  const paper = Number(paperParam);
  const user = await requireUser(topicPath(subject, paper, topic));
  if (!Number.isInteger(paper)) notFound();

  // both reads go out together; the worksheets are simply unused if the topic is unknown
  const [catalogue, worksheets] = await Promise.all([fetchCatalogue(), fetchTopicWorksheets(subject, paper, topic)]);
  const s = catalogue.find((x) => x.id === subject);
  const p = s?.papers.find((x) => x.paper === paper);
  const t = p?.topics.find((x) => x.id === topic);
  if (!s || !p || !t) notFound();

  const ids = worksheets.map((w) => w.id);
  const [progress, history, paid] = await Promise.all([fetchProgress(user.id, ids), fetchAttemptHistory(user.id, ids), canPractisePaidSets(user)]);
  const path = guidedPath(worksheets, history);
  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <Link href={cataloguePath(subject)} className="text-sm text-muted hover:text-accent">
          ← All topics
        </Link>
        <p className="text-xs uppercase tracking-widest text-muted">
          {s.name} · {p.name}
        </p>
        <h1 className="text-3xl font-semibold">{t.label}</h1>
      </div>

      <ModeTabs
        initial={mode === "choose" || (!paid && mode !== "guided") ? "choose" : "guided"}
        basePath={topicPath(subject, paper, topic)}
        guided={
          paid ? (
            <GuidedPanel path={path} worksheets={worksheets} progress={progress} questionsPerWorksheet={p.questionsPerWorksheet} />
          ) : (
            <PaidLock
              testId="guided-locked"
              title="Guided mode is part of the paid plans"
              body={`Guided mode picks your next set and moves you from Easy to Hard as you improve. ${PAID_SETS_TEXT}`}
              backHref={`${topicPath(subject, paper, topic)}?mode=choose`}
              backLabel="Practise Easy sets"
            />
          )
        }
        choose={<ChooseSets worksheets={worksheets} progress={progress} level={paid ? path.level : null} paid={paid} />}
      />
    </ViewportSection>
  );
}
