import Link from "next/link";
import type { CatalogueSubject } from "@/features/worksheets/types";
import { topicPath } from "@/features/worksheets/paths";

/** Subjects → papers → topics. `done` counts worksheets attempted per "subject/paper/topic". */
export function Catalogue({ subjects, done }: { subjects: CatalogueSubject[]; done: Record<string, number> }) {
  if (subjects.length === 0) {
    return <p className="text-muted">No worksheets are published yet. Check back soon.</p>;
  }
  return (
    <div className="space-y-10">
      {subjects.map((subject) => (
        <section key={subject.id} className="space-y-4" data-testid={`subject-${subject.id}`}>
          <div>
            <p className="text-xs uppercase tracking-widest text-muted">
              {subject.qualification} · {subject.code}
            </p>
            <h2 className="text-2xl font-semibold">{subject.name}</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {subject.papers.map((paper) => (
              <div key={paper.paper} className="card space-y-3 p-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold">{paper.name}</h3>
                  <span className="text-xs text-muted">{paper.questionsPerWorksheet} questions per worksheet</span>
                </div>
                <ul className="divide-y divide-ink-800">
                  {paper.topics.map((topic) => {
                    const count = done[`${subject.id}/${paper.paper}/${topic.id}`] ?? 0;
                    return (
                      <li key={topic.id}>
                        <Link
                          href={topicPath(subject.id, paper.paper, topic.id)}
                          className="flex items-center justify-between gap-4 py-3 hover:text-accent"
                        >
                          <span>{topic.label}</span>
                          <span className="shrink-0 text-xs text-muted">
                            {count} of {topic.worksheets} done
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
