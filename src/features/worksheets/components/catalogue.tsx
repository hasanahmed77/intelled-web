import Link from "next/link";
import type { TopicStanding } from "@/features/worksheets/data";
import { DIFFICULTY_LABEL, topicPath } from "@/features/worksheets/paths";
import type { CatalogueSubject } from "@/features/worksheets/types";

/** Subjects → papers → topics, each with the student's guided level and sets tried. Standings are keyed "subject/paper/topic". */
export function Catalogue({ subjects, standings, showLevels }: { subjects: CatalogueSubject[]; standings: Record<string, TopicStanding>; showLevels: boolean }) {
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
                  <span className="text-xs text-muted">{paper.questionsPerWorksheet} questions per set</span>
                </div>
                <ul className="divide-y divide-ink-800">
                  {paper.topics.map((topic) => {
                    const standing = standings[`${subject.id}/${paper.paper}/${topic.id}`];
                    return (
                      <li key={topic.id}>
                        <Link
                          href={topicPath(subject.id, paper.paper, topic.id)}
                          className="flex items-center justify-between gap-4 py-3 hover:text-accent"
                        >
                          <span>{topic.label}</span>
                          <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                            {standing?.started ? (
                              <>
                                <span>
                                  {standing.done} of {topic.worksheets} tried
                                </span>
                                {showLevels ? (
                                  <span className="rounded-full border border-accent/40 px-2 py-0.5 text-accent" data-testid="topic-level">
                                    {standing.mastered ? "Mastered" : DIFFICULTY_LABEL[standing.level]}
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              <span>Not started</span>
                            )}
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
