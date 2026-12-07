import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { TopicWorksheets } from "@/features/worksheets/components/topic-worksheets";
import { fetchCatalogue, fetchProgress, fetchTopicWorksheets } from "@/features/worksheets/data";
import { cataloguePath, topicPath } from "@/features/worksheets/paths";
import { ViewportSection } from "@/shared/ui/viewport-section";

type Params = Promise<{ subject: string; paper: string; topic: string }>;

export default async function TopicPage({ params }: { params: Params }) {
  const { subject, paper: paperParam, topic } = await params;
  const paper = Number(paperParam);
  const user = await requireUser(topicPath(subject, paper, topic));
  if (!Number.isInteger(paper)) notFound();

  const catalogue = await fetchCatalogue();
  const s = catalogue.find((x) => x.id === subject);
  const p = s?.papers.find((x) => x.paper === paper);
  const t = p?.topics.find((x) => x.id === topic);
  if (!s || !p || !t) notFound();

  const worksheets = await fetchTopicWorksheets(subject, paper, topic);
  const progress = await fetchProgress(user.id, worksheets.map((w) => w.id));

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
      <TopicWorksheets worksheets={worksheets} progress={progress} />
    </ViewportSection>
  );
}
