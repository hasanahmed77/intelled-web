import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { ChooseSets } from "@/features/worksheets/components/choose-sets";
import { GuidedPanel } from "@/features/worksheets/components/guided-panel";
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
  const [progress, history] = await Promise.all([fetchProgress(user.id, ids), fetchAttemptHistory(user.id, ids)]);
  const path = guidedPath(worksheets, history);
  const choosing = mode === "choose";

  const tab = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm transition ${active ? "bg-white/10 text-white" : "text-muted hover:text-white"}`;

  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <Link href={cataloguePath()} className="text-sm text-muted hover:text-accent">
          ← All topics
        </Link>
        <p className="text-xs uppercase tracking-widest text-muted">
          {s.name} · {p.name}
        </p>
        <h1 className="text-3xl font-semibold">{t.label}</h1>
      </div>

      <nav className="inline-flex rounded-full border border-ink-700 p-1" aria-label="Practice mode">
        <Link href={topicPath(subject, paper, topic)} className={tab(!choosing)} aria-current={choosing ? undefined : "page"}>
          Guided
        </Link>
        <Link href={`${topicPath(subject, paper, topic)}?mode=choose`} className={tab(choosing)} aria-current={choosing ? "page" : undefined}>
          Choose myself
        </Link>
      </nav>

      {choosing ? (
        <ChooseSets worksheets={worksheets} progress={progress} level={path.level} />
      ) : (
        <GuidedPanel path={path} worksheets={worksheets} progress={progress} questionsPerWorksheet={p.questionsPerWorksheet} />
      )}
    </ViewportSection>
  );
}
