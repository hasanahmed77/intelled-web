import { createHash } from "node:crypto";
import type { SubjectTopics } from "@/features/content/topics";
import {
  ContentError,
  DIFFICULTIES,
  generateQuestion,
  type GeneratedQuestion,
  type QuestionContent,
  type Template
} from "@/features/content/template";

/**
 * Content checks run before anything is published (npm run content:check).
 * Errors block publishing; warnings are for the reviewer.
 */

export type Finding = { level: "error" | "warning"; templateId: string; message: string };

export type TemplateReport = {
  templateId: string;
  /** Distinct questions seen per difficulty over the sampled seeds. */
  variety: Partial<Record<string, number>>;
};

export type ContentReport = {
  findings: Finding[];
  templates: TemplateReport[];
};

export type CheckOptions = {
  /** Seeds to generate per supported difficulty. */
  seedsPerDifficulty?: number;
  /** Past-paper text, for the copying check. Omit to skip it. */
  pastPaperText?: string[];
};

/** Stable hash of a question's content, used to spot duplicates. */
export function contentHash(content: QuestionContent): string {
  return createHash("sha256").update(JSON.stringify(content)).digest("hex").slice(0, 16);
}

/** All the text a student reads in a question. */
export function questionText(content: QuestionContent): string {
  return [content.stem, ...content.parts.map((p) => p.stem)].join(" ");
}

/** Problems with \( \) delimiters or braces in LaTeX text. */
export function latexProblems(text: string): string[] {
  const problems: string[] = [];
  const opens = (text.match(/\\\(/g) ?? []).length;
  const closes = (text.match(/\\\)/g) ?? []).length;
  if (opens !== closes) problems.push(`unbalanced \\( \\) (${opens} open, ${closes} close)`);
  for (const math of text.match(/\\\(([\s\S]*?)\\\)/g) ?? []) {
    let depth = 0;
    for (const ch of math.replace(/\\[{}]/g, "")) {
      if (ch === "{") depth += 1;
      if (ch === "}") depth -= 1;
      if (depth < 0) break;
    }
    if (depth !== 0) problems.push(`unbalanced braces in ${math.slice(0, 40)}`);
  }
  return problems;
}

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/\\\(|\\\)/g, " ")
    .replace(/[^a-z0-9ℰ∩∪′]+/g, " ")
    .split(" ")
    .filter(Boolean);

/**
 * Standard exam instructions we're allowed to share word for word.
 * They're removed before comparing with past papers.
 */
export const STANDARD_PHRASES = [
  "show all this information on the venn diagram",
  "giving the number of",
  "in each appropriate subset",
  "in terms of x where necessary",
  "give your answer correct to 3 significant figures",
  "give your answer in its simplest form",
  "show your working clearly",
  "diagram not accurately drawn",
  "a number is chosen at random from the universal set",
  "list the members of the set",
  "find the value of x",
  // Physics: the specification's own wording for the formulas students recall (M-16)
  "state the formula linking"
];

function stripStandard(tokens: string[]): string[] {
  const text = ` ${tokens.join(" ")} `;
  let out = text;
  for (const phrase of STANDARD_PHRASES) out = out.split(` ${phrase} `).join(" | ");
  return out.split(" ").filter(Boolean);
}

const isWord = (token: string) => /[a-z]/.test(token);

/**
 * Longest run of consecutive tokens shared by a and b (after removing
 * standard phrases), measured in real words: numbers inside the run don't
 * count, so a shared list like "1 2 3 ... 12" isn't treated as copying.
 */
export function longestSharedRun(a: string, b: string): number {
  const x = stripStandard(words(a));
  const y = stripStandard(words(b));
  let best = 0;
  let prevRun = new Array(y.length + 1).fill(0);
  let prevWords = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i += 1) {
    const run = new Array(y.length + 1).fill(0);
    const wordsInRun = new Array(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j += 1) {
      if (x[i - 1] === y[j - 1] && x[i - 1] !== "|") {
        run[j] = prevRun[j - 1] + 1;
        wordsInRun[j] = prevWords[j - 1] + (isWord(x[i - 1]) ? 1 : 0);
        if (wordsInRun[j] > best) best = wordsInRun[j];
      }
    }
    prevRun = run;
    prevWords = wordsInRun;
  }
  return best;
}

/** Shared runs this long are flagged for review; this long or more block publishing. */
export const COPY_WARNING_WORDS = 10;
export const COPY_ERROR_WORDS = 16;

export function checkTemplates(
  topics: SubjectTopics,
  templates: Template<unknown>[],
  options: CheckOptions = {}
): ContentReport {
  const seeds = options.seedsPerDifficulty ?? 25;
  const findings: Finding[] = [];
  const reports: TemplateReport[] = [];
  const error = (templateId: string, message: string) => findings.push({ level: "error", templateId, message });
  const warn = (templateId: string, message: string) => findings.push({ level: "warning", templateId, message });

  const seen = new Set<string>();
  for (const t of templates) {
    if (seen.has(t.id)) error(t.id, "template id is used twice");
    seen.add(t.id);

    // metadata against the topic list
    if (t.subject !== topics.subject) error(t.id, `subject ${t.subject} isn't ${topics.subject}`);
    const topic = topics.topics.find((x) => x.id === t.topic);
    if (!topic) {
      error(t.id, `unknown topic ${t.topic}`);
    } else {
      if (!topic.papers.includes(t.paper)) error(t.id, `topic ${t.topic} isn't listed for paper ${t.paper}`);
      for (const ref of t.specRefs) {
        if (!topic.specRefs.includes(ref)) error(t.id, `spec point ${ref} isn't part of topic ${t.topic}`);
      }
    }

    // generation, variety, LaTeX and copying
    const report: TemplateReport = { templateId: t.id, variety: {} };
    for (const difficulty of DIFFICULTIES.filter((d) => t.difficulties.includes(d))) {
      const hashes = new Set<string>();
      for (let seed = 0; seed < seeds; seed += 1) {
        let q: GeneratedQuestion;
        try {
          q = generateQuestion(t, { seed, difficulty });
        } catch (e) {
          const detail = e instanceof ContentError ? e.problems.join("; ") : (e as Error).message;
          error(t.id, `${difficulty} seed ${seed}: ${detail}`);
          break;
        }
        hashes.add(contentHash(q.content));
        if (seed === 0) {
          const texts = [
            questionText(q.content),
            ...q.content.parts.flatMap((p) => [p.explanation, ...p.markScheme])
          ];
          for (const text of texts) {
            for (const problem of latexProblems(text)) error(t.id, `${difficulty}: ${problem}`);
          }
        }
        for (const paper of options.pastPaperText ?? []) {
          const run = longestSharedRun(questionText(q.content), paper);
          if (run >= COPY_ERROR_WORDS) {
            error(t.id, `${difficulty} seed ${seed}: shares ${run} consecutive words with a past paper`);
            break;
          }
          if (run >= COPY_WARNING_WORDS) {
            warn(t.id, `${difficulty} seed ${seed}: shares ${run} consecutive words with a past paper; review wording`);
          }
        }
      }
      report.variety[difficulty] = hashes.size;
      if (hashes.size > 0 && hashes.size < Math.min(seeds, 5)) {
        warn(t.id, `${difficulty}: only ${hashes.size} distinct questions from ${seeds} seeds`);
      }
    }
    reports.push(report);
  }
  return { findings, templates: reports };
}
