/**
 * Helpers for Paper 2 templates. Paper 2 asks the same Sets skills as
 * Paper 1 as one longer question (5–10 marks) that usually ends in
 * probability, often conditional (pattern catalogue: sets.md). So a Paper 2
 * template can extend a reviewed Paper 1 template with extra parts.
 */
import type { Difficulty, QuestionContent, QuestionPart, Template } from "@/features/content/template";
import type { FollowThrough } from "@/features/marking/follow-through";
import type { NumberSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";

export type Extended<P, X> = { base: P; extra: X };

/**
 * A Paper 2 template made from a Paper 1 one: same pick and parts, plus the
 * parts `ext.parts` adds after them. `status` is the new template's own.
 */
export function extendTemplate<P, X>(
  base: Template<P>,
  ext: {
    id: string;
    status: "draft" | "approved";
    difficulties: Difficulty[];
    specRefs?: string[];
    modelledOn: string;
    pick(rng: Rng, difficulty: Difficulty, base: P): X;
    accept?(base: P, extra: X, difficulty: Difficulty): boolean;
    parts(base: P, extra: X, difficulty: Difficulty, built: QuestionContent): QuestionPart[];
  }
): Template<Extended<P, X>> {
  return {
    id: ext.id,
    subject: base.subject,
    paper: 2,
    topic: base.topic,
    specRefs: ext.specRefs ?? base.specRefs,
    difficulties: ext.difficulties,
    status: ext.status,
    modelledOn: ext.modelledOn,
    pick(rng, difficulty) {
      const b = base.pick(rng, difficulty);
      return { base: b, extra: ext.pick(rng, difficulty, b) };
    },
    accept(p, difficulty) {
      return (base.accept?.(p.base, difficulty) ?? true) && (ext.accept?.(p.base, p.extra, difficulty) ?? true);
    },
    build(p, difficulty) {
      const built = base.build(p.base, difficulty);
      // a one-part question gains parts, so its first part needs a label: (a)
      const first = built.parts.length === 1 && !built.parts[0].label ? [{ ...built.parts[0], id: "a", label: "(a)" }] : built.parts;
      const labelled = { ...built, parts: first };
      return { ...labelled, parts: [...first, ...ext.parts(p.base, p.extra, difficulty, labelled)] };
    }
  };
}

/** The next part id and label after the built ones: "c", "(c)". */
export function nextPart(built: QuestionContent, offset = 0): { id: string; label: string } {
  const last = built.parts[built.parts.length - 1].id.charCodeAt(0);
  const id = String.fromCharCode(last + 1 + offset);
  return { id, label: `(${id})` };
}

const plural = (n: number, [one, many]: [string, string]) => `${n} ${n === 1 ? one : many}`;
const prob = (value: number): NumberSpec => ({ type: "number", value, accuracy: { kind: "sf", sf: 3 } });
const frac = (a: number, b: number) => `\\(\\frac{${a}}{${b}}\\)`;

/**
 * "Find the probability that …": a count working box (M1) and the
 * probability (A1), as Pearson marks it.
 */
export function probabilityPart(o: {
  id: string;
  label: string;
  stem: string;
  countLabel: string;
  k: number;
  total: number;
  /** Singular and plural for the mark scheme, e.g. ["family", "families"]. */
  noun: [string, string];
  countFt?: FollowThrough;
  pFt?: FollowThrough;
  /** e.g. "ft their Venn diagram" */
  ftNote?: string;
  explanation: string;
}): QuestionPart {
  const ft = o.ftNote ? `; ${o.ftNote}` : "";
  return {
    id: o.id,
    label: o.label,
    stem: o.stem,
    boxes: [
      { id: "count", label: o.countLabel, answer: { type: "number", value: o.k }, ...(o.countFt ? { ft: o.countFt } : {}) },
      {
        id: "p",
        label: "Probability",
        answer: prob(o.k / o.total),
        ...(o.pFt ? { ft: o.pFt } : {}),
        commonErrors: [
          { match: { type: "number", value: o.k }, feedback: `That's how many there are. The probability is that number out of ${o.total}.` },
          ...(o.total - o.k !== o.k
            ? [{ match: prob((o.total - o.k) / o.total), feedback: "That's the probability that it doesn't happen. Count the ones that match the question." }]
            : [])
        ]
      }
    ],
    rule: { kind: "final", final: "p", marks: 2, method: [{ box: "count", marks: 1 }] },
    markScheme: [
      `M1 for ${plural(o.k, o.noun)} or a denominator of ${o.total}${o.ftNote ? ` (${o.ftNote})` : ""}`,
      `A1 for ${frac(o.k, o.total)} oe (decimals to 3 significant figures${ft})`
    ],
    explanation: o.explanation
  };
}

/**
 * "Given that …, find the probability that …": numerator and denominator
 * working boxes (B1 for either) and the probability (B2), as Pearson marks it.
 */
export function conditionalPart(o: {
  id: string;
  label: string;
  stem: string;
  numLabel: string;
  denLabel: string;
  num: number;
  den: number;
  /** Everyone: the usual wrong denominator. */
  total: number;
  numFt?: FollowThrough;
  denFt?: FollowThrough;
  pFt?: FollowThrough;
  ftNote?: string;
  /** e.g. "the pupils who learn Arabic" */
  givenGroup: string;
  explanation: string;
}): QuestionPart {
  const ft = o.ftNote ? `; ${o.ftNote}` : "";
  return {
    id: o.id,
    label: o.label,
    stem: o.stem,
    boxes: [
      { id: "num", label: o.numLabel, answer: { type: "number", value: o.num }, ...(o.numFt ? { ft: o.numFt } : {}) },
      { id: "den", label: o.denLabel, answer: { type: "number", value: o.den }, ...(o.denFt ? { ft: o.denFt } : {}) },
      {
        id: "p",
        label: "Probability",
        answer: prob(o.num / o.den),
        ...(o.pFt ? { ft: o.pFt } : {}),
        ...(o.total !== o.den
          ? {
              commonErrors: [
                {
                  match: prob(o.num / o.total),
                  feedback: `You only choose from ${o.givenGroup}, so the denominator is ${o.den}, not everyone (${o.total}).`
                }
              ]
            }
          : {})
      }
    ],
    rule: { kind: "final", final: "p", marks: 2, method: [{ box: "num", marks: 1 }, { box: "den", marks: 1 }] },
    markScheme: [
      `B2 for ${frac(o.num, o.den)} oe (decimals to 3 significant figures${ft})`,
      `(B1 for a numerator of ${o.num} or a denominator of ${o.den}${o.ftNote ? `, ${o.ftNote}` : ""})`
    ],
    explanation: o.explanation
  };
}

/** "3 + 4 = 7" for several values, "7" for one (no "7 = 7"). */
export function sumText(values: number[]): string {
  const total = values.reduce((a, b) => a + b, 0);
  return values.length === 1 ? `${total}` : `${values.join(" + ")} = ${total}`;
}
