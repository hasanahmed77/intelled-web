// Helpers shared by the Chemistry questions that show a diagram (backlog C-7).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { AnswerSpec, NumberSpec } from "@/features/marking/types";
import { choice, plain } from "./common";

export type Shown = { svg: string; alt: string };

/** A question about one diagram. */
export const drawn = (stem: string, diagram: Shown, parts: QuestionPart[]): QuestionContent => ({
  stem,
  diagram,
  parts: parts.map((p, i) => ({ ...p, id: "abcdef"[i], label: parts.length === 1 ? "" : `(${"abcdef"[i]})` }))
});

const base = (stem: string, explanation: string) => ({ id: "a", label: "", stem, explanation });

/** Pick a lettered panel or part. Letters stay in order; `why` says what each wrong one is. */
export function letter(stem: string, right: string, letters: string[], why: Record<string, string>, explanation: string): QuestionPart {
  return {
    ...base(stem, explanation),
    boxes: [{ id: "c", label: "Answer:", answer: choice(right.toLowerCase(), letters.map((l) => ({ id: l.toLowerCase(), text: l, ...(l !== right && why[l] ? { feedback: why[l] } : {}) })), true) }],
    rule: { kind: "all", marks: 1 },
    markScheme: [`B1 ${right}`]
  };
}

/** Pick one where the option texts don't make good ids themselves (charges, formulae). The first is right. */
export function pickById(stem: string, options: Array<[id: string, text: string, feedback?: string]>, explanation: string, fixedOrder = false): QuestionPart {
  return {
    ...base(stem, explanation),
    boxes: [{ id: "c", label: "Answer:", answer: choice(options[0][0], (fixedOrder ? [...options].sort((a, b) => a[0].localeCompare(b[0])) : options).map(([id, text, feedback]) => ({ id, text, ...(feedback ? { feedback } : {}) })), fixedOrder) }],
    rule: { kind: "all", marks: 1 },
    markScheme: [`B1 ${options[0][1]}`]
  };
}

/** Wrong values worth a comment: not the right one, and each only once. */
export function slips(right: number, list: Array<[number, string]>): Array<{ match: NumberSpec; feedback: string }> {
  const seen = new Set([right]);
  return list.filter(([v]) => Number.isFinite(v) && v >= 0 && !seen.has(v) && Boolean(seen.add(v))).map(([v, feedback]) => ({ match: plain(v), feedback }));
}

/** A one-mark number read or counted from the diagram. */
export function count(stem: string, box: string, value: number, explanation: string, wrong: Array<[number, string]> = [], scheme = `B1 ${value}`): QuestionPart {
  const commonErrors = slips(value, wrong);
  return { ...base(stem, explanation), boxes: [{ id: "v", label: box, answer: plain(value), ...(commonErrors.length ? { commonErrors } : {}) }], rule: { kind: "all", marks: 1 }, markScheme: [scheme] };
}

/** A reading from a scale or graph: anything within `within` of the value. */
export const reading = (value: number, within: number): NumberSpec => {
  const tidy = (v: number) => Number(v.toFixed(4));
  return { type: "number", value: tidy(value), accuracy: { kind: "range", min: tidy(value - within), max: tidy(value + within) } };
};

/** One mark for one box of any answer type. */
export const one = (stem: string, box: string, answer: AnswerSpec, scheme: string, explanation: string, commonErrors?: Array<{ match: AnswerSpec; feedback: string }>): QuestionPart => ({
  ...base(stem, explanation),
  boxes: [{ id: "v", label: box, answer, ...(commonErrors?.length ? { commonErrors } : {}) }],
  rule: { kind: "all", marks: 1 },
  markScheme: [scheme]
});

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
