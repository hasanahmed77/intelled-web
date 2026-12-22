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

  const releases = [...new Set(usable.map((t) => t.release ?? 1))].sort((a, b) => a - b);

  for (const difficulty of DIFFICULTIES) {
    const available = usable.filter((t) => t.difficulties.includes(difficulty));
    // the earliest release with templates at this difficulty fills the worksheets; later ones take over positions
    const first = releases.find((r) => available.some((t) => (t.release ?? 1) === r));
    const pool = available.filter((t) => (t.release ?? 1) === first);
    if (pool.length === 0) {
      problems.push(`no ${options.includeDrafts ? "" : "approved "}templates for ${difficulty}`);
      continue;
    }
    // Rotate through templates in a seeded order so each worksheet mixes patterns.
    const order = createRng(seedFrom(`${topics.subject}|${paper}|${topic}|${difficulty}`)).shuffle(pool);
    const uses = new Map<string, number>();
    const exhausted = new Set<string>();
    let cursor = 0;
    const built: WorksheetQuestion[][] = [];

    const nextQuestion = (template: Template<unknown>): GeneratedQuestion & { hash: string } | null => {
      for (let attempt = 0; attempt < ATTEMPTS_PER_SLOT; attempt += 1) {
        const n = uses.get(template.id) ?? 0;
        uses.set(template.id, n + 1);
        let q: GeneratedQuestion;
        try {
          q = generateQuestion(template, { seed: seedFrom(`${template.id}|${difficulty}|${n}`), difficulty });
        } catch (e) {
          problems.push(e instanceof ContentError ? e.message : `${template.id}: ${(e as Error).message}`);
          exhausted.add(template.id);
          return null;
        }
        const hash = contentHash(q.content);
        if (seen.has(hash)) continue;
        seen.add(hash);
        return { ...q, hash };
      }
      exhausted.add(template.id);
      problems.push(`${template.id}: ran out of new ${difficulty} questions`);
      return null;
    };

    for (let number = 1; number <= count; number += 1) {
      const id = worksheetId(topics.subject, paper, topic, difficulty, number);
      const questions: WorksheetQuestion[] = [];

      while (questions.length < perWorksheet && exhausted.size < order.length) {
        const template = order[cursor % order.length];
        cursor += 1;
        if (exhausted.has(template.id)) continue;

        const q = nextQuestion(template);
        if (!q) continue;
        const position = questions.length + 1;
        questions.push({ ...q, id: `${id}-q${pad(position)}`, position });
      }

      if (questions.length < perWorksheet) {
        problems.push(
          `${difficulty} worksheet ${number}: only ${questions.length} of ${perWorksheet} questions; add templates or variety`
        );
        break;
      }
      built.push(questions);
    }

    // Each later release takes over its fair share of positions, spread over the worksheets. The
    // question given up is one from the template with the most questions left, so no pattern is squeezed out.
    for (const release of releases.filter((r) => first !== undefined && r > first)) {
      const added = available.filter((t) => t.release === release);
      if (!added.length) continue;
      const share = added.length / available.filter((t) => (t.release ?? 1) <= release).length;
      const turn = createRng(seedFrom(`${topics.subject}|${paper}|${topic}|${difficulty}|${release}`)).shuffle(added);
      const isNew = new Set(added.map((t) => t.id));
      const left = new Map<string, number>();
      for (const q of built.flat()) left.set(q.templateId, (left.get(q.templateId) ?? 0) + 1);
      let taken = 0;
      built.forEach((questions, w) => {
        for (const target = Math.round((w + 1) * perWorksheet * share); taken < target; taken += 1) {
          while (turn.length && exhausted.has(turn[0].id)) turn.shift();
          const old = questions.filter((q) => !isNew.has(q.templateId)).sort((a, b) => left.get(b.templateId)! - left.get(a.templateId)! || a.position - b.position)[0];
          if (!turn.length || !old) return;
          const template = turn.shift()!;
          turn.push(template);
          const q = nextQuestion(template);
          if (!q) {
            taken -= 1; // try the next template for this position
            continue;
          }
          left.set(old.templateId, left.get(old.templateId)! - 1);
          questions[old.position - 1] = { ...q, id: old.id, position: old.position };
        }
      });
    }

    built.forEach((questions, i) =>
      worksheets.push({
        id: worksheetId(topics.subject, paper, topic, difficulty, i + 1),
        subject: topics.subject,
        paper,
        topic,
        difficulty,
        number: i + 1,
        marks: questions.reduce((sum, q) => sum + q.marks, 0),
        questions
      })
    );
  }
  return { worksheets, problems };
}
