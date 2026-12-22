/**
 * Gap report across a subject's pattern catalogues: which answer types the patterns use, and what
 * each topic says the build still needs ("What this means for the build"). Run after analysing
 * every topic and before writing templates, so missing answer types, diagrams and inputs are built
 * once for the whole subject. Pure: takes the catalogue texts.
 */

export type TopicGaps = { topic: string; answerTypes: string[]; buildNotes: string[] };
export type GapReport = { topics: TopicGaps[]; answerTypeCounts: Record<string, number>; unsupported: Array<{ topic: string; line: string }> };

/** Answer types the marking engine has (src/features/marking/types.ts). */
export const KNOWN_ANSWER_TYPES = [
  "number", "exact", "expression", "equation", "inequality", "set", "tuple", "matrix", "text", "irrational", "venn", "written",
  "unit", "choice", "tick-table", "select", "match", "order", "gaps", "formula",
  "chem-formula", "chem-equation", "word-equation", "electron-config", "layout"
];

/**
 * Backlog stories that are built: a need that names only these (e.g. "unit choice (M-17)")
 * is met and no longer flagged. Add a story here when it is marked done in the backlog.
 */
export const BUILT_STORIES = new Set(["M-10", "M-11", "M-12", "M-13", "M-14", "M-15", "M-16", "M-17", "M-21", "M-22", "M-25"]);

/** The section under a "## <title>" heading, up to the next "## ". */
function section(markdown: string, title: RegExp): string {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => /^## /.test(l) && title.test(l));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}

/** Numbered or bulleted items of a section, each joined onto one line. */
function items(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split("\n")) {
    if (/^\s*(\d+\.|[-*])\s+/.test(line)) out.push(line.replace(/^\s*(\d+\.|[-*])\s+/, "").trim());
    else if (line.trim() && out.length) out[out.length - 1] += ` ${line.trim()}`;
  }
  return out;
}

export function topicGaps(topic: string, markdown: string): TopicGaps {
  const answerLines = markdown.split("\n").filter((l) => /\*\*Answer type:?\*\*/.test(l));
  const answerTypes = answerLines.flatMap((l) =>
    [...new Set([...l.matchAll(/`([a-z][a-z-]*)`/g)].map((m) => m[1]).filter((t) => KNOWN_ANSWER_TYPES.includes(t)))]
  );
  return { topic, answerTypes, buildNotes: items(section(markdown, /what this means for the build/i)) };
}

const NEEDS = /\b(needed|needs|missing|not supported|can't|cannot|new (answer )?type|no answer type|until M-\d+|M-\d+)\b/i;

/** The parts of a line (split at ";") that still need something: clauses naming only built stories are dropped. */
function openNeeds(line: string): string {
  return line
    .split(";")
    .filter((clause) => {
      const stories = [...clause.matchAll(/\b[MC]-\d+\b/g)].map((m) => m[0]);
      return !(stories.length > 0 && stories.every((s) => BUILT_STORIES.has(s)));
    })
    .join(";");
}
const flagged = (line: string) => NEEDS.test(openNeeds(line));

export function gapReport(catalogues: Array<{ topic: string; markdown: string }>): GapReport {
  const topics = catalogues.map((c) => topicGaps(c.topic, c.markdown));
  const answerTypeCounts: Record<string, number> = {};
  for (const t of topics) for (const a of t.answerTypes) answerTypeCounts[a] = (answerTypeCounts[a] ?? 0) + 1;
  const unsupported = catalogues.flatMap((c) =>
    c.markdown
      .split("\n")
      .filter((l) => /\*\*Answer type:?\*\*/.test(l) && flagged(l))
      .map((line) => ({ topic: c.topic, line: line.replace(/^\s*-\s*/, "").trim() }))
  );
  for (const t of topics) for (const note of t.buildNotes) if (flagged(note)) unsupported.push({ topic: t.topic, line: note });
  return { topics, answerTypeCounts, unsupported };
}

export function formatGapReport(subject: string, report: GapReport): string {
  const counts = Object.entries(report.answerTypeCounts).sort((a, b) => b[1] - a[1]);
  return [
    `Gap report: ${subject} (${report.topics.length} catalogue(s))`,
    "",
    "Answer types used by patterns:",
    ...counts.map(([t, n]) => `  ${t.padEnd(14)} ${n}`),
    "",
    `Needs flagged (${report.unsupported.length}):`,
    ...report.unsupported.map((u) => `  [${u.topic}] ${u.line}`),
    "",
    report.unsupported.length
      ? "Build these (marking, diagrams, inputs) before writing templates for the topics that need them."
      : "Nothing flagged: the engine covers every pattern."
  ].join("\n");
}
