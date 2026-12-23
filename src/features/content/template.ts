import { z } from "zod";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { followThroughSpecs, type QuestionContext } from "@/features/marking/follow-through";
import { marksAvailable, validateQuestion, type MarkRule } from "@/features/marking/mark";
import { accuracySchema, answerSpecSchema } from "@/features/marking/schema";
import { createRng, type Rng } from "@/shared/lib/rng";

/**
 * Question templates. A template is one kind of question (one pattern from
 * the past-paper catalogue) with its numbers chosen by a seeded random
 * generator, so the same seed always produces the same question.
 * A hand-written question is a template with fixed content.
 */

export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: readonly Difficulty[] = ["easy", "medium", "hard"];

const latexText = z
  .string()
  .refine((s) => !/\\\[|\$\$|\\begin\{(equation|align)/.test(s), "use inline LaTeX \\( ... \\) only");

// Question text is plain text with inline LaTeX; line breaks are newlines (no HTML).
const questionText = latexText.refine((s) => !/<\/?[a-z][^>]*>/i.test(s), "no HTML in question text; use a newline for a line break");

const boxSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/, "box ids are lowercase, e.g. x or gradient"),
  label: z.string().optional(),
  answer: answerSpecSchema,
  ft: z
    .union([
      z.object({
        kind: z.literal("expression"),
        value: z.string().min(1),
        inputs: z.record(z.string()),
        accuracy: accuracySchema.optional()
      }),
      z.object({ kind: z.literal("venn-count"), from: z.string(), regions: z.array(z.string()).min(1) }),
      z.object({
        kind: z.literal("venn-probability"),
        from: z.string(),
        numerator: z.array(z.string()).min(1),
        denominator: z.union([z.array(z.string()).min(1), z.literal("all")])
      })
    ])
    .optional(),
  commonErrors: z
    .array(z.object({ match: answerSpecSchema, feedback: z.string().min(1) }))
    .optional()
});

const ruleSchema: z.ZodType<MarkRule> = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("all"), marks: z.number() }),
  z.object({
    kind: z.literal("regions"),
    box: z.string(),
    marks: z.number(),
    partial: z.array(z.object({ minCorrect: z.number(), marks: z.number() }))
  }),
  z.object({
    kind: z.literal("count"),
    marks: z.number(),
    partial: z.array(z.object({ minCorrect: z.number(), marks: z.number() }))
  }),
  z.object({ kind: z.literal("points"), box: z.string(), marks: z.number() }),
  z.object({ kind: z.literal("layout"), box: z.string(), marks: z.number() }),
  z.object({ kind: z.literal("each"), marks: z.record(z.number()) }),
  z.object({
    kind: z.literal("final"),
    final: z.union([z.string(), z.array(z.string()).min(1)]),
    marks: z.number(),
    method: z.array(z.object({ box: z.string(), marks: z.number() })).optional()
  })
]);

export const questionPartSchema = z.object({
  /** Stable id used in responses, e.g. "a", "b-i". */
  id: z.string().regex(/^[a-z](-[a-z]+)?$/, "part ids look like a, b or b-i"),
  /** As printed, e.g. "(a)" or "(b)(i)"; empty for a one-part question. */
  label: z.string(),
  stem: questionText,
  boxes: z.array(boxSchema).min(1),
  rule: ruleSchema,
  /** Mark-scheme points in Pearson style, e.g. "M1 for 3^(2x)". Shown after marking. */
  markScheme: z.array(z.string().min(1)).min(1),
  /** Worked solution shown when the part isn't fully correct. */
  explanation: questionText.pipe(z.string().min(1))
});

export const questionContentSchema = z.object({
  /** Shared text before the parts; may be empty. */
  stem: questionText,
  diagram: z.object({ svg: z.string().startsWith("<svg"), alt: z.string().min(1) }).optional(),
  parts: z.array(questionPartSchema).min(1)
});

export type QuestionPart = z.infer<typeof questionPartSchema>;
export type QuestionContent = z.infer<typeof questionContentSchema>;

export type TemplateMeta = {
  /** Unique and stable, e.g. "mb1-indices-common-base". Never reuse an id. */
  id: string;
  subject: string;
  paper: number;
  topic: string;
  specRefs: string[];
  difficulties: Difficulty[];
  status: "draft" | "approved";
  /** Which past-paper pattern this follows (internal; never shown to students). */
  modelledOn?: string;
  /**
   * Which release of its topic a template came with (default 1). Adding a template to release 1
   * reshuffles every worksheet of the topic, so all its live questions would be replaced. A template
   * added to a live topic takes the next release: it takes over its share of positions and leaves
   * every other question exactly as it was. Never change it once published, and never add to a release
   * that is already live: a second batch for a topic whose release 2 is live needs release 3.
   */
  release?: number;
};

// Method syntax (not arrow properties) so any Template<P> can be used as a
// Template<unknown> in lists of templates.
export type Template<P> = TemplateMeta & {
  /** Choose the numbers. Must only use `rng` for randomness. */
  pick(rng: Rng, difficulty: Difficulty): P;
  /** Optional filter: reject parameter sets that give awkward questions. */
  accept?(params: P, difficulty: Difficulty): boolean;
  build(params: P, difficulty: Difficulty): QuestionContent;
};

export type GeneratedQuestion = {
  templateId: string;
  seed: number;
  difficulty: Difficulty;
  marks: number;
  content: QuestionContent;
};

export class ContentError extends Error {
  constructor(public readonly templateId: string, public readonly problems: string[]) {
    super(`${templateId}: ${problems.join("; ")}`);
    this.name = "ContentError";
  }
}

const metaSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "template ids are kebab-case"),
  subject: z.string().min(1),
  paper: z.number().int().positive(),
  topic: z.string().min(1),
  specRefs: z.array(z.string().regex(/^\d{1,2}[A-Z]$/)).min(1),
  difficulties: z.array(z.enum(["easy", "medium", "hard"])).min(1),
  status: z.enum(["draft", "approved"]),
  modelledOn: z.string().optional(),
  release: z.number().int().positive().optional()
});

export function defineTemplate<P>(template: Template<P>): Template<P> {
  const meta = metaSchema.safeParse(template);
  if (!meta.success) {
    throw new ContentError(String(template.id), meta.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
  }
  return template;
}

/** A hand-written question: fixed content, one difficulty. */
export function defineQuestion(
  meta: Omit<TemplateMeta, "difficulties"> & { difficulty: Difficulty; content: QuestionContent }
): Template<null> {
  const { difficulty, content, ...rest } = meta;
  return defineTemplate<null>({
    ...rest,
    difficulties: [difficulty],
    pick: () => null,
    build: () => content
  });
}

/** Checks a generated question; returns a list of problems (empty if fine). */
export function checkQuestion(content: QuestionContent): string[] {
  const parsed = questionContentSchema.safeParse(content);
  if (!parsed.success) return parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);

  const problems: string[] = [];
  const partIds = content.parts.map((p) => p.id);
  if (new Set(partIds).size !== partIds.length) problems.push("duplicate part ids");
  problems.push(...validateQuestion(content.parts));
  // With every box answered correctly, each follow-through rule must give back
  // that box's own answer (catches rules pointing at the wrong regions or boxes).
  const ctx: QuestionContext = { specs: new Map(), responses: {} };
  for (const part of content.parts) {
    for (const box of part.boxes) {
      ctx.specs.set(`${part.id}/${box.id}`, box.answer);
      try {
        ctx.responses[`${part.id}/${box.id}`] = canonicalAnswer(box.answer);
      } catch {
        // broken spec; reported below
      }
    }
  }
  for (const part of content.parts) {
    for (const box of part.boxes) {
      const where = `part ${part.id} box ${box.id}`;
      const specProblems = validateSpec(box.answer);
      if (specProblems.length) {
        problems.push(`${where}: answer spec is broken (${specProblems.join("; ")})`);
        continue;
      }
      let ok = false;
      try {
        ok = checkAnswer(box.answer, canonicalAnswer(box.answer)).correct;
      } catch (error) {
        problems.push(`${where}: answer spec is broken (${(error as Error).message})`);
        continue;
      }
      if (!ok) problems.push(`${where}: its own correct answer doesn't mark as correct`);
      if (box.answer.type === "choice") {
        for (const option of box.answer.options) {
          if (option.id !== box.answer.answer && checkAnswer(box.answer, option.id).correct) {
            problems.push(`${where}: option ${option.id} would be marked correct`);
          }
        }
      }
      if (box.ft) {
        const specs = followThroughSpecs(box.ft, ctx);
        const consistent = specs?.some((spec) => checkAnswer(box.answer, canonicalAnswer(spec)).correct) ?? false;
        if (!consistent) problems.push(`${where}: follow-through doesn't reproduce the answer from correct earlier answers`);
      }
      for (const [i, mistake] of (box.commonErrors ?? []).entries()) {
        const mistakeProblems = validateSpec(mistake.match);
        if (mistakeProblems.length) {
          problems.push(`${where}: common error ${i + 1} is broken (${mistakeProblems.join("; ")})`);
          continue;
        }
        try {
          if (checkAnswer(box.answer, canonicalAnswer(mistake.match)).correct) {
            problems.push(`${where}: common error ${i + 1} would be marked correct`);
          }
        } catch (error) {
          problems.push(`${where}: common error ${i + 1} is broken (${(error as Error).message})`);
        }
      }
    }
  }
  return problems;
}

/**
 * Shuffles what students choose from by seed, so the right one isn't always first: choice
 * and select options (M-13, M-14) unless fixedOrder, the right column of a matching, and
 * the stages to order (never left in the right order). Answer keys hold ids, never positions.
 */
export function shuffleOptions(content: QuestionContent, seed: number): QuestionContent {
  const rng = createRng((seed ^ 0x5f3759df) >>> 0);
  return {
    ...content,
    parts: content.parts.map((part) => ({
      ...part,
      boxes: part.boxes.map((box) => {
        const answer = box.answer;
        if ((answer.type === "choice" || answer.type === "select") && !answer.fixedOrder) {
          return { ...box, answer: { ...answer, options: rng.shuffle(answer.options) } };
        }
        if (answer.type === "match") return { ...box, answer: { ...answer, right: rng.shuffle(answer.right) } };
        if (answer.type === "order") {
          let items = rng.shuffle(answer.items);
          // shown in the right order would give the answer away: rotate by one
          if (items.every((item, i) => item.id === answer.answer[i])) items = [...items.slice(1), items[0]];
          return { ...box, answer: { ...answer, items } };
        }
        return box;
      })
    }))
  };
}

const MAX_ATTEMPTS = 200;

/**
 * Generates the question for a seed and difficulty. Deterministic. Throws a
 * ContentError if the template can't produce a valid question.
 */
export function generateQuestion<P>(
  template: Template<P>,
  options: { seed: number; difficulty: Difficulty }
): GeneratedQuestion {
  const { seed, difficulty } = options;
  if (!template.difficulties.includes(difficulty)) {
    throw new ContentError(template.id, [`doesn't support difficulty ${difficulty}`]);
  }
  const rng = createRng(seed);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const params = template.pick(rng, difficulty);
    if (template.accept && !template.accept(params, difficulty)) continue;

    const content = shuffleOptions(template.build(params, difficulty), seed);
    const problems = checkQuestion(content);
    if (problems.length) throw new ContentError(template.id, problems);
    const marks = content.parts.reduce((sum, p) => sum + marksAvailable(p.rule), 0);
    return { templateId: template.id, seed, difficulty, marks, content };
  }
  throw new ContentError(template.id, [`no acceptable parameters after ${MAX_ATTEMPTS} tries`]);
}
