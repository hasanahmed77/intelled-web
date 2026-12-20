"use client";

import Link from "next/link";
import { type MouseEvent, useMemo, useState } from "react";
import type { TopicStanding } from "@/features/worksheets/data";
import { cataloguePath, topicPath } from "@/features/worksheets/paths";
import { crownFor } from "@/features/gamification/crowns";
import { TopicCrown } from "@/features/gamification/components/topic-crown";
import type { CatalogueSubject } from "@/features/worksheets/types";

type Filter = "all" | "started" | "new";

/** A topic once, with the papers it's practised on. */
type TopicRow = {
  id: string;
  label: string;
  section: number;
  papers: Array<{ paper: number; name: string; worksheets: number }>;
};

function topicRows(subject: CatalogueSubject): TopicRow[] {
  const rows = new Map<string, TopicRow>();
  for (const paper of subject.papers) {
    for (const t of paper.topics) {
      const row = rows.get(t.id) ?? {
        id: t.id,
        label: t.label,
        section: t.section,
        papers: [],
      };
      row.papers.push({
        paper: paper.paper,
        name: paper.name,
        worksheets: t.worksheets,
      });
      rows.set(t.id, row);
    }
  }
  // the papers list topics in syllabus order; keep the first paper's order and add the rest after their section
  return [...rows.values()].sort((a, b) => a.section - b.section);
}

const key = (subjectId: string, paper: number, topicId: string) =>
  `${subjectId}/${paper}/${topicId}`;

/**
 * Subject tabs, then one list of topics grouped by syllabus section, each with a button per paper
 * showing the student's progress there. Search and a started / not started filter narrow it down.
 * Switching subject only rewrites `?subject=` (no server round trip); the links work without JS.
 * Standings are keyed "subject/paper/topic".
 */
export function Catalogue({
  subjects,
  standings,
  showLevels,
  initialSubject,
  sections,
  paperLabels = {},
}: {
  subjects: CatalogueSubject[];
  standings: Record<string, TopicStanding>;
  showLevels: boolean;
  initialSubject: string;
  sections: Record<string, Record<number, string>>;
  /** Short paper labels per subject ("P1", or a unit's "S1"); "P<n>" where none is given. */
  paperLabels?: Record<string, Record<number, string>>;
}) {
  const [subjectId, setSubjectId] = useState(initialSubject);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];

  const rows = useMemo(() => (subject ? topicRows(subject) : []), [subject]);
  const started = (row: TopicRow) =>
    row.papers.some(
      (p) => standings[key(subject!.id, p.paper, row.id)]?.started,
    );
  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!q || r.label.toLowerCase().includes(q)) &&
      (filter === "all" || (filter === "started") === started(r)),
  );
  const groups = [...new Set(shown.map((r) => r.section))].map((section) => ({
    section,
    rows: shown.filter((r) => r.section === section),
  }));
  const sectionTitle = (n: number) =>
    sections[subject?.id ?? ""]?.[n] ?? `Section ${n}`;

  if (!subject) {
    return (
      <p className="text-muted">
        No worksheets are published yet. Check back soon.
      </p>
    );
  }

  const startedCount = (s: CatalogueSubject) =>
    topicRows(s).filter((r) =>
      r.papers.some((p) => standings[key(s.id, p.paper, r.id)]?.started),
    ).length;
  const selectSubject =
    (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      setSubjectId(id);
      setQuery("");
      setFilter("all");
      window.history.replaceState(window.history.state, "", cataloguePath(id));
    };
  const pill = (active: boolean) =>
    `rounded-full px-3 py-1 text-sm transition ${active ? "bg-white/10 text-white" : "text-muted hover:text-white"}`;
  const allPapers = subject.papers.map((p) => ({
    paper: p.paper,
    name: p.name,
  }));
  const label = (paper: number) => paperLabels[subject.id]?.[paper] ?? `P${paper}`;
  // A subject whose topics are each on one paper (an A Level's units) shows only that paper's button;
  // one whose topics share papers keeps a placeholder per missing paper so the columns line up.
  const sharedTopics = rows.some((r) => r.papers.length > 1);
  const perSet = [
    ...new Set(subject.papers.map((p) => p.questionsPerWorksheet)),
  ];
  // subject tabs grouped by qualification (O Level, International A Level …), in catalogue order
  const qualifications = [...new Set(subjects.map((s) => s.qualification))];

  return (
    <div className="space-y-6">
      {subjects.length > 1 ? (
        <nav className="space-y-3" aria-label="Subjects">
          {qualifications.map((qualification) => (
            <div key={qualification} className="space-y-2">
              {qualifications.length > 1 ? (
                <p className="text-xs uppercase tracking-widest text-muted">
                  {qualification}
                </p>
              ) : null}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {subjects
                  .filter((s) => s.qualification === qualification)
                  .map((s) => {
                    const active = s.id === subject.id;
                    const n = startedCount(s);
                    return (
                      <a
                        key={s.id}
                        href={cataloguePath(s.id)}
                        onClick={selectSubject(s.id)}
                        aria-current={active ? "page" : undefined}
                        data-testid={`subject-tab-${s.id}`}
                        className={`min-w-0 rounded-2xl border px-4 py-2.5 text-left transition ${active ? "border-accent/60 bg-accent/10" : "border-ink-700 hover:border-ink-600"}`}
                      >
                        <span
                          className={`block truncate font-medium ${active ? "text-white" : "text-muted"}`}
                        >
                          {s.name}
                        </span>
                        <span className="block text-xs text-muted">
                          {s.code} ·{" "}
                          {n > 0
                            ? `${n} topic${n === 1 ? "" : "s"} started`
                            : `${topicRows(s).length} topics`}
                        </span>
                      </a>
                    );
                  })}
              </div>
            </div>
          ))}
        </nav>
      ) : null}

      <section className="space-y-5" data-testid={`subject-${subject.id}`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted">
              {subject.qualification} · {subject.code}
            </p>
            <h2 className="text-2xl font-semibold">{subject.name}</h2>
          </div>
          <p className="text-xs text-muted">
            {perSet.length === 1
              ? `${perSet[0]} questions per set`
              : subject.papers
                  .map(
                    (p) =>
                      `${label(p.paper)}: ${p.questionsPerWorksheet} questions per set`,
                  )
                  .join(" · ")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-0 flex-1 basis-56">
            <span className="sr-only">Search topics</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${rows.length} topics`}
              className="input w-full"
              data-testid="topic-search"
            />
          </label>
          <div
            className="inline-flex rounded-full border border-ink-700 p-1"
            role="group"
            aria-label="Show topics"
          >
            {(
              [
                ["all", "All"],
                ["started", "Started"],
                ["new", "Not started"],
              ] as const
            ).map(([f, label]) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={pill(filter === f)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-[13rem_1fr] lg:gap-8">
          {/* section index: chips on small screens, a sticky list beside the topics on large ones */}
          <nav aria-label="Sections" className="mb-4 lg:mb-0">
            <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:sticky lg:top-[calc(var(--navbar-h)+1rem)] lg:flex-col lg:gap-0.5 lg:overflow-visible">
              {groups.map((g) => (
                <li key={g.section} className="shrink-0">
                  <a
                    href={`#section-${g.section}`}
                    className="block whitespace-nowrap rounded-full border border-ink-700 px-3 py-1 text-xs text-muted hover:text-white lg:truncate lg:whitespace-normal lg:rounded-lg lg:border-0 lg:px-2 lg:py-1.5 lg:text-sm"
                  >
                    {sectionTitle(g.section)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-8">
            {groups.length === 0 ? (
              <p className="text-muted">
                No topics match{q ? ` “${query.trim()}”` : ""}
                {filter === "started"
                  ? " that you've started"
                  : filter === "new"
                    ? " that you haven't started"
                    : ""}
                .
              </p>
            ) : null}
            {groups.map((g) => (
              <div
                key={g.section}
                id={`section-${g.section}`}
                className="scroll-mt-[calc(var(--navbar-h)+1rem)] space-y-2"
              >
                <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                  {sectionTitle(g.section)}
                </h3>
                <ul className="card divide-y divide-ink-800 px-4">
                  {g.rows.map((row) => (
                    <li
                      key={row.id}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="font-medium">{row.label}</span>
                      <span className="flex gap-2 sm:shrink-0">
                        {allPapers.map(({ paper, name }) => {
                          const p = row.papers.find((x) => x.paper === paper);
                          if (!p) {
                            if (!sharedTopics) return null;
                            return (
                              <span
                                key={paper}
                                className="hidden w-36 rounded-xl border border-dashed border-ink-800 px-3 py-1.5 text-xs text-muted/60 sm:block"
                                title={`Not on ${name}`}
                              >
                                <span className="block">{label(paper)}</span>
                                <span className="block">Not on this paper</span>
                              </span>
                            );
                          }
                          const standing =
                            standings[key(subject.id, paper, row.id)];
                          return (
                            <Link
                              key={paper}
                              href={topicPath(subject.id, paper, row.id)}
                              aria-label={`${row.label}, ${name}`}
                              className={`min-w-0 flex-1 rounded-xl border px-3 py-1.5 sm:w-36 sm:flex-none text-xs transition hover:border-accent/60 hover:text-accent ${standing?.started ? "border-accent/30" : "border-ink-700"}`}
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span
                                  className="font-medium text-white"
                                  title={name}
                                >
                                  {label(paper)}
                                </span>
                                {showLevels && crownFor(standing) ? (
                                  <TopicCrown crown={crownFor(standing)!} />
                                ) : null}
                              </span>
                              <span className="block text-muted">
                                {standing?.started
                                  ? `${standing.done} of ${p.worksheets} tried`
                                  : "Not started"}
                              </span>
                            </Link>
                          );
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
