import { contentHash } from "@/features/content/check-content";
import {
  ContentError,
  DIFFICULTIES,
  generateQuestion,
  type Difficulty,
  type GeneratedQuestion,
  type Template
} from "@/features/content/template";
import type { SubjectTopics } from "@/features/content/topics";
import { createRng } from "@/shared/lib/rng";

/**
 * Builds the practice worksheets for one topic of one paper: N worksheets
 * per difficulty, each with the paper's number of questions. Deterministic:
 * the same templates always give the same worksheets.
 */

export type WorksheetQuestion = GeneratedQuestion & {
  /** Stable id: worksheet id + position. */
  id: string;
  position: number;
  hash: string;
};

export type Worksheet = {
  /** Stable id, e.g. "maths-b-p1-sets-easy-03". */
  id: string;
  subject: string;
  paper: number;
  topic: string;
  difficulty: Difficulty;
  number: number;
  marks: number;
  questions: WorksheetQuestion[];
};

export type BuildResult = { worksheets: Worksheet[]; problems: string[] };

/** FNV-1a: a small, stable string hash for deriving seeds. */
export function seedFrom(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function worksheetId(subject: string, paper: number, topic: string, difficulty: Difficulty, number: number) {
  return `${subject}-p${paper}-${topic}-${difficulty}-${pad(number)}`;
}

/** How many times to try for a new question before giving up on a template. */
const ATTEMPTS_PER_SLOT = 50;

export function buildTopicWorksheets(options: {
  topics: SubjectTopics;
  paper: number;
  topic: string;
  templates: Template<unknown>[];
  /** Include draft templates (for previews). Published worksheets use approved only. */
  includeDrafts?: boolean;
}): BuildResult {
  const { topics, paper, topic } = options;
  const problems: string[] = [];
  const paperInfo = topics.papers.find((p) => p.id === paper);
  if (!paperInfo) return { worksheets: [], problems: [`unknown paper ${paper}`] };
  if (!topics.topics.some((t) => t.id === topic && t.papers.includes(paper))) {
    return { worksheets: [], problems: [`topic ${topic} isn't listed for paper ${paper}`] };
  }

  const usable = options.templates
    .filter((t) => t.subject === topics.subject && t.paper === paper && t.topic === topic)
    .filter((t) => options.includeDrafts || t.status === "approved")
    .sort((a, b) => a.id.localeCompare(b.id));

  const perWorksheet = paperInfo.questionsPerWorksheet;
  const count = topics.worksheetsPerDifficulty;
  const seen = new Set<string>(); // no repeats anywhere in the topic
  const worksheets: Worksheet[] = [];

  for (const difficulty of DIFFICULTIES) {
    const pool = usable.filter((t) => t.difficulties.includes(difficulty));
    if (pool.length === 0) {
      problems.push(`no ${options.includeDrafts ? "" : "approved "}templates for ${difficulty}`);
      continue;
    }
    // Rotate through templates in a seeded order so each worksheet mixes patterns.
    const order = createRng(seedFrom(`${topics.subject}|${paper}|${topic}|${difficulty}`)).shuffle(pool);
    const uses = new Map<string, number>();
    const exhausted = new Set<string>();
    let cursor = 0;

    for (let number = 1; number <= count; number += 1) {
      const id = worksheetId(topics.subject, paper, topic, difficulty, number);
      const questions: WorksheetQuestion[] = [];

      while (questions.length < perWorksheet && exhausted.size < order.length) {
        const template = order[cursor % order.length];
        cursor += 1;
        if (exhausted.has(template.id)) continue;

        let added = false;
        for (let attempt = 0; attempt < ATTEMPTS_PER_SLOT && !added; attempt += 1) {
          const n = uses.get(template.id) ?? 0;
          uses.set(template.id, n + 1);
          let q: GeneratedQuestion;
          try {
            q = generateQuestion(template, { seed: seedFrom(`${template.id}|${difficulty}|${n}`), difficulty });
          } catch (e) {
            problems.push(e instanceof ContentError ? e.message : `${template.id}: ${(e as Error).message}`);
            exhausted.add(template.id);
            break;
          }
          const hash = contentHash(q.content);
          if (seen.has(hash)) continue;
          seen.add(hash);
          const position = questions.length + 1;
          questions.push({ ...q, id: `${id}-q${pad(position)}`, position, hash });
          added = true;
        }
        if (!added && !exhausted.has(template.id)) {
          exhausted.add(template.id);
          problems.push(`${template.id}: ran out of new ${difficulty} questions`);
        }
      }

      if (questions.length < perWorksheet) {
        problems.push(
          `${difficulty} worksheet ${number}: only ${questions.length} of ${perWorksheet} questions; add templates or variety`
        );
        break;
      }
      worksheets.push({
        id,
        subject: topics.subject,
        paper,
        topic,
        difficulty,
        number,
        marks: questions.reduce((sum, q) => sum + q.marks, 0),
        questions
      });
    }
  }
  return { worksheets, problems };
}
