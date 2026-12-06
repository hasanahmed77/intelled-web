import { describeVenn, renderVenn } from "@/features/content/diagrams/venn";
import { DIFFICULTIES, generateQuestion, type Difficulty, type Template } from "@/features/content/template";
import { canonicalAnswer } from "@/features/marking/check";
import { marksAvailable } from "@/features/marking/mark";
import type { AnswerSpec } from "@/features/marking/types";

/**
 * What the review page shows: a few generated samples of every template,
 * with answers, mark schemes and explanations, as plain data (JSON).
 */

export type SampleAnswer = { text: string } | { diagram: { svg: string; alt: string } };

export type SamplePart = {
  id: string;
  label: string;
  stem: string;
  marks: number;
  boxes: Array<{ id: string; label?: string; answer: SampleAnswer; followThrough: boolean; mistakes: string[] }>;
  markScheme: string[];
  explanation: string;
};

export type Sample = {
  seed: number;
  marks: number;
  stem: string;
  diagram?: { svg: string; alt: string };
  parts: SamplePart[];
};

export type TemplateSnapshot = {
  id: string;
  file: string;
  paper: number;
  topic: string;
  specRefs: string[];
  status: "draft" | "approved";
  modelledOn?: string;
  samples: Partial<Record<Difficulty, Sample[]>>;
  error?: string;
};

export type ReviewSnapshot = { subject: string; generatedAt: string; templates: TemplateSnapshot[] };

/** How the correct answer looks to a reviewer: text, or the filled-in Venn diagram. */
export function displayAnswer(spec: AnswerSpec): SampleAnswer {
  const answer = canonicalAnswer(spec);
  if (spec.type === "venn" && typeof answer === "object" && !Array.isArray(answer)) {
    const values = Object.fromEntries(
      Object.entries(answer).map(([k, v]) => [k, spec.regions[k].type === "set" && !v ? "" : String(v)])
    );
    const drawing = { sets: spec.sets, layout: spec.layout, values };
    return { diagram: { svg: renderVenn(drawing), alt: describeVenn(drawing) } };
  }
  if (Array.isArray(answer)) {
    return { text: answer.map((row) => (Array.isArray(row) ? `[${row.join(", ")}]` : row)).join(Array.isArray(answer[0]) ? "; " : ", ") };
  }
  return { text: String(answer) };
}

export function snapshotTemplate(template: Template<unknown>, file: string, samplesPerDifficulty = 3): TemplateSnapshot {
  const snapshot: TemplateSnapshot = {
    id: template.id,
    file,
    paper: template.paper,
    topic: template.topic,
    specRefs: template.specRefs,
    status: template.status,
    modelledOn: template.modelledOn,
    samples: {}
  };
  try {
    for (const difficulty of DIFFICULTIES.filter((d) => template.difficulties.includes(d))) {
      snapshot.samples[difficulty] = Array.from({ length: samplesPerDifficulty }, (_, seed) => {
        const q = generateQuestion(template, { seed, difficulty });
        return {
          seed,
          marks: q.marks,
          stem: q.content.stem,
          ...(q.content.diagram ? { diagram: q.content.diagram } : {}),
          parts: q.content.parts.map((p) => ({
            id: p.id,
            label: p.label,
            stem: p.stem,
            marks: marksAvailable(p.rule),
            boxes: p.boxes.map((b) => ({
              id: b.id,
              ...(b.label ? { label: b.label } : {}),
              answer: displayAnswer(b.answer),
              followThrough: Boolean(b.ft),
              mistakes: (b.commonErrors ?? []).map((e) => e.feedback)
            })),
            markScheme: p.markScheme,
            explanation: p.explanation
          }))
        };
      });
    }
  } catch (error) {
    snapshot.error = error instanceof Error ? error.message : String(error);
  }
  return snapshot;
}
